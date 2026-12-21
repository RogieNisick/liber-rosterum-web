/* Liber Rosterum — Двусторонняя облачная синхронизация через Google Apps Script + Google Диск.
 * Работает и на ПК, и на мобильной/iPhone веб-версии (НЕ ограничивается LR_IS_DESKTOP).
 * Ключи localStorage проверены по MainActivity.java и Store.java:
 *   - prefs: lr:sync_key, lr:sync_url, lr:sync_rev, lr:sync_dirty, lr:sync_last_ok, lr:sync_last_err, lr:sync_meta,
 *            lr:user_name, lr:book_marks, lr:book_recent
 *   - файлы: lr-files/rosters/<id>.json, lr-files/minis.json, lr-files/minis_shared.json,
 *            lr-files/battle.json, lr-files/battle40k.json
 */
(function () {
  'use strict';

  var DEFAULT_URL = 'https://script.google.com/macros/s/AKfycbwJUkaj3XXxptKgHadQuzlXQUsZSlhPLnzkTtcYTYFjZbwRWLgHpuKIj34UFW9-ZQ1m/exec';
  var PREF_NS = 'lr:';
  var K_KEY = PREF_NS + 'sync_key';
  var K_URL = PREF_NS + 'sync_url';
  var K_REV = PREF_NS + 'sync_rev';
  var K_DIRTY = PREF_NS + 'sync_dirty';
  var K_LAST_OK = PREF_NS + 'sync_last_ok';
  var K_LAST_ERR = PREF_NS + 'sync_last_err';
  var K_META = PREF_NS + 'sync_meta';

  var ROSTER_PREFIX = 'lr-files/rosters/';
  var F_MINIS = 'lr-files/minis.json';
  var F_SHARED = 'lr-files/minis_shared.json';
  var F_BATTLE = 'lr-files/battle.json';
  var F_BATTLE40K = 'lr-files/battle40k.json';
  var PHOTO_MAX = 1024;

  var running = false;
  var pendingAgain = false;
  var applying = false;
  var lastAutoAt = 0;
  var debounceTimer = 0;
  var pollTimer = 0;

  function lsGet(k) { try { var v = localStorage.getItem(k); return v === null ? '' : v; } catch (e) { return ''; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }

  function safeKey(k) { return String(k || '').replace(/[^a-zA-Z0-9-]/g, '_'); }
  function getKey() { return lsGet(K_KEY).trim(); }
  function getUrl() { var u = lsGet(K_URL).trim(); return u || DEFAULT_URL; }
  function enabled() { return !!(getKey() && getUrl()); }

  function fmtTime(ms) {
    if (!ms) return '';
    var d = new Date(ms);
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function status() {
    if (!enabled()) return 'Выключено';
    if (running) return 'Синхронизация…';
    var err = lsGet(K_LAST_ERR);
    var ok = Number(lsGet(K_LAST_OK) || 0);
    if (err) return 'Ошибка: ' + err;
    if (ok > 0) return 'Синхронизировано в ' + fmtTime(ok);
    return 'Включено — ожидает синхронизации';
  }

  function getState(changed, toastMsg) {
    return {
      enabled: enabled(),
      busy: running,
      status: status(),
      url: lsGet(K_URL),
      lastOk: Number(lsGet(K_LAST_OK) || 0),
      lastErr: lsGet(K_LAST_ERR),
      changed: !!changed,
      msg: toastMsg || ''
    };
  }

  function emitState(changed, toastMsg) {
    try {
      if (window.lrDeskEvent) window.lrDeskEvent('sync', JSON.stringify(getState(changed, toastMsg)));
    } catch (e) { }
  }

  function notifyToast(msg) {
    if (!msg) return;
    if (window.lrDeskToast) { window.lrDeskToast(msg); return; }
  }

  // ================================================================ метаданные
  function loadMeta() {
    var m = null;
    try { var raw = lsGet(K_META); if (raw) m = JSON.parse(raw); } catch (e) { }
    if (!m || typeof m !== 'object') m = {};
    if (!m.delRosters) m.delRosters = {};
    if (!m.minisTs) m.minisTs = {};
    if (!m.delMinis) m.delMinis = {};
    if (!m.sharedTs) m.sharedTs = {};
    if (!m.delShared) m.delShared = {};
    if (!m.photos) m.photos = {};
    return m;
  }
  function saveMeta(m) {
    try { lsSet(K_META, JSON.stringify(m)); } catch (e) { }
  }

  function parseJson(s) {
    if (!s) return null;
    try { return JSON.parse(s); } catch (e) { return null; }
  }

  // ================================================================ хуки локальных изменений
  function markDirty() {
    lsSet(K_DIRTY, '1');
    if (!enabled()) return;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () { startSync(false); }, 2500);
  }

  function touchRoster(id, deleted) {
    if (applying || !id) return;
    var m = loadMeta();
    if (deleted) m.delRosters[id] = Date.now();
    else delete m.delRosters[id];
    saveMeta(m);
    markDirty();
  }

  function touchList(fileKey, tsKey, delKey) {
    if (applying) return;
    var now = Date.now();
    var m = loadMeta();
    var ts = m[tsKey], dels = m[delKey];
    var list = parseJson(lsGet(fileKey));
    var alive = {};
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        if (!it || !it.id) continue;
        alive[it.id] = true;
        ts[it.id] = now;
        delete dels[it.id];
      }
    }
    for (var oldId in ts) {
      if (Object.prototype.hasOwnProperty.call(ts, oldId) && !alive[oldId]) {
        delete ts[oldId];
        dels[oldId] = now;
      }
    }
    saveMeta(m);
    markDirty();
  }

  function touchMinis() { touchList(F_MINIS, 'minisTs', 'delMinis'); }
  function touchShared() { touchList(F_SHARED, 'sharedTs', 'delShared'); }

  function touchBattle(is40k, deleted) {
    if (applying) return;
    var m = loadMeta();
    m[is40k ? 'battle40kT' : 'battleT'] = Date.now();
    m[is40k ? 'battle40kDel' : 'battleDel'] = !!deleted;
    saveMeta(m);
    markDirty();
  }

  function touchProfile() {
    if (applying) return;
    var m = loadMeta();
    m.profileT = Date.now();
    saveMeta(m);
    markDirty();
  }

  function touchPhoto(rawKey, deleted) {
    if (applying || !rawKey) return;
    var sk = safeKey(rawKey);
    var m = loadMeta();
    m.photos[sk] = { t: Date.now(), del: !!deleted };
    saveMeta(m);
    markDirty();
  }

  // ================================================================ сеть
  function friendlyErr(err) {
    if (!err) return 'ошибка сервера';
    if (err === 'bad key') return 'неверный ключ синхронизации';
    if (err === 'sync not configured') return 'SYNC_KEY не задан в Google Apps Script';
    if (err === 'rate limit') return 'слишком много попыток, подождите час';
    return String(err);
  }

  function postJson(url, body) {
    return fetch(url, { method: 'POST', body: JSON.stringify(body) }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (txt) {
      var j = JSON.parse(txt);
      if (!j || typeof j !== 'object') throw new Error('неверный ответ сервера');
      return j;
    });
  }

  function packList(fileKey, tsMap, delMap, fallbackField) {
    var out = {};
    var list = parseJson(lsGet(fileKey));
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        if (!it || !it.id) continue;
        var id = String(it.id);
        var t = Number(tsMap[id] || 0);
        if (!t) t = Number(it[fallbackField] || 0);
        if (!t) t = 1000;
        out[id] = { t: t, del: false, data: it };
        tsMap[id] = t;
      }
    }
    for (var did in delMap) {
      if (!Object.prototype.hasOwnProperty.call(delMap, did) || out[did]) continue;
      var dt = Number(delMap[did] || 0);
      if (dt > 0) out[did] = { t: dt, del: true, data: null };
    }
    return out;
  }

  function applyList(fileKey, remoteObj, localOut, tsMap, delMap) {
    if (!remoteObj || typeof remoteObj !== 'object') return false;
    var changed = false;
    var merged = [];
    for (var id in remoteObj) {
      if (!Object.prototype.hasOwnProperty.call(remoteObj, id)) continue;
      var rItem = remoteObj[id];
      if (!rItem || typeof rItem !== 'object') continue;
      var rt = Number(rItem.t || 0);
      var lItem = localOut[id];
      var lt = lItem ? Number(lItem.t || 0) : 0;
      if (rItem.del) {
        if (lItem && !lItem.del) changed = true;
        delete tsMap[id];
        delMap[id] = rt;
      } else if (rItem.data && typeof rItem.data === 'object') {
        if (!lItem || lItem.del || rt > lt) changed = true;
        merged.push(rItem.data);
        tsMap[id] = rt;
        delete delMap[id];
      }
    }
    if (changed) lsSet(fileKey, JSON.stringify(merged));
    return changed;
  }

  function packSingle(fileKey, t, del) {
    var raw = lsGet(fileKey);
    if (raw) {
      var data = parseJson(raw);
      if (data && typeof data === 'object') return { t: Number(t) || 1000, del: false, data: data };
    }
    if (del && Number(t) > 0) return { t: Number(t), del: true, data: null };
    return null;
  }

  function applySingle(fileKey, remoteObj, meta, tk, dk) {
    if (!remoteObj || typeof remoteObj !== 'object') return false;
    var rt = Number(remoteObj.t || 0);
    if (rt <= Number(meta[tk] || 0)) return false;
    if (remoteObj.del) {
      lsDel(fileKey);
    } else if (remoteObj.data && typeof remoteObj.data === 'object') {
      lsSet(fileKey, JSON.stringify(remoteObj.data));
    } else {
      return false;
    }
    meta[tk] = rt;
    meta[dk] = !!remoteObj.del;
    return true;
  }

  function listPhotoKeys() {
    if (window.lrPhotos && typeof window.lrPhotos.listKeys === 'function') {
      return window.lrPhotos.listKeys().catch(function () { return []; });
    }
    return Promise.resolve([]);
  }

  function doSyncOnce() {
    var syncKey = getKey();
    var syncUrl = getUrl();
    var clientRev = Number(lsGet(K_REV) || 0);
    var dirty = lsGet(K_DIRTY) !== '0';
    var meta = loadMeta();

    // 1) Ростеры (обе системы)
    var rostersOut = {};
    var ks = [];
    try { for (var i = 0; i < localStorage.length; i++) ks.push(localStorage.key(i)); } catch (e) { }
    for (var j = 0; j < ks.length; j++) {
      var k = ks[j];
      if (!k || k.indexOf(ROSTER_PREFIX) !== 0 || k.slice(-5) !== '.json') continue;
      var raw = lsGet(k);
      if (!raw) continue;
      var rm = parseJson(raw);
      if (!rm || typeof rm !== 'object') continue;
      var rid = rm.id ? String(rm.id) : k.substring(ROSTER_PREFIX.length, k.length - 5);
      var rt = Number(rm.updated || 0);
      if (!rt) rt = 1000;
      rostersOut[rid] = { t: rt, del: false, data: rm };
    }
    for (var dr in meta.delRosters) {
      if (!Object.prototype.hasOwnProperty.call(meta.delRosters, dr) || rostersOut[dr]) continue;
      var drt = Number(meta.delRosters[dr] || 0);
      if (drt > 0) rostersOut[dr] = { t: drt, del: true, data: null };
    }

    // 2) Коллекция, добавленные, битвы, профиль
    var minisOut = packList(F_MINIS, meta.minisTs, meta.delMinis, 'added');
    var sharedOut = packList(F_SHARED, meta.sharedTs, meta.delShared, 'imported');
    var battleOut = packSingle(F_BATTLE, meta.battleT, meta.battleDel);
    var battle40kOut = packSingle(F_BATTLE40K, meta.battle40kT, meta.battle40kDel);

    var uName = lsGet(PREF_NS + 'user_name');
    var bMarks = lsGet(PREF_NS + 'book_marks');
    var bRecent = lsGet(PREF_NS + 'book_recent');
    var pT = Number(meta.profileT || 0);
    if (!pT && (uName || bMarks || bRecent)) pT = 1000;
    var profOut = pT > 0 ? { t: pT, user_name: uName, book_marks: bMarks, book_recent: bRecent } : null;

    var photosOut = {};
    var origKeyBySafe = {};

    return listPhotoKeys().then(function (pkeys) {
      for (var pi = 0; pi < pkeys.length; pi++) {
        var rawPk = pkeys[pi];
        var sk = safeKey(rawPk);
        origKeyBySafe[sk] = rawPk;
        var pm = meta.photos[sk];
        if (pm && pm.del) continue;
        var pt = (pm && Number(pm.t)) ? Number(pm.t) : 1000;
        photosOut[sk] = { t: pt, del: false, hasBlob: true };
        meta.photos[sk] = { t: pt, del: false };
      }
      for (var dk in meta.photos) {
        if (!Object.prototype.hasOwnProperty.call(meta.photos, dk) || photosOut[dk]) continue;
        if (meta.photos[dk] && meta.photos[dk].del) {
          photosOut[dk] = { t: Number(meta.photos[dk].t || 0), del: true, hasBlob: false };
        }
      }

      var payload = {
        kind: 'sync_merge',
        key: syncKey,
        clientRev: clientRev,
        dirty: dirty,
        rosters: rostersOut,
        minis: minisOut,
        minis_shared: sharedOut,
        battle: battleOut,
        battle40k: battle40kOut,
        profile: profOut,
        photos: photosOut
      };
      return postJson(syncUrl, payload);
    }).then(function (resp) {
      if (!resp.ok) throw new Error(friendlyErr(resp.error));
      var newRev = Number(resp.rev || clientRev);
      if (resp.unchanged) {
        saveMeta(meta);
        lsSet(K_REV, String(newRev));
        lsSet(K_LAST_OK, String(Date.now()));
        lsSet(K_LAST_ERR, '');
        lsSet(K_DIRTY, '0');
        return { changed: false, sections: {} };
      }

      var st = (resp.state && typeof resp.state === 'object') ? resp.state : {};
      var changed = false;
      var sections = {};
      applying = true;

      try {
        // Ростеры
        if (st.rosters && typeof st.rosters === 'object') {
          for (var rid in st.rosters) {
            if (!Object.prototype.hasOwnProperty.call(st.rosters, rid)) continue;
            var sItem = st.rosters[rid];
            if (!sItem || typeof sItem !== 'object') continue;
            var stT = Number(sItem.t || 0);
            var lItem = rostersOut[rid];
            var lT = lItem ? Number(lItem.t || 0) : 0;
            var keyName = ROSTER_PREFIX + rid + '.json';
            if (sItem.del) {
              if (lsGet(keyName) || !lItem || !lItem.del || stT > lT) {
                if (lsGet(keyName)) { lsDel(keyName); changed = true; sections.rosters = true; }
                meta.delRosters[rid] = stT;
              }
            } else if (sItem.data && typeof sItem.data === 'object') {
              if (!lsGet(keyName) || stT > lT) {
                lsSet(keyName, JSON.stringify(sItem.data));
                delete meta.delRosters[rid];
                changed = true;
                sections.rosters = true;
              }
            }
          }
        }

        // Коллекция
        if (applyList(F_MINIS, st.minis, minisOut, meta.minisTs, meta.delMinis)) { changed = true; sections.minis = true; }
        if (applyList(F_SHARED, st.minis_shared, sharedOut, meta.sharedTs, meta.delShared)) { changed = true; sections.minis = true; }

        // Битвы
        if (applySingle(F_BATTLE, st.battle, meta, 'battleT', 'battleDel')) { changed = true; sections.battle = true; }
        if (applySingle(F_BATTLE40K, st.battle40k, meta, 'battle40kT', 'battle40kDel')) { changed = true; sections.battle = true; }

        // Профиль и закладки
        if (st.profile && typeof st.profile === 'object') {
          var spT = Number(st.profile.t || 0);
          if (spT > Number(meta.profileT || 0)) {
            lsSet(PREF_NS + 'user_name', String(st.profile.user_name || ''));
            lsSet(PREF_NS + 'book_marks', String(st.profile.book_marks || ''));
            lsSet(PREF_NS + 'book_recent', String(st.profile.book_recent || ''));
            meta.profileT = spT;
            changed = true;
            sections.profile = true;
          }
        }

        // Удалённые фото
        if (st.photos && typeof st.photos === 'object') {
          for (var spk in st.photos) {
            if (!Object.prototype.hasOwnProperty.call(st.photos, spk)) continue;
            var sp = st.photos[spk];
            if (!sp || !sp.del) continue;
            var spPt = Number(sp.t || 0);
            var lp = photosOut[spk];
            var lpT = lp ? Number(lp.t || 0) : 0;
            if (spPt > lpT) {
              var origK = origKeyBySafe[spk] || spk;
              if (window.lrPhotos && window.lrPhotos.removeSilent) window.lrPhotos.removeSilent(origK);
              meta.photos[spk] = { t: spPt, del: true };
              changed = true;
              sections.photos = true;
            }
          }
        }
      } finally {
        applying = false;
      }

      var chain = Promise.resolve();

      // Выгрузить фото
      var upList = Array.isArray(resp.needUploadPhotos) ? resp.needUploadPhotos : [];
      upList.forEach(function (spk) {
        chain = chain.then(function () {
          if (!window.lrPhotos || !window.lrPhotos.getB64) return;
          var origK = origKeyBySafe[spk] || spk;
          return window.lrPhotos.getB64(origK, PHOTO_MAX).then(function (b64) {
            if (!b64) return;
            var pt = (meta.photos[spk] && Number(meta.photos[spk].t)) ? Number(meta.photos[spk].t) : Date.now();
            return postJson(syncUrl, { kind: 'sync_photo_put', key: syncKey, photoKey: spk, t: pt, b64: b64 }).then(function (ur) {
              if (ur && ur.ok && Number(ur.rev) > newRev) newRev = Number(ur.rev);
            });
          }).catch(function () { });
        });
      });

      // Скачать фото
      var downList = Array.isArray(resp.needDownloadPhotos) ? resp.needDownloadPhotos : [];
      downList.forEach(function (spk) {
        chain = chain.then(function () {
          if (!window.lrPhotos || !window.lrPhotos.saveB64Silent) return;
          return postJson(syncUrl, { kind: 'sync_photo_get', key: syncKey, photoKey: spk }).then(function (gr) {
            if (!gr || !gr.ok || !gr.b64) return;
            return window.lrPhotos.saveB64Silent(spk, gr.b64).then(function () {
              var remotePt = (st.photos && st.photos[spk]) ? Number(st.photos[spk].t || 0) : Date.now();
              meta.photos[spk] = { t: remotePt, del: false };
              changed = true;
              sections.photos = true;
            });
          }).catch(function () { });
        });
      });

      return chain.then(function () {
        saveMeta(meta);
        lsSet(K_REV, String(newRev));
        lsSet(K_LAST_OK, String(Date.now()));
        lsSet(K_LAST_ERR, '');
        lsSet(K_DIRTY, '0');
        return { changed: changed, sections: sections };
      });
    });
  }

  function startSync(showToast) {
    if (!enabled()) {
      if (showToast) notifyToast('Сначала задайте ключ синхронизации');
      return;
    }
    if (running) { pendingAgain = true; return; }
    running = true;
    emitState(false, '');

    var changedAny = false;
    var mergedSections = {};
    var errMsg = '';
    var passes = 0;

    function runPass() {
      pendingAgain = false;
      passes++;
      return doSyncOnce().then(function (res) {
        if (res && res.changed) {
          changedAny = true;
          for (var s in res.sections) if (res.sections[s]) mergedSections[s] = true;
        }
        if (pendingAgain && passes < 2) return runPass();
      });
    }

    runPass().catch(function (err) {
      errMsg = (err && err.message) ? err.message : 'нет связи';
      lsSet(K_LAST_ERR, errMsg);
    }).then(function () {
      running = false;
      if (changedAny) {
        try {
          if (window.lrSyncApplied) window.lrSyncApplied(JSON.stringify(mergedSections));
        } catch (e) { }
      }
      var msg = showToast ? (errMsg ? ('Синхронизация: ' + errMsg) : (changedAny ? 'Синхронизировано (данные обновлены) ✓' : 'Синхронизировано ✓')) : '';
      if (msg) notifyToast(msg);
      emitState(changedAny, msg);
    });
  }

  function syncAuto() {
    if (!enabled()) return;
    var now = Date.now();
    if (now - lastAutoAt < 15000) return;
    lastAutoAt = now;
    startSync(false);
  }

  function syncNow(showToast) {
    lastAutoAt = Date.now();
    startSync(showToast !== false);
  }

  function configure(key, url) {
    key = String(key || '').trim();
    url = String(url || '').trim();
    if (!key) { notifyToast('Введите ключ синхронизации'); return false; }
    lsSet(K_KEY, key);
    lsSet(K_URL, url);
    lsSet(K_REV, '0');
    lsSet(K_DIRTY, '1');
    lsSet(K_LAST_ERR, '');
    emitState(false, '');
    syncNow(true);
    return true;
  }

  function disable() {
    lsDel(K_KEY);
    lsSet(K_LAST_ERR, '');
    clearTimeout(debounceTimer);
    emitState(false, '');
    notifyToast('Синхронизация отключена');
  }

  function ensurePoll() {
    if (pollTimer) return;
    pollTimer = setInterval(function () {
      if (!document.hidden && enabled() && !running) syncAuto();
    }, 45000);
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && enabled()) syncAuto();
  });
  window.addEventListener('focus', function () {
    if (enabled()) syncAuto();
  });
  ensurePoll();

  window.lrSync = {
    DEFAULT_URL: DEFAULT_URL,
    enabled: enabled,
    status: status,
    getState: function () { return getState(false, ''); },
    configure: configure,
    disable: disable,
    syncNow: syncNow,
    syncAuto: syncAuto,
    touchRoster: touchRoster,
    touchMinis: touchMinis,
    touchShared: touchShared,
    touchBattle: touchBattle,
    touchProfile: touchProfile,
    touchPhoto: touchPhoto
  };
})();
