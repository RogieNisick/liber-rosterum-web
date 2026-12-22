/* Liber Rosterum — Двусторонняя облачная синхронизация:
 * 1) Основной режим — личный Google Диск игрока (drive.appdata, OAuth 2.0 implicit flow, без сервера и секретов).
 * 2) Запасной режим — свой Google Apps Script по ключу SYNC_KEY.
 * Работает и на ПК, и на мобильной/iPhone веб-версии (НЕ ограничивается LR_IS_DESKTOP).
 */
(function () {
  'use strict';

  var GD_CLIENT_ID = '826412814971-gdomap46fejhvhoa60admmsssmppinek.apps.googleusercontent.com';
  var GD_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
  var GD_REDIRECT = location.origin + location.pathname.replace(/[^/]*$/, '') + 'oauth.html';

  var DEFAULT_URL = 'https://script.google.com/macros/s/AKfycbwJUkaj3XXxptKgHadQuzlXQUsZSlhPLnzkTtcYTYFjZbwRWLgHpuKIj34UFW9-ZQ1m/exec';
  var PREF_NS = 'lr:';
  var K_MODE = PREF_NS + 'sync_mode'; // 'gdrive' | 'relay' | ''
  var K_KEY = PREF_NS + 'sync_key';
  var K_URL = PREF_NS + 'sync_url';
  var K_REV = PREF_NS + 'sync_rev';
  var K_DIRTY = PREF_NS + 'sync_dirty';
  var K_LAST_OK = PREF_NS + 'sync_last_ok';
  var K_LAST_ERR = PREF_NS + 'sync_last_err';
  var K_META = PREF_NS + 'sync_meta';

  var K_GD_ACCESS = PREF_NS + 'gd_access_token';
  var K_GD_EXPIRES = PREF_NS + 'gd_expires_at';
  var K_GD_STATE_ID = PREF_NS + 'gd_state_id';
  var K_GD_REMOTE_VER = PREF_NS + 'gd_remote_ver';
  var K_GD_OAUTH_STATE = PREF_NS + 'gd_oauth_state';
  var K_GD_PENDING = PREF_NS + 'gd_pending_oauth';

  var ROSTER_PREFIX = 'lr-files/rosters/';
  var F_MINIS = 'lr-files/minis.json';
  var F_SHARED = 'lr-files/minis_shared.json';
  var F_BATTLE = 'lr-files/battle.json';
  var F_BATTLE40K = 'lr-files/battle40k.json';
  var PHOTO_MAX = 1024;

  var running = false;
  var pendingAgain = false;
  var applying = false;
  var metaGen = 0;
  var lastAutoAt = 0;
  var debounceTimer = 0;
  var pollTimer = 0;

  function lsGet(k) { try { var v = localStorage.getItem(k); return v === null ? '' : v; } catch (e) { return ''; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }

  function safeKey(k) { return String(k || '').replace(/[^a-zA-Z0-9-]/g, '_'); }
  function getMode() {
    var m = lsGet(K_MODE).trim();
    if (m) return m;
    if (lsGet(K_KEY).trim()) return 'relay';
    return '';
  }
  function getKey() { return lsGet(K_KEY).trim(); }
  function getUrl() { var u = lsGet(K_URL).trim(); return u || DEFAULT_URL; }
  function enabled() {
    var m = getMode();
    if (m === 'gdrive') return true;
    if (m === 'relay') return !!(getKey() && getUrl());
    return false;
  }
  function needReauth() {
    if (getMode() !== 'gdrive') return false;
    var tok = lsGet(K_GD_ACCESS).trim();
    var exp = Number(lsGet(K_GD_EXPIRES) || 0);
    return !tok || Date.now() >= exp;
  }

  function fmtTime(ms) {
    if (!ms) return '';
    var d = new Date(ms);
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function status() {
    if (!enabled()) return 'Выключено';
    var m = getMode();
    var p = m === 'gdrive' ? 'Google Диск · ' : 'Свой скрипт · ';
    if (running) return p + 'синхронизация…';
    if (needReauth()) return p + 'сессия истекла — обновите вход';
    var err = lsGet(K_LAST_ERR);
    var ok = Number(lsGet(K_LAST_OK) || 0);
    if (err) return p + 'ошибка: ' + err;
    if (ok > 0) return p + 'синхронизировано в ' + fmtTime(ok);
    return p + 'ожидает синхронизации';
  }

  function getState(changed, toastMsg) {
    return {
      mode: getMode(),
      enabled: enabled(),
      needReauth: needReauth(),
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
    if (msg && window.lrDeskToast) window.lrDeskToast(msg);
  }

  // ================================================================ OAuth 2.0 (Google)
  function randomState() {
    var arr = new Uint8Array(16);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (var i = 0; i < 16; i++) arr[i] = Math.floor(Math.random() * 256);
    var out = '';
    for (var j = 0; j < arr.length; j++) out += ('0' + arr[j].toString(16)).slice(-2);
    return out;
  }

  function applyGoogleOAuth(payload) {
    if (!payload || typeof payload !== 'object') return false;
    if (payload.error) {
      notifyToast('Вход в Google отменён: ' + payload.error);
      return false;
    }
    var expected = lsGet(K_GD_OAUTH_STATE);
    if (expected && payload.state && payload.state !== expected) {
      notifyToast('Несовпадение state авторизации — попробуйте снова');
      return false;
    }
    var tok = String(payload.access_token || '').trim();
    if (!tok) {
      notifyToast('Не удалось получить токен Google');
      return false;
    }
    var expIn = Math.max(60, Number(payload.expires_in || 3600) - 60);
    lsSet(K_MODE, 'gdrive');
    lsSet(K_GD_ACCESS, tok);
    lsSet(K_GD_EXPIRES, String(Date.now() + expIn * 1000));
    lsSet(K_GD_REMOTE_VER, '');
    lsSet(K_GD_STATE_ID, '');
    lsSet(K_DIRTY, '1');
    lsSet(K_LAST_ERR, '');
    lsDel(K_GD_OAUTH_STATE);
    emitState(false, '');
    syncNow(true);
    return true;
  }

  function googleSignIn() {
    var st = randomState();
    lsSet(K_GD_OAUTH_STATE, st);
    var url = 'https://accounts.google.com/o/oauth2/v2/auth'
      + '?client_id=' + encodeURIComponent(GD_CLIENT_ID)
      + '&redirect_uri=' + encodeURIComponent(GD_REDIRECT)
      + '&response_type=token'
      + '&scope=' + encodeURIComponent(GD_SCOPE)
      + '&include_granted_scopes=true'
      + '&state=' + encodeURIComponent(st);

    var isTouch = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!isTouch && window.LR_IS_DESKTOP) {
      var pop = window.open(url, 'lr_gd_oauth', 'width=520,height=640,menubar=no,toolbar=no,status=no');
      if (pop) {
        pop.focus();
        return;
      }
    }
    location.href = url;
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return;
    if (e.data && e.data.type === 'lr_google_oauth') applyGoogleOAuth(e.data);
  });

  // Если вернулись полным редиректом через oauth.html (iPhone/мобилка)
  (function consumePending() {
    var raw = lsGet(K_GD_PENDING);
    if (!raw) return;
    lsDel(K_GD_PENDING);
    try {
      var p = JSON.parse(raw);
      setTimeout(function () { applyGoogleOAuth(p); }, 1500);
    } catch (e) { }
  })();

  // ================================================================ метаданные и хуки
  function loadMeta() {
    var m = null;
    try { var raw = lsGet(K_META); if (raw) m = JSON.parse(raw); } catch (e) { }
    if (!m || typeof m !== 'object') m = {};
    if (!m.rostersTs) m.rostersTs = {};
    if (!m.delRosters) m.delRosters = {};
    if (!m.minisTs) m.minisTs = {};
    if (!m.delMinis) m.delMinis = {};
    if (!m.sharedTs) m.sharedTs = {};
    if (!m.delShared) m.delShared = {};
    if (!m.photos) m.photos = {};
    if (!m.maxTs) m.maxTs = 0;
    return m;
  }
  function saveMeta(m) { try { lsSet(K_META, JSON.stringify(m)); } catch (e) { } }
  function parseJson(s) { if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }

  function observeTs(meta, ts) {
    var n = Number(ts || 0);
    if (meta && n > Number(meta.maxTs || 0)) meta.maxTs = n;
  }

  function nextTs(meta, prevT) {
    var base = Math.max(Number((meta && meta.maxTs) || 0), Number(prevT || 0));
    var t = Math.max(Date.now(), base + 1);
    if (meta) meta.maxTs = t;
    return t;
  }

  function observeSection(meta, sec) {
    if (!sec || typeof sec !== 'object') return;
    for (var k in sec) {
      if (Object.prototype.hasOwnProperty.call(sec, k) && sec[k] && typeof sec[k] === 'object') {
        observeTs(meta, sec[k].t);
      }
    }
  }

  function observeCloudState(meta, st) {
    if (!meta || !st || typeof st !== 'object') return;
    observeTs(meta, st.updatedAt);
    observeSection(meta, st.rosters);
    observeSection(meta, st.minis);
    observeSection(meta, st.minis_shared);
    observeSection(meta, st.photos);
    if (st.battle && typeof st.battle === 'object') observeTs(meta, st.battle.t);
    if (st.battle40k && typeof st.battle40k === 'object') observeTs(meta, st.battle40k.t);
    if (st.profile && typeof st.profile === 'object') observeTs(meta, st.profile.t);
  }

  function nextStamp(prevT) {
    var m = loadMeta();
    var t = nextTs(m, Number(prevT || 0));
    saveMeta(m);
    return t;
  }

  function mergeTsPair(dstTs, dstDel, liveTs, liveDel) {
    var k, v;
    for (k in liveTs) {
      if (!Object.prototype.hasOwnProperty.call(liveTs, k)) continue;
      v = Number(liveTs[k] || 0);
      if (v > 0 && v > Number(dstDel[k] || 0) && v > Number(dstTs[k] || 0)) {
        dstTs[k] = v;
        delete dstDel[k];
      }
    }
    for (k in liveDel) {
      if (!Object.prototype.hasOwnProperty.call(liveDel, k)) continue;
      v = Number(liveDel[k] || 0);
      if (v > 0 && v >= Number(dstTs[k] || 0) && v >= Number(dstDel[k] || 0)) {
        dstDel[k] = v;
        delete dstTs[k];
      }
    }
  }

  function mergeLiveMeta(dst, live) {
    if (!dst || !live) return;
    observeTs(dst, live.maxTs);
    mergeTsPair(dst.rostersTs, dst.delRosters, live.rostersTs || {}, live.delRosters || {});
    mergeTsPair(dst.minisTs, dst.delMinis, live.minisTs || {}, live.delMinis || {});
    mergeTsPair(dst.sharedTs, dst.delShared, live.sharedTs || {}, live.delShared || {});
    if (Number(live.battleT || 0) > Number(dst.battleT || 0)) {
      dst.battleT = Number(live.battleT || 0);
      dst.battleDel = !!live.battleDel;
    }
    if (Number(live.battle40kT || 0) > Number(dst.battle40kT || 0)) {
      dst.battle40kT = Number(live.battle40kT || 0);
      dst.battle40kDel = !!live.battle40kDel;
    }
    if (Number(live.profileT || 0) > Number(dst.profileT || 0)) {
      dst.profileT = Number(live.profileT || 0);
    }
    var lph = live.photos || {};
    for (var pk in lph) {
      if (!Object.prototype.hasOwnProperty.call(lph, pk)) continue;
      var lp = lph[pk];
      if (!lp || typeof lp !== 'object') continue;
      var dp = dst.photos[pk];
      var lt = Number(lp.t || 0), dt = dp ? Number(dp.t || 0) : 0;
      if (!dp || lt > dt || (lt === dt && lp.del && !dp.del)) {
        dst.photos[pk] = { t: lt, del: !!lp.del };
      }
    }
  }

  function markDirty(delayMs) {
    lsSet(K_DIRTY, '1');
    if (!enabled()) return;
    if (getMode() === 'gdrive' && needReauth()) { emitState(false, ''); return; }
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () { startSync(false); }, typeof delayMs === 'number' ? delayMs : 2500);
  }

  function touchRoster(id, deleted, prevT) {
    if (applying || !id) return;
    var m = loadMeta();
    var knownT = Math.max(Number(prevT || 0), Number(m.rostersTs[id] || 0), Number(m.delRosters[id] || 0));
    var raw = lsGet(ROSTER_PREFIX + id + '.json');
    if (raw) {
      var rm = parseJson(raw);
      if (rm && Number(rm.updated || 0) > knownT) knownT = Number(rm.updated || 0);
    }
    var t = nextTs(m, knownT);
    if (deleted) {
      m.delRosters[id] = t;
      delete m.rostersTs[id];
    } else {
      m.rostersTs[id] = t;
      delete m.delRosters[id];
    }
    saveMeta(m);
    metaGen++;
    markDirty(deleted ? 400 : 2500);
  }

  function touchList(fileKey, tsKey, delKey) {
    if (applying) return;
    var m = loadMeta();
    var now = nextTs(m, 0);
    var ts = m[tsKey], dels = m[delKey];
    var list = parseJson(lsGet(fileKey));
    var alive = {};
    var hadDel = false;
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
        hadDel = true;
      }
    }
    saveMeta(m);
    metaGen++;
    markDirty(hadDel ? 400 : 2500);
  }

  function touchMinis() { touchList(F_MINIS, 'minisTs', 'delMinis'); }
  function touchShared() { touchList(F_SHARED, 'sharedTs', 'delShared'); }

  function touchBattle(is40k, deleted) {
    if (applying) return;
    var m = loadMeta();
    var tk = is40k ? 'battle40kT' : 'battleT';
    m[tk] = nextTs(m, m[tk]);
    m[is40k ? 'battle40kDel' : 'battleDel'] = !!deleted;
    saveMeta(m);
    metaGen++;
    markDirty(deleted ? 400 : 2500);
  }

  function touchProfile() {
    if (applying) return;
    var m = loadMeta();
    m.profileT = nextTs(m, m.profileT);
    saveMeta(m);
    metaGen++;
    markDirty(2500);
  }

  function touchPhoto(rawKey, deleted) {
    if (applying || !rawKey) return;
    var sk = safeKey(rawKey);
    var m = loadMeta();
    var prev = m.photos[sk] ? Number(m.photos[sk].t || 0) : 0;
    m.photos[sk] = { t: nextTs(m, prev), del: !!deleted };
    saveMeta(m);
    metaGen++;
    markDirty(deleted ? 400 : 2500);
  }

  // ================================================================ упаковка / применение
  function packRosters(meta) {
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
      var fileT = Number(rm.updated || 0) || 1000;
      var rt = Math.max(fileT, Number(meta.rostersTs[rid] || 0));
      var dt = Number(meta.delRosters[rid] || 0);
      if (dt >= rt) {
        rostersOut[rid] = { t: dt, del: true, data: null };
        observeTs(meta, dt);
        continue;
      }
      rostersOut[rid] = { t: rt, del: false, data: rm };
      meta.rostersTs[rid] = rt;
      observeTs(meta, rt);
    }
    for (var dr in meta.delRosters) {
      if (!Object.prototype.hasOwnProperty.call(meta.delRosters, dr) || rostersOut[dr]) continue;
      var drt = Number(meta.delRosters[dr] || 0);
      if (drt > 0) {
        rostersOut[dr] = { t: drt, del: true, data: null };
        observeTs(meta, drt);
      }
    }
    return rostersOut;
  }

  function packList(fileKey, tsMap, delMap, fallbackField) {
    var out = {};
    var list = parseJson(lsGet(fileKey));
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        if (!it || !it.id) continue;
        var id = String(it.id);
        var t = Number(tsMap[id] || 0) || Number(it[fallbackField] || 0) || 1000;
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

  function packSingle(fileKey, t, del) {
    var raw = lsGet(fileKey);
    if (raw) {
      var data = parseJson(raw);
      if (data && typeof data === 'object') return { t: Number(t) || 1000, del: false, data: data };
    }
    if (del && Number(t) > 0) return { t: Number(t), del: true, data: null };
    return null;
  }

  function packProfile(meta) {
    var uName = lsGet(PREF_NS + 'user_name');
    var bMarks = lsGet(PREF_NS + 'book_marks');
    var bRecent = lsGet(PREF_NS + 'book_recent');
    var pT = Number(meta.profileT || 0);
    if (!pT && (uName || bMarks || bRecent)) pT = 1000;
    return pT > 0 ? { t: pT, user_name: uName, book_marks: bMarks, book_recent: bRecent } : null;
  }

  function listPhotoKeys() {
    if (window.lrPhotos && typeof window.lrPhotos.listKeys === 'function') {
      return window.lrPhotos.listKeys().catch(function () { return []; });
    }
    return Promise.resolve([]);
  }

  function applyList(fileKey, remoteObj, localOut, tsMap, delMap) {
    if (!remoteObj || typeof remoteObj !== 'object') return false;
    var changed = false, merged = [];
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

  function applySingle(fileKey, remoteObj, meta, tk, dk) {
    if (!remoteObj || typeof remoteObj !== 'object') return false;
    var rt = Number(remoteObj.t || 0);
    if (rt <= Number(meta[tk] || 0)) return false;
    if (remoteObj.del) lsDel(fileKey);
    else if (remoteObj.data && typeof remoteObj.data === 'object') lsSet(fileKey, JSON.stringify(remoteObj.data));
    else return false;
    meta[tk] = rt;
    meta[dk] = !!remoteObj.del;
    return true;
  }

  function applyState(st, meta, rostersOut, minisOut, sharedOut, photosOut, origKeyBySafe) {
    var changed = false, sections = {};
    if (st.rosters && typeof st.rosters === 'object') {
      for (var rid in st.rosters) {
        if (!Object.prototype.hasOwnProperty.call(st.rosters, rid)) continue;
        var sItem = st.rosters[rid];
        if (!sItem || typeof sItem !== 'object') continue;
        var stT = Number(sItem.t || 0);
        var lItem = rostersOut[rid];
        var lT = lItem ? Number(lItem.t || 0) : 0;
        var liveDelT = Number(meta.delRosters[rid] || 0);
        var liveTsT = Number(meta.rostersTs[rid] || 0);
        var keyName = ROSTER_PREFIX + rid + '.json';
        if (sItem.del) {
          if (stT >= liveTsT) {
            if (lsGet(keyName)) { lsDel(keyName); changed = true; sections.rosters = true; }
            meta.delRosters[rid] = Math.max(liveDelT, stT);
            delete meta.rostersTs[rid];
          }
        } else if (sItem.data && typeof sItem.data === 'object') {
          if (stT > liveDelT && (!lsGet(keyName) || stT > Math.max(lT, liveTsT))) {
            lsSet(keyName, JSON.stringify(sItem.data));
            meta.rostersTs[rid] = stT;
            delete meta.delRosters[rid];
            changed = true;
            sections.rosters = true;
          }
        }
      }
    }
    if (applyList(F_MINIS, st.minis, minisOut, meta.minisTs, meta.delMinis)) { changed = true; sections.minis = true; }
    if (applyList(F_SHARED, st.minis_shared, sharedOut, meta.sharedTs, meta.delShared)) { changed = true; sections.minis = true; }
    if (applySingle(F_BATTLE, st.battle, meta, 'battleT', 'battleDel')) { changed = true; sections.battle = true; }
    if (applySingle(F_BATTLE40K, st.battle40k, meta, 'battle40kT', 'battle40kDel')) { changed = true; sections.battle = true; }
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
    return { changed: changed, sections: sections };
  }

  function mergeSectionInto(dst, src) {
    var changed = false;
    for (var id in src) {
      if (!Object.prototype.hasOwnProperty.call(src, id)) continue;
      var inc = src[id];
      if (!inc || typeof inc !== 'object') continue;
      var it = Number(inc.t || 0);
      var incDel = !!inc.del;
      var cur = dst[id];
      var curT = cur ? Number(cur.t || 0) : 0;
      var curDel = cur ? !!cur.del : false;
      if (!cur || it > curT || (it === curT && incDel && !curDel)) {
        var nw = { t: it, del: incDel, data: incDel ? null : inc.data };
        if (inc.fileId) nw.fileId = inc.fileId;
        dst[id] = nw;
        changed = true;
      }
    }
    return changed;
  }

  function mergeCloudStateInto(dst, src) {
    if (!dst || !src || typeof src !== 'object') return;
    if (!dst.rosters) dst.rosters = {};
    if (!dst.minis) dst.minis = {};
    if (!dst.minis_shared) dst.minis_shared = {};
    if (!dst.photos) dst.photos = {};
    mergeSectionInto(dst.rosters, src.rosters || {});
    mergeSectionInto(dst.minis, src.minis || {});
    mergeSectionInto(dst.minis_shared, src.minis_shared || {});
    mergeSectionInto(dst.photos, src.photos || {});
    if (src.battle && typeof src.battle === 'object') {
      var bt = Number(src.battle.t || 0), dbt = dst.battle ? Number(dst.battle.t || 0) : 0;
      if (!dst.battle || bt > dbt || (bt === dbt && src.battle.del && !dst.battle.del)) dst.battle = src.battle;
    }
    if (src.battle40k && typeof src.battle40k === 'object') {
      var bt4 = Number(src.battle40k.t || 0), dbt4 = dst.battle40k ? Number(dst.battle40k.t || 0) : 0;
      if (!dst.battle40k || bt4 > dbt4 || (bt4 === dbt4 && src.battle40k.del && !dst.battle40k.del)) dst.battle40k = src.battle40k;
    }
    if (src.profile && typeof src.profile === 'object') {
      if (!dst.profile || Number(src.profile.t || 0) > Number(dst.profile.t || 0)) dst.profile = src.profile;
    }
  }

  // ================================================================ 1) Google Drive API (appDataFolder)
  function gdHeaders(token, extra) {
    var h = { Authorization: 'Bearer ' + token };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  function gdCheck(r) {
    if (r.status === 401) {
      lsSet(K_GD_EXPIRES, '0');
      throw new Error('Сессия Google истекла — обновите вход');
    }
    if (!r.ok && r.status !== 404) throw new Error('Google Drive HTTP ' + r.status);
    return r;
  }

  function gdFindStates(token) {
    var q = encodeURIComponent("name='state.json' and trashed=false");
    return fetch('https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=' + q + '&fields=files(id,modifiedTime,version)&orderBy=modifiedTime%20desc&pageSize=10', {
      headers: gdHeaders(token)
    }).then(gdCheck).then(function (r) { return r.json(); }).then(function (j) {
      return (j && Array.isArray(j.files)) ? j.files : [];
    });
  }

  function gdMultipart(token, metaObj, mediaBlob, url) {
    var bnd = 'lr_bnd_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    var head = '--' + bnd + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'
      + JSON.stringify(metaObj)
      + '\r\n--' + bnd + '\r\nContent-Type: ' + (mediaBlob.type || 'application/octet-stream') + '\r\n\r\n';
    var tail = '\r\n--' + bnd + '--\r\n';
    var body = new Blob([head, mediaBlob, tail], { type: 'multipart/related; boundary=' + bnd });
    return fetch(url, {
      method: 'POST',
      headers: gdHeaders(token, { 'Content-Type': 'multipart/related; boundary=' + bnd }),
      body: body
    }).then(gdCheck).then(function (r) { return r.json(); });
  }

  function gdSaveState(token, stateId, stObj) {
    var blob = new Blob([JSON.stringify(stObj)], { type: 'application/json' });
    if (stateId) {
      return fetch('https://www.googleapis.com/upload/drive/v3/files/' + stateId + '?uploadType=media&fields=id,modifiedTime,version', {
        method: 'PATCH',
        headers: gdHeaders(token, { 'Content-Type': 'application/json; charset=UTF-8' }),
        body: blob
      }).then(gdCheck).then(function (r) { return r.json(); });
    }
    return gdMultipart(token, { name: 'state.json', parents: ['appDataFolder'] }, blob,
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime,version');
  }

  function gdUploadPhoto(token, existingId, name, blob) {
    if (existingId) {
      return fetch('https://www.googleapis.com/upload/drive/v3/files/' + existingId + '?uploadType=media&fields=id', {
        method: 'PATCH',
        headers: gdHeaders(token, { 'Content-Type': 'image/jpeg' }),
        body: blob
      }).then(function (r) {
        if (r.status === 401) gdCheck(r);
        if (r.ok) return r.json().then(function (j) { return j.id; });
        return gdMultipart(token, { name: name, parents: ['appDataFolder'] }, blob,
          'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id').then(function (j) { return j.id; });
      });
    }
    return gdMultipart(token, { name: name, parents: ['appDataFolder'] }, blob,
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id').then(function (j) { return j.id; });
  }

  function doSyncGoogleDrive() {
    var token = lsGet(K_GD_ACCESS).trim();
    var exp = Number(lsGet(K_GD_EXPIRES) || 0);
    if (!token || Date.now() >= exp) {
      return Promise.reject(new Error('Сессия Google истекла — обновите вход'));
    }
    var dirty = lsGet(K_DIRTY) !== '0';
    var cachedVer = lsGet(K_GD_REMOTE_VER);

    return gdFindStates(token).then(function (stateFiles) {
      var stateMeta = stateFiles.length ? stateFiles[0] : null;
      var stateId = stateMeta ? stateMeta.id : '';
      var remoteVer = stateMeta ? (String(stateMeta.modifiedTime || '') + ':' + String(stateMeta.version || '')) : '';
      var extraStateIds = [];
      for (var ei = 1; ei < stateFiles.length; ei++) {
        if (stateFiles[ei] && stateFiles[ei].id && stateFiles[ei].id !== stateId) extraStateIds.push(stateFiles[ei].id);
      }
      if (!dirty && !extraStateIds.length && stateId && remoteVer && remoteVer === cachedVer) {
        lsSet(K_GD_STATE_ID, stateId);
        lsSet(K_LAST_OK, String(Date.now()));
        lsSet(K_LAST_ERR, '');
        return { changed: false, sections: {} };
      }

      var loadSt = stateId
        ? fetch('https://www.googleapis.com/drive/v3/files/' + stateId + '?alt=media', { headers: gdHeaders(token) })
            .then(gdCheck).then(function (r) { return r.status === 404 ? null : r.json(); }).catch(function () { return null; })
        : Promise.resolve(null);

      var loadExtras = Promise.all(extraStateIds.map(function (eid) {
        return fetch('https://www.googleapis.com/drive/v3/files/' + eid + '?alt=media', { headers: gdHeaders(token) })
          .then(gdCheck).then(function (r) { return r.status === 404 ? null : r.json(); }).catch(function () { return null; });
      }));

      return Promise.all([loadSt, listPhotoKeys(), loadExtras]).then(function (pair) {
        var st = (pair[0] && typeof pair[0] === 'object') ? pair[0] : { v: 1, rev: 0, updatedAt: 0, rosters: {}, minis: {}, minis_shared: {}, battle: null, battle40k: null, profile: null, photos: {} };
        if (!st.rosters) st.rosters = {};
        if (!st.minis) st.minis = {};
        if (!st.minis_shared) st.minis_shared = {};
        if (!st.photos) st.photos = {};
        var extras = pair[2] || [];
        for (var xi = 0; xi < extras.length; xi++) {
          if (extras[xi] && typeof extras[xi] === 'object') mergeCloudStateInto(st, extras[xi]);
        }

        var startGen = metaGen;
        var meta = loadMeta();
        observeCloudState(meta, st);
        var rostersOut = packRosters(meta);
        var minisOut = packList(F_MINIS, meta.minisTs, meta.delMinis, 'added');
        var sharedOut = packList(F_SHARED, meta.sharedTs, meta.delShared, 'imported');
        var battleOut = packSingle(F_BATTLE, meta.battleT, meta.battleDel);
        var battle40kOut = packSingle(F_BATTLE40K, meta.battle40kT, meta.battle40kDel);
        var profOut = packProfile(meta);

        var photosOut = {}, origKeyBySafe = {};
        var pkeys = pair[1] || [];
        for (var pi = 0; pi < pkeys.length; pi++) {
          var rawPk = pkeys[pi], sk = safeKey(rawPk);
          origKeyBySafe[sk] = rawPk;
          var pm = meta.photos[sk];
          if (pm && pm.del) continue;
          var pt = (pm && Number(pm.t)) ? Number(pm.t) : 1000;
          photosOut[sk] = { t: pt, del: false, hasBlob: true };
          meta.photos[sk] = { t: pt, del: false };
        }
        for (var dk in meta.photos) {
          if (Object.prototype.hasOwnProperty.call(meta.photos, dk) && !photosOut[dk] && meta.photos[dk] && meta.photos[dk].del) {
            photosOut[dk] = { t: Number(meta.photos[dk].t || 0), del: true, hasBlob: false };
          }
        }

        var remoteChanged = !stateId || extraStateIds.length > 0;
        if (mergeSectionInto(st.rosters, rostersOut)) remoteChanged = true;
        if (mergeSectionInto(st.minis, minisOut)) remoteChanged = true;
        if (mergeSectionInto(st.minis_shared, sharedOut)) remoteChanged = true;
        if (battleOut && Number(battleOut.t) > (st.battle ? Number(st.battle.t || 0) : 0)) { st.battle = battleOut; remoteChanged = true; }
        if (battle40kOut && Number(battle40kOut.t) > (st.battle40k ? Number(st.battle40k.t || 0) : 0)) { st.battle40k = battle40kOut; remoteChanged = true; }
        if (profOut && (Number(profOut.t) > (st.profile ? Number(st.profile.t || 0) : 0) || (!st.profile && profOut.user_name))) {
          st.profile = profOut;
          remoteChanged = true;
        }

        var photoChain = Promise.resolve();
        Object.keys(photosOut).forEach(function (pk) {
          var inc = photosOut[pk], cur = st.photos[pk];
          var incT = Number(inc.t || 0), curT = cur ? Number(cur.t || 0) : 0;
          if (inc.del) {
            if (!cur || incT > curT) {
              photoChain = photoChain.then(function () {
                if (cur && cur.fileId) {
                  return fetch('https://www.googleapis.com/drive/v3/files/' + cur.fileId, { method: 'DELETE', headers: gdHeaders(token) }).catch(function () { });
                }
              }).then(function () {
                st.photos[pk] = { t: incT, del: true };
                remoteChanged = true;
              });
            }
          } else if (inc.hasBlob && (!cur || cur.del || !cur.fileId || incT > curT)) {
            photoChain = photoChain.then(function () {
              if (!window.lrPhotos || !window.lrPhotos.getBlob) return;
              var origK = origKeyBySafe[pk] || pk;
              return window.lrPhotos.getBlob(origK, PHOTO_MAX).then(function (blob) {
                if (!blob) return;
                return gdUploadPhoto(token, cur && cur.fileId, 'ph_' + pk + '.jpg', blob).then(function (fid) {
                  if (fid) {
                    st.photos[pk] = { t: incT, del: false, fileId: fid };
                    remoteChanged = true;
                  }
                });
              }).catch(function () { });
            });
          }
        });

        return photoChain.then(function () {
          if (!remoteChanged) return { id: stateId, ver: remoteVer };
          st.rev = Number(st.rev || 0) + 1;
          var upTs = Math.max(Date.now(), Number(meta.maxTs || 0));
          st.updatedAt = upTs;
          observeTs(meta, upTs);
          return gdSaveState(token, stateId, st).then(function (saved) {
            var delChain = Promise.resolve();
            extraStateIds.forEach(function (eid) {
              delChain = delChain.then(function () {
                return fetch('https://www.googleapis.com/drive/v3/files/' + eid, { method: 'DELETE', headers: gdHeaders(token) }).catch(function () { });
              });
            });
            return delChain.then(function () {
              return {
                id: (saved && saved.id) || stateId,
                ver: saved ? (String(saved.modifiedTime || '') + ':' + String(saved.version || '')) : remoteVer
              };
            });
          });
        }).then(function (savedInfo) {
          mergeLiveMeta(meta, loadMeta());
          applying = true;
          var res;
          try { res = applyState(st, meta, rostersOut, minisOut, sharedOut, photosOut, origKeyBySafe); }
          finally { applying = false; }

          var downChain = Promise.resolve();
          Object.keys(st.photos).forEach(function (pk) {
            var sp = st.photos[pk];
            if (!sp || sp.del || !sp.fileId) return;
            var lp = photosOut[pk];
            if (lp && lp.hasBlob && Number(sp.t || 0) <= Number(lp.t || 0)) return;
            downChain = downChain.then(function () {
              if (!window.lrPhotos || !window.lrPhotos.saveBlobSilent) return;
              return fetch('https://www.googleapis.com/drive/v3/files/' + sp.fileId + '?alt=media', { headers: gdHeaders(token) })
                .then(gdCheck).then(function (r) { return r.blob(); })
                .then(function (blob) { return window.lrPhotos.saveBlobSilent(pk, blob); })
                .then(function () {
                  meta.photos[pk] = { t: Number(sp.t || 0), del: false };
                  res.changed = true;
                  res.sections.photos = true;
                }).catch(function () { });
            });
          });

          return downChain.then(function () {
            mergeLiveMeta(meta, loadMeta());
            saveMeta(meta);
            var mutated = (metaGen !== startGen);
            if (mutated) pendingAgain = true;
            lsSet(K_GD_STATE_ID, savedInfo.id || '');
            lsSet(K_GD_REMOTE_VER, savedInfo.ver || '');
            lsSet(K_LAST_OK, String(Date.now()));
            lsSet(K_LAST_ERR, '');
            lsSet(K_DIRTY, mutated ? '1' : '0');
            return res;
          });
        });
      });
    });
  }

  // ================================================================ 2) Запасной режим: свой скрипт Apps Script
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

  function doSyncRelayOnce() {
    var syncKey = getKey(), syncUrl = getUrl();
    var clientRev = Number(lsGet(K_REV) || 0);
    var dirty = lsGet(K_DIRTY) !== '0';
    var startGen = metaGen;
    var meta = loadMeta();
    var rostersOut = packRosters(meta);
    var minisOut = packList(F_MINIS, meta.minisTs, meta.delMinis, 'added');
    var sharedOut = packList(F_SHARED, meta.sharedTs, meta.delShared, 'imported');
    var battleOut = packSingle(F_BATTLE, meta.battleT, meta.battleDel);
    var battle40kOut = packSingle(F_BATTLE40K, meta.battle40kT, meta.battle40kDel);
    var profOut = packProfile(meta);
    var photosOut = {}, origKeyBySafe = {};

    return listPhotoKeys().then(function (pkeys) {
      for (var pi = 0; pi < pkeys.length; pi++) {
        var rawPk = pkeys[pi], sk = safeKey(rawPk);
        origKeyBySafe[sk] = rawPk;
        var pm = meta.photos[sk];
        if (pm && pm.del) continue;
        var pt = (pm && Number(pm.t)) ? Number(pm.t) : 1000;
        photosOut[sk] = { t: pt, del: false, hasBlob: true };
        meta.photos[sk] = { t: pt, del: false };
      }
      for (var dk in meta.photos) {
        if (Object.prototype.hasOwnProperty.call(meta.photos, dk) && !photosOut[dk] && meta.photos[dk] && meta.photos[dk].del) {
          photosOut[dk] = { t: Number(meta.photos[dk].t || 0), del: true, hasBlob: false };
        }
      }
      return postJson(syncUrl, {
        kind: 'sync_merge', key: syncKey, clientRev: clientRev, dirty: dirty,
        rosters: rostersOut, minis: minisOut, minis_shared: sharedOut,
        battle: battleOut, battle40k: battle40kOut, profile: profOut, photos: photosOut
      });
    }).then(function (resp) {
      if (!resp.ok) throw new Error(friendlyErr(resp.error));
      var newRev = Number(resp.rev || clientRev);
      if (resp.unchanged) {
        mergeLiveMeta(meta, loadMeta());
        saveMeta(meta);
        var mutatedU = (metaGen !== startGen);
        if (mutatedU) pendingAgain = true;
        lsSet(K_REV, String(newRev));
        lsSet(K_LAST_OK, String(Date.now()));
        lsSet(K_LAST_ERR, '');
        lsSet(K_DIRTY, mutatedU ? '1' : '0');
        return { changed: false, sections: {} };
      }
      var st = (resp.state && typeof resp.state === 'object') ? resp.state : {};
      observeCloudState(meta, st);
      mergeLiveMeta(meta, loadMeta());
      applying = true;
      var res;
      try { res = applyState(st, meta, rostersOut, minisOut, sharedOut, photosOut, origKeyBySafe); }
      finally { applying = false; }

      var chain = Promise.resolve();
      (Array.isArray(resp.needUploadPhotos) ? resp.needUploadPhotos : []).forEach(function (spk) {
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
      (Array.isArray(resp.needDownloadPhotos) ? resp.needDownloadPhotos : []).forEach(function (spk) {
        chain = chain.then(function () {
          if (!window.lrPhotos || !window.lrPhotos.saveB64Silent) return;
          return postJson(syncUrl, { kind: 'sync_photo_get', key: syncKey, photoKey: spk }).then(function (gr) {
            if (!gr || !gr.ok || !gr.b64) return;
            return window.lrPhotos.saveB64Silent(spk, gr.b64).then(function () {
              var remotePt = (st.photos && st.photos[spk]) ? Number(st.photos[spk].t || 0) : Date.now();
              meta.photos[spk] = { t: remotePt, del: false };
              res.changed = true;
              res.sections.photos = true;
            });
          }).catch(function () { });
        });
      });
      return chain.then(function () {
        mergeLiveMeta(meta, loadMeta());
        saveMeta(meta);
        var mutatedR = (metaGen !== startGen);
        if (mutatedR) pendingAgain = true;
        lsSet(K_REV, String(newRev));
        lsSet(K_LAST_OK, String(Date.now()));
        lsSet(K_LAST_ERR, '');
        lsSet(K_DIRTY, mutatedR ? '1' : '0');
        return res;
      });
    });
  }

  // ================================================================ запуск и управление
  function startSync(showToast) {
    if (!enabled()) {
      if (showToast) notifyToast('Сначала войдите через Google Диск');
      return;
    }
    if (getMode() === 'gdrive' && needReauth()) {
      lsSet(K_LAST_ERR, 'Сессия Google истекла — обновите вход');
      emitState(false, '');
      if (showToast) googleSignIn();
      return;
    }
    if (running) { pendingAgain = true; return; }
    running = true;
    emitState(false, '');

    var changedAny = false, mergedSections = {}, errMsg = '', passes = 0;
    function runPass() {
      pendingAgain = false;
      passes++;
      var p = getMode() === 'gdrive' ? doSyncGoogleDrive() : doSyncRelayOnce();
      return p.then(function (res) {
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
        try { if (window.lrSyncApplied) window.lrSyncApplied(JSON.stringify(mergedSections)); } catch (e) { }
      }
      var msg = showToast ? (errMsg ? ('Синхронизация: ' + errMsg) : (changedAny ? 'Синхронизировано (данные обновлены) ✓' : 'Синхронизировано ✓')) : '';
      if (msg) notifyToast(msg);
      emitState(changedAny, msg);
    });
  }

  function syncAuto() {
    if (!enabled()) return;
    if (getMode() === 'gdrive' && needReauth()) return;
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
    lsSet(K_MODE, 'relay');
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
    lsDel(K_MODE);
    lsDel(K_KEY);
    lsDel(K_GD_ACCESS);
    lsDel(K_GD_EXPIRES);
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
    if (!enabled()) return;
    if (document.hidden) {
      if (lsGet(K_DIRTY) !== '0' && !running) {
        clearTimeout(debounceTimer);
        startSync(false);
      }
    } else {
      syncAuto();
    }
  });
  window.addEventListener('pagehide', function () {
    if (enabled() && lsGet(K_DIRTY) !== '0' && !running) {
      clearTimeout(debounceTimer);
      startSync(false);
    }
  });
  window.addEventListener('focus', function () {
    if (enabled()) syncAuto();
  });
  ensurePoll();

  window.lrSync = {
    DEFAULT_URL: DEFAULT_URL,
    mode: getMode,
    needReauth: needReauth,
    googleSignIn: googleSignIn,
    enabled: enabled,
    status: status,
    getState: function () { return getState(false, ''); },
    configure: configure,
    disable: disable,
    syncNow: syncNow,
    syncAuto: syncAuto,
    nextStamp: nextStamp,
    touchRoster: touchRoster,
    touchMinis: touchMinis,
    touchShared: touchShared,
    touchBattle: touchBattle,
    touchProfile: touchProfile,
    touchPhoto: touchPhoto
  };
})();
