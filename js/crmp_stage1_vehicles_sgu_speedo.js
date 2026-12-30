(function () {
  'use strict';

  VL.registerModule('crmp_stage1_vehicles_sgu_speedo', function (VL) {
    // 1. Зачищаем старые слои отрисовки машин, чтобы не было наложений и артефактов
    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => ![44, 45, 46, 46.5, 46.8, 49.5, 55, 56].includes(l.priority));
    }

    // 2. Включаем СГУ, люстру и стробоскопы на ВСЕХ служебных машинах всех 7 фракций (МВД, ФСБ, ФСИН, СМП, Армия, Правительство, ТРК)
    function ensureServiceSgu(v) {
      if (!v) return false;
      const idName = `${v.id || ''} ${v.name || ''}`.toLowerCase();
      const isFrac = ['mvd', 'fsb', 'fsin', 'ems', 'army', 'gov', 'trk'].includes(v.fractionId);
      const byKeyword = idName.includes('дпс') || idName.includes('ппс') || idName.includes('полиц') ||
                        idName.includes('омон') || idName.includes('росгвард') || idName.includes('смп') ||
                        idName.includes('скорая') || idName.includes('реаним') || idName.includes('фсб') ||
                        idName.includes('фсин') || idName.includes('автозак') || idName.includes('ваи') ||
                        idName.includes('военн') || idName.includes('фсо') || idName.includes('кортеж') ||
                        idName.includes('прокурат') || idName.includes('следств');
      const hasSignals = !!(v.isService || isFrac || byKeyword || (v.tuning && v.tuning.sgu) || (v.beacon && v.beacon !== 'none'));
      if (hasSignals) {
        v.isService = true;
        v.hasLightbar = true;
        v.hasGrilleStrobes = true;
        v.strobes = true;
        if (!v.beacon || v.beacon === 'none') {
          v.beacon = (v.fractionId === 'ems' || v.fractionId === 'fsb' || v.fractionId === 'gov') ? 'blue_bar' : 'rb_bar';
        }
        v.tuning = Object.assign({ nitro: false, subwoofer: false, neon: false, airRide: false, sgu: true }, v.tuning || {});
      }
      return hasSignals;
    }

    // 3. Объёмная 3D-рация СГУ «ЭЛИНА» с решёткой динамика, микрофоном, витым шнуром и подсветкой
    const sgu3dStyle = document.createElement('style');
    sgu3dStyle.textContent = `
      #vl-sgu-remote {
        position: fixed !important; left: 315px !important; bottom: 18px !important; z-index: 48 !important;
        width: 132px !important; padding: 12px 10px 16px !important;
        border-radius: 22px 22px 34px 34px !important;
        background:
          radial-gradient(circle at 30% 18%, rgba(255,255,255,0.22), transparent 55%),
          linear-gradient(160deg, #1e293b 0%, #0f172a 55%, #070a12 100%) !important;
        border: 2px solid #475569 !important;
        box-shadow:
          0 16px 34px rgba(0, 0, 0, 0.85),
          inset 0 2px 6px rgba(255, 255, 255, 0.25),
          inset 0 -4px 10px rgba(0, 0, 0, 0.85) !important;
        display: none; flex-direction: column; align-items: center; gap: 8px;
        pointer-events: auto; user-select: none;
      }
      #vl-sgu-remote.visible { display: flex !important; }
      body.mobile-mode #vl-sgu-remote { left: 126px !important; top: 14px !important; bottom: auto !important; transform: scale(0.84); transform-origin: top left; }

      /* Боковая тангента PTT */
      #vl-sgu-remote::before {
        content: ''; position: absolute; left: -6px; top: 38px; width: 5px; height: 42px;
        border-radius: 4px 0 0 4px; background: linear-gradient(180deg, #ef4444, #991b1b);
        border: 1px solid #fca5a5; box-shadow: -2px 2px 6px rgba(0,0,0,0.7);
      }
      /* Витой кабель рации снизу */
      #vl-sgu-remote::after {
        content: ''; position: absolute; bottom: -18px; left: 50%; width: 14px; height: 18px;
        margin-left: -7px;
        background: repeating-linear-gradient(0deg, #090d16 0px, #334155 2px, #090d16 4px);
        border-radius: 0 0 6px 6px; box-shadow: 0 4px 8px rgba(0,0,0,0.8);
      }

      .vl-sgu-speaker-grille {
        width: 100%; height: 26px; border-radius: 9px;
        background:
          radial-gradient(#05070c 1.2px, transparent 1.3px) 0 0 / 5px 5px,
          linear-gradient(180deg, #090d16, #1e293b);
        border: 1px solid rgba(148, 163, 184, 0.35);
        box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.95);
        display: flex; align-items: center; justify-content: center;
      }
      .vl-sgu-badge {
        padding: 1px 6px; border-radius: 4px; background: rgba(15, 23, 42, 0.92);
        border: 1px solid rgba(56, 189, 248, 0.45);
        font-size: 7.5px; font-weight: 900; letter-spacing: 0.9px; color: #38bdf8;
      }
      .vl-sgu-3d-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; width: 100%; }
      .vl-sgu-3d-btn {
        padding: 7px 3px; border-radius: 9px; font-size: 8px; font-weight: 900; text-align: center;
        cursor: pointer; transition: transform 0.1s, box-shadow 0.15s;
        box-shadow: 0 4px 0 #05070c, 0 6px 10px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.45);
      }
      .vl-sgu-3d-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 #05070c; }
      .vl-sgu-3d-btn.ice { background: linear-gradient(180deg, #f8fafc, #94a3b8); border: 1px solid #ffffff; color: #0f172a; }
      .vl-sgu-3d-btn.crimson { background: linear-gradient(180deg, #ef4444, #7f1d1d); border: 1px solid #fca5a5; color: #ffffff; }
      .vl-sgu-3d-btn.lit {
        box-shadow: 0 0 14px #38bdf8, 0 3px 0 #05070c, inset 0 0 8px rgba(255,255,255,0.75) !important;
        border-color: #facc15 !important;
      }
    `;
    document.head.appendChild(sgu3dStyle);

    let sguBox = document.getElementById('vl-sgu-remote');
    if (!sguBox) {
      sguBox = document.createElement('div');
      sguBox.id = 'vl-sgu-remote';
      document.body.appendChild(sguBox);
    }

    sguBox.innerHTML = `
      <div class="vl-sgu-speaker-grille">
        <span class="vl-sgu-badge">ЭЛИНА • СГУ-200</span>
      </div>
      <div class="vl-sgu-3d-grid">
        <button id="vl-sgu3-g1" class="vl-sgu-3d-btn ice">КРЯК<br>СГУ 1</button>
        <button id="vl-sgu3-sir" class="vl-sgu-3d-btn crimson">СИРЕНА<br>W-Y</button>
        <button id="vl-sgu3-g2" class="vl-sgu-3d-btn ice">ГОРН<br>СГУ 2</button>
        <button id="vl-sgu3-lbar" class="vl-sgu-3d-btn crimson">ЛЮСТРА<br>МАЯКИ</button>
      </div>
      <button id="vl-sgu3-strobe" style="width:100%;padding:5px 6px;border-radius:8px;border:1px solid #38bdf8;background:linear-gradient(180deg,#0f172a,#05080f);color:#38bdf8;font-size:8px;font-weight:900;cursor:pointer;box-shadow:inset 0 1px 2px rgba(255,255,255,0.2);">
        СТРОБОСКОПЫ: ВЫКЛ
      </button>
    `;

    function bindSguRemoteControls() {
      const g1 = document.getElementById('vl-sgu3-g1');
      const g2 = document.getElementById('vl-sgu3-g2');
      const sir = document.getElementById('vl-sgu3-sir');
      const lbar = document.getElementById('vl-sgu3-lbar');
      const strb = document.getElementById('vl-sgu3-strobe');

      if (g1) g1.onpointerdown = () => VL.soundEngine && VL.soundEngine.playOneShot('sgu1');
      if (g2) g2.onpointerdown = () => VL.soundEngine && VL.soundEngine.playOneShot('sgu2');
      if (sir) {
        sir.onclick = () => {
          const veh = VL.player && VL.player.inVehicle;
          if (!veh) return;
          veh.sirenOn = !veh.sirenOn;
          if (VL.soundEngine) {
            if (veh.sirenOn) VL.soundEngine.startLoop('siren');
            else VL.soundEngine.stopLoop('siren');
          }
          refreshSgu3dUi(veh);
        };
      }
      if (lbar) {
        lbar.onclick = () => {
          const veh = VL.player && VL.player.inVehicle;
          if (!veh) return;
          veh.lightbarOn = !veh.lightbarOn;
          refreshSgu3dUi(veh);
        };
      }
      if (strb) {
        strb.onclick = () => {
          const veh = VL.player && VL.player.inVehicle;
          if (!veh) return;
          veh.grilleStrobesOn = !veh.grilleStrobesOn;
          refreshSgu3dUi(veh);
        };
      }
    }
    bindSguRemoteControls();

    function refreshSgu3dUi(veh) {
      const show = !!(veh && ensureServiceSgu(veh));
      sguBox.classList.toggle('visible', show);
      if (!show) return;
      const sir = document.getElementById('vl-sgu3-sir');
      const lbar = document.getElementById('vl-sgu3-lbar');
      const strb = document.getElementById('vl-sgu3-strobe');
      if (sir) sir.classList.toggle('lit', !!veh.sirenOn);
      if (lbar) lbar.classList.toggle('lit', !!veh.lightbarOn);
      if (strb) {
        strb.textContent = `СТРОБОСКОПЫ: ${veh.grilleStrobesOn ? 'ВКЛ' : 'ВЫКЛ'}`;
        strb.style.background = veh.grilleStrobesOn ? 'linear-gradient(180deg,#2563eb,#1e3a8a)' : 'linear-gradient(180deg,#0f172a,#05080f)';
        strb.style.color = veh.grilleStrobesOn ? '#ffffff' : '#38bdf8';
      }
    }
    // 4. Принудительное восстановление фотореалистичного спидометра справа внизу (с защитой от скрытия)
    const speedoFixStyle = document.createElement('style');
    speedoFixStyle.textContent = `
      #vl-speedo-hud {
        position: fixed !important; right: 20px !important; bottom: 18px !important; z-index: 49 !important;
        width: 286px !important; height: 184px !important;
        display: none; pointer-events: none; user-select: none;
      }
      #vl-speedo-hud.visible { display: block !important; }
    `;
    document.head.appendChild(speedoFixStyle);

    let spBox = document.getElementById('vl-speedo-hud');
    if (!spBox) {
      spBox = document.createElement('div');
      spBox.id = 'vl-speedo-hud';
      document.body.appendChild(spBox);
    }
    spBox.innerHTML = `<canvas id="vl-speedo-cv" width="286" height="184" style="width:286px;height:184px;display:block;"></canvas>`;

    function drawMiniArrowGauge(ctx, cx, cy, r, ratio, labelTop, lowLabel, highLabel, accentCol) {
      ctx.save();
      const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r + 4);
      bg.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
      bg.addColorStop(1, 'rgba(6, 9, 17, 0.98)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const startA = Math.PI * 0.82;
      const endA = Math.PI * 2.18;
      for (let i = 0; i <= 10; i++) {
        const f = i / 10;
        const a = startA + f * (endA - startA);
        ctx.strokeStyle = f <= 0.25 ? '#ef4444' : (f <= ratio ? accentCol : 'rgba(255,255,255,0.22)');
        ctx.lineWidth = i % 5 === 0 ? 2 : 1.1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
        ctx.lineTo(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1));
        ctx.stroke();
      }

      ctx.font = '900 7.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ef4444'; ctx.fillText(lowLabel, cx - r * 0.56, cy + r * 0.55);
      ctx.fillStyle = '#e2e8f0'; ctx.fillText(highLabel, cx + r * 0.56, cy + r * 0.55);
      ctx.fillStyle = '#94a3b8'; ctx.font = '800 6.5px sans-serif'; ctx.fillText(labelTop, cx, cy - r * 0.36);

      const clamped = Math.max(0, Math.min(1, ratio));
      const needleA = startA + clamped * (endA - startA);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.1;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(needleA) * (r - 5), cy + Math.sin(needleA) * (r - 5)); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawCrmpPhotoSpeedometer(veh) {
      const cv = document.getElementById('vl-speedo-cv');
      if (!cv || !veh) return;
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);

      const cx = 198, cy = 104, r = 68;
      const kmh = Math.round(Math.hypot(veh.vx || 0, veh.vy || 0) * 0.36);
      const maxKmh = veh.topKmh || 260;
      const speedRatio = Math.min(1, kmh / maxKmh);
      const fuelRatio = Math.max(0, Math.min(1, (veh.fuel || 0) / (veh.maxFuel || 70)));
      const hpVal = veh.health !== undefined ? veh.health : 100;
      const hpRatio = Math.max(0, Math.min(1, hpVal / 100));

      const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, r + 16);
      halo.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
      halo.addColorStop(0.75, 'rgba(6, 10, 18, 0.96)');
      halo.addColorStop(1, 'rgba(56, 189, 248, 0.22)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const startA = Math.PI * 0.75;
      const spanA = Math.PI * 1.45;
      for (let i = 0; i <= 32; i++) {
        const frac = i / 32;
        const ang = startA + frac * spanA;
        const active = frac <= speedRatio;
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
        ctx.rotate(ang);
        ctx.fillStyle = active ? (frac > 0.82 ? '#ef4444' : '#38bdf8') : 'rgba(255, 255, 255, 0.2)';
        if (active) { ctx.shadowColor = frac > 0.82 ? '#ef4444' : '#38bdf8'; ctx.shadowBlur = 7; }
        ctx.fillRect(i % 4 === 0 ? -9 : -5, -1.4, i % 4 === 0 ? 9 : 5, 2.8);
        ctx.restore();
      }

      const needleAng = startA + speedRatio * spanA;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(needleAng) * (r - 8), cy + Math.sin(needleAng) * (r - 8)); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 26px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(kmh), cx, cy + 28);
      ctx.fillStyle = '#38bdf8'; ctx.font = '800 9px sans-serif';
      ctx.fillText('KM/H', cx, cy + 39);
      ctx.fillStyle = '#94a3b8'; ctx.font = '800 9.5px monospace';
      ctx.fillText(String(Math.floor(veh.odometer || 0)).padStart(6, '0'), cx, cy + 52);

      drawMiniArrowGauge(ctx, 82, 62, 27, fuelRatio, 'ТОПЛИВО', 'E', 'F', '#4ade80');
      drawMiniArrowGauge(ctx, 82, 134, 27, hpRatio, 'ДВИГАТЕЛЬ', '0%', '100%', '#38bdf8');

      ctx.font = '900 9px sans-serif';
      ctx.fillStyle = veh.locked ? '#facc15' : '#475569'; ctx.fillText('ДВР', 152, 22);
      ctx.fillStyle = veh.engineOn ? '#4ade80' : '#475569'; ctx.fillText('ДВГ', 198, 18);
      ctx.fillStyle = veh.lightsMode > 0 ? '#38bdf8' : '#475569'; ctx.fillText('ФАР', 244, 22);

      if (hpVal <= 50) {
        const blink = hpVal <= 20 ? (Math.sin((VL.time ? VL.time.elapsed : 0) * 12) > 0) : true;
        if (blink) {
          ctx.save();
          ctx.translate(146, 132);
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#facc15';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 10;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.roundRect(-10, -6, 18, 11, 2); ctx.stroke();
          ctx.fillRect(-5, -9, 8, 2.5);
          ctx.fillRect(-13, -3, 3, 5);
          ctx.fillRect(8, -4, 3, 7);
          ctx.font = '900 6.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('CHECK', 0, 13);
          ctx.restore();
        }
      }
    }

    // 5. Климат-контроль колёсиком мыши со звуком щелчка реле
    let relayAudioCtx = null;
    function playRelayClickSound() {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        if (!relayAudioCtx) relayAudioCtx = new Ctor();
        if (relayAudioCtx.state === 'suspended') relayAudioCtx.resume();
        const now = relayAudioCtx.currentTime;
        const osc = relayAudioCtx.createOscillator();
        const gain = relayAudioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1450, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.022);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
        osc.connect(gain); gain.connect(relayAudioCtx.destination);
        osc.start(now); osc.stop(now + 0.028);
      } catch (_) {}
    }

    window.addEventListener('wheel', (e) => {
      const dial = e.target && e.target.closest && e.target.closest('#vl-dial-temp, #vl-dial-fan');
      if (!dial) return;
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      e.preventDefault(); e.stopPropagation();
      const step = e.deltaY < 0 ? 1 : -1;
      if (dial.id === 'vl-dial-temp') {
        const prev = veh.climateTarget ?? 21;
        veh.climateTarget = Math.max(16, Math.min(30, prev + step));
        if (veh.climateTarget !== prev) playRelayClickSound();
      } else {
        const prev = veh.fanLevel ?? 2;
        veh.fanLevel = Math.max(0, Math.min(4, prev + step));
        if (veh.fanLevel !== prev) playRelayClickSound();
      }
      const tCap = document.querySelector('#vl-dial-temp .vl-dial-cap');
      const fCap = document.querySelector('#vl-dial-fan .vl-dial-cap');
      if (tCap) tCap.innerHTML = `<span style="color:#38bdf8;">${veh.climateTarget ?? 21}°C</span><span style="font-size:7px;color:#94a3b8;">КЛИМАТ</span>`;
      if (fCap) fCap.innerHTML = `<span style="color:#facc15;">${veh.fanLevel ?? 2} СК.</span><span style="font-size:7px;color:#94a3b8;">ОБДУВ</span>`;
    }, { passive: false, capture: true });
    const fxParticles = [];
    const tireTracks = [];

    function spawnFx(kind, x, y, vx, vy, size, life) {
      fxParticles.push({ kind, x, y, vx, vy, size, life, maxLife: life });
      if (fxParticles.length > 300) fxParticles.shift();
    }

    VL.on('update', (dt) => {
      const list = VL.fractionVehicles || [];
      const inVeh = VL.player && VL.player.inVehicle;
      const brakeKey = !!(VL.input && VL.input.keys && VL.input.keys.Space);
      const nitroKey = !!(VL.input && (VL.input.sprint || (VL.input.keys && (VL.input.keys.ShiftLeft || VL.input.keys.ShiftRight))));

      // Гарантированный показ спидометра и 3D-рации СГУ при нахождении за рулём
      if (inVeh) {
        spBox.classList.add('visible');
        drawCrmpPhotoSpeedometer(inVeh);
        refreshSgu3dUi(inVeh);
      } else {
        spBox.classList.remove('visible');
        sguBox.classList.remove('visible');
      }

      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v) continue;
        ensureServiceSgu(v);
        const dir = v.dir || 1;
        const spd = Math.hypot(v.vx || 0, v.vy || 0);
        const isDamaged = !!(v.isDestroyed || v.isBurning || (v.health !== undefined && v.health <= 20));

        // Дым из выхлопной трубы при заведённом двигателе
        if (v.engineOn && !isDamaged && !(v.id || '').includes('cybertruck')) {
          if (Math.random() < (spd > 40 ? 0.55 : 0.28)) {
            spawnFx('exhaust', v.x - dir * 78, v.y - 3, -dir * (24 + spd * 0.14), -7 - Math.random() * 7, 3.2 + Math.random() * 2.2, 0.62);
          }
        }
        // Пламя нитро
        if (v === inVeh && v.engineOn && !isDamaged && nitroKey && v.tuning && v.tuning.nitro && spd > 50) {
          spawnFx('nitro_flame', v.x - dir * 78, v.y - 3, -dir * 180, (Math.random() - 0.5) * 14, 5.5, 0.15);
        }
        // Пыль, следы шин и искры при торможении
        if (v === inVeh && brakeKey && spd > 75) {
          const rx = v.x - dir * 48;
          tireTracks.push({ x: rx, y: v.y + 5, alpha: 0.45 });
          if (tireTracks.length > 160) tireTracks.shift();
          if (Math.random() < 0.75) spawnFx('tire_dust', rx, v.y + 3, -dir * 18, -12, 6, 0.68);
          if (spd > 175 && Math.random() < 0.45) spawnFx('spark', rx, v.y + 4, -dir * 70, -22, 2.2, 0.26);
        }
      }

      for (let i = tireTracks.length - 1; i >= 0; i--) {
        tireTracks[i].alpha -= dt * 0.035;
        if (tireTracks[i].alpha <= 0) tireTracks.splice(i, 1);
      }
      for (let i = fxParticles.length - 1; i >= 0; i--) {
        const pt = fxParticles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt;
        if (pt.kind === 'exhaust' || pt.kind === 'tire_dust') pt.size += dt * 13;
        if (pt.kind === 'spark') pt.vy += 180 * dt;
        pt.life -= dt;
        if (pt.life <= 0) fxParticles.splice(i, 1);
      }
    });

    // Универсальная векторная каллиграфия для АБСОЛЮТНО ВСЕХ надписей на машинах
    function drawArtisticLiveryText(c, v, dir, isDamaged, yPos = -16) {
      const text = (v.sideText || v.hoodText || '').trim();
      if (!text) return;

      c.save();
      c.scale(dir, 1);
      const upper = text.toUpperCase();
      let fillMain = '#ffffff', fillTop = '#f8fafc', strokeCol = '#090d16', wingCol = '#38bdf8';

      if (isDamaged) {
        fillMain = '#64748b'; fillTop = '#94a3b8'; wingCol = null;
      } else if (upper.includes('ДПС') || upper.includes('ППС') || upper.includes('ПОЛИЦ') || upper.includes('ОМОН')) {
        fillMain = '#1d4ed8'; fillTop = '#60a5fa'; strokeCol = '#ffffff'; wingCol = '#ef4444';
      } else if (upper.includes('103') || upper.includes('03') || upper.includes('СКОРАЯ') || upper.includes('МЕД') || upper.includes('РЕАНИМ')) {
        fillMain = '#dc2626'; fillTop = '#f87171'; strokeCol = '#ffffff'; wingCol = '#dc2626';
      } else if (upper.includes('РОСГВАРДИЯ')) {
        fillMain = '#881337'; fillTop = '#f43f5e'; strokeCol = '#ffffff'; wingCol = '#facc15';
      } else if (upper.includes('СЛЕДСТВЕННЫЙ') || upper.includes('ПРОКУРАТУРА')) {
        fillMain = '#eab308'; fillTop = '#fef08a'; strokeCol = '#7f1d1d'; wingCol = '#dc2626';
      } else if (upper.includes('ФСБ')) {
        fillMain = '#e0f2fe'; fillTop = '#ffffff'; strokeCol = '#1e3a8a'; wingCol = '#38bdf8';
      } else if (upper.includes('ФСИН')) {
        fillMain = '#059669'; fillTop = '#34d399'; strokeCol = '#ffffff'; wingCol = '#10b981';
      } else if (upper.includes('НОВОСТНАЯ') || upper.includes('ТРК')) {
        fillMain = '#facc15'; fillTop = '#fef9c3'; strokeCol = '#1e1b4b'; wingCol = '#ec4899';
      } else if (upper.includes('ВАИ') || upper.includes('ВОЕННАЯ') || upper.includes('ВВО') || upper.includes('ВС РФ') || upper.includes('ГВАРДИЯ')) {
        fillMain = '#facc15'; fillTop = '#fef08a'; strokeCol = '#1b2415'; wingCol = '#dc2626';
      }

      c.transform(1, 0, -0.22, 1, 0, 0);
      const fontSize = text.length > 16 ? 5.6 : (text.length > 10 ? 6.8 : 8.4);
      c.font = `900 ${fontSize}px "Arial Black", "Segoe UI", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      const textW = c.measureText(text).width;

      c.fillStyle = 'rgba(0, 0, 0, 0.72)';
      c.fillText(text, -2.0, yPos + 1.0);
      c.lineJoin = 'round'; c.lineWidth = 2.1; c.strokeStyle = strokeCol;
      c.strokeText(text, -3, yPos);

      const tGrad = c.createLinearGradient(0, yPos - fontSize * 0.55, 0, yPos + fontSize * 0.55);
      tGrad.addColorStop(0, fillTop); tGrad.addColorStop(0.55, fillMain); tGrad.addColorStop(1, fillTop);
      c.fillStyle = tGrad;
      c.fillText(text, -3, yPos);

      if (wingCol) {
        const ws = textW * 0.5 + 4;
        c.fillStyle = wingCol;
        c.fillRect(-3 - ws - 8, yPos - 1.5, 8, 1.3);
        c.fillRect(-3 + ws, yPos - 1.5, 8, 1.3);
      }
      c.restore();
    }
    // 6. Индивидуальные габариты и паспорта кузовов для АБСОЛЮТНО ВСЕХ машин (текущих и будущих)
    function hexToRgb(hex) {
      const clean = (hex || '#1e293b').replace('#', '');
      const num = parseInt(clean.length === 3 ? clean.split('').map(x => x + x).join('') : clean, 16);
      return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
    }

    function shadeColor(hex, factor) {
      const { r, g, b } = hexToRgb(hex);
      const clamp = (v) => Math.max(0, Math.min(255, Math.round(v * factor)));
      return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
    }

    function getVehicleBlueprint(v) {
      const s = `${v.id || ''} ${v.name || ''} ${v.body || ''} ${v.bodyStyle || ''}`.toLowerCase();
      // 1. Спецтехника и уникальные кузова (проверяем первыми, чтобы не перепутались с автобусами/грузовиками)
      if (s.includes('tank') || s.includes('т-34')) return { style: 'tank', len: 174, bodyH: 22, roofH: 22, wheelR: 11, heavy: true };
      if (s.includes('moto') || s.includes('мото')) return { style: 'moto', len: 82, bodyH: 20, roofH: 0, wheelR: 14, heavy: false };
      if (s.includes('cybertruck')) return { style: 'cybertruck', len: 174, bodyH: 25, roofH: 23, wheelR: 15, heavy: true };

      // 2. Автозаки ФСИН (6x6 и 4x2)
      if (s.includes('автозак') || (v.fractionId === 'fsin' && (s.includes('камаз') || s.includes('газ-3309') || s.includes('truck')))) {
        const is2Axle = s.includes('3309') || s.includes('2axle');
        return { style: is2Axle ? 'prison_2axle' : 'prison_3axle', len: is2Axle ? 178 : 198, bodyH: 32, roofH: 26, wheelR: is2Axle ? 15.5 : 16.5, heavy: true };
      }

      // 3. Армейские грузовики 6x6 (КамАЗ, Урал)
      if (s.includes('камаз') || s.includes('урал') || s.includes('truck')) {
        return { style: 'truck_army', len: 198, bodyH: 32, roofH: 26, wheelR: 16.5, heavy: true };
      }

      // 4. Кареты скорой помощи и современные микроавтобусы (Sprinter, ГАЗель Next, Transit, Multivan)
      if (s.includes('буханка') || s.includes('buhanka')) {
        return { style: 'buhanka', len: 138, bodyH: 33, roofH: 15, wheelR: 14, heavy: true };
      }
      if (s.includes('смп') || s.includes('скорая') || s.includes('реаним') || s.includes('газель') || s.includes('sprinter') || s.includes('transit') || s.includes('multivan') || s.includes('minibus') || s.includes('minivan')) {
        return { style: 'van_sprinter', len: 178, bodyH: 34, roofH: 17, wheelR: 14, heavy: false };
      }

      // 5. Автобус ПАЗ-3205
      if (s.includes('паз') || s.includes('bus')) {
        return { style: 'bus', len: 186, bodyH: 48, roofH: 0, wheelR: 15, heavy: true };
      }

      // 6. Внедорожники и броневики
      if (s.includes('patriot') || s.includes('уаз') || s.includes('niva') || s.includes('нива')) {
        return { style: 'short_suv', len: 136, bodyH: 27, roofH: 20, wheelR: 14.5, heavy: true };
      }
      if (s.includes('gelik') || s.includes('g63') || s.includes('g_wagon')) {
        return { style: 'g_wagon', len: 146, bodyH: 28, roofH: 21, wheelR: 15, heavy: true };
      }
      if (s.includes('armored') || s.includes('тигр') || s.includes('патруль')) {
        return { style: 'armored', len: 168, bodyH: 30, roofH: 20, wheelR: 16, heavy: true };
      }
      if (s.includes('cruiser') || s.includes('lc200') || s.includes('lc300') || s.includes('komendant') || s.includes('explorer') || s.includes('gle') || s.includes('suv')) {
        return { style: 'full_suv', len: 176, bodyH: 29, roofH: 21, wheelR: 15, heavy: true };
      }

      // 7. Суперкары, спортседаны, лифтбеки и лимузины
      if (s.includes('r8') || s.includes('supercar')) {
        return { style: 'audi_r8', len: 154, bodyH: 19, roofH: 13.5, wheelR: 13.5, heavy: false };
      }
      if (s.includes('bmw') || s.includes('бмв')) {
        return { style: 'bmw_sport', len: 164, bodyH: 23, roofH: 16, wheelR: 13.5, heavy: false };
      }
      if (s.includes('audi') || s.includes('ауди')) {
        return { style: 'audi_sedan', len: 164, bodyH: 23, roofH: 16, wheelR: 13.5, heavy: false };
      }
      if (s.includes('granta') || s.includes('гранта') || s.includes('vesta') || s.includes('octavia') || s.includes('октавия')) {
        return { style: 'compact_liftback', len: 148, bodyH: 23, roofH: 16.5, wheelR: 13, heavy: false };
      }
      if (s.includes('limo') || s.includes('limousine')) {
        return { style: 'limo_long', len: 198, bodyH: 24, roofH: 16.5, wheelR: 14, heavy: false };
      }
      if (s.includes('aurus') || s.includes('maybach') || s.includes('rolls') || s.includes('s-class') || s.includes('w222')) {
        return { style: 'luxury_sedan', len: 176, bodyH: 24, roofH: 16.5, wheelR: 14, heavy: false };
      }
      return { style: 'business_sedan', len: 164, bodyH: 23.5, roofH: 16.5, wheelR: 13.5, heavy: false };
    }

    function drawCabinPeople(c, v, driverX, passX, floorY, maxHeadTopY, isVan) {
      if (v.tint) return;
      const occs = [];
      if (VL.player && VL.player.inVehicle === v) occs.push({ ent: VL.player, x: driverX, drv: true });
      const npcs = VL.npcs || [];
      let pOff = 0;
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (!n) continue;
        if (n.inVehicle === v || (n.inVehicle === true && Math.hypot(n.x - v.x, n.y - v.y) < 95)) {
          occs.push({ ent: n, x: passX - pOff, drv: false });
          pOff += isVan ? 18 : 14;
          if (occs.length >= (isVan ? 3 : 2)) break;
        }
      }

      const headY = maxHeadTopY + 5.5;
      const shoulderY = headY + 4.2;

      c.fillStyle = '#1e293b';
      c.beginPath();
      c.roundRect(driverX - 5, headY - 1, 3.2, Math.max(4, floorY - headY), 1.4);
      c.roundRect(passX - 5, headY - 1, 3.2, Math.max(4, floorY - headY), 1.4);
      c.fill();

      c.strokeStyle = '#090d16'; c.lineWidth = 1.7;
      c.beginPath(); c.moveTo(driverX + 7.5, floorY - 1); c.lineTo(driverX + 4.5, shoulderY - 1); c.stroke();

      for (let i = 0; i < occs.length; i++) {
        const { ent, x: ox, drv } = occs[i];
        const topCol = (ent.activeUniform && ent.activeUniform.top) || (ent.customStyle && ent.customStyle.topColor) || '#1d2026';
        const skinCol = (ent.appearance && ent.appearance.skinTone) || '#f1c6a7';
        const hairCol = (ent.appearance && ent.appearance.hairColor) || '#2c1b12';

        c.fillStyle = topCol;
        c.beginPath(); c.roundRect(ox - 4.2, shoulderY, 8.4, Math.max(3, floorY - shoulderY), [3, 3, 0, 0]); c.fill();
        if (drv) {
          c.strokeStyle = topCol; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(ox + 1, shoulderY + 1.5); c.lineTo(ox + 6.5, shoulderY + 0.5); c.stroke();
        }
        c.fillStyle = skinCol;
        c.beginPath(); c.arc(ox + 0.4, headY, 3.8, 0, Math.PI * 2); c.fill();
        if (ent.activeUniform && ent.activeUniform.hat && ent.activeUniform.hat !== 'none') {
          c.fillStyle = '#0f172a';
          c.beginPath(); c.ellipse(ox + 0.6, headY - 2.8, 5.5, 1.8, 0, 0, Math.PI * 2); c.fill();
        } else {
          c.fillStyle = hairCol;
          c.beginPath(); c.arc(ox, headY - 0.6, 4.1, Math.PI * 0.75, Math.PI * 2.15); c.fill();
        }
      }
    }

    function drawUltraWheel(c, wx, wy, r, isHeavy, rot, isDamaged) {
      c.save();
      c.translate(wx, wy);
      c.fillStyle = '#030508';
      c.beginPath(); c.arc(0, -1, r + 3.4, Math.PI * 0.94, Math.PI * 2.06); c.fill();

      const tireGrad = c.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.52, 0, 0, r);
      tireGrad.addColorStop(0, isDamaged ? '#18181b' : '#2d323c');
      tireGrad.addColorStop(0.76, '#101319');
      tireGrad.addColorStop(1, '#05070a');
      c.fillStyle = tireGrad;
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();

      const rimR = r * (isHeavy ? 0.54 : 0.67);
      c.fillStyle = '#475569'; c.beginPath(); c.arc(0, 0, rimR * 0.88, 0, Math.PI * 2); c.fill();
      c.fillStyle = isHeavy ? '#1e293b' : '#dc2626';
      c.beginPath(); c.arc(-rimR * 0.42, -rimR * 0.22, rimR * 0.34, Math.PI * 0.65, Math.PI * 1.45); c.lineTo(0, 0); c.closePath(); c.fill();

      const rimGrad = c.createLinearGradient(-rimR, -rimR, rimR, rimR);
      rimGrad.addColorStop(0, isDamaged ? '#64748b' : '#ffffff');
      rimGrad.addColorStop(0.45, '#cbd5e1');
      rimGrad.addColorStop(1, '#1e293b');
      c.strokeStyle = rimGrad; c.lineWidth = isHeavy ? 2.6 : 1.8;
      c.beginPath(); c.arc(0, 0, rimR, 0, Math.PI * 2); c.stroke();

      const spokes = isHeavy ? 6 : 5;
      c.lineWidth = isHeavy ? 2.1 : 1.45;
      for (let k = 0; k < spokes; k++) {
        const baseA = (rot || 0) + (k * Math.PI * 2) / spokes;
        c.beginPath();
        c.moveTo(Math.cos(baseA) * (rimR * 0.24), Math.sin(baseA) * (rimR * 0.24));
        c.lineTo(Math.cos(baseA - 0.14) * (rimR * 0.95), Math.sin(baseA - 0.14) * (rimR * 0.95));
        c.moveTo(Math.cos(baseA) * (rimR * 0.24), Math.sin(baseA) * (rimR * 0.24));
        c.lineTo(Math.cos(baseA + 0.14) * (rimR * 0.95), Math.sin(baseA + 0.14) * (rimR * 0.95));
        c.stroke();
      }
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(0, 0, rimR * 0.28, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    function drawBrandGrilleAndPlate(c, v, style, halfL, bodyH, isDamaged) {
      c.save();
      c.fillStyle = isDamaged ? '#09090b' : '#0a0e16';
      c.beginPath(); c.roundRect(halfL - 5.5, -7, 7, 7.5, [1, 3.5, 3.5, 1]); c.fill();

      const isTall = style.includes('suv') || style === 'g_wagon' || style === 'van_sprinter' || style.startsWith('truck') || style.startsWith('prison') || style === 'armored';
      const gTop = -bodyH + (isTall ? 9 : 7.5);
      const gH = isTall ? 11 : 8;
      const gW = 4.4;

      c.fillStyle = '#06090f';
      c.strokeStyle = isDamaged ? '#334155' : (style === 'luxury_sedan' || style === 'limo_long' ? '#facc15' : '#e2e8f0');
      c.lineWidth = (style === 'luxury_sedan' || style === 'limo_long') ? 1.4 : 1.05;
      c.beginPath();
      if (style === 'bmw_sport') {
        c.roundRect(halfL - gW + 1, gTop, gW, gH * 0.46, 2);
        c.roundRect(halfL - gW + 1, gTop + gH * 0.52, gW, gH * 0.46, 2);
      } else {
        c.roundRect(halfL - gW + 1, gTop, gW, gH, [1, 3, 3, 1]);
      }
      c.fill(); c.stroke();

      c.strokeStyle = (style === 'luxury_sedan' || style === 'limo_long') ? '#f8fafc' : '#64748b';
      c.lineWidth = 0.75;
      c.beginPath();
      for (let gy = gTop + 2; gy < gTop + gH - 1.5; gy += 2.2) {
        c.moveTo(halfL - gW + 1.5, gy); c.lineTo(halfL + 0.5, gy);
      }
      c.stroke();

      c.fillStyle = (style === 'bmw_sport') ? '#38bdf8' : ((style === 'luxury_sedan' || style === 'limo_long') ? '#facc15' : '#e2e8f0');
      c.beginPath(); c.arc(halfL - 1.5, gTop - 2.2, 1.4, 0, Math.PI * 2); c.fill();

      const isPolice = !!v.policePlate;
      c.fillStyle = isPolice ? '#1d4ed8' : '#ffffff';
      c.strokeStyle = '#090d16'; c.lineWidth = 0.7;
      c.beginPath(); c.roundRect(halfL - 1.2, -6.5, 3.3, 5.2, 0.8); c.fill(); c.stroke();
      c.fillStyle = isPolice ? '#ffffff' : '#0f172a';
      c.fillRect(halfL - 0.3, -5.5, 1.4, 2.4);
      c.fillStyle = '#dc2626';
      c.fillRect(halfL - 0.3, -2.5, 1.4, 0.9);
      c.restore();
    }

    // Чистый многослойный камуфляж для техники Армии, ФСИН и Росгвардии/ОМОН
    function drawCamoPatternOverlay(c, v, halfL, bodyH, isDamaged) {
      if (isDamaged) return;
      const idName = `${v.id || ''} ${v.name || ''}`.toLowerCase();
      const isArmy = v.fractionId === 'army' || idName.includes('арм') || idName.includes('вво') || idName.includes('тигр') || idName.includes('военн');
      const isUrbanBlue = (v.fractionId === 'fsin' && !v.stripe) || idName.includes('омон') || idName.includes('росгвард');
      if (!isArmy && !isUrbanBlue) return;

      c.save();
      const col1 = isArmy ? 'rgba(28, 38, 20, 0.55)' : 'rgba(15, 23, 42, 0.45)';
      const col2 = isArmy ? 'rgba(110, 102, 72, 0.45)' : 'rgba(148, 163, 184, 0.35)';

      c.fillStyle = col1;
      for (let x = -halfL + 16; x < halfL - 22; x += 34) {
        c.beginPath(); c.roundRect(x, -bodyH + 5, 16, 7, 3); c.fill();
        c.beginPath(); c.roundRect(x + 8, -11, 14, 6, 3); c.fill();
      }
      c.fillStyle = col2;
      for (let x = -halfL + 28; x < halfL - 26; x += 38) {
        c.beginPath(); c.roundRect(x, -bodyH + 10, 14, 6, 3); c.fill();
      }
      c.restore();
    }

    function drawVolumetricOpticsAndSignals(c, v, noseX, headY, roofY, roofCenterX, rearBeaconX, halfL, bodyH, isDamaged, t) {
      const lightsOn = !isDamaged && v.engineOn && v.lightsMode > 0;
      const isHigh = v.lightsMode === 2;

      if (lightsOn) {
        const beamLen = isHigh ? 255 : 155;
        const spreadTop = isHigh ? -34 : -18;
        const spreadBot = isHigh ? 44 : 26;

        c.save();
        const aura = c.createRadialGradient(noseX + 25, headY + 6, 4, noseX + beamLen * 0.45, headY + 10, beamLen * 0.65);
        aura.addColorStop(0, isHigh ? 'rgba(224, 242, 254, 0.42)' : 'rgba(254, 249, 195, 0.32)');
        aura.addColorStop(0.55, 'rgba(186, 230, 253, 0.12)');
        aura.addColorStop(1, 'rgba(186, 230, 253, 0)');
        c.fillStyle = aura;
        c.beginPath(); c.ellipse(noseX + beamLen * 0.42, headY + 8, beamLen * 0.55, spreadBot * 1.15, 0.04, 0, Math.PI * 2); c.fill();

        const beam = c.createLinearGradient(noseX, headY, noseX + beamLen, headY + 8);
        beam.addColorStop(0, isHigh ? 'rgba(255, 255, 255, 0.58)' : 'rgba(254, 249, 195, 0.44)');
        beam.addColorStop(0.4, 'rgba(224, 242, 254, 0.2)');
        beam.addColorStop(1, 'rgba(186, 230, 253, 0)');
        c.fillStyle = beam;
        c.beginPath();
        c.moveTo(noseX, headY - 2);
        c.quadraticCurveTo(noseX + beamLen * 0.5, spreadTop * 0.7, noseX + beamLen, spreadTop);
        c.lineTo(noseX + beamLen, spreadBot);
        c.quadraticCurveTo(noseX + beamLen * 0.5, spreadBot * 0.75, noseX, headY + 4);
        c.closePath(); c.fill();
        c.restore();
      }

      c.save();
      c.fillStyle = isDamaged ? '#18181b' : '#090d16';
      c.strokeStyle = '#475569'; c.lineWidth = 0.8;
      c.beginPath(); c.roundRect(noseX - 9, headY - 1, 9, 5.5, [2, 3.5, 2, 1]); c.fill(); c.stroke();
      if (!isDamaged) {
        c.fillStyle = lightsOn ? '#ffffff' : '#cbd5e1';
        c.beginPath(); c.arc(noseX - 5.8, headY + 2, 1.6, 0, Math.PI * 2); c.arc(noseX - 2.3, headY + 2, 1.7, 0, Math.PI * 2); c.fill();
        c.strokeStyle = lightsOn ? '#38bdf8' : '#94a3b8'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(noseX - 8.5, headY - 0.2); c.lineTo(noseX - 1, headY + 0.5); c.stroke();
        if (lightsOn) {
          const lg = c.createRadialGradient(noseX - 2, headY + 2, 0.5, noseX - 2, headY + 2, 15);
          lg.addColorStop(0, 'rgba(255, 255, 255, 0.95)'); lg.addColorStop(0.45, 'rgba(186, 230, 253, 0.45)'); lg.addColorStop(1, 'rgba(186, 230, 253, 0)');
          c.fillStyle = lg; c.beginPath(); c.arc(noseX - 2, headY + 2, 15, 0, Math.PI * 2); c.fill();
        }
      }
      c.restore();

      if (isDamaged) return;
      const pulse = Math.sin(t * 16) > 0;
      const fastFlash = Math.sin(t * 28) > 0;
      const isRB = v.beacon === 'rb_bar';

      // Стробоскопы в решётке светят СТРОГО ВПЕРЁД
      if (v.grilleStrobesOn && v.strobes) {
        const sx = halfL - 1.5;
        const sy = -bodyH + 11.5;
        const stCol = fastFlash ? '#38bdf8' : '#ef4444';
        const stCore = fastFlash ? '#ffffff' : '#fecaca';

        const fwdCone = c.createLinearGradient(sx, sy, sx + 95, sy);
        fwdCone.addColorStop(0, fastFlash ? 'rgba(56, 189, 248, 0.65)' : 'rgba(239, 68, 68, 0.55)');
        fwdCone.addColorStop(0.45, fastFlash ? 'rgba(56, 189, 248, 0.2)' : 'rgba(239, 68, 68, 0.16)');
        fwdCone.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = fwdCone;
        c.beginPath();
        c.moveTo(sx, sy - 2); c.lineTo(sx + 95, sy - 22); c.lineTo(sx + 95, sy + 24); c.lineTo(sx, sy + 2);
        c.closePath(); c.fill();

        c.fillStyle = stCore; c.fillRect(sx - 1.5, sy - 2.2, 3, 4.4);
        const stHalo = c.createRadialGradient(sx + 2, sy, 1, sx + 2, sy, 16);
        stHalo.addColorStop(0, stCore); stHalo.addColorStop(0.4, stCol); stHalo.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = stHalo; c.beginPath(); c.arc(sx + 2, sy, 16, 0, Math.PI * 2); c.fill();
      }

      if (v.lightbarOn && v.beacon && v.beacon !== 'none') {
        const isRed = isRB && !pulse;
        const gx = roofCenterX + (pulse ? -16 : 16);
        const rg = c.createRadialGradient(gx, roofY - 4, 4, gx, 6, 128);
        rg.addColorStop(0, isRed ? 'rgba(239, 68, 68, 0.42)' : 'rgba(56, 189, 248, 0.42)');
        rg.addColorStop(0.45, isRed ? 'rgba(220, 38, 38, 0.15)' : 'rgba(2, 132, 199, 0.15)');
        rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = rg; c.beginPath(); c.ellipse(gx, 6, 128, 44, 0, 0, Math.PI * 2); c.fill();
      }

      if (v.beacon === 'single_blue') {
        const bx = roofCenterX + 6;
        c.fillStyle = '#cbd5e1'; c.fillRect(bx - 4.2, roofY - 2, 8.4, 2);
        const capGrad = c.createRadialGradient(bx - 1.5, roofY - 7, 1, bx, roofY - 5, 6);
        capGrad.addColorStop(0, (v.lightbarOn && pulse) ? '#ffffff' : '#60a5fa');
        capGrad.addColorStop(0.55, (v.lightbarOn && pulse) ? '#38bdf8' : '#1d4ed8');
        capGrad.addColorStop(1, '#172554');
        c.fillStyle = capGrad;
        c.beginPath(); c.arc(bx, roofY - 4.5, 4.4, Math.PI, 0); c.lineTo(bx + 4.4, roofY - 2); c.lineTo(bx - 4.4, roofY - 2); c.closePath(); c.fill();

        if (v.lightbarOn && pulse) {
          const au = c.createRadialGradient(bx, roofY - 5, 1, bx, roofY - 5, 32);
          au.addColorStop(0, 'rgba(224, 242, 254, 0.95)'); au.addColorStop(0.4, 'rgba(56, 189, 248, 0.45)'); au.addColorStop(1, 'rgba(56, 189, 248, 0)');
          c.fillStyle = au; c.beginPath(); c.arc(bx, roofY - 5, 32, 0, Math.PI * 2); c.fill();
        }
      } else if (v.beacon === 'rb_bar' || v.beacon === 'blue_bar') {
        const lx = roofCenterX;
        c.fillStyle = '#0f172a';
        c.fillRect(lx - 11, roofY - 2.5, 3.5, 2.5);
        c.fillRect(lx + 7.5, roofY - 2.5, 3.5, 2.5);
        c.fillStyle = '#cbd5e1';
        c.fillRect(lx - 13, roofY - 3.6, 26, 1.4);

        const lAct = v.lightbarOn && pulse;
        const rAct = v.lightbarOn && !pulse;

        const lGrad = c.createLinearGradient(0, roofY - 7.8, 0, roofY - 3.6);
        lGrad.addColorStop(0, lAct ? '#ffffff' : '#38bdf8');
        lGrad.addColorStop(0.5, lAct ? '#38bdf8' : '#0284c7');
        lGrad.addColorStop(1, '#0c4a6e');
        c.fillStyle = lGrad;
        c.beginPath(); c.roundRect(lx - 12.5, roofY - 7.8, 11.5, 4.2, [2.5, 0.5, 0.5, 0.5]); c.fill();

        c.fillStyle = '#f8fafc'; c.fillRect(lx - 1, roofY - 7.4, 2, 3.8);

        const rGrad = c.createLinearGradient(0, roofY - 7.8, 0, roofY - 3.6);
        rGrad.addColorStop(0, rAct ? '#ffffff' : (isRB ? '#f87171' : '#38bdf8'));
        rGrad.addColorStop(0.5, rAct ? (isRB ? '#ef4444' : '#38bdf8') : (isRB ? '#b91c1c' : '#0284c7'));
        rGrad.addColorStop(1, isRB ? '#450a0a' : '#0c4a6e');
        c.fillStyle = rGrad;
        c.beginPath(); c.roundRect(lx + 1, roofY - 7.8, 11.5, 4.2, [0.5, 2.5, 0.5, 0.5]); c.fill();

        if (lAct || rAct) {
          const bx = lAct ? lx - 6.5 : lx + 6.5;
          const isRed = rAct && isRB;
          const au = c.createRadialGradient(bx, roofY - 6, 1, bx, roofY - 6, 34);
          au.addColorStop(0, isRed ? 'rgba(254, 202, 202, 0.98)' : 'rgba(224, 242, 254, 0.98)');
          au.addColorStop(0.38, isRed ? 'rgba(239, 68, 68, 0.52)' : 'rgba(56, 189, 248, 0.52)');
          au.addColorStop(1, 'rgba(0, 0, 0, 0)');
          c.fillStyle = au; c.beginPath(); c.arc(bx, roofY - 6, 34, 0, Math.PI * 2); c.fill();
        }
      }

      if (v.rearBeacon) {
        const rbx = rearBeaconX;
        const rAct = v.lightbarOn && !pulse;
        c.fillStyle = '#cbd5e1'; c.fillRect(rbx - 3.5, roofY - 2, 7, 2);
        c.fillStyle = rAct ? '#bae6fd' : '#1d4ed8';
        c.beginPath(); c.arc(rbx, roofY - 4.2, 3.8, Math.PI, 0); c.lineTo(rbx + 3.8, roofY - 2); c.lineTo(rbx - 3.8, roofY - 2); c.closePath(); c.fill();
        if (rAct) {
          const au = c.createRadialGradient(rbx, roofY - 4.5, 1, rbx, roofY - 4.5, 26);
          au.addColorStop(0, 'rgba(224, 242, 254, 0.95)'); au.addColorStop(0.45, 'rgba(56, 189, 248, 0.45)'); au.addColorStop(1, 'rgba(56, 189, 248, 0)');
          c.fillStyle = au; c.beginPath(); c.arc(rbx, roofY - 4.5, 26, 0, Math.PI * 2); c.fill();
        }
      }
    }
    function drawIndividualVehicleBody(c, v, bp, halfL, cGrad, baseCol, daylight, isDamaged) {
      const { style, bodyH, roofH } = bp;
      c.fillStyle = cGrad;
      c.strokeStyle = '#060911';
      c.lineWidth = 1.6;

      // 1. TESLA CYBERTRUCK ТРК (остроугольный клиновидный пикап со сплошной LED-фарой)
      if (style === 'cybertruck') {
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 2, -26);
        c.lineTo(-6, -bodyH - roofH); c.lineTo(halfL - 2, -22); c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.beginPath(); c.moveTo(-halfL + 2, -26); c.lineTo(-6, -bodyH - roofH); c.lineTo(-6, -bodyH - roofH + 4); c.lineTo(-halfL + 6, -23); c.closePath(); c.fill();
        c.fillStyle = v.tint ? '#04060b' : 'rgba(15, 23, 42, 0.72)';
        c.beginPath(); c.moveTo(-36, -25); c.lineTo(-6, -bodyH - roofH + 4); c.lineTo(44, -24); c.closePath(); c.fill();
        drawCabinPeople(c, v, 8, -10, -24, -bodyH - roofH + 6, false);
        c.fillStyle = '#e0f2fe'; c.fillRect(halfL - 8, -22, 8, 2.8);
        return { roofCenterX: -6, rearBeaconX: -halfL + 16 };
      }

      // 2. АВТОЗАК ФСИН (КамАЗ-43118 6x6 и ГАЗ-3309 4x2 с зарешёченным отсеком)
      if (style.startsWith('prison_')) {
        c.fillStyle = '#14171c'; c.fillRect(-halfL + 6, -7, bp.len - 14, 7);
        c.fillStyle = cGrad;
        c.beginPath(); c.moveTo(halfL - 56, -6); c.lineTo(halfL - 56, -bodyH - roofH); c.lineTo(halfL - 14, -bodyH - roofH); c.lineTo(halfL - 2, -bodyH + 5); c.lineTo(halfL, -6); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(15, 23, 42, 0.65)'; c.fillRect(halfL - 34, -bodyH - roofH + 6, 20, 15);
        drawCabinPeople(c, v, halfL - 24, halfL - 32, -bodyH - roofH + 21, -bodyH - roofH + 6, false);
        const boxCol = isDamaged ? '#18181b' : '#475569';
        c.fillStyle = boxCol;
        c.beginPath(); c.roundRect(-halfL + 2, -bodyH - roofH - 2, bp.len - 62, bodyH + roofH - 6, 4); c.fill(); c.stroke();
        for (let wx = -halfL + 18; wx <= halfL - 84; wx += 30) {
          c.fillStyle = '#090d16'; c.fillRect(wx, -bodyH - roofH + 7, 16, 10);
          c.strokeStyle = '#cbd5e1'; c.lineWidth = 1;
          c.strokeRect(wx, -bodyH - roofH + 7, 16, 10);
          c.beginPath(); c.moveTo(wx + 5, -bodyH - roofH + 7); c.lineTo(wx + 5, -bodyH - roofH + 17); c.moveTo(wx + 11, -bodyH - roofH + 7); c.lineTo(wx + 11, -bodyH - roofH + 17); c.stroke();
        }
        return { roofCenterX: halfL - 35, rearBeaconX: -halfL + 14 };
      }

      // 3. АРМЕЙСКИЙ ГРУЗОВИК (КамАЗ-5350 / Урал-4320)
      if (style === 'truck_army') {
        c.fillStyle = '#14171c'; c.fillRect(-halfL + 6, -7, bp.len - 14, 7);
        c.fillStyle = cGrad;
        c.beginPath(); c.moveTo(halfL - 56, -6); c.lineTo(halfL - 56, -bodyH - roofH); c.lineTo(halfL - 14, -bodyH - roofH); c.lineTo(halfL - 2, -bodyH + 5); c.lineTo(halfL, -6); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(15, 23, 42, 0.65)'; c.fillRect(halfL - 34, -bodyH - roofH + 6, 20, 15);
        drawCabinPeople(c, v, halfL - 24, halfL - 32, -bodyH - roofH + 21, -bodyH - roofH + 6, false);
        c.fillStyle = isDamaged ? '#18181b' : (v.secondaryColor || '#4b5a3e');
        c.beginPath(); c.roundRect(-halfL + 2, -bodyH - roofH - 2, bp.len - 62, bodyH + roofH - 6, 4); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(0,0,0,0.32)'; c.lineWidth = 1.2;
        for (let rx = -halfL + 18; rx < halfL - 68; rx += 22) { c.beginPath(); c.moveTo(rx, -bodyH - roofH); c.lineTo(rx, -10); c.stroke(); }
        return { roofCenterX: halfL - 35, rearBeaconX: -halfL + 14 };
      }

      // 4. АВТОБУС ПАЗ-3205
      if (style === 'bus') {
        c.beginPath(); c.roundRect(-halfL, -bodyH, bp.len, bodyH + 2, [8, 12, 3, 3]); c.fill(); c.stroke();
        c.fillStyle = v.tint ? '#04060b' : 'rgba(15, 23, 42, 0.65)';
        for (let wx = -halfL + 10; wx <= halfL - 32; wx += 26) { c.beginPath(); c.roundRect(wx, -bodyH + 7, 21, 18, 3); c.fill(); }
        drawCabinPeople(c, v, halfL - 22, halfL - 48, -bodyH + 25, -bodyH + 7, true);
        return { roofCenterX: 0, rearBeaconX: -halfL + 16 };
      }

      // 5. КАРЕТА СМП (Mercedes Sprinter / ГАЗель Next) И УАЗ БУХАНКА
      if (style === 'van_sprinter' || style === 'buhanka') {
        const isBuh = style === 'buhanka';
        c.beginPath();
        if (isBuh) {
          c.moveTo(-halfL, 2); c.lineTo(-halfL + 2, -bodyH - roofH + 6);
          c.quadraticCurveTo(-halfL + 4, -bodyH - roofH, -halfL + 14, -bodyH - roofH);
          c.lineTo(halfL - 12, -bodyH - roofH); c.quadraticCurveTo(halfL, -bodyH - roofH + 2, halfL, -bodyH + 8); c.lineTo(halfL, 2);
        } else {
          c.moveTo(-halfL, 2); c.lineTo(-halfL + 2, -bodyH - roofH + 4);
          c.quadraticCurveTo(-halfL + 4, -bodyH - roofH, -halfL + 12, -bodyH - roofH);
          c.lineTo(halfL - 42, -bodyH - roofH); c.lineTo(halfL - 22, -bodyH + 2);
          c.quadraticCurveTo(halfL - 4, -bodyH + 4, halfL, 2);
        }
        c.closePath(); c.fill(); c.stroke();

        c.fillStyle = '#94a3b8'; c.fillRect(-halfL - 3, -1, 8, 3.5);
        const winTop = -bodyH - roofH + 5;
        const winBot = -bodyH + 3;
        c.fillStyle = v.tint ? '#020408' : 'rgba(15, 23, 42, 0.62)';
        if (isBuh) {
          c.fillRect(-halfL + 10, winTop, halfL * 2 - 20, winBot - winTop);
          c.fillStyle = baseCol; c.fillRect(-22, winTop, 4.5, winBot - winTop); c.fillRect(14, winTop, 4.5, winBot - winTop);
          drawCabinPeople(c, v, halfL - 18, halfL - 36, winBot, winTop, true);
        } else {
          c.beginPath(); c.moveTo(halfL - 40, winTop); c.lineTo(halfL - 23, winBot); c.lineTo(halfL - 40, winBot); c.closePath(); c.fill();
          c.fillRect(halfL - 66, winTop, 23, winBot - winTop);
          c.fillStyle = v.isMedical ? 'rgba(226, 232, 240, 0.85)' : (v.tint ? '#020408' : 'rgba(15, 23, 42, 0.72)');
          c.fillRect(-halfL + 12, winTop, halfL * 2 - 84, winBot - winTop);
          drawCabinPeople(c, v, halfL - 48, halfL - 58, winBot, winTop, true);
        }
        if (v.hasSatellite) { c.fillStyle = '#f8fafc'; c.strokeStyle = '#334155'; c.beginPath(); c.ellipse(-22, -bodyH - roofH - 4, 15, 5, -0.25, 0, Math.PI * 2); c.fill(); c.stroke(); }
        return { roofCenterX: isBuh ? 0 : (halfL - 54), rearBeaconX: -halfL + 12 };
      }

      // 6. УАЗ ПАТРИОТ / НИВА (короткий джип)
      if (style === 'short_suv') {
        c.beginPath();
        c.moveTo(-halfL + 4, 2); c.lineTo(-halfL + 6, -bodyH - roofH);
        c.lineTo(halfL - 36, -bodyH - roofH); c.lineTo(halfL - 22, -bodyH);
        c.lineTo(halfL - 2, -bodyH + 2); c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#0f172a'; c.beginPath(); c.roundRect(-halfL - 3, -bodyH - 10, 7, 20, 3); c.fill(); c.stroke();
        c.fillStyle = v.tint ? '#020408' : 'rgba(15, 23, 42, 0.6)';
        c.fillRect(-halfL + 12, -bodyH - roofH + 4, 24, roofH - 6);
        c.beginPath(); c.moveTo(-halfL + 40, -bodyH - roofH + 4); c.lineTo(halfL - 38, -bodyH - roofH + 4); c.lineTo(halfL - 25, -bodyH - 2); c.lineTo(-halfL + 40, -bodyH - 2); c.closePath(); c.fill();
        drawCabinPeople(c, v, 8, -14, -bodyH - 2, -bodyH - roofH + 4, false);
        return { roofCenterX: -12, rearBeaconX: -halfL + 14 };
      }

      // 7. MERCEDES G63 AMG (квадратный Гелик)
      if (style === 'g_wagon') {
        c.beginPath();
        c.moveTo(-halfL + 6, 2); c.lineTo(-halfL + 6, -bodyH - roofH);
        c.lineTo(halfL - 38, -bodyH - roofH); c.lineTo(halfL - 30, -bodyH);
        c.lineTo(halfL - 2, -bodyH); c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#1e293b'; c.beginPath(); c.roundRect(-halfL - 2, -bodyH - 12, 8, 22, 3); c.fill(); c.stroke();
        c.fillStyle = v.tint ? '#020408' : 'rgba(15, 23, 42, 0.6)';
        c.fillRect(-halfL + 12, -bodyH - roofH + 4, 24, roofH - 6);
        c.fillRect(-halfL + 40, -bodyH - roofH + 4, 24, roofH - 6);
        c.fillRect(-halfL + 68, -bodyH - roofH + 4, 24, roofH - 6);
        drawCabinPeople(c, v, 10, -14, -bodyH - 2, -bodyH - roofH + 4, false);
        return { roofCenterX: -14, rearBeaconX: -halfL + 14 };
      }

      // 8. ПОЛНОРАЗМЕРНЫЙ ВНЕДОРОЖНИК (LC200/300, Aurus Komendant, Explorer) И БРОНЕВИКИ (Тигр, Патруль)
      if (style === 'full_suv' || style === 'armored') {
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 4, -bodyH - roofH + 2);
        c.lineTo(halfL - (style === 'armored' ? 40 : 48), -bodyH - roofH + 2);
        c.lineTo(halfL - 26, -bodyH); c.lineTo(halfL - 2, -bodyH + 1); c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();
        if (style === 'full_suv') { c.fillStyle = '#cbd5e1'; c.fillRect(-halfL + 38, 0, halfL * 2 - 76, 3.2); }
        c.fillStyle = v.tint ? '#020408' : 'rgba(15, 23, 42, 0.62)';
        c.fillRect(-halfL + 14, -bodyH - roofH + 5, 28, roofH - 7);
        c.fillRect(-halfL + 46, -bodyH - roofH + 5, 30, roofH - 7);
        c.beginPath(); c.moveTo(-halfL + 80, -bodyH - roofH + 5); c.lineTo(halfL - 50, -bodyH - roofH + 5); c.lineTo(halfL - 30, -bodyH - 2); c.lineTo(-halfL + 80, -bodyH - 2); c.closePath(); c.fill();
        drawCabinPeople(c, v, 16, -12, -bodyH - 2, -bodyH - roofH + 5, false);
        return { roofCenterX: -16, rearBeaconX: -halfL + 16 };
      }

      // 9. СУПЕРКАР AUDI R8 V10
      if (style === 'audi_r8') {
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 2, -bodyH + 1);
        c.lineTo(-halfL + 36, -bodyH - roofH); c.lineTo(halfL - 54, -bodyH - roofH);
        c.lineTo(halfL - 28, -bodyH + 2); c.lineTo(halfL - 2, -bodyH + 7); c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#18181b';
        c.beginPath(); c.roundRect(-24, -bodyH - roofH + 2, 14, bodyH + roofH - 4, 2); c.fill();
        c.fillRect(-halfL + 2, -bodyH - 6.5, 15, 3);
        c.fillStyle = v.tint ? '#020408' : 'rgba(30, 41, 59, 0.58)';
        c.beginPath(); c.moveTo(-10, -bodyH - 1); c.lineTo(-6, -bodyH - roofH + 3); c.lineTo(halfL - 56, -bodyH - roofH + 3); c.lineTo(halfL - 32, -bodyH + 1); c.closePath(); c.fill();
        drawCabinPeople(c, v, 8, -4, -bodyH, -bodyH - roofH + 3, false);
        return { roofCenterX: 4, rearBeaconX: -12 };
      }

      // 10. ВСЕ СЕДАНЫ И ЛИФТБЕКИ (BMW M5/M8, Audi A6, Lada Granta, Octavia, Aurus Senat, Maybach, Camry)
      const isCompact = style === 'compact_liftback';
      const roofBack = isCompact ? -halfL + 16 : -halfL + 38;
      const roofFront = style === 'bmw_sport' ? halfL - 44 : halfL - 48;
      const noseDrop = style === 'bmw_sport' ? 5 : (style === 'luxury_sedan' || style === 'limo_long' ? 1.5 : 3);

      c.beginPath();
      c.moveTo(-halfL, 2); c.lineTo(-halfL + 3, -bodyH + 1); c.lineTo(-halfL + (isCompact ? 10 : 22), -bodyH);
      c.lineTo(roofBack, -bodyH - roofH); c.lineTo(roofFront, -bodyH - roofH);
      c.lineTo(halfL - 25, -bodyH); c.lineTo(halfL - 2, -bodyH + noseDrop); c.lineTo(halfL, 2);
      c.closePath(); c.fill(); c.stroke();

      if (style === 'bmw_sport') { c.fillStyle = '#090d16'; c.fillRect(-halfL + 3, -bodyH - 2.5, 11, 2.5); }

      const winTop = -bodyH - roofH + 3.5;
      const winBot = -bodyH - 1;
      c.fillStyle = v.tint ? '#020408' : (daylight > 0.4 ? 'rgba(51, 65, 85, 0.55)' : 'rgba(15, 23, 42, 0.7)');
      c.beginPath(); c.moveTo(roofBack - 6, winBot); c.lineTo(roofBack + 4, winTop); c.lineTo(roofFront - 2, winTop); c.lineTo(halfL - 29, winBot); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(226, 232, 240, 0.55)'; c.lineWidth = 0.9; c.stroke();

      drawCabinPeople(c, v, 10, -14, winBot, winTop, false);
      c.fillStyle = (style === 'luxury_sedan' || style === 'limo_long') ? '#e2e8f0' : '#090d16';
      c.fillRect(-2, winTop, 4.5, winBot - winTop);
      return { roofCenterX: (roofBack + roofFront) * 0.5, rearBeaconX: roofBack + 6 };
    }
    function drawCrmpMasterVehicle(c, v, isGhost = false) {
      const bp = getVehicleBlueprint(v);
      const { style, bodyH, roofH, wheelR, heavy } = bp;
      const halfL = bp.len * 0.5;
      const t = VL.time ? VL.time.elapsed : 0;
      const scr = VL.worldToScreen(v.x, v.y, 0);
      const s = scr.scale * 1.25;
      const dir = v.dir || 1;
      const airOffset = (v.airRideLevel || 0) * -4.5;
      const daylight = (VL.env && VL.env.daylight !== undefined) ? VL.env.daylight : 0.85;
      const isDamaged = !!(v.isBurning || v.isDestroyed || (v.health !== undefined && v.health <= 35));

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s * dir, s);
      if (isGhost) c.globalAlpha = 0.58;

      const outerShadow = c.createRadialGradient(0, 7, 10, 0, 7, halfL + 24);
      outerShadow.addColorStop(0, 'rgba(2, 4, 9, 0.9)');
      outerShadow.addColorStop(1, 'rgba(2, 4, 9, 0)');
      c.fillStyle = outerShadow;
      c.beginPath();
      c.ellipse(0, 7, halfL + 22, 27, 0, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.translate(0, airOffset);

      if (style === 'tank' || style === 'moto') {
        if (style === 'tank') {
          c.fillStyle = '#121518'; c.beginPath(); c.roundRect(-86, -12, 172, 24, 11); c.fill();
          for (let kx = -64; kx <= 64; kx += 32) { c.fillStyle = '#3f4d34'; c.beginPath(); c.arc(kx, 1, 10.5, 0, Math.PI * 2); c.fill(); }
          c.fillStyle = '#3f4d34'; c.beginPath(); c.moveTo(-84, -11); c.lineTo(-70, -30); c.lineTo(58, -30); c.lineTo(88, -11); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(-32, -30); c.lineTo(-22, -50); c.lineTo(28, -50); c.lineTo(40, -30); c.closePath(); c.fill();
          c.fillRect(36, -42, 74, 5.5); c.fillStyle = '#dc2626'; c.beginPath(); c.arc(6, -39, 5, 0, Math.PI * 2); c.fill();
        } else {
          drawUltraWheel(c, -34, 5, 14, false, v.wheelAngle, isDamaged);
          drawUltraWheel(c, 34, 5, 14, false, v.wheelAngle, isDamaged);
          c.fillStyle = isDamaged ? '#475569' : '#ffffff';
          c.beginPath(); c.moveTo(-38, -12); c.lineTo(-14, -23); c.lineTo(14, -27); c.lineTo(36, -12); c.lineTo(22, -2); c.lineTo(-32, -4); c.closePath(); c.fill();
          c.fillStyle = '#1d4ed8'; c.fillRect(-34, -13, 58, 4.5);
          drawVolumetricOpticsAndSignals(c, v, 35, -14, -40, -35, -35, 36, 20, isDamaged || isGhost, t);
        }
        drawArtisticLiveryText(c, v, dir, isDamaged, -17);
        c.restore();
        c.restore();
        return;
      }

      const baseCol = isDamaged ? shadeColor(v.color || '#1e293b', 0.42) : (v.color || '#1e293b');
      const cGrad = c.createLinearGradient(0, -bodyH - roofH, 0, 4);
      cGrad.addColorStop(0, shadeColor(baseCol, 1.9));
      cGrad.addColorStop(0.24, shadeColor(baseCol, 1.28));
      cGrad.addColorStop(0.5, baseCol);
      cGrad.addColorStop(0.84, shadeColor(baseCol, 0.9));
      cGrad.addColorStop(1, '#04060a');

      const anchors = drawIndividualVehicleBody(c, v, bp, halfL, cGrad, baseCol, daylight, isDamaged);
      drawCamoPatternOverlay(c, v, halfL, bodyH, isDamaged);
      drawBrandGrilleAndPlate(c, v, style, halfL, bodyH, isDamaged);

      if (!style.startsWith('truck') && !style.startsWith('prison') && style !== 'bus' && style !== 'cybertruck') {
        c.strokeStyle = 'rgba(0,0,0,0.58)'; c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(-2, -bodyH + 1); c.lineTo(-2, -1); c.moveTo(30, -bodyH + 2); c.quadraticCurveTo(32, -bodyH * 0.5, 28, -1); c.stroke();
        c.fillStyle = isDamaged ? '#3f3f46' : '#f8fafc';
        c.fillRect(-18, -bodyH + 6.5, 8, 2.3); c.fillRect(14, -bodyH + 6.5, 8, 2.3);
        c.fillStyle = baseCol; c.beginPath(); c.roundRect(halfL - 37, -bodyH - 4.8, 7, 4.8, 2); c.fill();
      }

      if (v.stripe && !isDamaged) {
        c.fillStyle = v.stripe; c.fillRect(-halfL + 6, -13.5, bp.len - 12, 4.8);
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(17, -18.5, 3.8, 0, Math.PI * 2); c.fill();
      }
      if (v.isMedical && !isDamaged) {
        c.fillStyle = '#dc2626'; c.fillRect(-halfL + 16, -27, 12, 3.5); c.fillRect(-halfL + 20.2, -31.2, 3.5, 12);
      }
      drawArtisticLiveryText(c, v, dir, isDamaged, -17);

      c.fillStyle = isDamaged ? '#450a0a' : '#dc2626';
      c.beginPath(); c.roundRect(-halfL, -bodyH + 4, 6, 6.2, 1.5); c.fill();
      drawVolumetricOpticsAndSignals(c, v, halfL - 1, -bodyH + 5, -bodyH - roofH, anchors.roofCenterX, anchors.rearBeaconX, halfL, bodyH, isDamaged || isGhost, t);

      c.restore();
      const is3Axle = style === 'truck_army' || style === 'prison_3axle';
      const wPos = is3Axle ? [-halfL + 23, -halfL + 60, halfL - 27] : [-halfL + 28, halfL - 28];
      wPos.forEach(wx => drawUltraWheel(c, wx, 5, wheelR, heavy, v.wheelAngle, isDamaged));
      c.restore();

      c.save(); c.translate(scr.x, scr.y); c.scale(s, s);
      const topY = -bodyH - roofH - 14 + airOffset;
      if (isGhost) {
        c.fillStyle = '#38bdf8'; c.font = '900 10.5px sans-serif'; c.textAlign = 'center';
        c.fillText(`ЛКМ: Поставить ${v.name}`, 0, topY);
      } else {
        const isPol = !!v.policePlate;
        c.fillStyle = isPol ? '#1d4ed8' : '#f8fafc';
        c.strokeStyle = isPol ? '#ffffff' : '#0f172a';
        c.lineWidth = 1.1;
        c.beginPath(); c.roundRect(-35, topY - 11.5, 70, 13.5, 2.5); c.fill(); c.stroke();
        c.fillStyle = isPol ? '#ffffff' : '#0f172a';
        c.font = '900 8.5px monospace'; c.textAlign = 'center';
        c.fillText(v.plate || 'В100ОР 25', 0, topY - 2.2);
      }
      c.restore();
    }

    VL.registerLayer('ground', (c) => {
      if (!tireTracks.length || typeof VL.worldToScreen !== 'function') return;
      c.save();
      for (let i = 0; i < tireTracks.length; i++) {
        const tr = tireTracks[i];
        const scr = VL.worldToScreen(tr.x, tr.y, 0);
        c.fillStyle = `rgba(8, 10, 14, ${tr.alpha.toFixed(2)})`;
        c.fillRect(scr.x - 6 * scr.scale, scr.y - 1.5 * scr.scale, 12 * scr.scale, 3 * scr.scale);
      }
      c.restore();
    }, 35.5);

    VL.registerLayer('entities', (c) => {
      const list = VL.fractionVehicles || [];
      const sorted = [...list].sort((a, b) => a.y - b.y);
      for (let i = 0; i < sorted.length; i++) {
        drawCrmpMasterVehicle(c, sorted[i], false);
      }

      for (let i = 0; i < fxParticles.length; i++) {
        const pt = fxParticles[i];
        const scr = VL.worldToScreen(pt.x, pt.y, 0);
        const ratio = Math.max(0, pt.life / pt.maxLife);
        const r = pt.size * scr.scale;
        c.save();
        if (pt.kind === 'nitro_flame') {
          c.fillStyle = ratio > 0.5 ? `rgba(56, 189, 248, ${ratio})` : `rgba(249, 115, 22, ${ratio})`;
          c.beginPath(); c.arc(scr.x, scr.y, r, 0, Math.PI * 2); c.fill();
        } else if (pt.kind === 'spark') {
          c.fillStyle = `rgba(250, 204, 21, ${ratio})`;
          c.fillRect(scr.x, scr.y, r * 1.8, r);
        } else {
          c.fillStyle = `rgba(226, 232, 240, ${(ratio * 0.34).toFixed(2)})`;
          c.beginPath(); c.arc(scr.x, scr.y, r, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
    }, 55);
  });
})();
