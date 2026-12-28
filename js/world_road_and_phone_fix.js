(function () {
  'use strict';

  VL.registerModule('world_road_and_phone_fix', function (VL) {
    // 1. УБИРАЕМ СТАРЫЙ ДУБЛИРУЮЩИЙ РЕНДЕР МАШИН (priority 44) ИЗ VL._layers.entities
    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(layer => layer.priority !== 44);
    }

        // 2. ОТКРЫТЫЙ РЕЕСТР РАЙОНОВ И ДОРОЖНЫХ ЗОН (на вырост: разные дороги, полосы, светофоры и фон)
    VL.districts = VL.districts || {};
    VL.registerDistrict = function (id, cfg) {
      VL.districts[id] = Object.assign({
        id,
        name: 'Район Владивостока',
        minX: -25000,
        maxX: 25000,
        minY: -210, // Верхняя линия застройки (будущие дома)
        maxY: 725,  // Нижняя граница (забор набережной у моря)
        horizonTheme: 'hills',
        roadZones: null // null = весь городской асфальт района от minY до maxY
      }, cfg);
      return VL.districts[id];
    };

    VL.setActiveDistrict = function (id) {
      const d = VL.districts[id];
      if (!d) return null;
      VL.currentDistrict = d;
      if (VL.env && d.horizonTheme) {
        VL.env.horizonTheme = d.horizonTheme;
      }
      VL.emit('district:changed', d);
      return d;
    };

    // Регистрируем стартовый район Набережной (машины ездят по всему асфальту от линии домов до забора у моря)
    VL.registerDistrict('embankment_vl', {
      name: 'Набережная и Центральный проспект',
      minX: -25000,
      maxX: 25000,
      minY: -210,
      maxY: 725,
      horizonTheme: 'hills'
    });
    VL.setActiveDistrict('embankment_vl');

    function getTrueRoadBounds() {
      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: -210, maxY: 725 };
      return {
        minX: d.minX,
        maxX: d.maxX,
        minY: d.minY,
        maxY: d.maxY
      };
    }

    function clampCarToAsphalt(v) {
      if (!v) return;
      const b = getTrueRoadBounds();
      if (v.y < b.minY) {
        v.y = b.minY;
        if (v.vy < 0) v.vy = 0;
      }
      if (v.y > b.maxY) {
        v.y = b.maxY;
        if (v.vy > 0) v.vy = -v.vy * 0.15;
      }
      if (v.x < b.minX) {
        v.x = b.minX;
        if (v.vx < 0) v.vx = 0;
      }
      if (v.x > b.maxX) {
        v.x = b.maxX;
        if (v.vx > 0) v.vx = 0;
      }

      // Учитываем коллизии будущих зданий и объектов (кроме глобальных границ уровня)
      const cols = VL.colliders || [];
      const halfW = 62;
      const halfH = 18;
      for (let i = 0; i < cols.length; i++) {
        const box = cols[i];
        if (!box || box.w > 50000) continue; // Пропускаем глобальные рамки мира из environment_zones.js
        const cx = box.x + box.w * 0.5;
        const cy = box.y + box.h * 0.5;
        const dx = v.x - cx;
        const dy = v.y - cy;
        const ox = (box.w * 0.5 + halfW) - Math.abs(dx);
        const oy = (box.h * 0.5 + halfH) - Math.abs(dy);
        if (ox > 0 && oy > 0) {
          if (ox < oy) {
            v.x += dx >= 0 ? ox : -ox;
            v.vx = 0;
          } else {
            v.y += dy >= 0 ? oy : -oy;
            v.vy = 0;
          }
        }
      }
    }

    function screenToRoadWorld(clientX, clientY) {
      let wx = VL.player ? VL.player.x : 0;
      let wy = VL.player ? VL.player.y : 440;
      if (typeof VL.worldToScreen === 'function') {
        for (let iter = 0; iter < 8; iter++) {
          const p0 = VL.worldToScreen(wx, wy, 0);
          const px = VL.worldToScreen(wx + 10, wy, 0);
          const py = VL.worldToScreen(wx, wy + 10, 0);
          const dSx = (px.x - p0.x) / 10 || 1;
          const dSy = (py.y - p0.y) / 10 || 1;
          const errX = clientX - p0.x;
          const errY = clientY - p0.y;
          wx += errX / dSx;
          wy += errY / dSy;
          if (Math.abs(errX) < 0.5 && Math.abs(errY) < 0.5) break;
        }
      }
      const b = getTrueRoadBounds();
      return {
        x: Math.max(b.minX, Math.min(b.maxX, wx)),
        y: Math.max(b.minY, Math.min(b.maxY, wy))
      };
    }

    // Принудительно удерживаем все машины в пределах активного района (от линии домов до забора у моря)
    VL.on('update', () => {
      const list = VL.fractionVehicles || [];
      for (let i = 0; i < list.length; i++) {
        clampCarToAsphalt(list[i]);
        if (VL.player && VL.player.inVehicle === list[i]) {
          VL.player.x = list[i].x;
          VL.player.y = list[i].y;
          VL.player.z = 0;
        }
      }
    });

    window.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const wasPlacing = VL.vehiclePlacement && VL.vehiclePlacement.active;
      if (!wasPlacing) return;
      const pos = screenToRoadWorld(e.clientX, e.clientY);
      setTimeout(() => {
        const list = VL.fractionVehicles || [];
        if (list.length) {
          const last = list[list.length - 1];
          last.x = pos.x;
          last.y = pos.y;
          clampCarToAsphalt(last);
        }
      }, 0);
    }, true);

    // Переключаем пилюли подсказок управления HUD при посадке / выходе из машины на F
    VL.on('input:keydown', (e) => {
      if (e.repeat || e.code !== 'KeyF') return;
      setTimeout(() => {
        if (typeof VL.setControlHintsContext === 'function') {
          VL.setControlHintsContext(VL.player && VL.player.inVehicle ? 'vehicle' : 'foot');
        }
      }, 10);
    });

    // 3. ПОЧИНКА ВСЕХ ХУДОЖЕСТВЕННЫХ ОБОЕВ (Base64 SVG без внутренних кавычек)
    function makeSafeArtWallpaper(svgInner) {
      const fullSvg = `<svg xmlns="http://w3.org" viewBox="0 0 320 640">${svgInner}</svg>`;
      const b64 = btoa(unescape(encodeURIComponent(fullSvg)));
      return `url(data:image/svg+xml;base64,${b64}) center/cover no-repeat`;
    }

    VL.phoneWallpapers = [
      {
        id: 'wp_art_bridge',
        name: 'Золотой мост (Закат)',
        previewBg: '#1e3a8a',
        css: makeSafeArtWallpaper(`
          <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>
          <rect width="320" height="640" fill="url(#g1)"/>
          <circle cx="230" cy="210" r="44" fill="#fde047" opacity="0.88"/>
          <path d="M0 440 Q160 390 320 440 L320 640 L0 640 Z" fill="#090d16"/>
          <path d="M75 440 L95 220 L115 440 M205 440 L225 220 L245 440" stroke="#facc15" stroke-width="5" fill="none"/>
          <path d="M0 370 Q160 340 320 370" stroke="#f8fafc" stroke-width="4" fill="none"/>
        `)
      },
      {
        id: 'wp_art_lighthouse',
        name: 'Маяк Токаревского',
        previewBg: '#0284c7',
        css: makeSafeArtWallpaper(`
          <defs><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="60%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs>
          <rect width="320" height="640" fill="url(#g2)"/>
          <path d="M0 470 L320 470 L320 640 L0 640 Z" fill="#0c4a6e"/>
          <rect x="145" y="280" width="30" height="160" fill="#f8fafc"/>
          <rect x="145" y="320" width="30" height="30" fill="#dc2626"/>
          <rect x="145" y="380" width="30" height="30" fill="#dc2626"/>
          <polygon points="140,280 180,280 160,255" fill="#dc2626"/>
          <circle cx="160" cy="272" r="8" fill="#fde047"/>
        `)
      },
      {
        id: 'wp_art_cyber',
        name: 'Кибер-Владивосток',
        previewBg: '#311042',
        css: makeSafeArtWallpaper(`
          <rect width="320" height="640" fill="#090514"/>
          <circle cx="160" cy="260" r="110" fill="none" stroke="#ec4899" stroke-width="3"/>
          <circle cx="160" cy="260" r="82" fill="none" stroke="#38bdf8" stroke-width="2"/>
          <path d="M0 420 L320 420 M0 460 L320 460 M0 510 L320 510 M0 570 L320 570" stroke="#8b5cf6" stroke-width="1.5" opacity="0.5"/>
        `)
      },
      {
        id: 'wp_art_mountains',
        name: 'Сопки Приморья',
        previewBg: '#065f46',
        css: makeSafeArtWallpaper(`
          <defs><linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#065f46"/></linearGradient></defs>
          <rect width="320" height="640" fill="url(#g3)"/>
          <polygon points="0,460 110,270 230,460" fill="#064e3b"/>
          <polygon points="120,480 240,250 320,480" fill="#022c22"/>
          <circle cx="70" cy="150" r="26" fill="#f8fafc" opacity="0.9"/>
        `)
      },
      {
        id: 'wp_art_sport',
        name: 'Ночной Дрифт ВЛ',
        previewBg: '#0f172a',
        css: makeSafeArtWallpaper(`
          <rect width="320" height="640" fill="#05080f"/>
          <path d="M20 520 L140 240 M300 520 L180 240" stroke="#38bdf8" stroke-width="3"/>
          <path d="M70 520 L150 240 M250 520 L170 240" stroke="#f43f5e" stroke-width="2"/>
        `)
      },
      { id: 'wp_titan', name: 'Титан Про (Тёмный)', previewBg: '#18181b', css: 'linear-gradient(180deg, #18181b 0%, #09090b 100%)' },
      { id: 'wp_ocean', name: 'Японское море',       previewBg: '#0284c7', css: 'linear-gradient(160deg, #0c4a6e 0%, #0284c7 50%, #0f172a 100%)' },
      { id: 'wp_gold',  name: 'Золотой Рог',         previewBg: '#b45309', css: 'linear-gradient(155deg, #451a03 0%, #b45309 50%, #0f172a 100%)' }
    ];

    if (VL.phone && typeof VL.phone.registerApp === 'function') {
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
                <div data-wp="${w.id}" style="height:78px;border-radius:11px;background-color:${w.previewBg || '#1e293b'};background:${w.css};border:2px solid ${ph.wallpaperId === w.id ? '#38bdf8' : 'rgba(255,255,255,0.22)'};cursor:pointer;display:flex;align-items:flex-end;padding:6px;font-size:9.5px;font-weight:800;color:#fff;text-shadow:0 1px 4px #000;box-sizing:border-box;">
                  ${w.name}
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
    }
    // 4. ЧЕСТНАЯ 360-ГРАДУСНАЯ КАМЕРА + СВОБОДНЫЙ ШТАТИВ + ЗАПИСЬ КАДРОВ ВИДЕО
    if (VL.phone && typeof VL.phone.registerApp === 'function') {
      // Вспомогательный рендер честного 360° вида от первого лица (сопки / Золотой мост / море и набережная)
      function render360WorldPanorama(ctx, w, h, yawDeg, pitchDeg) {
        const rad = (yawDeg * Math.PI) / 180;
        const northFactor = Math.cos(rad); // +1 = Север (сопки), -1 = Юг (море и набережная)
        const eastFactor = Math.sin(rad);  // +1 = Восток, -1 = Запад
        const horizonY = Math.round(h * 0.46 - pitchDeg * 1.8);

        const isDay = (VL.env && VL.env.daylight !== undefined) ? VL.env.daylight > 0.45 : true;
        const skyGrad = ctx.createLinearGradient(0, 0, 0, Math.max(20, horizonY));
        if (isDay) {
          skyGrad.addColorStop(0, '#0f3d7a');
          skyGrad.addColorStop(0.6, '#3882c4');
          skyGrad.addColorStop(1, '#bae6fd');
        } else {
          skyGrad.addColorStop(0, '#040814');
          skyGrad.addColorStop(0.6, '#0f1c38');
          skyGrad.addColorStop(1, '#1e293b');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, Math.max(0, horizonY));

        // Солнце или Луна на горизонте в зависимости от азимута
        const sunScreenX = w * 0.5 + Math.sin(rad - 0.8) * w * 0.65;
        if (sunScreenX > -40 && sunScreenX < w + 40 && horizonY > 10) {
          const sg = ctx.createRadialGradient(sunScreenX, horizonY - 28, 4, sunScreenX, horizonY - 28, 52);
          sg.addColorStop(0, isDay ? '#fef08a' : '#e2e8f0');
          sg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sunScreenX, horizonY - 28, 52, 0, Math.PI * 2);
          ctx.fill();
        }

        // Если смотрим на ЮГ (90°..270°, northFactor < 0) — открывается вид на бухту Золотой Рог и набережную!
        if (northFactor < 0.15) {
          const seaBlend = Math.min(1, (0.15 - northFactor) / 0.85);
          // Дальний берег / Русский остров на горизонте моря
          ctx.fillStyle = isDay ? '#2d4a66' : '#0b1526';
          ctx.beginPath();
          ctx.moveTo(0, horizonY);
          for (let sx = 0; sx <= w + 20; sx += 20) {
            const ridge = Math.sin((sx + yawDeg * 3) * 0.015) * 9 + 12;
            ctx.lineTo(sx, horizonY - ridge * seaBlend);
          }
          ctx.lineTo(w, horizonY);
          ctx.closePath();
          ctx.fill();

          // Золотой мост виден при повороте на Восток/Юго-Восток
          const bridgeX = w * 0.5 + (eastFactor * 120);
          if (eastFactor > -0.3) {
            ctx.strokeStyle = isDay ? '#f8fafc' : '#94a3b8';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(bridgeX - 55, horizonY);
            ctx.lineTo(bridgeX - 48, horizonY - 46);
            ctx.lineTo(bridgeX - 41, horizonY);
            ctx.moveTo(bridgeX + 41, horizonY);
            ctx.lineTo(bridgeX + 48, horizonY - 46);
            ctx.lineTo(bridgeX + 55, horizonY);
            ctx.moveTo(0, horizonY - 14);
            ctx.lineTo(w, horizonY - 14);
            ctx.stroke();
          }

          // Живая вода бухты Золотой Рог до набережной
          const seaTop = horizonY;
          const promenadeTop = Math.min(h - 28, horizonY + Math.round((h - horizonY) * 0.58));
          const seaGrad = ctx.createLinearGradient(0, seaTop, 0, promenadeTop);
          seaGrad.addColorStop(0, isDay ? '#0e4c80' : '#06182e');
          seaGrad.addColorStop(1, isDay ? '#1668ad' : '#0a2547');
          ctx.fillStyle = seaGrad;
          ctx.fillRect(0, seaTop, w, Math.max(0, promenadeTop - seaTop));

          // Блики и волны на воде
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

          // Брусчатка набережной и гранитный парапет с фонарями перед камерой
          ctx.fillStyle = '#475569';
          ctx.fillRect(0, promenadeTop, w, h - promenadeTop);

          // Гранитный парапет у кромки воды
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(0, promenadeTop - 10, w, 12);
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, promenadeTop - 22);
          ctx.lineTo(w, promenadeTop - 22);
          for (let rx = 12; rx < w; rx += 16) {
            ctx.moveTo(rx, promenadeTop - 22);
            ctx.lineTo(rx, promenadeTop - 10);
          }
          ctx.stroke();

          // Фонари набережной
          for (let lx = 48; lx < w; lx += 180) {
            ctx.fillStyle = '#64748b';
            ctx.fillRect(lx - 8, promenadeTop - 25, 16, 26);
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(lx, promenadeTop - 25);
            ctx.lineTo(lx, promenadeTop - 78);
            ctx.stroke();
            ctx.fillStyle = isDay ? '#e2e8f0' : '#fef08a';
            ctx.beginPath();
            ctx.arc(lx, promenadeTop - 82, 5.5, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Если смотрим на СЕВЕР (285°..75°) — приморские сопки, асфальтовая площадь и дорога
          ctx.fillStyle = isDay ? '#2d4a3e' : '#0b1824';
          ctx.beginPath();
          ctx.moveTo(0, horizonY);
          for (let sx = 0; sx <= w + 20; sx += 20) {
            const hHill = Math.sin((sx + yawDeg * 4 + (VL.player ? VL.player.x * 0.05 : 0)) * 0.012) * 22 + 32;
            ctx.lineTo(sx, horizonY - hHill);
          }
          ctx.lineTo(w, horizonY);
          ctx.closePath();
          ctx.fill();

          // Асфальтовая площадка и дорога внизу кадра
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

      // Мини-виджет поставленного на штатив телефона (позволяет свободно ходить, бегать и включать анимации!)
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
          let camMode = VL.phoneTripod ? 'tripod' : 'rear'; // 'rear' | 'selfie' | 'tripod'
          let filterId = 'normal';
          let vlogOverlay = false;
          let yawDeg = 180; // По умолчанию открывается красивый вид на море и набережную!
          let pitchDeg = 0;
          let isRecording = false;
          let recSeconds = 0;
          let recFrames = [];
          let recTimer = null;

          const dirLabel = (deg) => {
            const d = ((deg % 360) + 360) % 360;
            if (d >= 315 || d < 45) return 'СЕВЕР • Сопки';
            if (d >= 45 && d < 135) return 'ВОСТОК • Золотой мост';
            if (d >= 135 && d < 225) return 'ЮГ • Море и Набережная';
            return 'ЗАПАД • Бухта';
          };

          const onCamKey = (e) => {
            if (!document.getElementById('vl-cam360-vf') && !VL.phoneTripod) {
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

          function renderFrameToCanvas(cv) {
            if (!cv) return;
            const ctx = cv.getContext('2d');
            const w = cv.width, h = cv.height;
            ctx.clearRect(0, 0, w, h);

            if (camMode === 'rear') {
              render360WorldPanorama(ctx, w, h, yawDeg, pitchDeg);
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

          function takePhotoFromCanvas(cv) {
            const dataUrl = cv.toDataURL('image/jpeg', 0.9);
            const tStr = (VL.time && VL.time.getFormattedTime) ? VL.time.getFormattedTime() : '16:10';
            ph.photos.unshift({ id: `ph_${Date.now()}`, dataUrl, device: model.name, timestamp: `Сегодня, ${tStr}` });
            if (typeof VL.addChatMessage === 'function') {
              VL.addChatMessage(`${VL.player.name} сделал(а) снимок на ${model.name}.`, '#d8b4fe');
            }
          }

          function toggleVideoRecord(cv, onStateChange) {
            if (!isRecording) {
              isRecording = true;
              recSeconds = 0;
              recFrames = [];
              recTimer = setInterval(() => {
                recSeconds++;
                if (cv && recFrames.length < 45) {
                  recFrames.push(cv.toDataURL('image/jpeg', 0.65));
                }
              }, 350);
              if (typeof VL.addChatMessage === 'function') {
                VL.addChatMessage(`${VL.player.name} начал(а) запись видеоролика...`, '#f43f5e');
              }
            } else {
              isRecording = false;
              clearInterval(recTimer);
              const coverUrl = recFrames[0] || cv.toDataURL('image/jpeg', 0.85);
              const durSec = Math.max(1, Math.round(recSeconds * 0.35));
              const tStr = (VL.time && VL.time.getFormattedTime) ? VL.time.getFormattedTime() : '16:12';
              ph.photos.unshift({
                id: `vid_${Date.now()}`,
                dataUrl: coverUrl,
                frames: recFrames.length ? recFrames : [coverUrl],
                isVideo: true,
                duration: durSec,
                device: model.name,
                timestamp: `ВИДЕО (${durSec}с) • ${tStr}`
              });
              if (typeof VL.addChatMessage === 'function') {
                VL.addChatMessage(`${VL.player.name} сохранил(а) видео (${durSec} сек.) в Галерею!`, '#4ade80');
              }
            }
            if (typeof onStateChange === 'function') onStateChange();
          }

          // Свободный режим штатива: сворачиваем большой телефон, чтобы игрок мог ходить на WASD и делать анимации!
          function enterFreeTripodMode() {
            VL.phoneTripod = { x: VL.player.x + 55, y: VL.player.y + 18 };
            if (VL.phone.isOpen) VL.phone.close(); // Освобождаем uiFocusCount для свободного движения и меню!

            const renderMiniHud = () => {
              if (!VL.phoneTripod) {
                tripodHud.style.display = 'none';
                return;
              }
              tripodHud.style.display = 'flex';
              tripodHud.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:900;color:#38bdf8;">
                  <span>📍 ТЕЛЕФОН НА ШТАТИВЕ</span>
                  <span style="color:${isRecording ? '#ef4444' : '#94a3b8'};">${isRecording ? '● REC' : 'ГОТОВ'}</span>
                </div>
                <canvas id="vl-tripod-mini-cv" width="216" height="145" style="width:100%;height:145px;border-radius:10px;background:#000;border:1px solid #334155;"></canvas>
                <div style="display:flex;gap:5px;">
                  <button id="vl-tm-snap" style="flex:1;padding:6px;border-radius:8px;border:none;background:#38bdf8;color:#000;font-size:10px;font-weight:900;cursor:pointer;">📷 Фото</button>
                  <button id="vl-tm-rec" style="flex:1;padding:6px;border-radius:8px;border:none;background:${isRecording ? '#ef4444' : '#1e293b'};color:#fff;font-size:10px;font-weight:900;cursor:pointer;">${isRecording ? '⏹ Стоп' : '⏺ Видео'}</button>
                  <button id="vl-tm-pick" style="padding:6px 8px;border-radius:8px;border:1px solid #475569;background:transparent;color:#cbd5e1;font-size:10px;font-weight:800;cursor:pointer;" title="Забрать телефон">Взять</button>
                </div>
              `;
              const mCv = document.getElementById('vl-tripod-mini-cv');
              const miniLoop = () => {
                if (!VL.phoneTripod || !document.getElementById('vl-tripod-mini-cv')) return;
                renderFrameToCanvas(mCv);
                requestAnimationFrame(miniLoop);
              };
              requestAnimationFrame(miniLoop);

              document.getElementById('vl-tm-snap').onclick = () => takePhotoFromCanvas(mCv);
              document.getElementById('vl-tm-rec').onclick = () => toggleVideoRecord(mCv, renderMiniHud);
              document.getElementById('vl-tm-pick').onclick = () => {
                if (isRecording) toggleVideoRecord(mCv);
                VL.phoneTripod = null;
                tripodHud.style.display = 'none';
                VL.phone.open();
                VL.phone.openApp('camera');
              };
            };
            renderMiniHud();
          }

          const renderCamUi = () => {
            bodyEl.style.padding = '7px';
            bodyEl.innerHTML = `
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:9.5px;color:#94a3b8;font-weight:800;">
                <span>${camMode === 'selfie' ? 'СЕЛФИ-КАМЕРА' : dirLabel(yawDeg)}</span>
                <button id="vl-cam-tripod-btn" style="padding:3px 7px;border-radius:6px;border:1px solid #38bdf8;background:#0f172a;color:#38bdf8;font-size:9px;font-weight:800;cursor:pointer;">
                  📍 Поставить телефон
                </button>
              </div>

              <div style="position:relative;width:100%;height:305px;border-radius:13px;overflow:hidden;border:1px solid #334155;background:#000;">
                <canvas id="vl-cam360-vf" width="296" height="305" style="width:100%;height:100%;display:block;"></canvas>
                ${isRecording ? `<div style="position:absolute;top:8px;left:8px;padding:3px 8px;border-radius:6px;background:rgba(220,38,38,0.9);color:#fff;font-size:10px;font-weight:900;">● REC</div>` : ''}
                ${camMode === 'rear' ? `
                  <div style="position:absolute;bottom:6px;left:6px;right:6px;display:flex;justify-content:space-between;align-items:center;">
                    <button id="vl-turn-left" style="padding:4px 9px;border-radius:7px;border:none;background:rgba(15,23,42,0.82);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">◀ Ф</button>
                    <span style="font-size:9px;color:#fff;text-shadow:0 1px 3px #000;font-weight:800;">${yawDeg}° • Поворот по кругу</span>
                    <button id="vl-turn-right" style="padding:4px 9px;border-radius:7px;border:none;background:rgba(15,23,42,0.82);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">В ▶</button>
                  </div>
                ` : ''}
              </div>

              <div style="display:flex;gap:4px;justify-content:space-between;">
                <button data-cflt="normal" style="flex:1;padding:4px;border-radius:6px;border:1px solid ${filterId === 'normal' ? '#38bdf8' : '#334155'};background:#0f172a;color:#fff;font-size:9.5px;font-weight:800;cursor:pointer;">Авто</button>
                <button data-cflt="golden" style="flex:1;padding:4px;border-radius:6px;border:1px solid ${filterId === 'golden' ? '#38bdf8' : '#334155'};background:#0f172a;color:#fbbf24;font-size:9.5px;font-weight:800;cursor:pointer;">Закат</button>
                <button data-cflt="neon"   style="flex:1;padding:4px;border-radius:6px;border:1px solid ${filterId === 'neon' ? '#38bdf8' : '#334155'};background:#0f172a;color:#c084fc;font-size:9.5px;font-weight:800;cursor:pointer;">Неон</button>
                <button id="vl-cam-vlog-frame" style="flex:1;padding:4px;border-radius:6px;border:1px solid ${vlogOverlay ? '#ec4899' : '#334155'};background:#0f172a;color:#f472b6;font-size:9.5px;font-weight:800;cursor:pointer;">Влог</button>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;padding:0 6px;">
                <button id="vl-c3-gal" style="width:40px;height:40px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#fff;font-size:9.5px;font-weight:800;cursor:pointer;">Медиа<br>${ph.photos.length}</button>
                <button id="vl-c3-snap" style="width:52px;height:52px;border-radius:50%;border:3.5px solid #fff;background:rgba(255,255,255,0.22);cursor:pointer;" title="Сделать фото"></button>
                <button id="vl-c3-rec" style="width:52px;height:52px;border-radius:50%;border:3.5px solid #ef4444;background:${isRecording ? '#ef4444' : 'rgba(239,68,68,0.25)'};color:#fff;font-size:10px;font-weight:900;cursor:pointer;" title="Записать видео">${isRecording ? 'СТОП' : 'REC'}</button>
                <button id="vl-c3-flip" style="width:40px;height:40px;border-radius:50%;border:1px solid #475569;background:#1e293b;color:#38bdf8;font-size:15px;font-weight:900;cursor:pointer;" title="Селфи / 360°">⇄</button>
              </div>
            `;

            const vf = document.getElementById('vl-cam360-vf');
            const loop = () => {
              if (!document.getElementById('vl-cam360-vf')) return;
              renderFrameToCanvas(vf);
              requestAnimationFrame(loop);
            };
            requestAnimationFrame(loop);

            const tl = document.getElementById('vl-turn-left');
            const tr = document.getElementById('vl-turn-right');
            if (tl) tl.onclick = () => { yawDeg = (yawDeg - 30 + 360) % 360; renderCamUi(); };
            if (tr) tr.onclick = () => { yawDeg = (yawDeg + 30) % 360; renderCamUi(); };

            bodyEl.querySelectorAll('[data-cflt]').forEach(b => {
              b.onclick = () => { filterId = b.dataset.cflt; renderCamUi(); };
            });
            document.getElementById('vl-cam-vlog-frame').onclick = () => { vlogOverlay = !vlogOverlay; renderCamUi(); };
            document.getElementById('vl-cam-tripod-btn').onclick = () => {
              camMode = 'tripod';
              enterFreeTripodMode();
            };
            document.getElementById('vl-c3-flip').onclick = () => {
              camMode = camMode === 'selfie' ? 'rear' : 'selfie';
              renderCamUi();
            };
            document.getElementById('vl-c3-gal').onclick = () => VL.phone.openApp('gallery');
            document.getElementById('vl-c3-snap').onclick = () => { takePhotoFromCanvas(vf); renderCamUi(); };
            document.getElementById('vl-c3-rec').onclick = () => toggleVideoRecord(vf, renderCamUi);
          };

          renderCamUi();
        }
      });
    }
    // 5. ГАЛЕРЕЯ С ПОЛНОЦЕННЫМ ВИДЕОПЛЕЕРОМ ДЛЯ ЗАПИСАННЫХ РОЛИКОВ
    if (VL.phone && typeof VL.phone.registerApp === 'function') {
      VL.phone.registerApp({
        id: 'gallery',
        name: 'Галерея',
        grad: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
        render: (bodyEl) => {
          const photos = VL.player.phone.photos || [];
          if (!photos.length) {
            bodyEl.innerHTML = `
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#94a3b8;gap:10px;">
                <div style="font-size:13px;font-weight:800;">В галерее пока нет фото и видео</div>
                <div style="font-size:11px;">Откройте «Камеру» и снимите кадр или видеоролик!</div>
                <button id="vl-gal2-open-cam" style="padding:8px 14px;border-radius:10px;border:none;background:#38bdf8;color:#000;font-weight:900;cursor:pointer;">Открыть Камеру</button>
              </div>
            `;
            document.getElementById('vl-gal2-open-cam').onclick = () => VL.phone.openApp('camera');
            return;
          }

          bodyEl.innerHTML = `
            <div style="font-size:11px;color:#94a3b8;font-weight:700;">Медиафайлов: ${photos.length}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              ${photos.map((p, i) => `
                <div data-pidx="${i}" style="position:relative;border-radius:10px;overflow:hidden;border:1px solid #334155;background:#0f172a;cursor:pointer;">
                  <img src="${p.dataUrl}" style="width:100%;height:110px;object-fit:cover;display:block;">
                  ${p.isVideo ? `<div style="position:absolute;top:6px;left:6px;padding:2px 6px;border-radius:5px;background:rgba(220,38,38,0.9);color:#fff;font-size:9px;font-weight:900;">▶ ВИДЕО ${p.duration || 1}с</div>` : ''}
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

              // Если это ВИДЕО — запускаем полноценный встроенный видеоплеер!
              if (item.isVideo) {
                const frames = (Array.isArray(item.frames) && item.frames.length) ? item.frames : [item.dataUrl];
                let frameIdx = 0;
                let playing = true;

                bodyEl.innerHTML = `
                  <div style="position:relative;width:100%;height:285px;border-radius:12px;overflow:hidden;border:1.5px solid #ec4899;background:#000;">
                    <img id="vl-vid-player-img" src="${frames[0]}" style="width:100%;height:100%;object-fit:cover;display:block;">
                    <div style="position:absolute;top:8px;left:8px;padding:3px 8px;border-radius:6px;background:rgba(15,23,42,0.85);color:#f472b6;font-size:9.5px;font-weight:900;">ВИДЕОПЛЕЕР • ${item.duration || 1} сек.</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;background:#1e293b;padding:7px 10px;border-radius:10px;">
                    <button id="vl-vp-toggle" style="padding:4px 10px;border-radius:7px;border:none;background:#ec4899;color:#fff;font-size:11px;font-weight:900;cursor:pointer;">⏸ Пауза</button>
                    <input id="vl-vp-seek" type="range" min="0" max="${Math.max(0, frames.length - 1)}" value="0" style="flex:1;accent-color:#ec4899;">
                    <span id="vl-vp-cnt" style="font-size:10px;color:#cbd5e1;font-weight:800;">1/${frames.length}</span>
                  </div>
                  <div style="display:flex;gap:8px;">
                    <button id="vl-vp-post" style="flex:1;padding:8px;border-radius:9px;border:none;background:linear-gradient(135deg,#ec4899,#8b5cf6);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">Опубликовать влог в Yougram</button>
                    <button id="vl-vp-del" style="padding:8px 11px;border-radius:9px;border:none;background:#dc2626;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Удалить</button>
                  </div>
                  <button id="vl-vp-back" style="padding:6px;border-radius:9px;border:1px solid #334155;background:transparent;color:#94a3b8;font-size:11px;font-weight:700;cursor:pointer;">← Назад в галерею</button>
                `;

                const imgEl = document.getElementById('vl-vid-player-img');
                const seekEl = document.getElementById('vl-vp-seek');
                const cntEl = document.getElementById('vl-vp-cnt');
                const toggleBtn = document.getElementById('vl-vp-toggle');

                const playTimer = setInterval(() => {
                  if (!document.getElementById('vl-vid-player-img')) {
                    clearInterval(playTimer);
                    return;
                  }
                  if (!playing) return;
                  frameIdx = (frameIdx + 1) % frames.length;
                  imgEl.src = frames[frameIdx];
                  seekEl.value = frameIdx;
                  cntEl.textContent = `${frameIdx + 1}/${frames.length}`;
                }, 320);

                toggleBtn.onclick = () => {
                  playing = !playing;
                  toggleBtn.textContent = playing ? '⏸ Пауза' : '▶ Пуск';
                };
                seekEl.oninput = () => {
                  frameIdx = parseInt(seekEl.value, 10) || 0;
                  imgEl.src = frames[frameIdx];
                  cntEl.textContent = `${frameIdx + 1}/${frames.length}`;
                };
                document.getElementById('vl-vp-back').onclick = () => { clearInterval(playTimer); VL.phone.renderScreenContent(); };
                document.getElementById('vl-vp-del').onclick = () => { clearInterval(playTimer); photos.splice(idx, 1); VL.phone.renderScreenContent(); };
                document.getElementById('vl-vp-post').onclick = () => {
                  clearInterval(playTimer);
                  VL.phone._pendingYougramPhoto = item.dataUrl;
                  VL.phone.openApp('yougram');
                };
                return;
              }

              // Обычное фото
              bodyEl.innerHTML = `
                <img src="${item.dataUrl}" style="width:100%;height:310px;object-fit:cover;border-radius:12px;border:1px solid #38bdf8;">
                <div style="font-size:10.5px;color:#cbd5e1;">Снято на: <b>${item.device}</b> • ${item.timestamp}</div>
                <div style="display:flex;gap:8px;">
                  <button id="vl-ph-post-yg" style="flex:1;padding:9px;border-radius:9px;border:none;background:linear-gradient(135deg,#ec4899,#8b5cf6);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">Опубликовать в Yougram</button>
                  <button id="vl-ph-del-img" style="padding:9px 12px;border-radius:9px;border:none;background:#dc2626;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Удалить</button>
                </div>
                <button id="vl-ph-back-gal" style="padding:7px;border-radius:9px;border:1px solid #334155;background:transparent;color:#94a3b8;font-size:11px;font-weight:700;cursor:pointer;">← Назад в галерею</button>
              `;

              document.getElementById('vl-ph-back-gal').onclick = () => VL.phone.renderScreenContent();
              document.getElementById('vl-ph-del-img').onclick = () => { photos.splice(idx, 1); VL.phone.renderScreenContent(); };
              document.getElementById('vl-ph-post-yg').onclick = () => {
                VL.phone._pendingYougramPhoto = item.dataUrl;
                VL.phone.openApp('yougram');
              };
            };
          });
        }
      });
    }
  });
})();
