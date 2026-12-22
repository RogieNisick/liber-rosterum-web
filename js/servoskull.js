/* Liber Rosterum — Живой фон (Когитатор / Зимний Скрипторий Империума),
   интерактивный Сервочереп-питомец и 30-секундный Idle-режим Shrine (как в мобильной версии).
   Работает строго при window.LR_IS_DESKTOP. */
(function () {
  'use strict';
  if (!window.LR_IS_DESKTOP) return;

  var IDLE_MS = 30000;
  var POS_KEY = 'lr_skull_pos';
  var TOYS = ['toy_tree', 'toy_gift', 'toy_snowman', 'toy_lantern', 'toy_bauble_red', 'toy_bauble_blue', 'toy_bell', 'toy_candy'];
  var TOY_GLOW = {
    toy_lantern: 'rgba(255,210,116,0.40)',
    toy_tree: 'rgba(255,208,120,0.28)',
    toy_bauble_red: 'rgba(255,94,94,0.22)',
    toy_bauble_blue: 'rgba(120,212,255,0.22)'
  };

  var bgCanvas = document.getElementById('bgCanvas');
  var shrineCanvas = document.getElementById('shrineCanvas');
  var pet = document.getElementById('servoPet');
  var spImg = document.getElementById('spImg');
  var bubble = document.getElementById('servoBubble');
  var garland = document.getElementById('nyGarland');
  if (!bgCanvas || !shrineCanvas || !pet) return;

  var bgCtx = bgCanvas.getContext('2d');
  var shCtx = shrineCanvas.getContext('2d');
  var staticBgCanvas = document.createElement('canvas');
  var staticBgCtx = staticBgCanvas.getContext('2d');
  var staticBgKey = '';
  var crystalSprites = {};
  var shrineCleared = false;
  var BG_STEP = 36;
  var lastBgAt = 0;

  var imgs = {};
  function preload(name, src) {
    var im = new Image();
    im.onload = function () { imgs[name] = im; };
    im.src = src;
  }
  preload('servoskull', 'art/servoskull.png');
  preload('servoskull_ny', 'art/servoskull_ny.png');
  preload('candle', 'art/candle.png');
  preload('candle_stand', 'art/candle_stand.png');
  TOYS.forEach(function (t) { preload(t, 'art/' + t + '.png'); });

  function isNewYear() { return document.body.classList.contains('newyear'); }
  function isLight() { return document.body.classList.contains('light'); }
  function is40k() { return document.body.classList.contains('sys40k'); }
  function skullImg() { return isNewYear() ? (imgs.servoskull_ny || imgs.servoskull) : imgs.servoskull; }

  // ================================================================ гирлянда под топбаром
  function buildGarland() {
    if (!garland) return;
    var count = Math.max(18, Math.floor(window.innerWidth / 44));
    var colors = ['#ffd068', '#ff5f57', '#6ecbff', '#58e29b', '#ff9f43'];
    var h = '';
    for (var i = 0; i < count; i++) {
      var col = colors[i % colors.length];
      var d = (i * 0.27) % 2.4;
      h += '<span class="ny-bulb" style="--bc:' + col + ';--bd:' + d.toFixed(2) + 's"></span>';
    }
    garland.innerHTML = h;
  }
  buildGarland();

  // ================================================================ фоновый холст (Когитатор / Новый год / Пергамент)
  var W = window.innerWidth, H = window.innerHeight, DPR = Math.min(window.devicePixelRatio || 1, 2);
  var flakes = [], farFlakes = [], stars = [], motes = [];

  function seedParticles() {
    stars = [];
    for (var i = 0; i < 48; i++) {
      stars.push({ x: Math.random(), y: 0.02 + Math.random() * 0.48, r: 0.7 + Math.random() * 1.6, p: Math.random() * 6.28 });
    }
    farFlakes = [];
    for (i = 0; i < 42; i++) {
      farFlakes.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 1.6, v: 12 + Math.random() * 16, p: Math.random() * 6.28, sw: 6 + Math.random() * 8, a: 0.22 + Math.random() * 0.3 });
    }
    flakes = [];
    for (i = 0; i < 28; i++) {
      flakes.push({
        x: Math.random(), y: Math.random(), sz: 6.5 + Math.random() * 7.5, v: 22 + Math.random() * 20,
        p: Math.random() * 6.28, sw: 10 + Math.random() * 14, rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.8,
        a: 0.38 + Math.random() * 0.42, blue: Math.random() < 0.38
      });
    }
    motes = [];
    for (i = 0; i < 32; i++) {
      motes.push({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random() * 1.3, p: Math.random() * 6.28 });
    }
  }
  seedParticles();

  function resizeCanvases() {
    W = window.innerWidth; H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    bgCanvas.width = Math.round(W * DPR); bgCanvas.height = Math.round(H * DPR);
    bgCanvas.style.width = W + 'px'; bgCanvas.style.height = H + 'px';
    shrineCanvas.width = Math.round(W * DPR); shrineCanvas.height = Math.round(H * DPR);
    shrineCanvas.style.width = W + 'px'; shrineCanvas.style.height = H + 'px';
    buildGarland();
    clampPet();
  }
  window.addEventListener('resize', resizeCanvases);

  function drawCrystalFlake(ctx, x, y, r, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(0.9, r * 0.13);
    ctx.lineCap = 'round';
    for (var i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      var b1 = -r * 0.62, b2 = -r * 0.38;
      ctx.moveTo(0, b1); ctx.lineTo(-r * 0.24, b1 - r * 0.18);
      ctx.moveTo(0, b1); ctx.lineTo(r * 0.24, b1 - r * 0.18);
      ctx.moveTo(0, b2); ctx.lineTo(-r * 0.16, b2 - r * 0.12);
      ctx.moveTo(0, b2); ctx.lineTo(r * 0.16, b2 - r * 0.12);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }

  function drawGothicArches(ctx, stroke, w, h) {
    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    var n = w > 1500 ? 5 : 3;
    var aw = w / n;
    for (var i = 0; i < n; i++) {
      var l = i * aw + 22, r = (i + 1) * aw - 22, top = h * 0.14, mid = (l + r) / 2;
      ctx.beginPath();
      ctx.moveTo(l, h * 0.86);
      ctx.lineTo(l, top + aw * 0.34);
      ctx.quadraticCurveTo(l, top, mid, top - aw * 0.11);
      ctx.quadraticCurveTo(r, top, r, top + aw * 0.34);
      ctx.lineTo(r, h * 0.86);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(mid, top - aw * 0.08);
      ctx.lineTo(mid, h * 0.86);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEdgeCandle(ctx, cx, baseY, ch, t, phase) {
    var cd = imgs.candle;
    var cw = cd ? (ch * cd.naturalWidth / Math.max(1, cd.naturalHeight)) : ch * 0.32;
    var fy = baseY - ch * 0.89;
    var fl = 0.9 + 0.06 * Math.sin(t * 7 + phase) + 0.04 * Math.sin(t * 17 + phase * 2);
    var rg = ctx.createRadialGradient(cx, fy, 1, cx, fy, ch * 0.82);
    rg.addColorStop(0, 'rgba(255,186,90,' + (0.34 * fl).toFixed(3) + ')');
    rg.addColorStop(0.45, 'rgba(255,140,48,' + (0.10 * fl).toFixed(3) + ')');
    rg.addColorStop(1, 'rgba(255,140,48,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(cx, fy, ch * 0.82, 0, Math.PI * 2); ctx.fill();
    if (cd) ctx.drawImage(cd, cx - cw / 2, baseY - ch, cw, ch);
    var core = ctx.createRadialGradient(cx, fy, 0, cx, fy, ch * 0.11);
    core.addColorStop(0, 'rgba(255,235,175,' + (0.72 * fl).toFixed(3) + ')');
    core.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, fy, ch * 0.11, 0, Math.PI * 2); ctx.fill();
  }

  function drawWinterPineCorner(ctx, x0, y0, size, left) {
    ctx.save();
    ctx.translate(x0, y0);
    if (!left) ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(13,44,31,0.52)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size, 0);
    ctx.lineTo(size * 0.72, size * 0.16);
    ctx.lineTo(size * 0.82, size * 0.24);
    ctx.lineTo(size * 0.44, size * 0.34);
    ctx.lineTo(size * 0.50, size * 0.45);
    ctx.lineTo(size * 0.18, size * 0.56);
    ctx.lineTo(0, size * 0.72);
    ctx.closePath();
    ctx.fill();
    // снежная кромка
    ctx.strokeStyle = 'rgba(225,242,255,0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawWinterHorizon(ctx, w, h) {
    ctx.save();
    // дальние холмы в снегу
    var g = ctx.createLinearGradient(0, h * 0.78, 0, h);
    g.addColorStop(0, 'rgba(16,32,46,0.55)');
    g.addColorStop(1, 'rgba(7,14,22,0.92)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.87);
    ctx.quadraticCurveTo(w * 0.22, h * 0.80, w * 0.48, h * 0.86);
    ctx.quadraticCurveTo(w * 0.76, h * 0.91, w, h * 0.83);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    // силуэты ёлок
    ctx.fillStyle = 'rgba(10,24,34,0.75)';
    var step = 62;
    for (var x = 20; x < w; x += step) {
      var th = 28 + Math.sin(x * 0.13) * 14 + (x % 3 === 0 ? 12 : 0);
      var by = h * 0.90 + Math.sin(x * 0.008) * 12;
      ctx.beginPath();
      ctx.moveTo(x, by - th);
      ctx.lineTo(x - th * 0.34, by);
      ctx.lineTo(x + th * 0.34, by);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function crystalSprite(color) {
    if (crystalSprites[color]) return crystalSprites[color];
    var sz = 48;
    var c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    var x = c.getContext('2d');
    var r = 18;
    x.save();
    x.translate(sz / 2, sz / 2);
    x.strokeStyle = color;
    x.lineWidth = Math.max(1.2, r * 0.13);
    x.lineCap = 'round';
    for (var i = 0; i < 6; i++) {
      x.beginPath();
      x.moveTo(0, 0); x.lineTo(0, -r);
      var b1 = -r * 0.62, b2 = -r * 0.38;
      x.moveTo(0, b1); x.lineTo(-r * 0.24, b1 - r * 0.18);
      x.moveTo(0, b1); x.lineTo(r * 0.24, b1 - r * 0.18);
      x.moveTo(0, b2); x.lineTo(-r * 0.16, b2 - r * 0.12);
      x.moveTo(0, b2); x.lineTo(r * 0.16, b2 - r * 0.12);
      x.stroke();
      x.rotate(Math.PI / 3);
    }
    x.restore();
    crystalSprites[color] = c;
    return c;
  }

  function buildStaticBg(ny, light, w40) {
    staticBgCanvas.width = Math.max(1, Math.round(W * DPR));
    staticBgCanvas.height = Math.max(1, Math.round(H * DPR));
    var ctx = staticBgCtx;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (light && !ny) {
      var lg = ctx.createLinearGradient(0, 0, W * 0.4, H);
      lg.addColorStop(0, '#f2e5c4'); lg.addColorStop(0.55, '#e5d2a5'); lg.addColorStop(1, '#d8be89');
      ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
      drawGothicArches(ctx, 'rgba(110,70,25,0.06)', W, H);
      var lv = ctx.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.3, W / 2, H * 0.48, Math.max(W, H) * 0.72);
      lv.addColorStop(0, 'rgba(0,0,0,0)'); lv.addColorStop(1, 'rgba(58,32,10,0.34)');
      ctx.fillStyle = lv; ctx.fillRect(0, 0, W, H);
    } else if (ny) {
      var ng = ctx.createLinearGradient(0, 0, 0, H);
      if (light) {
        ng.addColorStop(0, '#cfe0f0'); ng.addColorStop(0.5, '#dde8f2'); ng.addColorStop(1, '#e8eef5');
      } else {
        ng.addColorStop(0, '#050b16'); ng.addColorStop(0.28, '#0a1628'); ng.addColorStop(0.60, '#0e2130'); ng.addColorStop(0.84, '#12232b'); ng.addColorStop(1, '#1a1614');
      }
      ctx.fillStyle = ng; ctx.fillRect(0, 0, W, H);
      if (!light) {
        var mx = W * 0.84, my = H * 0.16;
        var mg = ctx.createRadialGradient(mx, my, 4, mx, my, 170);
        mg.addColorStop(0, 'rgba(210,234,255,0.22)'); mg.addColorStop(1, 'rgba(210,234,255,0)');
        ctx.fillStyle = mg; ctx.fillRect(mx - 170, my - 170, 340, 340);
        ctx.fillStyle = 'rgba(236,245,255,0.75)';
        ctx.beginPath(); ctx.arc(mx, my, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#091527';
        ctx.beginPath(); ctx.arc(mx - 6, my - 3, 13.5, 0, Math.PI * 2); ctx.fill();
        drawGothicArches(ctx, 'rgba(184,220,255,0.06)', W, H);
        drawWinterHorizon(ctx, W, H);
        drawWinterPineCorner(ctx, W, 50, 145, false);
      }
    } else {
      var cg = ctx.createLinearGradient(0, 0, 0, H);
      if (w40) {
        cg.addColorStop(0, '#0d1520'); cg.addColorStop(0.55, '#090f17'); cg.addColorStop(1, '#06090e');
      } else {
        cg.addColorStop(0, '#0e1711'); cg.addColorStop(0.55, '#0a110c'); cg.addColorStop(1, '#060906');
      }
      ctx.fillStyle = cg; ctx.fillRect(0, 0, W, H);
      var topG = ctx.createRadialGradient(W * 0.55, -H * 0.06, 20, W * 0.55, -H * 0.06, H * 0.62);
      topG.addColorStop(0, w40 ? 'rgba(92,158,224,0.16)' : 'rgba(207,168,91,0.14)');
      topG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topG; ctx.fillRect(0, 0, W, H);
      var botG = ctx.createRadialGradient(W * 0.55, H * 1.04, 10, W * 0.55, H * 1.04, H * 0.45);
      botG.addColorStop(0, 'rgba(224,138,48,0.16)'); botG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = botG; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = w40 ? 'rgba(130,190,245,0.025)' : 'rgba(155,229,138,0.025)';
      for (var gx = 0; gx < W; gx += 42) ctx.fillRect(gx, 0, 1, H);
      for (var gy = 0; gy < H; gy += 42) ctx.fillRect(0, gy, W, 1);
      drawGothicArches(ctx, w40 ? 'rgba(130,190,245,0.055)' : 'rgba(155,229,138,0.05)', W, H);
    }
    staticBgKey = W + ':' + H + ':' + DPR + ':' + (ny ? 1 : 0) + ':' + (light ? 1 : 0) + ':' + (w40 ? 1 : 0);
  }

  function renderBg(t, dt) {
    var ny = isNewYear(), light = isLight(), w40 = is40k();
    var key = W + ':' + H + ':' + DPR + ':' + (ny ? 1 : 0) + ':' + (light ? 1 : 0) + ':' + (w40 ? 1 : 0);
    var rebuilt = false;
    if (staticBgKey !== key) { buildStaticBg(ny, light, w40); rebuilt = true; }
    if (light && !ny && !rebuilt) return;

    var ctx = bgCtx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(staticBgCanvas, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (light && !ny) return;

    if (ny) {
      if (!light) {
        var au = ctx.createRadialGradient(W * 0.35 + Math.sin(t * 0.25) * 90, H * 0.16, 10, W * 0.35, H * 0.16, W * 0.42);
        au.addColorStop(0, 'rgba(105,215,245,0.10)'); au.addColorStop(0.5, 'rgba(95,210,165,0.05)'); au.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = au; ctx.fillRect(0, 0, W, H);
        for (var i = 0; i < stars.length; i++) {
          var st = stars[i];
          var sa = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.9 + st.p));
          ctx.fillStyle = 'rgba(230,244,255,' + sa.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2); ctx.fill();
        }
        drawEdgeCandle(ctx, 270, H, 118, t, 1.1);
        drawEdgeCandle(ctx, W - 46, H, 128, t, 2.9);
      }

      for (var f = 0; f < farFlakes.length; f++) {
        var ff = farFlakes[f];
        ff.y += (ff.v * dt) / H;
        if (ff.y > 1.03) { ff.y = -0.03; ff.x = Math.random(); }
        var fx = ff.x * W + Math.sin(t * 0.9 + ff.p) * ff.sw;
        ctx.fillStyle = light ? 'rgba(120,155,190,' + (ff.a * 0.7).toFixed(3) + ')' : 'rgba(235,246,255,' + ff.a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(fx, ff.y * H, ff.r, 0, Math.PI * 2); ctx.fill();
      }
      for (var k = 0; k < flakes.length; k++) {
        var fl = flakes[k];
        fl.y += (fl.v * dt) / H;
        fl.rot += fl.spin * dt;
        if (fl.y > 1.05) { fl.y = -0.05; fl.x = Math.random(); }
        var xk = fl.x * W + Math.sin(t * 0.7 + fl.p) * fl.sw;
        var col = fl.blue ? (light ? '#6e9ec9' : '#c6e6ff') : (light ? '#9eb8d0' : '#f4f9ff');
        var sp = crystalSprite(col);
        var dsz = fl.sz * (48 / 18);
        ctx.save();
        ctx.translate(xk, fl.y * H);
        ctx.rotate(fl.rot);
        ctx.globalAlpha = light ? fl.a * 0.75 : fl.a;
        ctx.drawImage(sp, -dsz / 2, -dsz / 2, dsz, dsz);
        ctx.restore();
      }
      return;
    }

    var by = ((t * 0.055) % 1) * H;
    var sg = ctx.createLinearGradient(0, by - 46, 0, by + 6);
    sg.addColorStop(0, 'rgba(155,229,138,0)');
    sg.addColorStop(1, w40 ? 'rgba(130,195,250,0.045)' : 'rgba(155,229,138,0.045)');
    ctx.fillStyle = sg; ctx.fillRect(0, by - 46, W, 52);

    for (var m = 0; m < motes.length; m++) {
      var mt = motes[m];
      var my2 = (mt.y - t * 0.011 * mt.s) % 1;
      if (my2 < 0) my2 += 1;
      var mx2 = mt.x + Math.sin(t * 0.35 + mt.p) * 0.012;
      var ma = 0.14 + 0.20 * (0.5 + 0.5 * Math.sin(t * 1.4 + mt.p));
      ctx.fillStyle = 'rgba(232,216,168,' + ma.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(mx2 * W, my2 * H, 0.7 + mt.s * 0.9, 0, Math.PI * 2); ctx.fill();
    }

    drawEdgeCandle(ctx, 270, H, 112, t, 0.6);
    drawEdgeCandle(ctx, W - 46, H, 126, t, 2.3);
  }

  // ================================================================ Сервочереп-питомец (drag, click -> Settings, bubble)
  var pos = { x: W - 155, y: H - 195 };
  try {
    var saved = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
    if (saved && isFinite(saved.x) && isFinite(saved.y)) pos = saved;
  } catch (e) { }

  function clampPet() {
    var minX = 16, maxX = Math.max(minX, W - 139);
    var minY = 58, maxY = Math.max(minY, H - 168);
    pos.x = Math.max(minX, Math.min(maxX, pos.x));
    pos.y = Math.max(minY, Math.min(maxY, pos.y));
    pet.style.left = Math.round(pos.x) + 'px';
    pet.style.top = Math.round(pos.y) + 'px';
    positionBubble();
  }
  function savePos() {
    try { localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(pos.x), y: Math.round(pos.y) })); } catch (e) { }
  }
  function positionBubble() {
    if (!bubble || bubble.hidden) return;
    var onRight = pos.x > W * 0.55;
    bubble.classList.toggle('left', onRight);
    bubble.classList.toggle('right', !onRight);
  }

  var bubbleTimer = 0;
  function showBubble(txt, ms) {
    if (!bubble || !txt) return;
    bubble.textContent = txt;
    bubble.hidden = false;
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
    positionBubble();
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.hidden = true; }, ms || 6500);
  }
  function askPhrase(speak) {
    try {
      if (typeof window.lrApi === 'function') {
        var r = JSON.parse(window.lrApi('skullPhrase', JSON.stringify({ speak: !!speak })));
        if (r && r.ok && r.ok.text) { showBubble(r.ok.text, 7000); return; }
      }
    } catch (e) { }
    showBubble('Омниссия следит за очками ростера!', 5000);
  }

  if (bubble) {
    bubble.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    bubble.addEventListener('click', function (e) { e.stopPropagation(); bubble.hidden = true; });
  }

  function syncSprite() {
    var ny = isNewYear();
    var target = ny ? 'art/servoskull_ny.png' : 'art/servoskull.png';
    if (spImg && spImg.getAttribute('src') !== target) spImg.setAttribute('src', target);
    pet.classList.toggle('ny', ny);
  }

  var drag = null;
  pet.addEventListener('pointerdown', function (e) {
    if (e.button === 2) return;
    e.preventDefault();
    resetIdle();
    drag = {
      id: e.pointerId, startX: e.clientX, startY: e.clientY,
      ox: pos.x, oy: pos.y, lastX: e.clientX, vx: 0, moved: false
    };
    pet.setPointerCapture && pet.setPointerCapture(e.pointerId);
    pet.classList.add('dragging');
  });
  pet.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    drag.vx = (e.clientX - drag.lastX) * 0.6;
    drag.lastX = e.clientX;
    pos.x = drag.ox + dx;
    pos.y = drag.oy + dy;
    clampPet();
    pet.style.setProperty('--drag-tilt', Math.max(-22, Math.min(22, drag.vx * 1.4)).toFixed(1) + 'deg');
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var wasMoved = drag.moved;
    drag = null;
    pet.classList.remove('dragging');
    pet.style.setProperty('--drag-tilt', '0deg');
    savePos();
    if (!wasMoved) {
      bubble.hidden = true;
      try { if (window.lrApi) window.lrApi('playSfx', JSON.stringify({ name: 'servo', vol: 0.7, rate: 0.9 })); } catch (err) { }
      if (window.LR_DESK && typeof window.LR_DESK.goSettings === 'function') window.LR_DESK.goSettings();
    }
  }
  pet.addEventListener('pointerup', endDrag);
  pet.addEventListener('pointercancel', endDrag);
  pet.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    resetIdle();
    try { if (window.lrApi) window.lrApi('playSfx', JSON.stringify({ name: 'servo', vol: 0.6, rate: 1.25 })); } catch (err) { }
    askPhrase(true);
  });
  pet.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (window.LR_DESK && window.LR_DESK.goSettings) window.LR_DESK.goSettings();
    }
  });

  // ================================================================ Idle-режим Shrine (30 секунд бездействия)
  var idleTimer = 0;
  var shrineActive = false, leaving = false;
  var items = [], carry = null, lastToy = null;
  var sx = 0, sy = 0, fromX = 0, fromY = 0, toX = 0, toY = 0;
  var phase = 0, phaseAt = 0, phaseLen = 1000, facingLeft = false, targetShelf = null;

  function collectShelves() {
    var sels = '.r-card, .force-card, .sys-card, .set-card, .mini-card, .news-card, .lib-card, .smart-card, .list-hero, .ds-card, .org-cell, .empty-box';
    var els = document.querySelectorAll(sels);
    var out = [];
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.width < 90 || r.height < 36) continue;
      if (r.top < 78 || r.top > H - 24) continue;
      if (r.right < 260 || r.left > W - 20) continue;
      var x0 = Math.max(240, r.left + 18);
      var x1 = Math.min(W - 22, r.right - 18);
      if (x1 - x0 < 36) continue;
      out.push({ x0: x0, x1: x1, y: r.top + 2 });
    }
    return out;
  }

  function itemHeight(it) {
    if (it.toy) return it.size;
    return it.candle ? it.size : it.size * 1.9;
  }
  function itemHalfW(it) {
    if (it.toy) {
      var im = imgs[it.toy];
      return im ? (it.size * im.naturalWidth / Math.max(1, im.naturalHeight)) * 0.5 : it.size * 0.45;
    }
    return it.candle ? it.size * 0.36 : it.size;
  }

  function newShrineItem() {
    var ny = isNewYear();
    var it = { candle: false, toy: null, x: 0, y: 0, size: 28, phase: Math.random() * 6.28, tilt: 0, falling: false, fallAt: 0, vx: 0, vy: 0, rot: 0, vr: 0, alpha: 1, drop: 0, dv: 0 };
    if (ny && Math.random() < 0.82) {
      for (var k = 0; k < 6; k++) {
        var cand = TOYS[Math.floor(Math.random() * TOYS.length)];
        if (cand !== lastToy) { it.toy = cand; break; }
      }
      if (!it.toy) it.toy = TOYS[0];
      lastToy = it.toy;
      it.size = (it.toy === 'toy_tree' || it.toy === 'toy_snowman') ? (32 + Math.random() * 12) : (24 + Math.random() * 10);
      it.tilt = (Math.random() - 0.5) * 8;
      return it;
    }
    it.candle = ny || Math.random() < 0.62;
    it.size = it.candle ? (26 + Math.random() * 16) : (7 + Math.random() * 4);
    it.tilt = it.candle ? 0 : (Math.random() - 0.5) * 24;
    return it;
  }

  function flyTo(x, y) {
    fromX = sx; fromY = sy; toX = x; toY = y;
    facingLeft = toX < fromX;
    var d = Math.hypot(toX - fromX, toY - fromY);
    phase = 0;
    phaseAt = performance.now();
    phaseLen = Math.max(520, Math.min(1800, d * 2.6));
  }

  function nextTarget() {
    var sh = collectShelves();
    carry = newShrineItem();
    if (!sh.length) {
      targetShelf = null;
      flyTo(280 + Math.random() * Math.max(120, W - 360), 120 + Math.random() * Math.max(120, H - 240));
      return;
    }
    var best = null, bx = 0;
    for (var tries = 0; tries < 18 && !best; tries++) {
      var s = sh[Math.floor(Math.random() * sh.length)];
      var x = s.x0 + Math.random() * (s.x1 - s.x0);
      var free = true;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.falling || Math.abs(it.y - s.y) > 4) continue;
        if (Math.abs(it.x - x) < itemHalfW(it) + itemHalfW(carry) + 6) { free = false; break; }
      }
      if (free) { best = s; bx = x; }
    }
    if (!best) { best = sh[Math.floor(Math.random() * sh.length)]; bx = best.x0 + Math.random() * (best.x1 - best.x0); }
    targetShelf = best;
    carry.x = bx;
    carry.y = best.y;
    flyTo(bx, best.y - itemHeight(carry) - 62);
  }

  function enterShrine() {
    if (shrineActive) return;
    if (document.querySelector('.modal-backdrop')) { scheduleIdle(); return; }
    shrineActive = true;
    leaving = false;
    items = [];
    bubble.hidden = true;
    sx = pos.x + 62;
    sy = pos.y + 72;
    pet.classList.add('patrolling');
    try { if (window.lrApi) window.lrApi('playSfx', JSON.stringify({ name: 'hum', vol: 0.25, rate: 1.3 })); } catch (e) { }
    nextTarget();
  }

  function scatterShrine() {
    if (!shrineActive || leaving) return;
    leaving = true;
    var now = performance.now();
    try { if (window.lrApi) window.lrApi('playSfx', JSON.stringify({ name: 'hum', vol: 0.2, rate: 1.8 })); } catch (e) { }
    if (carry && phase < 2) {
      carry.x = sx;
      carry.y = sy + 44 + itemHeight(carry);
      items.push(carry);
    }
    carry = null;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      it.falling = true;
      it.fallAt = now + Math.random() * 380;
      it.vx = (Math.random() - 0.5) * 180;
      it.vy = -120 - Math.random() * 140;
      it.vr = (Math.random() - 0.5) * 11;
    }
    flyTo(pos.x + 62, pos.y + 72);
    phaseLen = 460;
  }

  function scheduleIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(enterShrine, IDLE_MS);
  }
  var lastMoveX = 0, lastMoveY = 0;
  function resetIdle(e) {
    if (e && e.type === 'mousemove') {
      if (Math.hypot(e.clientX - lastMoveX, e.clientY - lastMoveY) < 5) return;
      lastMoveX = e.clientX; lastMoveY = e.clientY;
    }
    if (shrineActive && !leaving) scatterShrine();
    scheduleIdle();
  }
  ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, resetIdle, { passive: true });
  });
  scheduleIdle();

  function drawMiniSkull(ctx, cx, cy, r) {
    ctx.save();
    var g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 1, cx, cy, r * 1.5);
    g.addColorStop(0, '#f0e4c8'); g.addColorStop(1, '#7a6c52');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.12, r * 0.82, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - r * 0.5, cy + r * 0.2, r, r * 0.72, r * 0.18) : ctx.rect(cx - r * 0.5, cy + r * 0.2, r, r * 0.72); ctx.fill();
    ctx.fillStyle = 'rgba(18,12,8,0.9)';
    ctx.beginPath(); ctx.ellipse(cx - r * 0.32, cy, r * 0.2, r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + r * 0.32, cy, r * 0.2, r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawShrineItem(ctx, it, t) {
    var baseY = it.y - (it.falling ? 0 : it.drop);
    var hgt = itemHeight(it);
    ctx.save();
    ctx.globalAlpha = Math.max(0, it.alpha);
    if (it.falling) { ctx.translate(it.x, baseY - hgt / 2); ctx.rotate(it.rot); ctx.translate(-it.x, -(baseY - hgt / 2)); }
    else if (!it.candle && it.tilt) { ctx.translate(it.x, baseY); ctx.rotate(it.tilt * 0.015); ctx.translate(-it.x, -baseY); }

    if (it.toy) {
      var tb = imgs[it.toy];
      if (tb) {
        var wid = hgt * tb.naturalWidth / Math.max(1, tb.naturalHeight);
        if (!it.falling) {
          ctx.fillStyle = 'rgba(0,0,0,0.34)';
          ctx.beginPath(); ctx.ellipse(it.x, baseY + 1, wid * 0.44, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        }
        var gc = TOY_GLOW[it.toy];
        if (gc) {
          var fl = 0.85 + 0.15 * Math.sin(t * 3.5 + it.phase);
          var gr = Math.max(wid, hgt) * 0.72 * fl;
          var gg = ctx.createRadialGradient(it.x, baseY - hgt * 0.48, 2, it.x, baseY - hgt * 0.48, gr);
          gg.addColorStop(0, gc); gg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(it.x, baseY - hgt * 0.48, gr, 0, Math.PI * 2); ctx.fill();
        }
        ctx.drawImage(tb, it.x - wid / 2, baseY - hgt, wid, hgt);
      }
    } else if (it.candle) {
      var cd = imgs.candle_stand;
      var cw = cd ? hgt * cd.naturalWidth / Math.max(1, cd.naturalHeight) : hgt * 0.65;
      var fx = it.x + cw * 0.02, fy = baseY - hgt * 0.89;
      var ffl = 0.88 + 0.07 * Math.sin(t * 7 + it.phase) + 0.05 * Math.sin(t * 17 + it.phase * 2);
      var rg = ctx.createRadialGradient(fx, fy, 1, fx, fy, hgt * 0.85);
      rg.addColorStop(0, 'rgba(255,180,82,' + (0.42 * ffl).toFixed(3) + ')');
      rg.addColorStop(0.4, 'rgba(255,140,48,0.12)');
      rg.addColorStop(1, 'rgba(255,140,48,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(fx, fy, hgt * 0.85, 0, Math.PI * 2); ctx.fill();
      if (!it.falling) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath(); ctx.ellipse(it.x, baseY + 1, cw * 0.55, 2.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(233,223,198,0.92)';
        ctx.beginPath(); ctx.ellipse(it.x, baseY - 0.5, cw * 0.46, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (cd) ctx.drawImage(cd, it.x - cw / 2, baseY - hgt, cw, hgt);
    } else {
      drawMiniSkull(ctx, it.x, baseY - it.size * 0.92, it.size);
    }
    ctx.restore();
  }

  function renderShrine(now, t, dt) {
    if (!shrineActive) {
      if (!shrineCleared) {
        shCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
        shCtx.clearRect(0, 0, W, H);
        shrineCleared = true;
      }
      return;
    }
    shrineCleared = false;
    var ctx = shCtx;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var anyLeft = false;
    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i];
      if (it.falling) {
        if (now >= it.fallAt) {
          it.vy += 2400 * dt;
          it.x += it.vx * dt;
          it.y += it.vy * dt;
          it.rot += it.vr * dt;
          it.vx *= 0.994;
        }
        if (it.y - itemHeight(it) * 1.5 > H + 30) { items.splice(i, 1); continue; }
      } else if (it.drop > 0) {
        it.dv += 2000 * dt;
        it.drop -= it.dv * dt;
        if (it.drop <= 0) {
          if (it.dv > 160) { it.dv = -it.dv * 0.25; it.drop = 0.01; }
          else { it.drop = 0; it.dv = 0; }
        }
      }
      anyLeft = true;
      drawShrineItem(ctx, it, t);
    }

    // движение черепа
    var k = Math.min(1, (now - phaseAt) / Math.max(1, phaseLen));
    if (leaving) {
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      sx = fromX + (toX - fromX) * e;
      sy = fromY + (toY - fromY) * e - Math.sin(k * Math.PI) * 18;
      if (k >= 1 && !anyLeft) {
        shrineActive = false; leaving = false;
        pet.classList.remove('patrolling');
        return;
      }
      if (k >= 1) pet.classList.remove('patrolling');
    } else if (phase === 0) {
      var e2 = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      sx = fromX + (toX - fromX) * e2;
      sy = fromY + (toY - fromY) * e2 - Math.sin(k * Math.PI) * 28;
      if (k >= 1) {
        if (!targetShelf) { phase = 2; phaseAt = now; phaseLen = 600; }
        else { phase = 1; phaseAt = now; phaseLen = 360; }
      }
    } else if (phase === 1) {
      sy = toY + Math.sin(k * Math.PI) * 12;
      if (k >= 0.5 && carry) {
        var dropped = carry;
        dropped.drop = Math.max(0, dropped.y - (sy + 44 + itemHeight(dropped)));
        dropped.dv = 0;
        items.push(dropped);
        carry = null;
        try { if (window.lrApi) window.lrApi('playSfx', JSON.stringify({ name: 'tick', vol: 0.22, rate: dropped.candle ? 1.4 : 0.9 })); } catch (err) { }
        if (items.length > 80) items.shift();
      }
      if (k >= 1) { phase = 2; phaseAt = now; phaseLen = 300 + Math.random() * 550; }
    } else {
      sx = toX + Math.sin(t * 2.2) * 3;
      sy = toY + Math.sin(t * 1.7) * 4;
      if (k >= 1) nextTarget();
    }

    // рисуем летящего черепа
    if (!leaving || k < 1) {
      var im = skullImg();
      var bw = 102, bh = im ? bw * im.naturalHeight / Math.max(1, im.naturalWidth) : 123;
      var bob = leaving ? 0 : Math.sin(t * 2.4) * 2.5;
      var cx = sx, cy = sy + bob;
      if (carry && !leaving) {
        ctx.strokeStyle = 'rgba(138,130,110,0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - 9, cy + bh * 0.28); ctx.lineTo(cx - 5, cy + bh * 0.28 + 18);
        ctx.moveTo(cx + 9, cy + bh * 0.28); ctx.lineTo(cx + 5, cy + bh * 0.28 + 18);
        ctx.stroke();
        var oldX = carry.x, oldY = carry.y, oldD = carry.drop;
        carry.x = cx; carry.y = cy + bh * 0.28 + 18 + itemHeight(carry); carry.drop = 0;
        drawShrineItem(ctx, carry, t);
        carry.x = oldX; carry.y = oldY; carry.drop = oldD;
      }
      if (im) {
        ctx.save();
        var tilt = phase === 0 ? (toX > fromX ? 0.11 : -0.11) : Math.sin(t * 1.3) * 0.05;
        ctx.translate(cx, cy);
        ctx.rotate(tilt);
        if (facingLeft) ctx.scale(-1, 1);
        ctx.drawImage(im, -bw / 2, -bh / 2, bw, bh);
        var lx = -bw / 2 + bw * (isNewYear() ? 0.57 : 0.585);
        var ly = -bh / 2 + bh * (isNewYear() ? 0.56 : 0.505);
        var pulse = 0.55 + 0.45 * Math.sin(t * 3.1);
        var lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, bw * 0.16);
        lg.addColorStop(0, 'rgba(255,48,32,' + (0.65 * pulse).toFixed(3) + ')');
        lg.addColorStop(1, 'rgba(255,48,32,0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, bw * 0.16, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }

  // ================================================================ главный цикл
  var lastT = performance.now(), t0 = lastT;
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) { lastT = now; return; }
    var dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    var t = (now - t0) / 1000;
    if (now - lastBgAt >= BG_STEP) {
      var bgDt = lastBgAt ? Math.min(0.1, (now - lastBgAt) / 1000) : dt;
      lastBgAt = now;
      renderBg(t, bgDt);
    }
    renderShrine(now, t, dt);
  }
  resizeCanvases();
  syncSprite();
  requestAnimationFrame(tick);

  // Поприветствовать пользователя репликой через 2.2 с после загрузки
  setTimeout(function () { if (!shrineActive && !document.querySelector('.modal-backdrop')) askPhrase(false); }, 2200);

  window.LR_SKULL = {
    syncTheme: syncSprite,
    say: askPhrase,
    triggerIdleNow: function () { enterShrine(); },
    scatterNow: function () { scatterShrine(); },
    state: function () { return { active: shrineActive, items: items.length, pos: pos }; }
  };
})();
