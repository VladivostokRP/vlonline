(function () {
  'use strict';

  VL.registerModule('hud', function (VL) {
    Object.assign(VL.player, {
      cash: 15000,
      bank: 5000,
      hunger: 100,
      vigour: 100,
      wanted: 0,
      displayWanted: 0,
      inMask: false,
      fraction: {
        id: null,          // null | 'gov' | 'mvd' | 'ems' | 'fsb'
        name: null,        // например 'У-МВД' или 'Правительство'
        rank: 0,
        rankTitle: '',     // например 'Генерал-майор'
        department: '',    // например 'ОУР'
        tag: '',           // например 'Начальник'
        canRadio: false,
        canDepartment: false
      }
    });

    VL.player.addHunger = function (val) {
      VL.player.hunger = Math.max(0, Math.min(100, VL.player.hunger + val));
    };

    VL.player.addVigour = function (val) {
      VL.player.vigour = Math.max(0, Math.min(100, VL.player.vigour + val));
    };

    VL.player.setWanted = function (val) {
      VL.player.wanted = Math.max(0, Math.min(10, Math.round(val)));
      VL.emit('player:wantedChanged', VL.player.wanted);
    };

    VL.mapMarkers = VL.mapMarkers || [
      { id: 'spawn_embankment', name: 'Набережная Владивостока', type: 'landmark', x: 0, y: 680, color: '#38bdf8' }
    ];
    VL.gpsTarget = null;

    VL.setGpsTarget = function (x, y, label = 'GPS-метка') {
      VL.gpsTarget = { x, y, label };
      VL.emit('gps:updated', VL.gpsTarget);
    };

    VL.clearGpsTarget = function () {
      VL.gpsTarget = null;
      VL.emit('gps:updated', null);
    };
    const styleEl = document.createElement('style');
    styleEl.textContent = `
      #vl-hud-root { position: absolute; inset: 0; pointer-events: none; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #f8fafc; z-index: 20; }
      #vl-hud-root .interactive { pointer-events: auto; }

      .vl-hud-tr { position: absolute; top: 14px; right: 14px; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
      .vl-brand-row { display: flex; align-items: center; gap: 8px; }
      .vl-server-pill {
        display: flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 10px;
        background: linear-gradient(135deg, rgba(15,23,42,0.85), rgba(30,41,59,0.78));
        border: 1px solid rgba(56,189,248,0.28); backdrop-filter: blur(10px);
        box-shadow: 0 4px 16px rgba(0,0,0,0.35);
      }
      .vl-server-title { font-size: 12px; font-weight: 900; letter-spacing: 0.8px; color: #f8fafc; }
      .vl-server-sub { font-size: 10px; font-weight: 700; color: #38bdf8; }

      .vl-env-pill {
        display: flex; align-items: center; gap: 10px; padding: 5px 11px; border-radius: 9px;
        background: rgba(15, 23, 42, 0.76); border: 1px solid rgba(255, 255, 255, 0.12);
        backdrop-filter: blur(8px); font-size: 11px; font-weight: 700; color: #cbd5e1;
      }
      .vl-env-time { color: #ffffff; font-size: 13px; font-weight: 800; font-variant-numeric: tabular-nums; }

      .vl-cash-box {
        display: flex; align-items: center; gap: 6px; padding: 6px 13px; border-radius: 10px;
        background: linear-gradient(135deg, rgba(6, 78, 59, 0.78), rgba(15, 23, 42, 0.85));
        border: 1px solid rgba(52, 211, 153, 0.35); backdrop-filter: blur(8px);
        font-size: 15px; font-weight: 900; color: #4ade80; letter-spacing: 0.4px;
        box-shadow: 0 4px 14px rgba(0,0,0,0.3); font-variant-numeric: tabular-nums;
      }

      .vl-vitals-row { display: flex; align-items: center; gap: 10px; }
      .vl-bars-col { display: flex; flex-direction: column; gap: 5px; width: 158px; }
      .vl-bar-wrap {
        position: relative; height: 15px; border-radius: 8px; padding: 2px;
        background: rgba(15, 23, 42, 0.82); border: 1px solid rgba(255, 255, 255, 0.14);
        display: flex; align-items: center; overflow: hidden;
      }
      .vl-bar-fill { height: 100%; border-radius: 6px; transition: width 0.25s ease; }
      .vl-bar-label {
        position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between;
        padding: 0 7px; font-size: 9.5px; font-weight: 800; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,0.85);
      }

      .vl-wanted-wrap { display: flex; align-items: center; gap: 7px; transition: all 0.3s ease; }
      .vl-wanted-text {
        font-size: 13px; font-weight: 900; color: #ff2a4b; letter-spacing: 0.5px;
        text-shadow: 0 0 10px rgba(255, 42, 75, 0.85); display: none; font-variant-numeric: tabular-nums;
      }
      .vl-wanted-circle {
        position: relative; width: 46px; height: 46px; border-radius: 50%;
        background: rgba(15, 23, 42, 0.65); border: 1px solid rgba(255, 255, 255, 0.12);
        display: flex; align-items: center; justify-content: center;
        opacity: 0.42; transition: all 0.35s ease;
      }
      .vl-wanted-wrap.active .vl-wanted-text { display: block; }
      .vl-wanted-wrap.active .vl-wanted-circle {
        opacity: 1; background: rgba(45, 8, 16, 0.88); border-color: rgba(255, 42, 75, 0.85);
        box-shadow: 0 0 18px rgba(255, 42, 75, 0.8), inset 0 0 10px rgba(255, 42, 75, 0.42);
        animation: vlWantedPulse 1.5s infinite ease-in-out;
      }
      @keyframes vlWantedPulse {
        0%, 100% { box-shadow: 0 0 15px rgba(255, 42, 75, 0.72), inset 0 0 8px rgba(255, 42, 75, 0.35); }
        50% { box-shadow: 0 0 26px rgba(255, 42, 75, 1), inset 0 0 14px rgba(255, 42, 75, 0.65); }
      }

      .vl-radar-area { position: absolute; left: 16px; bottom: 16px; display: flex; align-items: flex-end; gap: 10px; transition: all 0.25s ease; }
      body.mobile-mode .vl-radar-area { bottom: auto; top: 14px; align-items: flex-start; }

      .vl-radar-box {
        position: relative; width: 144px; height: 144px; border-radius: 14px; overflow: hidden;
        background: rgba(11, 15, 25, 0.88); border: 1.5px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 8px 24px rgba(0,0,0,0.5); cursor: pointer;
      }
      body.mobile-mode .vl-radar-box { width: 100px; height: 100px; }
      .vl-radar-hint {
        position: absolute; bottom: 4px; left: 0; right: 0; text-align: center;
        font-size: 9px; font-weight: 700; color: rgba(255,255,255,0.75);
        background: linear-gradient(transparent, rgba(0,0,0,0.75)); padding: 4px 0 2px;
      }

      .vl-hints-col { display: flex; flex-direction: column; gap: 5px; padding-bottom: 2px; }
      body.mobile-mode .vl-hints-col { display: none; }
      .vl-hint-row { display: flex; align-items: center; gap: 7px; }
      .vl-key-pill {
        padding: 2px 7px; border-radius: 6px; background: rgba(100, 116, 139, 0.42);
        border: 1px solid rgba(255, 255, 255, 0.18); backdrop-filter: blur(6px);
        font-size: 10px; font-weight: 800; color: #f8fafc; white-space: nowrap;
      }
      .vl-key-desc { font-size: 11px; font-weight: 600; color: #e2e8f0; text-shadow: 0 1px 3px rgba(0,0,0,0.85); }

      #vl-bigmap-modal {
        display: none; position: fixed; inset: 0; z-index: 500;
        background: rgba(8, 11, 18, 0.92); backdrop-filter: blur(12px);
        flex-direction: column; padding: 18px;
      }
      #vl-bigmap-modal.open { display: flex; }
    `;
    document.head.appendChild(styleEl);
    const hudRoot = document.createElement('div');
    hudRoot.id = 'vl-hud-root';
    hudRoot.innerHTML = `
      <div class="vl-hud-tr">
        <div id="vl-brand-row" class="vl-brand-row">
          <div class="vl-server-pill">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2"><path d="M3 18h18M5 18L9 6l3 12 3-12 4 12"/></svg>
            <div>
              <div class="vl-server-title">ВЛАДИВОСТОК</div>
              <div class="vl-server-sub">ROLE PLAY</div>
            </div>
          </div>
        </div>

        <div class="vl-env-pill">
          <span id="vl-hud-time" class="vl-env-time">15:00</span>
          <span id="vl-hud-date">15.06.2026</span>
          <span id="vl-hud-temp" style="color:#38bdf8;">+22.0°C</span>
        </div>

        <div class="vl-cash-box">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>
          <span id="vl-hud-cash">15 000 ₽</span>
        </div>

        <div class="vl-vitals-row">
          <div id="vl-wanted-wrap" class="vl-wanted-wrap">
            <span id="vl-wanted-text" class="vl-wanted-text">0/10</span>
            <div class="vl-wanted-circle">
              <svg width="46" height="46" viewBox="0 0 46 46" style="position:absolute;inset:0;transform:rotate(-90deg);">
                <circle cx="23" cy="23" r="19" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="3.5"/>
                <circle id="vl-wanted-arc" cx="23" cy="23" r="19" fill="none" stroke="#ff2a4b" stroke-width="3.8" stroke-linecap="round" stroke-dasharray="119.38" stroke-dashoffset="119.38" style="transition:stroke-dashoffset 0.35s ease;"/>
              </svg>
              <svg id="vl-handcuffs-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="position:relative;z-index:2;">
                <circle cx="7" cy="15" r="4"/>
                <circle cx="17" cy="15" r="4"/>
                <path d="M9 11.5L11 9h2l2 2.5"/>
                <path d="M11 9V7h2v2"/>
              </svg>
            </div>
          </div>

          <div class="vl-bars-col">
            <div class="vl-bar-wrap">
              <div id="vl-bar-hp" class="vl-bar-fill" style="width:100%;background:linear-gradient(90deg,#dc2626,#ef4444);"></div>
              <div class="vl-bar-label"><span>ЗДОРОВЬЕ</span><span id="vl-val-hp">100</span></div>
            </div>
            <div id="vl-bar-armor" class="vl-bar-wrap" style="display:none;">
              <div id="vl-bar-armor-fill" class="vl-bar-fill" style="width:0%;background:linear-gradient(90deg,#2563eb,#60a5fa);"></div>
              <div class="vl-bar-label"><span>БРОНЯ</span><span id="vl-val-armor">0</span></div>
            </div>
            <div class="vl-bar-wrap">
              <div id="vl-bar-hunger" class="vl-bar-fill" style="width:100%;background:linear-gradient(90deg,#d97706,#f59e0b);"></div>
              <div class="vl-bar-label"><span>СЫТОСТЬ</span><span id="vl-val-hunger">100</span></div>
            </div>
            <div class="vl-bar-wrap">
              <div id="vl-bar-vigour" class="vl-bar-fill" style="width:100%;background:linear-gradient(90deg,#0284c7,#38bdf8);"></div>
              <div class="vl-bar-label"><span>БОДРОСТЬ</span><span id="vl-val-vigour">100</span></div>
            </div>
          </div>
        </div>
      </div>

      <div class="vl-radar-area">
        <div id="vl-radar-box" class="vl-radar-box interactive" title="Нажмите, чтобы открыть карту и поставить GPS-метку">
          <canvas id="vl-radar-canvas" width="144" height="144" style="width:100%;height:100%;display:block;"></canvas>
          <div class="vl-radar-hint">КАРТА / GPS</div>
        </div>
        <div id="vl-hints-col" class="vl-hints-col"></div>
      </div>
    `;
    VL.uiLayer.appendChild(hudRoot);

    const bigMapModal = document.createElement('div');
    bigMapModal.id = 'vl-bigmap-modal';
    bigMapModal.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/></svg>
          <span style="font-size:16px;font-weight:800;">КАРТА ВЛАДИВОСТОКА И GPS-НАВИГАТОР</span>
          <span style="font-size:12px;color:#94a3b8;">(ЛКМ по карте — поставить/снять метку)</span>
        </div>
        <div style="display:flex;gap:8px;">
          <button id="vl-bigmap-clear-gps" style="padding:7px 12px;border-radius:8px;border:1px solid rgba(248,113,113,0.4);background:rgba(185,28,28,0.35);color:#fecaca;font-size:12px;font-weight:700;cursor:pointer;">СБРОСИТЬ GPS</button>
          <button id="vl-bigmap-close" style="padding:7px 14px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(30,41,59,0.9);color:#fff;font-size:12px;font-weight:700;cursor:pointer;">ЗАКРЫТЬ [ESC]</button>
        </div>
      </div>
      <div style="flex:1;position:relative;border-radius:14px;overflow:hidden;border:1.5px solid rgba(56,189,248,0.35);background:#0f172a;">
        <canvas id="vl-bigmap-canvas" style="width:100%;height:100%;display:block;"></canvas>
      </div>
    `;
    document.body.appendChild(bigMapModal);

    const brandRow = document.getElementById('vl-brand-row');
    const existingModeBtn = VL.uiLayer.querySelector('button.interactive');
    if (brandRow && existingModeBtn) {
      existingModeBtn.style.position = 'static';
      brandRow.insertBefore(existingModeBtn, brandRow.firstChild);
    }
    VL.controlHintsContexts = {
      foot: [
        { key: 'WASD / ЦФЫВ', desc: 'Ходьба' },
        { key: 'SHIFT', desc: 'Ускорение' },
        { key: 'Я', desc: 'Присед (гуськом)' },
        { key: 'ЛКМ', desc: 'Удар' },
        { key: 'Е', desc: 'Чат' },
        { key: 'К', desc: 'Радиальное меню' },
        { key: 'ESC', desc: 'Меню' }
      ],
      vehicle: [
        { key: 'WASD / ЦФЫВ', desc: 'Газ / Тормоз / Руль' },
        { key: 'SPACE', desc: 'Ручной тормоз' },
        { key: 'F', desc: 'Выйти из авто' },
        { key: 'Е', desc: 'Чат' },
        { key: 'К', desc: 'Радиальное меню' }
      ]
    };

    VL.setControlHintsContext = function (ctxName) {
      const list = VL.controlHintsContexts[ctxName] || VL.controlHintsContexts.foot;
      const col = document.getElementById('vl-hints-col');
      if (!col) return;
      col.innerHTML = list.map(item => `
        <div class="vl-hint-row">
          <span class="vl-key-pill">${item.key}</span>
          <span class="vl-key-desc">${item.desc}</span>
        </div>
      `).join('');
    };
    VL.setControlHintsContext('foot');

    const radarCanvas = document.getElementById('vl-radar-canvas');
    const rctx = radarCanvas.getContext('2d');
    const bigMapCanvas = document.getElementById('vl-bigmap-canvas');
    const bmctx = bigMapCanvas.getContext('2d');

    function drawMapScene(c, w, h, centerX, centerY, zoomScale) {
      c.fillStyle = '#1e293b';
      c.fillRect(0, 0, w, h);

      const toMapX = (wx) => w * 0.5 + (wx - centerX) * zoomScale;
      const toMapY = (wy) => h * 0.5 + (wy - centerY) * zoomScale;

      c.fillStyle = '#334155';
      c.fillRect(0, toMapY(-320), w, (120 - (-320)) * zoomScale);

      c.fillStyle = '#64748b';
      c.fillRect(0, toMapY(120), w, (260 - 120) * zoomScale);

      const roadTop = toMapY(260);
      const roadH = (620 - 260) * zoomScale;
      c.fillStyle = '#0f172a';
      c.fillRect(0, roadTop, w, roadH);

      c.strokeStyle = 'rgba(248, 250, 252, 0.45)';
      c.lineWidth = Math.max(1, 2 * zoomScale * 5);
      c.setLineDash([10, 10]);
      c.beginPath();
      c.moveTo(0, roadTop + roadH * 0.5);
      c.lineTo(w, roadTop + roadH * 0.5);
      c.stroke();
      c.setLineDash([]);

      c.fillStyle = '#64748b';
      c.fillRect(0, toMapY(620), w, (748 - 620) * zoomScale);

      c.fillStyle = '#0c4a6e';
      c.fillRect(0, toMapY(748), w, h);

      for (let i = 0; i < VL.mapMarkers.length; i++) {
        const m = VL.mapMarkers[i];
        const mx = toMapX(m.x);
        const my = toMapY(m.y);
        c.fillStyle = m.color || '#38bdf8';
        c.beginPath();
        c.arc(mx, my, 4.5, 0, Math.PI * 2);
        c.fill();
        if (zoomScale > 0.14) {
          c.fillStyle = '#e2e8f0';
          c.font = '700 11px sans-serif';
          c.fillText(m.name, mx + 8, my + 4);
        }
      }

      const px = toMapX(VL.player.x);
      const py = toMapY(VL.player.y);
      if (VL.gpsTarget) {
        const gx = toMapX(VL.gpsTarget.x);
        const gy = toMapY(VL.gpsTarget.y);

        c.strokeStyle = '#facc15';
        c.lineWidth = 3;
        c.setLineDash([6, 4]);
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(gx, gy);
        c.stroke();
        c.setLineDash([]);

        c.fillStyle = '#ef4444';
        c.beginPath();
        c.arc(gx, gy, 6, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 1.5;
        c.stroke();
      }

      c.save();
      c.translate(px, py);
      const angle = Math.atan2(VL.player.lookY, VL.player.lookX);
      c.rotate(angle);
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.moveTo(7, 0);
      c.lineTo(-5, -4.5);
      c.lineTo(-2.5, 0);
      c.lineTo(-5, 4.5);
      c.closePath();
      c.fill();
      c.strokeStyle = '#ffffff';
      c.lineWidth = 1;
      c.stroke();
      c.restore();
    }

    function toggleBigMap(force) {
      const open = force !== undefined ? force : !bigMapModal.classList.contains('open');
      bigMapModal.classList.toggle('open', open);
      if (open) {
        VL.state.uiFocusCount++;
        bigMapCanvas.width = bigMapCanvas.clientWidth;
        bigMapCanvas.height = bigMapCanvas.clientHeight;
        drawMapScene(bmctx, bigMapCanvas.width, bigMapCanvas.height, VL.player.x, 300, 0.22);
      } else {
        VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
      }
    }

    document.getElementById('vl-radar-box').onclick = () => toggleBigMap(true);
    document.getElementById('vl-bigmap-close').onclick = () => toggleBigMap(false);
    document.getElementById('vl-bigmap-clear-gps').onclick = () => {
      VL.clearGpsTarget();
      drawMapScene(bmctx, bigMapCanvas.width, bigMapCanvas.height, VL.player.x, 300, 0.22);
    };

    bigMapCanvas.addEventListener('click', (e) => {
      const rect = bigMapCanvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const zoomScale = 0.22;
      const wx = VL.player.x + (cx - bigMapCanvas.width * 0.5) / zoomScale;
      const wy = 300 + (cy - bigMapCanvas.height * 0.5) / zoomScale;
      VL.setGpsTarget(wx, wy, 'Точка на карте');
      drawMapScene(bmctx, bigMapCanvas.width, bigMapCanvas.height, VL.player.x, 300, zoomScale);
    });

    VL.on('input:keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyR') {
        VL.emit('ui:toggleRadialMenu');
      } else if (e.code === 'Escape') {
        if (bigMapModal.classList.contains('open')) toggleBigMap(false);
        else VL.emit('ui:togglePauseMenu');
      }
    });
    const CIRCUMFERENCE = 2 * Math.PI * 19;

    VL.on('update', (dt) => {
      const p = VL.player;
      const isMoving = Math.hypot(VL.input.moveX, VL.input.moveY) > 0.05;
      const isSprinting = VL.input.sprint && isMoving && !p.crouching;

      p.hunger = Math.max(0, p.hunger - 0.045 * dt);

      const vigourDrain = isSprinting ? 0.55 : (isMoving ? 0.08 : 0.03);
      p.vigour = Math.max(0, p.vigour - vigourDrain * dt);

      if (p.vigour <= 1 && isSprinting) {
        p.stamina = Math.min(p.stamina, 15);
      }

      p.displayWanted += (p.wanted - p.displayWanted) * Math.min(1, dt * 10);
    });

    VL.registerLayer('ui', () => {
      const p = VL.player;

      const hh = String(Math.floor(VL.env.hour)).padStart(2, '0');
      const mm = String(Math.floor(VL.env.minute)).padStart(2, '0');
      document.getElementById('vl-hud-time').textContent = `${hh}:${mm}`;
      if (VL.calendar) {
        document.getElementById('vl-hud-date').textContent = VL.calendar.getFormattedDate();
      }
      const sign = VL.env.temperature > 0 ? '+' : '';
      document.getElementById('vl-hud-temp').textContent = `${sign}${VL.env.temperature.toFixed(1)}°C`;

      document.getElementById('vl-hud-cash').textContent = `${Math.floor(p.cash).toLocaleString('ru-RU')} ₽`;

      document.getElementById('vl-bar-hp').style.width = `${Math.max(0, Math.min(100, p.hp))}%`;
      document.getElementById('vl-val-hp').textContent = Math.round(p.hp);

      const armorWrap = document.getElementById('vl-bar-armor');
      if (p.armor > 0) {
        armorWrap.style.display = 'flex';
        document.getElementById('vl-bar-armor-fill').style.width = `${Math.min(100, p.armor)}%`;
        document.getElementById('vl-val-armor').textContent = Math.round(p.armor);
      } else {
        armorWrap.style.display = 'none';
      }

      document.getElementById('vl-bar-hunger').style.width = `${Math.round(p.hunger)}%`;
      document.getElementById('vl-val-hunger').textContent = Math.round(p.hunger);

      document.getElementById('vl-bar-vigour').style.width = `${Math.round(p.vigour)}%`;
      document.getElementById('vl-val-vigour').textContent = Math.round(p.vigour);

      const wantedWrap = document.getElementById('vl-wanted-wrap');
      const wantedText = document.getElementById('vl-wanted-text');
      const wantedArc = document.getElementById('vl-wanted-arc');
      const cuffsIcon = document.getElementById('vl-handcuffs-icon');

      if (p.wanted > 0) {
        wantedWrap.classList.add('active');
        wantedText.textContent = `${p.wanted}/10`;
        cuffsIcon.setAttribute('stroke', '#ff2a4b');
      } else {
        wantedWrap.classList.remove('active');
        cuffsIcon.setAttribute('stroke', '#cbd5e1');
      }

      const ratio = Math.max(0, Math.min(1, p.displayWanted / 10));
      wantedArc.style.strokeDashoffset = (CIRCUMFERENCE * (1 - ratio)).toFixed(2);

      drawMapScene(rctx, radarCanvas.width, radarCanvas.height, p.x, p.y, 0.11);
    }, 50);
  });
})();
