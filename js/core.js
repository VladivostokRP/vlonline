(function () {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const uiLayer = document.getElementById('ui-layer');

  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

  const VL = window.VL = {
    version: '0.2.0',
    canvas,
    ctx,
    uiLayer,
    platform: isTouchDevice ? 'mobile' : 'pc',
    time: { last: performance.now(), dt: 0, elapsed: 0, fps: 60, frames: 0, fpsTimer: 0 },
    camera: {
      x: 0,
      y: 260,
      horizonRatio: 0.34, // Небо всегда занимает верхние 34% экрана
      tilt: 0.58,         // Угол наклона поверхности земли (2.5D)
      perspective: 0.00085
    },
    env: {
      hour: 15,
      minute: 0,
      season: 'summer',
      weather: 'clear',
      temperature: 22,
      customSkyDraw: null // Слот для будущих кастомных фонов неба
    },
    state: {
      uiFocusCount: 0,
      chatOpen: false,
      paused: false
    },
    registries: {
      items: {},
      vehicles: {},
      locations: {},
      commands: {},
      hudWidgets: {}
    },
    modules: [],
    _events: {},
    _layers: {
      sky: [],
      ground: [],
      shadows: [],
      objects: [],
      entities: [],
      roofs: [],
      weather: [],
      ui: []
    }
  };
  VL.on = function (event, fn) {
    if (!VL._events[event]) VL._events[event] = [];
    VL._events[event].push(fn);
    return () => {
      VL._events[event] = VL._events[event].filter(f => f !== fn);
    };
  };

  VL.emit = function (event, payload) {
    const list = VL._events[event];
    if (!list) return;
    for (let i = 0; i < list.length; i++) list[i](payload);
  };

  VL.registerLayer = function (layerName, fn, priority = 100) {
    if (!VL._layers[layerName]) VL._layers[layerName] = [];
    VL._layers[layerName].push({ fn, priority });
    VL._layers[layerName].sort((a, b) => a.priority - b.priority);
  };

  VL.registerModule = function (name, setupFn) {
    const mod = { name, initialized: false };
    VL.modules.push(mod);
    if (typeof setupFn === 'function') {
      setupFn(VL);
      mod.initialized = true;
    }
    VL.emit('module:registered', name);
  };

  // Перевод мировых 2.5D координат (wx, wy, wz) в экранные (sx, sy, scale)
  VL.worldToScreen = function (wx, wy, wz = 0) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const horizonY = h * VL.camera.horizonRatio;
    const relY = wy - VL.camera.y;
    const syBase = horizonY + relY * VL.camera.tilt;
    const depthFactor = Math.max(0.25, Math.min(2.2, (syBase - horizonY + 180) / (h - horizonY + 180)));
    const sx = w * 0.5 + (wx - VL.camera.x) * depthFactor;
    const sy = syBase - wz * depthFactor;
    return { x: sx, y: sy, scale: depthFactor };
  };

  VL.isInputBlocked = function () {
    if (VL.state.chatOpen || VL.state.uiFocusCount > 0) return true;
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  };
  VL.input = {
    keys: {},
    moveX: 0,
    moveY: 0,
    sprint: false,
    actions: {},
    joy: { active: false, id: null, dx: 0, dy: 0 }
  };

  window.addEventListener('keydown', (e) => {
    if (VL.isInputBlocked()) {
      VL.input.keys = {};
      return;
    }
    VL.input.keys[e.code] = true;
    VL.emit('input:keydown', e);
  });

  window.addEventListener('keyup', (e) => {
    delete VL.input.keys[e.code];
    if (!VL.isInputBlocked()) VL.emit('input:keyup', e);
  });

  window.addEventListener('blur', () => {
    VL.input.keys = {};
  });

  VL.updateInputAxes = function () {
    if (VL.isInputBlocked()) {
      VL.input.moveX = 0;
      VL.input.moveY = 0;
      VL.input.sprint = false;
      return;
    }
    let x = 0, y = 0;
    const k = VL.input.keys;
    if (k.KeyA || k.ArrowLeft) x -= 1;
    if (k.KeyD || k.ArrowRight) x += 1;
    if (k.KeyW || k.ArrowUp) y -= 1;
    if (k.KeyS || k.ArrowDown) y += 1;

    if (VL.input.joy.active) {
      x += VL.input.joy.dx;
      y += VL.input.joy.dy;
    }

    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    VL.input.moveX = x;
    VL.input.moveY = y;
    VL.input.sprint = !!(k.ShiftLeft || k.ShiftRight || VL.input.actions.sprint);
  };
  let touchControlsEl = null;
  let modeBtnEl = null;

  function buildPlatformUI() {
    modeBtnEl = document.createElement('button');
    modeBtnEl.className = 'interactive';
    modeBtnEl.style.cssText = 'position:absolute;top:14px;right:14px;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.16);background:rgba(15,20,30,0.72);backdrop-filter:blur(8px);color:#f8fafc;font-size:12px;font-weight:700;cursor:pointer;letter-spacing:0.4px;box-shadow:0 4px 16px rgba(0,0,0,0.35);';
    modeBtnEl.onclick = () => VL.setPlatform(VL.platform === 'pc' ? 'mobile' : 'pc');
    uiLayer.appendChild(modeBtnEl);

    touchControlsEl = document.createElement('div');
    touchControlsEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;display:none;';
    touchControlsEl.innerHTML = `
      <div id="vl-joy-zone" class="interactive" style="position:absolute;left:24px;bottom:24px;width:136px;height:136px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,0.08),rgba(15,23,42,0.55));border:1.5px solid rgba(255,255,255,0.22);backdrop-filter:blur(4px);">
        <div id="vl-joy-knob" style="position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:linear-gradient(145deg,#38bdf8,#0284c7);box-shadow:0 4px 14px rgba(2,132,199,0.55);border:2px solid rgba(255,255,255,0.65);"></div>
      </div>
      <div style="position:absolute;right:24px;bottom:24px;display:flex;gap:12px;align-items:flex-end;">
        <button id="vl-btn-sprint" class="interactive" style="width:56px;height:56px;border-radius:50%;border:1.5px solid rgba(255,255,255,0.24);background:rgba(15,23,42,0.75);color:#fff;font-weight:700;font-size:11px;">БЕГ</button>
        <button id="vl-btn-act" class="interactive" style="width:68px;height:68px;border-radius:50%;border:1.5px solid rgba(56,189,248,0.65);background:linear-gradient(145deg,rgba(14,165,233,0.85),rgba(3,105,161,0.9));color:#fff;font-weight:800;font-size:12px;box-shadow:0 4px 16px rgba(14,165,233,0.4);">ДЕЙСТ.</button>
      </div>
    `;
    uiLayer.appendChild(touchControlsEl);

    const joyZone = touchControlsEl.querySelector('#vl-joy-zone');
    const joyKnob = touchControlsEl.querySelector('#vl-joy-knob');
    const maxR = 44;

    const handleJoyMove = (cx, cy) => {
      const rect = joyZone.getBoundingClientRect();
      let dx = cx - (rect.left + rect.width / 2);
      let dy = cy - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      VL.input.joy.dx = dx / maxR;
      VL.input.joy.dy = dy / maxR;
    };

    const resetJoy = () => {
      VL.input.joy.active = false;
      VL.input.joy.id = null;
      VL.input.joy.dx = 0;
      VL.input.joy.dy = 0;
      joyKnob.style.transform = 'translate(0px, 0px)';
    };

    joyZone.addEventListener('pointerdown', (e) => {
      joyZone.setPointerCapture(e.pointerId);
      VL.input.joy.active = true;
      VL.input.joy.id = e.pointerId;
      handleJoyMove(e.clientX, e.clientY);
    });
    joyZone.addEventListener('pointermove', (e) => {
      if (VL.input.joy.active && e.pointerId === VL.input.joy.id) handleJoyMove(e.clientX, e.clientY);
    });
    joyZone.addEventListener('pointerup', resetJoy);
    joyZone.addEventListener('pointercancel', resetJoy);

    const btnSprint = touchControlsEl.querySelector('#vl-btn-sprint');
    btnSprint.addEventListener('pointerdown', () => { VL.input.actions.sprint = true; btnSprint.style.background = 'rgba(56,189,248,0.5)'; });
    btnSprint.addEventListener('pointerup', () => { VL.input.actions.sprint = false; btnSprint.style.background = 'rgba(15,23,42,0.75)'; });
    btnSprint.addEventListener('pointercancel', () => { VL.input.actions.sprint = false; });

    const btnAct = touchControlsEl.querySelector('#vl-btn-act');
    btnAct.addEventListener('pointerdown', () => {
      if (!VL.isInputBlocked()) VL.emit('input:action', { source: 'touch' });
    });
  }

  VL.setPlatform = function (mode) {
    VL.platform = mode === 'mobile' ? 'mobile' : 'pc';
    document.body.classList.toggle('mobile-mode', VL.platform === 'mobile');
    touchControlsEl.style.display = VL.platform === 'mobile' ? 'block' : 'none';
    const icon = VL.platform === 'pc'
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/></svg>';
    modeBtnEl.innerHTML = `${icon}<span>${VL.platform === 'pc' ? 'ПК' : 'ТЕЛЕФОН'}</span>`;
    VL.emit('platform:changed', VL.platform);
  };

  // Слой 1: Постоянное небо и дальний горизонт
  VL.registerLayer('sky', (c, w, h) => {
    const horizonY = Math.floor(h * VL.camera.horizonRatio);
    if (typeof VL.env.customSkyDraw === 'function') {
      VL.env.customSkyDraw(c, w, horizonY);
      return;
    }

    const skyGrad = c.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, '#1e4e8c');
    skyGrad.addColorStop(0.55, '#4b86c4');
    skyGrad.addColorStop(1, '#a9cde8');
    c.fillStyle = skyGrad;
    c.fillRect(0, 0, w, horizonY + 2);

    // Мягкое солнце и дымка
    const sunX = w * 0.76 - (VL.camera.x * 0.015) % (w * 0.4);
    const sunY = horizonY * 0.34;
    const sunGlow = c.createRadialGradient(sunX, sunY, 6, sunX, sunY, 110);
    sunGlow.addColorStop(0, 'rgba(255, 250, 230, 0.95)');
    sunGlow.addColorStop(0.25, 'rgba(255, 238, 185, 0.35)');
    sunGlow.addColorStop(1, 'rgba(255, 238, 185, 0)');
    c.fillStyle = sunGlow;
    c.beginPath();
    c.arc(sunX, sunY, 110, 0, Math.PI * 2);
    c.fill();

    // Дальние сопки Владивостока на линии горизонта (параллакс)
    c.fillStyle = '#365270';
    c.beginPath();
    c.moveTo(0, horizonY);
    for (let sx = -100; sx <= w + 100; sx += 40) {
      const worldParallax = sx + VL.camera.x * 0.08;
      const ridge = Math.sin(worldParallax * 0.0045) * 18 + Math.cos(worldParallax * 0.011) * 9 + 24;
      c.lineTo(sx, horizonY - ridge);
    }
    c.lineTo(w, horizonY);
    c.closePath();
    c.fill();

    // Атмосферная дымка у горизонта
    const haze = c.createLinearGradient(0, horizonY - 26, 0, horizonY + 4);
    haze.addColorStop(0, 'rgba(186, 214, 238, 0)');
    haze.addColorStop(1, 'rgba(195, 218, 236, 0.72)');
    c.fillStyle = haze;
    c.fillRect(0, horizonY - 26, w, 30);
  }, 10);

  // Текстура зернистого асфальта
  function createAsphaltPattern() {
    const off = document.createElement('canvas');
    off.width = 256; off.height = 256;
    const octx = off.getContext('2d');
    octx.fillStyle = '#252930';
    octx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const v = 28 + Math.floor(Math.random() * 28);
      octx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      octx.fillRect(x, y, 1.5, 1.5);
    }
    return ctx.createPattern(off, 'repeat');
  }

  let asphaltPattern = null;

  // Слой 2: Земля, тротуар и дорога в 2.5D-перспективе под углом
  VL.registerLayer('ground', (c, w, h) => {
    if (!asphaltPattern) asphaltPattern = createAsphaltPattern();
    const horizonY = Math.floor(h * VL.camera.horizonRatio);

    c.save();
    c.beginPath();
    c.rect(0, horizonY, w, h - horizonY);
    c.clip();

    // Базовая земля (тротуарно-природная зона вдоль горизонта)
    const groundGrad = c.createLinearGradient(0, horizonY, 0, h);
    groundGrad.addColorStop(0, '#4f584b');
    groundGrad.addColorStop(0.25, '#3b4239');
    groundGrad.addColorStop(1, '#2b302a');
    c.fillStyle = groundGrad;
    c.fillRect(0, horizonY, w, h - horizonY);

    // Полотно дороги в 2.5D-перспективе (от мирового Y = 220 до Y = 720)
    const roadTopL = VL.worldToScreen(VL.camera.x - 3000, 220);
    const roadTopR = VL.worldToScreen(VL.camera.x + 3000, 220);
    const roadBotL = VL.worldToScreen(VL.camera.x - 3000, 720);
    const roadBotR = VL.worldToScreen(VL.camera.x + 3000, 720);

    // Бордюр дальний
    c.fillStyle = '#64748b';
    c.fillRect(0, roadTopL.y - 6 * roadTopL.scale, w, 6 * roadTopL.scale);

    // Асфальт
    c.fillStyle = asphaltPattern;
    c.beginPath();
    c.moveTo(0, roadTopL.y);
    c.lineTo(w, roadTopR.y);
    c.lineTo(w, roadBotR.y);
    c.lineTo(0, roadBotL.y);
    c.closePath();
    c.fill();

    // Затемнение дороги к горизонту (воздушная перспектива)
    const roadShade = c.createLinearGradient(0, roadTopL.y, 0, roadBotL.y);
    roadShade.addColorStop(0, 'rgba(148, 178, 206, 0.28)');
    roadShade.addColorStop(0.5, 'rgba(15, 23, 42, 0.05)');
    roadShade.addColorStop(1, 'rgba(10, 14, 20, 0.25)');
    c.fillStyle = roadShade;
    c.fillRect(0, roadTopL.y, w, roadBotL.y - roadTopL.y);

    // Разметка по центру дороги с учётом движения камеры
    const mid = VL.worldToScreen(0, 470);
    c.strokeStyle = 'rgba(241, 245, 249, 0.55)';
    c.lineWidth = Math.max(2, 5 * mid.scale);
    const dashStep = 140 * mid.scale;
    const offset = ((-VL.camera.x * mid.scale) % dashStep + dashStep) % dashStep;
    c.beginPath();
    for (let x = -dashStep + offset; x < w + dashStep; x += dashStep) {
      c.moveTo(x, mid.y);
      c.lineTo(x + dashStep * 0.52, mid.y);
    }
    c.stroke();

    // Ближний бордюр
    c.fillStyle = '#475569';
    c.fillRect(0, roadBotL.y, w, 10 * roadBotL.scale);

    c.restore();
  }, 10);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize);

  function loop(now) {
    const dt = Math.min((now - VL.time.last) / 1000, 0.1);
    VL.time.last = now;
    VL.time.dt = dt;
    VL.time.elapsed += dt;
    VL.time.frames++;
    VL.time.fpsTimer += dt;
    if (VL.time.fpsTimer >= 0.5) {
      VL.time.fps = Math.round(VL.time.frames / VL.time.fpsTimer);
      VL.time.frames = 0;
      VL.time.fpsTimer = 0;
    }

    VL.updateInputAxes();
    const speed = VL.input.sprint ? 420 : 220;
    VL.camera.x += VL.input.moveX * speed * dt;
    VL.camera.y = Math.max(-200, Math.min(950, VL.camera.y + VL.input.moveY * speed * dt));

    VL.emit('update', dt);

    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.fillStyle = '#0b0d12';
    ctx.fillRect(0, 0, w, h);

    const order = ['sky', 'ground', 'shadows', 'objects', 'entities', 'roofs', 'weather', 'ui'];
    for (let i = 0; i < order.length; i++) {
      const list = VL._layers[order[i]];
      for (let j = 0; j < list.length; j++) list[j].fn(ctx, w, h);
    }

    requestAnimationFrame(loop);
  }

  buildPlatformUI();
  VL.setPlatform(VL.platform);
  resize();
  requestAnimationFrame(loop);
})();
