// Фото миниатюр в браузере: кадр и исходник лежат в IndexedDB (lr-photos), а не в localStorage (его лимит ~5 МБ).
// Картинки доступны подложке через window.LRIMG: «photo:<ключ>» — кадр, «photosrc:<ключ>» — исходник (грузится по требованию).
// Старые фото из localStorage (lr-photo/<ключ>) при запуске переезжают в IndexedDB. Вызывается из lrshim/Photos.java.
(function () {
  var dbp = null, SRC_MAX = 1600, blobUrls = {}, inflight = {};
  window.LRPHOTO_KEYS = window.LRPHOTO_KEYS || {};

  function db() {
    if (!dbp) dbp = new Promise(function (ok, err) {
      var r = indexedDB.open('lr-photos', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('img'); r.result.createObjectStore('src'); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { err(r.error); };
    });
    return dbp;
  }
  function wrap(r) { return new Promise(function (ok, err) { r.onsuccess = function () { ok(r.result); }; r.onerror = function () { err(r.error); }; }); }
  function st(name, mode) { return db().then(function (d) { return d.transaction(name, mode).objectStore(name); }); }
  function get(name, k) { return st(name, 'readonly').then(function (s) { return wrap(s.get(k)); }); }
  function put(name, k, v) { return st(name, 'readwrite').then(function (s) { return wrap(s.put(v, k)); }); }
  function del(name, k) { return st(name, 'readwrite').then(function (s) { return wrap(s.delete(k)); }); }
  function errText(e) { return 'ERR:' + (e && e.message ? e.message : e); }

  function imgFromBlob(blob, revokeKey) {
    return new Promise(function (ok, err) {
      var url = URL.createObjectURL(blob), im = new Image();
      if (revokeKey) {
        if (blobUrls[revokeKey]) try { URL.revokeObjectURL(blobUrls[revokeKey]); } catch (e) { }
        blobUrls[revokeKey] = url;
      }
      im.onload = function () { ok(im); };
      im.onerror = function () {
        if (revokeKey && blobUrls[revokeKey] === url) { try { URL.revokeObjectURL(url); } catch (e) { } delete blobUrls[revokeKey]; }
        err(new Error('Не удалось открыть снимок'));
      };
      im.src = url;
    });
  }
  function toBlob(canvas, q) {
    return new Promise(function (ok, err) { canvas.toBlob(function (b) { b ? ok(b) : err(new Error('Не удалось сжать снимок')); }, 'image/jpeg', q); });
  }
  function blobToDataUrl(b) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.readAsDataURL(b); }); }

  function revokePhoto(key) {
    var k1 = 'photo:' + key, k2 = 'photosrc:' + key;
    if (blobUrls[k1]) { try { URL.revokeObjectURL(blobUrls[k1]); } catch (e) { } delete blobUrls[k1]; }
    if (blobUrls[k2]) { try { URL.revokeObjectURL(blobUrls[k2]); } catch (e) { } delete blobUrls[k2]; }
  }

  function migrateOld() {
    var old = [];
    try {
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf('lr-photo/') === 0) old.push(k); });
    } catch (e) { }
    return old.reduce(function (chain, k) {
      return chain.then(function () {
        var data = localStorage.getItem(k);
        return fetch(data).then(function (r) { return r.blob(); }).then(function (b) { return put('img', k.substring('lr-photo/'.length), b); })
          .then(function () { localStorage.removeItem(k); });
      }).catch(function () { });
    }, Promise.resolve());
  }

  function ensurePhoto(key) {
    if (!key || !window.LRIMG) return Promise.resolve(null);
    if (window.LRIMG['photo:' + key]) return Promise.resolve(window.LRIMG['photo:' + key]);
    if (inflight[key]) return inflight[key];
    inflight[key] = get('img', key).then(function (b) {
      if (!b) return null;
      return imgFromBlob(b, 'photo:' + key).then(function (im) {
        window.LRIMG['photo:' + key] = im;
        window.LRPHOTO_KEYS[key] = 1;
        if (window.lrPhotosUpdated) window.lrPhotosUpdated();
        return im;
      });
    }).catch(function () { return null; }).then(function (res) { delete inflight[key]; return res; });
    return inflight[key];
  }

  window.lrPhotos = {
    /** Быстрый старт: перенос старых фото и список ключей из IndexedDB без блокирующего декодирования всех снимков. */
    initKeys: function () {
      window.LRIMG = window.LRIMG || {};
      window.LRPHOTO_KEYS = window.LRPHOTO_KEYS || {};
      return migrateOld().then(function () {
        return window.lrPhotos.listKeys();
      }).then(function (keys) {
        for (var i = 0; i < keys.length; i++) window.LRPHOTO_KEYS[keys[i]] = 1;
        return keys;
      }).catch(function () { return []; });
    },

    /** Приоритетная подгрузка одного фото в LRIMG. */
    ensure: ensurePhoto,

    /** Фоновая догрузка фото батчами: первые 24 — сразу, остальные с уступками кадра. */
    loadAllBg: function (keys) {
      var list = (keys || Object.keys(window.LRPHOTO_KEYS || {})).slice();
      var first = list.slice(0, 24), rest = list.slice(24);
      Promise.all(first.map(ensurePhoto)).then(function () {
        function nextBatch(idx) {
          if (idx >= rest.length) return;
          var chunk = rest.slice(idx, idx + 4);
          Promise.all(chunk.map(ensurePhoto)).then(function () {
            setTimeout(function () { nextBatch(idx + 4); }, 16);
          });
        }
        if (rest.length) setTimeout(function () { nextBatch(0); }, 16);
      });
    },

    /** Совместимость: полный прогрев всех фото. */
    loadAll: function () {
      return window.lrPhotos.initKeys().then(function (keys) {
        return Promise.all(keys.map(ensurePhoto));
      });
    },

    /** Выбор снимка (галерея или камера): исходник ужимается до 1600 px, EXIF-поворот учитывается; кадр = весь снимок. */
    pick: function (key, cb) {
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      inp.onchange = function () {
        var f = inp.files[0];
        if (!f) return;
        (window.createImageBitmap ? createImageBitmap(f, { imageOrientation: 'from-image' }) : imgFromBlob(f)).then(function (src) {
          var w = src.width || src.naturalWidth, h = src.height || src.naturalHeight;
          var k = Math.min(1, SRC_MAX / Math.max(w, h));
          var cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(w * k));
          cv.height = Math.max(1, Math.round(h * k));
          cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
          return toBlob(cv, 0.9).then(function (blob) {
            return put('src', key, blob).then(function () { return put('img', key, blob); }).then(function () { return imgFromBlob(blob, 'photo:' + key); });
          });
        }).then(function (im) {
          window.LRIMG['photo:' + key] = im;
          window.LRIMG['photosrc:' + key] = im;
          window.LRPHOTO_KEYS[key] = 1;
          if (window.lrSync && window.lrSync.touchPhoto) window.lrSync.touchPhoto(key, false);
          cb('ok');
        }, function (e) {
          cb(e && e.name === 'QuotaExceededError' ? 'ERR:Места в хранилище не хватило — удалите часть фото' : errText(e));
        });
      };
      inp.click();
    },

    /** Подгрузить исходник в LRIMG (у старых фото исходника нет — берётся кадр). */
    loadSrc: function (key, cb) {
      if (window.LRIMG['photosrc:' + key]) { cb('ok'); return; }
      get('src', key).then(function (b) { return b || get('img', key); }).then(function (b) {
        if (!b) throw new Error('Фото не найдено');
        return imgFromBlob(b, 'photosrc:' + key);
      }).then(function (im) { window.LRIMG['photosrc:' + key] = im; cb('ok'); }, function (e) { cb(errText(e)); });
    },

    /** Сохранить кадр: LRIMG обновляется сразу (холст), в IndexedDB — следом; о неудаче сообщает cb. */
    saveCrop: function (key, canvas, cb) {
      window.LRIMG['photo:' + key] = canvas;
      window.LRPHOTO_KEYS[key] = 1;
      toBlob(canvas, 0.88).then(function (b) { return put('img', key, b); })
        .then(function () {
          if (window.lrSync && window.lrSync.touchPhoto) window.lrSync.touchPhoto(key, false);
          cb('ok');
        }, function (e) {
          cb(e && e.name === 'QuotaExceededError' ? 'ERR:Места в хранилище не хватило — удалите часть фото' : errText(e));
        });
    },

    remove: function (key) {
      revokePhoto(key);
      if (window.LRIMG) { delete window.LRIMG['photo:' + key]; delete window.LRIMG['photosrc:' + key]; }
      if (window.LRPHOTO_KEYS) delete window.LRPHOTO_KEYS[key];
      del('img', key).catch(function () { });
      del('src', key).catch(function () { });
      if (window.lrSync && window.lrSync.touchPhoto) window.lrSync.touchPhoto(key, true);
    },

    removeSilent: function (key) {
      revokePhoto(key);
      if (window.LRIMG) { delete window.LRIMG['photo:' + key]; delete window.LRIMG['photosrc:' + key]; }
      if (window.LRPHOTO_KEYS) delete window.LRPHOTO_KEYS[key];
      del('img', key).catch(function () { });
      del('src', key).catch(function () { });
    },

    listKeys: function () {
      return st('img', 'readonly').then(function (s) {
        return new Promise(function (ok, err) {
          if (s.getAllKeys) {
            var r = s.getAllKeys();
            r.onsuccess = function () { ok(r.result || []); };
            r.onerror = function () { err(r.error); };
          } else {
            var out = [], c = s.openCursor();
            c.onsuccess = function () { var cur = c.result; if (!cur) { ok(out); return; } out.push(cur.key); cur.continue(); };
            c.onerror = function () { err(c.error); };
          }
        });
      });
    },

    getB64: function (key, max) {
      var im = window.LRIMG && window.LRIMG['photo:' + key];
      var srcP = im ? Promise.resolve(im) : get('img', key).then(function (b) { return b ? imgFromBlob(b) : null; });
      return srcP.then(function (img) {
        if (!img) return '';
        var w = img.naturalWidth || img.width || 0, h = img.naturalHeight || img.height || 0;
        if (!w || !h) return '';
        var k = Math.min(1, (max || 1024) / Math.max(w, h));
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(w * k));
        cv.height = Math.max(1, Math.round(h * k));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        var data = cv.toDataURL('image/jpeg', 0.82);
        return data ? data.substring(data.indexOf(',') + 1) : '';
      }).catch(function () { return ''; });
    },

    getBlob: function (key, max) {
      var im = window.LRIMG && window.LRIMG['photo:' + key];
      var srcP = im ? Promise.resolve(im) : get('img', key).then(function (b) { return b ? imgFromBlob(b) : null; });
      return srcP.then(function (img) {
        if (!img) return null;
        var w = img.naturalWidth || img.width || 0, h = img.naturalHeight || img.height || 0;
        if (!w || !h) return null;
        var k = Math.min(1, (max || 1024) / Math.max(w, h));
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(w * k));
        cv.height = Math.max(1, Math.round(h * k));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        return toBlob(cv, 0.82);
      }).catch(function () { return null; });
    },

    saveBlobSilent: function (key, blob) {
      return imgFromBlob(blob, 'photo:' + key).then(function (im) {
        window.LRIMG['photo:' + key] = im;
        window.LRPHOTO_KEYS[key] = 1;
        return put('img', key, blob);
      });
    },

    saveB64Silent: function (key, b64) {
      try {
        var bin = atob(b64), u8 = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        var blob = new Blob([u8], { type: 'image/jpeg' });
        return imgFromBlob(blob, 'photo:' + key).then(function (im) {
          window.LRIMG['photo:' + key] = im;
          window.LRPHOTO_KEYS[key] = 1;
          return put('img', key, blob);
        });
      } catch (e) { return Promise.reject(e); }
    },

    /** Уменьшенное фото (кадр) в base64 JPEG для файла коллекции; cb — base64 без префикса или ERR:… */
    toBase64: function (path, max, cb) {
      var im = window.LRIMG && window.LRIMG[path];
      if (!im) { setTimeout(function () { cb(''); }, 0); return; }
      var w = im.naturalWidth || im.width || 0, h = im.naturalHeight || im.height || 0;
      if (!w || !h) { setTimeout(function () { cb(''); }, 0); return; }
      var k = Math.min(1, max / Math.max(w, h));
      var cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(w * k));
      cv.height = Math.max(1, Math.round(h * k));
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      var data = null;
      try { data = cv.toDataURL('image/jpeg', 0.78); } catch (e) { }
      var lrOut = data ? data.substring(data.indexOf(',') + 1) : '';
      setTimeout(function () { cb(lrOut); }, 0);
    },

    /** Фото из base64 (импорт .lrcol): кадр сохраняется и сразу виден в LRIMG. */
    saveB64: function (key, b64, cb) {
      try {
        var bin = atob(b64), u8 = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        var blob = new Blob([u8], { type: 'image/jpeg' });
        imgFromBlob(blob, 'photo:' + key).then(function (im) {
          window.LRIMG['photo:' + key] = im;
          window.LRPHOTO_KEYS[key] = 1;
          return put('img', key, blob);
        }).then(function () {
          if (window.lrSync && window.lrSync.touchPhoto) window.lrSync.touchPhoto(key, false);
          cb('ok');
        }, function (e) {
          cb(e && e.name === 'QuotaExceededError' ? 'ERR:Места в хранилище не хватило — удалите часть фото' : errText(e));
        });
      } catch (e) { cb(errText(e)); }
    }
  };
})();
