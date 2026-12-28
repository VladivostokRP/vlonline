(function () {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const uiLayer = document.getElementById('ui-layer');

  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

  const VL = window.VL = {
    version: '0.1.0',
    canvas,
    ctx,
    uiLayer,
    platform: isTouchDevice ? 'mobile' : 'pc',
    time: { last: performance.now(), dt: 0, elapsed: 0, fps: 60, frames: 0, fpsTimer: 0 },
    camera: { x: 0, y: 0, targetX: 0, targetY: 0, zoom: 1, tilt: 0.82, shake: 0 },
    env: {
      hour: 14,
      minute: 30,
      season: 'summer', // summer | autumn | winter | spring
      weather: 'clear', // clear | rain | fog | snow
      temperature: 22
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
    joy: { active: false, id: null, baseX: 0, baseY: 0, dx: 0, dy: 0 }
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
    modeBtnEl.style.cssText = 'position:absolute;top:14px;right:14px;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.16);background:rgba(15,20,30,0.82);backdrop-filter:blur(8px);color:#f8fafc;font-size:12px;font-weight:700;cursor:pointer;letter-spacing:0.4px;box-shadow:0 4px 16px rgba(0,0,0,0.4);';
    modeBtnEl.onclick = () => VL.setPlatform(VL.platform === 'pc' ? 'mobile' : 'pc');
    uiLayer.appendChild(modeBtnEl);

    touchControlsEl = document.createElement('div');
    touchControlsEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;display:none;';
    touchControlsEl.innerHTML = `
      <div id="vl-joy-zone" class="interactive" style="position:absolute;left:24px;bottom:24px;width:136px;height:136px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,0.06),rgba(15,23,42,0.55));border:1.5px solid rgba(255,255,255,0.18);backdrop-filter:blur(4px);">
        <div id="vl-joy-knob" style="position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:linear-gradient(145deg,#38bdf8,#0284c7);box-shadow:0 4px 14px rgba(2,132,199,0.55);border:2px solid rgba(255,255,255,0.6);"></div>
      </div>
      <div style="position:absolute;right:24px;bottom:24px;display:flex;gap:12px;align-items:flex-end;">
        <button id="vl-btn-sprint" class="interactive" style="width:56px;height:56px;border-radius:50%;border:1.5px solid rgba(255,255,255,0.22);background:rgba(15,23,42,0.75);color:#fff;font-weight:700;font-size:11px;">БЕГ</button>
        <button id="vl-btn-act" class="interactive" style="width:68px;height:68px;border-radius:50%;border:1.5px solid rgba(56,189,248,0.6);background:linear-gradient(145deg,rgba(14,165,233,0.85),rgba(3,105,161,0.9));color:#fff;font-weight:800;font-size:13px;box-shadow:0 4px 16px rgba(14,165,233,0.4);">ДЕЙСТ.</button>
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
    modeBtnEl.innerHTML = `${icon}<span>РЕЖИМ: ${VL.platform === 'pc' ? 'ПК (КЛАВИАТУРА)' : 'ТЕЛЕФОН'}</span>`;
    VL.emit('platform:changed', VL.platform);
  };

  function createAsphaltPattern() {
    const off = document.createElement('canvas');
    off.width = 256; off.height = 256;
    const octx = off.getContext('2d');
    octx.fillStyle = '#23272e';
    octx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const v = 26 + Math.floor(Math.random() * 26);
      octx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      octx.fillRect(x, y, 1.5, 1.5);
    }
    octx.strokeStyle = 'rgba(12,14,18,0.45)';
    octx.lineWidth = 1;
    octx.beginPath();
    octx.moveTo(20, 40); octx.lineTo(68, 74); octx.lineTo(95, 68);
    octx.stroke();
    return ctx.createPattern(off, 'repeat');
  }

  let asphaltPattern = null;

  VL.registerLayer('ground', (c, w, h) => {
    if (!asphaltPattern) asphaltPattern = createAsphaltPattern();
    c.save();
    c.translate(w / 2 - VL.camera.x, h / 2 - VL.camera.y);
    c.fillStyle = asphaltPattern;
    c.fillRect(VL.camera.x - w, VL.camera.y - h, w * 2, h * 2);

    c.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    c.lineWidth = 4;
    c.setLineDash([36, 28]);
    c.beginPath();
    c.moveTo(-2000, 0);
    c.lineTo(2000, 0);
    c.stroke();
    c.setLineDash([]);
    c.restore();
  }, 10);

  VL.registerLayer('ui', (c) => {
    c.save();
    c.fillStyle = 'rgba(15, 20, 30, 0.78)';
    c.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    c.lineWidth = 1;
    c.beginPath();
    c.roundRect(14, 14, 250, 46, 10);
    c.fill();
    c.stroke();

    c.fillStyle = '#38bdf8';
    c.font = '800 12px sans-serif';
    c.fillText('ВЛАДИВОСТОК ОНЛАЙН  |  CORE v' + VL.version, 26, 33);

    c.fillStyle = '#94a3b8';
    c.font = '600 11px monospace';
    c.fillText(`FPS: ${VL.time.fps}  |  X:${Math.round(VL.camera.x)} Y:${Math.round(VL.camera.y)}`, 26, 49);
    c.restore();
  }, 1000);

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
    VL.camera.y += VL.input.moveY * speed * dt;

    VL.emit('update', dt);

    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.fillStyle = '#0b0d12';
    ctx.fillRect(0, 0, w, h);

    const order = ['ground', 'shadows', 'objects', 'entities', 'roofs', 'weather', 'ui'];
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
