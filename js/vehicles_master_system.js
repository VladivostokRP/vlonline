(function () {
  'use strict';

  VL.registerModule('vehicles_master_system', function (VL) {
    // 1. ОЧИЩАЕМ СТАРЫЕ КОНФЛИКТУЮЩИЕ ОБРАБОТЧИКИ ДВИЖЕНИЯ И ОБОЧИНЫ ИЗ VL._events.update
    if (VL._events && Array.isArray(VL._events.update)) {
      VL._events.update = VL._events.update.filter(fn => {
        const code = fn.toString();
        if (code.includes('getExactAsphaltBounds')) return false;
        if (code.includes('clampVehicleToRoad')) return false;
        if (code.includes('applyVehiclePhysicsAndBounds')) return false;
        if (code.includes('softRestore')) return false;
        if (code.includes('drawArcSpeedometer')) return false;
        return true;
      });
    }

    // 2. ТОЧНЫЙ СПАВН КУРСОРОМ ЛКМ БЕЗ ТЕЛЕПОРТА НА ОБОЧИНУ
    function screenToExactWorld(clientX, clientY) {
      let wx = VL.player ? VL.player.x : 0;
      let wy = VL.player ? VL.player.y : 440;
      if (typeof VL.worldToScreen === 'function') {
        for (let i = 0; i < 14; i++) {
          const p0 = VL.worldToScreen(wx, wy, 0);
          const px = VL.worldToScreen(wx + 10, wy, 0);
          const py = VL.worldToScreen(wx, wy + 10, 0);
          const dSx = (px.x - p0.x) / 10 || 1;
          const dSy = (py.y - p0.y) / 10 || 1;
          const errX = clientX - p0.x;
          const errY = clientY - p0.y;
          wx += errX / dSx;
          wy += errY / dSy;
          if (Math.abs(errX) < 0.2 && Math.abs(errY) < 0.2) break;
        }
      }
      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: -210, maxY: 725 };
      return {
        x: Math.max(d.minX, Math.min(d.maxX, wx)),
        y: Math.max(d.minY, Math.min(d.maxY, wy))
      };
    }

    VL.masterPlacement = { active: false, cfg: null, mx: 0, my: 0 };

    // Перехватываем и VL.startVehicleCursorPlacement, и fraction:spawnVehicle
    VL.startVehicleCursorPlacement = function (vehConfig) {
      if (!vehConfig) return;
      if (VL.vehiclePlacement) VL.vehiclePlacement.active = false;
      if (VL.cleanCarPlacement) VL.cleanCarPlacement.active = false;

      const fracId = (VL.player && VL.player.fraction && VL.player.fraction.id) || vehConfig.fractionId || '';
      const isFracVehicle = !!vehConfig.fractionId || String(vehConfig.id || '').startsWith('frac_') || String(vehConfig.uid || '').startsWith('frac_');
      const isService = !!vehConfig.isService || (isFracVehicle && ['gov', 'mvd', 'fsb', 'ems', 'fsin', 'army'].includes(fracId));

      VL.masterPlacement = {
        active: true,
        cfg: Object.assign({}, vehConfig, {
          isService,
          hasLightbar: vehConfig.hasLightbar || isService,
          hasGrilleStrobes: vehConfig.hasGrilleStrobes || isService,
          tuning: Object.assign({ nitro: false, subwoofer: false, neon: false, airRide: false, sgu: isService }, vehConfig.tuning || {})
        }),
        mx: (VL.viewport ? VL.viewport.width : window.innerWidth) * 0.5,
        my: (VL.viewport ? VL.viewport.height : window.innerHeight) * 0.65
      };

      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`[Авто] Наведите курсор на дорогу/асфальт и нажмите ЛКМ, чтобы поставить «${vehConfig.name}» (ПКМ — отмена).`, '#38bdf8');
      }
    };

    if (VL._events && Array.isArray(VL._events['fraction:spawnVehicle'])) {
      VL._events['fraction:spawnVehicle'].length = 0;
    }

    VL.on('fraction:spawnVehicle', (vehCfg) => {
      if (!vehCfg) return;
      const fracId = (VL.player && VL.player.fraction && VL.player.fraction.id) || vehCfg.fractionId || 'gov';
      const isGovOrService = ['gov', 'mvd', 'fsb', 'ems', 'fsin', 'army'].includes(fracId);
      const n = `${vehCfg.id || ''} ${vehCfg.name || ''}`.toLowerCase();

      let style = 'luxury_sedan';
      if (n.includes('maybach') || n.includes('майбах')) style = 'maybach';
      else if (n.includes('land cruiser') || n.includes('lc300') || n.includes('крузак') || n.includes('patrol')) style = 'suv_lux';
      else if (n.includes('g63') || n.includes('геленд')) style = 'g_wagon';
      else if (n.includes('camry') || n.includes('камри') || n.includes('m5') || n.includes('дпс')) style = fracId === 'mvd' ? 'dps_sedan' : 'sport_coupe';
      else if (n.includes('камаз') || n.includes('урал')) style = 'truck_army';

      VL.startVehicleCursorPlacement(Object.assign({}, vehCfg, {
        uid: `frac_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        fractionId: fracId,
        bodyStyle: style,
        color: fracId === 'mvd' ? '#f8fafc' : (vehCfg.color || '#090d16'),
        secondaryColor: fracId === 'mvd' ? '#1d4ed8' : (style === 'maybach' ? '#cbd5e1' : null),
        hoodText: fracId === 'mvd' ? 'ДПС' : '',
        plate: vehCfg.plate || (fracId === 'gov' ? 'А001АА 25' : (fracId === 'mvd' ? 'Р0021 25' : 'В001ОР 25')),
        isService: isGovOrService,
        hasLightbar: isGovOrService && style !== 'truck_army',
        hasGrilleStrobes: isGovOrService,
        tuning: { nitro: false, subwoofer: false, neon: false, airRide: false, sgu: isGovOrService }
      }));
    });

    window.addEventListener('pointermove', (e) => {
      if (VL.masterPlacement.active) {
        VL.masterPlacement.mx = e.clientX;
        VL.masterPlacement.my = e.clientY;
      }
    }, true);

    window.addEventListener('pointerdown', (e) => {
      if (!VL.masterPlacement.active) return;
      if (e.button === 2) {
        e.preventDefault();
        e.stopImmediatePropagation();
        VL.masterPlacement.active = false;
        VL.masterPlacement.cfg = null;
        return;
      }
      if (e.button !== 0) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      const pos = screenToExactWorld(e.clientX, e.clientY);
      const cfg = VL.masterPlacement.cfg;
      VL.masterPlacement.active = false;
      VL.masterPlacement.cfg = null;

      let worldVeh = (VL.fractionVehicles || []).find(v => v.uid === cfg.uid);
      if (!worldVeh) {
        worldVeh = Object.assign({
          uid: cfg.uid || `veh_${Date.now()}_${Math.floor(Math.random() * 999)}`,
          dir: 1, vx: 0, vy: 0, wheelAngle: 0,
          fuel: 65, maxFuel: 70, health: 100, odometer: 0,
          engineOn: false, lightsMode: 0, hazardOn: false, locked: false,
          cabinTemp: 21, windowsOpen: false,
          sirenOn: false, lightbarOn: false, grilleStrobesOn: false,
          neonOn: false, subOn: false, airRideLevel: 0,
          tuning: { nitro: false, subwoofer: false, neon: false, airRide: false, sgu: !!cfg.isService },
          glovebox: new Array(12).fill(null)
        }, cfg);
        VL.fractionVehicles.push(worldVeh);
      }

      worldVeh.x = pos.x;
      worldVeh.y = pos.y;
      worldVeh.spawnX = pos.x;
      worldVeh.spawnY = pos.y;
      worldVeh.vx = 0;
      worldVeh.vy = 0;
      if (!worldVeh.fuel || worldVeh.fuel < 5) worldVeh.fuel = 65;

      VL.player.garage = VL.player.garage || [];
      if (!VL.player.garage.some(g => g.uid === worldVeh.uid)) {
        VL.player.garage.unshift(Object.assign({}, worldVeh));
        try { localStorage.setItem('vl_player_personal_garage_v1', JSON.stringify(VL.player.garage)); } catch (_) {}
      }

      if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
      VL.addChatMessage(`[Авто] «${worldVeh.name}» [${worldVeh.plate}] установлен точно под курсор!`, '#4ade80');
    }, true);

    // Отрисовка голограммы авто строго в точке курсора
    VL.registerLayer('entities', (c) => {
      if (!VL.masterPlacement.active || !VL.masterPlacement.cfg) return;
      const pos = screenToExactWorld(VL.masterPlacement.mx, VL.masterPlacement.my);
      const scr = VL.worldToScreen(pos.x, pos.y, 0);
      c.save();
      c.strokeStyle = '#38bdf8';
      c.fillStyle = 'rgba(56, 189, 248, 0.28)';
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(scr.x - 75 * scr.scale, scr.y - 34 * scr.scale, 150 * scr.scale, 38 * scr.scale, 8);
      c.fill();
      c.stroke();
      c.fillStyle = '#ffffff';
      c.font = '900 11px sans-serif';
      c.textAlign = 'center';
      c.fillText(`ЛКМ: Поставить ${VL.masterPlacement.cfg.name}`, scr.x, scr.y - 42 * scr.scale);
      c.restore();
    }, 49.5);
    // 3. ПЛАВНАЯ ФИЗИКА РАЗГОНА, ДОЛГОГО НАКАТА, МЯГКОГО ТОРМОЗА И СТОЛКНОВЕНИЙ МЕЖДУ АВТО
    let cruiseSpd = 0;
    let nitroVal = 100;
    let saveTick = 0;

    function resolveVehicleCollisions(list) {
      const halfW = 68;
      const halfH = 19;
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        if (!a) continue;
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j];
          if (!b) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const ox = (halfW * 2) - Math.abs(dx);
          const oy = (halfH * 2) - Math.abs(dy);

          if (ox > 0 && oy > 0) {
            if (ox < oy) {
              const push = ox * 0.52;
              const sign = dx >= 0 ? 1 : -1;
              a.x -= sign * push;
              b.x += sign * push;
              const avgVx = ((a.vx || 0) + (b.vx || 0)) * 0.5;
              const relVx = Math.abs((a.vx || 0) - (b.vx || 0));
              a.vx = avgVx - sign * relVx * 0.25;
              b.vx = avgVx + sign * relVx * 0.25;
              if (relVx > 140) {
                a.health = Math.max(10, (a.health ?? 100) - relVx * 0.015);
                b.health = Math.max(10, (b.health ?? 100) - relVx * 0.015);
              }
            } else {
              const push = oy * 0.52;
              const sign = dy >= 0 ? 1 : -1;
              a.y -= sign * push;
              b.y += sign * push;
              const avgVy = ((a.vy || 0) + (b.vy || 0)) * 0.5;
              a.vy = avgVy;
              b.vy = avgVy;
            }
          }
        }
      }
    }

    VL.on('input:keydown', (e) => {
      if (e.repeat) return;
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      if (e.code === 'KeyC') {
        if (!veh.engineOn) return;
        const cur = Math.hypot(veh.vx || 0, veh.vy || 0);
        cruiseSpd = cruiseSpd > 0 ? 0 : Math.max(110, cur);
      }
    });

    VL.on('update', (dt) => {
      const list = VL.fractionVehicles || [];
      const inVeh = VL.player && VL.player.inVehicle;
      const speedoEl = document.getElementById('vl-speedo-hud');
      const sguEl = document.getElementById('vl-sgu-remote');

      if (!inVeh) {
        if (speedoEl) speedoEl.classList.remove('visible');
        if (sguEl) sguEl.classList.remove('visible');
        cruiseSpd = 0;
      } else {
        if (speedoEl) speedoEl.classList.add('visible');
        const hasSgu = !!(inVeh.isService || (inVeh.tuning && inVeh.tuning.sgu));
        if (sguEl) sguEl.classList.toggle('visible', hasSgu);
      }

      const mx = VL.input ? VL.input.moveX : 0;
      const my = VL.input ? VL.input.moveY : 0;
      const handbrake = !!(VL.input && VL.input.keys && VL.input.keys.Space);
      const nitroKey = !!(VL.input && (VL.input.sprint || (VL.input.keys && (VL.input.keys.ShiftLeft || VL.input.keys.ShiftRight))));
      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: -210, maxY: 725 };

      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v) continue;

        if (v === inVeh) {
          const hasInput = Math.abs(mx) > 0.05 || Math.abs(my) > 0.05;
          if (v.engineOn && (v.fuel || 0) > 0) {
            let accel = (v.accel || 560) * 0.72; // Плавный нарастающий разгон
            let maxSpd = v.maxSpeed || 540;

            if (nitroKey && v.tuning && v.tuning.nitro && nitroVal > 2 && hasInput) {
              accel *= 1.55;
              maxSpd *= 1.3;
              nitroVal = Math.max(0, nitroVal - 25 * dt);
            } else {
              nitroVal = Math.min(100, nitroVal + 12 * dt);
            }

            if (hasInput) {
              cruiseSpd = 0;
              // Если жмём в противоположную сторону от текущего движения — мягко подтормаживаем
              const isCounterX = (mx > 0 && v.vx < -20) || (mx < 0 && v.vx > 20);
              const effAccelX = isCounterX ? accel * 1.45 : accel;
              v.vx = (v.vx || 0) + mx * effAccelX * dt;
              v.vy = (v.vy || 0) + my * (accel * 0.85) * dt;
            } else if (cruiseSpd > 0) {
              v.vx += ((v.dir || 1) * cruiseSpd - (v.vx || 0)) * Math.min(1, dt * 2.5);
            }

            const spd = Math.hypot(v.vx || 0, v.vy || 0);
            // Если клавиши отпущены — долгий плавный накат (52 ед/с), если Space — мягкий прогрессивный тормоз (360 ед/с)
            const drag = handbrake ? 360 : (hasInput ? 28 : 52);
            if (spd > 0) {
              const drop = Math.min(spd, drag * dt);
              v.vx *= (spd - drop) / spd;
              v.vy *= (spd - drop) / spd;
            }

            const clamped = Math.hypot(v.vx || 0, v.vy || 0);
            if (clamped > maxSpd) {
              v.vx = (v.vx / clamped) * maxSpd;
              v.vy = (v.vy / clamped) * maxSpd;
            }

            v.fuel = Math.max(0, (v.fuel || 65) - (0.004 + clamped * 0.00004) * dt);
            v.odometer = (v.odometer || 0) + (clamped * dt * 0.00012);
            if (v.fuel <= 0) v.engineOn = false;
          } else {
            // Заглушенный двигатель: плавный накат или мягкий тормоз на Space
            const spd = Math.hypot(v.vx || 0, v.vy || 0);
            if (spd > 0) {
              const drop = Math.min(spd, (handbrake ? 380 : 65) * dt);
              v.vx *= (spd - drop) / spd;
              v.vy *= (spd - drop) / spd;
            }
          }
        } else {
          // Стоящие машины плавно останавливаются по инерции после удара
          const spd = Math.hypot(v.vx || 0, v.vy || 0);
          if (spd > 0) {
            const drop = Math.min(spd, 240 * dt);
            v.vx *= (spd - drop) / spd;
            v.vy *= (spd - drop) / spd;
          }
        }

        v.x += (v.vx || 0) * dt;
        v.y += (v.vy || 0) * dt;
        if (Math.abs(v.vx || 0) > 12) v.dir = v.vx >= 0 ? 1 : -1;
        v.wheelAngle = (v.wheelAngle || 0) + ((v.vx || 0) * dt) * 0.08;

        if (v.y < d.minY) { v.y = d.minY; v.vy = 0; }
        if (v.y > d.maxY) { v.y = d.maxY; v.vy = 0; }
        if (v.x < d.minX) { v.x = d.minX; v.vx = 0; }
        if (v.x > d.maxX) { v.x = d.maxX; v.vx = 0; }
      }

      // Физические столкновения между всеми машинами
      resolveVehicleCollisions(list);

      if (inVeh) {
        VL.player.x = inVeh.x;
        VL.player.y = inVeh.y;
        VL.player.z = 0;
        if (typeof VL.drawMasterSpeedometer === 'function') VL.drawMasterSpeedometer(inVeh);
      }

      saveTick += dt;
      if (saveTick > 3) {
        saveTick = 0;
        if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
      }
    });
    // 4. ОТРИСОВКА ДУГОВОГО СПИДОМЕТРА И КОМАНДА /autoresp
    VL.drawMasterSpeedometer = function (veh) {
      const cv = document.getElementById('vl-speedo-cv');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);

      const cx = 132, cy = 122, r = 68;
      const kmh = Math.round(Math.hypot(veh.vx || 0, veh.vy || 0) * 0.36);
      const speedRatio = Math.min(1, kmh / 260);

      ctx.fillStyle = 'rgba(10, 14, 24, 0.75)';
      ctx.beginPath(); ctx.arc(cx, cy, r + 16, Math.PI * 0.72, Math.PI * 2.15); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill();

      const fuelRatio = Math.max(0, Math.min(1, (veh.fuel || 0) / (veh.maxFuel || 70)));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, r + 15, Math.PI * 0.78, Math.PI * 1.12); ctx.stroke();
      ctx.strokeStyle = fuelRatio > 0.2 ? '#4ade80' : '#ef4444';
      ctx.beginPath(); ctx.arc(cx, cy, r + 15, Math.PI * 0.78, Math.PI * (0.78 + 0.34 * fuelRatio)); ctx.stroke();

      const hpRatio = Math.max(0, Math.min(1, (veh.health ?? 100) / 100));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath(); ctx.arc(cx, cy, r + 15, Math.PI * 1.62, Math.PI * 1.96); ctx.stroke();
      ctx.strokeStyle = hpRatio > 0.35 ? '#f8fafc' : '#f59e0b';
      ctx.beginPath(); ctx.arc(cx, cy, r + 15, Math.PI * 1.62, Math.PI * (1.62 + 0.34 * hpRatio)); ctx.stroke();

      for (let i = 0; i <= 28; i++) {
        const frac = i / 28;
        const ang = Math.PI * (0.75 + frac * 1.35);
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
        ctx.rotate(ang);
        ctx.fillStyle = frac <= speedRatio ? (frac > 0.8 ? '#ef4444' : '#ffffff') : 'rgba(255, 255, 255, 0.22)';
        ctx.fillRect(-7, -1.8, 7, 3.6);
        ctx.restore();
      }

      const needleAng = Math.PI * (0.75 + speedRatio * 1.35);
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(needleAng) * (r - 6), cy + Math.sin(needleAng) * (r - 6)); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 28px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(kmh), cx + 4, cy + 8);
      ctx.fillStyle = '#cbd5e1'; ctx.font = 'italic 700 10px sans-serif';
      ctx.fillText('km/h', cx + 4, cy + 20);
      ctx.fillStyle = '#f8fafc'; ctx.font = '800 10px monospace';
      ctx.fillText(String(Math.floor(veh.odometer || 0)).padStart(6, '0'), cx + 4, cy + 36);

      ctx.font = '900 11px sans-serif';
      ctx.fillStyle = veh.locked ? '#facc15' : '#94a3b8'; ctx.fillText('ДВР', 38, 102);
      ctx.fillStyle = veh.engineOn ? '#4ade80' : '#64748b'; ctx.fillText('ДВГ', 54, 76);
      ctx.fillStyle = veh.lightsMode > 0 ? '#4ade80' : '#64748b'; ctx.fillText('ФАР', 82, 54);
      ctx.fillStyle = fuelRatio > 0.2 ? '#4ade80' : '#ef4444'; ctx.fillText('⛽', 44, 156);
      ctx.fillStyle = '#f8fafc'; ctx.fillText('🔧', 196, 86);
    };

    // Команда /autoresp — респавн абсолютно всех машин в игре (автоматически отображается в /ap)
    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('autoresp', {
        args: [],
        suggestions: () => [],
        desc: 'Респавн абсолютно всех автомобилей в мире (возврат на места спавна / в гараж)',
        exec: () => {
          const list = VL.fractionVehicles || [];
          const count = list.length;
          if (!count) {
            return VL.addChatMessage('[Автореспавн] На улицах города сейчас нет заспавненного транспорта.', '#94a3b8');
          }
          if (VL.player && VL.player.inVehicle) {
            VL.player.inVehicle = null;
            if (typeof VL.setControlHintsContext === 'function') VL.setControlHintsContext('foot');
          }
          list.length = 0;
          if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
          VL.addChatMessage(`[Автореспавн] Администратор выполнил респавн всего транспорта (${count} ед.). Личные авто возвращены в «Мой гараж».`, '#facc15');
        }
      });
    }
    // 5. ГАРАНТИРОВАННАЯ ИНТЕГРАЦИЯ «МОЙ ГАРАЖ» В РАДИАЛЬНОЕ МЕНЮ (К) И БЫСТРАЯ КНОПКА В HUD
    function openGarageSafe() {
      if (typeof VL.openGarageModal === 'function') {
        VL.openGarageModal();
      } else {
        VL.addChatMessage('[Гараж] Модуль гаража не загружен.', '#ef4444');
      }
    }

    // Врезаем сектор «Мой гараж» в Радиальное меню при каждом открытии на клавишу К
    function patchRadialMenuForGarage() {
      const overlay = document.getElementById('vl-radial-overlay');
      if (!overlay) return;

      // Если в радиалке есть любой сектор, добавляем/привязываем «Мой гараж» в SVG/DOM-дерево
      if (VL.radial && typeof VL.radial === 'object') {
        Object.keys(VL.radial).forEach(k => {
          const val = VL.radial[k];
          if (Array.isArray(val) && val.length >= 4 && val[0] && val[0].label) {
            if (!val.some(item => item.id === 'my_garage')) {
              val.push({
                id: 'my_garage',
                label: 'Мой гараж',
                grad: ['#0ea5e9', '#1d4ed8'],
                svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7L5 12v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
                onSelect: openGarageSafe,
                action: openGarageSafe
              });
            }
          }
        });
      }
    }

    setInterval(patchRadialMenuForGarage, 800);

    // Добавляем компактную стекломорфную кнопку «ГАРАЖ» в правый верхний угол рядом с кнопкой ПК/Телефон
    const topRightBar = document.querySelector('#ui-layer > div[style*="top: 14px"][style*="right:"]') || document.getElementById('vl-mode-toggle-btn')?.parentElement;
    if (topRightBar && !document.getElementById('vl-hud-garage-btn')) {
      const gBtn = document.createElement('button');
      gBtn.id = 'vl-hud-garage-btn';
      gBtn.className = 'interactive';
      gBtn.textContent = 'ГАРАЖ';
      gBtn.style.cssText = 'padding:6px 11px;border-radius:10px;border:1px solid rgba(56,189,248,0.45);background:rgba(15,23,42,0.88);backdrop-filter:blur(8px);color:#38bdf8;font-size:11px;font-weight:900;cursor:pointer;letter-spacing:0.5px;';
      gBtn.onclick = openGarageSafe;
      topRightBar.prepend(gBtn);
    }
  });
})();
