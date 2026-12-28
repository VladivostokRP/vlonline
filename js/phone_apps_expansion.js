(function () {
  'use strict';

  VL.registerModule('phone_apps_expansion', function (VL) {
    // 1. ЖЕЛЕЗОБЕТОННЫЙ ФИКС ДОРОГИ: удаляем старые ограничители (Y=235 и Y=115) из VL._events.update
    if (VL._events && Array.isArray(VL._events.update)) {
      VL._events.update = VL._events.update.filter(fn => {
        const s = fn.toString();
        if (s.includes('getExactAsphaltBounds')) return false; // vehicles_road_fix.js
        if (s.includes('clampVehicleToRoad')) return false;    // super_vehicles.js
        return true;
      });
    }

    // Очищаем дублирующий слой отрисовки машин (priority 44), если он ещё остался
    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => l.priority !== 44);
    }

    // Честные границы активного района: от линии будущих домов (Y = -210) до забора набережной у моря (Y = 725)
    function getActiveAreaBounds() {
      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: -210, maxY: 725 };
      return { minX: d.minX, maxX: d.maxX, minY: d.minY, maxY: d.maxY };
    }

    function applyVehiclePhysicsAndBounds(dt) {
      const list = VL.fractionVehicles || [];
      const b = getActiveAreaBounds();
      const cols = VL.colliders || [];

      for (let i = 0; i < list.length; i++) {
        const veh = list[i];
        if (!veh) continue;

        if (VL.player && VL.player.inVehicle === veh) {
          const accel = 620;
          const maxSpeed = 560;
          const brake = (VL.input && (VL.input.jumpPressed || (VL.input.keys && VL.input.keys.Space))) ? 1250 : 260;

          veh.vx = (veh.vx || 0) + (VL.input ? VL.input.moveX : 0) * accel * dt;
          veh.vy = (veh.vy || 0) + (VL.input ? VL.input.moveY : 0) * accel * dt;

          const speed = Math.hypot(veh.vx, veh.vy);
          if (speed > 0) {
            const drop = Math.min(speed, brake * dt);
            veh.vx *= (speed - drop) / speed;
            veh.vy *= (speed - drop) / speed;
          }

          const newSpeed = Math.hypot(veh.vx, veh.vy);
          if (newSpeed > maxSpeed) {
            veh.vx = (veh.vx / newSpeed) * maxSpeed;
            veh.vy = (veh.vy / newSpeed) * maxSpeed;
          }

          veh.x += veh.vx * dt;
          veh.y += veh.vy * dt;
          if (Math.abs(veh.vx) > 8) veh.dir = veh.vx >= 0 ? 1 : -1;
          veh.wheelAngle = (veh.wheelAngle || 0) + (veh.vx * dt) * 0.08;
        }

        // Границы района: верхняя линия домов (-210) и нижний забор у моря (725)
        if (veh.y < b.minY) { veh.y = b.minY; if (veh.vy < 0) veh.vy = 0; }
        if (veh.y > b.maxY) { veh.y = b.maxY; if (veh.vy > 0) veh.vy = -veh.vy * 0.15; }
        if (veh.x < b.minX) { veh.x = b.minX; if (veh.vx < 0) veh.vx = 0; }
        if (veh.x > b.maxX) { veh.x = b.maxX; if (veh.vx > 0) veh.vx = 0; }

        // Коллизии будущих зданий (пропускаем глобальные рамки из environment_zones.js)
        for (let k = 0; k < cols.length; k++) {
          const box = cols[k];
          if (!box || box.w > 50000) continue;
          const cx = box.x + box.w * 0.5;
          const cy = box.y + box.h * 0.5;
          const dx = veh.x - cx;
          const dy = veh.y - cy;
          const ox = (box.w * 0.5 + 62) - Math.abs(dx);
          const oy = (box.h * 0.5 + 18) - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            if (ox < oy) { veh.x += dx >= 0 ? ox : -ox; veh.vx = 0; }
            else { veh.y += dy >= 0 ? oy : -oy; veh.vy = 0; }
          }
        }

        if (VL.player && VL.player.inVehicle === veh) {
          VL.player.x = veh.x;
          VL.player.y = veh.y;
          VL.player.z = 0;
        }
      }
    }

    // Ставим наш обработчик движения авто самым первым в очереди update
    if (VL._events && Array.isArray(VL._events.update)) {
      VL._events.update.unshift(applyVehiclePhysicsAndBounds);
    } else {
      VL.on('update', applyVehiclePhysicsAndBounds);
    }

    // 2. 100% РАБОЧИЕ ОБОИ-КАРТИНЫ (Base64 Data-URI без CSS-обрывов)
    function buildWallpaperUri(svgBody) {
      const svg = `<svg xmlns="http://w3.org" width="320" height="640" viewBox="0 0 320 640">${svgBody}</svg>`;
      return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
    }

    VL.phoneWallpapers = [
      {
        id: 'wp_art_bridge',
        name: 'Золотой мост (Закат)',
        imgUri: buildWallpaperUri(`<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><rect width="320" height="640" fill="url(#g1)"/><circle cx="230" cy="210" r="46" fill="#fde047" opacity="0.9"/><path d="M0 440 Q160 390 320 440 L320 640 L0 640 Z" fill="#090d16"/><path d="M75 440 L95 220 L115 440 M205 440 L225 220 L245 440" stroke="#facc15" stroke-width="5" fill="none"/><path d="M0 370 Q160 340 320 370" stroke="#f8fafc" stroke-width="4" fill="none"/>`)
      },
      {
        id: 'wp_art_lighthouse',
        name: 'Маяк Токаревского',
        imgUri: buildWallpaperUri(`<defs><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="60%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="320" height="640" fill="url(#g2)"/><rect y="470" width="320" height="170" fill="#0c4a6e"/><rect x="145" y="280" width="30" height="160" fill="#f8fafc"/><rect x="145" y="320" width="30" height="30" fill="#dc2626"/><rect x="145" y="380" width="30" height="30" fill="#dc2626"/><polygon points="140,280 180,280 160,255" fill="#dc2626"/><circle cx="160" cy="272" r="9" fill="#fde047"/>`)
      },
      {
        id: 'wp_art_cyber',
        name: 'Кибер-Владивосток',
        imgUri: buildWallpaperUri(`<rect width="320" height="640" fill="#090514"/><circle cx="160" cy="260" r="110" fill="none" stroke="#ec4899" stroke-width="4"/><circle cx="160" cy="260" r="82" fill="none" stroke="#38bdf8" stroke-width="2.5"/><path d="M0 420 L320 420 M0 460 L320 460 M0 510 L320 510 M0 570 L320 570" stroke="#8b5cf6" stroke-width="2" opacity="0.6"/>`)
      },
      {
        id: 'wp_art_mountains',
        name: 'Сопки Приморья',
        imgUri: buildWallpaperUri(`<defs><linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#065f46"/></linearGradient></defs><rect width="320" height="640" fill="url(#g3)"/><polygon points="0,460 110,270 230,460" fill="#064e3b"/><polygon points="120,480 240,250 320,480" fill="#022c22"/><circle cx="70" cy="150" r="28" fill="#f8fafc" opacity="0.9"/>`)
      },
      {
        id: 'wp_art_sport',
        name: 'Ночной Дрифт ВЛ',
        imgUri: buildWallpaperUri(`<rect width="320" height="640" fill="#05080f"/><path d="M20 520 L140 240 M300 520 L180 240" stroke="#38bdf8" stroke-width="4"/><path d="M70 520 L150 240 M250 520 L170 240" stroke="#f43f5e" stroke-width="2.5"/>`)
      },
      {
        id: 'wp_art_bay',
        name: 'Бухта Золотой Рог',
        imgUri: buildWallpaperUri(`<defs><linearGradient id="g4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7f1d1d"/><stop offset="50%" stop-color="#b45309"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="320" height="640" fill="url(#g4)"/><circle cx="160" cy="310" r="55" fill="#fbbf24" opacity="0.8"/><rect y="360" width="320" height="280" fill="#090d16" opacity="0.88"/>`)
      }
    ];

    if (!VL.phone) return;

    // Гарантируем, что обои на рабочем столе телефона всегда отрисовываются через backgroundImage
    const origRenderScreenContent = VL.phone.renderScreenContent.bind(VL.phone);
    VL.phone.renderScreenContent = function () {
      origRenderScreenContent();
      const ph = VL.player.phone || {};
      const contentEl = document.getElementById('vl-ph-content');
      if (contentEl && !this.currentApp) {
        const wp = VL.phoneWallpapers.find(w => w.id === ph.wallpaperId) || VL.phoneWallpapers[0];
        if (wp && wp.imgUri) {
          contentEl.style.backgroundColor = '#0f172a';
          contentEl.style.backgroundImage = `url("${wp.imgUri}")`;
          contentEl.style.backgroundSize = 'cover';
          contentEl.style.backgroundPosition = 'center';
        }
      }
    };

    VL.phone.registerApp({
      id: 'settings',
      name: 'Настройки',
      grad: 'linear-gradient(135deg, #64748b, #334155)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
      render: (bodyEl) => {
        const ph = VL.player.phone;
        const model = VL.phoneModels[ph.modelId] || VL.phoneModels.iphone;
        const curPack = ph.iconPack || 'classic';

        bodyEl.innerHTML = `
          <div style="padding:10px;border-radius:12px;background:#1e293b;font-size:11px;flex-shrink:0;">
            <div style="font-weight:900;color:#38bdf8;font-size:13px;">${model.name}</div>
            <div style="color:#cbd5e1;margin-top:2px;">Система: <b>${model.os}</b> • Тел: <b>${ph.number}</b></div>
          </div>

          <div style="font-size:10.5px;font-weight:800;color:#94a3b8;flex-shrink:0;">СТИЛЬ ИКОНОК ПРИЛОЖЕНИЙ</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;flex-shrink:0;">
            ${Object.keys(VL.phoneIconPacks || {}).map(pk => `
              <button data-ipack="${pk}" style="padding:7px;border-radius:8px;border:1.5px solid ${curPack === pk ? '#38bdf8' : '#334155'};background:#0f172a;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">
                ${VL.phoneIconPacks[pk].name}
              </button>
            `).join('')}
          </div>

          <div style="font-size:10.5px;font-weight:800;color:#94a3b8;flex-shrink:0;">ОБОИ РАБОЧЕГО СТОЛА</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-bottom:8px;">
            ${VL.phoneWallpapers.map(w => `
              <div data-wp="${w.id}" style="position:relative;height:86px;border-radius:11px;overflow:hidden;border:2px solid ${ph.wallpaperId === w.id ? '#38bdf8' : 'rgba(255,255,255,0.22)'};cursor:pointer;background:#0f172a;">
                <img src="${w.imgUri}" style="width:100%;height:100%;object-fit:cover;display:block;">
                <div style="position:absolute;left:0;right:0;bottom:0;padding:5px 6px;background:linear-gradient(transparent,rgba(0,0,0,0.85));font-size:9.5px;font-weight:800;color:#fff;">
                  ${w.name}
                </div>
              </div>
            `).join('')}
          </div>
        `;

        bodyEl.querySelectorAll('[data-ipack]').forEach(btn => {
          btn.onclick = () => { ph.iconPack = btn.dataset.ipack; VL.phone.renderScreenContent(); };
        });
        bodyEl.querySelectorAll('[data-wp]').forEach(el => {
          el.onclick = () => { ph.wallpaperId = el.dataset.wp; VL.phone.renderScreenContent(); };
        });
      }
    });
    // 3. НАСТОЯЩЕЕ ПЛАВНОЕ ВИДЕО 30 FPS (MediaRecorder + canvas.captureStream(30)) В КАМЕРЕ И ГАЛЕРЕЕ
    function renderPanorama360(ctx, w, h, yawDeg, pitchDeg) {
      const rad = (yawDeg * Math.PI) / 180;
      const northFactor = Math.cos(rad);
      const eastFactor = Math.sin(rad);
      const horizonY = Math.round(h * 0.46 - pitchDeg * 1.8);
      const isDay = (VL.env && VL.env.daylight !== undefined) ? VL.env.daylight > 0.45 : true;

      const skyGrad = ctx.createLinearGradient(0, 0, 0, Math.max(20, horizonY));
      skyGrad.addColorStop(0, isDay ? '#0f3d7a' : '#040814');
      skyGrad.addColorStop(0.6, isDay ? '#3882c4' : '#0f1c38');
      skyGrad.addColorStop(1, isDay ? '#bae6fd' : '#1e293b');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, Math.max(0, horizonY));

      if (northFactor < 0.15) {
        const seaBlend = Math.min(1, (0.15 - northFactor) / 0.85);
        ctx.fillStyle = isDay ? '#2d4a66' : '#0b1526';
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        for (let sx = 0; sx <= w + 20; sx += 20) {
          ctx.lineTo(sx, horizonY - (Math.sin((sx + yawDeg * 3) * 0.015) * 9 + 12) * seaBlend);
        }
        ctx.lineTo(w, horizonY);
        ctx.closePath();
        ctx.fill();

        const bridgeX = w * 0.5 + (eastFactor * 120);
        if (eastFactor > -0.3) {
          ctx.strokeStyle = isDay ? '#f8fafc' : '#94a3b8';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(bridgeX - 55, horizonY); ctx.lineTo(bridgeX - 48, horizonY - 46); ctx.lineTo(bridgeX - 41, horizonY);
          ctx.moveTo(bridgeX + 41, horizonY); ctx.lineTo(bridgeX + 48, horizonY - 46); ctx.lineTo(bridgeX + 55, horizonY);
          ctx.moveTo(0, horizonY - 14); ctx.lineTo(w, horizonY - 14);
          ctx.stroke();
        }

        const seaTop = horizonY;
        const promenadeTop = Math.min(h - 28, horizonY + Math.round((h - horizonY) * 0.58));
        const seaGrad = ctx.createLinearGradient(0, seaTop, 0, promenadeTop);
        seaGrad.addColorStop(0, isDay ? '#0e4c80' : '#06182e');
        seaGrad.addColorStop(1, isDay ? '#1668ad' : '#0a2547');
        ctx.fillStyle = seaGrad;
        ctx.fillRect(0, seaTop, w, Math.max(0, promenadeTop - seaTop));

        ctx.strokeStyle = isDay ? 'rgba(186,230,253,0.35)' : 'rgba(148,163,184,0.18)';
        ctx.lineWidth = 1.4;
        const t = VL.time ? VL.time.elapsed : 0;
        for (let row = 0; row < 5; row++) {
          const wy = seaTop + 10 + row * 18;
          if (wy >= promenadeTop - 6) break;
          for (let col = 0; col < 5; col++) {
            const wx = ((col * 72 + row * 25 + Math.sin(t + row + col) * 12 + yawDeg * 2) % w + w) % w;
            ctx.beginPath();
            ctx.moveTo(wx - 14, wy);
            ctx.quadraticCurveTo(wx, wy - 2, wx + 14, wy);
            ctx.stroke();
          }
        }

        ctx.fillStyle = '#475569';
        ctx.fillRect(0, promenadeTop, w, h - promenadeTop);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0, promenadeTop - 10, w, 12);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, promenadeTop - 22); ctx.lineTo(w, promenadeTop - 22);
        for (let rx = 12; rx < w; rx += 16) { ctx.moveTo(rx, promenadeTop - 22); ctx.lineTo(rx, promenadeTop - 10); }
        ctx.stroke();

        for (let lx = 48; lx < w; lx += 180) {
          ctx.fillStyle = '#64748b';
          ctx.fillRect(lx - 8, promenadeTop - 25, 16, 26);
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(lx, promenadeTop - 25); ctx.lineTo(lx, promenadeTop - 78); ctx.stroke();
          ctx.fillStyle = isDay ? '#e2e8f0' : '#fef08a';
          ctx.beginPath(); ctx.arc(lx, promenadeTop - 82, 5.5, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.fillStyle = isDay ? '#2d4a3e' : '#0b1824';
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        for (let sx = 0; sx <= w + 20; sx += 20) {
          ctx.lineTo(sx, horizonY - (Math.sin((sx + yawDeg * 4 + (VL.player ? VL.player.x * 0.05 : 0)) * 0.012) * 22 + 32));
        }
        ctx.lineTo(w, horizonY);
        ctx.closePath();
        ctx.fill();

        const roadY = Math.min(h - 30, horizonY + Math.round((h - horizonY) * 0.45));
        ctx.fillStyle = '#333842';
        ctx.fillRect(0, horizonY, w, roadY - horizonY);
        ctx.fillStyle = '#1e242b';
        ctx.fillRect(0, roadY, w, h - roadY);
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.setLineDash([16, 14]);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, roadY + (h - roadY) * 0.5);
        ctx.lineTo(w, roadY + (h - roadY) * 0.5);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    let tripodHud = document.getElementById('vl-tripod-mini-hud');
    if (!tripodHud) {
      tripodHud = document.createElement('div');
      tripodHud.id = 'vl-tripod-mini-hud';
      tripodHud.style.cssText = 'position:fixed;right:22px;bottom:22px;z-index:410;width:236px;border-radius:16px;padding:10px;background:rgba(15,23,42,0.92);border:1.5px solid #38bdf8;box-shadow:0 14px 36px rgba(0,0,0,0.8);display:none;flex-direction:column;gap:7px;color:#fff;font-family:sans-serif;';
      document.body.appendChild(tripodHud);
    }

    VL.phone.registerApp({
      id: 'camera',
      name: 'Камера',
      grad: 'linear-gradient(135deg, #334155, #0f172a)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
      render: (bodyEl) => {
        const ph = VL.player.phone;
        const model = VL.phoneModels[ph.modelId] || VL.phoneModels.iphone;
        let camMode = VL.phoneTripod ? 'tripod' : 'rear';
        let filterId = 'normal';
        let vlogOverlay = false;
        let yawDeg = 180;
        let pitchDeg = 0;
        let isRecording = false;
        let mediaRecorder = null;
        let recordedChunks = [];
        let recStartTime = 0;

        const dirLabel = (deg) => {
          const d = ((deg % 360) + 360) % 360;
          if (d >= 315 || d < 45) return 'СЕВЕР • Сопки';
          if (d >= 45 && d < 135) return 'ВОСТОК • Золотой мост';
          if (d >= 135 && d < 225) return 'ЮГ • Море и Набережная';
          return 'ЗАПАД • Бухта';
        };

        const onCamKey = (e) => {
          if (!document.getElementById('vl-cam30-vf') && !VL.phoneTripod) {
            window.removeEventListener('keydown', onCamKey);
            return;
          }
          if (camMode !== 'rear') return;
          if (e.code === 'KeyA') yawDeg = (yawDeg - 15 + 360) % 360;
          if (e.code === 'KeyD') yawDeg = (yawDeg + 15) % 360;
          if (e.code === 'KeyW') pitchDeg = Math.max(-45, pitchDeg - 8);
          if (e.code === 'KeyS') pitchDeg = Math.min(45, pitchDeg + 8);
        };
        window.addEventListener('keydown', onCamKey);

        function drawViewfinder(cv) {
          if (!cv) return;
          const ctx = cv.getContext('2d');
          const w = cv.width, h = cv.height;
          ctx.clearRect(0, 0, w, h);

          if (camMode === 'rear') {
            renderPanorama360(ctx, w, h, yawDeg, pitchDeg);
          } else if (camMode === 'tripod' && VL.canvas && typeof VL.worldToScreen === 'function') {
            const anchor = VL.phoneTripod || { x: VL.player.x + 55, y: VL.player.y + 18 };
            const scr = VL.worldToScreen(anchor.x, anchor.y, 0);
            const cropW = Math.min(VL.canvas.width, 440);
            const cropH = Math.round(cropW * (h / w));
            const sx = Math.max(0, Math.min(VL.canvas.width - cropW, scr.x - cropW * 0.5));
            const sy = Math.max(0, Math.min(VL.canvas.height - cropH, scr.y - cropH * 0.65));
            ctx.drawImage(VL.canvas, sx, sy, cropW, cropH, 0, 0, w, h);
          } else if (camMode === 'selfie') {
            if (VL.canvas && typeof VL.worldToScreen === 'function') {
              const scr = VL.worldToScreen(VL.player.x, VL.player.y, VL.player.z || 0);
              const cropW = Math.min(VL.canvas.width, 360);
              const cropH = Math.round(cropW * (h / w));
              const sx = Math.max(0, Math.min(VL.canvas.width - cropW, scr.x - cropW * 0.5));
              const sy = Math.max(0, Math.min(VL.canvas.height - cropH, scr.y - cropH * 0.65));
              ctx.drawImage(VL.canvas, sx, sy, cropW, cropH, 0, 0, w, h);
            }
            if (typeof VL.renderCharacterModel === 'function') {
              VL.renderCharacterModel(ctx, VL.player, w * 0.52, h + 115, 3.4, { staticPose: true, forceFacing: 'down' });
            }
          }

          if (filterId === 'golden') { ctx.fillStyle = 'rgba(245, 158, 11, 0.18)'; ctx.fillRect(0, 0, w, h); }
          if (filterId === 'neon')   { ctx.fillStyle = 'rgba(139, 92, 246, 0.2)'; ctx.fillRect(0, 0, w, h); }

          if (vlogOverlay) {
            ctx.strokeStyle = 'rgba(255,255,255,0.85)';
            ctx.lineWidth = 2;
            ctx.strokeRect(10, 10, w - 20, h - 20);
            ctx.fillStyle = '#fff';
            ctx.font = '800 9.5px sans-serif';
            ctx.fillText(`VLOG • ${VL.player.name.toUpperCase()} • ${dirLabel(yawDeg)}`, 16, h - 16);
          }
        }

        function savePhoto(cv) {
          const dataUrl = cv.toDataURL('image/jpeg', 0.92);
          const tStr = (VL.time && VL.time.getFormattedTime) ? VL.time.getFormattedTime() : '16:15';
          ph.photos.unshift({ id: `ph_${Date.now()}`, dataUrl, device: model.name, timestamp: `Сегодня, ${tStr}` });
          VL.addChatMessage(`${VL.player.name} сделал(а) фото на ${model.name}.`, '#d8b4fe');
        }

        // Настоящая плавная запись видео 30 FPS через canvas.captureStream(30) + MediaRecorder
        function toggleSmoothVideoRecord(cv, onDoneUi) {
          if (!isRecording) {
            if (!cv || typeof cv.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
              VL.addChatMessage('[Камера] Ваш браузер не поддерживает видеозахват 30 FPS.', '#ef4444');
              return;
            }
            const posterUrl = cv.toDataURL('image/jpeg', 0.9);
            const stream = cv.captureStream(30);
            recordedChunks = [];
            const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
            mediaRecorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2500000 });
            mediaRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data); };
            mediaRecorder.onstop = () => {
              const blob = new Blob(recordedChunks, { type: mime });
              const videoUrl = URL.createObjectURL(blob);
              const dur = Math.max(1, Math.round((performance.now() - recStartTime) / 1000));
              const tStr = (VL.time && VL.time.getFormattedTime) ? VL.time.getFormattedTime() : '16:16';
              ph.photos.unshift({
                id: `vid_${Date.now()}`,
                dataUrl: posterUrl,
                videoUrl,
                isVideo: true,
                duration: dur,
                device: model.name,
                timestamp: `ВИДЕО 30FPS (${dur}с) • ${tStr}`
              });
              VL.addChatMessage(`${VL.player.name} сохранил(а) плавное видео (${dur} сек., 30 FPS) в Галерею!`, '#4ade80');
              if (typeof onDoneUi === 'function') onDoneUi();
            };
            recStartTime = performance.now();
            mediaRecorder.start(100);
            isRecording = true;
            VL.addChatMessage(`${VL.player.name} начал(а) видеосъёмку (30 FPS)...`, '#f43f5e');
            if (typeof onDoneUi === 'function') onDoneUi();
          } else {
            isRecording = false;
            if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
          }
        }

        function startTripodFreeMode() {
          VL.phoneTripod = { x: VL.player.x + 55, y: VL.player.y + 18 };
          if (VL.phone.isOpen) VL.phone.close();

          const renderMini = () => {
            if (!VL.phoneTripod) { tripodHud.style.display = 'none'; return; }
            tripodHud.style.display = 'flex';
            tripodHud.innerHTML = `
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:900;color:#38bdf8;">
                <span>📍 ШТАТИВ (СВОБОДНЫЙ ХОД)</span>
                <span style="color:${isRecording ? '#ef4444' : '#94a3b8'};">${isRecording ? '● REC 30FPS' : 'ГОТОВ'}</span>
              </div>
              <canvas id="vl-tm30-cv" width="216" height="145" style="width:100%;height:145px;border-radius:10px;background:#000;border:1px solid #334155;"></canvas>
              <div style="display:flex;gap:5px;">
                <button id="vl-tm30-snap" style="flex:1;padding:6px;border-radius:8px;border:none;background:#38bdf8;color:#000;font-size:10px;font-weight:900;cursor:pointer;">📷 Фото</button>
                <button id="vl-tm30-rec" style="flex:1;padding:6px;border-radius:8px;border:none;background:${isRecording ? '#ef4444' : '#1e293b'};color:#fff;font-size:10px;font-weight:900;cursor:pointer;">${isRecording ? '⏹ Стоп' : '⏺ Видео'}</button>
                <button id="vl-tm30-pick" style="padding:6px 8px;border-radius:8px;border:1px solid #475569;background:transparent;color:#cbd5e1;font-size:10px;font-weight:800;cursor:pointer;">Взять</button>
              </div>
            `;
            const mCv = document.getElementById('vl-tm30-cv');
            const mLoop = () => {
              if (!VL.phoneTripod || !document.getElementById('vl-tm30-cv')) return;
              drawViewfinder(mCv);
              requestAnimationFrame(mLoop);
            };
            requestAnimationFrame(mLoop);

            document.getElementById('vl-tm30-snap').onclick = () => savePhoto(mCv);
            document.getElementById('vl-tm30-rec').onclick = () => toggleSmoothVideoRecord(mCv, renderMini);
            document.getElementById('vl-tm30-pick').onclick = () => {
              if (isRecording) toggleSmoothVideoRecord(mCv);
              VL.phoneTripod = null;
              tripodHud.style.display = 'none';
              VL.phone.open();
              VL.phone.openApp('camera');
            };
          };
          renderMini();
        }

        const renderUi = () => {
          bodyEl.style.padding = '7px';
          bodyEl.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:9.5px;color:#94a3b8;font-weight:800;">
              <span>${camMode === 'selfie' ? 'СЕЛФИ-КАМЕРА' : dirLabel(yawDeg)}</span>
              <button id="vl-c30-tripod" style="padding:3px 7px;border-radius:6px;border:1px solid #38bdf8;background:#0f172a;color:#38bdf8;font-size:9px;font-weight:800;cursor:pointer;">📍 Поставить телефон</button>
            </div>
            <div style="position:relative;width:100%;height:305px;border-radius:13px;overflow:hidden;border:1px solid #334155;background:#000;">
              <canvas id="vl-cam30-vf" width="296" height="305" style="width:100%;height:100%;display:block;"></canvas>
              ${isRecording ? `<div style="position:absolute;top:8px;left:8px;padding:3px 8px;border-radius:6px;background:rgba(220,38,38,0.92);color:#fff;font-size:10px;font-weight:900;">● REC 30 FPS</div>` : ''}
              ${camMode === 'rear' ? `
                <div style="position:absolute;bottom:6px;left:6px;right:6px;display:flex;justify-content:space-between;align-items:center;">
                  <button id="vl-c30-tl" style="padding:4px 9px;border-radius:7px;border:none;background:rgba(15,23,42,0.85);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">◀ Ф</button>
                  <span style="font-size:9px;color:#fff;text-shadow:0 1px 3px #000;font-weight:800;">${yawDeg}° • Обзор 360°</span>
                  <button id="vl-c30-tr" style="padding:4px 9px;border-radius:7px;border:none;background:rgba(15,23,42,0.85);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">В ▶</button>
                </div>
              ` : ''}
            </div>
            <div style="display:flex;gap:4px;justify-content:space-between;">
              <button data-cflt="normal" style="flex:1;padding:4px;border-radius:6px;border:1px solid ${filterId === 'normal' ? '#38bdf8' : '#334155'};background:#0f172a;color:#fff;font-size:9.5px;font-weight:800;cursor:pointer;">Авто</button>
              <button data-cflt="golden" style="flex:1;padding:4px;border-radius:6px;border:1px solid ${filterId === 'golden' ? '#38bdf8' : '#334155'};background:#0f172a;color:#fbbf24;font-size:9.5px;font-weight:800;cursor:pointer;">Закат</button>
              <button data-cflt="neon"   style="flex:1;padding:4px;border-radius:6px;border:1px solid ${filterId === 'neon' ? '#38bdf8' : '#334155'};background:#0f172a;color:#c084fc;font-size:9.5px;font-weight:800;cursor:pointer;">Неон</button>
              <button id="vl-c30-vlog" style="flex:1;padding:4px;border-radius:6px;border:1px solid ${vlogOverlay ? '#ec4899' : '#334155'};background:#0f172a;color:#f472b6;font-size:9.5px;font-weight:800;cursor:pointer;">Влог</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;padding:0 6px;">
              <button id="vl-c30-gal" style="width:40px;height:40px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#fff;font-size:9.5px;font-weight:800;cursor:pointer;">Медиа<br>${ph.photos.length}</button>
              <button id="vl-c30-snap" style="width:52px;height:52px;border-radius:50%;border:3.5px solid #fff;background:rgba(255,255,255,0.22);cursor:pointer;" title="Фото"></button>
              <button id="vl-c30-rec" style="width:52px;height:52px;border-radius:50%;border:3.5px solid #ef4444;background:${isRecording ? '#ef4444' : 'rgba(239,68,68,0.25)'};color:#fff;font-size:10px;font-weight:900;cursor:pointer;">${isRecording ? 'СТОП' : 'REC'}</button>
              <button id="vl-c30-flip" style="width:40px;height:40px;border-radius:50%;border:1px solid #475569;background:#1e293b;color:#38bdf8;font-size:15px;font-weight:900;cursor:pointer;">⇄</button>
            </div>
          `;

          const vf = document.getElementById('vl-cam30-vf');
          const loop = () => {
            if (!document.getElementById('vl-cam30-vf')) return;
            drawViewfinder(vf);
            requestAnimationFrame(loop);
          };
          requestAnimationFrame(loop);

          const tl = document.getElementById('vl-c30-tl');
          const tr = document.getElementById('vl-c30-tr');
          if (tl) tl.onclick = () => { yawDeg = (yawDeg - 30 + 360) % 360; renderUi(); };
          if (tr) tr.onclick = () => { yawDeg = (yawDeg + 30) % 360; renderUi(); };
          bodyEl.querySelectorAll('[data-cflt]').forEach(b => { b.onclick = () => { filterId = b.dataset.cflt; renderUi(); }; });
          document.getElementById('vl-c30-vlog').onclick = () => { vlogOverlay = !vlogOverlay; renderUi(); };
          document.getElementById('vl-c30-tripod').onclick = () => { camMode = 'tripod'; startTripodFreeMode(); };
          document.getElementById('vl-c30-flip').onclick = () => { camMode = camMode === 'selfie' ? 'rear' : 'selfie'; renderUi(); };
          document.getElementById('vl-c30-gal').onclick = () => VL.phone.openApp('gallery');
          document.getElementById('vl-c30-snap').onclick = () => { savePhoto(vf); renderUi(); };
          document.getElementById('vl-c30-rec').onclick = () => toggleSmoothVideoRecord(vf, renderUi);
        };
        renderUi();
      }
    });

    // Галерея с плавным HTML5 <video controls autoplay loop>
    VL.phone.registerApp({
      id: 'gallery',
      name: 'Галерея',
      grad: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
      render: (bodyEl) => {
        const photos = VL.player.phone.photos || [];
        if (!photos.length) {
          bodyEl.innerHTML = `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#94a3b8;gap:10px;"><div style="font-size:13px;font-weight:800;">В галерее пока нет фото и видео</div><button id="vl-g30-cam" style="padding:8px 14px;border-radius:10px;border:none;background:#38bdf8;color:#000;font-weight:900;cursor:pointer;">Открыть Камеру</button></div>`;
          document.getElementById('vl-g30-cam').onclick = () => VL.phone.openApp('camera');
          return;
        }

        bodyEl.innerHTML = `
          <div style="font-size:11px;color:#94a3b8;font-weight:700;">Медиафайлов: ${photos.length}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${photos.map((p, i) => `
              <div data-pidx="${i}" style="position:relative;border-radius:10px;overflow:hidden;border:1px solid #334155;background:#0f172a;cursor:pointer;">
                <img src="${p.dataUrl}" style="width:100%;height:110px;object-fit:cover;display:block;">
                ${p.isVideo ? `<div style="position:absolute;top:6px;left:6px;padding:2px 6px;border-radius:5px;background:rgba(220,38,38,0.92);color:#fff;font-size:9px;font-weight:900;">▶ 30FPS ${p.duration || 1}с</div>` : ''}
                <div style="padding:4px 6px;font-size:9px;color:#cbd5e1;">${p.timestamp}</div>
              </div>
            `).join('')}
          </div>
        `;

        bodyEl.querySelectorAll('[data-pidx]').forEach(card => {
          card.onclick = () => {
            const idx = parseInt(card.dataset.pidx, 10);
            const item = photos[idx];
            if (!item) return;

            const mediaHtml = (item.isVideo && item.videoUrl)
              ? `<video src="${item.videoUrl}" poster="${item.dataUrl}" controls autoplay loop playsinline style="width:100%;height:300px;object-fit:cover;border-radius:12px;border:1.5px solid #ec4899;background:#000;"></video>`
              : `<img src="${item.dataUrl}" style="width:100%;height:310px;object-fit:cover;border-radius:12px;border:1px solid #38bdf8;">`;

            bodyEl.innerHTML = `
              ${mediaHtml}
              <div style="font-size:10.5px;color:#cbd5e1;"><b>${item.device}</b> • ${item.timestamp}</div>
              <div style="display:flex;gap:8px;">
                <button id="vl-g30-yg" style="flex:1;padding:9px;border-radius:9px;border:none;background:linear-gradient(135deg,#ec4899,#8b5cf6);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">В Yougram</button>
                <button id="vl-g30-del" style="padding:9px 12px;border-radius:9px;border:none;background:#dc2626;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Удалить</button>
              </div>
              <button id="vl-g30-back" style="padding:7px;border-radius:9px;border:1px solid #334155;background:transparent;color:#94a3b8;font-size:11px;font-weight:700;cursor:pointer;">← Назад в галерею</button>
            `;

            document.getElementById('vl-g30-back').onclick = () => VL.phone.renderScreenContent();
            document.getElementById('vl-g30-del').onclick = () => { photos.splice(idx, 1); VL.phone.renderScreenContent(); };
            document.getElementById('vl-g30-yg').onclick = () => { VL.phone._pendingYougramPhoto = item.dataUrl; VL.phone.openApp('yougram'); };
          };
        });
      }
    });
    // 4. РЕАЛИСТИЧНЫЙ БРАУЗЕР «PRIMNET BROWSER»
    VL.webSites = {
      'vl-portal.ru': {
        title: 'Правительство Приморского края',
        url: 'https://vl-portal.ru',
        render: () => {
          const onlineCount = 1 + (Array.isArray(VL.npcs) ? VL.npcs.length : 0);
          const dateStr = (VL.calendar && VL.calendar.getFormattedDate) ? VL.calendar.getFormattedDate() : '29.12.2026';
          return `
            <div style="border-radius:12px;overflow:hidden;border:1px solid #38bdf8;background:#0f172a;">
              <div style="height:4px;background:linear-gradient(90deg,#ffffff 33%,#2563eb 33% 66%,#dc2626 66%);"></div>
              <div style="padding:11px;background:linear-gradient(135deg,#1e3a8a,#0f172a);">
                <div style="font-size:9px;font-weight:800;color:#93c5fd;">ОФИЦИАЛЬНЫЙ ПОРТАЛ • ПРИМОРСКИЙ КРАЙ</div>
                <div style="font-size:14px;font-weight:900;margin-top:2px;">АДМИНИСТРАЦИЯ ВЛАДИВОСТОКА</div>
                <div style="font-size:10px;color:#cbd5e1;margin-top:3px;">Дата: <b>${dateStr}</b> • Жителей в сети: <b style="color:#4ade80;">${onlineCount}</b></div>
              </div>
            </div>
            <div style="padding:10px;border-radius:11px;background:#1e293b;font-size:10.5px;line-height:1.45;">
              <b style="color:#facc15;">Государственные программы:</b><br>
              • Открыт набор на службу в У-МВД, Правительство и СМП<br>
              • Бесплатная регистрация транспорта (номера 25 RUS)<br>
              • Актуальные вакансии доступны в приложении «hh.ru»
            </div>
            <button data-br-open-hh="1" style="padding:9px;border-radius:9px;border:none;background:#0284c7;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Перейти к гос. вакансиям (hh.ru) →</button>
          `;
        }
      },
      'drom-vl.ru': {
        title: 'Дром Владивосток • Авторынок',
        url: 'https://drom-vl.ru',
        render: () => {
          const cars = [
            { name: 'Aurus Senat L700', spec: '4.4 V8 Hybrid • 598 л.с.', price: '38 500 000 ₽', tag: 'ПРАВИТЕЛЬСТВО' },
            { name: 'Toyota Land Cruiser 300', spec: '3.5 Twin-Turbo • 415 л.с.', price: '9 200 000 ₽', tag: 'БЕЗ ПРОБЕГА' },
            { name: 'Mercedes-Maybach S680', spec: '6.0 V12 • 612 л.с.', price: '24 800 000 ₽', tag: 'В НАЛИЧИИ' },
            { name: 'Toyota Camry V70 3.5', spec: '3.5 V6 • 249 л.с.', price: '2 950 000 ₽', tag: 'ХИТ ВЛ' }
          ];
          return `
            <div style="padding:10px 12px;border-radius:11px;background:linear-gradient(135deg,#dc2626,#991b1b);display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="font-size:14px;font-weight:900;">ДРОМ.РУ • 25 RUS</div>
                <div style="font-size:9.5px;color:#fecaca;">Автомобили в наличии во Владивостоке</div>
              </div>
              <span style="padding:3px 7px;border-radius:6px;background:rgba(0,0,0,0.35);font-size:9px;font-weight:800;">АУКЦИОН</span>
            </div>
            ${cars.map(c => `
              <div style="padding:10px;border-radius:11px;background:#1e293b;border:1px solid rgba(255,255,255,0.08);font-size:11px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <b style="color:#fff;font-size:12px;">${c.name}</b>
                  <span style="font-size:8.5px;padding:2px 6px;border-radius:5px;background:#0f172a;color:#38bdf8;font-weight:800;">${c.tag}</span>
                </div>
                <div style="color:#94a3b8;font-size:9.5px;margin:2px 0;">${c.spec}</div>
                <div style="color:#4ade80;font-weight:900;font-size:12.5px;">${c.price}</div>
              </div>
            `).join('')}
          `;
        }
      },
      'primnews.ru': {
        title: 'ПримНовости 25 • Сводка ВЛ',
        url: 'https://primnews.ru',
        render: () => {
          const temp = (VL.env && VL.env.temperature !== undefined) ? `${VL.env.temperature > 0 ? '+' : ''}${VL.env.temperature.toFixed(1)}°C` : '+22.0°C';
          return `
            <div style="padding:10px;border-radius:11px;background:linear-gradient(135deg,#065f46,#0f766e);font-weight:900;font-size:13px;">
              ПРИМНОВОСТИ 25 • ГЛАВНОЕ СЕГОДНЯ
            </div>
            <div style="padding:10px;border-radius:11px;background:#1e293b;font-size:11px;line-height:1.45;">
              <div style="color:#34d399;font-size:9.5px;font-weight:800;">ПОГОДА И ОБСТАНОВКА</div>
              <b>Температура во Владивостоке: ${temp}</b><br>
              На набережной и центральном проспекте движение свободное. Открыт набор сотрудников в городские службы и такси.
            </div>
          `;
        }
      },
      'avito-vl.ru': {
        title: 'Авито Владивосток • Объявления',
        url: 'https://avito-vl.ru',
        render: () => {
          const ads = (VL.phoneServices && VL.phoneServices.ads) || [];
          return `
            <div style="padding:10px;border-radius:11px;background:linear-gradient(135deg,#0284c7,#7c3aed);font-weight:900;font-size:13px;">
              АВИТО ВЛАДИВОСТОК (${ads.length})
            </div>
            ${ads.map(a => `
              <div style="padding:9px 10px;border-radius:10px;background:#1e293b;font-size:11px;">
                <b>${a.title}</b>
                <div style="color:#4ade80;font-weight:900;">${a.price}</div>
                <div style="font-size:9px;color:#94a3b8;">${a.author} • ${a.phone}</div>
              </div>
            `).join('')}
          `;
        }
      }
    };

    VL.phone.registerApp({
      id: 'browser',
      name: 'Браузер',
      grad: 'linear-gradient(135deg, #38bdf8, #2563eb)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
      render: (bodyEl) => {
        let tabs = [{ id: 1, url: 'home', title: 'Новая вкладка' }];
        let activeTabId = 1;

        const renderBr = () => {
          const curTab = tabs.find(t => t.id === activeTabId) || tabs[0];
          const siteKeys = Object.keys(VL.webSites);

          const tabsHtml = tabs.map(t => `
            <div data-btab="${t.id}" style="flex:1;min-width:0;padding:4px 7px;border-radius:7px;background:${t.id === activeTabId ? '#1e293b' : '#0f172a'};border:1px solid ${t.id === activeTabId ? '#38bdf8' : '#334155'};font-size:9.5px;font-weight:800;display:flex;align-items:center;justify-content:space-between;gap:4px;cursor:pointer;">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.title}</span>
              ${tabs.length > 1 ? `<span data-bclose="${t.id}" style="color:#ef4444;font-weight:900;">✕</span>` : ''}
            </div>
          `).join('');

          let pageHtml = '';
          if (curTab.url === 'home') {
            pageHtml = `
              <div style="padding:12px;border-radius:12px;background:linear-gradient(135deg,#0f172a,#1e3a8a);border:1px solid rgba(56,189,248,0.35);text-align:center;">
                <div style="font-size:15px;font-weight:900;color:#38bdf8;letter-spacing:0.6px;">ПРИМНЕТ ПОИСК</div>
                <div style="font-size:9.5px;color:#cbd5e1;margin-top:2px;">Единая сеть Владивостока и Приморского края</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${siteKeys.map(k => `
                  <div data-bsite="${k}" style="padding:10px 11px;border-radius:10px;background:#1e293b;border:1px solid rgba(255,255,255,0.1);cursor:pointer;">
                    <div style="font-size:11.5px;font-weight:900;color:#fff;">${VL.webSites[k].title}</div>
                    <div style="font-size:9.5px;color:#38bdf8;">https://${k}</div>
                  </div>
                `).join('')}
              </div>
            `;
          } else {
            const clean = curTab.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
            const site = VL.webSites[clean];
            pageHtml = site
              ? site.render()
              : `<div style="text-align:center;padding:22px;color:#94a3b8;font-size:11px;">Сервер <b>${clean}</b> не отвечает.<br><br><button id="vl-br-backhome" style="padding:7px 12px;border-radius:8px;border:none;background:#38bdf8;color:#000;font-weight:800;cursor:pointer;">На главную</button></div>`;
          }

          bodyEl.style.padding = '7px';
          bodyEl.innerHTML = `
            <div style="display:flex;gap:4px;align-items:center;">
              ${tabsHtml}
              ${tabs.length < 3 ? `<button id="vl-br-newtab" style="padding:3px 7px;border-radius:6px;border:1px solid #334155;background:#0f172a;color:#38bdf8;font-weight:900;cursor:pointer;">+</button>` : ''}
            </div>
            <div style="display:flex;gap:4px;align-items:center;background:#0f172a;padding:4px 6px;border-radius:9px;border:1px solid #334155;">
              <button id="vl-br-homebtn" style="border:none;background:transparent;color:#38bdf8;font-weight:900;cursor:pointer;">⌂</button>
              <span style="font-size:9px;color:#4ade80;font-weight:800;">https://</span>
              <input id="vl-br-addr" value="${curTab.url === 'home' ? '' : curTab.url}" placeholder="vl-portal.ru" style="flex:1;min-width:0;border:none;background:transparent;color:#fff;font-size:10.5px;outline:none;">
              <button id="vl-br-gobtn" style="padding:3px 8px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-size:10px;font-weight:800;cursor:pointer;">→</button>
            </div>
            <div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">${pageHtml}</div>
          `;

          const addr = document.getElementById('vl-br-addr');
          addr.addEventListener('keydown', e => e.stopPropagation());
          const navigate = (targetUrl) => {
            const clean = targetUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
            curTab.url = clean || 'home';
            curTab.title = clean ? (VL.webSites[clean] ? VL.webSites[clean].title : clean) : 'Новая вкладка';
            renderBr();
          };

          document.getElementById('vl-br-homebtn').onclick = () => navigate('home');
          document.getElementById('vl-br-gobtn').onclick = () => navigate(addr.value.trim());
          const bh = document.getElementById('vl-br-backhome');
          if (bh) bh.onclick = () => navigate('home');
          const nt = document.getElementById('vl-br-newtab');
          if (nt) nt.onclick = () => { const nid = Date.now(); tabs.push({ id: nid, url: 'home', title: 'Новая вкладка' }); activeTabId = nid; renderBr(); };

          bodyEl.querySelectorAll('[data-btab]').forEach(el => {
            el.onclick = (e) => {
              if (e.target.dataset.bclose) {
                const cid = Number(e.target.dataset.bclose);
                tabs = tabs.filter(t => t.id !== cid);
                activeTabId = tabs[0].id;
                renderBr();
                return;
              }
              activeTabId = Number(el.dataset.btab);
              renderBr();
            };
          });
          bodyEl.querySelectorAll('[data-bsite]').forEach(el => { el.onclick = () => navigate(el.dataset.bsite); });
          const openHh = bodyEl.querySelector('[data-br-open-hh]');
          if (openHh) openHh.onclick = () => VL.phone.openApp('hh_ru');
        };
        renderBr();
      }
    });

    // 5. ЧЕСТНЫЙ «2ГИС ВЛ» (только реальные объекты текущего 2.5D-мира + машины + закладки + GPS)
    VL.customMapPlaces = VL.customMapPlaces || [];
    VL.registerMapPlace = function (place) {
      VL.customMapPlaces.push(place);
    };

    VL.player.phoneBookmarks = [
      { name: 'Набережная Владивостока (Центр)', category: 'Построенная локация', x: 0, y: 680 }
    ];

    VL.phone.registerApp({
      id: 'map2gis',
      name: '2ГИС ВЛ',
      grad: 'linear-gradient(135deg, #84cc16, #16a34a)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
      render: (bodyEl) => {
        let zoom = 1;

        const getRealWorldObjects = () => {
          const list = [
            { name: 'Набережная Владивостока', category: 'Локация', x: 0, y: 680, color: '#38bdf8' },
            ...VL.customMapPlaces
          ];
          (VL.fractionVehicles || []).forEach(v => {
            list.push({ name: `${v.name} [${v.plate || '25 RUS'}]`, category: 'Транспорт в мире', x: Math.round(v.x), y: Math.round(v.y), color: '#facc15' });
          });
          if (VL.phoneTripod) {
            list.push({ name: 'Штатив с камерой', category: 'Устройство', x: Math.round(VL.phoneTripod.x), y: Math.round(VL.phoneTripod.y), color: '#ec4899' });
          }
          return list;
        };

        const renderReal2Gis = () => {
          const realObjs = getRealWorldObjects();
          const allPins = [...realObjs, ...VL.player.phoneBookmarks];

          bodyEl.style.padding = '8px';
          bodyEl.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:10.5px;font-weight:900;color:#84cc16;">РЕАЛЬНАЯ КАРТА РАЙОНА</span>
              <button id="vl-2g-savepos" style="padding:4px 8px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-size:9.5px;font-weight:800;cursor:pointer;">★ Сохранить мою точку</button>
            </div>
            <div style="position:relative;width:100%;height:200px;border-radius:12px;overflow:hidden;border:1.5px solid #334155;background:#0b1324;">
              <canvas id="vl-2g-real-cv" width="296" height="200" style="width:100%;height:100%;display:block;"></canvas>
              <div style="position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:4px;">
                <button id="vl-2g-zi" style="width:24px;height:24px;border-radius:6px;border:none;background:rgba(15,23,42,0.9);color:#fff;font-weight:900;cursor:pointer;">+</button>
                <button id="vl-2g-zo" style="width:24px;height:24px;border-radius:6px;border:none;background:rgba(15,23,42,0.9);color:#fff;font-weight:900;cursor:pointer;">−</button>
              </div>
            </div>
            <div style="font-size:10px;font-weight:800;color:#94a3b8;">ОБЪЕКТЫ В МИРЕ И ЗАКЛАДКИ (${allPins.length})</div>
            <div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">
              ${allPins.map((p, idx) => `
                <div style="padding:6px 9px;border-radius:8px;background:#1e293b;display:flex;justify-content:space-between;align-items:center;font-size:10.5px;">
                  <div>
                    <b>${p.name}</b>
                    <div style="font-size:8.5px;color:#94a3b8;">${p.category} • X:${p.x} Y:${p.y}</div>
                  </div>
                  <button data-rgps="${idx}" style="padding:4px 8px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-size:9.5px;font-weight:800;cursor:pointer;">GPS</button>
                </div>
              `).join('')}
            </div>
          `;

          const cv = document.getElementById('vl-2g-real-cv');
          const ctx = cv.getContext('2d');
          const pxWorld = VL.player ? VL.player.x : 0;
          const pyWorld = VL.player ? VL.player.y : 440;
          const scale = 0.085 * zoom;

          const toMx = (wx) => cv.width * 0.5 + (wx - pxWorld) * scale;
          const toMy = (wy) => cv.height * 0.5 + (wy - pyWorld) * scale;

          ctx.fillStyle = '#1e293b';
          ctx.fillRect(0, 0, cv.width, cv.height);

          ctx.fillStyle = '#334155';
          ctx.fillRect(0, toMy(-210), cv.width, (120 - (-210)) * scale);

          ctx.fillStyle = '#64748b';
          ctx.fillRect(0, toMy(120), cv.width, (260 - 120) * scale);

          const rTop = toMy(260);
          const rH = (620 - 260) * scale;
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, rTop, cv.width, rH);
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.setLineDash([8, 8]);
          ctx.beginPath(); ctx.moveTo(0, rTop + rH * 0.5); ctx.lineTo(cv.width, rTop + rH * 0.5); ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#64748b';
          ctx.fillRect(0, toMy(620), cv.width, (748 - 620) * scale);
          ctx.fillStyle = '#0c4a6e';
          ctx.fillRect(0, toMy(748), cv.width, cv.height);

          allPins.forEach(p => {
            const mx = toMx(p.x);
            const my = toMy(p.y);
            ctx.fillStyle = p.color || '#84cc16';
            ctx.beginPath(); ctx.arc(mx, my, 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = '700 8.5px sans-serif';
            ctx.fillText(p.name, mx + 6, my + 3);
          });

          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(cv.width * 0.5, cv.height * 0.5, 5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();

          document.getElementById('vl-2g-zi').onclick = () => { zoom = Math.min(2.2, zoom + 0.3); renderReal2Gis(); };
          document.getElementById('vl-2g-zo').onclick = () => { zoom = Math.max(0.5, zoom - 0.3); renderReal2Gis(); };
          document.getElementById('vl-2g-savepos').onclick = () => {
            VL.player.phoneBookmarks.unshift({
              name: `Точка #${VL.player.phoneBookmarks.length + 1}`,
              category: 'Личная закладка',
              x: Math.round(pxWorld),
              y: Math.round(pyWorld)
            });
            renderReal2Gis();
          };
          bodyEl.querySelectorAll('[data-rgps]').forEach(btn => {
            btn.onclick = (e) => {
              e.stopPropagation();
              const pin = allPins[parseInt(btn.dataset.rgps, 10)];
              if (pin && typeof VL.setGpsTarget === 'function') {
                VL.setGpsTarget(pin.x, pin.y, pin.name);
                VL.addChatMessage(`[2ГИС ВЛ] Маршрут до «${pin.name}» построен на мини-радаре!`, '#4ade80');
              }
            };
          });
        };
        renderReal2Gis();
      }
    });

    // 6. ПРИЛОЖЕНИЕ «ПЛЕЕР» (Web Audio API синтезатор треков Владивостока)
    let audioCtx = null;
    let musicTimer = null;
    let isPlayingMusic = false;
    let currentTrackIdx = 0;

    const VL_TRACKS = [
      { title: 'Ночной Владивосток (Synthwave)', artist: 'Primorye FM', bpm: 118, notes: [220, 261.63, 329.63, 392, 329.63, 261.63] },
      { title: 'Золотой Мост на Закате (Chill)', artist: 'Golden Horn Beats', bpm: 92, notes: [196, 246.94, 293.66, 369.99, 293.66, 246.94] },
      { title: 'Дрифт по Набережной (Phonk)', artist: '25 RUS Drift', bpm: 136, notes: [146.83, 146.83, 174.61, 220, 164.81, 146.83] },
      { title: 'Морской Бриз Русского острова', artist: 'Pacific Lo-Fi', bpm: 84, notes: [261.63, 329.63, 392, 493.88, 392, 329.63] }
    ];

    function stopMusicEngine() {
      isPlayingMusic = false;
      if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    }

    function startMusicEngine(trackIdx) {
      stopMusicEngine();
      const tr = VL_TRACKS[trackIdx] || VL_TRACKS[0];
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      isPlayingMusic = true;
      let step = 0;
      const stepMs = Math.round((60 / tr.bpm) * 500);

      musicTimer = setInterval(() => {
        if (!isPlayingMusic || !audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = trackIdx === 2 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(tr.notes[step % tr.notes.length], audioCtx.currentTime);
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (stepMs / 1000) * 0.9);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + (stepMs / 1000) * 0.92);
        step++;
      }, stepMs);
    }

    VL.phone.registerApp({
      id: 'music_player',
      name: 'Плеер',
      grad: 'linear-gradient(135deg, #f97316, #db2777)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
      render: (bodyEl) => {
        const renderPlayer = () => {
          const tr = VL_TRACKS[currentTrackIdx];
          bodyEl.innerHTML = `
            <div style="padding:14px;border-radius:14px;background:linear-gradient(145deg,#1e1b4b,#831843);text-align:center;border:1px solid rgba(244,114,182,0.35);">
              <div style="font-size:10px;font-weight:800;color:#f472b6;">ВЛ МУЗЫКА • ОНЛАЙН</div>
              <div style="font-size:14px;font-weight:900;margin-top:6px;">${tr.title}</div>
              <div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;">${tr.artist} • ${tr.bpm} BPM</div>
              <div style="display:flex;justify-content:center;align-items:center;gap:14px;margin-top:14px;">
                <button id="vl-mp-prev" style="width:36px;height:36px;border-radius:50%;border:none;background:rgba(255,255,255,0.14);color:#fff;font-weight:900;cursor:pointer;">⏮</button>
                <button id="vl-mp-play" style="width:48px;height:48px;border-radius:50%;border:none;background:#f43f5e;color:#fff;font-size:17px;font-weight:900;cursor:pointer;">${isPlayingMusic ? '⏸' : '▶'}</button>
                <button id="vl-mp-next" style="width:36px;height:36px;border-radius:50%;border:none;background:rgba(255,255,255,0.14);color:#fff;font-weight:900;cursor:pointer;">⏭</button>
              </div>
            </div>
            <div style="font-size:10px;font-weight:800;color:#94a3b8;">ПЛЕЙЛИСТ ВЛАДИВОСТОКА</div>
            <div style="display:flex;flex-direction:column;gap:5px;">
              ${VL_TRACKS.map((t, i) => `
                <div data-tidx="${i}" style="padding:8px 10px;border-radius:9px;background:${i === currentTrackIdx ? 'rgba(244,63,94,0.2)' : '#1e293b'};border:1px solid ${i === currentTrackIdx ? '#f43f5e' : 'transparent'};cursor:pointer;font-size:11px;">
                  <b>${t.title}</b>
                  <div style="font-size:9px;color:#94a3b8;">${t.artist}</div>
                </div>
              `).join('')}
            </div>
          `;
          document.getElementById('vl-mp-play').onclick = () => {
            if (isPlayingMusic) stopMusicEngine();
            else startMusicEngine(currentTrackIdx);
            renderPlayer();
          };
          document.getElementById('vl-mp-prev').onclick = () => {
            currentTrackIdx = (currentTrackIdx - 1 + VL_TRACKS.length) % VL_TRACKS.length;
            startMusicEngine(currentTrackIdx);
            renderPlayer();
          };
          document.getElementById('vl-mp-next').onclick = () => {
            currentTrackIdx = (currentTrackIdx + 1) % VL_TRACKS.length;
            startMusicEngine(currentTrackIdx);
            renderPlayer();
          };
          bodyEl.querySelectorAll('[data-tidx]').forEach(el => {
            el.onclick = () => {
              currentTrackIdx = parseInt(el.dataset.tidx, 10);
              startMusicEngine(currentTrackIdx);
              renderPlayer();
            };
          });
        };
        renderPlayer();
      }
    });

    // 7. ПРИЛОЖЕНИЕ «HH.RU» (Биржа труда и вакансий Владивостока)
    VL.phone.registerApp({
      id: 'hh_ru',
      name: 'hh.ru',
      grad: 'linear-gradient(135deg, #ef4444, #b91c1c)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
      render: (bodyEl) => {
        const p = VL.player.passport || {};
        const jobs = [
          { title: 'Сотрудник ППС / ДПС У-МВД', org: 'У-МВД по г. Владивосток', pay: '65 000 ₽ / мес', req: 'Законопослушность 50+, Медкарта', type: 'gov' },
          { title: 'Фельдшер бригады СМП', org: 'Минздрав Приморского края', pay: '58 000 ₽ / мес', req: 'Медкарта, без судимостей', type: 'gov' },
          { title: 'Специалист аппарата / Лицензёр', org: 'Правительство Приморского края', pay: '75 000 ₽ / мес', req: 'Прописка в области, Законопослушность 70+', type: 'gov' },
          { title: 'Сменный водитель ДВ-Такси', org: 'ДВ-Такси Владивосток', pay: '+4 500 ₽ (быстрая смена)', req: 'Права категории B', type: 'shift', reward: 4500 },
          { title: 'Дежурный инспектор набережной', org: 'Городское хозяйство ВЛ', pay: '+3 000 ₽ (быстрая смена)', req: 'Без требований', type: 'shift', reward: 3000 }
        ];

        bodyEl.innerHTML = `
          <div style="padding:10px;border-radius:11px;background:linear-gradient(135deg,#7f1d1d,#1e1b4b);border:1px solid rgba(239,68,68,0.4);font-size:11px;">
            <div style="font-weight:900;color:#fca5a5;">МОЁ РЕЗЮМЕ • HH.RU ВЛАДИВОСТОК</div>
            <div style="margin-top:3px;">Соискатель: <b>${VL.player.name}</b></div>
            <div style="color:#cbd5e1;font-size:9.5px;">Законопослушность: <b>${p.lawfulness ?? 100}</b> • Судимости: <b>${p.convictions ?? 0}</b></div>
          </div>
          <div style="font-size:10px;font-weight:800;color:#94a3b8;">АКТУАЛЬНЫЕ ВАКАНСИИ ПРИМОРЬЯ</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${jobs.map((j, idx) => `
              <div style="padding:9px 10px;border-radius:10px;background:#1e293b;font-size:11px;">
                <div style="font-weight:900;color:#fff;">${j.title}</div>
                <div style="color:#4ade80;font-weight:800;font-size:11.5px;margin:2px 0;">${j.pay}</div>
                <div style="font-size:9px;color:#94a3b8;">${j.org} • Требования: ${j.req}</div>
                <button data-hhapply="${idx}" style="margin-top:6px;width:100%;padding:6px;border-radius:7px;border:none;background:${j.type === 'shift' ? '#10b981' : '#dc2626'};color:#fff;font-size:10px;font-weight:800;cursor:pointer;">
                  ${j.type === 'shift' ? 'Выйти на смену (+выплата на карту)' : 'Отправить отклик'}
                </button>
              </div>
            `).join('')}
          </div>
        `;

        bodyEl.querySelectorAll('[data-hhapply]').forEach(btn => {
          btn.onclick = () => {
            const job = jobs[parseInt(btn.dataset.hhapply, 10)];
            if (!job) return;
            if (job.type === 'shift') {
              VL.player.bankCard = (VL.player.bankCard || 0) + job.reward;
              if (VL.phoneServices && Array.isArray(VL.phoneServices.bankHistory)) {
                VL.phoneServices.bankHistory.unshift({ title: `hh.ru: ${job.title}`, amount: `+${job.reward.toLocaleString('ru-RU')} ₽`, color: '#4ade80' });
              }
              VL.addChatMessage(`[hh.ru] Вы выполнили смену «${job.title}»! Зарплата ${job.reward.toLocaleString('ru-RU')} ₽ зачислена на карту ДВБанка.`, '#4ade80');
            } else {
              VL.addChatMessage(`[hh.ru] Отклик на вакансию «${job.title}» (${job.org}) отправлен! Ожидайте приглашения на собеседование.`, '#38bdf8');
            }
          };
        });
      }
    });
  });
})();
