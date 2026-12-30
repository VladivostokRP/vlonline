(function () {
  'use strict';

  VL.registerModule('photorealistic_fleet_and_spawn_fix', function (VL) {
    // 1. Зачистка старых слоёв транспорта и настройка 2 погон слева выше карты
    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => ![44, 45, 46, 46.5, 46.8, 49.5, 55, 56].includes(l.priority));
    }

    const epFixStyle = document.createElement('style');
    epFixStyle.textContent = `
      #vl-live-epaulettes-box { display: none !important; }
      #vl-epaulettes-hud {
        position: fixed !important; left: 16px !important; bottom: 168px !important; z-index: 42 !important;
        display: none; align-items: center; gap: 8px;
        padding: 6px 10px; border-radius: 12px;
        background: rgba(10, 14, 24, 0.86);
        border: 1px solid rgba(250, 204, 21, 0.48);
        backdrop-filter: blur(8px);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.72);
        pointer-events: none; user-select: none;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      #vl-epaulettes-hud.visible { display: flex !important; }
      body.mobile-mode #vl-epaulettes-hud { left: 16px !important; top: 162px !important; bottom: auto !important; }
    `;
    document.head.appendChild(epFixStyle);

    let epHud = document.getElementById('vl-epaulettes-hud');
    if (!epHud) {
      epHud = document.createElement('div');
      epHud.id = 'vl-epaulettes-hud';
      document.body.appendChild(epHud);
    }
    function syncLeftEpaulettesHud() {
      const p = VL.player;
      const fr = p && p.fraction;
      const fid = fr && fr.id;
      const isPowerOrg = fid && ['gov', 'mvd', 'fsb', 'fsin', 'army'].includes(fid);

      if (!isPowerOrg) {
        epHud.classList.remove('visible');
        epHud.dataset.sig = '';
        return;
      }

      if (!p.wornEpaulette && !p._epManuallyRemoved && typeof VL.getFractionEpaulettesList === 'function') {
        const list = VL.getFractionEpaulettesList(fid);
        if (list && list.length) {
          const idx = Math.min(list.length - 1, Math.max(0, Math.round(((fr.rank || 1) / 10) * (list.length - 1))));
          p.wornEpaulette = list[idx];
        }
      }

      if (!p.wornEpaulette) {
        epHud.classList.remove('visible');
        epHud.dataset.sig = 'none';
        return;
      }

      const isParade = !!p.paradeEpaulettes;
      const sig = `${fid}_${p.wornEpaulette.id}_${isParade ? 1 : 0}`;
      epHud.classList.add('visible');

      if (epHud.dataset.sig !== sig) {
        epHud.dataset.sig = sig;
        const svgBoard = typeof VL.renderEpauletteSvg === 'function' ? VL.renderEpauletteSvg(fid, p.wornEpaulette, isParade) : '';
        const orgNames = { gov: 'МИНЮСТ / ПРАВИТЕЛЬСТВО', mvd: 'МВД РОССИИ', fsb: 'ФСБ РОССИИ', fsin: 'ФСИН РОССИИ', army: 'ВС РФ • ВВО' };
        epHud.innerHTML = `<div style="display:flex;gap:4px;">${svgBoard}${svgBoard}</div><div style="max-width:155px;line-height:1.25;"><div style="font-size:8.5px;font-weight:900;color:#facc15;letter-spacing:0.6px;">${orgNames[fid] || ''}</div><div style="font-size:10.5px;font-weight:800;color:#ffffff;margin-top:2px;">${p.wornEpaulette.title}</div></div>`;
      }
    }

    document.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'vl-ep-remove-btn' && VL.player) VL.player._epManuallyRemoved = true;
      else if (e.target && e.target.closest && e.target.closest('[data-pick-ep]') && VL.player) VL.player._epManuallyRemoved = false;
    }, true);
    // 2. Единая система точного спавна курсором без подмены на КамАЗ
    if (VL.vehiclePlacement) { VL.vehiclePlacement.active = false; VL.vehiclePlacement.vehConfig = null; }
    if (VL.cleanCarPlacement) { VL.cleanCarPlacement.active = false; VL.cleanCarPlacement.cfg = null; }
    if (VL.masterPlacement) { VL.masterPlacement.active = false; VL.masterPlacement.cfg = null; }
    VL._lockedSpawnVisuals = null;

    VL.photorealisticPlacement = { active: false, cfg: null, mx: 0, my: 0 };

    function screenToExactRoad(clientX, clientY) {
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
      return { x: Math.max(d.minX, Math.min(d.maxX, wx)), y: Math.max(d.minY, Math.min(d.maxY, wy)) };
    }

    function resolveExactVehicleSpec(rawCfg) {
      const cat = (VL.vehicleCatalog && rawCfg.id && VL.vehicleCatalog[rawCfg.id]) ? VL.vehicleCatalog[rawCfg.id] : {};
      const merged = Object.assign({}, cat, rawCfg);
      const fracId = merged.fractionId || (VL.player && VL.player.fraction && VL.player.fraction.id) || '';
      const isService = !!(merged.sgu || merged.isService || ['gov', 'mvd', 'fsb', 'ems', 'fsin', 'army'].includes(fracId));
      return Object.assign({}, merged, {
        body: merged.body || merged.bodyStyle || 'sedan',
        bodyStyle: merged.body || merged.bodyStyle || 'sedan',
        topKmh: merged.topKmh || 195,
        maxSpeed: Math.round((merged.topKmh || 195) / 0.36),
        accel: merged.accel || 520,
        isService,
        hasLightbar: (merged.beacon && merged.beacon !== 'none') || !!merged.hasLightbar,
        hasGrilleStrobes: !!merged.strobes || !!merged.hasGrilleStrobes,
        tuning: Object.assign({ nitro: false, subwoofer: false, neon: false, airRide: false, sgu: isService }, merged.tuning || {})
      });
    }
    VL.startVehicleCursorPlacement = function (vehConfig) {
      if (!vehConfig) return;
      if (VL.vehiclePlacement) VL.vehiclePlacement.active = false;
      if (VL.cleanCarPlacement) VL.cleanCarPlacement.active = false;
      if (VL.masterPlacement) VL.masterPlacement.active = false;

      const cleanSpec = resolveExactVehicleSpec(vehConfig);

      if (!cleanSpec.isCommandCar && cleanSpec.limit) {
        const activeCount = (VL.fractionVehicles || []).filter(v => v.id === cleanSpec.id).length;
        if (activeCount >= cleanSpec.limit) {
          if (typeof VL.addChatMessage === 'function') {
            VL.addChatMessage(`[Автопарк] Достигнут лимит модели «${cleanSpec.name}» (${activeCount}/${cleanSpec.limit} шт.).`, '#f59e0b');
          }
          return;
        }
      }

      VL.photorealisticPlacement = {
        active: true,
        cfg: cleanSpec,
        mx: (VL.viewport ? VL.viewport.width : window.innerWidth) * 0.5,
        my: (VL.viewport ? VL.viewport.height : window.innerHeight) * 0.65
      };

      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`[Авто] Выберите точку на асфальте и нажмите ЛКМ, чтобы поставить «${cleanSpec.name}» (ПКМ — отмена).`, '#38bdf8');
      }
    };

    window.addEventListener('pointermove', (e) => {
      if (VL.photorealisticPlacement.active) {
        VL.photorealisticPlacement.mx = e.clientX;
        VL.photorealisticPlacement.my = e.clientY;
      }
    }, true);
    window.addEventListener('pointerdown', (e) => {
      if (!VL.photorealisticPlacement.active) return;
      if (e.button === 2) {
        e.preventDefault();
        e.stopImmediatePropagation();
        VL.photorealisticPlacement.active = false;
        VL.photorealisticPlacement.cfg = null;
        return;
      }
      if (e.button !== 0) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      const pos = screenToExactRoad(e.clientX, e.clientY);
      const spec = VL.photorealisticPlacement.cfg;
      VL.photorealisticPlacement.active = false;
      VL.photorealisticPlacement.cfg = null;

      let worldVeh = (VL.fractionVehicles || []).find(v => v.uid && v.uid === spec.uid);
      if (!worldVeh) {
        worldVeh = Object.assign({
          uid: spec.uid || `veh_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
          dir: 1, vx: 0, vy: 0, wheelAngle: 0,
          fuel: 65, maxFuel: 70, health: 100, odometer: 0,
          isBurning: false, isDestroyed: false,
          engineOn: false, lightsMode: 0, hazardOn: false, locked: false,
          cabinTemp: 21, windowsOpen: false,
          sirenOn: false, lightbarOn: false, grilleStrobesOn: false,
          neonOn: false, subOn: false, airRideLevel: 0,
          glovebox: new Array(12).fill(null)
        }, spec);
        VL.fractionVehicles.push(worldVeh);
      } else {
        Object.assign(worldVeh, spec);
      }

      worldVeh.x = pos.x;
      worldVeh.y = pos.y;
      worldVeh.spawnX = pos.x;
      worldVeh.spawnY = pos.y;
      worldVeh.vx = 0;
      worldVeh.vy = 0;
      worldVeh._visualsSynced = true;

      if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`[Авто] «${worldVeh.name}» [${worldVeh.plate || '25 RUS'}] установлен в указанную точку!`, '#4ade80');
      }
    }, true);
    // 3. Физика повреждений от танка и твёрдые коллизии машин
    const damageParticles = [];

    function getVehicleHalfDimensions(v) {
      const body = (v && (v.body || v.bodyStyle)) || 'sedan';
      if (body === 'moto') return { hw: 34, hh: 12 };
      if (body === 'tank') return { hw: 82, hh: 22 };
      if (body === 'truck' || body === 'truck_2axle' || body === 'truck_army' || body === 'bus') return { hw: 90, hh: 21 };
      if (body === 'minibus' || body === 'buhanka' || body === 'limo') return { hw: 82, hh: 19 };
      return { hw: 74, hh: 18 };
    }

    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.code !== 'KeyB' || VL.isInputBlocked()) return;
      const veh = VL.player && VL.player.inVehicle;
      if (veh && (veh.isDestroyed || veh.isBurning || (veh.health !== undefined && veh.health <= 20))) {
        e.stopImmediatePropagation();
        veh.engineOn = false;
        if (typeof VL.addChatMessage === 'function') {
          VL.addChatMessage('[Авто] Двигатель критически повреждён и не заводится! Вызовите механика или используйте /fixcar.', '#ef4444');
        }
      }
    }, true);

    window.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || VL.isInputBlocked()) return;
      const veh = VL.player && VL.player.inVehicle;
      if (!veh || (veh.body !== 'tank' && veh.id !== 'army_t34')) return;

      const dir = veh.dir || 1;
      const npcs = VL.npcs || [];
      setTimeout(() => {
        for (let i = 0; i < npcs.length; i++) {
          const npc = npcs[i];
          if (!npc || npc.isDead) continue;
          const dx = (npc.x - veh.x) * dir;
          const dy = Math.abs(npc.y - veh.y);
          if (dx > 80 && dx < 950 && dy < 55) {
            npc.hp = 0;
            npc.displayHp = 0;
            npc.isDead = true;
            npc.rpAnim = 'lie_ground';
            npc.rpAnimTime = 0;
            if (typeof VL.addChatMessage === 'function') {
              VL.addChatMessage(`[Т-34-85] Осколочно-фугасным снарядом поражён: ${npc.name}!`, '#ef4444');
            }
          }
        }
      }, 180);
    });
    VL.on('update', (dt) => {
      syncLeftEpaulettesHud();
      const list = VL.fractionVehicles || [];
      const npcs = VL.npcs || [];
      const p = VL.player;

      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v) continue;
        const dim = getVehicleHalfDimensions(v);

        if (p && !p.inVehicle) {
          const dx = p.x - v.x;
          const dy = p.y - v.y;
          const ox = (dim.hw + 14) - Math.abs(dx);
          const oy = (dim.hh + 10) - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            if (ox < oy) p.x += (dx >= 0 ? 1 : -1) * ox;
            else p.y += (dy >= 0 ? 1 : -1) * oy;
          }
        }

        for (let j = 0; j < npcs.length; j++) {
          const npc = npcs[j];
          if (!npc || npc.isDead || npc.inVehicle) continue;
          const dx = npc.x - v.x;
          const dy = npc.y - v.y;
          const ox = (dim.hw + 13) - Math.abs(dx);
          const oy = (dim.hh + 9) - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            const vehSpeed = Math.hypot(v.vx || 0, v.vy || 0);
            if (vehSpeed > 180) {
              npc.hp = Math.max(0, (npc.hp ?? 100) - vehSpeed * 0.25);
              npc.x += (v.vx / vehSpeed) * 28;
              if (npc.hp <= 0) { npc.isDead = true; npc.rpAnim = 'lie_ground'; npc.rpAnimTime = 0; }
            } else {
              if (ox < oy) npc.x += (dx >= 0 ? 1 : -1) * ox;
              else npc.y += (dy >= 0 ? 1 : -1) * oy;
            }
          }
        }

        const prevHp = v._lastTrackedHp !== undefined ? v._lastTrackedHp : (v.health ?? 100);
        const curHp = v.health ?? 100;
        if (curHp < prevHp - 8 && !v._tankHitCooldown) {
          v._tankHitCooldown = 0.25;
          v.health = Math.max(0, curHp - 38);
          if (v.health <= 35 && !v.isBurning) {
            v.isBurning = true;
            v.isDestroyed = true;
            v.engineOn = false;
            v.lightsMode = 0;
            if (typeof VL.addChatMessage === 'function') {
              VL.addChatMessage(`[Повреждение] «${v.name}» загорелся после попадания снаряда! Двигатель уничтожен.`, '#ef4444');
            }
          }
        }
        if (v._tankHitCooldown > 0) v._tankHitCooldown = Math.max(0, v._tankHitCooldown - dt);
        if (curHp >= 95 && (v.isBurning || v.isDestroyed)) { v.isBurning = false; v.isDestroyed = false; }
        v._lastTrackedHp = v.health ?? 100;
        if (v.isBurning || v.isDestroyed || (v.health !== undefined && v.health <= 20)) {
          v.engineOn = false;
          const dir = v.dir || 1;
          const hoodX = v.x + dir * (dim.hw * 0.55);
          const hoodY = v.y - 16;

          if (v.isBurning && Math.random() < 0.85) {
            damageParticles.push({ kind: 'fire', x: hoodX + (Math.random() - 0.5) * 26, y: hoodY + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 18, vy: -32 - Math.random() * 28, size: 7 + Math.random() * 6, life: 0.32, maxLife: 0.32 });
          }
          if (Math.random() < 0.7) {
            damageParticles.push({ kind: 'black_smoke', x: hoodX + (Math.random() - 0.5) * 22, y: hoodY - 6, vx: 12 + (Math.random() - 0.5) * 16, vy: -42 - Math.random() * 24, size: 9 + Math.random() * 7, life: 1.15, maxLife: 1.15 });
          }
        }
      }

      for (let j = 0; j < npcs.length; j++) {
        const npc = npcs[j];
        if (!npc || npc.isDead) continue;
        const nearBurning = list.some(v => v && v.isBurning && Math.hypot(v.x - npc.x, v.y - npc.y) < 135);
        if (nearBurning) {
          npc.hp = Math.max(0, (npc.hp ?? 100) - 45 * dt);
          if (npc.hp <= 0) {
            npc.isDead = true;
            npc.rpAnim = 'lie_ground';
            npc.rpAnimTime = 0;
            if (typeof VL.addChatMessage === 'function') {
              VL.addChatMessage(`[Происшествие] ${npc.name} получил(а) критические ранения и упал(а) на землю.`, '#f87171');
            }
          }
        }
      }

      for (let i = damageParticles.length - 1; i >= 0; i--) {
        const pt = damageParticles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.kind === 'black_smoke') pt.size += dt * 16;
        pt.life -= dt;
        if (pt.life <= 0) damageParticles.splice(i, 1);
      }
    });
    // 4. Фотореалистичный 2.5D-рендер: живой салон, решётка радиатора + номер, двери/ручки, камуфляж, оптика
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

    function drawCabinOccupants(c, v, driverX, passX, seatY, isVan) {
      if (v.tint) return;
      const occupants = [];
      if (VL.player && VL.player.inVehicle === v) occupants.push({ entity: VL.player, x: driverX, isDriver: true });
      const npcs = VL.npcs || [];
      let passOffset = 0;
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (!n) continue;
        const isInThisCar = n.inVehicle === v || (n.inVehicle === true && Math.hypot(n.x - v.x, n.y - v.y) < 95);
        if (isInThisCar) {
          occupants.push({ entity: n, x: passX - passOffset, isDriver: false });
          passOffset += isVan ? 18 : 14;
          if (occupants.length >= (isVan ? 4 : 2)) break;
        }
      }

      c.fillStyle = '#1e293b';
      c.beginPath(); c.roundRect(driverX - 5, seatY - 12, 3.5, 7, 1.5); c.roundRect(passX - 5, seatY - 12, 3.5, 7, 1.5); c.fill();
      c.strokeStyle = '#090d16'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(driverX + 8, seatY - 2); c.lineTo(driverX + 5, seatY - 9); c.stroke();

      for (let i = 0; i < occupants.length; i++) {
        const occ = occupants[i];
        const ent = occ.entity;
        const ox = occ.x;
        const oy = seatY;
        const topCol = (ent.activeUniform && ent.activeUniform.top) || (ent.customStyle && ent.customStyle.topColor) || (ent.outfit && ent.outfit.top ? '#1d2026' : '#f1c6a7');
        const skinCol = (ent.appearance && ent.appearance.skinTone) || '#f1c6a7';
        const hairCol = (ent.appearance && ent.appearance.hairColor) || '#2c1b12';

        c.fillStyle = topCol;
        c.beginPath(); c.roundRect(ox - 4.5, oy - 7, 9, 8, [3, 3, 0, 0]); c.fill();
        if (occ.isDriver) {
          c.strokeStyle = topCol; c.lineWidth = 2.6;
          c.beginPath(); c.moveTo(ox + 1, oy - 5); c.lineTo(ox + 7, oy - 6); c.stroke();
        }
        c.fillStyle = skinCol;
        c.beginPath(); c.arc(ox + 0.5, oy - 11.5, 4.2, 0, Math.PI * 2); c.fill();
        if (ent.activeUniform && ent.activeUniform.hat && ent.activeUniform.hat !== 'none') {
          c.fillStyle = '#0f172a';
          c.beginPath(); c.ellipse(ox + 0.8, oy - 14.8, 6.2, 2.2, 0, 0, Math.PI * 2); c.fill();
        } else {
          c.fillStyle = hairCol;
          c.beginPath(); c.arc(ox, oy - 12.2, 4.5, Math.PI * 0.75, Math.PI * 2.15); c.fill();
        }
      }
    }
    function drawFrontGrilleAndBumperPlate(c, v, halfL, bodyH, isSuv, isVan, isLimo, isDamaged) {
      const idLow = `${v.id || ''} ${v.name || ''}`.toLowerCase();
      const isLux = isLimo || idLow.includes('aurus') || idLow.includes('rolls') || idLow.includes('maybach') || idLow.includes('mercedes') || idLow.includes('bmw');

      c.save();
      c.fillStyle = isDamaged ? '#09090b' : '#0b0f17';
      c.beginPath(); c.roundRect(halfL - 5, -7, 6.5, 7.5, [1, 3, 3, 1]); c.fill();

      const grilleTop = -bodyH + (isSuv || isVan ? 8 : 9);
      const grilleH = isSuv || isVan ? 11 : 8.5;
      const grilleW = 4.2;

      c.fillStyle = '#070a10';
      c.strokeStyle = isDamaged ? '#334155' : (isLux ? '#f8fafc' : '#cbd5e1');
      c.lineWidth = isLux ? 1.35 : 1.0;
      c.beginPath(); c.roundRect(halfL - grilleW + 1, grilleTop, grilleW, grilleH, [1, 2.5, 2.5, 1]); c.fill(); c.stroke();

      c.strokeStyle = isLux ? '#e2e8f0' : '#64748b';
      c.lineWidth = 0.75;
      c.beginPath();
      for (let gy = grilleTop + 2; gy < grilleTop + grilleH - 1.5; gy += 2.3) {
        c.moveTo(halfL - grilleW + 1.5, gy); c.lineTo(halfL + 0.5, gy);
      }
      c.stroke();

      c.fillStyle = isLux ? '#facc15' : '#e2e8f0';
      c.beginPath(); c.arc(halfL - 1.5, grilleTop - 2.2, 1.4, 0, Math.PI * 2); c.fill();

      const isPolice = !!v.policePlate;
      c.fillStyle = isPolice ? '#1d4ed8' : '#ffffff';
      c.strokeStyle = '#090d16'; c.lineWidth = 0.7;
      c.beginPath(); c.roundRect(halfL - 1.2, -6.5, 3.2, 5.2, 0.8); c.fill(); c.stroke();
      c.fillStyle = isPolice ? '#ffffff' : '#0f172a';
      c.fillRect(halfL - 0.3, -5.5, 1.4, 2.4);
      c.fillStyle = '#dc2626';
      c.fillRect(halfL - 0.3, -2.5, 1.4, 0.9);
      c.restore();
    }

    function drawDoorsHandlesAndCamo(c, v, halfL, bodyH, roofH, isSuv, isVan, isTruck, isDamaged) {
      const idLow = `${v.id || ''} ${v.name || ''}`.toLowerCase();
      const isMilitary = v.fractionId === 'army' || idLow.includes('арм') || idLow.includes('вво') || idLow.includes('тигр') || idLow.includes('военн');

      if (isMilitary && !isDamaged) {
        c.save();
        c.fillStyle = 'rgba(28, 37, 22, 0.58)';
        c.beginPath();
        c.ellipse(-halfL * 0.45, -bodyH * 0.48, 22, 7.5, -0.2, 0, Math.PI * 2);
        c.ellipse(halfL * 0.15, -bodyH * 0.55, 19, 6.5, 0.25, 0, Math.PI * 2);
        c.ellipse(halfL * 0.58, -bodyH * 0.42, 16, 6, -0.15, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = 'rgba(104, 96, 68, 0.48)';
        c.beginPath();
        c.ellipse(-halfL * 0.18, -bodyH * 0.38, 17, 5.5, 0.18, 0, Math.PI * 2);
        c.ellipse(halfL * 0.38, -bodyH * 0.52, 15, 5.2, -0.22, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      c.save();
      c.strokeStyle = 'rgba(0, 0, 0, 0.62)'; c.lineWidth = 1.15;
      c.beginPath();
      if (isTruck) {
        c.moveTo(halfL - 52, -bodyH + 2); c.lineTo(halfL - 52, -7); c.lineTo(halfL - 16, -7); c.lineTo(halfL - 12, -bodyH + 4);
      } else {
        c.moveTo(-2, -bodyH + 1); c.lineTo(-2, -1);
        c.moveTo(33, -bodyH + 1); c.quadraticCurveTo(35, -bodyH * 0.5, 31, -1);
        c.moveTo(-36, -bodyH + 1); c.quadraticCurveTo(-38, -bodyH * 0.5, -32, -1);
      }
      c.stroke();

      c.strokeStyle = isDamaged ? 'rgba(255,255,255,0.08)' : 'rgba(255, 255, 255, 0.32)';
      c.lineWidth = 0.95;
      c.beginPath(); c.moveTo(-halfL + 12, -bodyH + 4.5); c.lineTo(halfL - 14, -bodyH + 4.5); c.stroke();

      const handlePositions = isTruck ? [halfL - 44] : [-20, 14];
      const handleY = isTruck ? -bodyH + 16 : -bodyH + 6.5;
      const handleCol = isMilitary ? '#1e2618' : (isDamaged ? '#3f3f46' : '#f8fafc');
      handlePositions.forEach(hx => {
        c.fillStyle = 'rgba(0, 0, 0, 0.65)';
        c.beginPath(); c.roundRect(hx - 1, handleY - 0.5, 9.5, 3.8, 1.5); c.fill();
        c.fillStyle = handleCol;
        c.beginPath(); c.roundRect(hx, handleY, 8, 2.4, 1.1); c.fill();
      });

      const mirrorX = isTruck ? halfL - 16 : halfL - 37;
      const mirrorY = -bodyH - 4.8;
      c.fillStyle = '#090d16'; c.fillRect(mirrorX + 1.5, mirrorY + 3.5, 2.5, 3.5);
      c.fillStyle = isDamaged ? '#18181b' : (v.color || '#1e293b');
      c.strokeStyle = '#090d16'; c.lineWidth = 0.9;
      c.beginPath(); c.roundRect(mirrorX, mirrorY, 7, 4.8, 2); c.fill(); c.stroke();
      c.fillStyle = (v.hazardOn && Math.sin((VL.time ? VL.time.elapsed : 0) * 9) > 0) ? '#f59e0b' : '#cbd5e1';
      c.fillRect(mirrorX + 1, mirrorY + 2, 5, 1);
      c.restore();
    }
    function drawHeadlightsAndSmoothBeams(c, v, noseX, headY, isDamaged, t) {
      const lightsOn = !isDamaged && v.engineOn && v.lightsMode > 0;
      const isHighBeam = v.lightsMode === 2;

      if (lightsOn) {
        const beamLen = isHighBeam ? 250 : 150;
        const spreadTop = isHighBeam ? -34 : -18;
        const spreadBot = isHighBeam ? 44 : 26;

        c.save();
        const softAura = c.createRadialGradient(noseX + 25, headY + 6, 4, noseX + beamLen * 0.45, headY + 10, beamLen * 0.65);
        softAura.addColorStop(0, isHighBeam ? 'rgba(224, 242, 254, 0.42)' : 'rgba(254, 249, 195, 0.32)');
        softAura.addColorStop(0.55, 'rgba(186, 230, 253, 0.12)');
        softAura.addColorStop(1, 'rgba(186, 230, 253, 0)');
        c.fillStyle = softAura;
        c.beginPath(); c.ellipse(noseX + beamLen * 0.42, headY + 8, beamLen * 0.55, spreadBot * 1.15, 0.04, 0, Math.PI * 2); c.fill();

        const mainBeam = c.createLinearGradient(noseX, headY, noseX + beamLen, headY + 8);
        mainBeam.addColorStop(0, isHighBeam ? 'rgba(255, 255, 255, 0.58)' : 'rgba(254, 249, 195, 0.44)');
        mainBeam.addColorStop(0.35, isHighBeam ? 'rgba(224, 242, 254, 0.24)' : 'rgba(254, 240, 138, 0.16)');
        mainBeam.addColorStop(0.75, 'rgba(186, 230, 253, 0.05)');
        mainBeam.addColorStop(1, 'rgba(186, 230, 253, 0)');
        c.fillStyle = mainBeam;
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
      c.beginPath(); c.roundRect(noseX - 8.5, headY - 1, 8.5, 5.6, [2, 3, 2, 1]); c.fill(); c.stroke();

      if (!isDamaged) {
        c.fillStyle = lightsOn ? '#ffffff' : '#cbd5e1';
        c.beginPath(); c.arc(noseX - 5.6, headY + 2, 1.6, 0, Math.PI * 2); c.arc(noseX - 2.3, headY + 2, 1.7, 0, Math.PI * 2); c.fill();
        c.strokeStyle = lightsOn ? '#38bdf8' : '#94a3b8'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(noseX - 8, headY - 0.2); c.lineTo(noseX - 1, headY + 0.5); c.stroke();

        if (lightsOn) {
          const lensGlow = c.createRadialGradient(noseX - 2, headY + 2, 0.5, noseX - 2, headY + 2, 14);
          lensGlow.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
          lensGlow.addColorStop(0.4, 'rgba(186, 230, 253, 0.45)');
          lensGlow.addColorStop(1, 'rgba(186, 230, 253, 0)');
          c.fillStyle = lensGlow;
          c.beginPath(); c.arc(noseX - 2, headY + 2, 14, 0, Math.PI * 2); c.fill();
        }
      }
      c.restore();
    }

    function drawSmoothBeaconsAndStrobes(c, v, roofY, halfL, bodyH, isDamaged, t) {
      if (isDamaged) return;
      const pulse = Math.sin(t * 16) > 0;
      const fastFlash = Math.sin(t * 28) > 0;
      const isRedBlue = v.beacon === 'rb_bar';

      if (v.lightbarOn || v.grilleStrobesOn) {
        const isRedNow = isRedBlue && !pulse;
        const glowX = pulse ? -24 : 26;
        const rGrad = c.createRadialGradient(glowX, 8, 4, glowX, 8, 125);
        rGrad.addColorStop(0, isRedNow ? 'rgba(239, 68, 68, 0.42)' : 'rgba(56, 189, 248, 0.42)');
        rGrad.addColorStop(0.5, isRedNow ? 'rgba(220, 38, 38, 0.14)' : 'rgba(2, 132, 199, 0.14)');
        rGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = rGrad;
        c.beginPath(); c.ellipse(glowX, 8, 125, 42, 0, 0, Math.PI * 2); c.fill();
      }

      if (v.grilleStrobesOn && v.strobes) {
        const sx = halfL - 2.5, sy = -bodyH + 12.5;
        c.fillStyle = fastFlash ? '#e0f2fe' : '#1d4ed8';
        c.fillRect(sx - 1.5, sy - 2, 3, 4);
        if (fastFlash) {
          const stAura = c.createRadialGradient(sx, sy, 1, sx, sy, 18);
          stAura.addColorStop(0, 'rgba(186, 230, 253, 0.85)'); stAura.addColorStop(1, 'rgba(56, 189, 248, 0)');
          c.fillStyle = stAura; c.beginPath(); c.arc(sx, sy, 18, 0, Math.PI * 2); c.fill();
        }
      }

      if (v.beacon === 'single_blue') {
        const active = v.lightbarOn && pulse;
        c.fillStyle = active ? '#bae6fd' : '#1d4ed8';
        c.beginPath(); c.roundRect(4, roofY - 6.8, 7.2, 6.8, 2.5); c.fill();
        if (active) {
          const aura = c.createRadialGradient(7.5, roofY - 4, 1, 7.5, roofY - 4, 26);
          aura.addColorStop(0, 'rgba(186, 230, 253, 0.9)'); aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
          c.fillStyle = aura; c.beginPath(); c.arc(7.5, roofY - 4, 26, 0, Math.PI * 2); c.fill();
        }
      } else if (v.beacon === 'rb_bar' || v.beacon === 'blue_bar') {
        c.fillStyle = '#0f172a'; c.fillRect(-11, roofY - 2.4, 22, 2.4);
        const leftActive = v.lightbarOn && pulse, rightActive = v.lightbarOn && !pulse;
        c.fillStyle = leftActive ? '#e0f2fe' : '#0284c7';
        c.beginPath(); c.roundRect(-10, roofY - 6.8, 9.8, 4.4, [2, 0, 0, 0]); c.fill();
        c.fillStyle = rightActive ? (isRedBlue ? '#fecaca' : '#e0f2fe') : (isRedBlue ? '#991b1b' : '#1d4ed8');
        c.beginPath(); c.roundRect(0.2, roofY - 6.8, 9.8, 4.4, [0, 2, 0, 0]); c.fill();
        if (leftActive || rightActive) {
          const bx = leftActive ? -5 : 5, isRed = rightActive && isRedBlue;
          const aura = c.createRadialGradient(bx, roofY - 5, 1, bx, roofY - 5, 28);
          aura.addColorStop(0, isRed ? 'rgba(254, 202, 202, 0.95)' : 'rgba(224, 242, 254, 0.95)');
          aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
          c.fillStyle = aura; c.beginPath(); c.arc(bx, roofY - 5, 28, 0, Math.PI * 2); c.fill();
        }
      }

      if (v.rearBeacon) {
        const active = v.lightbarOn && !pulse;
        c.fillStyle = active ? '#e0f2fe' : '#1d4ed8';
        c.beginPath(); c.roundRect(-halfL + 10, roofY - 5.8, 6.2, 5.8, 2); c.fill();
      }
    }
    function drawPhotorealisticWheel(c, wx, wy, r, isHeavy, rot, isDamaged) {
      c.save();
      c.translate(wx, wy);
      c.fillStyle = '#030508';
      c.beginPath(); c.arc(0, -1, r + 3.2, Math.PI * 0.95, Math.PI * 2.05); c.fill();

      const tireGrad = c.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.55, 0, 0, r);
      tireGrad.addColorStop(0, isDamaged ? '#18181b' : '#2a2f38');
      tireGrad.addColorStop(0.75, '#11141a');
      tireGrad.addColorStop(1, '#05070a');
      c.fillStyle = tireGrad;
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();

      const rimR = r * (isHeavy ? 0.54 : 0.66);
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
      c.lineWidth = isHeavy ? 2.1 : 1.5;
      for (let k = 0; k < spokes; k++) {
        const baseA = (rot || 0) + (k * Math.PI * 2) / spokes;
        c.beginPath();
        c.moveTo(Math.cos(baseA) * (rimR * 0.25), Math.sin(baseA) * (rimR * 0.25));
        c.lineTo(Math.cos(baseA - 0.14) * (rimR * 0.95), Math.sin(baseA - 0.14) * (rimR * 0.95));
        c.moveTo(Math.cos(baseA) * (rimR * 0.25), Math.sin(baseA) * (rimR * 0.25));
        c.lineTo(Math.cos(baseA + 0.14) * (rimR * 0.95), Math.sin(baseA + 0.14) * (rimR * 0.95));
        c.stroke();
      }
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(0, 0, rimR * 0.28, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    function drawPhotorealisticPlate(c, scr, s, v, topY, isGhost) {
      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);
      if (isGhost) {
        c.fillStyle = '#38bdf8'; c.font = '900 10.5px sans-serif'; c.textAlign = 'center';
        c.fillText(`ЛКМ: Поставить ${v.name}`, 0, topY);
        c.restore();
        return;
      }
      const isPolice = !!v.policePlate;
      c.fillStyle = isPolice ? '#1d4ed8' : '#f8fafc';
      c.strokeStyle = isPolice ? '#ffffff' : '#0f172a'; c.lineWidth = 1.1;
      c.beginPath(); c.roundRect(-35, topY - 11.5, 70, 13.5, 2.5); c.fill(); c.stroke();
      c.fillStyle = isPolice ? '#ffffff' : '#0f172a';
      c.font = '900 8.5px monospace'; c.textAlign = 'center';
      c.fillText(v.plate || 'В100ОР 25', 0, topY - 2.2);
      c.restore();
    }
    function drawPhotorealisticVehicle(c, v, isGhost = false) {
      const body = v.body || v.bodyStyle || 'sedan';
      const t = VL.time ? VL.time.elapsed : 0;
      const scr = VL.worldToScreen(v.x, v.y, 0);
      const s = scr.scale * 1.25;
      const dir = v.dir || 1;
      const airOffset = (v.airRideLevel || 0) * -4.5;
      const daylight = (VL.env && VL.env.daylight !== undefined) ? VL.env.daylight : 0.85;
      const isDamaged = !!(v.isBurning || v.isDestroyed || (v.health !== undefined && v.health <= 35));

      const isTruck = body === 'truck' || body === 'truck_2axle' || body === 'truck_army';
      const isVan = body === 'minibus' || body === 'buhanka';
      const isBus = body === 'bus';
      const isTank = body === 'tank';
      const isMoto = body === 'moto';
      const isCyber = body === 'cybertruck';
      const isLimo = body === 'limo' || body === 'luxury_sedan' || body === 'maybach';
      const isSuv = body === 'suv' || body === 'suv_lux' || body === 'g_wagon' || body === 'crossover' || body === 'armored';

      const len = isTruck ? 196 : (isBus ? 188 : (isLimo ? 190 : (isVan ? 172 : (isSuv ? 164 : (isMoto ? 78 : 158)))));
      const halfL = len * 0.5;
      const bodyH = isTruck ? 32 : (isBus ? 50 : (isVan ? 36 : (isSuv ? 30 : (isMoto ? 20 : 24))));
      const roofH = isTruck ? 27 : (isBus ? 0 : (isVan ? 15 : (isSuv ? 22 : (isMoto ? 0 : 16.5))));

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

      if (isTank) {
        c.fillStyle = '#121518';
        c.beginPath(); c.roundRect(-86, -12, 172, 24, 11); c.fill();
        for (let kx = -64; kx <= 64; kx += 32) {
          c.fillStyle = '#3f4d34';
          c.beginPath(); c.arc(kx, 1, 10.5, 0, Math.PI * 2); c.fill();
        }
        c.fillStyle = '#3f4d34';
        c.beginPath(); c.moveTo(-84, -11); c.lineTo(-70, -30); c.lineTo(58, -30); c.lineTo(88, -11); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(-32, -30); c.lineTo(-22, -50); c.lineTo(28, -50); c.lineTo(40, -30); c.closePath(); c.fill();
        c.fillRect(36, -42, 74, 5.5);
        c.fillStyle = '#dc2626';
        c.beginPath(); c.arc(6, -39, 5, 0, Math.PI * 2); c.fill();
        c.restore();
        c.restore();
        drawPhotorealisticPlate(c, scr, s, v, -60 + airOffset, isGhost);
        return;
      }

      if (isMoto) {
        drawPhotorealisticWheel(c, -34, 5, 14, false, v.wheelAngle, isDamaged);
        drawPhotorealisticWheel(c, 34, 5, 14, false, v.wheelAngle, isDamaged);
        c.fillStyle = isDamaged ? '#475569' : '#ffffff';
        c.beginPath(); c.moveTo(-38, -12); c.lineTo(-14, -23); c.lineTo(14, -27); c.lineTo(36, -12); c.lineTo(22, -2); c.lineTo(-32, -4); c.closePath(); c.fill();
        c.fillStyle = '#1d4ed8';
        c.fillRect(-34, -13, 58, 4.5);
        drawHeadlightsAndSmoothBeams(c, v, 35, -14, isDamaged, t);
        c.restore();
        c.restore();
        drawPhotorealisticPlate(c, scr, s, v, -52 + airOffset, isGhost);
        return;
      }

      const baseCol = isDamaged ? shadeColor(v.color || '#1e293b', 0.42) : (v.color || '#1e293b');
      const cGrad = c.createLinearGradient(0, -bodyH - roofH, 0, 4);
      cGrad.addColorStop(0, shadeColor(baseCol, 1.85));
      cGrad.addColorStop(0.22, shadeColor(baseCol, 1.25));
      cGrad.addColorStop(0.48, baseCol);
      cGrad.addColorStop(0.84, shadeColor(baseCol, 0.92));
      cGrad.addColorStop(1, '#04060a');
      c.fillStyle = cGrad;
      c.strokeStyle = isGhost ? '#38bdf8' : '#060911';
      c.lineWidth = 1.6;

      if (isCyber) {
        c.beginPath(); c.moveTo(-halfL, 2); c.lineTo(-halfL + 2, -26); c.lineTo(-6, -49); c.lineTo(halfL - 2, -22); c.lineTo(halfL, 2); c.closePath(); c.fill(); c.stroke();
      } else if (isBus) {
        c.beginPath(); c.roundRect(-halfL, -bodyH, len, bodyH + 2, [8, 12, 3, 3]); c.fill(); c.stroke();
        c.fillStyle = v.tint ? '#04060b' : 'rgba(15, 23, 42, 0.65)';
        for (let wx = -halfL + 10; wx <= halfL - 32; wx += 26) {
          c.beginPath(); c.roundRect(wx, -bodyH + 7, 21, 18, 3); c.fill();
        }
        drawCabinOccupants(c, v, halfL - 22, halfL - 48, -bodyH + 23, true);
      } else if (isVan) {
        c.beginPath(); c.moveTo(-halfL, 2); c.lineTo(-halfL + 3, -bodyH - roofH + 4); c.quadraticCurveTo(-halfL + 4, -bodyH - roofH, -halfL + 12, -bodyH - roofH); c.lineTo(halfL - 36, -bodyH - roofH); c.lineTo(halfL - 18, -bodyH + 2); c.lineTo(halfL - 2, -bodyH + 6); c.lineTo(halfL, 2); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = v.tint ? '#020408' : 'rgba(15, 23, 42, 0.62)';
        c.beginPath(); c.moveTo(halfL - 34, -bodyH - roofH + 5); c.lineTo(halfL - 20, -bodyH + 1); c.lineTo(halfL - 34, -bodyH + 1); c.closePath(); c.fill();
        c.fillRect(-halfL + 12, -bodyH - roofH + 5, len - 54, 15.5);
        drawCabinOccupants(c, v, halfL - 38, halfL - 56, -bodyH - 1, true);
        c.fillStyle = baseCol;
        c.fillRect(-22, -bodyH - roofH + 5, 4.5, 15.5);
        c.fillRect(14, -bodyH - roofH + 5, 4.5, 15.5);
      } else if (isTruck) {
        c.fillStyle = '#14171c';
        c.fillRect(-halfL + 6, -7, len - 14, 7);
        c.fillStyle = cGrad;
        c.beginPath(); c.moveTo(halfL - 56, -6); c.lineTo(halfL - 56, -bodyH - roofH); c.lineTo(halfL - 14, -bodyH - roofH); c.lineTo(halfL - 2, -bodyH + 5); c.lineTo(halfL, -6); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = v.tint ? '#04060b' : 'rgba(15, 23, 42, 0.65)';
        c.fillRect(halfL - 34, -bodyH - roofH + 6, 20, 15);
        drawCabinOccupants(c, v, halfL - 24, halfL - 32, -bodyH - roofH + 20, false);
        c.fillStyle = isDamaged ? shadeColor(v.secondaryColor || baseCol, 0.45) : (v.secondaryColor || baseCol);
        c.beginPath(); c.roundRect(-halfL + 2, -bodyH - roofH - 2, len - 62, bodyH + roofH - 6, 4); c.fill(); c.stroke();
      } else {
        const roofBack = isSuv ? -halfL + 8 : -halfL + 38;
        c.beginPath(); c.moveTo(-halfL, 2); c.lineTo(-halfL + 4, -bodyH + 1); c.lineTo(roofBack, -bodyH - roofH); c.lineTo(halfL - 46, -bodyH - roofH); c.lineTo(halfL - 25, -bodyH); c.lineTo(halfL - 2, -bodyH + (body === 'supercar' ? 6 : 2)); c.lineTo(halfL, 2); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = v.tint ? '#020408' : (daylight > 0.4 ? 'rgba(51, 65, 85, 0.55)' : 'rgba(15, 23, 42, 0.7)');
        c.beginPath(); c.moveTo(roofBack + 4, -bodyH - roofH + 3.5); c.lineTo(halfL - 48, -bodyH - roofH + 3.5); c.lineTo(halfL - 29, -bodyH - 1); c.lineTo(roofBack - 8, -bodyH - 1); c.closePath(); c.fill();
        drawCabinOccupants(c, v, 10, -14, -bodyH - 1, false);
        c.fillStyle = '#090d16';
        c.fillRect(-2, -bodyH - roofH + 3, 4.5, roofH - 3);
      }

      drawDoorsHandlesAndCamo(c, v, halfL, bodyH, roofH, isSuv, isVan, isTruck, isDamaged);
      if (!isCyber && !isBus) drawFrontGrilleAndBumperPlate(c, v, halfL, bodyH, isSuv, isVan, isLimo, isDamaged);

      if (v.stripe) {
        c.fillStyle = v.stripe;
        c.fillRect(-halfL + 6, -13.5, len - 12, 5);
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(17, -18.5, 4, 0, Math.PI * 2); c.fill();
      }
      if (v.isMedical) {
        c.fillStyle = '#dc2626';
        c.fillRect(-halfL + 16, -27, 12, 3.5);
        c.fillRect(-halfL + 20.2, -31.2, 3.5, 12);
      }
      if (v.sideText) {
        c.save();
        c.scale(dir, 1);
        c.fillStyle = (isDamaged || ['#090d16', '#1d4ed8', '#1e3a8a', '#475569', '#3f4d34', '#36452b', '#52525b'].includes(v.color)) ? '#ffffff' : '#0f172a';
        c.font = '900 7.4px "Segoe UI", sans-serif';
        c.textAlign = 'center';
        c.fillText(v.sideText, -4, -16);
        c.restore();
      }

      c.fillStyle = isDamaged ? '#450a0a' : '#dc2626';
      c.beginPath(); c.roundRect(-halfL, -bodyH + 4, 6, 6.2, 1.5); c.fill();
      drawHeadlightsAndSmoothBeams(c, v, halfL - 1, -bodyH + 5, isDamaged || isGhost, t);
      drawSmoothBeaconsAndStrobes(c, v, -bodyH - roofH, halfL, bodyH, isDamaged || isGhost, t);

      c.restore();
      const wheelR = isTruck ? 16.5 : (isSuv || isBus ? 15 : 13.5);
      const wPos = (body === 'truck' || body === 'truck_army') ? [-halfL + 23, -halfL + 60, halfL - 27] : [-halfL + 29, halfL - 29];
      wPos.forEach(wx => drawPhotorealisticWheel(c, wx, 5, wheelR, isTruck || isSuv || isBus, v.wheelAngle, isDamaged));
      c.restore();
      drawPhotorealisticPlate(c, scr, s, v, -bodyH - roofH - 14 + airOffset, isGhost);
    }

    VL.registerLayer('entities', (c) => {
      const list = VL.fractionVehicles || [];
      const sorted = [...list].sort((a, b) => a.y - b.y);
      for (let i = 0; i < sorted.length; i++) drawPhotorealisticVehicle(c, sorted[i], false);

      for (let i = 0; i < damageParticles.length; i++) {
        const pt = damageParticles[i];
        const scr = VL.worldToScreen(pt.x, pt.y, 0);
        const ratio = Math.max(0, pt.life / pt.maxLife);
        const r = pt.size * scr.scale;
        c.save();
        if (pt.kind === 'fire') {
          const fGrad = c.createRadialGradient(scr.x, scr.y, 1, scr.x, scr.y, r);
          fGrad.addColorStop(0, `rgba(255, 255, 224, ${ratio})`);
          fGrad.addColorStop(0.5, `rgba(250, 204, 21, ${ratio * 0.9})`);
          fGrad.addColorStop(1, 'rgba(185, 28, 28, 0)');
          c.fillStyle = fGrad;
          c.beginPath(); c.arc(scr.x, scr.y, r, 0, Math.PI * 2); c.fill();
        } else {
          c.fillStyle = `rgba(18, 22, 28, ${(ratio * 0.62).toFixed(2)})`;
          c.beginPath(); c.arc(scr.x, scr.y, r, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }

      if (VL.photorealisticPlacement.active && VL.photorealisticPlacement.cfg) {
        const pos = screenToExactRoad(VL.photorealisticPlacement.mx, VL.photorealisticPlacement.my);
        drawPhotorealisticVehicle(c, Object.assign({}, VL.photorealisticPlacement.cfg, { x: pos.x, y: pos.y, dir: 1 }), true);
      }
    }, 55);
  });
})();
