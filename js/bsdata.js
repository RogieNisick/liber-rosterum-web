// Каталоги BSData (Horus Heresy 3rd / Warhammer 40,000 11th): качаются с GitHub, кешируются в IndexedDB,
// отдаются подложке строками (window.LRDATA). Логика как в MVP: web/js/app.js + store.js.
(function () {
  // BSData/horus-heresy-3rd-edition удалён по DMCA (12.11.2026): берём зеркала по очереди
  var is40k = localStorage.getItem('liber:game_system') === 'wh40k';
  var MIRRORS = is40k ? ['Guil-Lima/wh40k-11e', 'momper14/wh40k-11e', 'LeonisAstra/wh40k-11e'] : ['m455954/horus-heresy-3rd-edition', 'speculation-is-fun/Horus-Heresy-3rd-edition-data'];
  var SKIP = { 'books.json': 1, 'package.json': 1 };
  var SYSTEM = is40k ? 'Warhammer 40,000.json' : 'Horus Heresy 3rd Edition.json';

  function db() {
    return new Promise(function (ok, err) {
      var rq = indexedDB.open(is40k ? 'liber-full-40k' : 'liber-full', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('files'); };
      rq.onsuccess = function () { ok(rq.result); };
      rq.onerror = function () { err(rq.error); };
    });
  }
  function idb(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (ok, err) {
        var t = d.transaction('files', mode), r = fn(t.objectStore('files'));
        t.oncomplete = function () { d.close(); ok(r.result); };
        t.onabort = function () { d.close(); err(t.error); };
      });
    });
  }
  var get = function (k) { return idb('readonly', function (s) { return s.get(k); }); };
  var has = function (k) { return idb('readonly', function (s) { return s.count(k); }); };
  var put = function (k, v) { return idb('readwrite', function (s) { return s.put(v, k); }); };
  function status(t) { var el = document.getElementById('boot'); if (el) el.textContent = t; }

  function raw(repo, rev, name) {
    return 'https://raw.githubusercontent.com/' + repo + '/' + rev + '/' + encodeURIComponent(name);
  }

  // При исчерпанном лимите GitHub API первый запуск идёт по списку из поставки.
  // Файлы зафиксированы на одной ревизии. SHA совпадают с форматом API и кеш не скачивается повторно.
  function bundledListing() {
    return fetch('js/catalog-' + (is40k ? 'wh40k' : 'hh3') + '.json').then(function (r) {
      if (!r.ok) throw new Error('Недоступен список каталогов');
      return r.json();
    }).then(function (snapshot) {
      return Object.keys(snapshot.files).map(function (name) {
        return { name: name, sha: snapshot.files[name], url: raw(MIRRORS[0], snapshot.rev, name), source: MIRRORS[0] };
      });
    });
  }

  // Вне сети уже загруженные каталоги остаются доступны.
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
        if (meta.names) return meta.names.map(function (n) { return { name: n, sha: meta.sha[n], url: raw(MIRRORS[0], 'HEAD', n), source: meta.source || MIRRORS[0] }; });
        return bundledListing();
      });
  }

  window.lrLoadData = function () {
    return get('_meta').then(function (saved) {
      var meta = saved || { sha: {}, names: null };
      status('Список каталогов…');
      return listing(meta).then(function (items) {
        var done = 0;
        var todo = [];
        return Promise.all(items.map(function (it) {
          return has(it.name).then(function (present) { if (!present || meta.sha[it.name] !== it.sha) todo.push(it); });
        })).then(function () {
          var chunks = [];
          for (var i = 0; i < todo.length; i += 6) chunks.push(todo.slice(i, i + 6));
          return chunks.reduce(function (p, chunk) {
            return p.then(function () {
              return Promise.all(chunk.map(function (it) {
                return fetch(it.url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('GitHub ' + r.status); return r.text(); }).then(function (txt) {
                  return put(it.name, txt).then(function () { meta.sha[it.name] = it.sha; done++; status('Каталоги BSData: ' + done + ' из ' + todo.length); });
                });
              }));
            });
          }, Promise.resolve());
        }).then(function () {
          meta.names = items.map(function (it) { return it.name; });
          if (items.length && items[0].source) meta.source = items[0].source;
          return put('_meta', meta);
        });
      }).then(function () {
        var names = meta.names.filter(function (n) { return n !== SYSTEM; });
        return Promise.all([get(SYSTEM)].concat(names.map(get))).then(function (texts) {
          if (!texts[0]) throw new Error('нет файла системы');
          window.LRDATA = { system: texts[0], names: names, texts: texts.slice(1), meta: JSON.stringify(meta) };
        });
      });
    });
  };
})();
