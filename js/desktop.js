/* Liber Rosterum — ПК-версия: командный пункт, боковое меню, шапка и сводка.
   Работает только при window.LR_IS_DESKTOP; телефонная версия этот файл не использует. */
(function () {
  'use strict';
  if (!window.LR_IS_DESKTOP) return;

  // ------------------------------------------------------------------ иконки
  var ICONS = {
    home: '<path d="M5 21V5l7-2 7 2v16"/><path d="M9 21v-5h6v5M5 9h14M9 4v5M15 4v5"/>',
    rosters: '<path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    smart: '<circle cx="12" cy="12" r="3.1"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/><circle cx="12" cy="12" r="8.2" stroke-opacity=".35"/>',
    minis: '<path d="M12 3 19 6v5.4c0 4.4-2.9 7.7-7 9.6-4.1-1.9-7-5.2-7-9.6V6l7-3Z"/><path d="m9 11.7 2.1 2.1 4-4.2"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
    book: '<path d="M4 5.5c2.8-.9 5.3-.7 8 .9 2.7-1.6 5.2-1.8 8-.9v12.8c-2.8-.9-5.3-.7-8 .9-2.7-1.6-5.2-1.8-8-.9V5.5Z"/><path d="M12 6.4v12.8"/>',
    news: '<path d="M5 4h11l3 3v13H5z"/><path d="M16 4v3h3M8 11h8M8 14.5h8M8 18h5"/>',
    systems: '<circle cx="12" cy="12" r="3.4"/><ellipse cx="12" cy="12" rx="9.5" ry="4.2" transform="rotate(-24 12 12)"/><circle cx="20" cy="8.6" r="1.2" fill="currentColor" stroke="none"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="8.4" stroke-opacity=".35"/>',
    crown: '<path d="M3.5 18 2.5 8.5l5 4L12 5l4.5 7.5 5-4-1 9.5h-17Z"/><path d="M4.5 21h15"/>',
    heart: '<path d="M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10Z"/>',
    chat: '<path d="M21 4 3 11l7 2.5L12.5 21 21 4Z"/><path d="m10 13.5 5-5"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.8 5.8a9 9 0 0 1 0 12.4"/>',
    soundOff: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m16 9 5 6M21 9l-5 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    import: '<path d="M12 3v11M8 10l4 4 4-4"/><path d="M4 16v4h16v-4"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6H5V6h6"/>',
    skull: '<path d="M12 3a8 8 0 0 0-8 8c0 2.6 1.2 4.4 3 5.6V20h10v-3.4c1.8-1.2 3-3 3-5.6a8 8 0 0 0-8-8Z"/><circle cx="9" cy="11" r="1.5"/><circle cx="15" cy="11" r="1.5"/><path d="M11 20v-3M13 20v-3"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5M12 17.2v.2"/>',
    copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 16V6a2 2 0 0 1 2-2h8"/>',
    seal: '<path d="M12 2.5 15 5l3.8-.3.9 3.7 2.8 2.6-1.7 3.4 1.7 3.4-2.8 2.6-.9 3.7L15 19l-3 2.5L9 19l-3.8.3-.9-3.7-2.8-2.6L3.2 9.6 0 8.6l2.8-2.6.9-3.7L9 5l3-2.5Z" transform="translate(2.5 2)" stroke-opacity=".0"/><circle cx="12" cy="10" r="5"/><path d="M9 15.2 7.7 21l4.3-2.4 4.3 2.4-1.3-5.8"/>'
  };
  function svgIco(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  function setIco(el, name) { if (el) el.innerHTML = svgIco(name); }

  // ------------------------------------------------------------------ утилиты
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }
  function fmtDate(ts) {
    if (!ts) return '';
    var d = new Date(ts), now = new Date();
    var same = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    if (same) return 'сегодня, ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var s = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    if (d.getFullYear() !== now.getFullYear()) s += ' ' + d.getFullYear();
    return s;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function initial(s) { s = String(s || '').trim(); return s ? s.charAt(0).toUpperCase() : 'К'; }
  function num(v) { var x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(x) ? x : 0; }

  // ------------------------------------------------------------------ состояние
  var state = {
    sys: 'hh3', sysTitle: 'Ересь Хоруса', sysSub: 'Ересь · третья редакция',
    sysDesc: 'Ересь Хоруса, 3-я редакция: ростеры, умный подбор, битвы по миссиям и коллекция миниатюр.',
    store: true, rosters: [], rosterCount: 0, minisCount: 0, battle: null,
    soundMuted: false, soundOn: true, dark: true, name: 'Командир', rawName: '',
    hasName: false, statsUndecided: false, supportCode: '', supporter: false, supporters: [],
    version: '4.78', donateUrl: 'https://boosty.to/_moryak_/donate', chatUrl: 'https://t.me/+S1D50jQzBmA0ZTcy'
  };
  var navState = { key: 'boot', title: 'Загрузка…', sub: '', back: false };
  var hasInfo = false;
  var promptState = { namePrompted: false, statsPrompted: false };
  var modalType = null;

  var root = document.documentElement;
  var desk = $('#desk');
  var dash = $('#dash');
  var inspector = $('#inspector');
  var stageWrap = $('#stageWrap');
  var modalRoot = $('#modalRoot');
  var toastRoot = $('#toastRoot');
  var refs = {
    brandSub: $('#brandSub'), sysPillText: $('#sysPillText'), crumbTitle: $('#crumbTitle'), btnBack: $('#btnBack'),
    clockTime: $('#clockTime'), clockDate: $('#clockDate'), icoSound: $('#icoSound'), icoTheme: $('#icoTheme'),
    sideInitial: $('#sideInitial'), userInitial: $('#userInitial'), sideName: $('#sideName'), userNameTop: $('#userNameTop'),
    sideCode: $('#sideCode'), navRosterCount: $('#navRosterCount'), navMinisCount: $('#navMinisCount'),
    navSmartLabel: $('#navSmartLabel'), navBattleLabel: $('#navBattleLabel'), railToggle: $('#railToggle'),
    btnSound: $('#btnSound'), btnTheme: $('#btnTheme')
  };

  // ------------------------------------------------------------------ иконки и рейка
  Array.prototype.forEach.call(document.querySelectorAll('.ico[data-ico]'), function (el) { setIco(el, el.getAttribute('data-ico')); });

  var RAIL_KEY = 'lr_desk_rail';
  var railOn = false;
  function applyRail(on, persist) {
    railOn = !!on;
    root.classList.toggle('rail', railOn);
    if (refs.railToggle) refs.railToggle.title = railOn ? 'Развернуть меню' : 'Свернуть меню';
    if (persist) { try { localStorage.setItem(RAIL_KEY, railOn ? '1' : '0'); } catch (e) { } }
    scheduleLayout();
  }
  (function () {
    var saved = null;
    try { saved = localStorage.getItem(RAIL_KEY); } catch (e) { }
    applyRail(saved === null ? window.innerWidth < 1260 : saved === '1', false);
  })();
  if (refs.railToggle) refs.railToggle.addEventListener('click', function () { applyRail(!railOn, true); });

  // ------------------------------------------------------------------ размер рабочей области для TeaVM-холста
  var layoutRaf = 0;
  function computeView() {
    var r = stageWrap.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    var next = { left: Math.round(r.left * 100) / 100, top: Math.round(r.top * 100) / 100, width: Math.round(r.width * 100) / 100, height: Math.round(r.height * 100) / 100 };
    var old = window.LRVIEW;
    var changed = !old || Math.abs(old.left - next.left) > 0.2 || Math.abs(old.top - next.top) > 0.2 ||
      Math.abs(old.width - next.width) > 0.2 || Math.abs(old.height - next.height) > 0.2;
    if (changed) {
      window.LRVIEW = next;
      if (old) window.dispatchEvent(new Event('resize'));
    }
  }
  function scheduleLayout() {
    if (layoutRaf) return;
    layoutRaf = requestAnimationFrame(function () { layoutRaf = 0; computeView(); });
  }
  window.addEventListener('resize', scheduleLayout);
  if (window.ResizeObserver) { try { new ResizeObserver(scheduleLayout).observe(stageWrap); } catch (e) { } }
  computeView();

  // ------------------------------------------------------------------ часы
  function tickClock() {
    var d = new Date();
    refs.clockTime.textContent = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    refs.clockDate.textContent = d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
  }
  tickClock();
  setInterval(tickClock, 15000);

  // ------------------------------------------------------------------ вызов Java-моста
  function callJava(action, arg) {
    if (typeof window.lrDeskAction === 'function') {
      try { window.lrDeskAction(action, arg == null ? '' : String(arg)); } catch (e) { /* мост ещё не готов */ }
    }
  }
  function openUrl(url) {
    if (!url) return;
    try { window.open(url, '_blank', 'noopener'); } catch (e) { }
  }

  // ------------------------------------------------------------------ командный пункт: эмблемы
  var EMBLEM_HH3 = '<svg viewBox="0 0 260 260" aria-hidden="true">' +
    '<circle cx="130" cy="130" r="116" fill="none" stroke="currentColor" stroke-opacity=".26" stroke-width="1"/>' +
    '<circle cx="130" cy="130" r="108" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="2.2" stroke-dasharray="2 8"/>' +
    '<circle cx="130" cy="130" r="78" fill="rgba(0,0,0,.16)" stroke="currentColor" stroke-opacity=".36" stroke-width="1"/>' +
    '<g stroke="currentColor" stroke-linecap="round" fill="none">' +
    '<path d="M130 14v34M130 212v34M14 130h34M212 130h34" stroke-width="2.2" stroke-opacity=".85"/>' +
    '<path d="M48 48l24 24M188 188l24 24M212 48l-24 24M72 188l-24 24" stroke-width="1.3" stroke-opacity=".5"/>' +
    '<path d="M93 32l8 22M167 32l-8 22M228 93l-22 8M228 167l-22-8M93 228l8-22M167 228l-8-22M32 93l22 8M32 167l22-8" stroke-width="1.4" stroke-opacity=".55"/>' +
    '</g>' +
    '<g fill="none" stroke="currentColor" stroke-linecap="round">' +
    '<path d="M58 130c28-36 46-46 72-46s44 10 72 46" stroke-width="3"/>' +
    '<path d="M58 130c28 34 46 44 72 44s44-10 72-44" stroke-width="3"/>' +
    '<path d="M84 104c14-10 28-14 46-14s32 4 46 14" stroke-width="1.4" stroke-opacity=".65"/>' +
    '</g>' +
    '<circle cx="130" cy="130" r="27" fill="rgba(216,181,104,.16)" stroke="currentColor" stroke-width="2.4"/>' +
    '<circle cx="130" cy="130" r="11" fill="currentColor"/>' +
    '<circle cx="135.5" cy="125" r="3.1" fill="rgba(255,248,225,.8)"/>' +
    '<g fill="none" stroke="currentColor" stroke-linecap="round">' +
    '<path d="M108 162l-10 22M130 174v40M130 214l-12-12M130 214l12-12" stroke-width="3"/>' +
    '<path d="M152 162l10 22" stroke-width="3"/>' +
    '<path d="M96 130h-22M164 130h22" stroke-width="2" stroke-opacity=".7"/>' +
    '</g></svg>';
  var EMBLEM_40K = '<svg viewBox="0 0 260 260" aria-hidden="true">' +
    '<circle cx="130" cy="130" r="112" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="1"/>' +
    '<circle cx="130" cy="130" r="102" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="1 7"/>' +
    '<g fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">' +
    '<path d="M126 122 72 92 36 96l22 12-24 8 30 4-16 12 34 0 28 10 16-8Z"/>' +
    '<path d="M134 122 188 92l36 4-22 12 24 8-30 4 16 12-34 0-28 10-16-8Z"/>' +
    '</g>' +
    '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-opacity=".75">' +
    '<path d="M46 116l30 8M50 138l28 2M62 156l22-6M214 116l-30 8M210 138l-28 2M198 156l-22-6" stroke-width="1.5"/>' +
    '</g>' +
    '<path d="M130 66l42 15v39c0 30-20 52-42 64-22-12-42-34-42-64V81Z" fill="rgba(0,0,0,.25)" stroke="currentColor" stroke-width="3"/>' +
    '<circle cx="130" cy="122" r="23" fill="rgba(143,185,222,.16)" stroke="currentColor" stroke-width="2.4"/>' +
    '<path d="M130 96l7.5 17 18.5 2-14 12 4 18.5L130 136l-16 9.5 4-18.5-14-12 18.5-2Z" fill="currentColor"/>' +
    '<path d="M112 186h36M130 186v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' +
    '</svg>';

  // ------------------------------------------------------------------ командный пункт
  function rosterRowHtml(r) {
    var pts = num(r.pts), lim = Math.max(1, num(r.limit));
    var pct = Math.max(0, Math.min(100, (pts / lim) * 100));
    var cls = r.over ? ' over' : '';
    var seal = r.errs > 0
      ? '<span class="r-seal bad">ошибок: ' + r.errs + '</span>'
      : '<span class="r-seal ok">проверен</span>';
    var meta = esc(r.faction || '') + (r.updated ? ' · ' + fmtDate(r.updated) : '');
    return '<button class="r-row" data-act="openRoster" data-id="' + esc(r.id) + '">' +
      '<span class="r-hex">' + esc(initial(r.faction || r.name)) + '</span>' +
      '<span class="r-main"><span class="r-name">' + esc(r.name || 'Без названия') + '</span><span class="r-fac">' + meta + seal + '</span></span>' +
      '<span class="r-side"><span class="r-pts' + cls + '">' + esc(r.pts) + ' <small>/ ' + esc(r.limit) + ' очк.</small></span>' +
      '<span class="r-bar"><i style="width:' + pct.toFixed(1) + '%"></i></span></span>' +
      '</button>';
  }

  function heroHtml() {
    var is40k = state.sys === 'wh40k';
    var n = state.rosterCount || (state.rosters ? state.rosters.length : 0);
    var actions =
      '<button class="btn btn-gold" data-act="newroster"><span class="ico">' + svgIco('plus') + '</span>Новый ростер</button>' +
      '<button class="btn btn-steel" data-act="smart"><span class="ico">' + svgIco('smart') + '</span>' + (is40k ? 'Умный ростер 40k' : 'Умный ростер') + '</button>' +
      '<button class="btn btn-ghost" data-act="importRoster"><span class="ico">' + svgIco('import') + '</span>Импорт .ros / .rosz</button>';
    return '<section class="hero">' +
      '<div class="hero-main">' +
      '<div class="hero-kicker"><span class="kicker-line"></span>Командный пункт<span class="kicker-line"></span></div>' +
      '<h1>LIBER <span>ROSTERUM</span></h1>' +
      '<div class="hero-sys">' + esc(state.sysSub || state.sysTitle) + '</div>' +
      '<p class="hero-text">' + esc(state.sysDesc || '') + (n ? '' : ' Соберите первую армию или перенесите готовый ростер из New Recruit.') + '</p>' +
      '<div class="hero-actions">' + actions + '</div>' +
      '</div>' +
      '<div class="hero-art">' + (is40k ? EMBLEM_40K : EMBLEM_HH3) + '</div>' +
      '</section>';
  }

  function statsHtml() {
    var is40k = state.sys === 'wh40k';
    var n = state.rosterCount || 0, m = state.minisCount || 0, b = state.battle;
    var battleVal = b ? (b.s0 + ' : ' + b.s1) : '—';
    var battleLbl = b ? ('битва · ход ' + b.round + ' из ' + b.turns) : 'активной битвы нет';
    function card(act, icon, val, lbl) {
      return '<button class="stat-card" data-act="' + act + '">' +
        '<span class="stat-ico"><span class="ico">' + svgIco(icon) + '</span></span>' +
        '<span class="stat-text"><span class="stat-val">' + esc(val) + '</span><span class="stat-lbl">' + esc(lbl) + '</span></span></button>';
    }
    return '<div class="stat-row">' +
      card('rosters', 'rosters', String(n), n === 0 ? 'ростеров в архиве' : (n + ' ' + plural(n, 'ростер', 'ростера', 'ростеров') + ' в архиве')) +
      card('minis', 'minis', String(m), m === 0 ? 'коллекция пуста' : (m + ' ' + plural(m, 'миниатюра', 'миниатюры', 'миниатюр') + ' в коллекции')) +
      card('battle', 'dice', battleVal, battleLbl) +
      card('systems', 'systems', is40k ? '40,000' : 'Ересь Хоруса', is40k ? 'Warhammer 40,000' : 'игровая система') +
      '</div>';
  }

  function battleBannerHtml() {
    var b = state.battle;
    if (!b) return '';
    return '<div class="battle-banner">' +
      '<span class="bb-ico">' + svgIco('dice') + '</span>' +
      '<span class="bb-text"><span class="bb-cap">Битва в разгаре</span>' +
      '<span class="bb-title">' + esc(b.title || 'Сражение') + '<small>ход ' + b.round + ' из ' + b.turns + '</small></span></span>' +
      '<span class="bb-score">' + b.s0 + '<i>:</i>' + b.s1 + '</span>' +
      '<button class="btn btn-steel btn-sm" data-act="continueBattle">Продолжить</button>' +
      '</div>';
  }

  function tilesHtml() {
    var is40k = state.sys === 'wh40k';
    var n = state.rosterCount || 0, m = state.minisCount || 0;
    var tiles = [
      { act: 'rosters', ico: 'rosters', title: 'Ростеры армий', sub: n ? (n + ' ' + plural(n, 'ростер', 'ростера', 'ростеров') + ' в архиве') : 'Соберите первую армию' },
      { act: 'smart', ico: 'smart', title: is40k ? 'Умный ростер 40k' : 'Умный ростер', sub: 'Когитатор соберёт армию под противника' },
      { act: 'minis', ico: 'minis', title: 'Моя коллекция', sub: m ? (m + ' ' + plural(m, 'миниатюра', 'миниатюры', 'миниатюр') + ' с фото и карточками') : 'Миниатюры, карточки и обмен' },
      { act: 'battle', ico: 'dice', title: is40k ? 'Битва 40k' : 'Битва', sub: is40k ? '5 раундов, до 100 VP' : 'Счёт победных очков, миссии и ходы' },
      { act: 'library', ico: 'book', title: 'Библиотека правил', sub: 'Книги правил: поиск по всем страницам' },
      { act: 'news', ico: 'news', title: 'Вести Ереси', sub: 'Новости Ереси и сообщества' }
    ];
    return '<div class="tile-grid">' + tiles.map(function (t) {
      return '<button class="tile" data-act="' + t.act + '">' +
        '<span class="tile-hex"><span class="ico">' + svgIco(t.ico) + '</span></span>' +
        '<span class="tile-text"><span class="tile-title">' + esc(t.title) + '</span><span class="tile-sub">' + esc(t.sub) + '</span></span>' +
        '<span class="tile-arrow">' + svgIco('chevron') + '</span></button>';
    }).join('') + '</div>';
  }

  function recentHtml() {
    var rs = state.rosters || [];
    if (!rs.length) {
      return '<div class="empty-archive">' +
        '<img src="art/servoskull.png" alt="">' +
        '<div class="empty-text"><h3 class="empty-title">Архив пока пуст</h3>' +
        '<p class="empty-sub">Соберите первую армию с нуля или перенесите готовый ростер из New Recruit / BattleScribe: откройте ростер → Export → BattleScribe (.rosz) и загрузите файл сюда.</p>' +
        '<div class="empty-actions"><button class="btn btn-gold btn-sm" data-act="newroster">Новый ростер</button>' +
        '<button class="btn btn-steel btn-sm" data-act="importRoster">Импорт .ros / .rosz</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="tutorial">Обучение</button></div></div></div>';
    }
    var rows = rs.slice(0, 5).map(rosterRowHtml).join('');
    return '<div class="roster-list">' + rows + '</div>';
  }

  function renderDash() {
    if (!dash) return;
    if (!hasInfo) {
      dash.innerHTML = '<div class="dash-inner"><div class="empty-archive"><div class="empty-text"><h3 class="empty-title">Пробуждение когитатора…</h3><p class="empty-sub">Загружаем каталоги и архивы.</p></div></div></div>';
      return;
    }
    var rs = state.rosters || [];
    var scroll = dash.scrollTop;
    var html = '<div class="dash-inner">' +
      heroHtml() +
      (!state.store ? '<div class="notice-warn"><span><b>Каталоги BSData не загружены.</b> Проверьте соединение и откройте «Игровую систему».</span><button class="btn btn-ghost btn-sm" data-act="systems">Система</button></div>' : '') +
      statsHtml() +
      battleBannerHtml() +
      '<section class="dash-sec"><div class="sec-head"><h2>Быстрый доступ</h2><span class="sec-rule"></span></div>' + tilesHtml() + '</section>' +
      '<section class="dash-sec"><div class="sec-head"><h2>Последние ростеры</h2><span class="sec-rule"></span>' +
      (rs.length ? '<button class="link-btn" data-act="rosters">Весь архив (' + rs.length + ') →</button>' : '') +
      '</div>' + recentHtml() + '</section>' +
      '<footer class="dash-foot"><span>Liber Rosterum · ПК-версия ' + esc(state.version || '') + ' · ' + esc(state.sysTitle || '') + '</span>' +
      '<span class="dash-foot-links">' +
      '<button class="foot-link" data-act="tutorial">Обучение</button>' +
      '<button class="foot-link" data-act="chat">Собор в Telegram</button>' +
      '<button class="foot-link" data-act="supporters">Благодетели</button>' +
      '<button class="foot-link" data-act="donate">Поддержать проект</button>' +
      '<button class="foot-link" data-act="privacy">Конфиденциальность</button>' +
      '</span></footer>' +
      '</div>';
    dash.innerHTML = html;
    dash.scrollTop = navState.key === 'home' ? scroll : 0;
  }

  // ------------------------------------------------------------------ правая сводка
  function renderInspector() {
    if (!inspector) return;
    if (!hasInfo) { inspector.innerHTML = ''; return; }
    var rs = state.rosters || [];
    var is40k = state.sys === 'wh40k';
    var h = '<div class="insp-head"><div class="insp-cap">Сводка архива</div><h3>' + esc(state.sysTitle) + '</h3><p>' + esc(state.sysSub) + '</p></div>' +
      '<div class="insp-stats">' +
      '<div class="insp-stat"><b>' + (state.rosterCount || 0) + '</b><span>' + plural(state.rosterCount || 0, 'ростер', 'ростера', 'ростеров') + ' в архиве</span></div>' +
      '<div class="insp-stat"><b>' + (state.minisCount || 0) + '</b><span>' + plural(state.minisCount || 0, 'миниатюра', 'миниатюры', 'миниатюр') + ' в коллекции</span></div>' +
      '</div>';
    var b = state.battle;
    if (b) {
      h += '<div class="insp-card insp-battle"><div class="insp-card-title"><span>Битва идёт</span><span>' + (is40k ? '40k' : 'Ересь') + '</span></div>' +
        '<div class="ib-title">' + esc(b.title || 'Сражение') + '</div>' +
        '<div class="ib-meta">Ход ' + b.round + ' из ' + b.turns + '</div>' +
        '<div class="ib-score">' + b.s0 + '<i>:</i>' + b.s1 + '</div>' +
        '<button class="btn btn-steel btn-sm" data-act="continueBattle" style="width:100%">Продолжить битву</button></div>';
    }
    h += '<div class="insp-card"><div class="insp-card-title"><span>Архив ростеров</span>' + (rs.length > 4 ? '<button class="link-btn" data-act="rosters">все →</button>' : '') + '</div>';
    if (!rs.length) {
      h += '<div class="insp-empty">Пока пусто. Соберите первую армию или импортируйте ростер.</div>';
    } else {
      h += '<div class="insp-rosters">' + rs.slice(0, 4).map(function (r) {
        return '<button class="insp-roster" data-act="openRoster" data-id="' + esc(r.id) + '">' +
          '<span class="ir-bullet"></span><span class="ir-main"><span class="ir-name">' + esc(r.name || 'Без названия') + '</span>' +
          '<span class="ir-fac">' + esc(r.faction || '') + '</span></span>' +
          '<span class="ir-pts' + (r.over ? ' over' : '') + '">' + esc(r.pts) + '</span></button>';
      }).join('') + '</div>';
    }
    h += '</div>';
    h += '<div class="insp-card"><div class="insp-card-title"><span>Быстрые действия</span></div><div class="insp-actions">' +
      '<button class="insp-action" data-act="importRoster"><span class="ico">' + svgIco('import') + '</span>Импорт .ros / .rosz</button>' +
      '<button class="insp-action" data-act="newroster"><span class="ico">' + svgIco('plus') + '</span>Новый ростер</button>' +
      '<button class="insp-action" data-act="smart"><span class="ico">' + svgIco('smart') + '</span>' + (is40k ? 'Умный ростер 40k' : 'Умный ростер') + '</button>' +
      '<button class="insp-action" data-act="tutorial"><span class="ico">' + svgIco('skull') + '</span>Обучение сервочерепа</button>' +
      '</div></div>';
    var sup = state.supporters || [];
    if (sup.length) {
      h += '<div class="insp-card"><div class="insp-card-title"><span>Благодетели</span><button class="link-btn" data-act="supporters">все →</button></div><div class="insp-sup">' +
        sup.slice(-3).reverse().map(function (s) { return '<div class="insp-sup-row"><span>' + esc(s.name) + '</span><span>' + esc(s.title) + '</span></div>'; }).join('') +
        '</div></div>';
    }
    h += '<div class="insp-foot">Ваш код поддержки: <b>' + esc(state.supportCode || '—') + '</b><br>' +
      '<button data-act="privacy">Политика конфиденциальности</button> · <button data-act="donate">Поддержать автора</button><br>' +
      'Liber Rosterum ' + esc(state.version || '') + ' · ПК-версия</div>';
    inspector.innerHTML = h;
  }

  // ------------------------------------------------------------------ обновление оболочки по состоянию
  function applyState() {
    document.body.classList.toggle('light', !state.dark);
    document.body.classList.toggle('sys40k', state.sys === 'wh40k');
    Array.prototype.forEach.call(document.querySelectorAll('.sys-btn'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-sys') === state.sys);
    });
    if (refs.sysPillText) refs.sysPillText.textContent = state.sysTitle || '';
    if (refs.brandSub) refs.brandSub.textContent = state.sysSub || 'Когитатор архивов';
    if (refs.navSmartLabel) refs.navSmartLabel.textContent = state.sys === 'wh40k' ? 'Умный ростер 40k' : 'Умный ростер';
    if (refs.navBattleLabel) refs.navBattleLabel.textContent = state.sys === 'wh40k' ? 'Битва 40k' : 'Битва';
    if (refs.navRosterCount) { refs.navRosterCount.textContent = state.rosterCount || 0; refs.navRosterCount.hidden = !(state.rosterCount > 0); }
    if (refs.navMinisCount) { refs.navMinisCount.textContent = state.minisCount || 0; refs.navMinisCount.hidden = !(state.minisCount > 0); }
    if (refs.icoSound) setIco(refs.icoSound, state.soundMuted ? 'soundOff' : 'sound');
    if (refs.btnSound) refs.btnSound.title = state.soundMuted ? 'Включить звук приложения' : 'Выключить звук приложения';
    if (refs.icoTheme) setIco(refs.icoTheme, state.dark ? 'moon' : 'sun');
    if (refs.btnTheme) refs.btnTheme.title = state.dark ? 'Светлая тема «Пергамент»' : 'Тёмная тема «Когитатор»';
    var ini = initial(state.name || 'Командир');
    if (refs.sideInitial) refs.sideInitial.textContent = ini;
    if (refs.userInitial) refs.userInitial.textContent = ini;
    if (refs.sideName) refs.sideName.textContent = state.name || 'Командир';
    if (refs.userNameTop) refs.userNameTop.textContent = state.name || 'Командир';
    if (refs.sideCode) refs.sideCode.textContent = state.supportCode ? ('Код ' + state.supportCode) : ('Liber Rosterum ' + (state.version || ''));
    renderDash();
    renderInspector();
    updateNavActive();
    checkWelcome();
  }

  // ------------------------------------------------------------------ окна оболочки
  function closeModal() {
    modalRoot.innerHTML = '';
    modalType = null;
  }
  function openModal(html, type) {
    modalRoot.innerHTML = '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
    modalType = type || 'info';
    var bd = modalRoot.firstElementChild;
    bd.addEventListener('mousedown', function (e) {
      if (e.target === bd) { var was = modalType; closeModal(); if (was === 'name') maybeStatsPrompt(); }
    });
    var focusEl = modalRoot.querySelector('[data-autofocus]');
    if (focusEl) setTimeout(function () { try { focusEl.focus(); if (focusEl.select) focusEl.select(); } catch (e) { } }, 40);
    Array.prototype.forEach.call(modalRoot.querySelectorAll('[data-modal-close]'), function (b) {
      b.addEventListener('click', function () { var was = modalType; closeModal(); if (was === 'name') maybeStatsPrompt(); });
    });
  }

  function openNameModal() {
    var statusNote = state.rawName ? '' : '';
    openModal(
      '<button class="modal-close" data-modal-close aria-label="Закрыть">✕</button>' +
      '<div class="modal-cap">Сервочереп-писарь</div><h3>Как к тебе обращаться?</h3>' +
      '<div class="modal-with-skull"><img src="art/servoskull.png" alt=""><p>Приветствую! Прежде чем начнём — назови себя, и я буду обращаться к тебе по имени.</p></div>' +
      '<input class="modal-field" id="modalName" data-autofocus maxlength="24" autocomplete="off" placeholder="Твоё имя или позывной" value="' + esc(state.rawName || '') + '">' +
      '<div class="modal-err" id="modalNameErr"></div>' +
      '<p class="modal-note">Имя анонимно уходит автору для статистики. Отключается в настройках.' + statusNote + '</p>' +
      '<div class="modal-actions"><button class="btn btn-gold" id="modalNameOk">Так меня и зовут</button></div>', 'name');
    var input = $('#modalName'), ok = $('#modalNameOk'), err = $('#modalNameErr');
    function submit() {
      var v = (input.value || '').trim();
      if (!v) { err.textContent = 'Назови себя — хотя бы позывной'; input.focus(); return; }
      err.textContent = '';
      ok.disabled = true; ok.style.opacity = '.7';
      callJava('setName', v);
      setTimeout(function () {
        if (modalType === 'name' && !state.hasName) {
          ok.disabled = false; ok.style.opacity = '';
          err.textContent = 'Имя не сохранено: возможно, оно уже занято. Попробуйте другое.';
        }
      }, 1400);
    }
    ok.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    input.addEventListener('input', function () { err.textContent = ''; });
  }

  function maybeStatsPrompt() {
    if (!hasInfo || !state.hasName || !state.statsUndecided || promptState.statsPrompted || modalType || navState.key !== 'home') return;
    promptState.statsPrompted = true;
    setTimeout(function () {
      if (!modalType && state.statsUndecided && navState.key === 'home') openStatsModal();
    }, 420);
  }
  function checkWelcome() {
    if (!hasInfo || navState.key !== 'home') return;
    if (modalType === 'name' && state.hasName) {
      closeModal();
    }
    if (!state.hasName) {
      if (!promptState.namePrompted) { promptState.namePrompted = true; openNameModal(); }
      return;
    }
    maybeStatsPrompt();
  }

  function openStatsModal() {
    openModal(
      '<button class="modal-close" data-modal-close aria-label="Закрыть">✕</button>' +
      '<div class="modal-cap">По желанию · можно изменить в настройках</div><h3>Статистика для автора</h3>' +
      '<p>Можно отправлять автору сведения об использовании: названия и фракции ваших ростеров, итоги битв (миссия, счёт, имена игроков) и список миниатюр в коллекции — вместе с вашим именем из приложения. Это помогает понять, чем пользуются игроки, и развивать Liber Rosterum. Больше ничего не отправляется.</p>' +
      '<div class="modal-actions">' +
      '<button class="btn btn-gold" id="statsYes">Разрешить</button>' +
      '<button class="btn btn-steel" id="statsNo">Не отправлять</button>' +
      '</div>' +
      '<div class="modal-actions" style="margin-top:8px"><button class="modal-link" id="statsPrivacy">Политика конфиденциальности</button></div>', 'stats');
    $('#statsYes').addEventListener('click', function () { closeModal(); callJava('statsYes'); });
    $('#statsNo').addEventListener('click', function () { closeModal(); callJava('statsNo'); });
    $('#statsPrivacy').addEventListener('click', function () { callJava('privacy'); });
  }

  function openSupporters() {
    var list = state.supporters || [];
    var dir = list.length
      ? '<div class="sup-list">' + list.map(function (s) {
        return '<div class="sup-item"><span class="sup-crown">' + svgIco('crown') + '</span><span style="min-width:0"><span class="sup-name" style="display:block">' + esc(s.name) + '</span><span class="sup-title" style="display:block">' + esc(s.title) + '</span></span></div>';
      }).join('') + '</div>'
      : '<div class="modal-code">Список благодетелей пока недоступен.</div>';
    var status = state.supporter
      ? '<div class="modal-code">✦ Вы — благодетель Liber Rosterum. Спасибо за поддержку!</div>'
      : '<p>Ваш код поддержки:</p><div class="modal-code">' + esc(state.supportCode || '—') + '</div>' +
        '<p class="modal-note">Если вы уже задонатили, нажмите «Я уже поддержал». Статус появится после сверки платежа.</p>';
    openModal(
      '<button class="modal-close" data-modal-close aria-label="Закрыть">✕</button>' +
      '<div class="modal-cap">Спасибо за поддержку Liber Rosterum</div><h3>Зал благодетелей</h3>' +
      status + dir +
      '<div class="modal-actions">' +
      (!state.supporter ? '<button class="btn btn-gold" id="supClaim">Я уже поддержал</button>' : '') +
      '<button class="btn btn-steel" id="supDonate">Поддержать на Boosty</button>' +
      '<button class="btn btn-ghost" data-modal-close>Закрыть</button>' +
      '</div>', 'supporters');
    Array.prototype.forEach.call(modalRoot.querySelectorAll('[data-modal-close]'), function (b) { b.addEventListener('click', function () { closeModal(); }); });
    var claim = $('#supClaim'); if (claim) claim.addEventListener('click', function () { closeModal(); callJava('claimSupport'); });
    var donate = $('#supDonate'); if (donate) donate.addEventListener('click', openDonateDirect);
  }
  function openDonateDirect() {
    var url = state.donateUrl;
    closeModal();
    openUrl(url);
    callJava('checkout');
  }
  function openDonate() {
    var status = !state.supporter
      ? '<p>Ваш код: <b>' + esc(state.supportCode || '—') + '</b><br>При переходе код скопируется в буфер обмена, а автору уйдёт ваше имя из приложения. Если у вас другое имя на Boosty, вставьте код в комментарий к донату.</p>'
      : '<p>Вы уже в списке благодетелей — спасибо, что поддерживаете Liber Rosterum!</p>';
    openModal(
      '<button class="modal-close" data-modal-close aria-label="Закрыть">✕</button>' +
      '<div class="modal-cap">Приложение бесплатно и останется бесплатным</div><h3>Поддержать Liber Rosterum</h3>' +
      '<div class="modal-with-skull"><img src="art/servoskull.png" alt=""><p>Сервочереп докладывает: этот когитатор собран одним человеком в свободное от Ереси время. Если Liber Rosterum помогает вам в битвах — поддержите автора на Boosty. Любая сумма — подношение Омниссии.</p></div>' +
      status +
      '<div class="modal-actions">' +
      '<button class="btn btn-gold" id="donGo">Перейти к донату на Boosty</button>' +
      (!state.supporter ? '<button class="btn btn-steel" id="donClaim">Я уже поддержал</button>' : '') +
      '<button class="btn btn-ghost" data-modal-close>Позже</button>' +
      '</div>', 'donate');
    $('#donGo').addEventListener('click', openDonateDirect);
    var claim = $('#donClaim'); if (claim) claim.addEventListener('click', function () { closeModal(); callJava('claimSupport'); });
  }

  // ------------------------------------------------------------------ уведомления
  window.lrDeskToast = function (msg) {
    if (!msg) return;
    while (toastRoot.children.length >= 3) toastRoot.removeChild(toastRoot.firstChild);
    var el = document.createElement('div');
    el.className = 'desk-toast';
    el.textContent = msg;
    toastRoot.appendChild(el);
    setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 380);
    }, 2700);
  };

  // ------------------------------------------------------------------ события оболочки
  function updateNavActive() {
    Array.prototype.forEach.call(document.querySelectorAll('.nav-btn'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-nav') === navState.key);
    });
  }

  desk.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el || !desk.contains(el)) return;
    var action = el.getAttribute('data-act');
    if (action === 'systemSwitch') { callJava('systemSwitch', el.getAttribute('data-sys')); return; }
    if (action === 'openRoster') { callJava('openRoster', el.getAttribute('data-id')); return; }
    if (action === 'donate') { openDonate(); return; }
    if (action === 'supporters') { openSupporters(); return; }
    if (action === 'privacy' || action === 'chat' || action === 'tutorial') { callJava(action); return; }
    callJava(action, el.getAttribute('data-arg') || '');
  });
  desk.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.id === 'brandHome') {
      e.preventDefault(); callJava('home');
    }
  });
  window.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var ae = document.activeElement;
    if (ae && (ae.id === 'lrin' || ae.id === 'lrta')) return;
    if (modalType) {
      var was = modalType; closeModal(); if (was === 'name') maybeStatsPrompt();
      e.preventDefault();
    } else if (navState.back) {
      e.preventDefault(); callJava('back');
    }
  });

  // ------------------------------------------------------------------ мост из Java
  window.lrDeskNav = function (key, title, sub, back) {
    key = key == null ? '' : String(key);
    var fromOther = navState.key !== key;
    // при любом переходе убираем нативное поле ввода, иначе оно останется висеть поверх нового экрана
    ['lrin', 'lrta'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e && e.style.display === 'block') { try { e.blur(); } catch (err) { } e.style.display = 'none'; }
    });
    navState = { key: key, title: title || '', sub: sub || '', back: !!back };
    document.body.dataset.screen = key || 'app';
    if (refs.crumbTitle) refs.crumbTitle.textContent = title || 'Liber Rosterum';
    if (refs.btnBack) refs.btnBack.hidden = !back;
    document.title = (key === 'home' ? 'Командный пункт' : (title || 'Liber Rosterum')) + ' · Liber Rosterum';
    updateNavActive();
    if (key === 'home') {
      if (fromOther && dash) dash.scrollTop = 0;
      renderDash();
      checkWelcome();
    }
    renderInspector();
    scheduleLayout();
  };

  window.lrDeskInfo = function (json) {
    try {
      var obj = typeof json === 'string' ? JSON.parse(json) : json;
      if (obj && typeof obj === 'object') {
        for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) state[k] = obj[k];
        hasInfo = true;
      }
    } catch (e) { return; }
    applyState();
  };

  // На случай, если Java-мост ещё не зарегистрировал обработчик (первый кадр после загрузки).
  if (navState.key !== 'home') {
    document.body.dataset.screen = 'boot';
    updateNavActive();
  }
})();
