// Каталоги BSData (Horus Heresy 3rd / Warhammer 40,000 11th): HH3 — зеркала GitHub,
// 40k — встроенный снимок New Recruit (data40k/), кешируется в IndexedDB и отдаётся строками (window.LRDATA).
(function () {
  var is40k = localStorage.getItem('liber:game_system') === 'wh40k';
  // BSData/horus-heresy-3rd-edition удалён по DMCA (12.11.2026): берём зеркала по очереди
  var MIRRORS = ['m455954/horus-heresy-3rd-edition', 'speculation-is-fun/Horus-Heresy-3rd-edition-data'];
  var SKIP = { 'books.json': 1, 'package.json': 1 };
  var SYSTEM = is40k ? 'Warhammer 40,000.json' : 'Horus Heresy 3rd Edition.json';
  var DIR40K = 'data40k/';

  var dbp = null;
  function db() {
    if (!dbp) dbp = new Promise(function (ok, err) {
      var rq = indexedDB.open(is40k ? 'liber-full-40k' : 'liber-full', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('files'); };
      rq.onsuccess = function () { ok(rq.result); };
      rq.onerror = function () { dbp = null; err(rq.error); };
    });
    return dbp;
  }
  function idb(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (ok, err) {
        var t = d.transaction('files', mode), r = fn(t.objectStore('files'));
        t.oncomplete = function () { ok(r.result); };
        t.onabort = function () { err(t.error); };
        t.onerror = function () { err(t.error); };
      });
    });
  }
  var get = function (k) { return idb('readonly', function (s) { return s.get(k); }); };
  var put = function (k, v) { return idb('readwrite', function (s) { return s.put(v, k); }); };
  function allKeys() {
    return db().then(function (d) {
      return new Promise(function (ok, err) {
        var t = d.transaction('files', 'readonly'), s = t.objectStore('files');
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
  }
  function getMany(keys) {
    return db().then(function (d) {
      return new Promise(function (ok, err) {
        var t = d.transaction('files', 'readonly'), s = t.objectStore('files');
        var out = new Array(keys.length);
        keys.forEach(function (k, idx) {
          var r = s.get(k);
          r.onsuccess = function () { out[idx] = r.result; };
        });
        t.oncomplete = function () { ok(out); };
        t.onabort = function () { err(t.error); };
        t.onerror = function () { err(t.error); };
      });
    });
  }
  function status(t) { var el = document.getElementById('boot'); if (el) el.textContent = t; }

  function raw(repo, rev, name) {
    return 'https://raw.githubusercontent.com/' + repo + '/' + rev + '/' + encodeURIComponent(name);
  }

  // Снимок из js/catalog-*.json — на случай, когда GitHub API недоступен (лимит 60 запросов/час).
  function bundledListing() {
    return fetch('js/catalog-' + (is40k ? 'wh40k' : 'hh3') + '.json').then(function (r) {
      if (!r.ok) throw new Error('Не удалось прочитать список каталогов');
      return r.json();
    }).then(function (snapshot) {
      return Object.keys(snapshot.files).map(function (name) {
        return { name: name, sha: snapshot.files[name], url: raw(MIRRORS[0], snapshot.rev, name), source: MIRRORS[0] };
      });
    });
  }

  // HH3: список файлов из GitHub, при ошибке — сохранённый список или встроенный снимок.
  function listing(meta) {
    function from(i) {
      var repo = MIRRORS[i];
      return fetch('https://api.github.com/repos/' + repo + '/contents', { cache: 'no-store' })
        .then(function (r) {
          if (r.status === 403 || r.status === 429) {
            var limit = new Error('GitHub ' + r.status);
            limit.limited = true;
            throw limit;
          }
          if (!r.ok) throw new Error('GitHub ' + r.status);
          return r.json();
        })
        .then(function (items) {
          items = items.filter(function (it) { return it.type === 'file' && it.name.endsWith('.json') && !SKIP[it.name]; });
          if (!items.some(function (it) { return it.name === SYSTEM; })) throw new Error('нет данных в ' + repo);
          return items.map(function (it) { return { name: it.name, sha: it.sha, url: it.download_url || raw(repo, 'HEAD', it.name), source: repo }; });
        })
        .catch(function (e) { if (!e.limited && i + 1 < MIRRORS.length) return from(i + 1); throw e; });
    }
    return from(0)
      .catch(function () {
        if (meta.names) return meta.names.map(function (n) { return { name: n, sha: meta.sha[n], url: raw(meta.source || MIRRORS[0], 'HEAD', n), source: meta.source || MIRRORS[0] }; });
        return bundledListing();
      });
  }

  // 40k: снимок каталогов New Recruit лежит рядом с сайтом (data40k/). Офлайн — из IndexedDB.
  function listing40k(meta) {
    return fetch(DIR40K + 'manifest.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('New Recruit ' + r.status); return r.json(); })
      .then(function (man) {
        var files = man.files || {};
        var items = Object.keys(files).map(function (name) {
          return { name: name, sha: files[name], url: DIR40K + encodeURIComponent(name) + '?v=' + encodeURIComponent(files[name]), source: 'nr' };
        });
        return { items: items, version: man.version || '' };
      })
      .catch(function (e) {
        if (meta.names && meta.source === 'nr') {
          return { items: meta.names.map(function (n) { return { name: n, sha: meta.sha[n], url: DIR40K + encodeURIComponent(n) + '?v=' + encodeURIComponent(meta.sha[n]), source: 'nr' }; }), version: meta.bundle || '' };
        }
        throw e;
      });
  }

  function loadItems(items, meta) {
    if (meta.source !== 'nr' && is40k) meta.sha = {};
    if (meta.source && meta.source !== 'nr' && is40k) meta.names = null;
    return allKeys().then(function (ks) {
      var presentMap = {};
      for (var j = 0; j < ks.length; j++) presentMap[ks[j]] = 1;
      var todo = items.filter(function (it) { return !presentMap[it.name] || meta.sha[it.name] !== it.sha; });
      var done = 0;
      var chunks = [];
      for (var i = 0; i < todo.length; i += 6) chunks.push(todo.slice(i, i + 6));
      return chunks.reduce(function (p, chunk) {
        return p.then(function () {
          return Promise.all(chunk.map(function (it) {
            return fetch(it.url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('Каталог ' + r.status); return r.text(); }).then(function (txt) {
              return put(it.name, txt).then(function () { meta.sha[it.name] = it.sha; done++; status((is40k ? 'Каталоги New Recruit: ' : 'Каталоги BSData: ') + done + ' из ' + todo.length); });
            });
          }));
        });
      }, Promise.resolve());
    });
  }

  function finishLoad(meta, source) {
    meta.source = source;
    return put('_meta', meta).then(function () {
      var names = (meta.names || []).filter(function (n) { return n !== SYSTEM; });
      return getMany([SYSTEM].concat(names)).then(function (texts) {
        if (!texts[0]) throw new Error('нет файла системы');
        window.LRDATA = { system: texts[0], names: names, texts: texts.slice(1), meta: JSON.stringify(meta) };
      });
    });
  }

  window.lrLoadData = function () {
    return get('_meta').then(function (saved) {
      var meta = saved || { sha: {}, names: null };
      status('Проверка каталогов:');
      if (is40k) {
        return listing40k(meta).then(function (res) {
          var allNames = res.items.map(function (it) { return it.name; });
          if (!res.version || meta.bundle !== res.version || meta.source !== 'nr') meta.sha = meta.source === 'nr' ? meta.sha : {};
          return loadItems(res.items, meta).then(function () {
            meta.sha = meta.sha || {};
            meta.names = allNames;
            meta.bundle = res.version || meta.bundle || '';
            return finishLoad(meta, 'nr');
          });
        });
      }
      return listing(meta).then(function (items) {
        return loadItems(items, meta).then(function () {
          meta.names = items.map(function (it) { return it.name; });
          meta.source = items.length && items[0].source ? items[0].source : undefined;
          return finishLoad(meta, meta.source);
        });
      });
    });
  };
})();
