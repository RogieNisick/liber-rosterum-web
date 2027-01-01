/* Liber Rosterum — Полноценная ПК-версия.
   3-колоночный редактор ростера в духе New Recruit Desktop + нативные экраны системы,
   списка ростеров, создания армии, OrgChart, листа для печати и настроек.
   Работает только при window.LR_IS_DESKTOP; телефонная версия этот файл не использует. */
(function () {
  'use strict';
  if (!window.LR_IS_DESKTOP) return;

  // ================================================================ SVG-иконки
  var ICONS = {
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
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    import: '<path d="M12 3v11M8 10l4 4 4-4"/><path d="M4 16v4h16v-4"/>',
    export: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M4 16v4h16v-4"/>',
    copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 16V6a2 2 0 0 1 2-2h8"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5M12 17.2v.2"/>',
    print: '<path d="M6 9V4h12v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M6 14h12v6H6z"/>',
    more: '<circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none"/>',
    edit: '<path d="M14.5 5.5 18.5 9.5 8 20H4v-4L14.5 5.5Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    translate: '<path d="M4 6h10M9 4v2m-3 0c0 4 3 7 6 9m0-9c-1 3-3 6-6 9"/><path d="m14 20 3.5-9 3.5 9m-6-2.5h5"/>',
    snowflake: '<path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/><path d="M12 2l-2 3m2-3 2 3M12 22l-2-3m2 3 2-3M2 12l3-2m-3 2 3 2M22 12l-3-2m3 2-3 2"/>',
    sync: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>'
  };

  function svgIco(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  function setIco(el, name) { if (el) el.innerHTML = svgIco(name); }

  // ================================================================ эмблемы систем
  var EMBLEM_HH3 = '<svg viewBox="0 0 260 260" aria-hidden="true">' +
    '<circle cx="130" cy="130" r="116" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1"/>' +
    '<circle cx="130" cy="130" r="106" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="2" stroke-dasharray="2 8"/>' +
    '<g fill="none" stroke="currentColor" stroke-linecap="round">' +
    '<path d="M130 16v34M130 210v34M16 130h34M210 130h34" stroke-width="2.2"/>' +
    '<path d="M56 130c28-36 46-46 74-46s46 10 74 46" stroke-width="3.2"/>' +
    '<path d="M56 130c28 34 46 44 74 44s46-10 74-44" stroke-width="3.2"/>' +
    '<circle cx="130" cy="130" r="27" fill="rgba(216,181,104,.16)" stroke-width="2.5"/>' +
    '<circle cx="130" cy="130" r="10" fill="currentColor"/>' +
    '<path d="M108 164l-10 22M130 176v40M130 216l-12-12M130 216l12-12M152 164l10 22" stroke-width="3"/>' +
    '</g></svg>';

  var EMBLEM_40K = '<svg viewBox="0 0 260 260" aria-hidden="true">' +
    '<circle cx="130" cy="130" r="112" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="1"/>' +
    '<circle cx="130" cy="130" r="102" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="1 7"/>' +
    '<g fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">' +
    '<path d="M126 122 72 92 36 96l22 12-24 8 30 4-16 12 34 0 28 10 16-8Z"/>' +
    '<path d="M134 122 188 92l36 4-22 12 24 8-30 4 16 12-34 0-28 10-16-8Z"/>' +
    '</g>' +
    '<path d="M130 66l42 15v39c0 30-20 52-42 64-22-12-42-34-42-64V81Z" fill="rgba(0,0,0,.25)" stroke="currentColor" stroke-width="3"/>' +
    '<path d="M130 96l7.5 17 18.5 2-14 12 4 18.5L130 136l-16 9.5 4-18.5-14-12 18.5-2Z" fill="currentColor"/>' +
    '</svg>';

  // ================================================================ утилиты
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function plural(n, one, few, many) {
    n = Math.abs(Math.round(n));
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDate(ts) {
    if (!ts) return '';
    var d = new Date(ts), now = new Date();
    var same = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    if (same) return 'сегодня, ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var s = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    if (d.getFullYear() !== now.getFullYear()) s += ' ' + d.getFullYear();
    return s;
  }
  function initial(s) { s = String(s || '').trim(); return s ? s.charAt(0).toUpperCase() : 'К'; }

  // ================================================================ состояние
  var state = {
    sys: 'hh3', sysTitle: 'Ересь Хоруса', sysSub: 'Ересь · 3-я редакция',
    store: true, rosters: [], rosterCount: 0, minisCount: 0, battle: null,
    soundMuted: false, soundOn: true, dark: true, newYear: false, newYearInSeason: false, newsUnseen: false, name: 'Командир', rawName: '',
    hasName: false, statsUndecided: false, supportCode: '', supporter: false, supporters: [],
    version: '4.81', donateUrl: 'https://boosty.to/_moryak_/donate', chatUrl: 'https://t.me/+S1D50jQzBmA0ZTcy'
  };
  var hasInfo = false;
  var currentScreen = 'boot'; // rosters | newroster | editor | systems | settings | smart | minis | battle | library | news | improve | crop
  var NATIVE_SCREENS = { rosters: 1, newroster: 1, editor: 1, systems: 1, settings: 1, smart: 1, improve: 1, battle: 1, minis: 1, library: 1, news: 1 };
  var promptState = { namePrompted: false, statsPrompted: false };
  var modalType = null;

  // состояние экранов
  var listState = { q: '', faction: '', sort: 'updated', items: [] };
  var newState = { name: '', limit: '3000', q: '', factions: [] };
  var ed = {
    roster: null,
    tab: 'edit', // edit | org | cheat | print
    stageMode: 'unit', // unit | catalog | summary
    unitNarrowTab: 'sheet', // build | sheet (для экранов < 1180px)
    activeForceId: null,
    slotFilter: null,
    slotFilterName: '',
    search: '',
    picker: null,
    collapsedSlots: {},
    selectedSelId: null,
    unit: null,
    inspTab: 'all',
    expandedGroups: {},
    openRule: null,
    dropOpen: false,
    costTimer: 0,
    printOpts: { loadout: true, stats: true, rules: true, compact: false },
    printData: null
  };
  var libLookupSeq = 0;
  var libLookupCbs = {};
  var transCallbacks = {};
  var transSeq = 0;

  var root = document.documentElement;
  var desk = $('#desk');
  var deskApp = $('#deskApp');
  var stageWrap = $('#stageWrap');
  var modalRoot = $('#modalRoot');
  var toastRoot = $('#toastRoot');
  var refs = {
    brandSub: $('#brandSub'), sysPillText: $('#sysPillText'), crumbSys: $('#crumbSys'), crumbTitle: $('#crumbTitle'),
    btnBack: $('#btnBack'), icoSound: $('#icoSound'), icoTheme: $('#icoTheme'),
    userInitial: $('#userInitial'), userNameTop: $('#userNameTop'), userCodeTop: $('#userCodeTop'),
    navRosterCount: $('#navRosterCount'), navMinisCount: $('#navMinisCount'),
    navBattleDot: $('#navBattleDot'), navNewsDot: $('#navNewsDot'),
    navSmartLabel: $('#navSmartLabel'), navBattleLabel: $('#navBattleLabel'),
    railToggle: $('#railToggle'), btnSound: $('#btnSound'), btnTheme: $('#btnTheme'), btnNewYear: $('#btnNewYear'), btnSync: $('#btnSync')
  };

  Array.prototype.forEach.call(document.querySelectorAll('.ico[data-ico]'), function (el) { setIco(el, el.getAttribute('data-ico')); });

  // ================================================================ API и Java-мост
  function api(cmd, arg) {
    if (typeof window.lrApi !== 'function') throw new Error('Движок ещё загружается');
    var raw = window.lrApi(cmd, arg === undefined ? '' : (typeof arg === 'string' ? arg : JSON.stringify(arg)));
    var res = JSON.parse(raw);
    if (res.err) throw new Error(res.err);
    return res.ok;
  }
  function callJava(action, arg) {
    if (typeof window.lrDeskAction === 'function') {
      try { window.lrDeskAction(action, arg == null ? '' : String(arg)); } catch (e) { }
    }
  }
  function toast(msg) {
    if (!msg) return;
    while (toastRoot.children.length >= 3) toastRoot.removeChild(toastRoot.firstChild);
    var el = document.createElement('div');
    el.className = 'desk-toast';
    el.textContent = msg;
    toastRoot.appendChild(el);
    setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    }, 2600);
  }
  window.lrDeskToast = toast;

  // ================================================================ рейка и холст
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
    applyRail(saved === null ? window.innerWidth < 1280 : saved === '1', false);
  })();
  if (refs.railToggle) refs.railToggle.addEventListener('click', function () { applyRail(!railOn, true); });

  var layoutRaf = 0;
  function computeView() {
    if (!document.body.classList.contains('canvas-mode')) return;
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

  // ================================================================ переключение экранов
  function setScreen(key, title, showBack) {
    currentScreen = key;
    if (deskApp) deskApp.onclick = null;
    if (window.LR_SKULL && window.LR_SKULL.scatterNow) window.LR_SKULL.scatterNow();
    var isNative = !!NATIVE_SCREENS[key];
    document.body.classList.toggle('canvas-mode', !isNative);
    document.body.dataset.screen = key;
    if (refs.crumbSys) refs.crumbSys.textContent = state.sysTitle || 'Liber Rosterum';
    if (refs.crumbTitle) refs.crumbTitle.textContent = title || 'Liber Rosterum';
    if (refs.btnBack) refs.btnBack.hidden = !showBack;
    document.title = (title || 'Liber Rosterum') + ' · Liber Rosterum';
    updateNavActive();
    if (!isNative) scheduleLayout();
  }

  function updateNavActive() {
    var navKey = currentScreen === 'editor' ? 'rosters' : (currentScreen === 'improve' ? 'smart' : currentScreen);
    Array.prototype.forEach.call(document.querySelectorAll('.nav-btn, .side-link[data-nav]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-nav') === navKey);
    });
  }

  var SCREEN_TITLES = {
    smart: function () { return state.sys === 'wh40k' ? 'Умный ростер 40k' : 'Умный ростер'; },
    improve: function () { return 'Улучши мой ростер'; },
    battle: function () { return state.sys === 'wh40k' ? 'Битва 40k' : 'Битва'; },
    minis: function () { return 'Моя коллекция'; },
    library: function () { return 'Библиотека правил'; },
    news: function () { return 'Вести Ереси'; }
  };

  function goScreen(key, title, showBack) {
    if (key === 'rosters' || key === 'home') { goRosters(); return; }
    if (key === 'newroster') { goNewRoster(); return; }
    if (key === 'systems') { goSystems(); return; }
    if (key === 'settings') { goSettings(); return; }
    var fn = window.LR_SCREENS && window.LR_SCREENS[key];
    if (fn) {
      var t = title || (SCREEN_TITLES[key] ? SCREEN_TITLES[key]() : key);
      setScreen(key, t, showBack !== undefined ? !!showBack : true);
      fn();
      return;
    }
    setScreen(key || 'canvas', title || 'Liber Rosterum', !!showBack);
  }

  function goRosters() {
    setScreen('rosters', 'Мои ростеры', false);
    renderRostersPage();
    checkWelcome();
  }
  function goNewRoster() {
    newState.name = '';
    newState.limit = state.sys === 'wh40k' ? '2000' : '3000';
    newState.q = '';
    setScreen('newroster', 'Новый ростер', true);
    renderNewRosterPage();
  }
  function goSystems() {
    setScreen('systems', 'Игровая система', false);
    renderSystemsPage();
  }
  function goSettings() {
    setScreen('settings', 'Настройки', true);
    renderSettingsPage();
  }
  function openRosterInEditor(rid, loadedRoster) {
    try {
      var r = loadedRoster || api('openRoster', { id: rid });
      ed.roster = r;
      ed.tab = 'edit';
      ed.slotFilter = null;
      ed.slotFilterName = '';
      ed.search = '';
      ed.selectedSelId = null;
      ed.unit = null;
      ed.openRule = null;
      ed.dropOpen = false;
      ed.printData = null;
      ed.expandedGroups = {};
      ed.activeForceId = pickDefaultForceId(r);
      // Если в ростере есть юниты — сразу открываем полноразмерный Даташит первого; если пуст — сразу Каталог
      var firstSel = findFirstUnitId(r);
      if (firstSel != null) {
        ed.selectedSelId = firstSel;
        ed.stageMode = 'unit';
        try { ed.unit = api('unit', { sel: firstSel }); } catch (err) { ed.unit = null; ed.stageMode = 'summary'; }
      } else {
        ed.stageMode = 'catalog';
      }
      setScreen('editor', r.name || 'Редактор ростера', true);
      renderEditorFull();
    } catch (e) {
      toast(e.message || 'Не удалось открыть ростер');
    }
  }

  function pickDefaultForceId(r) {
    if (!r || !r.forces || !r.forces.length) return null;
    for (var i = 0; i < r.forces.length; i++) if (!r.forces[i].container) return r.forces[i].id;
    return r.forces[0].id;
  }
  function findFirstUnitId(r) {
    if (!r || !r.forces) return null;
    for (var i = 0; i < r.forces.length; i++) {
      var f = r.forces[i];
      if (f.container || !f.groups) continue;
      for (var g = 0; g < f.groups.length; g++) {
        if (f.groups[g].units && f.groups[g].units.length) return f.groups[g].units[0].id;
      }
    }
    return null;
  }
  function findUnitSlotIcon(r, selId) {
    if (!r || !r.forces || selId == null) return '';
    for (var i = 0; i < r.forces.length; i++) {
      var f = r.forces[i];
      if (!f.groups) continue;
      for (var g = 0; g < f.groups.length; g++) {
        var gr = f.groups[g];
        if (!gr.units) continue;
        for (var j = 0; j < gr.units.length; j++) {
          if (gr.units[j].id === selId) return gr.icon || '';
        }
      }
    }
    return '';
  }
  function forceExists(r, fid) {
    if (!r || !r.forces) return false;
    for (var i = 0; i < r.forces.length; i++) if (r.forces[i].id === fid) return true;
    return false;
  }

  // ================================================================ 1. ЭКРАН «ИГРОВАЯ СИСТЕМА»
  function renderSystemsPage() {
    var info = { current: state.sys, storeLoaded: state.store, revision: 0, catalogs: 0, hh3Rosters: 0, wh40kRosters: 0 };
    try { info = api('systemsInfo'); } catch (e) { }
    var isHH = info.current !== 'wh40k';
    var html = '<div class="scroll-page"><div class="sys-page">' +
      '<div class="sys-head">' +
      '<div class="sys-kicker">Liber Rosterum · ПК-когитатор</div>' +
      '<h1>ВЫБОР ИГРОВОЙ СИСТЕМЫ</h1>' +
      '<p>Ересь Хоруса и Warhammer 40,000 хранятся в отдельных архивах со своими каталогами, ростерами и коллекциями.</p>' +
      '</div>' +
      '<div class="sys-cards">' +
      '<div class="sys-card hh3' + (isHH ? ' active' : '') + '" data-sys-pick="hh3">' +
        '<div class="sys-card-art">' + EMBLEM_HH3 + '</div>' +
        '<div class="sys-card-top">' +
          '<div class="sys-card-badge">' + (isHH ? '✦ Активная система' : '30K · Эпоха Тьмы') + '</div>' +
          '<h2>WARHAMMER:<br>THE HORUS HERESY</h2>' +
          '<div class="sys-card-ed">Третья редакция · Age of Darkness</div>' +
          '<p class="sys-card-desc">Полная поддержка Легионов Астартес, Механикум, Солярной Ауксилии, союзников, Prime-слотов, Logistical Benefits, рыцарей Questoris Familia и Умного ростера.</p>' +
          '<div class="sys-card-tags"><span class="sys-tag">BSData HH 3.0</span><span class="sys-tag">OrgChart</span><span class="sys-tag">Дуэли и миссии IaW</span><span class="sys-tag">Экспорт .rosz</span></div>' +
        '</div>' +
        '<div class="sys-card-foot">' +
          '<div class="sys-card-stat"><b>' + info.hh3Rosters + '</b>' + plural(info.hh3Rosters, 'ростер', 'ростера', 'ростеров') + ' в архиве</div>' +
          '<button class="btn ' + (isHH ? 'btn-gold' : '') + ' btn-sm">' + (isHH ? 'Открыть ростеры →' : 'Переключиться →') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="sys-card wh40k' + (!isHH ? ' active' : '') + '" data-sys-pick="wh40k">' +
        '<div class="sys-card-art">' + EMBLEM_40K + '</div>' +
        '<div class="sys-card-top">' +
          '<div class="sys-card-badge">' + (!isHH ? '✦ Активная система' : '40K · 41-е Тысячелетие') + '</div>' +
          '<h2>WARHAMMER<br>40,000</h2>' +
          '<div class="sys-card-ed">Одиннадцатая редакция · Данные New Recruit</div>' +
          '<p class="sys-card-desc">Все фракции Империума, Хаоса и Ксеносов, детачменты, Battle Size, валидация лимитов, умный подбор 40k и трекер битв на 5 раундов (до 100 VP).</p>' +
          '<div class="sys-card-tags"><span class="sys-tag">New Recruit Data</span><span class="sys-tag">11-я редакция</span><span class="sys-tag">Битвы 40k</span><span class="sys-tag">Экспорт .rosz</span></div>' +
        '</div>' +
        '<div class="sys-card-foot">' +
          '<div class="sys-card-stat"><b>' + info.wh40kRosters + '</b>' + plural(info.wh40kRosters, 'ростер', 'ростера', 'ростеров') + ' в архиве</div>' +
          '<button class="btn ' + (!isHH ? 'btn-gold' : '') + ' btn-sm">' + (!isHH ? 'Открыть ростеры →' : 'Переключиться →') + '</button>' +
        '</div>' +
      '</div>' +
      '</div>' +
      '<div class="sys-status-bar">' +
        '<span>Текущие каталоги: <b>' + (info.storeLoaded ? ('загружено ' + info.catalogs + ' ' + plural(info.catalogs, 'фракция', 'фракции', 'фракций') + ' (r' + info.revision + ')') : 'не загружены — проверьте сеть') + '</b></span>' +
        '<button class="btn btn-ghost btn-sm" id="sysGoRosters">К списку ростеров</button>' +
      '</div>' +
      '</div></div>';
    deskApp.innerHTML = html;
    Array.prototype.forEach.call(deskApp.querySelectorAll('[data-sys-pick]'), function (card) {
      card.addEventListener('click', function () {
        var target = card.getAttribute('data-sys-pick');
        if (target === state.sys) goRosters();
        else callJava('systemSwitch', target);
      });
    });
    var btn = $('#sysGoRosters', deskApp);
    if (btn) btn.addEventListener('click', goRosters);
  }

  // ================================================================ 2. ЭКРАН «МОИ РОСТЕРЫ»
  function renderRostersPage() {
    var items = [];
    try { items = api('rosterList'); } catch (e) { items = []; }
    listState.items = items;

    // уникальные фракции для фильтра
    var facMap = {}, facs = [];
    items.forEach(function (r) {
      if (r.short && !facMap[r.short]) { facMap[r.short] = 1; facs.push(r.short); }
    });
    facs.sort();

    var is40k = state.sys === 'wh40k';
    var b = state.battle;
    var battleHtml = b ? (
      '<div class="battle-strip">' +
        '<div class="battle-strip-info">' +
          '<span class="ico" style="color:var(--ok);width:22px;height:22px">' + svgIco('dice') + '</span>' +
          '<div><b>Битва в разгаре: ' + esc(b.title || 'Сражение') + '</b>' +
          '<div style="font-size:12px;color:var(--text-dim)">Ход ' + b.round + ' из ' + b.turns + '</div></div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:12px">' +
          '<span class="battle-strip-score">' + b.s0 + ' : ' + b.s1 + '</span>' +
          '<button class="btn btn-gold btn-sm" id="btnContBattle">Продолжить битву</button>' +
        '</div>' +
      '</div>'
    ) : '';

    var warnStore = !state.store ? (
      '<div class="err-box" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">' +
      '<div><div class="err-box-title">Каталоги BSData не загружены</div><div class="err-box-desc">Проверьте подключение к интернету и перезагрузите страницу.</div></div>' +
      '<button class="btn btn-sm" onclick="location.reload()">Обновить</button></div>'
    ) : '';

    var html = '<div class="scroll-page"><div class="page-inner">' +
      '<div class="list-hero">' +
        '<div class="list-hero-title">' +
          '<h1>МОИ РОСТЕРЫ</h1>' +
          '<div class="list-hero-meta">' +
            '<span class="pill-stat">' + esc(state.sysTitle) + '</span>' +
            '<span class="pill-stat"><b>' + items.length + '</b> ' + plural(items.length, 'ростер', 'ростера', 'ростеров') + '</span>' +
            '<span class="pill-stat"><b>' + (state.minisCount || 0) + '</b> ' + plural(state.minisCount || 0, 'миниатюра', 'миниатюры', 'миниатюр') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="list-hero-actions">' +
          '<button class="btn btn-gold" id="btnListNew"><span class="ico">' + svgIco('plus') + '</span>Новый ростер</button>' +
          '<button class="btn" id="btnListSmart"><span class="ico">' + svgIco('smart') + '</span>' + (is40k ? 'Умный ростер 40k' : 'Умный ростер') + '</button>' +
          '<button class="btn btn-ghost" id="btnListImport"><span class="ico">' + svgIco('import') + '</span>Импорт .ros / .rosz</button>' +
        '</div>' +
      '</div>' +
      warnStore +
      battleHtml +
      (items.length ? (
        '<div class="list-toolbar">' +
          '<div class="search-wrap"><span class="ico">' + svgIco('search') + '</span><input class="field field-sm" id="listSearch" placeholder="Поиск по названию или фракции…" value="' + esc(listState.q) + '"></div>' +
          (facs.length > 1 ? '<select class="field field-sm" id="listFac"><option value="">Все фракции</option>' + facs.map(function (f) { return '<option value="' + esc(f) + '"' + (listState.faction === f ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select>' : '') +
          '<select class="field field-sm" id="listSort">' +
            '<option value="updated"' + (listState.sort === 'updated' ? ' selected' : '') + '>Сначала недавние</option>' +
            '<option value="name"' + (listState.sort === 'name' ? ' selected' : '') + '>По названию</option>' +
            '<option value="pts"' + (listState.sort === 'pts' ? ' selected' : '') + '>По очкам</option>' +
          '</select>' +
        '</div>'
      ) : '') +
      '<div id="rosterGridHost"></div>' +
      '</div></div>';

    deskApp.innerHTML = html;
    renderRosterGrid();

    var bn = $('#btnListNew', deskApp); if (bn) bn.addEventListener('click', goNewRoster);
    var bs = $('#btnListSmart', deskApp); if (bs) bs.addEventListener('click', function () { goScreen('smart'); });
    var bi = $('#btnListImport', deskApp); if (bi) bi.addEventListener('click', openImportModal);
    var bc = $('#btnContBattle', deskApp); if (bc) bc.addEventListener('click', function () { goScreen('battle'); });
    var sq = $('#listSearch', deskApp);
    if (sq) sq.addEventListener('input', function () { listState.q = sq.value; renderRosterGrid(); });
    var sf = $('#listFac', deskApp);
    if (sf) sf.addEventListener('change', function () { listState.faction = sf.value; renderRosterGrid(); });
    var ss = $('#listSort', deskApp);
    if (ss) ss.addEventListener('change', function () { listState.sort = ss.value; renderRosterGrid(); });
  }

  function renderRosterGrid() {
    var host = $('#rosterGridHost', deskApp);
    if (!host) return;
    var items = listState.items || [];
    if (!items.length) {
      host.innerHTML = '<div class="empty-box">' +
        '<img src="art/servoskull.png" alt="">' +
        '<div><h3>Архив ростеров пуст</h3>' +
        '<p>Создайте первую армию в полноэкранном 3-колоночном редакторе или импортируйте готовый ростер из New Recruit / BattleScribe (.ros / .rosz) или текстового списка.</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn btn-gold btn-sm" id="emptyNew">Создать ростер</button>' +
          '<button class="btn btn-sm" id="emptyImport">Импорт .ros / .rosz</button>' +
          '<button class="btn btn-ghost btn-sm" id="emptySmart">Умный ростер</button>' +
        '</div></div></div>';
      var en = $('#emptyNew', host); if (en) en.addEventListener('click', goNewRoster);
      var ei = $('#emptyImport', host); if (ei) ei.addEventListener('click', openImportModal);
      var es = $('#emptySmart', host); if (es) es.addEventListener('click', function () { goScreen('smart'); });
      return;
    }
    var q = (listState.q || '').trim().toLowerCase();
    var filtered = items.filter(function (r) {
      if (listState.faction && r.short !== listState.faction) return false;
      if (q && (r.name || '').toLowerCase().indexOf(q) < 0 && (r.faction || '').toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    filtered.sort(function (a, b) {
      if (listState.sort === 'name') return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
      if (listState.sort === 'pts') return (b.pts || 0) - (a.pts || 0);
      return (b.updated || 0) - (a.updated || 0);
    });
    if (!filtered.length) {
      host.innerHTML = '<div style="padding:32px;text-align:center;color:var(--muted)">Ничего не найдено по фильтру «' + esc(listState.q) + '».</div>';
      return;
    }
    host.innerHTML = '<div class="roster-grid">' + filtered.map(function (r) {
      var pct = Math.max(0, Math.min(100, ((r.pts || 0) / Math.max(1, r.limit || 1)) * 100));
      var badge = r.errs > 0
        ? '<span class="badge-bad">⚠ ' + r.errs + ' ' + plural(r.errs, 'ошибка', 'ошибки', 'ошибок') + '</span>'
        : '<span class="badge-ok">✓ Валиден</span>';
      var hexTxt = r.numeral || initial(r.short || r.name);
      return '<div class="r-card" data-open-id="' + esc(r.id) + '" style="--fac-accent:' + esc(r.accent || '#c9a55a') + ';--fac-trim:' + esc(r.trim || '#c9a55a') + '">' +
        '<div class="r-card-top">' +
          '<span class="fac-hex"><span>' + esc(hexTxt) + '</span></span>' +
          '<div class="r-card-head">' +
            '<div class="r-card-name">' + esc(r.name || 'Без названия') + '</div>' +
            '<div class="r-card-fac">' + esc(r.short || r.faction) + '</div>' +
          '</div>' +
          badge +
        '</div>' +
        '<div class="r-card-mid">' +
          '<span class="r-card-pts' + (r.over ? ' over' : '') + '">' + esc(r.ptsText) + ' <small>/ ' + esc(r.limitText) + ' оч.</small></span>' +
          '<span style="font-size:11.5px;color:var(--muted)">' + (r.units || 0) + ' ' + plural(r.units || 0, 'юнит', 'юнита', 'юнитов') + '</span>' +
        '</div>' +
        '<div class="r-card-bar' + (r.over ? ' over' : '') + '"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
        '<div class="r-card-foot">' +
          '<span class="r-card-sub">' + (r.updated ? fmtDate(r.updated) : '') + '</span>' +
          '<div class="r-card-acts">' +
            '<button class="icon-mini" data-dup-id="' + esc(r.id) + '" title="Дублировать ростер"><span class="ico">' + svgIco('copy') + '</span></button>' +
            '<button class="icon-mini danger" data-del-id="' + esc(r.id) + '" data-del-name="' + esc(r.name) + '" title="Удалить ростер"><span class="ico">' + svgIco('trash') + '</span></button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';

    host.onclick = function (e) {
      var del = e.target.closest('[data-del-id]');
      if (del) {
        e.stopPropagation();
        confirmModal('Удалить ростер «' + del.getAttribute('data-del-name') + '»?', 'Это действие нельзя отменить.', 'Удалить', function () {
          try { api('deleteRoster', { id: del.getAttribute('data-del-id') }); renderRostersPage(); toast('Ростер удалён'); } catch (err) { toast(err.message); }
        });
        return;
      }
      var dup = e.target.closest('[data-dup-id]');
      if (dup) {
        e.stopPropagation();
        try { api('duplicateRoster', { id: dup.getAttribute('data-dup-id') }); renderRostersPage(); toast('Ростер продублирован'); } catch (err) { toast(err.message); }
        return;
      }
      var card = e.target.closest('[data-open-id]');
      if (card) openRosterInEditor(card.getAttribute('data-open-id'));
    };
  }

  // ================================================================ 3. ЭКРАН «НОВЫЙ РОСТЕР»
  function renderNewRosterPage() {
    var facs = [];
    try { facs = api('factions'); } catch (e) { facs = []; }
    newState.factions = facs;
    var is40k = state.sys === 'wh40k';
    var presets = is40k ? [500, 1000, 1500, 2000, 3000] : [1000, 1500, 2000, 2500, 3000, 3500, 4000];

    var html = '<div class="scroll-page"><div class="page-inner">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">' +
        '<div><h1 style="margin:0;font-family:var(--font-display);font-size:22px;color:var(--gold-3)">НОВЫЙ РОСТЕР</h1>' +
        '<div style="font-size:12.5px;color:var(--text-dim)">' + esc(state.sysTitle) + ' · выберите параметры и нажмите на фракцию</div></div>' +
        '<button class="btn btn-ghost btn-sm" id="newBack">← К ростерам</button>' +
      '</div>' +
      '<div class="new-form-card">' +
        '<div class="form-grp"><label class="form-lbl" for="newName">Название ростера</label>' +
          '<input class="field" id="newName" placeholder="' + (is40k ? 'Например: 2-я рота Ультрамаринов' : 'Например: Крестовый поход на Улланор') + '" value="' + esc(newState.name) + '"></div>' +
        '<div class="form-grp"><label class="form-lbl" for="newLimit">Лимит очков</label>' +
          '<input class="field" id="newLimit" type="number" min="100" step="50" value="' + esc(newState.limit) + '">' +
          '<div class="presets-row">' + presets.map(function (p) { return '<button class="preset-btn' + (String(p) === String(newState.limit) ? ' active' : '') + '" data-preset="' + p + '">' + p + '</button>'; }).join('') + '</div></div>' +
        '<div class="form-grp"><label class="form-lbl" for="newFacQ">Поиск фракции</label>' +
          '<div class="search-wrap" style="max-width:none"><span class="ico">' + svgIco('search') + '</span><input class="field" id="newFacQ" placeholder="Начните вводить название…" value="' + esc(newState.q) + '"></div></div>' +
      '</div>' +
      '<div id="facGridHost"></div>' +
      '</div></div>';
    deskApp.innerHTML = html;
    renderFactionsGrid();

    $('#newBack', deskApp).addEventListener('click', goRosters);
    var nm = $('#newName', deskApp); nm.addEventListener('input', function () { newState.name = nm.value; });
    var lm = $('#newLimit', deskApp); lm.addEventListener('input', function () { newState.limit = lm.value; });
    var fq = $('#newFacQ', deskApp); fq.addEventListener('input', function () { newState.q = fq.value; renderFactionsGrid(); });
    Array.prototype.forEach.call(deskApp.querySelectorAll('[data-preset]'), function (b) {
      b.addEventListener('click', function () {
        newState.limit = b.getAttribute('data-preset');
        lm.value = newState.limit;
        Array.prototype.forEach.call(deskApp.querySelectorAll('[data-preset]'), function (x) { x.classList.toggle('active', x === b); });
      });
    });
  }

  function renderFactionsGrid() {
    var host = $('#facGridHost', deskApp);
    if (!host) return;
    var q = (newState.q || '').trim().toLowerCase();
    var list = (newState.factions || []).filter(function (f) {
      return !q || (f.name || '').toLowerCase().indexOf(q) >= 0 || (f.short || '').toLowerCase().indexOf(q) >= 0;
    });
    if (!list.length) {
      host.innerHTML = '<div style="padding:32px;text-align:center;color:var(--muted)">Фракции не найдены.</div>';
      return;
    }
    var groupsOrder = state.sys === 'wh40k'
      ? [{ k: 'imperium', t: 'Империум' }, { k: 'chaos', t: 'Хаос' }, { k: 'xenos', t: 'Ксеносы' }, { k: 'other', t: 'Прочие фракции' }]
      : [{ k: 'legions', t: 'Легионы Астартес' }, { k: 'other', t: 'Прочие силы Империума и Ереси' }];

    var html = '';
    groupsOrder.forEach(function (g) {
      var arr = list.filter(function (f) { return f.group === g.k; });
      if (!arr.length) return;
      html += '<div class="fac-section-title">' + esc(g.t) + ' (' + arr.length + ')</div><div class="fac-grid">' +
        arr.map(function (f) {
          var badge = f.numeral || initial(f.short);
          return '<button class="fac-card" data-create-cat="' + esc(f.id) + '" style="--fac-accent:' + esc(f.accent) + ';--fac-trim:' + esc(f.trim) + '">' +
            '<span class="fac-hex fac-hex-sm"><span>' + esc(badge) + '</span></span>' +
            '<span style="min-width:0"><span class="fac-card-name" style="display:block">' + esc(f.short) + '</span>' +
            (f.numeral ? '<span class="fac-card-sub">Легион ' + esc(f.numeral) + '</span>' : '') + '</span>' +
            '</button>';
        }).join('') + '</div>';
    });
    host.innerHTML = html;
    host.onclick = function (e) {
      var btn = e.target.closest('[data-create-cat]');
      if (!btn) return;
      try {
        var r = api('createRoster', { cat: btn.getAttribute('data-create-cat'), name: newState.name, limit: parseFloat(newState.limit) || (state.sys === 'wh40k' ? 2000 : 3000) });
        openRosterInEditor(r.id, r);
      } catch (err) { toast(err.message || 'Не удалось создать ростер'); }
    };
  }

  // ================================================================ 4. 3-КОЛОНОЧНЫЙ РЕДАКТОР РОСТЕРА
  function renderEditorFull() {
    var r = ed.roster;
    if (!r) { goRosters(); return; }
    if (!forceExists(r, ed.activeForceId)) ed.activeForceId = pickDefaultForceId(r);
    var pct = Math.max(0, Math.min(100, ((r.pts || 0) / Math.max(1, r.limit || 1)) * 100));
    var valCls = r.errors > 0 ? 'bad' : 'ok';
    var valTxt = r.errors > 0 ? ('⚠ ' + r.errors + ' ' + plural(r.errors, 'ошибка', 'ошибки', 'ошибок')) : '✓ Валиден';

    deskApp.innerHTML =
      '<div class="ed-shell" style="--fac-accent:' + esc(r.accent || '#cfa85b') + ';--fac-trim:' + esc(r.trim || '#cfa85b') + '">' +
        '<div class="ed-bar">' +
          '<div class="ed-bar-left">' +
            '<span class="fac-hex fac-hex-sm"><span>' + esc(r.numeral || initial(r.short)) + '</span></span>' +
            '<button class="ed-title-btn" id="edRenameBtn" title="Изменить название и лимит">' +
              '<span class="ed-title" id="edBarName">' + esc(r.name) + '</span>' +
              '<span class="ed-fac">' + esc(r.short) + '</span>' +
            '</button>' +
          '</div>' +
          '<div class="ed-tabs" role="tablist">' +
            '<button class="ed-tab' + (ed.tab === 'edit' ? ' active' : '') + '" data-ed-tab="edit">Редактор</button>' +
            '<button class="ed-tab' + (ed.tab === 'org' ? ' active' : '') + '" data-ed-tab="org">Схема (OrgChart)</button>' +
            (r.is40k ? '<button class="ed-tab' + (ed.tab === 'cheat' ? ' active' : '') + '" data-ed-tab="cheat">Шпаргалка</button>' : '') +
            '<button class="ed-tab' + (ed.tab === 'print' ? ' active' : '') + '" data-ed-tab="print">Лист и печать</button>' +
          '</div>' +
          '<div class="ed-bar-right">' +
            '<div class="ed-pts-box" id="edPtsBox" title="Нажмите, чтобы изменить лимит очков">' +
              '<span class="ed-pts-val' + (r.over ? ' over' : '') + '" id="edPtsVal">' + esc(r.ptsText) + ' <small>/ ' + esc(r.limitText) + ' оч.</small></span>' +
              '<span class="ed-pts-track' + (r.over ? ' over' : '') + '" id="edPtsTrack"><i style="width:' + pct.toFixed(1) + '%"></i></span>' +
            '</div>' +
            '<button class="ed-val-btn ' + valCls + '" id="edValBtn">' + valTxt + '</button>' +
            '<button class="btn btn-sm" id="edAddDetBtn"><span class="ico">' + svgIco('plus') + '</span>Детачмент</button>' +
            (r.canAddRootForce ? '<button class="btn btn-sm" id="edAddRootBtn" title="Союзники, рыцари, Лорд войны и прочие силы">Прочие силы</button>' : '') +
            '<div class="menu-wrap">' +
              '<button class="btn btn-sm btn-ghost" id="edMoreBtn" title="Экспорт и действия"><span class="ico">' + svgIco('export') + '</span>Экспорт / Ещё</button>' +
              '<div class="drop-menu" id="edDropMenu" hidden>' +
                '<button class="drop-item" data-ed-act="rosz"><span class="ico">' + svgIco('export') + '</span>Скачать .rosz (BattleScribe / NR)</button>' +
                '<button class="drop-item" data-ed-act="ros"><span class="ico">' + svgIco('export') + '</span>Скачать .ros (XML)</button>' +
                '<button class="drop-item" data-ed-act="copyFull"><span class="ico">' + svgIco('copy') + '</span>Копировать списком (полный)</button>' +
                '<button class="drop-item" data-ed-act="copyShort"><span class="ico">' + svgIco('copy') + '</span>Копировать списком (краткий)</button>' +
                '<button class="drop-item" data-ed-act="printTab"><span class="ico">' + svgIco('print') + '</span>Открыть лист для печати</button>' +
                '<div class="drop-sep"></div>' +
                '<button class="drop-item" data-ed-act="battle"><span class="ico">' + svgIco('dice') + '</span>В битву с этим ростером</button>' +
                (!r.is40k ? '<button class="drop-item" data-ed-act="improve"><span class="ico">' + svgIco('smart') + '</span>Улучши мой ростер</button>' : '') +
                '<button class="drop-item" data-ed-act="rename"><span class="ico">' + svgIco('edit') + '</span>Переименовать / лимит</button>' +
                '<div class="drop-sep"></div>' +
                '<button class="drop-item danger" data-ed-act="delete"><span class="ico">' + svgIco('trash') + '</span>Удалить ростер</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="edBodyHost" style="flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden"></div>' +
      '</div>';

    bindEditorBar();
    renderEditorBody();
  }

  function updateEditorHeaderOnly() {
    var r = ed.roster;
    if (!r) return;
    if (refs.crumbTitle) refs.crumbTitle.textContent = r.name || 'Редактор ростера';
    var nm = $('#edBarName', deskApp); if (nm) nm.textContent = r.name;
    var pv = $('#edPtsVal', deskApp);
    if (pv) {
      pv.className = 'ed-pts-val' + (r.over ? ' over' : '');
      pv.innerHTML = esc(r.ptsText) + ' <small>/ ' + esc(r.limitText) + ' оч.</small>';
    }
    var pt = $('#edPtsTrack', deskApp);
    if (pt) {
      var pct = Math.max(0, Math.min(100, ((r.pts || 0) / Math.max(1, r.limit || 1)) * 100));
      pt.className = 'ed-pts-track' + (r.over ? ' over' : '');
      pt.innerHTML = '<i style="width:' + pct.toFixed(1) + '%"></i>';
    }
    var vb = $('#edValBtn', deskApp);
    if (vb) {
      vb.className = 'ed-val-btn ' + (r.errors > 0 ? 'bad' : 'ok');
      vb.textContent = r.errors > 0 ? ('⚠ ' + r.errors + ' ' + plural(r.errors, 'ошибка', 'ошибки', 'ошибок')) : '✓ Валиден';
    }
  }

  function bindEditorBar() {
    var rn = $('#edRenameBtn', deskApp); if (rn) rn.addEventListener('click', openRenameModal);
    var pb = $('#edPtsBox', deskApp); if (pb) pb.addEventListener('click', openRenameModal);
    var vb = $('#edValBtn', deskApp); if (vb) vb.addEventListener('click', openIssuesModal);
    var ad = $('#edAddDetBtn', deskApp); if (ad) ad.addEventListener('click', function () { openDetModal(null, null, false); });
    var ar = $('#edAddRootBtn', deskApp); if (ar) ar.addEventListener('click', openRootForceModal);
    Array.prototype.forEach.call(deskApp.querySelectorAll('[data-ed-tab]'), function (t) {
      t.addEventListener('click', function () {
        ed.tab = t.getAttribute('data-ed-tab');
        Array.prototype.forEach.call(deskApp.querySelectorAll('[data-ed-tab]'), function (x) { x.classList.toggle('active', x === t); });
        renderEditorBody();
      });
    });
    var mb = $('#edMoreBtn', deskApp), dm = $('#edDropMenu', deskApp);
    if (mb && dm) {
      mb.addEventListener('click', function (e) {
        e.stopPropagation();
        ed.dropOpen = !ed.dropOpen;
        dm.hidden = !ed.dropOpen;
      });
      dm.addEventListener('click', function (e) {
        var it = e.target.closest('[data-ed-act]');
        if (!it) return;
        ed.dropOpen = false; dm.hidden = true;
        handleEditorMenuAction(it.getAttribute('data-ed-act'));
      });
    }
  }

  function handleEditorMenuAction(act) {
    try {
      if (act === 'rosz') { var z = api('exportRos', { zip: true }); toast('Сохранён файл ' + z.file); }
      else if (act === 'ros') { var x = api('exportRos', { zip: false }); toast('Сохранён файл ' + x.file); }
      else if (act === 'copyFull' || act === 'copyShort') {
        var tx = api('exportText', { compact: act === 'copyShort' });
        copyToClipboard(tx.text);
        toast('Список ростера скопирован в буфер');
      }
      else if (act === 'printTab') {
        ed.tab = 'print';
        Array.prototype.forEach.call(deskApp.querySelectorAll('[data-ed-tab]'), function (b) { b.classList.toggle('active', b.getAttribute('data-ed-tab') === 'print'); });
        renderEditorBody();
      }
      else if (act === 'battle') { goScreen('battle'); }
      else if (act === 'improve') { goScreen('improve'); }
      else if (act === 'rename') { openRenameModal(); }
      else if (act === 'delete') {
        confirmModal('Удалить ростер «' + ed.roster.name + '»?', 'Ростер будет удалён без возможности восстановления.', 'Удалить', function () {
          api('deleteRoster', { id: ed.roster.id });
          ed.roster = null;
          toast('Ростер удалён');
          goRosters();
        });
      }
    } catch (err) { toast(err.message); }
  }

  function renderEditorBody() {
    var host = $('#edBodyHost', deskApp);
    if (!host) return;
    if (ed.tab === 'org') { renderOrgChart(host); return; }
    if (ed.tab === 'cheat') { renderCheat40(host); return; }
    if (ed.tab === 'print') { renderPrintView(host); return; }

    host.innerHTML =
      '<div class="ed-cols">' +
        '<section class="ed-col ed-col-army" aria-label="Состав армии">' +
          '<div class="col-head">' +
            '<div class="col-head-row"><span class="col-title">Состав армии</span><span id="armyCountMeta" style="font-size:11px;color:var(--muted)"></span></div>' +
            '<div class="army-actions">' +
              '<button class="btn btn-gold btn-sm btn-primary-add" id="btnToggleCatalog" title="Открыть/закрыть каталог (Ctrl+K)">+ Добавить юнита</button>' +
              '<button class="btn btn-sm btn-ghost" id="btnShowSummary" title="Командная сводка и проверка правил">Сводка</button>' +
              '<button class="btn btn-sm btn-ghost" id="btnAddDetQuick" title="Добавить детачмент">+ Дет.</button>' +
            '</div>' +
          '</div>' +
          '<div class="col-body" id="treeBody"></div>' +
        '</section>' +
        '<section class="ed-col ed-col-stage" id="edStage" aria-label="Рабочий стол редактора"></section>' +
      '</div>';

    var bt = $('#btnToggleCatalog', host);
    if (bt) bt.onclick = function () {
      if (ed.stageMode === 'catalog') {
        ed.stageMode = ed.unit ? 'unit' : 'summary';
      } else {
        ed.stageMode = 'catalog';
      }
      syncArmyHeadButtons();
      renderStage();
      if (ed.stageMode === 'catalog') {
        setTimeout(function () { var cs = $('#catSearch', deskApp); if (cs) cs.focus(); }, 30);
      }
    };
    var bs = $('#btnShowSummary', host);
    if (bs) bs.onclick = function () {
      ed.stageMode = 'summary';
      ed.openRule = null;
      syncArmyHeadButtons();
      renderStage();
    };
    var bd = $('#btnAddDetQuick', host);
    if (bd) bd.onclick = function () { openDetModal(null, null, false); };

    syncArmyHeadButtons();
    renderTreeColumn();
    renderStage();
  }

  function syncArmyHeadButtons() {
    var bt = $('#btnToggleCatalog', deskApp);
    if (bt) {
      var isCat = ed.stageMode === 'catalog';
      bt.textContent = isCat ? '✕ Закрыть каталог' : '+ Добавить юнита';
      bt.classList.toggle('btn-gold', !isCat);
      bt.classList.toggle('btn-ghost', isCat);
    }
    var bs = $('#btnShowSummary', deskApp);
    if (bs) bs.classList.toggle('active', ed.stageMode === 'summary');
    var meta = $('#armyCountMeta', deskApp);
    if (meta && ed.roster) {
      var uCnt = 0;
      (ed.roster.forces || []).forEach(function (f) {
        (f.groups || []).forEach(function (g) { uCnt += (g.units || []).length; });
      });
      meta.textContent = uCnt + ' ' + plural(uCnt, 'юнит', 'юнита', 'юнитов');
    }
  }

  function renderStage() {
    var stage = $('#edStage', deskApp);
    if (!stage) return;
    if (ed.costTimer) { clearTimeout(ed.costTimer); ed.costTimer = 0; }
    syncArmyHeadButtons();
    if (ed.stageMode === 'catalog') { renderCatalogStage(stage); return; }
    if (ed.stageMode === 'unit' && ed.unit) { renderUnitStage(stage); return; }
    renderSummaryStage(stage);
  }

  // совместимость со старыми вызовами внутри редактора
  function renderCatalogForceSelect() { }
  function renderCatalogColumn() { if (ed.stageMode === 'catalog') renderCatalogStage($('#edStage', deskApp)); }
  function renderInspectorColumn() { if (ed.stageMode !== 'catalog') renderStage(); }

  function renderCatalogStage(stage) {
    if (!stage || !ed.roster) return;
    if (!forceExists(ed.roster, ed.activeForceId)) ed.activeForceId = pickDefaultForceId(ed.roster);
    var dets = (ed.roster.forces || []).filter(function (f) { return !f.container; });
    if (!dets.length) dets = ed.roster.forces || [];
    var curForce = dets.filter(function (f) { return f.id === ed.activeForceId; })[0] || dets[0];
    var detPills = dets.length > 1
      ? '<div class="cat-det-pills">' + dets.map(function (f) {
          return '<button class="cat-det-pill' + (f.id === ed.activeForceId ? ' active' : '') + '" data-cat-force="' + f.id + '">' + esc(f.title) + ' <small style="opacity:.7">(' + esc(f.ptsText) + ')</small></button>';
        }).join('') + '</div>'
      : (curForce ? '<span style="font-size:12.5px;color:var(--gold-2);font-weight:600">' + esc(curForce.title) + '</span>' : '');

    var slotBar = '';
    if (curForce && curForce.slots && curForce.slots.length) {
      slotBar = '<div class="cat-slot-bar">' +
        '<button class="slot-chip' + (!ed.slotFilter ? ' active' : '') + '" data-cat-slot="" data-cat-sname="">Все слоты</button>' +
        curForce.slots.map(function (s) {
          var lim = s.max >= 0 ? (s.count + '/' + s.max) : String(s.count);
          return '<button class="slot-chip' + (s.bad ? ' bad' : '') + (ed.slotFilter === s.catId ? ' active' : '') + '" data-cat-slot="' + esc(s.catId) + '" data-cat-sname="' + esc(s.name) + '">' +
            (s.icon ? '<img src="art/slot_' + esc(s.icon) + '.png" alt="">' : '') +
            '<span>' + esc(s.name) + '</span><b>' + esc(lim) + '</b></button>';
        }).join('') + '</div>';
    }

    stage.innerHTML =
      '<div class="stage-head">' +
        '<div class="stage-head-row">' +
          '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">' +
            '<span class="stage-title">КАТАЛОГ ЮНИТОВ</span>' + detPills +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            (ed.unit ? '<button class="btn btn-sm btn-ghost" id="btnCatBackUnit">← К юниту: ' + esc(ed.unit.name) + '</button>' : '') +
            '<button class="btn btn-sm btn-ghost" id="btnCatClose">✕ Закрыть (Esc)</button>' +
          '</div>' +
        '</div>' +
        '<div class="search-wrap" style="max-width:none;width:100%"><span class="ico">' + svgIco('search') + '</span>' +
          '<input class="field field-sm" id="catSearch" placeholder="Поиск юнита по названию или роли… (Ctrl+K)" value="' + esc(ed.search) + '"></div>' +
        slotBar +
      '</div>' +
      '<div class="cat-body-stage" id="catBody"></div>';

    var cs = $('#catSearch', stage);
    if (cs) cs.addEventListener('input', function () { ed.search = cs.value; fillCatalogGrid(); });
    var bBack = $('#btnCatBackUnit', stage);
    if (bBack) bBack.onclick = function () { ed.stageMode = 'unit'; renderStage(); };
    var bClose = $('#btnCatClose', stage);
    if (bClose) bClose.onclick = function () { ed.stageMode = ed.unit ? 'unit' : 'summary'; renderStage(); };

    stage.onclick = function (e) {
      var fp = e.target.closest('[data-cat-force]');
      if (fp) {
        ed.activeForceId = Number(fp.getAttribute('data-cat-force'));
        ed.slotFilter = null; ed.slotFilterName = '';
        renderTreeColumn();
        renderCatalogStage(stage);
        return;
      }
      var sp = e.target.closest('[data-cat-slot]');
      if (sp) {
        ed.slotFilter = sp.getAttribute('data-cat-slot') || null;
        ed.slotFilterName = sp.getAttribute('data-cat-sname') || '';
        renderTreeColumn();
        renderCatalogStage(stage);
        return;
      }
      var tog = e.target.closest('[data-toggle-slot]');
      if (tog) {
        var k = tog.getAttribute('data-toggle-slot');
        ed.collapsedSlots[k] = !ed.collapsedSlots[k];
        fillCatalogGrid();
        return;
      }
      var card = e.target.closest('[data-add-key]');
      if (card) {
        addUnitFromCatalog(card.getAttribute('data-add-key'));
      }
    };

    fillCatalogGrid();
  }

  function fillCatalogGrid() {
    var body = $('#catBody', deskApp);
    if (!body || !ed.roster) return;
    if (ed.costTimer) { clearTimeout(ed.costTimer); ed.costTimer = 0; }
    if (ed.activeForceId == null) {
      body.innerHTML = '<div style="padding:28px;color:var(--muted);text-align:center">Добавьте детачмент, чтобы выбирать юниты.</div>';
      return;
    }
    var prevScroll = body.scrollTop;
    var data;
    try {
      data = api('picker', { force: ed.activeForceId, slot: ed.slotFilter || '', q: ed.search || '' });
    } catch (e) {
      body.innerHTML = '<div style="padding:16px;color:var(--bad)">' + esc(e.message) + '</div>';
      return;
    }
    ed.picker = data;
    var groups = data.groups || [];
    if (!groups.length) {
      body.innerHTML = '<div style="padding:32px 16px;color:var(--muted);text-align:center">' +
        (ed.search ? 'Нет юнитов по запросу «' + esc(ed.search) + '».' : 'В этом детачменте нет доступных юнитов.') + '</div>';
      return;
    }
    var missingCostKeys = [];
    body.innerHTML = groups.map(function (g) {
      var gKey = ed.activeForceId + ':' + g.catId;
      var collapsed = !ed.search && !ed.slotFilter && !!ed.collapsedSlots[gKey];
      var limTxt = g.max >= 0 ? (g.count + ' / ' + g.max) : String(g.count);
      var icoHtml = g.icon ? '<img class="cat-slot-ico" src="art/slot_' + esc(g.icon) + '.png" alt="">' : '';
      var rowsHtml = collapsed ? '' : '<div class="cat-grid">' + g.units.map(function (u) {
        if (u.costText == null) missingCostKeys.push(u.key);
        return '<div class="cat-card" data-add-key="' + esc(u.key) + '" title="Добавить ' + esc(u.name) + '">' +
          '<span class="cat-row-name">' + esc(u.name) + '</span>' +
          '<span class="cat-row-pts" data-cost-key="' + esc(u.key) + '">' + (u.costText != null ? esc(u.costText) : '…') + '</span>' +
          '<button class="cat-row-add" type="button" aria-label="Добавить">+</button>' +
          '</div>';
      }).join('') + '</div>';
      return '<div class="cat-group">' +
        '<button class="cat-group-hd" data-toggle-slot="' + esc(gKey) + '">' +
          icoHtml + '<span>' + esc(g.slot) + '</span>' +
          '<span class="cat-group-cnt' + (g.bad ? ' bad' : '') + '">' + esc(limTxt) + '</span>' +
        '</button>' + rowsHtml + '</div>';
    }).join('');
    body.scrollTop = prevScroll;
    if (missingCostKeys.length) schedulePickerCosts(ed.activeForceId, missingCostKeys);
  }

  function schedulePickerCosts(forceId, keys) {
    var batch = keys.slice(0, 14);
    var rest = keys.slice(14);
    ed.costTimer = setTimeout(function () {
      ed.costTimer = 0;
      if (currentScreen !== 'editor' || ed.tab !== 'edit' || ed.stageMode !== 'catalog' || ed.activeForceId !== forceId) return;
      try {
        var map = api('pickerCosts', { force: forceId, keys: batch });
        var body = $('#catBody', deskApp);
        if (body && map) {
          var els = body.querySelectorAll('.cat-row-pts');
          var byKey = Object.create(null);
          for (var i = 0; i < els.length; i++) {
            var dk = els[i].getAttribute('data-cost-key');
            if (!dk) continue;
            if (!byKey[dk]) byKey[dk] = [];
            byKey[dk].push(els[i]);
          }
          for (var k in map) {
            if (!Object.prototype.hasOwnProperty.call(map, k)) continue;
            var list = byKey[k];
            if (!list) continue;
            for (var j = 0; j < list.length; j++) list[j].textContent = map[k];
          }
        }
      } catch (e) { return; }
      if (rest.length) schedulePickerCosts(forceId, rest);
    }, 20);
  }

  function addUnitFromCatalog(key) {
    try {
      var res = api('addUnit', { force: ed.activeForceId, key: key });
      ed.roster = res.roster;
      ed.selectedSelId = res.selId;
      ed.unit = res.unit;
      ed.openRule = null;
      ed.printData = null;
      updateEditorHeaderOnly();
      renderTreeColumn();
      // Каталог остаётся открытым для быстрого набора армии; обновляем только счётчики и кнопку перехода
      if (ed.stageMode === 'catalog') {
        var st = $('#edStage', deskApp);
        if (st) renderCatalogStage(st);
      } else {
        renderStage();
      }
      if (res.unit && res.unit.name) toast('Добавлено: ' + res.unit.name);
    } catch (err) { toast(err.message || 'Не удалось добавить юнит'); }
  }

  // ---- центральная колонка: структура ростера
  function renderTreeColumn() {
    var body = $('#treeBody', deskApp);
    if (!body || !ed.roster) return;
    var prevScroll = body.scrollTop;
    var forces = ed.roster.forces || [];
    if (!forces.length) {
      body.innerHTML = '<div style="padding:28px;text-align:center;color:var(--muted)">Ростер пуст. Добавьте детачмент кнопкой сверху.</div>';
      return;
    }

    var html = forces.map(function (f) {
      var isActive = f.id === ed.activeForceId;
      var cls = 'force-card' + (isActive ? ' active-force' : '') + (f.depth > 0 ? ' is-child' : '');
      var slotsHtml = '';
      if (!f.container && f.slots && f.slots.length) {
        slotsHtml = '<div class="force-slots">' + f.slots.map(function (s) {
          var sAct = isActive && ed.slotFilter === s.catId;
          var lim = s.max >= 0 ? (s.count + '/' + s.max) : String(s.count);
          return '<button class="slot-chip' + (s.bad ? ' bad' : '') + (sAct ? ' active' : '') + '" data-slot-filter="' + esc(s.catId) + '" data-slot-name="' + esc(s.name) + '" data-force-id="' + f.id + '" title="Фильтровать каталог по слоту ' + esc(s.name) + '">' +
            (s.icon ? '<img src="art/slot_' + esc(s.icon) + '.png" alt="">' : '') +
            '<span>' + esc(s.name) + '</span><b>' + esc(lim) + '</b></button>';
        }).join('') + '</div>';
      }
      var addsHtml = '';
      if (f.container && f.adds && f.adds.length) {
        addsHtml = '<div class="force-adds">' + f.adds.map(function (ad) {
          return '<button class="btn btn-xs btn-ghost" data-cont-add="' + esc(ad.key) + '" data-force-id="' + f.id + '">+ ' + esc(ad.name) + '</button>';
        }).join('') + '</div>';
      }
      var groupsHtml = '';
      if (f.groups && f.groups.length) {
        groupsHtml = f.groups.map(function (g) {
          return '<div class="tree-slot-cap">' + (g.icon ? '<img src="art/slot_' + esc(g.icon) + '.png" alt="">' : '') + '<span>' + esc(g.slot) + '</span></div>' +
            g.units.map(function (u) {
              var selCls = u.id === ed.selectedSelId ? ' selected' : '';
              var badCls = u.bad ? ' bad' : '';
              return '<div class="unit-row' + selCls + badCls + '" data-sel-id="' + u.id + '">' +
                '<div class="unit-row-main">' +
                  '<div class="unit-row-name"><span>' + esc(u.name) + '</span>' +
                    (u.prime ? '<span class="tag-prime">Prime</span>' : '') +
                    (u.lb ? '<span class="tag-lb">LB</span>' : '') +
                    (u.bad ? '<span class="tag-err">!</span>' : '') +
                  '</div>' +
                  (u.summary ? '<div class="unit-row-sum">' + esc(u.summary) + '</div>' : '') +
                '</div>' +
                '<span class="unit-row-pts">' + esc(u.ptsText) + '</span>' +
                '<div class="unit-row-acts">' +
                  '<button class="icon-mini" data-dup-sel="' + u.id + '" title="Дублировать"><span class="ico">' + svgIco('copy') + '</span></button>' +
                  '<button class="icon-mini danger" data-del-sel="' + u.id + '" title="Удалить"><span class="ico">' + svgIco('trash') + '</span></button>' +
                '</div>' +
              '</div>';
            }).join('');
        }).join('');
      } else if (!f.container) {
        groupsHtml = '<div style="padding:10px 10px;font-size:12px;color:var(--muted)">Юнитов пока нет — нажмите «+ Добавить юнита» или слот выше.</div>';
      }

      return '<div class="' + cls + '" style="--fac-accent:' + esc(f.accent || '#cfa85b') + '">' +
        '<div class="force-hd" data-pick-force="' + f.id + '" data-is-cont="' + (f.container ? '1' : '0') + '">' +
          '<div class="force-hd-info">' +
            '<div class="force-title"><span>' + esc(f.title) + '</span>' +
              (!f.container && isActive && ed.stageMode === 'catalog' ? '<span class="force-active-pill">Каталог</span>' : '') +
            '</div>' +
            (f.sub ? '<div class="force-sub">' + esc(f.sub) + '</div>' : '') +
          '</div>' +
          '<div class="force-hd-right">' +
            '<span class="force-pts">' + esc(f.ptsText) + ' оч.</span>' +
            (!f.container ? '<button class="icon-mini" data-force-add-u="' + f.id + '" title="Добавить юнита в этот детачмент">+</button>' : '') +
            (f.canAddDet ? '<button class="btn btn-xs btn-ghost" data-force-det="' + f.id + '" data-force-cat="' + esc(f.catId) + '" data-force-ally="' + (f.allied ? '1' : '0') + '" title="Добавить детачмент">+ Дет.</button>' : '') +
            (f.canDelete ? '<button class="icon-mini danger" data-del-force="' + f.id + '" data-force-title="' + esc(f.title) + '" title="Удалить силу"><span class="ico">' + svgIco('trash') + '</span></button>' : '') +
          '</div>' +
        '</div>' +
        slotsHtml + addsHtml +
        (groupsHtml ? '<div class="force-body">' + groupsHtml + '</div>' : '') +
      '</div>';
    }).join('');

    if (ed.roster.canAddRootForce) {
      html += '<button class="btn tree-root-btn" id="btnTreeRootForce" title="Добавить союзную армию, рыцаря или Lord of War">' +
        '<span class="ico">' + svgIco('plus') + '</span>Союзники, Лорд войны и прочие силы</button>';
    }

    body.innerHTML = html;
    body.scrollTop = prevScroll;

    body.onclick = function (e) {
      var trf = e.target.closest('#btnTreeRootForce');
      if (trf) { openRootForceModal(); return; }
      var fau = e.target.closest('[data-force-add-u]');
      if (fau) {
        e.stopPropagation();
        ed.activeForceId = Number(fau.getAttribute('data-force-add-u'));
        ed.slotFilter = null; ed.slotFilterName = '';
        ed.stageMode = 'catalog';
        renderTreeColumn();
        renderStage();
        setTimeout(function () { var cs = $('#catSearch', deskApp); if (cs) cs.focus(); }, 30);
        return;
      }
      var delSel = e.target.closest('[data-del-sel]');
      if (delSel) {
        e.stopPropagation();
        var sid = Number(delSel.getAttribute('data-del-sel'));
        try {
          ed.roster = api('delSel', { sel: sid });
          if (ed.selectedSelId === sid) { ed.selectedSelId = null; ed.unit = null; ed.openRule = null; if (ed.stageMode === 'unit') ed.stageMode = 'summary'; }
          ed.printData = null;
          updateEditorHeaderOnly();
          renderTreeColumn();
          renderStage();
        } catch (err) { toast(err.message); }
        return;
      }
      var dupSel = e.target.closest('[data-dup-sel]');
      if (dupSel) {
        e.stopPropagation();
        try {
          var res = api('dupSel', { sel: Number(dupSel.getAttribute('data-dup-sel')) });
          ed.roster = res.roster;
          ed.selectedSelId = res.selId;
          ed.unit = res.unit;
          ed.printData = null;
          updateEditorHeaderOnly();
          renderCatalogColumn();
          renderTreeColumn();
          renderInspectorColumn();
        } catch (err) { toast(err.message); }
        return;
      }
      var urow = e.target.closest('[data-sel-id]');
      if (urow) {
        selectUnit(Number(urow.getAttribute('data-sel-id')));
        return;
      }
      var sc = e.target.closest('[data-slot-filter]');
      if (sc) {
        e.stopPropagation();
        var fid = Number(sc.getAttribute('data-force-id'));
        var cid = sc.getAttribute('data-slot-filter');
        ed.activeForceId = fid;
        ed.slotFilter = cid;
        ed.slotFilterName = sc.getAttribute('data-slot-name');
        ed.stageMode = 'catalog';
        renderTreeColumn();
        renderStage();
        return;
      }
      var ca = e.target.closest('[data-cont-add]');
      if (ca) {
        e.stopPropagation();
        try {
          var cr = api('containerAdd', { force: Number(ca.getAttribute('data-force-id')), key: ca.getAttribute('data-cont-add') });
          ed.roster = cr.roster;
          ed.selectedSelId = cr.selId;
          ed.unit = cr.unit;
          ed.stageMode = 'unit';
          ed.printData = null;
          updateEditorHeaderOnly();
          renderTreeColumn();
          renderStage();
        } catch (err) { toast(err.message); }
        return;
      }
      var fd = e.target.closest('[data-force-det]');
      if (fd) {
        e.stopPropagation();
        openDetModal(Number(fd.getAttribute('data-force-det')), fd.getAttribute('data-force-cat'), fd.getAttribute('data-force-ally') === '1');
        return;
      }
      var df = e.target.closest('[data-del-force]');
      if (df) {
        e.stopPropagation();
        confirmModal('Удалить «' + df.getAttribute('data-force-title') + '»?', 'Все юниты в этом детачменте будут удалены.', 'Удалить', function () {
          try {
            ed.roster = api('delForce', { force: Number(df.getAttribute('data-del-force')) });
            ed.selectedSelId = null; ed.unit = null; ed.openRule = null; ed.printData = null;
            if (ed.stageMode === 'unit') ed.stageMode = 'summary';
            if (!forceExists(ed.roster, ed.activeForceId)) ed.activeForceId = pickDefaultForceId(ed.roster);
            updateEditorHeaderOnly();
            renderTreeColumn();
            renderStage();
          } catch (err) { toast(err.message); }
        });
        return;
      }
      var pf = e.target.closest('[data-pick-force]');
      if (pf && pf.getAttribute('data-is-cont') !== '1') {
        ed.activeForceId = Number(pf.getAttribute('data-pick-force'));
        ed.slotFilter = null; ed.slotFilterName = '';
        renderTreeColumn();
        if (ed.stageMode === 'catalog') renderStage();
      }
    };
  }

  function selectUnit(selId) {
    try {
      ed.selectedSelId = selId;
      ed.unit = api('unit', { sel: selId });
      ed.openRule = null;
      ed.stageMode = 'unit';
      renderTreeColumn();
      renderStage();
    } catch (err) { toast(err.message); }
  }

  // ---- правая панель: полноразмерный 2-колоночный Даташит юнита
  function renderUnitStage(stage) {
    if (!stage) return;
    var oldBuild = stage.querySelector('.unit-col-build');
    var oldSheet = stage.querySelector('.unit-col-sheet');
    var prevBuildScroll = oldBuild ? oldBuild.scrollTop : 0;
    var prevSheetScroll = oldSheet ? oldSheet.scrollTop : 0;
    var u = ed.unit;
    if (!u) { renderSummaryStage(stage); return; }

    var errsHtml = (u.errors && u.errors.length) ? u.errors.map(function (er) {
      return '<div class="err-box"><div class="err-box-title">⚠ ' + esc(er.title) + '</div>' +
        (er.detail ? '<div class="err-box-desc">' + esc(er.detail) + '</div>' : '') +
        (er.fix ? '<div class="err-box-desc" style="color:var(--text)">→ ' + esc(er.fix) + '</div>' : '') + '</div>';
    }).join('') : '';

    var compHtml = '';
    if (u.comp && u.comp.length) {
      compHtml = '<div class="insp-sec"><div class="insp-sec-hd"><span>Состав моделей</span></div>' +
        u.comp.map(function (mv) {
          var clumps = (mv.clumps || []).map(function (cl) {
            var ctrl = (cl.lo >= cl.hi)
              ? '<span class="fixed-chip" style="font-weight:700">' + cl.number + ' шт.</span>'
              : ('<div class="stepper">' +
                  '<button class="step-btn" data-act-num="' + cl.id + '" data-n="' + (cl.number - 1) + '"' + (cl.number <= cl.lo ? ' disabled' : '') + '>−</button>' +
                  '<span class="step-val">' + cl.number + '</span>' +
                  '<button class="step-btn" data-act-num="' + cl.id + '" data-n="' + (cl.number + 1) + '"' + (cl.number >= cl.hi ? ' disabled' : '') + '>+</button>' +
                '</div>');
            return '<div class="clump-row">' +
              '<span style="font-size:12.5px;color:var(--text-dim)">' + esc(cl.title) + '</span>' + ctrl + '</div>' +
              (cl.gear ? '<div class="clump-gear">' + gearHtml(cl.gear) + '</div>' : '');
          }).join('');
          return '<div class="model-box' + (mv.bad ? ' bad' : '') + '">' +
            '<div class="model-hd"><span class="model-name">' + esc(mv.name) + '</span><span class="model-info">' + esc(mv.info) + '</span></div>' +
            clumps +
            (mv.addLabel ? '<button class="btn btn-xs btn-ghost" style="margin-top:6px" data-add-model="' + esc(mv.key) + '" data-parent="' + mv.parent + '">' + esc(mv.addLabel) + '</button>' : '') +
          '</div>';
        }).join('') + '</div>';
    }

    var gearSecHtml = u.gear
      ? '<div class="insp-sec"><div class="insp-sec-hd"><span>' + esc(u.gearTitle || 'Опции и снаряжение') + '</span></div>' + gearHtml(u.gear) + '</div>'
      : '';

    var buildEmpty = (!errsHtml && !compHtml && !gearSecHtml)
      ? '<div style="padding:18px;color:var(--muted);font-size:13px;border:1px dashed var(--line);border-radius:8px;text-align:center">У этого юнита нет настраиваемых опций снаряжения.</div>'
      : '';

    var profilesHtml = '';
    if (u.sheet40) {
      profilesHtml = renderSheet40(u.sheet40, false);
    } else if (u.profiles && u.profiles.length) {
      profilesHtml = u.profiles.map(function (sec) {
        return '<div class="insp-sec"><div class="insp-sec-hd"><span>' + esc(sec.type) + '</span></div>' +
          renderProfileSection(sec) + '</div>';
      }).join('');
    }

    var rulesHtml = '';
    var unitRules = u.sheet40 ? u.sheet40.rules : u.rules;
    if (unitRules && unitRules.length) {
      rulesHtml = '<div class="insp-sec"><div class="insp-sec-hd"><span>Спецправила (' + unitRules.length + ')</span><span style="font-size:10.5px;color:var(--muted);text-transform:none;letter-spacing:0">клик — текст, перевод и книга</span></div>' +
        '<div class="rule-chips">' + unitRules.map(function (rl) {
          var active = ed.openRule && ed.openRule.name === rl.name ? ' active' : '';
          return '<button class="rule-chip' + active + '" data-rule-name="' + esc(rl.name) + '">' + esc(rl.name) + '</button>';
        }).join('') + '</div></div>';
    }

    var openRuleHtml = ed.openRule ? '<div class="insp-sec" id="openRuleAnchor">' + renderOpenRuleBox() + '</div>' : '';

    var slotIco = findUnitSlotIcon(ed.roster, u.id);
    var portraitHtml = u.photo
      ? '<img class="up-photo" src="' + esc(u.photo) + '" alt="">'
      : (slotIco ? '<img class="up-slot" src="art/slot_' + esc(slotIco) + '.png" alt="" onerror="this.style.display=\'none\'">' : '<span class="ico" style="width:26px;height:26px;color:var(--gold-2)">' + svgIco('rosters') + '</span>');

    stage.innerHTML =
      '<div class="unit-hero" style="--fac-accent:' + esc(u.accent || '#cfa85b') + '">' +
        '<div class="unit-hero-left">' +
          '<button class="unit-portrait" id="unitPortraitBtn" title="Нажмите, чтобы загрузить или сменить фото юнита">' + portraitHtml + '<span class="up-cam">📷</span></button>' +
          '<div style="min-width:0">' +
            '<div class="unit-hero-name">' + esc(u.name) + '</div>' +
            '<div class="unit-hero-sub">' +
              '<span>' + esc([u.slot, u.faction, u.models > 0 ? (u.models + ' ' + plural(u.models, 'модель', 'модели', 'моделей')) : ''].filter(Boolean).join(' · ')) + '</span>' +
              (u.baseSize ? '<span class="unit-base-badge">' + esc(u.baseSize.replace(/\n/g, ' · ')) + '</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="unit-hero-right">' +
          '<div class="unit-hero-pts">' + esc(u.ptsText) + ' <small>оч.</small></div>' +
          '<button class="btn btn-sm" id="inspBookBtn" title="Найти описание юнита в книгах правил">📖 В книге</button>' +
          '<button class="btn btn-sm btn-gold" id="inspAddBtn" title="Открыть каталог юнитов">+ Юнит</button>' +
          '<button class="btn btn-sm btn-ghost" id="inspDup" title="Дублировать юнит"><span class="ico">' + svgIco('copy') + '</span></button>' +
          '<button class="btn btn-sm btn-danger" id="inspDel" title="Удалить юнит"><span class="ico">' + svgIco('trash') + '</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="unit-mob-tabs">' +
        '<button class="insp-subtab' + (ed.unitNarrowTab === 'build' ? ' active' : '') + '" data-utab-btn="build">Сборка и опции</button>' +
        '<button class="insp-subtab' + (ed.unitNarrowTab === 'sheet' ? ' active' : '') + '" data-utab-btn="sheet">Даташит и правила</button>' +
      '</div>' +
      '<div class="unit-workspace" data-utab="' + ed.unitNarrowTab + '">' +
        '<div class="unit-col-build" id="unitBuildCol">' + errsHtml + compHtml + gearSecHtml + buildEmpty + '</div>' +
        '<div class="unit-col-sheet" id="unitSheetCol">' + openRuleHtml + profilesHtml + rulesHtml + '</div>' +
      '</div>';

    var nb = $('#unitBuildCol', stage); if (nb) nb.scrollTop = prevBuildScroll;
    var ns = $('#unitSheetCol', stage); if (ns) ns.scrollTop = prevSheetScroll;

    stage.onclick = function (e) {
      var utb = e.target.closest('[data-utab-btn]');
      if (utb) { ed.unitNarrowTab = utb.getAttribute('data-utab-btn'); renderUnitStage(stage); return; }
      if (e.target.closest('#unitPortraitBtn')) {
        try { api('pickUnitPhoto', { sel: u.id }); } catch (err) { toast(err.message); }
        return;
      }
      if (e.target.closest('#inspBookBtn')) {
        openBookLookupModal(u.name, u.factionFull || u.faction || '');
        return;
      }
      if (e.target.closest('#inspAddBtn')) {
        ed.stageMode = 'catalog';
        ed.activeForceId = u.forceId;
        renderTreeColumn();
        renderStage();
        setTimeout(function () { var cs = $('#catSearch', deskApp); if (cs) cs.focus(); }, 30);
        return;
      }
      if (e.target.closest('#inspDup')) {
        try {
          var res = api('dupSel', { sel: u.id });
          ed.roster = res.roster; ed.selectedSelId = res.selId; ed.unit = res.unit; ed.printData = null;
          updateEditorHeaderOnly(); renderTreeColumn(); renderStage();
        } catch (err) { toast(err.message); }
        return;
      }
      if (e.target.closest('#inspDel')) {
        try {
          ed.roster = api('delSel', { sel: u.id });
          ed.selectedSelId = null; ed.unit = null; ed.openRule = null; ed.printData = null; ed.stageMode = 'summary';
          updateEditorHeaderOnly(); renderTreeColumn(); renderStage();
        } catch (err) { toast(err.message); }
        return;
      }
      var lbOpen = e.target.closest('[data-open-lib-book]');
      if (lbOpen) {
        var bId = lbOpen.getAttribute('data-open-lib-book');
        var pg = Number(lbOpen.getAttribute('data-open-lib-pg')) || 0;
        var q = lbOpen.getAttribute('data-open-lib-q') || '';
        if (window.LR_SCREENS && window.LR_SCREENS.openLibraryAt) {
          window.LR_SCREENS.openLibraryAt({ bookId: bId, page: pg, q: q, hits: ed.openRule && ed.openRule.books });
        }
        return;
      }
      var an = e.target.closest('[data-act-num]');
      if (an && !an.disabled) {
        doUnitAct({ type: 'number', unit: u.id, sel: Number(an.getAttribute('data-act-num')), n: Number(an.getAttribute('data-n')) });
        return;
      }
      var am = e.target.closest('[data-add-model]');
      if (am) {
        doUnitAct({ type: 'addModel', unit: u.id, parent: Number(am.getAttribute('data-parent')), key: am.getAttribute('data-add-model') });
        return;
      }
      var infoBtn = e.target.closest('[data-opt-info]');
      if (infoBtn) {
        e.stopPropagation();
        openInfoModal(infoBtn.getAttribute('data-opt-name'), infoBtn.getAttribute('data-opt-info'));
        return;
      }
      var tog = e.target.closest('[data-act-toggle]');
      if (tog) {
        doUnitAct({ type: 'toggle', unit: u.id, parent: Number(tog.getAttribute('data-parent')), key: tog.getAttribute('data-act-toggle') });
        return;
      }
      var rad = e.target.closest('[data-act-radio]');
      if (rad) {
        doUnitAct({ type: 'radio', unit: u.id, parent: Number(rad.getAttribute('data-parent')), gid: rad.getAttribute('data-gid'), key: rad.getAttribute('data-act-radio') });
        return;
      }
      var cnt = e.target.closest('[data-act-count]');
      if (cnt && !cnt.disabled) {
        doUnitAct({ type: 'count', unit: u.id, parent: Number(cnt.getAttribute('data-parent')), key: cnt.getAttribute('data-act-count'), n: Number(cnt.getAttribute('data-n')) });
        return;
      }
      var gh = e.target.closest('[data-toggle-grp]');
      if (gh) {
        var gk = gh.getAttribute('data-toggle-grp');
        var curOpen = gh.getAttribute('data-open') === '1';
        ed.expandedGroups[gk] = !curOpen;
        renderUnitStage(stage);
        return;
      }
      var rn = e.target.closest('[data-rule-name]');
      if (rn) {
        openRuleInInspector(u.id, rn.getAttribute('data-rule-name'));
        return;
      }
      var tr = e.target.closest('#btnTransRule');
      if (tr && ed.openRule) {
        translateOpenRule();
        return;
      }
      var cr = e.target.closest('#btnCloseRule');
      if (cr) { ed.openRule = null; renderUnitStage(stage); return; }
    };
  }

  function gearHtml(g) {
    if (!g) return '';
    var h = '';
    if (g.fixed && g.fixed.length) {
      h += '<div class="fixed-chips">' + g.fixed.map(function (f) { return '<span class="fixed-chip">' + esc(f.label) + '</span>'; }).join('') + '</div>';
    }
    if (g.toggles && g.toggles.length) {
      h += g.toggles.map(function (t) {
        return '<div class="opt-row' + (t.on ? ' on' : '') + '" data-act-toggle="' + esc(t.key) + '" data-parent="' + t.parent + '">' +
          '<span class="opt-check">' + (t.on ? '✓' : '') + '</span>' +
          '<span class="opt-name">' + esc(t.label) + '</span>' +
          (t.cost ? '<span class="opt-cost">' + esc(t.cost) + '</span>' : '') +
          (t.info ? '<button class="icon-mini" data-opt-info="' + esc(t.info) + '" data-opt-name="' + esc(t.label) + '" title="Описание"><span class="ico">' + svgIco('info') + '</span></button>' : '') +
        '</div>';
      }).join('');
    }
    if (g.rows && g.rows.length) {
      h += g.rows.map(function (row) {
        if (row.type === 'container') {
          return '<div class="nested-box"><div class="nested-title">' + esc(row.name) + '</div>' + gearHtml(row.gear) + '</div>';
        }
        if (row.type === 'step') {
          var hi = row.max < 0 ? 999 : row.max;
          return '<div class="opt-row' + (row.count > 0 ? ' on' : '') + '" style="cursor:default">' +
            '<span class="opt-name">' + esc(row.name) + (row.cost ? ' <small style="color:var(--gold-2)">' + esc(row.cost) + '</small>' : '') + '</span>' +
            '<div class="stepper">' +
              '<button class="step-btn" data-act-count="' + esc(row.key) + '" data-parent="' + row.parent + '" data-n="' + (row.count - 1) + '"' + (row.count <= 0 ? ' disabled' : '') + '>−</button>' +
              '<span class="step-val">' + row.count + '</span>' +
              '<button class="step-btn" data-act-count="' + esc(row.key) + '" data-parent="' + row.parent + '" data-n="' + (row.count + 1) + '"' + (row.count >= hi ? ' disabled' : '') + '>+</button>' +
            '</div></div>';
        }
        if (row.type === 'group') {
          var gk = row.parent + ':' + row.gid;
          var isOpen = ed.expandedGroups[gk] !== undefined ? !!ed.expandedGroups[gk] : (row.bad || !row.current);
          var itemsHtml = '';
          if (isOpen && row.items) {
            itemsHtml = '<div class="grp-body">' + row.items.map(function (it) {
              if (it.head) return '<div class="grp-subhead" style="padding-left:' + (8 + (it.depth || 0) * 10) + 'px">' + esc(it.head) + '</div>';
              var pad = (it.depth || 0) * 10;
              if (it.locked || it.mode === 'locked') {
                return '<div class="opt-row locked" style="cursor:not-allowed;opacity:.55;margin-left:' + pad + 'px" title="' + esc(it.sub || '') + '">' +
                  '<span class="opt-check"></span>' +
                  '<span class="opt-name">' + esc(it.name) + (it.sub ? '<br><small style="color:var(--muted);font-size:11px">' + esc(it.sub) + '</small>' : '') + '</span>' +
                  (it.cost ? '<span class="opt-cost">' + esc(it.cost) + '</span>' : '') +
                  (it.info ? '<button class="icon-mini" data-opt-info="' + esc(it.info) + '" data-opt-name="' + esc(it.name) + '" title="Описание"><span class="ico">' + svgIco('info') + '</span></button>' : '') +
                '</div>';
              }
              if (it.mode === 'step') {
                var hi2 = it.max < 0 ? 999 : it.max;
                return '<div class="opt-row' + (it.count > 0 ? ' on' : '') + '" style="cursor:default;margin-left:' + pad + 'px">' +
                  '<span class="opt-name">' + esc(it.name) + (it.cost ? ' <small style="color:var(--gold-2)">' + esc(it.cost) + '</small>' : '') + '</span>' +
                  '<div class="stepper">' +
                    '<button class="step-btn" data-act-count="' + esc(it.key) + '" data-parent="' + row.parent + '" data-n="' + (it.count - 1) + '"' + (it.count <= 0 ? ' disabled' : '') + '>−</button>' +
                    '<span class="step-val">' + it.count + '</span>' +
                    '<button class="step-btn" data-act-count="' + esc(it.key) + '" data-parent="' + row.parent + '" data-n="' + (it.count + 1) + '"' + (it.count >= hi2 ? ' disabled' : '') + '>+</button>' +
                  '</div></div>';
              }
              var isOn = it.count > 0;
              var isRadio = it.mode === 'radio';
              var attr = isRadio
                ? ('data-act-radio="' + esc(it.key) + '" data-gid="' + esc(row.gid) + '" data-parent="' + row.parent + '"')
                : ('data-act-toggle="' + esc(it.key) + '" data-parent="' + row.parent + '"');
              return '<div class="opt-row' + (isOn ? ' on' : '') + '" style="margin-left:' + pad + 'px" ' + attr + '>' +
                '<span class="opt-check' + (isRadio ? ' radio' : '') + '">' + (isOn ? (isRadio ? '●' : '✓') : '') + '</span>' +
                '<span class="opt-name">' + esc(it.name) + '</span>' +
                (it.cost ? '<span class="opt-cost">' + esc(it.cost) + '</span>' : '') +
                (it.info ? '<button class="icon-mini" data-opt-info="' + esc(it.info) + '" data-opt-name="' + esc(it.name) + '" title="Описание"><span class="ico">' + svgIco('info') + '</span></button>' : '') +
              '</div>';
            }).join('') + '</div>';
          }
          return '<div class="grp-card' + (row.bad ? ' bad' : '') + '">' +
            '<button class="grp-hd" data-toggle-grp="' + esc(gk) + '" data-open="' + (isOpen ? '1' : '0') + '">' +
              '<div style="min-width:0"><div class="grp-title">' + esc(row.name) + '</div>' +
              (row.current ? '<div class="grp-cur">' + esc(row.current) + '</div>' : '<div class="grp-cur" style="color:var(--muted)">Не выбрано</div>') + '</div>' +
              '<div style="display:flex;align-items:center;gap:6px">' +
                (row.req ? '<span class="grp-req' + (row.bad ? ' bad' : '') + '">' + esc(row.req) + '</span>' : '') +
                '<span class="ico" style="color:var(--muted)">' + svgIco(isOpen ? 'chevronDown' : 'chevron') + '</span>' +
              '</div></button>' + itemsHtml + '</div>';
        }
        return '';
      }).join('');
    }
    if (g.nested && g.nested.length) {
      h += g.nested.map(function (ns) {
        return '<div class="nested-box"><div class="nested-title">' + esc(ns.name) + '</div>' + gearHtml(ns.gear) + '</div>';
      }).join('');
    }
    return h;
  }

  function renderTypeChips(typeLine) {
    if (!typeLine) return '';
    var parts = String(typeLine).split(/[,\(\)]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!parts.length) return '<span class="ds-type">' + esc(typeLine) + '</span>';
    return '<span class="type-chips-wrap">' + parts.map(function (pt) {
      return '<button class="type-chip" data-rule-name="' + esc(pt) + '" title="Открыть описание и ссылку в книге">' + esc(pt) + '</button>';
    }).join('') + '</span>';
  }

  function renderProfileSection(sec) {
    if (sec.kind === 'traits') {
      return '<div class="rule-chips">' + sec.items.map(function (t) {
        return '<button class="rule-chip" data-rule-name="' + esc(t.name) + '">' + esc(t.name) + '</button>';
      }).join('') + '</div>';
    }
    var isWeapons = sec.items && sec.items.length > 0 && sec.items[0].kind === 'weapon';
    var inner = sec.items.map(function (it) {
      if (it.kind === 'text') {
        return '<div class="ds-card"><div class="ds-name"><span>' + esc(it.name) + '</span></div>' +
          (it.fields || []).map(function (f) {
            return '<div class="ds-extra">' + (f.label ? '<b>' + esc(f.label) + '</b>' : '') + esc(f.text) + '</div>';
          }).join('') + '</div>';
      }
      if (it.kind === 'weapon') {
        var th = (it.stats || []).map(function (s) { return '<th>' + esc(s.label) + '</th>'; }).join('');
        var td = (it.stats || []).map(function (s) { return '<td>' + esc(s.value) + '</td>'; }).join('');
        var tr = (it.traits && it.traits.length)
          ? '<div class="ds-traits">' + it.traits.map(function (t) { return '<button class="rule-chip" data-rule-name="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' : '';
        return '<div class="ds-card"><div class="ds-name"><span>' + esc(it.name) + '</span></div>' +
          '<table class="stat-tbl"><thead><tr>' + th + '</tr></thead><tbody><tr>' + td + '</tr></tbody></table>' + tr + '</div>';
      }
      // stat profile
      var th2 = (it.stats || []).map(function (s) { return '<th>' + esc(s.label) + '</th>'; }).join('');
      var td2 = (it.stats || []).map(function (s) {
        var cls = s.was !== undefined ? (s.dir > 0 ? ' class="mod-up"' : s.dir < 0 ? ' class="mod-dn"' : ' class="mod-eq"') : '';
        var ttl = s.was !== undefined ? (' title="Было: ' + esc(s.was) + '"') : '';
        return '<td' + cls + ttl + '>' + esc(s.value) + '</td>';
      }).join('');
      var ex = (it.extras || []).map(function (f) {
        return '<div class="ds-extra">' + (f.label ? '<b>' + esc(f.label) + '</b>' : '') + esc(f.text) + '</div>';
      }).join('');
      return '<div class="ds-card"><div class="ds-name"><span>' + esc(it.name) + '</span>' +
        renderTypeChips(it.typeLine) + '</div>' +
        '<table class="stat-tbl"><thead><tr>' + th2 + '</tr></thead><tbody><tr>' + td2 + '</tr></tbody></table>' +
        (it.note ? '<div class="ds-note">' + esc(it.note) + '</div>' : '') + ex + '</div>';
    }).join('');
    return isWeapons ? ('<div class="weapon-grid">' + inner + '</div>') : inner;
  }

  function renderBookHitsMini(books, query, loading) {
    if (loading) return '<div class="rule-book-box"><div class="rule-book-hd">📖 В книгах правил</div><div style="font-size:12px;color:var(--muted)">Ищу по индексам книг…</div></div>';
    if (!books || !books.length) {
      return '<div class="rule-book-box"><div class="rule-book-hd">📖 В книгах правил</div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
          '<span style="font-size:12px;color:var(--muted)">Не найдено в загруженных индексах</span>' +
          '<button class="btn btn-xs btn-ghost" data-open-lib-book="" data-open-lib-pg="0" data-open-lib-q="' + esc(query || '') + '">Искать в Библиотеке →</button>' +
        '</div></div>';
    }
    return '<div class="rule-book-box"><div class="rule-book-hd">📖 В книгах правил</div>' +
      books.map(function (h) {
        var meta = (h.section ? esc(h.section) + ' · ' : '') + (h.hasPdf ? 'PDF готов' : 'без PDF');
        return '<div class="rule-book-row">' +
          '<div class="rule-book-meta"><b>' + esc(h.bookTitle) + ' · стр. ' + (h.page + 1) + '</b><small>' + meta + '</small></div>' +
          '<button class="btn btn-xs ' + (h.hasPdf ? 'btn-gold' : 'btn-ghost') + '" data-open-lib-book="' + esc(h.bookId) + '" data-open-lib-pg="' + h.page + '" data-open-lib-q="' + esc(query || '') + '">' + (h.hasPdf ? 'Открыть стр. ' + (h.page + 1) : 'В библиотеку') + '</button>' +
        '</div>';
      }).join('') + '</div>';
  }

  function renderOpenRuleBox() {
    var rl = ed.openRule;
    if (!rl) return '';
    return '<div class="rule-popover">' +
      '<div class="rule-pop-hd"><span class="rule-pop-title">' + esc(rl.name) + '</span>' +
        '<div style="display:flex;gap:5px">' +
          '<button class="btn btn-xs btn-ghost" id="btnTransRule"' + (rl.loading ? ' disabled' : '') + '><span class="ico">' + svgIco('translate') + '</span>' + (rl.loading ? 'Перевод…' : (rl.ru ? 'Оригинал' : 'Перевести')) + '</button>' +
          '<button class="btn btn-xs btn-ghost" id="btnCloseRule">✕</button>' +
        '</div></div>' +
      '<div class="rule-pop-text">' + esc(rl.showRu && rl.ru ? rl.ru : rl.text) + '</div>' +
      renderBookHitsMini(rl.books, rl.cleanName || rl.name, rl.booksLoading) +
    '</div>';
  }

  function openRuleInInspector(selId, name) {
    if (ed.openRule && ed.openRule.name === name) { ed.openRule = null; renderStage(); return; }
    try {
      var r = api('rule', { sel: selId, name: name });
      var clean = r.cleanName || name.replace(/\s*\(.*/, '').trim();
      var books = r.books || [];
      ed.openRule = {
        name: r.name, cleanName: clean, faction: r.faction || '', text: r.text,
        ru: null, showRu: false, loading: false,
        books: books, booksLoading: !r.libLoaded
      };
      ed.unitNarrowTab = 'sheet';
      renderStage();
      var sc = $('#unitSheetCol', deskApp);
      if (sc) sc.scrollTop = 0;
      if (!r.libLoaded) {
        requestLibLookup(clean, r.faction || '', function (res) {
          if (ed.openRule && ed.openRule.name === r.name) {
            ed.openRule.books = (res && res.hits) || [];
            ed.openRule.booksLoading = false;
            if (currentScreen === 'editor' && ed.stageMode === 'unit') renderStage();
          }
        });
      }
    } catch (err) { toast(err.message); }
  }

  function requestLibLookup(q, faction, cb) {
    var reqId = 'lk_' + (++libLookupSeq);
    try {
      var res = api('libLookup', { q: q, faction: faction || '', reqId: reqId });
      if (res && res.loaded) { cb(res); return; }
      libLookupCbs[reqId] = cb;
    } catch (e) { cb({ loaded: true, hits: [] }); }
  }

  function handleLibLookupResult(data) {
    if (!data || !data.reqId) return;
    var cb = libLookupCbs[data.reqId];
    delete libLookupCbs[data.reqId];
    if (cb) cb(data);
  }

  function openBookLookupModal(query, faction) {
    var clean = String(query || '').replace(/\s*\(.*/, '').trim();
    if (!clean) return;
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Библиотека правил</div><h3>📖 ' + esc(clean) + '</h3>' +
      '<div id="bookLkBody" style="font-size:13px;color:var(--muted)">Ищу упоминания по индексам книг…</div>', 'booklk', true);
    requestLibLookup(clean, faction || '', function (res) {
      var body = $('#bookLkBody', modalRoot);
      if (!body) return;
      var hits = (res && res.hits) || [];
      if (!hits.length) {
        body.innerHTML = '<div style="margin-bottom:12px">В индексах книг не найдено точного совпадения «' + esc(clean) + '».</div>' +
          '<button class="btn btn-gold btn-sm" id="bkLkGoSearch">Искать в Библиотеке →</button>';
        var gs = $('#bkLkGoSearch', body);
        if (gs) gs.onclick = function () {
          closeModal();
          if (window.LR_SCREENS && window.LR_SCREENS.openLibraryAt) window.LR_SCREENS.openLibraryAt({ q: clean });
        };
        return;
      }
      body.innerHTML = hits.map(function (h, idx) {
        return '<div class="rule-book-row" style="margin-bottom:7px">' +
          '<div class="rule-book-meta"><b>' + esc(h.bookTitle) + ' · стр. ' + (h.page + 1) + '</b>' +
          '<small>' + esc(h.section ? (h.section + ' · ') : '') + esc(h.snippet || '') + '</small></div>' +
          '<button class="btn btn-xs ' + (h.hasPdf ? 'btn-gold' : 'btn-ghost') + '" data-bklk-i="' + idx + '">' + (h.hasPdf ? 'Открыть стр. ' + (h.page + 1) : 'В библиотеку') + '</button>' +
        '</div>';
      }).join('') +
      '<div class="modal-actions"><button class="btn btn-ghost btn-sm" id="bkLkAll">Все совпадения в Библиотеке →</button></div>';
      var bAll = $('#bkLkAll', body);
      if (bAll) bAll.onclick = function () {
        closeModal();
        if (window.LR_SCREENS && window.LR_SCREENS.openLibraryAt) window.LR_SCREENS.openLibraryAt({ q: clean });
      };
      body.onclick = function (e) {
        var b = e.target.closest('[data-bklk-i]');
        if (!b) return;
        var h = hits[Number(b.getAttribute('data-bklk-i'))];
        closeModal();
        if (window.LR_SCREENS && window.LR_SCREENS.openLibraryAt) {
          window.LR_SCREENS.openLibraryAt({ bookId: h.bookId, page: h.page, q: clean, hits: hits });
        }
      };
    });
  }

  function translateOpenRule() {
    var rl = ed.openRule;
    if (!rl) return;
    if (rl.ru) { rl.showRu = !rl.showRu; renderInspectorColumn(); return; }
    rl.loading = true;
    renderInspectorColumn();
    var reqId = 'tr_' + (++transSeq);
    transCallbacks[reqId] = function (ru) {
      if (ed.openRule && ed.openRule.name === rl.name) {
        ed.openRule.loading = false;
        ed.openRule.ru = ru || rl.text;
        ed.openRule.showRu = true;
        renderInspectorColumn();
      }
    };
    try { api('translate', { text: rl.text, reqId: reqId }); } catch (e) { rl.loading = false; renderInspectorColumn(); }
  }
  window.lrDeskTranslated = function (reqId, ru) {
    var cb = transCallbacks[reqId];
    delete transCallbacks[reqId];
    if (cb) cb(ru);
  };

  function doUnitAct(payload) {
    try {
      var res = api('act', payload);
      ed.roster = res.roster;
      ed.unit = res.unit;
      ed.printData = null;
      if (res.toast) toast(res.toast);
      updateEditorHeaderOnly();
      renderCatalogColumn();
      renderTreeColumn();
      renderInspectorColumn();
    } catch (err) { toast(err.message); }
  }

  function renderSummaryStage(stage) {
    var r = ed.roster;
    if (!stage || !r) return;
    var lim = Math.max(1, r.limit || 1);
    var dets = (r.forces || []).filter(function (f) { return !f.container; });
    var totalUnits = 0, totalModels = 0;
    (r.forces || []).forEach(function (f) {
      (f.groups || []).forEach(function (g) {
        (g.units || []).forEach(function (u) {
          totalUnits++;
          totalModels += Number(u.models) || 0;
        });
      });
    });
    var bars = dets.map(function (f) {
      var pct = Math.max(0, Math.min(100, ((f.pts || 0) / lim) * 100));
      return '<div class="sum-bar-row"><div class="sum-bar-hd"><span>' + esc(f.title) + '</span><b>' + esc(f.ptsText) + ' оч.</b></div>' +
        '<div class="sum-bar-track"><i style="width:' + pct.toFixed(1) + '%;background:' + esc(f.accent || 'var(--sys)') + '"></i></div></div>';
    }).join('');
    var probs = (r.problems || []).map(function (p) {
      return '<div class="err-box" style="' + (p.error ? '' : 'background:var(--warn-soft);border-color:rgba(229,178,84,.4)') + '">' +
        '<div class="err-box-title" style="' + (p.error ? '' : 'color:var(--warn)') + '">' + (p.error ? '⚠ ' : 'ℹ ') + esc(p.title) + '</div>' +
        (p.detail ? '<div class="err-box-desc">' + esc(p.detail) + '</div>' : '') +
        (p.unit != null ? '<button class="btn btn-xs btn-ghost" style="margin-top:6px" data-jump-unit="' + p.unit + '">Открыть юнит →</button>' : '') +
      '</div>';
    }).join('');

    stage.innerHTML =
      '<div class="stage-head"><div class="stage-head-row">' +
        '<div><div class="stage-title">КОМАНДНАЯ СВОДКА</div><div style="font-size:12px;color:var(--text-dim)">Обзор ростера, баланс очков и проверка правил</div></div>' +
        '<button class="btn btn-gold btn-sm" id="sumAddUnit">+ Добавить юнита</button>' +
      '</div></div>' +
      '<div class="cat-body-stage"><div class="sum-grid">' +
        '<div class="sum-card">' +
          '<div class="insp-sec-hd"><span>Численность и очки</span></div>' +
          '<div class="sum-stats">' +
            '<div class="sum-stat"><b>' + dets.length + '</b><span>Детачментов</span></div>' +
            '<div class="sum-stat"><b>' + totalUnits + '</b><span>Юнитов</span></div>' +
            '<div class="sum-stat"><b>' + esc(r.ptsText) + '</b><span>Из ' + esc(r.limitText) + ' оч.</span></div>' +
          '</div>' +
          (bars || '<div style="color:var(--muted);margin-bottom:12px">Добавьте юниты из каталога.</div>') +
          '<div class="insp-sec-hd" style="margin-top:16px"><span>Быстрые действия</span></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
            '<button class="btn btn-sm" data-sum-act="org">Схема OrgChart</button>' +
            '<button class="btn btn-sm" data-sum-act="print">Лист и печать</button>' +
            '<button class="btn btn-sm" data-sum-act="improve">Улучшить ростер</button>' +
            '<button class="btn btn-sm" data-sum-act="battle">В битву</button>' +
          '</div>' +
        '</div>' +
        '<div class="sum-card">' +
          '<div class="insp-sec-hd"><span>Проверка правил</span></div>' +
          (probs || '<div class="badge-ok" style="padding:10px 14px;font-size:13px">✓ Нарушений правил не обнаружено</div>') +
          '<div style="font-size:12px;color:var(--muted);line-height:1.6;margin-top:16px">' +
            '<b>Горячие клавиши:</b><br>' +
            '• <b>Ctrl+K</b> или <b>/</b> — открыть просторный каталог юнитов<br>' +
            '• <b>Esc</b> — вернуться из каталога к выбранному юниту<br>' +
            '• Клик по любому чипу слота слева сразу фильтрует каталог<br>' +
            '• Кнопка <b>📖 В книге</b> в даташите и правилах открывает страницу книги' +
          '</div>' +
        '</div>' +
      '</div></div>';

    stage.onclick = function (e) {
      if (e.target.closest('#sumAddUnit')) { ed.stageMode = 'catalog'; renderStage(); setTimeout(function () { var cs = $('#catSearch', deskApp); if (cs) cs.focus(); }, 30); return; }
      var ju = e.target.closest('[data-jump-unit]');
      if (ju) { selectUnit(Number(ju.getAttribute('data-jump-unit'))); return; }
      var sa = e.target.closest('[data-sum-act]');
      if (sa) {
        var act = sa.getAttribute('data-sum-act');
        if (act === 'org' || act === 'print') {
          ed.tab = act;
          Array.prototype.forEach.call(deskApp.querySelectorAll('[data-ed-tab]'), function (b) { b.classList.toggle('active', b.getAttribute('data-ed-tab') === act); });
          renderEditorBody();
        } else if (act === 'improve' || act === 'battle') {
          goScreen(act);
        }
      }
    };
  }

  // ================================================================ 5. ORGCHART (СХЕМА АРМИИ)
  function renderOrgChart(host) {
    var dets = (ed.roster.forces || []).filter(function (f) { return !f.container && f.chart && f.chart.length; });
    if (!dets.length) {
      host.innerHTML = '<div class="scroll-page"><div class="page-inner" style="text-align:center;color:var(--muted);padding:48px">В этом ростере нет детачментов со схемой слотов.</div></div>';
      return;
    }
    host.innerHTML = '<div class="scroll-page"><div class="page-inner">' +
      dets.map(function (f) {
        return '<div class="org-force"><div class="org-force-hd"><h3>' + esc(f.title) + ' <small style="font-family:var(--font-ui);font-size:12.5px;color:var(--muted)">' + esc(f.short) + '</small></h3>' +
          '<span class="force-pts">' + esc(f.ptsText) + ' оч.</span></div>' +
          '<div class="org-grid">' + f.chart.map(function (c) {
            var cls = 'org-cell' + (c.sel != null ? ' filled' : '') + (c.mark === 2 ? ' prime' : '') + (c.bad ? ' bad' : '');
            var attrs = c.sel != null
              ? ('data-org-sel="' + c.sel + '"')
              : ('data-org-add="' + esc(c.slot) + '" data-org-sname="' + esc(c.slotName) + '" data-org-force="' + f.id + '"');
            return '<div class="' + cls + '" ' + attrs + '>' +
              (c.icon ? '<img src="art/slot_' + esc(c.icon) + '.png" alt="">' : '') +
              '<span class="org-cell-slot">' + esc(c.slotName) + '</span>' +
              (c.sel != null
                ? '<span class="org-cell-unit">' + esc(c.name) + '</span><span class="org-cell-pts">' + esc(c.pts) + ' оч.</span>'
                : '<span style="font-size:11.5px;color:var(--muted)">' + esc(c.label || '+ Добавить') + '</span>') +
              (c.mark === 2 ? '<span class="tag-prime">Prime</span>' : c.mark === 1 || c.mark === 3 ? '<span class="tag-lb">LB</span>' : '') +
            '</div>';
          }).join('') + '</div></div>';
      }).join('') +
      (ed.roster.canAddRootForce
        ? '<div class="org-root-actions"><button class="btn" data-org-root="1"><span class="ico">' + svgIco('plus') + '</span>Союзники, Лорд войны и прочие силы</button></div>'
        : '') +
      '</div></div>';

    host.onclick = function (e) {
      var orf = e.target.closest('[data-org-root]');
      if (orf) { openRootForceModal(); return; }
      var os = e.target.closest('[data-org-sel]');
      if (os) {
        ed.tab = 'edit';
        ed.stageMode = 'unit';
        ed.selectedSelId = Number(os.getAttribute('data-org-sel'));
        try { ed.unit = api('unit', { sel: ed.selectedSelId }); } catch (err) { ed.unit = null; ed.stageMode = 'summary'; }
        renderEditorFull();
        return;
      }
      var oa = e.target.closest('[data-org-add]');
      if (oa) {
        ed.tab = 'edit';
        ed.stageMode = 'catalog';
        ed.activeForceId = Number(oa.getAttribute('data-org-force'));
        ed.slotFilter = oa.getAttribute('data-org-add');
        ed.slotFilterName = oa.getAttribute('data-org-sname');
        renderEditorFull();
      }
    };
  }

  var sheet40Profiles = [
    { type: 'Unit', title: 'Характеристики', cols: ['M', 'T', 'Sv', 'W', 'LD', 'OC', 'InSv'] },
    { type: 'Ranged Weapons', title: 'Стрельба', cols: ['Range', 'A', 'BS', 'S', 'AP', 'D'] },
    { type: 'Melee Weapons', title: 'Ближний бой', cols: ['Range', 'A', 'WS', 'S', 'AP', 'D'] }
  ];

  function plainSheet40(text) {
    return (text || '').replace(/\*\*|__/g, '').replace(/\n- /g, '\n• ');
  }

  function sheet40Section(title, contents) {
    return '<section class="insp-sec"><div class="insp-sec-hd"><span>' + esc(title) + '</span></div>' + contents + '</section>';
  }

  function renderSheet40(sheet, expanded) {
    var html = sheet40Profiles.map(function (section) {
      var rows = sheet.rows.filter(function (row) { return row.type === section.type; });
      if (!rows.length) return '';
      var head = '<th scope="col">Название</th>' + section.cols.map(function (key) {
        return '<th scope="col">' + esc(key) + '</th>';
      }).join('');
      var body = rows.map(function (row) {
        var fields = row.fields;
        var base = fields.Base && fields.Base !== '-' ? '<span>' + esc(fields.Base) + '</span>' : '';
        var keywords = fields.Keywords && fields.Keywords !== '-' ? '<span>' + esc(fields.Keywords) + '</span>' : '';
        return '<tr><th scope="row">' + (row.count > 1 ? row.count + '× ' : '') + esc(row.name) + base + keywords + '</th>' +
          section.cols.map(function (key) { return '<td>' + esc(fields[key] || '–') + '</td>'; }).join('') + '</tr>';
      }).join('');
      return sheet40Section(section.title, '<div class="sheet40-scroll"><table class="sheet40-table"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>');
    }).join('');

    var abilities = sheet.rows.filter(function (row) {
      return !sheet40Profiles.some(function (section) { return row.type === section.type; });
    });
    if (abilities.length) {
      html += sheet40Section('Способности и снаряжение', abilities.map(function (row) {
        var title = (row.type === 'Transport' ? 'Транспорт · ' : '') + (row.name || row.type);
        var text = Object.keys(row.fields).filter(function (key) { return row.fields[key]; }).map(function (key) {
          return (key.indexOf('Description') === 0 ? '' : key + ' · ') + row.fields[key];
        }).join('\n');
        var body = '<p class="sheet40-text">' + esc(plainSheet40(text) || 'В каталоге нет описания.') + '</p>';
        return expanded ? '<div class="sheet40-entry"><b>' + esc(title) + '</b>' + body + '</div>' :
          '<details class="sheet40-entry"><summary>' + esc(title) + '</summary>' + body + '</details>';
      }).join(''));
    }
    if (sheet.keywords.length) {
      html += sheet40Section('Ключевые слова', '<div class="sheet40-keywords">' + esc(sheet.keywords.join(' · ')) + '</div>');
    }
    return html;
  }

  function renderCheat40(host) {
    var p = armySheet(host);
    if (!p) return;
    var forces = (p.forces || []).map(function (force) {
      var units = (force.units || []).filter(function (unit) {
        return unit.sheet40 && (unit.sheet40.rows.length || unit.sheet40.rules.length);
      });
      if (!units.length) return '';
      return '<section class="cheat40-force"><h2>' + esc(force.name) + (force.faction ? ' · ' + esc(force.faction) : '') + '</h2>' +
        units.map(function (unit) {
          var sheet = unit.sheet40;
          var rules = sheet.rules.length ? sheet40Section('Правила', sheet.rules.map(function (rule) {
            return '<div class="sheet40-entry"><b>' + esc(rule.name) + '</b><p class="sheet40-text">' +
              esc(plainSheet40(rule.desc) || 'В каталоге нет описания.') + '</p></div>';
          }).join('')) : '';
          var content = renderSheet40(sheet, true) + rules;
          return '<details class="cheat40-unit"><summary><b>' + esc(unit.name) + '</b> · ' + esc(unit.pts) + ' оч.</summary>' + content + '</details>';
        }).join('') + '</section>';
    }).join('');

    host.innerHTML = '<div class="scroll-page"><div class="page-inner cheat40">' +
      '<label for="cheat40Search">Поиск по шпаргалке</label>' +
      '<input id="cheat40Search" type="search" placeholder="Юнит, оружие, способность, правило…">' +
      forces + '<p id="cheat40Empty" role="status" hidden></p></div></div>';
    var groups = Array.prototype.map.call(host.querySelectorAll('.cheat40-force'), function (force) {
      return {
        node: force,
        title: force.querySelector('h2').textContent.toLowerCase(),
        units: Array.prototype.map.call(force.querySelectorAll('.cheat40-unit'), function (unit) {
          return { node: unit, text: unit.textContent.toLowerCase(), open: false };
        })
      };
    });
    var search = $('#cheat40Search', host);
    var empty = $('#cheat40Empty', host);
    var searching = false;
    search.oninput = function () {
      var query = search.value.toLowerCase().trim();
      var words = query.split(/\s+/);
      var found = false;
      groups.forEach(function (force) {
        var shown = false;
        force.units.forEach(function (unit) {
          var match = !query || words.every(function (word) {
            return unit.text.indexOf(word) !== -1 || force.title.indexOf(word) !== -1;
          });
          if (query && !searching) unit.open = unit.node.open;
          if (query || searching) unit.node.open = query ? match : unit.open;
          unit.node.hidden = !match;
          shown = shown || match;
        });
        force.node.hidden = !shown;
        found = found || shown;
      });
      searching = !!query;
      empty.hidden = found;
      empty.textContent = query ? 'Ничего не найдено.' : 'В ростере пока нет даташитов и правил.';
    };
    search.oninput();
  }

  // ================================================================ 6. ЛИСТ И ПЕЧАТЬ (PRETTY VIEW)
  function armySheet(host) {
    if (!ed.printData) {
      try { ed.printData = api('printView'); } catch (err) {
        host.innerHTML = '<div class="scroll-page"><div style="color:var(--bad)">' + esc(err.message) + '</div></div>';
      }
    }
    return ed.printData;
  }

  function renderPrintView(host) {
    var p = armySheet(host);
    if (!p) return;
    var o = ed.printOpts;

    var forcesHtml = (p.forces || []).map(function (f) {
      return '<div class="ps-force"><h2><span>' + esc(f.name) + (f.faction ? ' · ' + esc(f.faction) : '') + '</span><span>' + esc(f.pts) + ' оч.</span></h2>' +
        (f.units || []).map(function (u) {
          var loadHtml = '';
          if (o.loadout && u.loadout && u.loadout.length) {
            loadHtml = '<ul class="ps-loadout">' + u.loadout.map(function (it) {
              return '<li style="margin-left:' + ((it.depth || 0) * 14) + 'px">' + esc(it.name) + (it.pts ? ' <b>[' + esc(it.pts) + ']</b>' : '') + '</li>';
            }).join('') + '</ul>';
          }
          var profHtml = '';
          if (o.stats && !o.compact) {
            if (u.sheet40) profHtml = renderSheet40(u.sheet40, true);
            else if (u.profiles && u.profiles.length) {
              profHtml = '<div style="margin-top:8px">' + u.profiles.map(function (sec) {
                return renderProfileSection(sec);
              }).join('') + '</div>';
            }
          }
          var rline = (u.rules && u.rules.length) ? '<div style="font-size:11.5px;color:var(--muted);margin-top:6px"><b>Правила:</b> ' + esc(u.rules.join(', ')) + '</div>' : '';
          return '<div class="ps-unit">' +
            '<div class="ps-unit-hd"><div><span class="ps-unit-name">' + esc(u.name) + '</span>' +
              (u.slot ? ' <span style="font-size:12px;color:var(--muted)">· ' + esc(u.slot) + '</span>' : '') +
              (u.baseSize ? ' <span style="font-size:11.5px;color:var(--muted)">· ' + esc(u.baseSize.replace(/\n/g, ', ')) + '</span>' : '') +
            '</div><span class="ps-unit-pts">' + esc(u.pts) + ' оч.</span></div>' +
            loadHtml + profHtml + rline +
          '</div>';
        }).join('') + '</div>';
    }).join('');

    var rulesHtml = (o.rules && p.rules && p.rules.length) ? (
      '<div class="ps-rules-dict"><h2 style="margin:0;font-family:var(--font-display);font-size:16px;color:var(--gold-2)">СЛОВАРЬ ПРАВИЛ АРМИИ (' + p.rules.length + ')</h2>' +
        '<div class="ps-rules-grid">' + p.rules.map(function (rl) {
          return '<div class="ps-rule-item"><b>' + esc(rl.name) + '</b><p>' + esc(rl.text) + '</p></div>';
        }).join('') + '</div></div>'
    ) : '';

    host.innerHTML = '<div class="scroll-page"><div class="page-inner">' +
      '<div class="print-toolbar">' +
        '<div class="print-opts">' +
          '<label><input type="checkbox" id="poLoad"' + (o.loadout ? ' checked' : '') + '> Состав и снаряжение</label>' +
          '<label><input type="checkbox" id="poStats"' + (o.stats ? ' checked' : '') + '> Характеристики и оружие</label>' +
          '<label><input type="checkbox" id="poRules"' + (o.rules ? ' checked' : '') + '> Словарь правил</label>' +
          '<label><input type="checkbox" id="poComp"' + (o.compact ? ' checked' : '') + '> Компактный вид</label>' +
        '</div>' +
        '<div style="display:flex;gap:8px">' +
          '<button class="btn btn-sm" id="btnPrintCopy"><span class="ico">' + svgIco('copy') + '</span>Копировать текст</button>' +
          '<button class="btn btn-gold btn-sm" id="btnPrintNow"><span class="ico">' + svgIco('print') + '</span>Распечатать / PDF</button>' +
        '</div>' +
      '</div>' +
      '<div class="print-sheet">' +
        '<div class="ps-head"><div><h1>' + esc(p.name) + '</h1><div style="color:var(--text-dim);margin-top:3px">' + esc(p.faction) + ' · BSData r' + p.revision + '</div></div>' +
          '<div style="text-align:right"><div style="font-family:var(--font-narrow);font-size:24px;font-weight:700;color:var(--gold-2)">' + esc(p.pts) + ' / ' + esc(p.limit) + ' оч.</div>' +
          '<div style="font-size:12px;color:' + (p.errors > 0 ? 'var(--bad)' : 'var(--ok)') + '">' + (p.errors > 0 ? ('⚠ Ошибок: ' + p.errors) : '✓ Ростер верен') + '</div></div></div>' +
        forcesHtml + rulesHtml +
      '</div></div></div>';

    $('#poLoad', host).onchange = function (e) { o.loadout = e.target.checked; renderPrintView(host); };
    $('#poStats', host).onchange = function (e) { o.stats = e.target.checked; renderPrintView(host); };
    $('#poRules', host).onchange = function (e) { o.rules = e.target.checked; renderPrintView(host); };
    $('#poComp', host).onchange = function (e) { o.compact = e.target.checked; renderPrintView(host); };
    $('#btnPrintNow', host).onclick = function () { window.print(); };
    $('#btnPrintCopy', host).onclick = function () { handleEditorMenuAction('copyFull'); };
  }

  // ================================================================ 7. ЭКРАН «НАСТРОЙКИ»
  function renderSettingsPage() {
    var s;
    try { s = api('settingsGet'); } catch (e) {
      deskApp.innerHTML = '<div class="scroll-page"><div style="color:var(--muted)">Настройки недоступны до загрузки движка.</div></div>';
      return;
    }
    state.dark = !!s.dark;
    state.newYear = !!s.newYear;
    state.newYearInSeason = !!s.newYearInSeason;
    document.body.classList.toggle('light', !state.dark);
    document.body.classList.toggle('newyear', state.newYear);
    if (refs.btnNewYear) {
      refs.btnNewYear.hidden = !state.newYearInSeason;
      refs.btnNewYear.classList.toggle('active', state.newYear);
    }
    syncTopButton(window.lrSync ? window.lrSync.getState() : null);
    if (window.LR_SKULL && window.LR_SKULL.syncTheme) window.LR_SKULL.syncTheme();
    function swRow(key, lbl, sub, on) {
      return '<div class="set-row"><div><div class="set-lbl">' + esc(lbl) + '</div>' + (sub ? '<div class="set-sub">' + esc(sub) + '</div>' : '') + '</div>' +
        '<button class="switch' + (on ? ' on' : '') + '" data-set-key="' + key + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '"></button></div>';
    }
    function actRow(act, lbl, sub, btnTxt, danger) {
      return '<div class="set-row"><div><div class="set-lbl">' + esc(lbl) + '</div>' + (sub ? '<div class="set-sub">' + esc(sub) + '</div>' : '') + '</div>' +
        '<button class="btn btn-sm ' + (danger ? 'btn-danger' : 'btn-ghost') + '" data-set-act="' + act + '">' + esc(btnTxt) + '</button></div>';
    }

    deskApp.innerHTML = '<div class="scroll-page"><div class="page-inner">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px">' +
        '<div><h1 style="margin:0;font-family:var(--font-display);font-size:22px;color:var(--gold-3)">НАСТРОЙКИ</h1>' +
        '<div style="font-size:12.5px;color:var(--text-dim)">Liber Rosterum ' + esc(s.version) + ' · ПК-версия (UI 4.84)</div></div>' +
        '<button class="btn btn-ghost btn-sm" id="setBack">← Назад</button>' +
      '</div>' +
      '<div class="set-grid">' +
        '<div class="set-card"><h2>Оформление и система</h2>' +
          actRow('systems', 'Игровая система: ' + s.sysTitle, 'Ересь Хоруса и Warhammer 40,000 хранятся раздельно', 'Сменить') +
          swRow('dark', 'Тёмная тема «Когитатор»', s.dark ? 'Включена тёмная тема' : 'Включена светлая тема «Пергамент»', s.dark) +
          (s.newYearInSeason ? swRow('newYear', 'Новогоднее оформление', 'Праздничная тема в сезон', s.newYear) : '') +
        '</div>' +
        '<div class="set-card"><h2>Звук и голос</h2>' +
          swRow('soundMuted', 'Звук приложения', 'Общий выключатель звуков и голосов', !s.soundMuted) +
          swRow('soundOn', 'Звуки интерфейса', 'Щелчки, печати, колокола', s.soundOn) +
          swRow('voiceOn', 'Голос глашатая', 'Провозглашение легиона и девиза', s.voiceOn) +
          swRow('voiceRu', 'Глашатай говорит по-русски', 'Выключите для английской озвучки', s.voiceRu) +
          swRow('voiceSkull', 'Голос сервочерепа', 'Озвучка подсказок', s.voiceSkull) +
          actRow('testVoice', 'Проверить голос', s.voiceStatus || 'Проиграть пример', 'Проверить') +
        '</div>' +
        '<div class="set-card"><h2>Профиль и статистика</h2>' +
          actRow('editName', 'Имя командира: ' + s.name, 'Как к вам обращается приложение', 'Изменить') +
          swRow('shareName', 'Отправлять имя автору', s.shareNameStatus, s.shareName) +
          swRow('stats', 'Статистика для автора', s.statsStatus, s.statsOn) +
          actRow('privacy', 'Политика конфиденциальности', 'Какие сведения отправляются автору', 'Открыть') +
        '</div>' +
        '<div class="set-card"><h2>Поддержка и данные</h2>' +
          actRow('supporters', 'Зал благодетелей', s.supporter ? 'Вы в списке благодетелей ✦' : ('Ваш код поддержки: ' + s.supportCode), 'Открыть') +
          actRow('donate', 'Поддержать проект на Boosty', 'Приложение бесплатно и останется бесплатным', 'Поддержать') +
          actRow('resetTutorial', 'Сбросить подсказки обучения', 'Показать обучение заново', 'Сбросить') +
          (s.transCache > 0 ? actRow('clearTransCache', 'Кеш переводов (' + s.transCache + ')', 'Удалить сохранённые переводы правил', 'Очистить', true) : '') +
        '</div>' +
        '<div class="set-card" style="grid-column:1/-1"><h2>Облачная синхронизация</h2>' +
          '<div class="set-row"><div><div class="set-lbl">Телефон ↔ ПК ↔ iPhone</div>' +
          '<div class="set-sub">Личный Google Диск игрока (скрытая папка приложения) — ростеры, коллекция, фото, битвы и профиль</div></div>' +
          '<span class="sync-pill' + (s.syncEnabled ? ((s.syncNeedReauth || (s.syncStatus && s.syncStatus.indexOf('ошибка') >= 0)) ? ' err' : ' ok') : '') + '">' + esc(s.syncStatus || 'Выключено') + '</span></div>' +
          (s.syncMode === 'gdrive' && s.syncEnabled
            ? ('<div class="set-row"><div><div class="set-lbl">' + (s.syncNeedReauth ? 'Сессия Google истекла' : 'Google Диск подключён') + '</div>' +
               '<div class="set-sub">Синхронизация идёт напрямую через ваш аккаунт Google</div></div>' +
               '<button class="btn btn-sm ' + (s.syncNeedReauth ? 'btn-gold' : 'btn-ghost') + '" data-set-act="syncGoogle">' + (s.syncNeedReauth ? 'Обновить вход Google' : 'Переподключить') + '</button></div>')
            : ('<div class="set-row"><div><div class="set-lbl">Войти через Google Диск</div>' +
               '<div class="set-sub">Бесплатно, без сервера и ключей — ваши данные хранятся только на вашем Google Диске</div></div>' +
               '<button class="btn btn-sm btn-gold" data-set-act="syncGoogle">Войти через Google</button></div>')) +
          (s.syncEnabled ? actRow('syncNow', 'Синхронизировать сейчас', 'Принудительно сверить все данные с облаком', 'Синхронизировать') : '') +
          (s.syncEnabled ? actRow('syncDisable', 'Отключить синхронизацию', 'Локальные данные в браузере останутся', 'Отключить', true) : '') +
          actRow('syncConfig', 'Свой сервер (Apps Script)', 'Запасной режим по секретному ключу SYNC_KEY', s.syncMode === 'relay' ? 'Изменить ключ' : 'Настроить') +
        '</div>' +
      '</div></div></div>';

    $('#setBack', deskApp).onclick = goRosters;
    deskApp.onclick = function (e) {
      var sw = e.target.closest('[data-set-key]');
      if (sw) {
        try { api('settingsSet', { key: sw.getAttribute('data-set-key') }); renderSettingsPage(); } catch (err) { toast(err.message); }
        return;
      }
      var ac = e.target.closest('[data-set-act]');
      if (ac) {
        var a = ac.getAttribute('data-set-act');
        if (a === 'systems') goSystems();
        else if (a === 'editName') openNameModal();
        else if (a === 'privacy') callJava('privacy');
        else if (a === 'supporters') openSupporters();
        else if (a === 'donate') openDonate();
        else if (a === 'syncGoogle') { if (window.lrSync && window.lrSync.googleSignIn) window.lrSync.googleSignIn(); }
        else if (a === 'syncConfig') openSyncModal();
        else if (a === 'syncNow') { if (window.lrSync) window.lrSync.syncNow(true); }
        else if (a === 'syncDisable') { if (window.lrSync) { window.lrSync.disable(); renderSettingsPage(); syncTopButton(window.lrSync.getState()); } }
        else { try { api('settingsSet', { key: a }); renderSettingsPage(); } catch (err) { toast(err.message); } }
      }
    };
  }

  // ================================================================ МОДАЛЬНЫЕ ОКНА
  function closeModal() { modalRoot.innerHTML = ''; modalType = null; }
  function openModal(html, type, wide) {
    modalRoot.innerHTML = '<div class="modal-backdrop"><div class="modal' + (wide ? ' modal-wide' : '') + '" role="dialog" aria-modal="true">' + html + '</div></div>';
    modalType = type || 'info';
    var bd = modalRoot.firstElementChild;
    bd.addEventListener('mousedown', function (e) {
      if (e.target === bd) { var was = modalType; closeModal(); if (was === 'name') maybeStatsPrompt(); }
    });
    var f = modalRoot.querySelector('[data-autofocus]');
    if (f) setTimeout(function () { try { f.focus(); if (f.select) f.select(); } catch (e) { } }, 30);
    Array.prototype.forEach.call(modalRoot.querySelectorAll('[data-modal-close]'), function (b) {
      b.addEventListener('click', function () { var was = modalType; closeModal(); if (was === 'name') maybeStatsPrompt(); });
    });
  }

  function confirmModal(title, text, okLabel, onOk) {
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<h3>' + esc(title) + '</h3>' +
      (text ? '<p style="color:var(--text-dim);margin:0">' + esc(text) + '</p>' : '') +
      '<div class="modal-actions"><button class="btn btn-ghost" data-modal-close>Отмена</button><button class="btn btn-danger" id="cfOk">' + esc(okLabel) + '</button></div>', 'confirm');
    $('#cfOk', modalRoot).onclick = function () { closeModal(); onOk(); };
  }

  function openInfoModal(title, text) {
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Описание опции</div><h3>' + esc(title) + '</h3>' +
      '<div style="white-space:pre-wrap;color:var(--text-dim);line-height:1.55">' + esc(text) + '</div>' +
      '<div class="modal-actions"><button class="btn btn-gold btn-sm" data-modal-close>Понятно</button></div>', 'info');
  }

  function openRenameModal() {
    var r = ed.roster;
    if (!r) return;
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Параметры ростера</div><h3>Название и лимит очков</h3>' +
      '<div style="display:flex;flex-direction:column;gap:12px">' +
        '<div class="form-grp"><label class="form-lbl">Название</label><input class="field" id="rnName" data-autofocus value="' + esc(r.name) + '"></div>' +
        '<div class="form-grp"><label class="form-lbl">Лимит очков</label><input class="field" id="rnLimit" type="number" min="100" step="50" value="' + esc(r.limitText) + '"></div>' +
      '</div>' +
      '<div class="modal-actions"><button class="btn btn-ghost" data-modal-close>Отмена</button><button class="btn btn-gold" id="rnSave">Сохранить</button></div>', 'rename');
    function save() {
      try {
        ed.roster = api('rename', { name: $('#rnName', modalRoot).value, limit: parseFloat($('#rnLimit', modalRoot).value) || r.limit });
        ed.printData = null;
        closeModal();
        updateEditorHeaderOnly();
      } catch (err) { toast(err.message); }
    }
    $('#rnSave', modalRoot).onclick = save;
    $('#rnName', modalRoot).onkeydown = function (e) { if (e.key === 'Enter') save(); };
    $('#rnLimit', modalRoot).onkeydown = function (e) { if (e.key === 'Enter') save(); };
  }

  function openIssuesModal() {
    var r = ed.roster;
    if (!r) return;
    var probs = r.problems || [];
    var bodyHtml = !probs.length
      ? '<div class="modal-with-skull"><img src="art/servoskull.png" alt=""><p style="margin:0;color:var(--ok)"><b>Печать чиста!</b> Ограничения выбора, слоты детачментов и лимит очков в порядке.</p></div>'
      : '<div class="modal-list">' + probs.map(function (p, idx) {
          return '<div class="err-box" style="margin-bottom:0;' + (p.error ? '' : 'background:var(--warn-soft);border-color:rgba(229,178,84,.4)') + '">' +
            '<div class="err-box-title" style="' + (p.error ? '' : 'color:var(--warn)') + '">' + (p.error ? '⚠ ' : 'ℹ ') + esc(p.title) + ' <small style="font-weight:400;opacity:.75">(' + esc(p.group) + ')</small></div>' +
            (p.detail ? '<div class="err-box-desc">' + esc(p.detail) + '</div>' : '') +
            (p.fix ? '<div class="err-box-desc" style="color:var(--text)">→ ' + esc(p.fix) + '</div>' : '') +
            (p.unit != null ? '<button class="btn btn-xs btn-ghost" style="margin-top:6px" data-prob-unit="' + p.unit + '">Открыть юнит →</button>' :
             p.force != null && !p.forceContainer ? '<button class="btn btn-xs btn-ghost" style="margin-top:6px" data-prob-force="' + p.force + '">Перейти к детачменту →</button>' : '') +
          '</div>';
        }).join('') + '</div>';
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Проверка ростера</div><h3>' + (probs.length ? ('Найдено замечаний: ' + probs.length) : 'Ростер верен') + '</h3>' +
      bodyHtml +
      '<div class="modal-actions"><button class="btn btn-gold btn-sm" data-modal-close>Закрыть</button></div>', 'issues', true);
    modalRoot.onclick = function (e) {
      var pu = e.target.closest('[data-prob-unit]');
      if (pu) {
        closeModal();
        if (ed.tab !== 'edit') { ed.tab = 'edit'; renderEditorFull(); }
        selectUnit(Number(pu.getAttribute('data-prob-unit')));
        return;
      }
      var pf = e.target.closest('[data-prob-force]');
      if (pf) {
        closeModal();
        ed.activeForceId = Number(pf.getAttribute('data-prob-force'));
        ed.slotFilter = null; ed.slotFilterName = '';
        if (ed.tab !== 'edit') { ed.tab = 'edit'; renderEditorFull(); }
        else { renderCatalogForceSelect(); renderCatalogColumn(); renderTreeColumn(); }
      }
    };
  }

  function submitDetachment(cmd, args) {
    try {
      var res = api(cmd, args);
      ed.roster = res.roster;
      if (res.forceId != null) ed.activeForceId = res.forceId;
      ed.slotFilter = null; ed.slotFilterName = ''; ed.printData = null;
      closeModal();
      updateEditorHeaderOnly();
      var addedForce = (ed.roster && ed.roster.forces || []).filter(function (f) { return f.id === ed.activeForceId; })[0];
      var openCat = !!(res.openPicker || (cmd === 'addRootForce' && addedForce && !addedForce.container));
      if (openCat) ed.stageMode = 'catalog';
      if (openCat && ed.tab !== 'edit') {
        ed.tab = 'edit';
        renderEditorFull();
      } else if (ed.tab === 'edit') {
        renderTreeColumn();
        renderStage();
      } else {
        renderEditorBody();
      }
      if (res.toast) toast(res.toast);
    } catch (err) { toast(err.message); }
  }

  function openRootForceModal() {
    var roots;
    try { roots = api('rootForces'); } catch (err) { toast(err.message); return; }
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Союзники, рыцари, Лорд войны и т. п.</div><h3>Прочие силы</h3>' +
      '<div class="modal-list">' + roots.map(function (it, index) {
        return '<button class="modal-row" data-root-force="' + index + '">' +
          '<div><div style="font-weight:700">' + esc(it.name) + '</div>' +
          (it.sub ? '<div style="font-size:11.5px;color:var(--gold)">' + esc(it.sub) + '</div>' : '') +
          '</div><span class="ico" style="color:var(--muted)">' + svgIco('chevron') + '</span></button>';
      }).join('') + '</div>', 'rootforce', true);
    Array.prototype.forEach.call(modalRoot.querySelectorAll('[data-root-force]'), function (b) {
      b.onclick = function () {
        var root = roots[Number(b.getAttribute('data-root-force'))];
        if (root.kind === 'allied' || root.kind === 'low') openDetFactionPicker(null, ed.roster.cat, root);
        else if (root.kind === 'knight') submitDetachment('addAlliedKnight');
        else submitDetachment('addRootForce', { i: root.i });
      };
    });
  }

  function openDetModal(parentForceId, catId, asAlly) {
    var data;
    try { data = api('detSheet', { force: parentForceId, cat: catId, asAlly: !!asAlly }); }
    catch (err) { toast(err.message); return; }
    var roots = [];
    if (!ed.roster.is40k) { try { roots = api('rootForces'); } catch (e) { } }
    var hasKnight = roots.some(function (x) { return x.kind === 'knight'; });
    var lowRoot = roots.filter(function (x) { return x.kind === 'low'; })[0] || null;

    var itemsHtml = data.empty
      ? '<div style="padding:18px;text-align:center;color:var(--muted)">' + esc(data.empty) + '</div>'
      : '<div class="modal-list">' + (data.items || []).map(function (it) {
          return '<button class="modal-row' + (it.locked ? ' locked' : '') + '" data-det-i="' + it.i + '">' +
            '<div style="min-width:0"><div style="font-weight:700;color:var(--text)">' + esc(it.name) + '</div>' +
            (it.type ? '<div style="font-size:11.5px;color:var(--gold)">' + esc(it.type) + '</div>' : '') +
            (it.slots ? '<div style="font-size:11.5px;color:var(--text-dim);margin-top:2px">' + esc(it.slots) + '</div>' : '') +
            (it.lockHint ? '<div style="font-size:11.5px;color:var(--warn);margin-top:2px">' + esc(it.lockHint) + '</div>' : '') +
            '</div><span class="btn btn-xs btn-ghost">+ Добавить</span></button>';
        }).join('') + '</div>';

    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Структура армии</div><h3>Добавить детачмент</h3>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:9px;background:var(--bg1);border:1px solid var(--line);border-left:4px solid ' + esc(data.accent) + ';margin-bottom:12px">' +
        '<div><div style="font-size:11px;color:var(--gold);text-transform:uppercase;font-weight:700">' + esc(data.role) + '</div>' +
        '<div style="font-size:15px;font-weight:700">' + esc(data.short) + '</div></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">' +
          (lowRoot ? '<button class="btn btn-xs" id="btnAddLow">+ Лорд войны</button>' : '') +
          (hasKnight ? '<button class="btn btn-xs" id="btnAddKnight">+ Союзный рыцарь</button>' : '') +
          (data.canChangeFaction ? '<button class="btn btn-xs btn-gold" id="btnChangeDetFac">Сменить фракцию / Союзник</button>' : '') +
        '</div>' +
      '</div>' +
      itemsHtml +
      '<div class="modal-actions"><button class="btn btn-ghost btn-sm" data-modal-close>Закрыть</button></div>', 'det', true);

    var cf = $('#btnChangeDetFac', modalRoot);
    if (cf) cf.onclick = function () { openDetFactionPicker(parentForceId, data.cat); };
    var lw = $('#btnAddLow', modalRoot);
    if (lw && lowRoot) lw.onclick = function () { openDetFactionPicker(null, ed.roster.cat, lowRoot); };
    var kn = $('#btnAddKnight', modalRoot);
    if (kn) kn.onclick = function () { submitDetachment('addAlliedKnight'); };
    Array.prototype.forEach.call(modalRoot.querySelectorAll('[data-det-i]'), function (btn) {
      btn.onclick = function () {
        submitDetachment('detAdd', { force: parentForceId, cat: data.cat, asAlly: data.asAlly, i: Number(btn.getAttribute('data-det-i')) });
      };
    });
  }

  function openDetFactionPicker(parentForceId, currentCat, root) {
    var lordOfWar = root && root.kind === 'low';
    var allyOnly = root && root.kind === 'allied';
    var list = [];
    try { list = api('detFactions', { lordOfWar: !!lordOfWar }); } catch (err) { toast(err.message); return; }
    if (allyOnly) list = list.filter(function (f) { return f.asAlly; });
    var lastSec = '';
    var rows = list.map(function (f) {
      var sh = f.section !== lastSec ? '<div class="grp-subhead" style="margin-top:8px">' + esc(f.section) + '</div>' : '';
      lastSec = f.section;
      return sh + '<button class="modal-row" data-df-id="' + esc(f.id) + '" data-df-ally="' + (f.asAlly ? '1' : '0') + '">' +
        '<div style="display:flex;align-items:center;gap:10px">' +
          '<span class="fac-hex fac-hex-sm" style="--fac-accent:' + esc(f.accent) + '"><span>' + esc(f.numeral || initial(f.short)) + '</span></span>' +
          '<div><div style="font-weight:700">' + esc(f.short) + '</div>' + (f.note ? '<div style="font-size:11.5px;color:var(--gold)">' + esc(f.note) + '</div>' : '') + '</div>' +
        '</div><span class="ico" style="color:var(--muted)">' + svgIco('chevron') + '</span></button>';
    }).join('');
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<h3>' + (lordOfWar ? 'Фракция Лорда войны' : allyOnly ? 'Фракция союзника' : 'Выберите основную армию или союзника') + '</h3>' +
      '<div class="modal-list">' + rows + '</div>' +
      '<div class="modal-actions"><button class="btn btn-ghost btn-sm" id="dfBack">← Назад</button></div>', 'detfac', true);
    $('#dfBack', modalRoot).onclick = function () {
      if (root) openRootForceModal();
      else openDetModal(parentForceId, currentCat, false);
    };
    Array.prototype.forEach.call(modalRoot.querySelectorAll('[data-df-id]'), function (b) {
      b.onclick = function () {
        var cat = b.getAttribute('data-df-id');
        var asAlly = b.getAttribute('data-df-ally') === '1';
        if (lordOfWar) submitDetachment('addRootForce', { i: root.i, cat: cat });
        else openDetModal(asAlly ? null : parentForceId, cat, asAlly);
      };
    });
  }

  function openImportModal() {
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Импорт в архив</div><h3>Импорт ростера или коллекции</h3>' +
      '<p style="margin:0 0 12px;color:var(--text-dim)">Поддерживаются файлы <b>.rosz</b> и <b>.ros</b> (из New Recruit и BattleScribe), коллекции <b>.lrcol</b>, а также текстовый экспорт Liber Rosterum.</p>' +
      '<button class="btn btn-gold" id="impFileBtn" style="width:100%;margin-bottom:16px"><span class="ico">' + svgIco('import') + '</span>Выбрать файл (.rosz, .ros, .lrcol)</button>' +
      '<div class="form-grp"><label class="form-lbl">Или вставьте текст ростера / XML</label>' +
        '<textarea class="field" id="impArea" rows="6" placeholder="Вставьте текстовый список Liber Rosterum или XML из .ros…"></textarea></div>' +
      '<div class="modal-err" id="impErr"></div>' +
      '<div class="modal-actions"><button class="btn btn-ghost" data-modal-close>Отмена</button><button class="btn" id="impTextBtn">Импортировать текст</button></div>', 'import');

    $('#impFileBtn', modalRoot).onclick = function () {
      try { api('importFile'); } catch (err) { $('#impErr', modalRoot).textContent = err.message; }
    };
    $('#impTextBtn', modalRoot).onclick = function () {
      var txt = $('#impArea', modalRoot).value || '';
      try {
        var res = api('importText', { text: txt });
        handleImportedResult(res);
      } catch (err) { $('#impErr', modalRoot).textContent = err.message; }
    };
  }

  function handleImportedResult(res) {
    closeModal();
    if (!res) return;
    if (res.kind === 'collection') { toast('Коллекция открыта'); return; }
    toast('Импортирован ростер: ' + (res.name || '') + ' (' + (res.units || 0) + ' юн.)');
    if (res.roster) openRosterInEditor(res.id, res.roster);
    else goRosters();
  }
  window.lrDeskImported = function (json) {
    try {
      var parsed = JSON.parse(json);
      if (parsed.err) { toast(parsed.err); return; }
      handleImportedResult(parsed.ok);
    } catch (e) { toast('Ошибка импорта файла'); }
  };

  // ---- окна приветствия, имени, статистики, благодетелей и доната
  function syncTopButton(st) {
    if (!refs.btnSync) return;
    if (!st || !st.enabled) {
      refs.btnSync.hidden = true;
      refs.btnSync.classList.remove('syncing', 'synced', 'sync-err');
      return;
    }
    refs.btnSync.hidden = false;
    refs.btnSync.classList.toggle('syncing', !!st.busy);
    refs.btnSync.classList.toggle('sync-err', !st.busy && (!!st.lastErr || !!st.needReauth));
    refs.btnSync.classList.toggle('synced', !st.busy && !st.lastErr && !st.needReauth && st.lastOk > 0);
    refs.btnSync.title = 'Облачная синхронизация · ' + (st.status || '');
  }

  function openSyncModal() {
    var curUrl = (window.lrSync && window.lrSync.getState().url) || '';
    var defUrl = (window.lrSync && window.lrSync.DEFAULT_URL) || '';
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Google Apps Script + Диск</div><h3>Ключ синхронизации</h3>' +
      '<div class="modal-text">Введите секретный ключ <code>SYNC_KEY</code>, заданный в свойствах вашего скрипта. Тот же ключ нужно ввести в настройках Android-приложения.</div>' +
      '<div class="modal-field"><label for="syncKeyIn">Секретный ключ (SYNC_KEY)</label><input id="syncKeyIn" type="password" autocomplete="off" placeholder="Введите ваш ключ…"></div>' +
      '<div class="modal-field"><label for="syncUrlIn">Адрес скрипта (необязательно)</label><input id="syncUrlIn" type="url" autocomplete="off" placeholder="' + esc(defUrl) + '" value="' + esc(curUrl) + '"></div>' +
      '<div class="modal-actions">' +
        '<button class="btn btn-ghost" data-modal-close>Отмена</button>' +
        '<button class="btn btn-gold" id="syncSaveOk">Сохранить и синхронизировать</button>' +
      '</div>', 'sync'
    );
    var ki = $('#syncKeyIn', modalRoot), ui = $('#syncUrlIn', modalRoot), ok = $('#syncSaveOk', modalRoot);
    setTimeout(function () { if (ki) ki.focus(); }, 60);
    function submit() {
      var k = ki.value.trim(), u = ui.value.trim();
      if (!k) { toast('Введите ключ синхронизации'); return; }
      closeModal();
      if (window.lrSync) window.lrSync.configure(k, u);
      if (currentScreen === 'settings') renderSettingsPage();
    }
    ok.onclick = submit;
    ki.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } };
  }

  function handleSyncEvent(st) {
    syncTopButton(st);
    if (currentScreen === 'settings') renderSettingsPage();
    if (st && st.changed) {
      if (currentScreen === 'rosters') renderRostersPage();
      else if (currentScreen === 'editor') {
        var curId = ed.roster && ed.roster.id;
        var stillExists = curId && Array.isArray(state.rosters) && state.rosters.some(function (r) { return r && r.id === curId; });
        if (curId && !stillExists) {
          goRosters();
          toast('Ростер был удалён на другом устройстве');
        } else {
          toast('Данные обновлены в облаке — переоткройте ростер, чтобы подтянуть свежую версию');
        }
      }
    }
  }

  function openNameModal() {
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Сервочереп-писарь</div><h3>Как к тебе обращаться?</h3>' +
      '<div class="modal-with-skull"><img src="art/servoskull.png" alt=""><p style="margin:0;color:var(--text-dim)">Приветствую! Прежде чем начнём — назови себя, и я буду обращаться к тебе по имени.</p></div>' +
      '<input class="field" style="width:100%" id="modalName" data-autofocus maxlength="24" autocomplete="off" placeholder="Твоё имя или позывной" value="' + esc(state.rawName || '') + '">' +
      '<div class="modal-err" id="modalNameErr"></div>' +
      '<p class="modal-note">Имя анонимно уходит автору для статистики. Отключается в настройках.</p>' +
      '<div class="modal-actions"><button class="btn btn-gold" id="modalNameOk">Так меня и зовут</button></div>', 'name');
    var input = $('#modalName', modalRoot), ok = $('#modalNameOk', modalRoot), err = $('#modalNameErr', modalRoot);
    function submit() {
      var v = (input.value || '').trim();
      if (!v) { err.textContent = 'Назови себя — хотя бы позывной'; input.focus(); return; }
      err.textContent = '';
      callJava('setName', v);
      setTimeout(function () {
        if (modalType === 'name' && !state.hasName) err.textContent = 'Имя не сохранено: возможно, оно зарезервировано.';
        else if (modalType === 'name') { closeModal(); if (currentScreen === 'settings') renderSettingsPage(); }
      }, 450);
    }
    ok.onclick = submit;
    input.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } };
  }

  function maybeStatsPrompt() {
    if (!hasInfo || !state.hasName || !state.statsUndecided || promptState.statsPrompted || modalType || currentScreen !== 'rosters') return;
    promptState.statsPrompted = true;
    setTimeout(function () {
      if (!modalType && state.statsUndecided && currentScreen === 'rosters') openStatsModal();
    }, 450);
  }
  function checkWelcome() {
    if (!hasInfo || currentScreen !== 'rosters') return;
    if (modalType === 'name' && state.hasName) closeModal();
    if (!state.hasName) {
      if (!promptState.namePrompted) { promptState.namePrompted = true; openNameModal(); }
      return;
    }
    maybeStatsPrompt();
  }

  function openStatsModal() {
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">По желанию · можно изменить в настройках</div><h3>Статистика для автора</h3>' +
      '<p style="color:var(--text-dim);margin:0">Можно отправлять автору сведения об использовании: названия и фракции ваших ростеров, итоги битв и список миниатюр — это помогает развивать Liber Rosterum.</p>' +
      '<div class="modal-actions">' +
        '<button class="btn btn-ghost btn-sm" id="statsPrivacy">Политика конфиденциальности</button>' +
        '<button class="btn" id="statsNo">Не отправлять</button>' +
        '<button class="btn btn-gold" id="statsYes">Разрешить</button>' +
      '</div>', 'stats');
    $('#statsYes', modalRoot).onclick = function () { closeModal(); callJava('statsYes'); };
    $('#statsNo', modalRoot).onclick = function () { closeModal(); callJava('statsNo'); };
    $('#statsPrivacy', modalRoot).onclick = function () { callJava('privacy'); };
  }

  function openSupporters() {
    var list = state.supporters || [];
    var dir = list.length
      ? '<div class="modal-list" style="margin-top:10px">' + list.map(function (s) {
          return '<div class="modal-row" style="cursor:default"><span style="font-weight:700">' + esc(s.name) + '</span><span style="color:var(--gold);font-size:12px">' + esc(s.title) + '</span></div>';
        }).join('') + '</div>'
      : '<div class="modal-code">Список благодетелей пока недоступен.</div>';
    var status = state.supporter
      ? '<div class="modal-code">✦ Вы — благодетель Liber Rosterum. Спасибо за поддержку!</div>'
      : '<p style="margin:0 0 6px;color:var(--text-dim)">Ваш код поддержки:</p><div class="modal-code">' + esc(state.supportCode || '—') + '</div>';
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Спасибо за поддержку Liber Rosterum</div><h3>Зал благодетелей</h3>' +
      status + dir +
      '<div class="modal-actions">' +
        (!state.supporter ? '<button class="btn btn-gold btn-sm" id="supClaim">Я уже поддержал</button>' : '') +
        '<button class="btn btn-sm" id="supDonate">Boosty</button>' +
        '<button class="btn btn-ghost btn-sm" data-modal-close>Закрыть</button>' +
      '</div>', 'supporters');
    var claim = $('#supClaim', modalRoot); if (claim) claim.onclick = function () { closeModal(); callJava('claimSupport'); };
    var don = $('#supDonate', modalRoot); if (don) don.onclick = openDonateDirect;
  }

  function openDonateDirect() {
    var url = state.donateUrl;
    closeModal();
    try { window.open(url, '_blank', 'noopener'); } catch (e) { }
    callJava('checkout');
  }

  function openDonate() {
    var status = !state.supporter
      ? '<p style="color:var(--text-dim)">Ваш код: <b style="color:var(--gold-2)">' + esc(state.supportCode || '—') + '</b>. При переходе он скопируется в буфер обмена — при другом имени на Boosty вставьте его в комментарий.</p>'
      : '<p style="color:var(--ok)">Вы уже в списке благодетелей — спасибо за поддержку!</p>';
    openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Приложение бесплатно и останется бесплатным</div><h3>Поддержать Liber Rosterum</h3>' +
      '<div class="modal-with-skull"><img src="art/servoskull.png" alt=""><p style="margin:0;color:var(--text-dim)">Этот когитатор собран одним человеком в свободное от Ереси время. Если Liber Rosterum помогает вам в битвах — поддержите автора на Boosty.</p></div>' +
      status +
      '<div class="modal-actions">' +
        '<button class="btn btn-ghost btn-sm" data-modal-close>Позже</button>' +
        (!state.supporter ? '<button class="btn btn-sm" id="donClaim">Я уже поддержал</button>' : '') +
        '<button class="btn btn-gold btn-sm" id="donGo">Перейти на Boosty</button>' +
      '</div>', 'donate');
    $('#donGo', modalRoot).onclick = openDonateDirect;
    var claim = $('#donClaim', modalRoot); if (claim) claim.onclick = function () { closeModal(); callJava('claimSupport'); };
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { }
    ta.remove();
  }

  // ================================================================ обновление состояния из Java
  function applyState() {
    document.body.classList.toggle('light', !state.dark);
    document.body.classList.toggle('sys40k', state.sys === 'wh40k');
    document.body.classList.toggle('newyear', !!state.newYear);
    Array.prototype.forEach.call(document.querySelectorAll('.sys-btn'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-sys') === state.sys);
    });
    if (refs.sysPillText) refs.sysPillText.textContent = state.sysTitle || '';
    if (refs.crumbSys) refs.crumbSys.textContent = state.sysTitle || '';
    if (refs.brandSub) refs.brandSub.textContent = state.sysSub || 'Когитатор архивов';
    if (refs.navSmartLabel) refs.navSmartLabel.textContent = state.sys === 'wh40k' ? 'Умный ростер 40k' : 'Умный ростер';
    if (refs.navBattleLabel) refs.navBattleLabel.textContent = state.sys === 'wh40k' ? 'Битва 40k' : 'Битва';
    if (refs.navRosterCount) { refs.navRosterCount.textContent = state.rosterCount || 0; refs.navRosterCount.hidden = !(state.rosterCount > 0); }
    if (refs.navMinisCount) { refs.navMinisCount.textContent = state.minisCount || 0; refs.navMinisCount.hidden = !(state.minisCount > 0); }
    if (refs.navBattleDot) refs.navBattleDot.hidden = !state.battle;
    if (refs.navNewsDot) refs.navNewsDot.hidden = !state.newsUnseen;
    if (refs.btnNewYear) {
      refs.btnNewYear.hidden = !state.newYearInSeason;
      refs.btnNewYear.classList.toggle('active', !!state.newYear);
    }
    if (refs.icoSound) setIco(refs.icoSound, state.soundMuted ? 'soundOff' : 'sound');
    if (refs.btnSound) refs.btnSound.title = state.soundMuted ? 'Включить звук' : 'Выключить звук';
    if (refs.icoTheme) setIco(refs.icoTheme, state.dark ? 'moon' : 'sun');
    if (refs.btnTheme) refs.btnTheme.title = state.dark ? 'Светлая тема «Пергамент»' : 'Тёмная тема «Когитатор»';
    var ini = initial(state.name || 'Командир');
    if (refs.userInitial) refs.userInitial.textContent = ini;
    if (refs.userNameTop) refs.userNameTop.textContent = state.name || 'Командир';
    if (refs.userCodeTop) {
      refs.userCodeTop.textContent = state.supportCode ? ('Код ' + state.supportCode) : '';
      refs.userCodeTop.hidden = !state.supportCode;
    }
    if (window.LR_SKULL && window.LR_SKULL.syncTheme) window.LR_SKULL.syncTheme();
    if (currentScreen === 'rosters') { renderRostersPage(); checkWelcome(); }
    else if (currentScreen === 'systems') renderSystemsPage();
  }

  window.lrDeskNav = function (key, title, sub, back) {
    key = key == null ? '' : String(key);
    ['lrin', 'lrta'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e && e.style.display === 'block') { try { e.blur(); } catch (err) { } e.style.display = 'none'; }
    });
    if (key === 'home' || key === 'rosters') { goRosters(); return; }
    if (key === 'newroster') { goNewRoster(); return; }
    if (key === 'systems') { goSystems(); return; }
    if (key === 'settings') { goSettings(); return; }
    if (key === 'editor') { return; } // откроется следом через lrDeskOpenRoster
    if (window.LR_SCREENS && window.LR_SCREENS[key]) { goScreen(key, title, back); return; }
    setScreen(key || 'canvas', title || 'Liber Rosterum', !!back);
  };

  window.lrDeskOpenRoster = function (rid) {
    try {
      var r = api('roster');
      openRosterInEditor(rid, r);
    } catch (err) {
      if (rid) openRosterInEditor(rid);
    }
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

  // ================================================================ события оболочки и горячие клавиши
  desk.addEventListener('click', function (e) {
    if (ed.dropOpen && !e.target.closest('.menu-wrap')) {
      ed.dropOpen = false;
      var dm = $('#edDropMenu', deskApp); if (dm) dm.hidden = true;
    }
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el || !desk.contains(el)) return;
    var action = el.getAttribute('data-act');
    if (action === 'rosters' || action === 'home') { goRosters(); return; }
    if (action === 'newroster') { goNewRoster(); return; }
    if (action === 'systems') { goSystems(); return; }
    if (action === 'settings') { goSettings(); return; }
    if (action === 'smart' || action === 'improve' || action === 'minis' || action === 'battle' || action === 'library' || action === 'news') {
      goScreen(action);
      return;
    }
    if (action === 'importModal') { openImportModal(); return; }
    if (action === 'back') {
      if (NATIVE_SCREENS[currentScreen]) goRosters();
      else callJava('back');
      return;
    }
    if (action === 'systemSwitch') { callJava('systemSwitch', el.getAttribute('data-sys')); return; }
    if (action === 'donate') { openDonate(); return; }
    if (action === 'supporters') { openSupporters(); return; }
    if (action === 'syncNow') { if (window.lrSync) window.lrSync.syncNow(true); return; }
    callJava(action, el.getAttribute('data-arg') || '');
  });

  window.addEventListener('keydown', function (e) {
    var ae = document.activeElement;
    var inInput = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT');
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      if (currentScreen === 'editor' && ed.tab === 'edit') {
        e.preventDefault();
        if (ed.stageMode !== 'catalog') { ed.stageMode = 'catalog'; renderStage(); }
        setTimeout(function () { var cs = $('#catSearch', deskApp); if (cs) { cs.focus(); cs.select(); } }, 20);
      }
      return;
    }
    if (e.key === '/' && !inInput && currentScreen === 'editor' && ed.tab === 'edit') {
      e.preventDefault();
      if (ed.stageMode !== 'catalog') { ed.stageMode = 'catalog'; renderStage(); }
      setTimeout(function () { var cs2 = $('#catSearch', deskApp); if (cs2) cs2.focus(); }, 20);
      return;
    }
    if (e.key === 'Escape') {
      if (ae && (ae.id === 'lrin' || ae.id === 'lrta')) return;
      if (ed.dropOpen) { ed.dropOpen = false; var dm = $('#edDropMenu', deskApp); if (dm) dm.hidden = true; return; }
      if (modalType) { var was = modalType; closeModal(); if (was === 'name') maybeStatsPrompt(); e.preventDefault(); return; }
      if (currentScreen === 'editor' && ed.tab === 'edit' && ed.stageMode === 'catalog') {
        e.preventDefault();
        ed.stageMode = ed.unit ? 'unit' : 'summary';
        renderStage();
        return;
      }
      if (!NATIVE_SCREENS[currentScreen]) { e.preventDefault(); callJava('back'); }
    }
  });

  window.LR_DESK = {
    api: api,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirmModal: confirmModal,
    openRosterInEditor: openRosterInEditor,
    goScreen: goScreen,
    goSettings: goSettings,
    onSync: handleSyncEvent,
    onLibLookup: handleLibLookupResult,
    onUnitPhoto: function (data) {
      if (data && ed.unit && ed.unit.entry === data.entry) {
        ed.unit.photo = data.photo || '';
        if (currentScreen === 'editor' && ed.stageMode === 'unit') renderStage();
      }
    },
    openBookLookupModal: openBookLookupModal,
    currentScreen: function () { return currentScreen; }
  };
})();
