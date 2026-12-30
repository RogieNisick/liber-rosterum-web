/* Liber Rosterum — 5 нативных ПК-экранов v4.81:
   1. Умный ростер (HH3 + 40k) + Улучши мой ростер
   2. Битва (HH3 + 40k, чеклист фаз, кубики, Дуэль/Гамбиты)
   3. Моя коллекция (карточки редкости с 3D-флипом, фото, обмен .lrcol)
   4. Библиотека правил (поиск по индексу + встроенная PDF-читалка pdf.js)
   5. Вести Ереси (журнальная сетка, фильтры, зачитывание главной вести)
   Работает строго при window.LR_IS_DESKTOP. */
(function () {
  'use strict';
  if (!window.LR_IS_DESKTOP) return;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function decodeEntities(s) {
    if (!s || String(s).indexOf('&') < 0) return s == null ? '' : String(s);
    var t = document.createElement('textarea');
    t.innerHTML = String(s);
    return t.value;
  }
  function plural(n, one, few, many) {
    n = Math.abs(Math.round(n));
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }
  function initial(s) { s = String(s || '').trim(); return s ? s.charAt(0).toUpperCase() : '★'; }
  function D() { return window.LR_DESK; }
  function api(cmd, arg) { return D().api(cmd, arg); }
  function toast(msg) { D().toast(msg); }
  function deskApp() { return document.getElementById('deskApp'); }
  function skullDiv() {
    return '<div class="skull-div"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7.5 7.5 0 0 0-7.5 7.5c0 2.5 1.2 4.3 3 5.4V20h9v-5.1c1.8-1.1 3-2.9 3-5.4A7.5 7.5 0 0 0 12 2Zm-3 9.2a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4Zm6 0a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM10.5 20v-2.6M13.5 20v-2.6"/></svg></div>';
  }

  // ================================================================ 1. УМНЫЙ РОСТЕР
  var smartSt = {
    meta: null,
    myCat: '', enemyCat: '', allegiance: '',
    myAllies: [], enemyAllies: [],
    styles: [], enemyTraits: [], mission: '',
    limit: 3000, mode: 2, maxSame: 0, include: [], includeNames: {},
    ownedOnly: false,
    busy: false, result: null, variantIdx: 0
  };
  var improveSt = { enemyCat: '', enemyAlly: '', mission: '', mode: 1, busy: false, result: null };

  function ensureSmartMeta() {
    try { smartSt.meta = api('smartMeta'); } catch (e) { smartSt.meta = null; return false; }
    var m = smartSt.meta;
    if (!m) return false;
    if (!smartSt.myCat) {
      if (m.quickCats && m.quickCats.length) smartSt.myCat = m.quickCats[0].id;
      else if (m.factions && m.factions.length) smartSt.myCat = m.factions[0].id;
      smartSt.limit = m.is40k ? 2000 : 3000;
    }
    return true;
  }

  function renderSmart() {
    var root = deskApp();
    if (!ensureSmartMeta() || !smartSt.meta.storeLoaded) {
      root.innerHTML = '<div class="scroll-page"><div class="empty-box"><img src="art/servoskull.png" alt=""><div><h3>Каталоги BSData не загружены</h3><p>Когитатор не может подобрать армию без загруженных каталогов. Проверьте интернет и обновите страницу.</p></div></div></div>';
      return;
    }
    var m = smartSt.meta, is40k = m.is40k;
    var facOpts = (m.factions || []).map(function (f) {
      return '<option value="' + esc(f.id) + '">' + esc(f.short) + (f.numeral ? ' (' + esc(f.numeral) + ')' : '') + '</option>';
    }).join('');

    var quickHtml = (m.quickCats || []).map(function (qc) {
      return '<button class="chip-btn' + (smartSt.myCat === qc.id ? ' active' : '') + '" data-sm-qcat="' + esc(qc.id) + '">' + esc(qc.short) + ' ×' + qc.count + '</button>';
    }).join('');

    var presets = is40k ? [500, 1000, 2000, 3000] : [1000, 1500, 2000, 3000, 4000];

    var leftHtml = '<div class="smart-card"><h3><span>⚙ Параметры когитатора</span></h3>' +
      '<div class="smart-sec"><div class="form-lbl">Ваша армия</div>' +
        (quickHtml ? '<div class="smart-chips" style="margin-bottom:8px">' + quickHtml + '</div>' : '') +
        '<select class="field field-sm" id="smMyCat" style="width:100%">' + facOpts + '</select></div>' +
      (!is40k ? (
        '<div class="smart-sec"><div class="form-lbl">Верность</div><div class="smart-chips">' +
          [['', 'Авто'], ['Traitor', 'Предатели'], ['Loyalist', 'Лоялисты']].map(function (a) {
            return '<button class="chip-btn' + (smartSt.allegiance === a[0] ? ' active' : '') + '" data-sm-alg="' + a[0] + '">' + a[1] + '</button>';
          }).join('') + '</div></div>' +
        '<div class="smart-sec"><div class="form-lbl">Характер армии</div><div class="smart-chips">' +
          (m.styles || []).map(function (s) {
            return '<button class="chip-btn' + (smartSt.styles.indexOf(s.id) >= 0 ? ' active' : '') + '" data-sm-style="' + esc(s.id) + '">' + esc(s.name) + '</button>';
          }).join('') + '</div></div>'
      ) : '') +
      '<div class="smart-sec"><div class="form-lbl">Противник</div>' +
        '<select class="field field-sm" id="smEnemy" style="width:100%"><option value="">Любой / не выбран</option>' + facOpts + '</select></div>' +
      (!is40k ? (
        '<div class="smart-sec"><div class="form-lbl">Чем он играет</div><div class="smart-chips">' +
          (m.enemyTraits || []).map(function (t) {
            return '<button class="chip-btn' + (smartSt.enemyTraits.indexOf(t.id) >= 0 ? ' active' : '') + '" data-sm-trait="' + esc(t.id) + '">' + esc(t.name) + '</button>';
          }).join('') + '</div></div>' +
        '<div class="smart-sec"><div class="form-lbl">Миссия</div>' +
          '<select class="field field-sm" id="smMission" style="width:100%"><option value="">Любая миссия</option>' +
            (m.missions || []).map(function (ms) { return '<option value="' + esc(ms.id) + '">' + esc(ms.name) + '</option>'; }).join('') +
          '</select></div>'
      ) : '') +
      '<div class="smart-sec"><div class="form-lbl">Лимит очков</div>' +
        '<div class="smart-chips" style="margin-bottom:6px">' + presets.map(function (pv) {
          return '<button class="chip-btn' + (smartSt.limit === pv ? ' active' : '') + '" data-sm-lim="' + pv + '">' + pv + '</button>';
        }).join('') + '</div>' +
        '<input class="field field-sm" id="smLimIn" type="number" min="250" step="50" style="width:100%" value="' + smartSt.limit + '"></div>' +
      (!is40k ? (
        '<div class="smart-sec"><div class="form-lbl">Из чего собирать</div><div class="smart-modes">' +
          [[0, 'Только моё'], [1, 'Моё + прокси'], [2, 'Свободно']].map(function (md) {
            return '<button class="chip-btn' + (smartSt.mode === md[0] ? ' active' : '') + '" style="justify-content:center" data-sm-mode="' + md[0] + '">' + md[1] + '</button>';
          }).join('') + '</div></div>' +
        '<div class="smart-sec"><div class="form-lbl">Разнообразие</div><div class="smart-chips">' +
          [[0, 'Без ограничений'], [2, '≤ 2 одинаковых'], [1, 'Все разные']].map(function (ms) {
            return '<button class="chip-btn' + (smartSt.maxSame === ms[0] ? ' active' : '') + '" data-sm-same="' + ms[0] + '">' + ms[1] + '</button>';
          }).join('') + '</div></div>' +
        '<div class="smart-sec"><div class="form-lbl">Обязательно взять</div>' +
          '<button class="btn btn-sm btn-ghost" id="smPickPin" style="width:100%">' + (smartSt.include.length ? ('Выбрано юнитов: ' + smartSt.include.length + ' (изменить)') : '+ Выбрать юниты…') + '</button></div>'
      ) : (
        '<div class="smart-sec"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px">' +
          '<input type="checkbox" id="smOwned40"' + (smartSt.ownedOnly ? ' checked' : '') + '> Только из моей коллекции</label></div>'
      )) +
      skullDiv() +
      '<div style="display:flex;flex-direction:column;gap:8px">' +
        '<button class="btn btn-gold" id="smRunBtn"' + (smartSt.busy ? ' disabled' : '') + '>⚙ Вычислить армию</button>' +
        (!is40k ? '<button class="btn btn-sm" id="smCompareBtn"' + (smartSt.busy ? ' disabled' : '') + '>Сравнить 3 варианта</button>' : '') +
      '</div></div>';

    var rightHtml = renderSmartResultHtml();

    root.innerHTML = '<div class="scroll-page"><div class="page-inner">' +
      '<div class="list-hero">' +
        '<div><h1>' + (is40k ? 'УМНЫЙ РОСТЕР 40K' : 'УМНЫЙ РОСТЕР 2.0') + '</h1>' +
        '<div class="list-hero-meta"><span class="pill-stat">Когитатор анализирует ' + m.rostersCount + ' ' + plural(m.rostersCount, 'ростер', 'ростера', 'ростеров') + '</span>' +
        '<span class="pill-stat">В коллекции: ' + m.minisCount + ' ' + plural(m.minisCount, 'юнит', 'юнита', 'юнитов') + '</span></div></div>' +
      '</div>' +
      '<div class="smart-layout">' + leftHtml + '<div id="smartOut">' + rightHtml + '</div></div>' +
      '</div></div>';

    var mc = $('#smMyCat', root); if (mc) { mc.value = smartSt.myCat; mc.onchange = function () { smartSt.myCat = mc.value; smartSt.include = []; renderSmart(); }; }
    var ec = $('#smEnemy', root); if (ec) { ec.value = smartSt.enemyCat; ec.onchange = function () { smartSt.enemyCat = ec.value; }; }
    var ms = $('#smMission', root); if (ms) { ms.value = smartSt.mission; ms.onchange = function () { smartSt.mission = ms.value; }; }
    var li = $('#smLimIn', root); if (li) li.oninput = function () { smartSt.limit = Math.max(250, parseFloat(li.value) || 3000); };
    var ow = $('#smOwned40', root); if (ow) ow.onchange = function () { smartSt.ownedOnly = ow.checked; };
    var pp = $('#smPickPin', root); if (pp) pp.onclick = openSmartPinModal;
    var rb = $('#smRunBtn', root); if (rb) rb.onclick = function () { runSmart(false); };
    var cb = $('#smCompareBtn', root); if (cb) cb.onclick = function () { runSmart(true); };

    root.onclick = function (e) {
      var qc = e.target.closest('[data-sm-qcat]');
      if (qc) { smartSt.myCat = qc.getAttribute('data-sm-qcat'); smartSt.include = []; renderSmart(); return; }
      var al = e.target.closest('[data-sm-alg]');
      if (al) { smartSt.allegiance = al.getAttribute('data-sm-alg'); renderSmart(); return; }
      var st = e.target.closest('[data-sm-style]');
      if (st) { toggleArr(smartSt.styles, st.getAttribute('data-sm-style')); renderSmart(); return; }
      var tr = e.target.closest('[data-sm-trait]');
      if (tr) { toggleArr(smartSt.enemyTraits, tr.getAttribute('data-sm-trait')); renderSmart(); return; }
      var lm = e.target.closest('[data-sm-lim]');
      if (lm) { smartSt.limit = Number(lm.getAttribute('data-sm-lim')); renderSmart(); return; }
      var md = e.target.closest('[data-sm-mode]');
      if (md) { smartSt.mode = Number(md.getAttribute('data-sm-mode')); renderSmart(); return; }
      var sm = e.target.closest('[data-sm-same]');
      if (sm) { smartSt.maxSame = Number(sm.getAttribute('data-sm-same')); renderSmart(); return; }
      var vt = e.target.closest('[data-sm-var]');
      if (vt) { smartSt.variantIdx = Number(vt.getAttribute('data-sm-var')); $('#smartOut', root).innerHTML = renderSmartResultHtml(); return; }
      var op = e.target.closest('#btnSmartOpenEditor');
      if (op) {
        try {
          var roster = api('smartSaveOpen', { idx: smartSt.variantIdx });
          D().openRosterInEditor(roster.id, roster);
        } catch (err) { toast(err.message); }
        return;
      }
      var re = e.target.closest('#btnSmartReroll');
      if (re) { runSmart(false); return; }
    };
  }

  function toggleArr(arr, v) {
    var i = arr.indexOf(v);
    if (i >= 0) arr.splice(i, 1); else arr.push(v);
  }

  function openSmartPinModal() {
    var units = [];
    try { units = api('smartCatUnits', { cat: smartSt.myCat }); } catch (e) { }
    var html = '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Обязательные юниты</div><h3>Выберите юниты для включения</h3>' +
      '<input class="field field-sm" id="pinSearch" placeholder="Поиск юнита…" style="width:100%;margin-bottom:10px">' +
      '<div class="modal-list" id="pinList"></div>' +
      '<div class="modal-actions"><button class="btn btn-ghost btn-sm" id="pinClear">Сбросить</button><button class="btn btn-gold btn-sm" data-modal-close>Готово</button></div>';
    D().openModal(html, 'pin', true);
    var mr = document.getElementById('modalRoot');
    function drawPin(q) {
      q = (q || '').toLowerCase();
      var filt = units.filter(function (u) { return !q || u.name.toLowerCase().indexOf(q) >= 0; }).slice(0, 120);
      $('#pinList', mr).innerHTML = filt.map(function (u) {
        var on = smartSt.include.indexOf(u.id) >= 0;
        return '<button class="modal-row" data-pin-id="' + esc(u.id) + '" style="' + (on ? 'border-color:var(--gold-2);background:var(--sys-soft)' : '') + '">' +
          '<div><b>' + esc(u.name) + '</b><div style="font-size:11.5px;color:var(--muted)">' + esc(u.slot) + '</div></div>' +
          '<span class="' + (on ? 'badge-ok' : 'badge-warn') + '">' + (on ? '✓ Взять' : '+') + '</span></button>';
      }).join('');
    }
    drawPin('');
    $('#pinSearch', mr).oninput = function (e) { drawPin(e.target.value); };
    $('#pinClear', mr).onclick = function () { smartSt.include = []; drawPin($('#pinSearch', mr).value); renderSmart(); };
    $('#pinList', mr).onclick = function (e) {
      var btn = e.target.closest('[data-pin-id]');
      if (!btn) return;
      toggleArr(smartSt.include, btn.getAttribute('data-pin-id'));
      drawPin($('#pinSearch', mr).value);
      renderSmart();
    };
  }

  function runSmart(compare) {
    if (!smartSt.myCat) { toast('Выберите вашу фракцию'); return; }
    smartSt.busy = true;
    smartSt.variantIdx = 0;
    renderSmart();
    try {
      api('playSfx', { name: 'servo', vol: 0.7, rate: 0.9 });
      api('smartRun', {
        myCat: smartSt.myCat, enemyCat: smartSt.enemyCat, allegiance: smartSt.allegiance,
        myAllies: smartSt.myAllies, enemyAllies: smartSt.enemyAllies,
        styles: smartSt.styles, enemyTraits: smartSt.enemyTraits,
        mission: smartSt.mission, limit: smartSt.limit, mode: smartSt.mode,
        maxSame: smartSt.maxSame, include: smartSt.include, ownedOnly: smartSt.ownedOnly,
        compare: !!compare, seed: Math.floor(Math.random() * 99999) + 1
      });
    } catch (err) {
      smartSt.busy = false;
      toast(err.message);
      renderSmart();
    }
  }

  function renderSmartResultHtml() {
    if (smartSt.busy) {
      return '<div class="smart-card smart-thinking">' +
        '<div class="cog-big"></div>' +
        '<h3 style="justify-content:center">Когитатор вычисляет оптимальную армию…</h3>' +
        '<div class="bin-stream">01101101 01100001 01100011 01101000 01101001 01101110 01100001</div>' +
        '<p style="color:var(--text-dim);margin:0">Анализ угроз, синергий, прайм-слотов и доступных моделей.</p>' +
      '</div>';
    }
    if (!smartSt.result || !smartSt.result.variants || !smartSt.result.variants.length) {
      return '<div class="smart-card" style="text-align:center;padding:54px 28px">' +
        '<img src="art/servoskull.png" alt="" style="width:96px;height:96px;object-fit:contain;margin-bottom:14px;animation:skullBob 3.4s ease-in-out infinite">' +
        '<h3 style="justify-content:center;font-size:17px">Готов к расчёту</h3>' +
        '<p style="color:var(--text-dim);max-width:460px;margin:0 auto">Выберите вашу фракцию, противника и стиль игры слева — Когитатор соберёт сбалансированную армию и объяснит каждый выбор.</p>' +
      '</div>';
    }
    var vars = smartSt.result.variants;
    var v = vars[Math.min(smartSt.variantIdx, vars.length - 1)];
    if (v.error) {
      return '<div class="smart-card"><div class="err-box"><div class="err-box-title">⚠ Не удалось собрать армию</div><div class="err-box-desc">' + esc(v.error) + '</div></div></div>';
    }
    var varTabs = vars.length > 1 ? ('<div style="display:flex;gap:8px;margin-bottom:14px">' + vars.map(function (vr, idx) {
      return '<button class="chip-btn' + (idx === smartSt.variantIdx ? ' active' : '') + '" data-sm-var="' + idx + '">' + esc(vr.label) + ' · ' + esc(vr.ptsText) + ' оч.</button>';
    }).join('') + '</div>') : '';

    var is40k = smartSt.result.is40k;
    var axisHtml = '';
    if (!is40k && smartSt.meta && smartSt.meta.caps && v.need && v.have) {
      var mx = 1;
      for (var i = 0; i < 6; i++) mx = Math.max(mx, v.need[i] || 0, v.have[i] || 0);
      axisHtml = '<div class="smart-card"><h3><span>Баланс возможностей</span></h3><div class="axis-grid">' +
        smartSt.meta.caps.map(function (nm, idx) {
          var hv = v.have[idx] || 0, nd = v.need[idx] || 0;
          return '<div class="axis-row"><div class="axis-hd"><span>' + esc(nm) + '</span><span>' + hv.toFixed(1) + ' / ' + nd.toFixed(1) + '</span></div>' +
            '<div class="axis-track"><div class="axis-have" style="width:' + Math.min(100, (hv / mx) * 100).toFixed(1) + '%"></div>' +
            '<div class="axis-need" style="left:' + Math.min(99, (nd / mx) * 100).toFixed(1) + '%"></div></div></div>';
        }).join('') + '</div></div>';
    }

    var stratHtml = ((v.strategy && v.strategy.length) || v.plan || (v.reasons && v.reasons.length)) ? (
      '<div class="smart-card"><h3><span>Стратегия и план</span>' + (v.archetype ? '<span class="badge-ok">' + esc(v.archetype) + '</span>' : '') + '</h3>' +
        (v.plan ? '<p style="margin:0 0 10px;color:var(--text)">' + esc(v.plan) + '</p>' : '') +
        (v.strategy && v.strategy.length ? '<ul style="margin:0 0 10px;padding-left:18px;color:var(--text-dim)">' + v.strategy.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' : '') +
        (v.reasons && v.reasons.length ? '<div style="font-size:12px;color:var(--muted)">' + v.reasons.map(function (s) { return '• ' + esc(s); }).join('<br>') + '</div>' : '') +
      '</div>'
    ) : '';

    var picksHtml = '<div class="smart-card"><h3><span>Предложение когитатора (' + (v.picks || []).length + ' юн.)</span></h3>' +
      '<div class="pick-grid">' + (v.picks || []).map(function (p, i) {
        var tags = [];
        if (p.hero) tags.push('<span class="tag-prime">Герой</span>');
        if (p.hammer) tags.push('<span class="tag-err">Молот</span>');
        if (p.line) tags.push('<span class="tag-lb">Line</span>');
        if (p.character) tags.push('<span class="tag-prime">Character</span>');
        if (p.battleline) tags.push('<span class="tag-lb">Battleline</span>');
        if (p.status === 0) tags.push('<span class="badge-ok" style="padding:1px 6px;font-size:10px">Моё</span>');
        else if (p.status === 1) tags.push('<span class="badge-warn" style="padding:1px 6px;font-size:10px">Прокси</span>');
        var gear = (p.gear || p.upgrades || []).slice(0, 5);
        return '<div class="pick-card" style="animation-delay:' + (i * 28) + 'ms">' +
          '<div class="pick-hd"><span class="pick-name">' + esc(p.name) + '</span><span class="pick-pts">' + esc(p.pts) + '</span></div>' +
          '<div style="font-size:11.5px;color:var(--gold);margin-bottom:4px">' + esc(p.slot || p.role || '') + '</div>' +
          (tags.length ? '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">' + tags.join('') + '</div>' : '') +
          (gear.length ? '<div style="font-size:11.5px;color:var(--text-dim);margin-bottom:4px">' + esc(gear.join(', ')) + '</div>' : '') +
          (p.why ? '<div class="pick-why">' + esc(p.why) + '</div>' : '') +
        '</div>';
      }).join('') + '</div></div>';

    return varTabs +
      '<div class="smart-card" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">' +
        '<div><div style="font-family:var(--font-display);font-size:20px;font-weight:900;color:var(--gold-2)">' + esc(v.ptsText) + ' / ' + esc(v.limitText) + ' оч.</div>' +
        '<div style="font-size:12.5px;color:' + (v.errors > 0 ? 'var(--warn)' : 'var(--ok)') + '">' + (v.errors > 0 ? ('Замечаний проверки: ' + v.errors) : '✓ Ростер готов и проверен') + '</div></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn btn-sm" id="btnSmartReroll">↻ Пересчитать</button>' +
          '<button class="btn btn-gold btn-sm" id="btnSmartOpenEditor">Открыть в редакторе →</button>' +
        '</div>' +
      '</div>' + axisHtml + stratHtml + picksHtml;
  }

  // ---- «Улучши мой ростер»
  function renderImprove() {
    var root = deskApp();
    ensureSmartMeta();
    var m = smartSt.meta || { factions: [], missions: [] };
    var facOpts = (m.factions || []).map(function (f) { return '<option value="' + esc(f.id) + '">' + esc(f.short) + '</option>'; }).join('');
    var resHtml = '';
    if (improveSt.busy) {
      resHtml = '<div class="smart-card smart-thinking"><div class="cog-big"></div><h3>Анализ слабых мест ростера…</h3></div>';
    } else if (improveSt.result) {
      var ir = improveSt.result;
      if (ir.error) resHtml = '<div class="err-box">' + esc(ir.error) + '</div>';
      else if (!ir.swaps || !ir.swaps.length) resHtml = '<div class="smart-card"><span class="badge-ok">Ростер уже хорошо сбалансирован под эту задачу!</span></div>';
      else {
        resHtml = '<div class="smart-card"><h3><span>Предложенные замены (' + ir.swaps.length + ')</span>' +
          (ir.canApplyAll ? '<button class="btn btn-gold btn-xs" id="impApplyAll">Применить всё</button>' : '') + '</h3>' +
          ir.swaps.map(function (sw) {
            return '<div class="obj-row"><div><b style="color:var(--bad)">− ' + esc(sw.from) + '</b> (' + esc(sw.fromPts) + ') → <b style="color:var(--ok)">+ ' + esc(sw.to) + '</b> (' + esc(sw.toPts) + ')' +
              '<div style="font-size:12px;color:var(--text-dim);margin-top:3px">' + esc(sw.text || '') + '</div></div>' +
              '<button class="btn btn-sm" data-imp-idx="' + sw.idx + '">Применить</button></div>';
          }).join('') + '</div>';
      }
    }
    root.innerHTML = '<div class="scroll-page"><div class="page-inner">' +
      '<div class="list-hero"><div><h1>УЛУЧШИ МОЙ РОСТЕР</h1><div class="list-hero-meta">Точечные замены юнитов под конкретного противника</div></div>' +
      '<button class="btn btn-ghost btn-sm" id="impBackEd">← Вернуться в редактор</button></div>' +
      '<div class="smart-card"><div style="display:grid;grid-template-columns:1fr 1fr auto;gap:12px;align-items:end">' +
        '<div class="form-grp"><label class="form-lbl">Противник</label><select class="field field-sm" id="impEnemy">' + facOpts + '</select></div>' +
        '<div class="form-grp"><label class="form-lbl">Миссия</label><select class="field field-sm" id="impMission"><option value="">Любая</option>' + (m.missions || []).map(function (ms) { return '<option value="' + esc(ms.id) + '">' + esc(ms.name) + '</option>'; }).join('') + '</select></div>' +
        '<button class="btn btn-gold btn-sm" id="impRunBtn">Найти улучшения</button>' +
      '</div></div>' + resHtml + '</div></div>';
    var ie = $('#impEnemy', root); if (ie) { if (improveSt.enemyCat) ie.value = improveSt.enemyCat; ie.onchange = function () { improveSt.enemyCat = ie.value; }; }
    var im = $('#impMission', root); if (im) { im.value = improveSt.mission; im.onchange = function () { improveSt.mission = im.value; }; }
    $('#impBackEd', root).onclick = function () { D().openRosterInEditor(null, api('roster')); };
    $('#impRunBtn', root).onclick = function () {
      improveSt.enemyCat = ie.value; improveSt.busy = true; renderImprove();
      api('improveRun', { enemyCat: improveSt.enemyCat, mission: improveSt.mission, mode: 1 });
    };
    root.onclick = function (e) {
      var btn = e.target.closest('[data-imp-idx]');
      if (btn) { var r = api('improveApply', { idx: Number(btn.getAttribute('data-imp-idx')) }); toast('Замена применена'); D().openRosterInEditor(r.id, r); }
      if (e.target.closest('#impApplyAll')) { var r2 = api('improveApply', { idx: -1 }); toast('Все замены применены'); D().openRosterInEditor(r2.id, r2); }
    };
  }

  // ================================================================ 2. БИТВА (HH3 + 40k)
  var batSt = {
    state: null, pack: '', missionIdx: 0, depIdx: 0, first: 0, hammer: false, battleSize: 2000,
    names: ['Игрок 1', 'Игрок 2'], factions: ['', ''], rosters: ['', ''],
    dispositions: ['Take and Hold', 'Take and Hold'], timer: 0
  };
  var diceLog = [];

  function fmtDur(ms) {
    var sec = Math.max(0, Math.floor(ms / 1000));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h > 0 ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function renderBattle() {
    clearInterval(batSt.timer);
    try { batSt.state = api('battleState'); } catch (e) { toast(e.message); return; }
    if (batSt.state && batSt.state.active) renderBattlePlay();
    else renderBattleSetup();
  }

  function renderBattleSetup() {
    var root = deskApp(), s = batSt.state, is40k = s.is40k;
    var missions = s.missions || [];
    var packs = [];
    if (!is40k) {
      var seen = {};
      missions.forEach(function (ms) { if (!seen[ms.pack]) { seen[ms.pack] = 1; packs.push(ms.pack); } });
      if (!batSt.pack || !seen[batSt.pack]) batSt.pack = packs[0] || '';
    }
    var visibleMissions = is40k ? missions : missions.filter(function (ms) { return ms.pack === batSt.pack; });
    var facOpts = '<option value="">Не выбрана</option>' + (s.factions || []).map(function (f) { return '<option value="' + esc(f.name) + '">' + esc(f.short) + '</option>'; }).join('');
    var rosOpts = '<option value="">Без ростера</option>' + (s.rosters || []).map(function (r) { return '<option value="' + esc(r.id) + '" data-fac="' + esc(r.faction) + '">' + esc(r.name) + ' (' + esc(r.short) + ')</option>'; }).join('');

    function playerCard(i) {
      return '<div class="smart-card"><h3><span>Игрок ' + (i + 1) + '</span></h3>' +
        '<div class="smart-sec"><label class="form-lbl">Имя</label><input class="field field-sm" data-bp-name="' + i + '" style="width:100%" value="' + esc(batSt.names[i]) + '"></div>' +
        '<div class="smart-sec"><label class="form-lbl">Ростер из архива</label><select class="field field-sm" data-bp-ros="' + i + '" style="width:100%">' + rosOpts + '</select></div>' +
        '<div class="smart-sec"><label class="form-lbl">Фракция</label><select class="field field-sm" data-bp-fac="' + i + '" style="width:100%">' + facOpts + '</select></div>' +
        (is40k ? '<div class="smart-sec"><label class="form-lbl">Force Disposition</label><select class="field field-sm" data-bp-disp="' + i + '" style="width:100%">' +
          (s.dispositions || []).map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + '</option>'; }).join('') + '</select></div>' : '') +
      '</div>';
    }

    root.innerHTML = '<div class="scroll-page"><div class="page-inner">' +
      '<div class="list-hero"><div><h1>' + (is40k ? 'БИТВА 40,000' : 'ПОДГОТОВКА К БИТВЕ') + '</h1><div class="list-hero-meta">' + (is40k ? '5 раундов · до 100 VP' : 'Счёт победных очков, миссии и чеклист хода') + '</div></div>' +
      '<button class="btn btn-gold" id="btnStartBattle">⚔ Начать битву</button></div>' +
      '<div class="battle-setup-grid">' +
        '<div><div class="smart-card"><h3><span>Выбор миссии</span></h3>' +
          (!is40k ? '<div class="smart-chips" style="margin-bottom:10px">' + packs.map(function (pk) { return '<button class="chip-btn' + (batSt.pack === pk ? ' active' : '') + '" data-bp-pack="' + esc(pk) + '">' + esc(pk) + '</button>'; }).join('') + '</div>' : '') +
          '<div class="mission-grid">' + visibleMissions.map(function (ms) {
            return '<button class="mission-card' + (batSt.missionIdx === ms.idx ? ' active' : '') + '" data-bp-ms="' + ms.idx + '">' +
              '<h4>' + esc(ms.ru || ms.name) + '</h4><p>' + esc(ms.desc) + '</p>' +
              (!is40k ? '<div style="font-size:11px;color:var(--gold);margin-top:6px">' + ms.turns + ' ходов · ' + ms.objCount + ' марк.</div>' : '') +
            '</button>';
          }).join('') + '</div></div>' +
          '<div class="smart-card"><h3><span>Развёртывание</span></h3><div class="smart-chips">' +
            (s.deployments || []).map(function (dp) {
              return '<button class="chip-btn' + (batSt.depIdx === dp.idx ? ' active' : '') + '" data-bp-dep="' + dp.idx + '">' + esc(dp.ru) + '</button>';
            }).join('') + '</div></div>' +
        '</div>' +
        '<div>' + playerCard(0) + playerCard(1) +
          '<div class="smart-card"><h3><span>Первый ход</span></h3><div class="smart-chips">' +
            '<button class="chip-btn' + (batSt.first === 0 ? ' active' : '') + '" data-bp-first="0">' + esc(batSt.names[0]) + '</button>' +
            '<button class="chip-btn' + (batSt.first === 1 ? ' active' : '') + '" data-bp-first="1">' + esc(batSt.names[1]) + '</button>' +
          '</div></div>' +
        '</div>' +
      '</div></div></div>';

    [0, 1].forEach(function (i) {
      var nm = $('[data-bp-name="' + i + '"]', root); nm.oninput = function () { batSt.names[i] = nm.value; };
      var fc = $('[data-bp-fac="' + i + '"]', root); fc.value = batSt.factions[i]; fc.onchange = function () { batSt.factions[i] = fc.value; };
      var rs = $('[data-bp-ros="' + i + '"]', root); rs.value = batSt.rosters[i];
      rs.onchange = function () {
        batSt.rosters[i] = rs.value;
        var opt = rs.options[rs.selectedIndex];
        if (opt && opt.getAttribute('data-fac')) { batSt.factions[i] = opt.getAttribute('data-fac'); fc.value = batSt.factions[i]; }
      };
      var dp = $('[data-bp-disp="' + i + '"]', root); if (dp) { dp.value = batSt.dispositions[i]; dp.onchange = function () { batSt.dispositions[i] = dp.value; }; }
    });
    root.onclick = function (e) {
      var pk = e.target.closest('[data-bp-pack]'); if (pk) { batSt.pack = pk.getAttribute('data-bp-pack'); renderBattleSetup(); return; }
      var ms = e.target.closest('[data-bp-ms]'); if (ms) { batSt.missionIdx = Number(ms.getAttribute('data-bp-ms')); renderBattleSetup(); return; }
      var dp = e.target.closest('[data-bp-dep]'); if (dp) { batSt.depIdx = Number(dp.getAttribute('data-bp-dep')); renderBattleSetup(); return; }
      var fr = e.target.closest('[data-bp-first]'); if (fr) { batSt.first = Number(fr.getAttribute('data-bp-first')); renderBattleSetup(); return; }
      if (e.target.closest('#btnStartBattle')) {
        try {
          batSt.state.active = api('battleStart', {
            missionIdx: batSt.missionIdx, depIdx: batSt.depIdx, first: batSt.first,
            names: batSt.names, factions: batSt.factions, rosters: batSt.rosters,
            dispositions: batSt.dispositions, battleSize: batSt.battleSize, hammer: batSt.hammer
          });
          renderBattlePlay();
        } catch (err) { toast(err.message); }
      }
    };
  }

  function renderBattlePlay() {
    var root = deskApp(), b = batSt.state.active;
    if (!b) { renderBattleSetup(); return; }
    var is40k = b.is40k;
    var cur = is40k ? b.round : b.turn, maxT = is40k ? b.maxRounds : b.maxTurns;
    var turnTabs = '';
    for (var t = 1; t <= maxT; t++) {
      turnTabs += '<button class="chip-btn' + (t === cur ? ' active' : '') + '" data-bt-turn="' + t + '">' + (is40k ? 'Раунд ' : 'Ход ') + t + '</button>';
    }

    var leftHtml = '';
    if (is40k) {
      var rnd = (b.rounds || [])[b.round - 1] || { p0: 0, p1: 0, s0: 0, s1: 0 };
      leftHtml = '<div class="smart-card"><h3><span>Очки раунда ' + b.round + '</span><span>Primary ' + b.primaryTotals[0] + ':' + b.primaryTotals[1] + ' · Sec ' + b.secondaryTotals[0] + ':' + b.secondaryTotals[1] + '</span></h3>' +
        [0, 1].map(function (p) {
          var pv = p === 0 ? rnd.p0 : rnd.p1, sv = p === 0 ? rnd.s0 : rnd.s1;
          return '<div class="obj-row" style="grid-template-columns:1fr"><b>' + esc(b.names[p]) + '</b>' +
            '<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-top:6px">' +
              '<span>Primary: <div class="stepper"><button class="step-btn" data-b40-p="' + p + '" data-v="' + (pv - 5) + '">−</button><span class="step-val">' + pv + '</span><button class="step-btn" data-b40-p="' + p + '" data-v="' + (pv + 5) + '">+</button></div></span>' +
              '<span>Secondary: <div class="stepper"><button class="step-btn" data-b40-s="' + p + '" data-v="' + (sv - 1) + '">−</button><span class="step-val">' + sv + '</span><button class="step-btn" data-b40-s="' + p + '" data-v="' + (sv + 1) + '">+</button></div></span>' +
              '<span>CP: <div class="stepper"><button class="step-btn" data-b40-cp="' + p + '" data-d="-1">−</button><span class="step-val">' + b.cp[p] + '</span><button class="step-btn" data-b40-cp="' + p + '" data-d="1">+</button></div></span>' +
              '<button class="chip-btn' + (b.ready[p] ? ' active' : '') + '" data-b40-rdy="' + p + '">Battle Ready (+10)</button>' +
            '</div></div>';
        }).join('') + '</div>';
    } else {
      leftHtml = '<div class="smart-card"><h3><span>Маркеры хода ' + b.turn + '</span><span>' + (b.scoresThisTurn ? 'Приносят ПО' : 'Пока без ПО') + '</span></h3>' +
        (b.objectives || []).map(function (ob) {
          return '<div class="obj-row"><div><b>' + esc(ob.name) + '</b> <span class="badge-warn">' + ob.vp + ' VP</span></div>' +
            '<div style="display:flex;gap:5px">' +
              '<button class="chip-btn' + (ob.control === 0 ? ' active' : '') + '" data-bt-ctrl="' + ob.idx + '" data-p="0">' + esc(b.names[0]) + '</button>' +
              '<button class="chip-btn' + (ob.control === 1 ? ' active' : '') + '" data-bt-ctrl="' + ob.idx + '" data-p="1">' + esc(b.names[1]) + '</button>' +
            '</div></div>';
        }).join('') +
        '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:10px">' +
          [0, 1].map(function (p) {
            return '<div style="display:flex;align-items:center;gap:6px"><span style="font-size:12px">' + esc(b.names[p]) + ' доп.:</span>' +
              '<div class="stepper"><button class="step-btn" data-bt-bon="' + p + '" data-d="-1">−</button><span class="step-val">' + b.bonusTurn[p] + '</span><button class="step-btn" data-bt-bon="' + p + '" data-d="1">+</button></div></div>';
          }).join('') +
        '</div></div>' +
        '<div class="smart-card"><h3><span>Вторичные цели</span></h3>' +
        (b.secondaries || []).map(function (sc) {
          return '<div class="obj-row"><div><b>' + esc(sc.name) + '</b> <span class="badge-ok">+' + sc.vp + ' VP</span><div style="font-size:11.5px;color:var(--muted)">' + esc(sc.desc) + '</div></div>' +
            '<div style="display:flex;gap:5px">' +
              '<button class="chip-btn' + (sc.p0 ? ' active' : '') + '" data-bt-sec="' + sc.idx + '" data-p="0">' + esc(b.names[0]) + '</button>' +
              '<button class="chip-btn' + (sc.p1 ? ' active' : '') + '" data-bt-sec="' + sc.idx + '" data-p="1">' + esc(b.names[1]) + '</button>' +
            '</div></div>';
        }).join('') + '</div>';
    }

    var rightHtml = '';
    if (is40k) {
      rightHtml = '<div class="smart-card"><h3><span>Чеклист раунда ' + b.round + '</span></h3>' +
        (b.phases || []).map(function (ph) {
          var k0 = b.round + ':0:' + ph, k1 = b.round + ':1:' + ph;
          var d0 = (b.checks || []).indexOf(k0) >= 0, d1 = (b.checks || []).indexOf(k1) >= 0;
          return '<div class="obj-row"><b>' + esc(ph) + '</b><div style="display:flex;gap:6px">' +
            '<button class="chip-btn' + (d0 ? ' active' : '') + '" data-b40-chk="' + esc(ph) + '" data-p="0">' + esc(b.names[0]) + '</button>' +
            '<button class="chip-btn' + (d1 ? ' active' : '') + '" data-b40-chk="' + esc(ph) + '" data-p="1">' + esc(b.names[1]) + '</button>' +
          '</div></div>';
        }).join('') + '</div>';
    } else {
      rightHtml = '<div class="smart-card"><h3><span>Чеклист хода ' + b.turn + '</span>' +
        '<div style="display:flex;gap:4px">' + [0, 1].map(function (p) {
          return '<button class="chip-btn' + (b.checkPlayer === p ? ' active' : '') + '" style="padding:2px 8px;font-size:11px" data-bt-cp="' + p + '">' + esc(b.names[p]) + '</button>';
        }).join('') + '</div></h3>' +
        (b.checklist || []).map(function (ph) {
          return '<div style="margin-bottom:10px"><div class="form-lbl" style="margin-bottom:4px">' + esc(ph.phase) + '</div>' +
            (ph.items || []).map(function (it) {
              return '<div class="check-item' + (it.done ? ' done' : '') + '" data-bt-chk="' + esc(it.key) + '">' +
                '<span class="opt-check">' + (it.done ? '✓' : '') + '</span>' +
                '<div><div style="font-size:12.5px;font-weight:600">' + esc(it.text) + '</div>' +
                (it.hint ? '<div style="font-size:11px;color:var(--muted)">' + esc(String(it.hint).replace('внизу экрана', 'вверху панели боя').replace('⚔ Вызов', '⚔ Дуэль (Гамбиты)')) + '</div>' : '') + '</div></div>';
            }).join('') + '</div>';
        }).join('') + '</div>';
    }

    root.innerHTML = '<div class="scroll-page"><div class="page-inner">' +
      '<div class="scoreboard">' +
        '<div class="sb-player"><span class="sb-name">' + esc(b.names[0]) + '</span><span class="sb-fac">' + esc(b.factions[0] || '') + '</span></div>' +
        '<div class="sb-center"><div class="sb-score">' + b.totals[0] + '<i>:</i>' + b.totals[1] + '</div>' +
          '<div class="sb-meta">' + esc(b.missionRu) + ' · <span id="batClock">0:00</span></div></div>' +
        '<div class="sb-player right"><span class="sb-name">' + esc(b.names[1]) + '</span><span class="sb-fac">' + esc(b.factions[1] || '') + '</span></div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:16px">' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' + turnTabs + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn btn-sm" id="btnDice">🎲 Кубики</button>' +
          '<button class="btn btn-sm" id="btnMissionBook" title="Открыть миссию в книге правил">📖 Миссия</button>' +
          (!is40k ? '<button class="btn btn-sm" id="btnDuel">⚔ Дуэль (Гамбиты)</button>' : '') +
          '<button class="btn btn-gold btn-sm" id="btnBatFinish">Завершить</button>' +
          '<button class="btn btn-danger btn-sm" id="btnBatDrop">Сбросить</button>' +
        '</div>' +
      '</div>' +
      '<div class="battle-play-grid"><div>' + leftHtml + '</div><div>' + rightHtml + '</div></div>' +
      '</div></div>';

    function updateClock() {
      if (document.body.dataset.screen !== 'battle') { clearInterval(batSt.timer); return; }
      var el = $('#batClock', root);
      if (!el) return;
      el.textContent = 'бой ' + fmtDur(Date.now() - b.started) + ' · ход ' + fmtDur(Date.now() - (is40k ? b.roundStarted : b.turnStarted));
    }
    updateClock();
    batSt.timer = setInterval(updateClock, 1000);

    root.onclick = function (e) {
      if (e.target.closest('#btnDice')) { openDiceModal(); return; }
      if (e.target.closest('#btnMissionBook')) { openLibraryAt({ q: b.missionName || b.missionRu }); return; }
      if (e.target.closest('#btnDuel')) { openDuelModal(b.factions[0]); return; }
      if (e.target.closest('#btnBatFinish')) {
        D().confirmModal('Завершить битву?', 'Итоговый счёт: ' + b.totals[0] + ' : ' + b.totals[1], 'Завершить', function () {
          api('battleAct', { op: 'finish' }); renderBattle();
        });
        return;
      }
      if (e.target.closest('#btnBatDrop')) {
        D().confirmModal('Сбросить битву?', 'Текущий прогресс будет удалён.', 'Сбросить', function () {
          api('battleAct', { op: 'abandon' }); renderBattle();
        });
        return;
      }
      var trn = e.target.closest('[data-bt-turn]'); if (trn) { batSt.state.active = api('battleAct', { op: is40k ? 'setRound' : 'setTurn', round: Number(trn.getAttribute('data-bt-turn')), turn: Number(trn.getAttribute('data-bt-turn')) }); renderBattlePlay(); return; }
      var ct = e.target.closest('[data-bt-ctrl]'); if (ct) { batSt.state.active = api('battleAct', { op: 'setControl', obj: Number(ct.getAttribute('data-bt-ctrl')), turn: b.turn, player: Number(ct.getAttribute('data-p')) }); renderBattlePlay(); return; }
      var bn = e.target.closest('[data-bt-bon]'); if (bn) { batSt.state.active = api('battleAct', { op: 'addBonus', player: Number(bn.getAttribute('data-bt-bon')), turn: b.turn, delta: Number(bn.getAttribute('data-d')) }); renderBattlePlay(); return; }
      var sc = e.target.closest('[data-bt-sec]'); if (sc) { batSt.state.active = api('battleAct', { op: 'toggleSec', idx: Number(sc.getAttribute('data-bt-sec')), player: Number(sc.getAttribute('data-p')) }); renderBattlePlay(); return; }
      var cp = e.target.closest('[data-bt-cp]'); if (cp) { batSt.state.active = api('battleAct', { op: 'setCheckPlayer', p: Number(cp.getAttribute('data-bt-cp')) }); renderBattlePlay(); return; }
      var ck = e.target.closest('[data-bt-chk]'); if (ck) { batSt.state.active = api('battleAct', { op: 'toggleCheck', key: ck.getAttribute('data-bt-chk') }); renderBattlePlay(); return; }
      // 40k
      var bp = e.target.closest('[data-b40-p]'); if (bp) { batSt.state.active = api('battleAct', { op: 'setPrimary', p: Number(bp.getAttribute('data-b40-p')), r: b.round, val: Number(bp.getAttribute('data-v')) }); renderBattlePlay(); return; }
      var bs = e.target.closest('[data-b40-s]'); if (bs) { batSt.state.active = api('battleAct', { op: 'setSecondary', p: Number(bs.getAttribute('data-b40-s')), r: b.round, val: Number(bs.getAttribute('data-v')) }); renderBattlePlay(); return; }
      var bcp = e.target.closest('[data-b40-cp]'); if (bcp) { batSt.state.active = api('battleAct', { op: 'addCp', p: Number(bcp.getAttribute('data-b40-cp')), delta: Number(bcp.getAttribute('data-d')) }); renderBattlePlay(); return; }
      var brd = e.target.closest('[data-b40-rdy]'); if (brd) { batSt.state.active = api('battleAct', { op: 'toggleReady', p: Number(brd.getAttribute('data-b40-rdy')) }); renderBattlePlay(); return; }
      var bck = e.target.closest('[data-b40-chk]'); if (bck) { batSt.state.active = api('battleAct', { op: 'toggleCheck40k', p: Number(bck.getAttribute('data-p')), r: b.round, phase: bck.getAttribute('data-b40-chk') }); renderBattlePlay(); return; }
    };
  }

  function openDiceModal() {
    D().openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Кости судьбы</div><h3>Бросок кубиков</h3>' +
      '<div class="smart-chips" style="justify-content:center">' +
        [[1, 6, '1D6'], [2, 6, '2D6'], [3, 6, '3D6'], [6, 6, '6D6'], [10, 6, '10D6'], [1, 3, '1D3']].map(function (d) {
          return '<button class="btn btn-sm" data-roll="' + d[0] + 'x' + d[1] + '">' + d[2] + '</button>';
        }).join('') +
      '</div>' +
      '<div class="dice-tray" id="diceTray"><span style="color:var(--muted)">Нажмите кнопку для броска</span></div>' +
      '<div id="diceSum" style="text-align:center;margin-top:10px;font-family:var(--font-display);font-size:18px;color:var(--gold-2)"></div>' +
      '<div id="diceHist" style="margin-top:12px;font-size:12px;color:var(--muted);max-height:110px;overflow-y:auto"></div>', 'dice');
    var mr = document.getElementById('modalRoot');
    mr.onclick = function (e) {
      var rb = e.target.closest('[data-roll]');
      if (!rb) return;
      var parts = rb.getAttribute('data-roll').split('x');
      var n = Number(parts[0]), sides = Number(parts[1]), vals = [], sum = 0;
      for (var i = 0; i < n; i++) { var v = 1 + Math.floor(Math.random() * sides); vals.push(v); sum += v; }
      try { api('playSfx', { name: 'dice', vol: 0.8 }); } catch (err) { }
      $('#diceTray', mr).innerHTML = vals.map(function (v, idx) {
        return '<span class="die-box" style="animation-delay:' + (idx * 40) + 'ms">' + v + '</span>';
      }).join('');
      $('#diceSum', mr).textContent = 'Сумма: ' + sum + (n > 1 ? ('  ·  успехов 4+: ' + vals.filter(function (x) { return x >= 4; }).length) : '');
      diceLog.unshift(n + 'D' + sides + ': [' + vals.join(', ') + '] = ' + sum);
      if (diceLog.length > 8) diceLog.pop();
      $('#diceHist', mr).innerHTML = diceLog.map(function (x) { return '<div>• ' + esc(x) + '</div>'; }).join('');
    };
  }

  function openDuelModal(faction) {
    var data = { rules: '', items: [] };
    try { data = api('gambitsList', { faction: faction || '' }); } catch (e) { }
    D().openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Дуэль · Гамбиты</div><h3>Справочник гамбитов</h3>' +
      '<p style="font-size:12.5px;color:var(--text-dim);margin:0 0 12px">' + esc(data.rules) + '</p>' +
      '<div class="modal-list">' + (data.items || []).map(function (g) {
        return '<div class="modal-row" style="flex-direction:column;align-items:flex-start;cursor:default">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%"><b>' + esc(g.name) + '</b>' +
            '<div style="display:flex;align-items:center;gap:6px"><span class="badge-ok">' + (g.core ? 'Базовый' : esc(g.faction || 'Особый')) + '</span>' +
            '<button class="btn btn-xs btn-ghost" data-gambit-book="' + esc(g.name) + '" title="Найти гамбит в книге">📖 В книге</button></div></div>' +
          '<div style="font-size:12px;color:var(--gold);margin-top:2px">' + esc(g.summary) + '</div>' +
          '<div style="font-size:11.5px;color:var(--text-dim);margin-top:4px">' + esc(g.desc) + '</div>' +
        '</div>';
      }).join('') + '</div>', 'duel', true);
    var mr = document.getElementById('modalRoot');
    if (mr) mr.onclick = function (e) {
      var gb = e.target.closest('[data-gambit-book]');
      if (!gb) return;
      var q = gb.getAttribute('data-gambit-book');
      D().closeModal();
      openLibraryAt({ q: q });
    };
  }

  // ================================================================ 3. МОЯ КОЛЛЕКЦИЯ (3D ФЛИП)
  var miniSt = { tab: 'mine', q: '', faction: '', data: null, flipped: {}, optsCache: {} };

  function renderMinis() {
    try { miniSt.data = api('minisList'); } catch (e) { miniSt.data = { mine: [], shared: [], factions: [] }; }
    var root = deskApp(), d = miniSt.data;
    var mine = d.mine || [];
    var html = '<div class="scroll-page"><div class="page-inner">' +
      '<div class="list-hero"><div><h1>МОЯ КОЛЛЕКЦИЯ</h1>' +
        '<div class="list-hero-meta"><span class="pill-stat"><b>' + mine.length + '</b> ' + plural(mine.length, 'юнит', 'юнита', 'юнитов') + '</span></div></div>' +
        '<div class="list-hero-actions">' +
          '<button class="btn btn-gold btn-sm" id="mnAdd">+ Добавить юнит</button>' +
          '<button class="btn btn-sm" id="mnSmart">Умный ростер</button>' +
          '<button class="btn btn-ghost btn-sm" id="mnExport">Экспорт .lrcol</button>' +
          '<button class="btn btn-ghost btn-sm" id="mnImport">Импорт .lrcol</button>' +
        '</div></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:16px;flex-wrap:wrap">' +
        '<div class="smart-chips">' +
          '<button class="chip-btn' + (miniSt.tab === 'mine' ? ' active' : '') + '" data-mn-tab="mine">Мои (' + mine.length + ')</button>' +
          '<button class="chip-btn' + (miniSt.tab === 'shared' ? ' active' : '') + '" data-mn-tab="shared">Добавленные (' + (d.shared || []).length + ')</button>' +
        '</div>' +
        '<div class="search-wrap" style="max-width:300px"><input class="field field-sm" id="mnSearch" placeholder="Поиск миниатюры…" value="' + esc(miniSt.q) + '"></div>' +
      '</div>' +
      '<div id="mnBody"></div></div></div>';
    root.innerHTML = html;
    renderMinisGrid();

    $('#mnAdd', root).onclick = openMiniAddModal;
    $('#mnSmart', root).onclick = function () { D().goScreen('smart'); };
    $('#mnExport', root).onclick = function () { api('minisExport', { photos: true }); toast('Подготовка файла .lrcol…'); };
    $('#mnImport', root).onclick = function () { api('importFile'); };
    var sq = $('#mnSearch', root); sq.oninput = function () { miniSt.q = sq.value; renderMinisGrid(); };
    root.onclick = function (e) {
      var tb = e.target.closest('[data-mn-tab]'); if (tb) { miniSt.tab = tb.getAttribute('data-mn-tab'); renderMinis(); return; }
      var ph = e.target.closest('[data-mn-photo]'); if (ph) { e.stopPropagation(); api('minisPickPhoto', { id: ph.getAttribute('data-mn-photo') }); return; }
      var dl = e.target.closest('[data-mn-del]'); if (dl) { e.stopPropagation(); D().confirmModal('Удалить миниатюру?', 'Фото и карточка будут удалены.', 'Удалить', function () { api('minisRemove', { id: dl.getAttribute('data-mn-del') }); renderMinis(); }); return; }
      var ed = e.target.closest('[data-mn-edit]'); if (ed) { e.stopPropagation(); openMiniEditModal(ed.getAttribute('data-mn-edit')); return; }
      var ts = e.target.closest('[data-sh-smart]'); if (ts) { api('minisToggleSharedSmart', { id: ts.getAttribute('data-sh-smart') }); renderMinis(); return; }
      var ds = e.target.closest('[data-sh-del]'); if (ds) { api('minisRemoveShared', { id: ds.getAttribute('data-sh-del') }); renderMinis(); return; }
      var fc = e.target.closest('[data-mn-flip]');
      if (fc) {
        var id = fc.getAttribute('data-mn-flip');
        miniSt.flipped[id] = !miniSt.flipped[id];
        fc.classList.toggle('flipped', !!miniSt.flipped[id]);
        if (miniSt.flipped[id] && !miniSt.optsCache[id]) {
          try { miniSt.optsCache[id] = api('minisOptions', { id: id }); } catch (err) { }
          var bk = $('#mnBack_' + id, root);
          if (bk) bk.innerHTML = miniBackHtml(findMini(id));
        }
      }
    };
  }

  function findMini(id) {
    var d = miniSt.data || { mine: [], shared: [] };
    for (var i = 0; i < (d.mine || []).length; i++) if (d.mine[i].id === id) return d.mine[i];
    for (var j = 0; j < (d.shared || []).length; j++) {
      for (var k = 0; k < d.shared[j].units.length; k++) if (d.shared[j].units[k].id === id) return d.shared[j].units[k];
    }
    return null;
  }

  function miniBackHtml(u) {
    if (!u) return '';
    var op = miniSt.optsCache[u.id];
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-family:var(--font-display);color:var(--gold-2)">' + esc(u.name) + '</b><span style="font-size:11px;color:var(--muted)">↻ клик</span></div>' +
      (u.notes ? '<div style="font-size:12px;padding:7px 9px;border-radius:6px;background:rgba(0,0,0,.25);margin-bottom:8px">' + esc(u.notes) + '</div>' : '') +
      (op && op.models && op.models.length ? '<div style="font-size:11.5px;color:var(--gold);margin-bottom:4px">Состав: ' + esc(op.models.join(', ')) + '</div>' : '') +
      (op && op.gear && op.gear.length ? '<div style="font-size:11.5px;color:var(--text-dim);margin-bottom:8px">' + esc(op.gear.join(', ')) + '</div>' : '') +
      (u.rules && u.rules.length ? '<div style="font-size:11px;color:var(--muted);margin-bottom:8px"><b>Правила:</b> ' + esc(u.rules.slice(0, 6).join(', ')) + '</div>' : '') +
      '<div style="margin-top:auto;display:flex;gap:6px;flex-wrap:wrap">' +
        (miniSt.tab === 'mine' ? (
          '<button class="btn btn-xs" data-mn-photo="' + esc(u.id) + '">📷 Фото</button>' +
          '<button class="btn btn-xs" data-mn-edit="' + esc(u.id) + '">✎ Изменить</button>' +
          '<button class="btn btn-xs btn-danger" data-mn-del="' + esc(u.id) + '">Удалить</button>'
        ) : '') +
      '</div>';
  }

  function renderMinisGrid() {
    var body = $('#mnBody', deskApp()); if (!body) return;
    var q = (miniSt.q || '').toLowerCase();
    if (miniSt.tab === 'shared') {
      var sh = (miniSt.data.shared || []);
      if (!sh.length) { body.innerHTML = '<div class="empty-box"><img src="art/servoskull.png" alt=""><div><h3>Нет добавленных коллекций</h3><p>Импортируйте файл коллекции <b>.lrcol</b> от друга, чтобы видеть его армию и учитывать её в Умном ростере.</p></div></div>'; return; }
      body.innerHTML = sh.map(function (c) {
        return '<div class="smart-card"><h3><span>' + esc(c.title || c.owner || 'Коллекция') + ' (' + c.count + ' юн.)</span>' +
          '<div style="display:flex;gap:6px"><button class="chip-btn' + (c.smart ? ' active' : '') + '" data-sh-smart="' + esc(c.id) + '">В Умном ростере</button>' +
          '<button class="btn btn-xs btn-danger" data-sh-del="' + esc(c.id) + '">Удалить</button></div></h3>' +
          '<div class="minis-grid">' + c.units.map(miniCardHtml).join('') + '</div></div>';
      }).join('');
      return;
    }
    var list = (miniSt.data.mine || []).filter(function (u) {
      return !q || u.name.toLowerCase().indexOf(q) >= 0 || (u.short || '').toLowerCase().indexOf(q) >= 0;
    });
    if (!list.length) {
      body.innerHTML = '<div class="empty-box"><img src="art/servoskull.png" alt=""><div><h3>Коллекция пуста</h3><p>Добавьте миниатюры с вашей полки — они станут коллекционными карточками с 3D-переворотом, фото и характеристиками, а Умный ростер сможет собирать армию прямо из них.</p><button class="btn btn-gold btn-sm" id="mnEmptyAdd">+ Добавить первый юнит</button></div></div>';
      var ea = $('#mnEmptyAdd', body); if (ea) ea.onclick = openMiniAddModal;
      return;
    }
    body.innerHTML = '<div class="minis-grid">' + list.map(miniCardHtml).join('') + '</div>';
  }

  function miniCardHtml(u) {
    var art = u.photoUrl
      ? '<img src="' + esc(u.photoUrl) + '" alt="' + esc(u.name) + '">'
      : '<span class="fac-hex fac-hex-lg" style="--fac-accent:' + esc(u.accent) + ';--fac-trim:' + esc(u.trim) + '"><span>' + esc(u.numeral || initial(u.short)) + '</span></span>';
    var stats = (u.stats || []).slice(0, 6).map(function (st) {
      return '<div class="mini-stat">' + esc(st.k) + '<b>' + esc(st.v) + '</b></div>';
    }).join('');
    return '<div class="mini-flip-wrap' + (miniSt.flipped[u.id] ? ' flipped' : '') + '" data-mn-flip="' + esc(u.id) + '" style="--fac-accent:' + esc(u.accent) + ';--fac-trim:' + esc(u.trim) + '">' +
      '<div class="mini-flip-inner">' +
        '<div class="mini-card-face rarity-' + u.rarity + '">' +
          '<div class="mini-art">' + art + '<span class="mini-rarity-gem">' + esc(u.rarityName) + '</span></div>' +
          '<div style="font-family:var(--font-display);font-weight:700;font-size:14.5px;color:var(--gold-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(u.name) + '</div>' +
          '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-dim);margin-top:2px"><span>' + esc(u.short) + '</span><b style="color:var(--gold-2)">' + esc(u.ptsText) + ' оч. · ×' + u.units + '</b></div>' +
          '<div class="mini-stats-strip">' + stats + '</div>' +
        '</div>' +
        '<div class="mini-card-face mini-card-back rarity-' + u.rarity + '" id="mnBack_' + esc(u.id) + '">' + miniBackHtml(u) + '</div>' +
      '</div></div>';
  }

  function openMiniAddModal() {
    var facs = (miniSt.data && miniSt.data.factions) || [];
    var curCat = facs[0] ? facs[0].id : '';
    var catList = [];
    D().openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Моя коллекция</div><h3>Добавить миниатюру из каталога</h3>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">' +
        '<select class="field field-sm" id="maFac">' + facs.map(function (f) { return '<option value="' + esc(f.id) + '">' + esc(f.short) + '</option>'; }).join('') + '</select>' +
        '<input class="field field-sm" id="maQ" placeholder="Поиск юнита…">' +
      '</div><div class="modal-list" id="maList"></div>', 'miniadd', true);
    var mr = document.getElementById('modalRoot');
    function loadCat(cid) {
      curCat = cid;
      try { catList = api('minisCatalog', { cat: cid }); } catch (e) { catList = []; }
      draw($('#maQ', mr).value);
    }
    function draw(q) {
      q = (q || '').toLowerCase();
      var filt = catList.filter(function (x) { return !q || x.name.toLowerCase().indexOf(q) >= 0; }).slice(0, 100);
      $('#maList', mr).innerHTML = filt.map(function (u) {
        return '<button class="modal-row" data-ma-add="' + esc(u.entryId) + '" data-ma-name="' + esc(u.name) + '" data-ma-mod="' + u.models + '">' +
          '<div><b>' + esc(u.name) + '</b><div style="font-size:11.5px;color:var(--muted)">' + esc(u.slot) + ' · ' + u.models + ' мод.</div></div>' +
          '<span style="color:var(--gold-2);font-weight:700">' + esc(u.pts) + ' оч.</span></button>';
      }).join('');
    }
    $('#maFac', mr).onchange = function (e) { loadCat(e.target.value); };
    $('#maQ', mr).oninput = function (e) { draw(e.target.value); };
    $('#maList', mr).onclick = function (e) {
      var b = e.target.closest('[data-ma-add]'); if (!b) return;
      api('minisAdd', { cat: curCat, entryId: b.getAttribute('data-ma-add'), name: b.getAttribute('data-ma-name'), models: Number(b.getAttribute('data-ma-mod')) || 1 });
      D().closeModal();
      toast('Добавлено: ' + b.getAttribute('data-ma-name'));
      renderMinis();
    };
    if (curCat) loadCat(curCat);
  }

  function openMiniEditModal(id) {
    var u = findMini(id); if (!u) return;
    D().openModal(
      '<button class="modal-close" data-modal-close>✕</button>' +
      '<div class="modal-cap">Редактирование</div><h3>' + esc(u.name) + '</h3>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">' +
        '<div class="form-grp"><label class="form-lbl">Отрядов</label><input class="field field-sm" id="meUnits" type="number" min="1" value="' + u.units + '"></div>' +
        '<div class="form-grp"><label class="form-lbl">Моделей в отряде</label><input class="field field-sm" id="meMods" type="number" min="1" value="' + u.models + '"></div>' +
      '</div>' +
      '<div class="form-grp"><label class="form-lbl">Заметки</label><textarea class="field" id="meNotes" rows="3">' + esc(u.notes) + '</textarea></div>' +
      '<div class="modal-actions"><button class="btn btn-gold btn-sm" id="meSave">Сохранить</button></div>', 'miniedit');
    $('#meSave', document.getElementById('modalRoot')).onclick = function () {
      api('minisUpdate', { id: id, units: Number($('#meUnits').value) || 1, models: Number($('#meMods').value) || 1, notes: $('#meNotes').value });
      D().closeModal();
      renderMinis();
    };
  }

  // ================================================================ 4. БИБЛИОТЕКА ПРАВИЛ
  var libSt = { data: null, sys: '', q: '', bookFilter: '', hits: [], reader: null, zoom: 1.25, pendingOpen: null, searchTimer: 0 };

  function currentSysKey() {
    return document.body.classList.contains('sys40k') ? 'wh40k' : 'hh3';
  }

  function bookMetaById(id) {
    if (!libSt.data || !libSt.data.books) return null;
    for (var i = 0; i < libSt.data.books.length; i++) if (libSt.data.books[i].id === id) return libSt.data.books[i];
    return null;
  }

  function openLibraryAt(opts) {
    opts = opts || {};
    if (D() && D().currentScreen && D().currentScreen() !== 'library') {
      D().goScreen('library');
    }
    libSt.pendingOpen = opts;
    if (libSt.data && libSt.data.loaded && libSt.sys === currentSysKey()) {
      applyPendingLibOpen();
    } else {
      renderLibrary();
    }
  }

  function applyPendingLibOpen() {
    var opts = libSt.pendingOpen;
    if (!opts) return;
    libSt.pendingOpen = null;
    var q = (opts.q || '').trim();
    if (opts.bookId) {
      var bm = bookMetaById(opts.bookId);
      if (bm && bm.hasPdf) {
        openPdfBook(bm.id, opts.page || 0, opts.hits || null, q);
        return;
      }
      if (!q && bm) { libSt.bookFilter = bm.id; libSt.q = ''; libSt.reader = null; renderLibrary(); return; }
    }
    if (q) {
      libSt.reader = null;
      libSt.bookFilter = '';
      libSt.q = q;
      runLibSearch();
    }
    renderLibrary();
  }

  function runLibSearch() {
    var q = (libSt.q || '').trim();
    if (q.length < 2) { libSt.hits = []; return; }
    try { libSt.hits = (api('libSearch', { q: q, bookId: libSt.bookFilter }).hits) || []; }
    catch (e) { libSt.hits = []; }
  }

  function renderLibrary() {
    var root = deskApp();
    var sysKey = currentSysKey();
    if (libSt.sys && libSt.sys !== sysKey) {
      libSt.data = null;
      libSt.reader = null;
      libSt.bookFilter = '';
      libSt.hits = [];
    }
    libSt.sys = sysKey;

    if (!libSt.data || !libSt.data.loaded) {
      root.innerHTML = '<div class="smart-thinking" style="height:100%"><div class="cog-big"></div><h3>Индексация книг правил…</h3><p style="font-size:12.5px;color:var(--muted)">Загружаю поисковые индексы ' + (sysKey === 'wh40k' ? 'Warhammer 40,000' : 'Ереси Хоруса') + '</p></div>';
      try { api('libInit'); } catch (e) { }
      return;
    }

    var d = libSt.data, books = d.books || [];
    var totalPages = 0;
    books.forEach(function (b) { if (!b.custom) totalPages += (b.pages || 0); });
    var hasDl = books.some(function (b) { return !b.hasPdf && b.url; });

    var sideHtml = '<div class="col-head">' +
      '<div class="col-head-row"><span class="col-title">Книги (' + books.length + ')</span><span class="badge-ok">PDF: ' + d.loadedPdf + '</span></div>' +
      '<button class="btn btn-gold btn-sm" id="libPickBtn" style="width:100%">+ Загрузить PDF / ZIP</button>' +
      (sysKey === 'wh40k' && hasDl ? '<button class="btn btn-sm" id="libDlAllBtn" style="width:100%">Скачать бесплатные PDF</button>' : '') +
    '</div>' +
    '<div class="col-body">' +
      '<button class="lib-toc-row' + (!libSt.bookFilter && !libSt.reader ? ' active' : '') + '" id="libAllBooksBtn" style="margin-bottom:10px">' +
        '<span style="font-weight:700;color:var(--gold-2)">Все книги</span><span style="font-size:11px;color:var(--muted)">' + totalPages + ' стр.</span></button>' +
      books.map(function (b) {
        var active = libSt.bookFilter === b.id ? ' active' : '';
        return '<div class="lib-card' + active + '" data-lib-select="' + esc(b.id) + '" style="cursor:pointer">' +
          '<div style="font-weight:700;font-size:13px;color:var(--text)">' + esc(b.shortName || b.title) + '</div>' +
          '<div style="font-size:11px;color:var(--muted);margin:3px 0 8px">' + b.pages + ' стр. · ' + (b.hasPdf ? '<span style="color:var(--ok)">PDF загружен</span>' : 'Только индекс') + '</div>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap">' +
            (b.hasPdf ? '<button class="btn btn-xs btn-gold" data-lib-open="' + esc(b.id) + '" data-lib-pg="' + Math.max(0, b.lastPage) + '">Открыть</button>' : '') +
            (!b.hasPdf && b.url ? '<button class="btn btn-xs" data-lib-dl="' + esc(b.id) + '">Скачать PDF</button>' : '') +
            (b.hasPdf ? '<button class="btn btn-xs btn-danger" data-lib-drop="' + esc(b.id) + '" title="Удалить PDF из браузера">✕</button>' : '') +
          '</div></div>';
      }).join('') +
      ((d.bookmarks || []).length ? '<div class="form-lbl" style="margin:12px 0 6px">Закладки</div>' +
        d.bookmarks.map(function (bm) {
          return '<button class="modal-row" style="margin-bottom:5px;padding:7px 9px" data-lib-open="' + esc(bm.book) + '" data-lib-pg="' + bm.page + '">' +
            '<span style="font-size:12px">' + esc(bm.title || bm.book) + '</span><span class="badge-ok">стр. ' + (bm.page + 1) + '</span></button>';
        }).join('') : '') +
      '</div>';

    var mainHtml = '';
    if (libSt.reader) {
      var r = libSt.reader;
      var hitsBar = (r.hits && r.hits.length > 1)
        ? '<div class="pdf-hits-bar"><span>Совпадение ' + (r.hitIdx + 1) + ' / ' + r.hits.length + (r.q ? ' для «' + esc(r.q) + '»' : '') + '</span>' +
            '<button class="btn btn-xs" id="pdfHitPrev"' + (r.hitIdx <= 0 ? ' disabled' : '') + '>← Пред.</button>' +
            '<button class="btn btn-xs" id="pdfHitNext"' + (r.hitIdx >= r.hits.length - 1 ? ' disabled' : '') + '>След. →</button></div>'
        : '';
      mainHtml = '<div class="pdf-bar">' +
        '<div style="display:flex;align-items:center;gap:8px"><button class="btn btn-xs btn-ghost" id="pdfClose">← К поиску</button><b>' + esc(r.title) + '</b></div>' +
        '<div style="display:flex;align-items:center;gap:6px">' +
          '<button class="btn btn-xs" id="pdfPrev">←</button>' +
          '<span style="font-size:12.5px">Стр. ' + (r.page + 1) + ' / ' + r.pages + '</span>' +
          '<button class="btn btn-xs" id="pdfNext">→</button>' +
          '<button class="btn btn-xs" id="pdfZm">−</button><span>' + Math.round(libSt.zoom * 100) + '%</span><button class="btn btn-xs" id="pdfZp">+</button>' +
          '<button class="btn btn-xs" id="pdfMark">★ Закладка</button>' +
        '</div></div>' + hitsBar +
        '<div class="pdf-stage" id="pdfStage"><span style="color:var(--muted)">Загрузка страницы…</span></div>';
    } else {
      var activeBook = libSt.bookFilter ? bookMetaById(libSt.bookFilter) : null;
      var filtChip = activeBook
        ? '<button class="slot-filter-chip" id="libClearFilt">Только: ' + esc(activeBook.shortName || activeBook.title) + ' ✕</button>'
        : '';
      mainHtml = '<div class="col-head">' +
        '<div style="display:flex;gap:8px;align-items:center">' +
          '<input class="field field-sm" id="libQ" placeholder="' + (activeBook ? ('Поиск в «' + esc(activeBook.shortName || activeBook.title) + '»…') : 'Поиск по всем книгам правил (правило, юнит, оружие)…') + '" style="flex:1" value="' + esc(libSt.q) + '">' +
          (libSt.q ? '<button class="btn btn-sm btn-ghost" id="libClearQ" title="Очистить">✕</button>' : '') +
          '<button class="btn btn-gold btn-sm" id="libSearchBtn">Найти</button>' +
        '</div>' +
        (filtChip ? '<div>' + filtChip + '</div>' : '') +
      '</div>' +
      '<div class="col-body" id="libHits">' + renderLibMainBody(activeBook, books, totalPages, d) + '</div>';
    }

    root.innerHTML = '<div class="lib-layout"><aside class="lib-side">' + sideHtml + '</aside><section class="lib-main">' + mainHtml + '</section></div>';
    if (libSt.reader) drawPdfPage();

    var pk = $('#libPickBtn', root); if (pk) pk.onclick = function () { api('libPickFiles'); };
    var da = $('#libDlAllBtn', root);
    if (da) da.onclick = function () {
      var targets = books.filter(function (b) { return !b.hasPdf && b.url; });
      if (!targets.length) { toast('Все бесплатные PDF уже загружены'); return; }
      targets.forEach(function (b) { api('libDownload', { bookId: b.id }); });
    };
    var ab = $('#libAllBooksBtn', root);
    if (ab) ab.onclick = function () { libSt.bookFilter = ''; libSt.reader = null; runLibSearch(); renderLibrary(); };
    var cf = $('#libClearFilt', root);
    if (cf) cf.onclick = function () { libSt.bookFilter = ''; runLibSearch(); renderLibrary(); };
    var cq = $('#libClearQ', root);
    if (cq) cq.onclick = function () { libSt.q = ''; libSt.hits = []; renderLibrary(); };

    var sb = $('#libSearchBtn', root), sq = $('#libQ', root);
    if (sb && sq) {
      function doS() {
        libSt.q = sq.value;
        runLibSearch();
        var actB = libSt.bookFilter ? bookMetaById(libSt.bookFilter) : null;
        $('#libHits', root).innerHTML = renderLibMainBody(actB, books, totalPages, d);
      }
      sb.onclick = doS;
      sq.onkeydown = function (e) { if (e.key === 'Enter') { clearTimeout(libSt.searchTimer); doS(); } };
      sq.oninput = function () {
        clearTimeout(libSt.searchTimer);
        libSt.searchTimer = setTimeout(doS, 260);
      };
    }

    var pc = $('#pdfClose', root); if (pc) pc.onclick = function () { libSt.reader = null; renderLibrary(); };
    var pp = $('#pdfPrev', root); if (pp) pp.onclick = function () { if (libSt.reader.page > 0) { libSt.reader.page--; api('libRecordRecent', { bookId: libSt.reader.id, page: libSt.reader.page }); renderLibrary(); } };
    var pn = $('#pdfNext', root); if (pn) pn.onclick = function () { if (libSt.reader.page < libSt.reader.pages - 1) { libSt.reader.page++; api('libRecordRecent', { bookId: libSt.reader.id, page: libSt.reader.page }); renderLibrary(); } };
    var zm = $('#pdfZm', root); if (zm) zm.onclick = function () { libSt.zoom = Math.max(0.6, libSt.zoom - 0.2); renderLibrary(); };
    var zp = $('#pdfZp', root); if (zp) zp.onclick = function () { libSt.zoom = Math.min(2.6, libSt.zoom + 0.2); renderLibrary(); };
    var hp = $('#pdfHitPrev', root); if (hp) hp.onclick = function () { stepReaderHit(-1); };
    var hn = $('#pdfHitNext', root); if (hn) hn.onclick = function () { stepReaderHit(1); };
    var pm = $('#pdfMark', root); if (pm) pm.onclick = function () {
      var res = api('libBookmarkToggle', { bookId: libSt.reader.id, page: libSt.reader.page, title: libSt.reader.title });
      libSt.data.bookmarks = res.bookmarks;
      toast(res.on ? 'Закладка добавлена' : 'Закладка удалена');
      renderLibrary();
    };

    root.onclick = function (e) {
      var smp = e.target.closest('[data-lib-sample]');
      if (smp) { libSt.q = smp.getAttribute('data-lib-sample'); runLibSearch(); renderLibrary(); return; }
      var op = e.target.closest('[data-lib-open]');
      if (op) { e.stopPropagation(); openPdfBook(op.getAttribute('data-lib-open'), Number(op.getAttribute('data-lib-pg')) || 0, libSt.hits, libSt.q); return; }
      var dl = e.target.closest('[data-lib-dl]'); if (dl) { e.stopPropagation(); api('libDownload', { bookId: dl.getAttribute('data-lib-dl') }); return; }
      var dr = e.target.closest('[data-lib-drop]'); if (dr) { e.stopPropagation(); api('libDropBook', { bookId: dr.getAttribute('data-lib-drop') }); return; }
      var miss = e.target.closest('[data-lib-missing]');
      if (miss) {
        var bm = bookMetaById(miss.getAttribute('data-lib-missing'));
        if (bm && bm.url) api('libDownload', { bookId: bm.id });
        else api('libPickFiles');
        return;
      }
      var selCard = e.target.closest('[data-lib-select]');
      if (selCard) {
        libSt.bookFilter = selCard.getAttribute('data-lib-select');
        libSt.reader = null;
        runLibSearch();
        renderLibrary();
      }
    };
  }

  function stepReaderHit(delta) {
    var r = libSt.reader;
    if (!r || !r.hits || !r.hits.length) return;
    var ni = r.hitIdx + delta;
    if (ni < 0 || ni >= r.hits.length) return;
    var h = r.hits[ni];
    if (!h.hasPdf) { toast('Для этой книги PDF не загружен'); return; }
    openPdfBook(h.bookId, h.page, r.hits, r.q, ni);
  }

  function renderLibMainBody(activeBook, books, totalPages, d) {
    var pdf = renderPdfLibrary(activeBook, books, totalPages, d);
    if (currentSysKey() !== 'wh40k') return pdf;
    var text = (window.LRTEXT || {})['rules40-dec26.txt'];
    if (!text) return pdf;
    function norm(s) {
      return s.toLowerCase().replace(/[’']/g, '').replace(/[^a-zа-яё0-9]+/g, ' ').trim();
    }
    var query = norm(libSt.q || ''), groups = new Map(), count = 0;
    text.trim().split(/\r?\n/).forEach(function (line) {
      var row = line.split('\t');
      if (row.length !== 6 || (query && !norm(row.slice(0, 4).join(' ') + ' ' + row[5]).includes(query))) return;
      if (!groups.has(row[0])) groups.set(row[0], []);
      groups.get(row[0]).push(row);
      count++;
    });
    if (!count) return pdf;
    var html = '<details class="card" style="padding:14px;margin-bottom:12px"' + (query ? ' open' : '') + '>' +
      '<summary style="cursor:pointer;color:var(--gold-3);font-weight:bold">Правила, стратагемы и FAQ · 09.12.2026 · ' + count + '</summary>' +
      '<p style="color:var(--muted)">Поправки GW v1.7 имеют приоритет над PDF. Нажмите на название, чтобы открыть оригинал.</p>';
    groups.forEach(function (rows, faction) {
      html += '<details style="padding:6px 0"' + (query && count <= 12 ? ' open' : '') + '><summary style="cursor:pointer;font-weight:bold">' +
        esc(faction) + ' · ' + rows.length + '</summary>';
      rows.forEach(function (r) {
        html += '<div style="padding:10px 14px;line-height:1.5"><a style="color:var(--gold-3)" target="_blank" rel="noopener noreferrer" href="' +
          esc(r[4]) + '">' + esc(r[1] + ' · ' + r[2]) + ' ↗</a><br>' + esc(r[3]) + '</div>';
      });
      html += '</details>';
    });
    return html + '</details>' + pdf;
  }

  function renderPdfLibrary(activeBook, books, totalPages, d) {
    if ((libSt.q || '').trim().length >= 2) return renderLibHits();
    if (activeBook) {
      var toc = activeBook.toc || [];
      return '<div class="lib-card" style="margin-bottom:14px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<div><h3 style="margin:0;font-family:var(--font-display);font-size:17px;color:var(--gold-3)">' + esc(activeBook.title) + '</h3>' +
          '<div style="font-size:12px;color:var(--muted);margin-top:3px">' + activeBook.pages + ' стр. · ' + (activeBook.hasPdf ? '<span style="color:var(--ok)">PDF загружен в браузер</span>' : 'PDF не загружен — поиск работает по индексу') + '</div></div>' +
          '<div style="display:flex;gap:6px">' +
            (activeBook.hasPdf ? '<button class="btn btn-gold btn-sm" data-lib-open="' + esc(activeBook.id) + '" data-lib-pg="' + Math.max(0, activeBook.lastPage) + '">Открыть PDF</button>' :
              (activeBook.url ? '<button class="btn btn-gold btn-sm" data-lib-dl="' + esc(activeBook.id) + '">Скачать PDF</button>' : '<button class="btn btn-gold btn-sm" data-lib-missing="' + esc(activeBook.id) + '">Загрузить PDF</button>')) +
          '</div></div></div>' +
        (toc.length
          ? '<div class="form-lbl" style="margin:8px 0">Оглавление (' + toc.length + ')</div>' +
            toc.map(function (t) {
              return '<button class="lib-toc-row" ' + (activeBook.hasPdf ? ('data-lib-open="' + esc(activeBook.id) + '" data-lib-pg="' + t.page + '"') : ('data-lib-missing="' + esc(activeBook.id) + '"')) + '>' +
                '<span style="font-size:13px;color:var(--text)">' + esc(t.title) + '</span>' +
                '<span class="badge-ok">стр. ' + (t.page + 1) + '</span></button>';
            }).join('')
          : '<div style="padding:20px;color:var(--muted)">Для этой книги оглавление отсутствует — воспользуйтесь строкой поиска выше.</div>');
    }

    var samples = currentSysKey() === 'wh40k'
      ? ['Deep Strike', 'Lethal Hits', 'Devastating Wounds', 'Overwatch', 'Stealth', 'Lone Operative']
      : ['Reactions', 'Deep Strike', 'Challenges', 'Melta', 'Armourbane', 'Deflagrate'];
    var recents = d.recents || [];
    var recHtml = recents.length
      ? '<div class="form-lbl" style="margin:18px 0 8px">Недавние страницы</div>' + recents.map(function (rc) {
          var bm = bookMetaById(rc.book);
          return '<button class="lib-toc-row" data-lib-open="' + esc(rc.book) + '" data-lib-pg="' + rc.page + '">' +
            '<span>' + esc(bm ? (bm.shortName || bm.title) : rc.book) + '</span><span class="badge-ok">стр. ' + (rc.page + 1) + '</span></button>';
        }).join('')
      : '';

    return '<div class="lib-card" style="padding:18px 20px;margin-bottom:14px">' +
      '<h3 style="margin:0 0 6px;font-family:var(--font-display);font-size:17px;color:var(--gold-3)">Полка библиотеки правил</h3>' +
      '<p style="margin:0;font-size:13px;color:var(--text-dim);line-height:1.5">Поиск работает <b>сразу по всем ' + books.length + ' книгам (' + totalPages + ' стр.)</b> — в индексах уже есть номера страниц и сниппеты. ' +
      'Чтобы открывать сами страницы PDF, загрузите ваши файлы кнопкой «+ Загрузить PDF / ZIP» слева (они хранятся локально в IndexedDB браузера).</p>' +
      '<div class="form-lbl" style="margin:14px 0 6px">Примеры поиска</div>' +
      '<div class="lib-sample-chips">' + samples.map(function (s) {
        return '<button class="chip-btn" data-lib-sample="' + esc(s) + '">' + esc(s) + '</button>';
      }).join('') + '</div></div>' + recHtml;
  }

  function renderLibHits() {
    if (!libSt.q) return '';
    if (!libSt.hits.length) return '<div style="padding:40px;text-align:center;color:var(--muted)">По запросу «' + esc(libSt.q) + '» совпадений не найдено. Попробуйте короче или английский термин.</div>';
    var qEsc = libSt.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var re = new RegExp('(' + qEsc + ')', 'gi');
    return '<div style="font-size:11.5px;color:var(--gold);margin-bottom:10px;text-transform:uppercase;letter-spacing:.08em">Найдено: ' + libSt.hits.length + '</div>' +
      libSt.hits.map(function (h) {
        var snip = esc(h.snippet || '').replace(re, '<mark>$1</mark>');
        return '<div class="lib-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">' +
          '<div><b style="color:var(--gold-2)">' + (h.heading ? '⚜ ' : '') + esc(h.bookTitle) + ' · стр. ' + (h.page + 1) + '</b>' +
          (h.section ? '<span style="font-size:11.5px;color:var(--muted);margin-left:8px">' + esc(h.section) + '</span>' : '') + '</div>' +
          (h.hasPdf
            ? '<button class="btn btn-xs btn-gold" data-lib-open="' + esc(h.bookId) + '" data-lib-pg="' + h.page + '">📖 Открыть стр. ' + (h.page + 1) + '</button>'
            : '<button class="btn btn-xs btn-ghost" data-lib-missing="' + esc(h.bookId) + '">' + (h.url ? 'Скачать PDF' : 'Загрузить PDF') + '</button>') +
        '</div><div style="font-size:12.5px;color:var(--text-dim);line-height:1.45">' + snip + '</div></div>';
      }).join('');
  }

  function openPdfBook(id, page, hits, q, hitIdx) {
    if (!window.lrBooks) { toast('Модуль PDF недоступен'); return; }
    var meta = bookMetaById(id);
    var pdfHits = (hits && hits.length) ? hits.filter(function (h) { return h.bookId === id || h.hasPdf; }) : [];
    var idx = hitIdx !== undefined ? hitIdx : 0;
    if (hitIdx === undefined && pdfHits.length) {
      for (var i = 0; i < pdfHits.length; i++) if (pdfHits[i].bookId === id && pdfHits[i].page === page) { idx = i; break; }
    }
    libSt.reader = {
      id: id, title: meta ? (meta.shortName || meta.title) : id,
      pages: (meta && meta.pages) || 1, page: Math.max(0, page),
      hits: pdfHits, hitIdx: idx, q: q || '', fallbackUrl: null
    };
    api('libRecordRecent', { bookId: id, page: libSt.reader.page });
    renderLibrary();
    window.lrBooks.open(id, function (res) {
      if (!libSt.reader || libSt.reader.id !== id) return;
      if (String(res).indexOf('ERR:') === 0) {
        // Фоллбэк: встроенный просмотр PDF браузером через blob URL
        if (window.lrBooks.blobUrl) {
          window.lrBooks.blobUrl(id, function (u) {
            if (!libSt.reader || libSt.reader.id !== id) return;
            if (String(u).indexOf('ERR:') === 0) { toast(String(res).slice(4)); return; }
            libSt.reader.fallbackUrl = u;
            drawPdfPage();
          });
        } else {
          toast(String(res).slice(4));
        }
        return;
      }
      libSt.reader.pages = Number(res) || libSt.reader.pages;
      drawPdfPage();
    });
  }

  function drawPdfPage() {
    var stage = $('#pdfStage', deskApp()); if (!stage || !libSt.reader || !window.lrBooks) return;
    if (libSt.reader.fallbackUrl) {
      stage.innerHTML = '<iframe src="' + esc(libSt.reader.fallbackUrl) + '#page=' + (libSt.reader.page + 1) + '" title="PDF"></iframe>';
      return;
    }
    var w = Math.max(600, Math.round(780 * libSt.zoom));
    window.lrBooks.render(libSt.reader.id, libSt.reader.page, 0, w, 1, 0, 0, 0, 0, function (pw, ph, cv) {
      var st = $('#pdfStage', deskApp());
      if (!st) return;
      if (!cv) {
        if (window.lrBooks.blobUrl && libSt.reader) {
          window.lrBooks.blobUrl(libSt.reader.id, function (u) {
            if (!st || String(u).indexOf('ERR:') === 0) {
              if (st) st.innerHTML = '<span style="color:var(--bad)">Не удалось отрисовать страницу</span>';
              return;
            }
            st.innerHTML = '<iframe src="' + esc(u) + '#page=' + (libSt.reader.page + 1) + '" title="PDF"></iframe>';
          });
        } else {
          st.innerHTML = '<span style="color:var(--bad)">Не удалось отрисовать страницу</span>';
        }
        return;
      }
      st.innerHTML = '';
      st.appendChild(cv);
    });
  }

  // ================================================================ 5. ВЕСТИ ЕРЕСИ
  var newsSt = { data: null, src: '' };

  function renderNews() {
    try { newsSt.data = api('newsGet'); } catch (e) { newsSt.data = { items: [], busy: false }; }
    var root = deskApp(), d = newsSt.data, items = d.items || [];
    var sources = [], seen = {};
    items.forEach(function (it) { if (it.source && !seen[it.source]) { seen[it.source] = 1; sources.push(it.source); } });
    var filt = newsSt.src ? items.filter(function (it) { return it.source === newsSt.src; }) : items;

    root.innerHTML = '<div class="scroll-page"><div class="page-inner">' +
      '<div class="list-hero"><div><h1>ВЕСТИ ЕРЕСИ</h1><div class="list-hero-meta">' + (items.length ? (items.length + ' публикаций из лент сообщества') : 'Новости Warhammer и сообщества') + '</div></div>' +
        '<div class="list-hero-actions">' +
          (items.length ? '<button class="btn btn-sm" id="nwSpeak">🔊 Зачитать главную</button>' : '') +
          '<button class="btn btn-gold btn-sm" id="nwRefresh"' + (d.busy ? ' disabled' : '') + '>' + (d.busy ? 'Обновляем…' : '↻ Обновить') + '</button>' +
        '</div></div>' +
      (sources.length ? '<div class="smart-chips" style="margin-bottom:16px"><button class="chip-btn' + (!newsSt.src ? ' active' : '') + '" data-nw-src="">Все (' + items.length + ')</button>' +
        sources.map(function (s) { return '<button class="chip-btn' + (newsSt.src === s ? ' active' : '') + '" data-nw-src="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>' : '') +
      (filt.length ? '<div class="news-grid">' + filt.map(function (it) {
        return '<article class="news-card">' +
          (it.img ? '<img class="news-img" src="' + esc(it.img) + '" alt="" loading="lazy" onload="if(this.naturalWidth<24)this.style.display=\'none\'" onerror="this.style.display=\'none\'">' : '') +
          '<div class="news-body">' +
            '<div class="news-meta"><span>' + esc(decodeEntities(it.source)) + '</span><span>' + esc(it.dateStr || '') + '</span></div>' +
            '<h3 class="news-title">' + esc(decodeEntities(it.title)) + '</h3>' +
            '<p class="news-text">' + esc(decodeEntities(it.text || '')) + '</p>' +
            (it.link ? '<a class="btn btn-sm btn-ghost" href="' + esc(it.link) + '" target="_blank" rel="noopener">Читать статью →</a>' : '') +
          '</div></article>';
      }).join('') + '</div>' : '<div class="empty-box"><img src="art/servoskull.png" alt=""><div><h3>Лента пока пуста</h3><p>Нажмите «Обновить», чтобы загрузить свежие вести через прокси-сервер сообщества.</p><button class="btn btn-gold btn-sm" id="nwEmptyRef">↻ Загрузить новости</button></div></div>') +
      '</div></div>';

    var rf = $('#nwRefresh', root), er = $('#nwEmptyRef', root), sp = $('#nwSpeak', root);
    if (rf) rf.onclick = function () { newsSt.data.busy = true; renderNews(); api('newsRefresh', { force: true }); };
    if (er) er.onclick = function () { newsSt.data.busy = true; renderNews(); api('newsRefresh', { force: true }); };
    if (sp) sp.onclick = function () { api('newsSpeakTop'); toast('Зачитываю главную весть…'); };
    root.onclick = function (e) {
      var b = e.target.closest('[data-nw-src]'); if (b) { newsSt.src = b.getAttribute('data-nw-src'); renderNews(); }
    };
    if (!items.length && !d.busy) {
      try { api('newsRefresh', { force: false }); } catch (e) { }
    }
  }

  // ================================================================ события из Java
  window.lrDeskEvent = function (ev, json) {
    var data = null;
    try { data = json ? JSON.parse(json) : null; } catch (e) { return; }
    if (ev === 'smartResult') {
      smartSt.busy = false;
      if (data && data.err) toast(data.err);
      else smartSt.result = data;
      if (D().currentScreen() === 'smart') renderSmart();
    } else if (ev === 'improveResult') {
      improveSt.busy = false;
      improveSt.result = data;
      if (D().currentScreen() === 'improve') renderImprove();
    } else if (ev === 'minisUpdated') {
      miniSt.data = data;
      if (D().currentScreen() === 'minis') renderMinis();
    } else if (ev === 'libReady') {
      libSt.data = data;
      if (libSt.pendingOpen) { applyPendingLibOpen(); return; }
      if (D().currentScreen() === 'library') renderLibrary();
    } else if (ev === 'libLookupResult') {
      if (D() && D().onLibLookup) D().onLibLookup(data);
    } else if (ev === 'unitPhotoUpdated') {
      if (D() && D().onUnitPhoto) D().onUnitPhoto(data);
    } else if (ev === 'libPickProgress' || ev === 'libPickDone') {
      if (data && data.msg) toast(data.msg);
    } else if (ev === 'newsLoaded') {
      newsSt.data = data;
      if (D().currentScreen() === 'news') renderNews();
    } else if (ev === 'sync') {
      if (D() && D().onSync) D().onSync(data);
      if (data && data.changed) {
        var cur = D() && D().currentScreen ? D().currentScreen() : '';
        if (cur === 'minis') renderMinis();
        else if (cur === 'battle') renderBattle();
      }
    }
  };

  window.LR_SCREENS = {
    smart: renderSmart,
    improve: renderImprove,
    battle: renderBattle,
    minis: renderMinis,
    library: renderLibrary,
    openLibraryAt: openLibraryAt,
    news: renderNews
  };
})();
