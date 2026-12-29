(function () {
  'use strict';

  VL.registerModule('hd_realism_and_tank_fire', function (VL) {
    // 1. СКРЫТИЕ ИГРОКА ВНУТРИ ЗАКРЫТЫХ МАШИН И ТАНКА (виден только на мотоцикле ДПС)
    const prevDrawChar = VL.drawCharacter;
    VL.drawCharacter = function (c, p) {
      if (!p) return;
      if (p.inVehicle) {
        const veh = p.inVehicle;
        const body = veh.body || veh.bodyStyle || '';
        // Показываем водителя на улице только если он едет на мотоцикле
        if (body !== 'moto') return;

        // Отрисовка мотоциклиста в седле BMW R1250RT ДПС
        const scr = VL.worldToScreen(veh.x, veh.y, 0);
        const s = scr.scale * 1.18;
        const dir = veh.dir || 1;
        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s * dir, s);
        // Корпус в форме ДПС с наклоном к рулю
        c.fillStyle = '#172554';
        c.beginPath(); c.roundRect(-14, -44, 15, 22, 5); c.fill();
        c.fillStyle = '#a3e635'; // Светоотражающий жилет ДПС
        c.fillRect(-13, -40, 13, 12);
        // Рука на руле
        c.strokeStyle = '#172554'; c.lineWidth = 5.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-4, -39); c.lineTo(14, -31); c.stroke();
        // Нога на подножке
        c.strokeStyle = '#0f172a'; c.lineWidth = 6.5;
        c.beginPath(); c.moveTo(-9, -24); c.lineTo(-2, -10); c.stroke();
        // Белый мотошлем ДПС с визором
        c.fillStyle = '#f8fafc';
        c.beginPath(); c.arc(-3, -51, 8.5, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#090d16';
        c.fillRect(1, -54, 5, 5);
        c.restore();
        return;
      }
      if (typeof prevDrawChar === 'function') {
        prevDrawChar(c, p);
      }
    };

    // 2. ЖИВОЙ КОМПАКТНЫЙ ВИДЖЕТ ПОГОН В ПРАВОМ ВЕРХНЕМ УГЛУ (под балансом, ничего не перекрывает)
    const epWidgetStyle = document.createElement('style');
    epWidgetStyle.textContent = `
      #vl-live-epaulettes-box {
        position: fixed; top: 58px; right: 16px; z-index: 38;
        display: none; align-items: center; gap: 8px;
        padding: 6px 10px; border-radius: 12px;
        background: rgba(10, 14, 24, 0.84);
        border: 1px solid rgba(250, 204, 21, 0.42);
        backdrop-filter: blur(8px);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.65);
        pointer-events: none; user-select: none;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      #vl-live-epaulettes-box.visible { display: flex; }
      body.mobile-mode #vl-live-epaulettes-box { top: 96px; right: 12px; transform: scale(0.88); transform-origin: top right; }
    `;
    document.head.appendChild(epWidgetStyle);

    const epBox = document.createElement('div');
    epBox.id = 'vl-live-epaulettes-box';
    document.body.appendChild(epBox);

    let lastEpSignature = '';

    VL.on('update', () => {
      const p = VL.player;
      const fr = p && p.fraction;
      const fid = fr && fr.id;
      const ep = p && p.wornEpaulette;
      const isParade = !!(p && p.paradeEpaulettes);
      const hasEpOrg = fid && ['gov', 'mvd', 'fsb', 'fsin', 'army'].includes(fid);

      if (!hasEpOrg || !ep) {
        if (lastEpSignature !== 'hidden') {
          lastEpSignature = 'hidden';
          epBox.classList.remove('visible');
          epBox.innerHTML = '';
        }
        return;
      }

      const sig = `${fid}_${ep.id}_${isParade ? 1 : 0}`;
      if (sig !== lastEpSignature) {
        lastEpSignature = sig;
        epBox.classList.add('visible');
        const svgHtml = typeof VL.renderEpauletteSvg === 'function'
          ? VL.renderEpauletteSvg(fid, ep, isParade)
          : '';
        const orgNames = { gov: 'ПРАВИТЕЛЬСТВО / МИНЮСТ', mvd: 'МВД РОССИИ', fsb: 'ФСБ РОССИИ', fsin: 'ФСИН РОССИИ', army: 'ВС РФ • ВВО' };
        epBox.innerHTML = `
          <div style="display:flex;gap:4px;transform:scale(0.82);transform-origin:left center;">
            ${svgHtml}${svgHtml}
          </div>
          <div style="max-width:145px;line-height:1.25;">
            <div style="font-size:8.5px;font-weight:900;color:#facc15;letter-spacing:0.6px;">${orgNames[fid] || ''}</div>
            <div style="font-size:10.5px;font-weight:800;color:#ffffff;margin-top:2px;">${ep.title}</div>
          </div>
        `;
      }
    });
    // 3. БОЕВАЯ СТРЕЛЬБА ИЗ ТАНКА Т-34-85 (ЛКМ / E / Ctrl за рулём танка)
    const tankShells = [];
    const tankExplosions = [];
    const tankCraters = [];
    let tankReloadTimer = 0;
    let cameraShake = 0;

    function fireTankCannon(tank) {
      if (!tank || tankReloadTimer > 0) return;
      tankReloadTimer = 3.5;
      cameraShake = 11;

      const dir = tank.dir || 1;
      const muzzleX = tank.x + dir * 108;
      const muzzleY = tank.y - 34;

      // Откат танка назад от мощного выстрела 85-мм пушки
      tank.vx = (tank.vx || 0) - dir * 85;

      // Вспышка и пороховой дым у дульного среза
      tankExplosions.push({
        x: muzzleX, y: muzzleY, radius: 14, maxRadius: 42,
        life: 0.35, maxLife: 0.35, isMuzzle: true
      });

      // Запуск трассирующего бронебойного снаряда
      tankShells.push({
        x: muzzleX,
        y: tank.y,
        z: 34,
        vx: dir * 1250,
        vz: -18,
        life: 1.4,
        ownerUid: tank.uid
      });

      if (VL.soundEngine && typeof VL.soundEngine.playOneShot === 'function') {
        VL.soundEngine.playOneShot('sgu2');
      }
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage('[Т-34-85] ОРУДИЕ: ВЫСТРЕЛ! Перезарядка 3.5 сек...', '#facc15');
      }
    }

    window.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || VL.isInputBlocked()) return;
      const veh = VL.player && VL.player.inVehicle;
      if (veh && (veh.body === 'tank' || veh.id === 'army_t34')) {
        fireTankCannon(veh);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.repeat || VL.isInputBlocked()) return;
      const veh = VL.player && VL.player.inVehicle;
      if (veh && (veh.body === 'tank' || veh.id === 'army_t34') && (e.code === 'KeyE' || e.code === 'ControlLeft')) {
        fireTankCannon(veh);
      }
    });

    function triggerShellExplosion(wx, wy) {
      cameraShake = Math.max(cameraShake, 14);
      tankExplosions.push({
        x: wx, y: wy - 12, radius: 12, maxRadius: 88,
        life: 0.65, maxLife: 0.65, isMuzzle: false
      });
      tankCraters.push({ x: wx, y: wy + 4, alpha: 0.72 });
      if (tankCraters.length > 35) tankCraters.shift();

      // Ударная волна по машинам в радиусе взрыва
      const list = VL.fractionVehicles || [];
      for (let i = 0; i < list.length; i++) {
        const target = list[i];
        if (!target) continue;
        const dx = target.x - wx;
        const dy = target.y - wy;
        const dist = Math.hypot(dx, dy);
        if (dist < 165 && dist > 1) {
          const force = (1 - dist / 165) * 340;
          target.vx = (target.vx || 0) + (dx / dist) * force;
          target.vy = (target.vy || 0) + (dy / dist) * (force * 0.5);
          target.health = Math.max(15, (target.health ?? 100) - Math.round((1 - dist / 165) * 45));
        }
      }
    }

    VL.on('update', (dt) => {
      if (tankReloadTimer > 0) tankReloadTimer = Math.max(0, tankReloadTimer - dt);
      if (cameraShake > 0) {
        cameraShake = Math.max(0, cameraShake - 28 * dt);
        if (VL.camera) {
          VL.camera.x += (Math.random() - 0.5) * cameraShake;
          VL.camera.y += (Math.random() - 0.5) * cameraShake;
        }
      }

      const list = VL.fractionVehicles || [];
      for (let i = tankShells.length - 1; i >= 0; i--) {
        const sh = tankShells[i];
        sh.x += sh.vx * dt;
        sh.z += sh.vz * dt;
        sh.life -= dt;

        let hit = sh.z <= 2 || sh.life <= 0;
        if (!hit) {
          for (let j = 0; j < list.length; j++) {
            const v = list[j];
            if (!v || v.uid === sh.ownerUid) continue;
            if (Math.abs(v.x - sh.x) < 68 && Math.abs(v.y - sh.y) < 28) {
              hit = true;
              break;
            }
          }
        }
        if (hit) {
          triggerShellExplosion(sh.x, sh.y);
          tankShells.splice(i, 1);
        }
      }

      for (let i = tankExplosions.length - 1; i >= 0; i--) {
        const ex = tankExplosions[i];
        ex.life -= dt;
        const prog = 1 - Math.max(0, ex.life / ex.maxLife);
        ex.radius = 10 + (ex.maxRadius - 10) * Math.sin(prog * Math.PI * 0.65);
        if (ex.life <= 0) tankExplosions.splice(i, 1);
      }

      for (let i = tankCraters.length - 1; i >= 0; i--) {
        tankCraters[i].alpha -= dt * 0.015;
        if (tankCraters[i].alpha <= 0) tankCraters.splice(i, 1);
      }
    });

    // Отрисовка воронок от снарядов на асфальте, трассеров и взрывов
    VL.registerLayer('ground', (c) => {
      for (let i = 0; i < tankCraters.length; i++) {
        const cr = tankCraters[i];
        const scr = VL.worldToScreen(cr.x, cr.y, 0);
        c.save();
        c.fillStyle = `rgba(8, 10, 14, ${cr.alpha.toFixed(2)})`;
        c.beginPath(); c.ellipse(scr.x, scr.y, 34 * scr.scale, 13 * scr.scale, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = `rgba(148, 163, 184, ${(cr.alpha * 0.4).toFixed(2)})`;
        c.lineWidth = 1.5; c.stroke();
        c.restore();
      }
    }, 36);

    VL.registerLayer('entities', (c) => {
      // Летающие бронебойные трассеры
      for (let i = 0; i < tankShells.length; i++) {
        const sh = tankShells[i];
        const scr = VL.worldToScreen(sh.x, sh.y, sh.z);
        c.save();
        c.fillStyle = '#fef08a';
        c.shadowColor = '#f97316';
        c.shadowBlur = 12;
        c.beginPath(); c.ellipse(scr.x, scr.y, 12 * scr.scale, 3.2 * scr.scale, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      // Огненные взрывы и пороховой дым
      for (let i = 0; i < tankExplosions.length; i++) {
        const ex = tankExplosions[i];
        const scr = VL.worldToScreen(ex.x, ex.y, 0);
        const ratio = Math.max(0, ex.life / ex.maxLife);
        const r = ex.radius * scr.scale;
        c.save();
        const grad = c.createRadialGradient(scr.x, scr.y, 2, scr.x, scr.y, r);
        grad.addColorStop(0, `rgba(255, 255, 255, ${ratio})`);
        grad.addColorStop(0.35, `rgba(250, 204, 21, ${ratio * 0.9})`);
        grad.addColorStop(0.7, `rgba(234, 88, 12, ${ratio * 0.65})`);
        grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        c.fillStyle = grad;
        c.beginPath(); c.arc(scr.x, scr.y, r, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    }, 58);
    // 4. 7-СЛОЙНЫЙ ОБЪЁМНЫЙ HD 2.5D-РЕНДЕР СПЕЦТЕХНИКИ (Т-34-85, Мотоцикл ДПС, Cybertruck, ПАЗ)
    function drawWheelHD(c, wx, wy, r, isOffroad, rot) {
      c.save();
      c.translate(wx, wy);
      // Глубокая чёрная арка-ниша
      c.fillStyle = '#05070b';
      c.beginPath(); c.arc(0, 0, r + 2.2, Math.PI, 0); c.fill();
      // Резина с протектором
      c.fillStyle = '#0b0e14';
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = isOffroad ? '#334155' : '#1e293b';
      c.lineWidth = isOffroad ? 2.4 : 1.3;
      if (isOffroad) c.setLineDash([3, 2]);
      c.stroke();
      c.setLineDash([]);

      // Литой диск + тормозной суппорт
      const rimR = r * 0.64;
      const rimGrad = c.createRadialGradient(-2, -2, 1, 0, 0, rimR);
      rimGrad.addColorStop(0, '#f8fafc');
      rimGrad.addColorStop(0.6, '#94a3b8');
      rimGrad.addColorStop(1, '#334155');
      c.fillStyle = rimGrad;
      c.beginPath(); c.arc(0, 0, rimR, 0, Math.PI * 2); c.fill();

      // Красный спортивный/усиленный суппорт
      c.fillStyle = '#dc2626';
      c.beginPath(); c.arc(-rimR * 0.45, -rimR * 0.25, rimR * 0.35, 0, Math.PI * 2); c.fill();

      // Спицы диска
      c.strokeStyle = '#0f172a';
      c.lineWidth = 1.4;
      for (let k = 0; k < 5; k++) {
        const a = (rot || 0) + (k * Math.PI * 2) / 5;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * rimR * 0.92, Math.sin(a) * rimR * 0.92); c.stroke();
      }
      // Центральный колпачок
      c.fillStyle = '#0f172a';
      c.beginPath(); c.arc(0, 0, rimR * 0.25, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    function drawSpecialVehiclesUltraHD(c, v, t) {
      const scr = VL.worldToScreen(v.x, v.y, 0);
      const s = scr.scale * 1.24;
      const dir = v.dir || 1;
      const body = v.body || v.bodyStyle || 'sedan';

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s * dir, s);

      const shW = body === 'moto' ? 50 : (body === 'tank' ? 105 : 92);
      const shGrad = c.createRadialGradient(0, 6, 8, 0, 6, shW);
      shGrad.addColorStop(0, 'rgba(3, 6, 12, 0.88)');
      shGrad.addColorStop(1, 'rgba(3, 6, 12, 0)');
      c.fillStyle = shGrad;
      c.beginPath(); c.ellipse(0, 7, shW, 25, 0, 0, Math.PI * 2); c.fill();

      if (body === 'tank') {
        // ДЕТАЛИЗИРОВАННЫЙ ТАНК Т-34-85 (траки, 5 катков, наклонная броня, башня с командирской башенкой и дульным тормозом)
        c.fillStyle = '#14171a';
        c.beginPath(); c.roundRect(-84, -12, 168, 24, 11); c.fill();
        c.strokeStyle = '#475569'; c.lineWidth = 2; c.setLineDash([4, 3]); c.stroke(); c.setLineDash([]);

        for (let kx = -62; kx <= 62; kx += 31) {
          c.fillStyle = '#3f4d34'; c.beginPath(); c.arc(kx, 1, 10, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#090d16'; c.lineWidth = 1.5; c.stroke();
          c.fillStyle = '#18181b'; c.beginPath(); c.arc(kx, 1, 3.8, 0, Math.PI * 2); c.fill();
        }

        // Надгусеничные полки и объёмный наклонный бронекорпус с верхней палубой
        const hullGrad = c.createLinearGradient(0, -32, 0, -8);
        hullGrad.addColorStop(0, '#657a52');
        hullGrad.addColorStop(0.4, '#3f4d34');
        hullGrad.addColorStop(1, '#1e2618');
        c.fillStyle = hullGrad;
        c.beginPath();
        c.moveTo(-82, -11); c.lineTo(-68, -29); c.lineTo(56, -29); c.lineTo(86, -11);
        c.closePath(); c.fill(); c.strokeStyle = '#090d16'; c.lineWidth = 1.6; c.stroke();

        // Топливные баки на корме и передняя фара
        c.fillStyle = '#283320';
        c.beginPath(); c.roundRect(-74, -25, 18, 9, 3); c.fill(); c.stroke();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(72, -18, 2.5, 0, Math.PI * 2); c.fill();

        // Литая башня Т-34-85 с командирской башенкой и 85-мм пушкой
        const turGrad = c.createLinearGradient(0, -50, 0, -28);
        turGrad.addColorStop(0, '#5a7048'); turGrad.addColorStop(1, '#2d3824');
        c.fillStyle = turGrad;
        c.beginPath();
        c.moveTo(-30, -29); c.lineTo(-22, -49); c.lineTo(26, -49); c.lineTo(38, -29);
        c.closePath(); c.fill(); c.stroke();
        // Командирская башенка
        c.fillRect(-14, -54, 14, 5);
        // Длинное 85-мм орудие с дульным утолщением
        c.fillStyle = '#283320';
        c.fillRect(34, -41, 72, 5.5);
        c.fillRect(96, -42.5, 10, 8.5);
        // Красная гвардейская звезда на башне
        c.fillStyle = '#dc2626';
        c.beginPath(); c.arc(6, -38, 5, 0, Math.PI * 2); c.fill();
        c.restore();
        return;
      }

      if (body === 'moto') {
        drawWheelHD(c, -34, 5, 13.5, false, v.wheelAngle);
        drawWheelHD(c, 34, 5, 13.5, false, v.wheelAngle);
        c.fillStyle = '#1e293b'; c.fillRect(-20, -15, 42, 15);
        // Бело-синий обтекатель BMW R1250RT
        const mGrad = c.createLinearGradient(0, -28, 0, -4);
        mGrad.addColorStop(0, '#ffffff'); mGrad.addColorStop(1, '#cbd5e1');
        c.fillStyle = mGrad;
        c.beginPath();
        c.moveTo(-38, -12); c.lineTo(-14, -23); c.lineTo(14, -27); c.lineTo(36, -12); c.lineTo(22, -2); c.lineTo(-32, -4);
        c.closePath(); c.fill(); c.strokeStyle = '#090d16'; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = '#1d4ed8'; c.fillRect(-34, -13, 58, 4.5);
        // Ветровое стекло и фара
        c.fillStyle = 'rgba(186, 230, 253, 0.65)';
        c.beginPath(); c.moveTo(12, -27); c.lineTo(20, -40); c.lineTo(26, -24); c.closePath(); c.fill();
        c.fillStyle = '#e0f2fe'; c.beginPath(); c.arc(33, -13, 3, 0, Math.PI * 2); c.fill();
        // Задняя штанга с красно-синим маячком
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-35, -14); c.lineTo(-35, -40); c.stroke();
        const pulse = Math.sin(t * 16) > 0;
        c.fillStyle = (v.lightbarOn && pulse) ? '#38bdf8' : '#ef4444';
        c.beginPath(); c.arc(-35, -42, 4, 0, Math.PI * 2); c.fill();
        c.restore();
        return;
      }

      if (body === 'cybertruck') {
        const cbGrad = c.createLinearGradient(0, -46, 0, 2);
        cbGrad.addColorStop(0, '#3b82f6'); cbGrad.addColorStop(0.55, '#1e3a8a'); cbGrad.addColorStop(1, '#090d16');
        c.fillStyle = cbGrad;
        c.beginPath();
        c.moveTo(-80, 2); c.lineTo(-78, -25); c.lineTo(-6, -48); c.lineTo(78, -22); c.lineTo(80, 2);
        c.closePath(); c.fill(); c.strokeStyle = '#090d16'; c.lineWidth = 1.6; c.stroke();
        // Верхняя грань кузова (3/4 объём)
        c.fillStyle = 'rgba(147, 197, 253, 0.25)';
        c.beginPath(); c.moveTo(-78, -25); c.lineTo(-6, -48); c.lineTo(-6, -44); c.lineTo(-74, -22); c.closePath(); c.fill();
        c.fillStyle = '#090d16';
        c.beginPath(); c.moveTo(-36, -25); c.lineTo(-6, -44); c.lineTo(44, -24); c.closePath(); c.fill();
        c.fillStyle = '#e0f2fe'; c.fillRect(72, -22, 6, 3);
        drawWheelHD(c, -48, 5, 15, true, v.wheelAngle);
        drawWheelHD(c, 48, 5, 15, true, v.wheelAngle);
        c.restore();
        return;
      }

      if (body === 'bus') {
        c.fillStyle = v.color || '#3f4d34';
        c.beginPath(); c.roundRect(-86, -50, 172, 52, [8, 12, 3, 3]); c.fill(); c.strokeStyle = '#090d16'; c.lineWidth = 1.6; c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(-82, -49, 164, 4);
        c.fillStyle = '#0f172a';
        for (let wx = -76; wx <= 54; wx += 26) {
          c.beginPath(); c.roundRect(wx, -43, 21, 18, 3); c.fill();
        }
        drawWheelHD(c, -52, 5, 15, true, v.wheelAngle);
        drawWheelHD(c, 52, 5, 15, true, v.wheelAngle);
        c.restore();
      }
    }
    // 5. 7-СЛОЙНЫЙ ФОТОРЕАЛИСТИЧНЫЙ ОБЪЁМНЫЙ 2.5D-РЕНДЕР АБСОЛЮТНО ВСЕХ МАШИН
    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => l.priority !== 55);
    }

    function drawUltraHDVehicle(c, v) {
      const body = v.body || v.bodyStyle || 'sedan';
      const t = VL.time ? VL.time.elapsed : 0;
      const scr = VL.worldToScreen(v.x, v.y, 0);
      const s = scr.scale * 1.24;
      const dir = v.dir || 1;
      const airOffset = (v.airRideLevel || 0) * -4.5;

      // Мягкий многослойный конус света фар
      if (v.engineOn && v.lightsMode > 0) {
        const noseX = body === 'moto' ? 35 : 78;
        const beamLen = v.lightsMode === 2 ? 210 : 125;
        const spread = v.lightsMode === 2 ? 46 : 28;
        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s * dir, s);
        const bGrad = c.createLinearGradient(noseX, 0, noseX + beamLen, 0);
        bGrad.addColorStop(0, v.lightsMode === 2 ? 'rgba(224, 242, 254, 0.58)' : 'rgba(254, 249, 195, 0.42)');
        bGrad.addColorStop(0.55, 'rgba(224, 242, 254, 0.16)');
        bGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
        c.fillStyle = bGrad;
        c.beginPath();
        c.moveTo(noseX, -10); c.lineTo(noseX + beamLen, -spread);
        c.lineTo(noseX + beamLen, spread * 0.85); c.lineTo(noseX, 4);
        c.closePath(); c.fill();
        c.restore();
      }

      // Мягкие отблески проблесковых маячков на асфальте
      if (v.lightbarOn || v.grilleStrobesOn) {
        const pulse = Math.sin(t * 16) > 0;
        const isRedBlue = v.beacon === 'rb_bar';
        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s * dir, s);
        const gCol = (isRedBlue && !pulse) ? 'rgba(239, 68, 68, 0.44)' : 'rgba(56, 189, 248, 0.44)';
        const rGrad = c.createRadialGradient(pulse ? -18 : 22, 10, 4, pulse ? -18 : 22, 10, 100);
        rGrad.addColorStop(0, gCol); rGrad.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = rGrad;
        c.beginPath(); c.ellipse(pulse ? -18 : 22, 10, 100, 34, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }

      if (['tank', 'moto', 'cybertruck', 'bus'].includes(body)) {
        drawSpecialVehiclesUltraHD(c, v, t);
        drawCleanPlate(c, scr, s, v, -58 + airOffset);
        return;
      }

      const isTruck = body === 'truck' || body === 'truck_2axle' || body === 'truck_army';
      const isVan = body === 'minibus' || body === 'buhanka';
      const isLimo = body === 'limo' || body === 'luxury_sedan' || body === 'maybach';
      const isSuv = body === 'suv' || body === 'suv_lux' || body === 'g_wagon' || body === 'crossover' || body === 'armored';

      const len = isTruck ? 190 : (isLimo ? 186 : (isVan ? 168 : (isSuv ? 160 : 154)));
      const halfL = len * 0.5;
      const bodyH = isTruck ? 31 : (isVan ? 35 : (isSuv ? 29 : 24));
      const roofH = isTruck ? 26 : (isVan ? 14 : (isSuv ? 21 : 16));

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s * dir, s);

      // 1. Тень
      const shGrad = c.createRadialGradient(0, 6, 12, 0, 6, halfL + 20);
      shGrad.addColorStop(0, 'rgba(3, 6, 12, 0.88)'); shGrad.addColorStop(1, 'rgba(3, 6, 12, 0)');
      c.fillStyle = shGrad;
      c.beginPath(); c.ellipse(0, 7, halfL + 18, 26, 0, 0, Math.PI * 2); c.fill();

      c.save();
      c.translate(0, airOffset);

      // 2. Металлический 3/4 объёмный кузов с верхним бликом
      const baseCol = v.color || '#1e293b';
      const cGrad = c.createLinearGradient(0, -bodyH - roofH, 0, 4);
      cGrad.addColorStop(0, '#f8fafc');
      cGrad.addColorStop(0.18, baseCol);
      cGrad.addColorStop(0.76, baseCol);
      cGrad.addColorStop(1, '#05080f');
      c.fillStyle = cGrad;
      c.strokeStyle = '#090d16';
      c.lineWidth = 1.6;

      if (isVan) {
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 3, -bodyH - roofH + 4);
        c.quadraticCurveTo(-halfL + 4, -bodyH - roofH, -halfL + 12, -bodyH - roofH);
        c.lineTo(halfL - 36, -bodyH - roofH);
        c.lineTo(halfL - 18, -bodyH + 2);
        c.lineTo(halfL - 2, -bodyH + 6);
        c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        // Верхний 3/4 блик крыши
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.fillRect(-halfL + 12, -bodyH - roofH + 1, len - 50, 3);

        // Остекление с градиентом и перегородками
        c.fillStyle = v.tint ? '#03050a' : '#0f172a';
        c.beginPath();
        c.moveTo(halfL - 34, -bodyH - roofH + 5);
        c.lineTo(halfL - 20, -bodyH + 1);
        c.lineTo(halfL - 34, -bodyH + 1);
        c.closePath(); c.fill();
        c.fillRect(-halfL + 12, -bodyH - roofH + 5, len - 54, 15);
        // Стойки окон
        c.fillStyle = baseCol;
        c.fillRect(-20, -bodyH - roofH + 5, 4, 15);
        c.fillRect(14, -bodyH - roofH + 5, 4, 15);

        if (v.hasSatellite) {
          c.fillStyle = '#f8fafc'; c.strokeStyle = '#334155';
          c.beginPath(); c.ellipse(-18, -bodyH - roofH - 4, 13, 4.5, -0.25, 0, Math.PI * 2); c.fill(); c.stroke();
        }
      } else if (isTruck) {
        c.fillStyle = '#18181b'; c.fillRect(-halfL + 6, -7, len - 14, 7);
        c.fillStyle = cGrad;
        c.beginPath();
        c.moveTo(halfL - 54, -6); c.lineTo(halfL - 54, -bodyH - roofH);
        c.lineTo(halfL - 14, -bodyH - roofH); c.lineTo(halfL - 2, -bodyH + 5); c.lineTo(halfL, -6);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#090d16'; c.fillRect(halfL - 32, -bodyH - roofH + 6, 18, 14);
        c.fillStyle = v.secondaryColor || baseCol;
        c.beginPath(); c.roundRect(-halfL + 2, -bodyH - roofH - 2, len - 60, bodyH + roofH - 6, 4); c.fill(); c.stroke();
        // Рёбра жёсткости на кунге/тенте
        c.strokeStyle = 'rgba(0,0,0,0.28)';
        for (let rx = -halfL + 18; rx < halfL - 66; rx += 22) {
          c.beginPath(); c.moveTo(rx, -bodyH - roofH); c.lineTo(rx, -10); c.stroke();
        }
      } else if (body === 'armored') {
        c.beginPath();
        c.moveTo(-halfL + 4, 2); c.lineTo(-halfL + 8, -bodyH - roofH + 2);
        c.lineTo(halfL - 38, -bodyH - roofH + 2); c.lineTo(halfL - 24, -bodyH);
        c.lineTo(halfL, -bodyH + 2); c.lineTo(halfL + 2, 2);
        c.closePath(); c.fill(); c.stroke();
        // Шноркель и бронеокна с решётками
        c.fillStyle = '#090d16';
        c.fillRect(halfL - 28, -bodyH - roofH + 3, 4, roofH - 2);
        c.fillRect(-halfL + 16, -bodyH - roofH + 6, 22, 11);
        c.fillRect(-halfL + 44, -bodyH - roofH + 6, 24, 11);
        c.fillRect(-halfL + 74, -bodyH - roofH + 6, 20, 11);
      } else {
        const roofBack = isSuv ? -halfL + 8 : -halfL + 36;
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 4, -bodyH + 1);
        c.lineTo(roofBack, -bodyH - roofH);
        c.lineTo(halfL - 44, -bodyH - roofH);
        c.lineTo(halfL - 24, -bodyH);
        c.lineTo(halfL - 2, -bodyH + (body === 'supercar' ? 6 : 2));
        c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        // Верхняя грань крыши и капота (3/4 объём)
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.fillRect(roofBack + 2, -bodyH - roofH + 1, (halfL - 44) - (roofBack + 2), 2.5);

        if (body === 'supercar') {
          c.fillStyle = '#090d16'; c.fillRect(-halfL + 2, -bodyH - 7, 14, 3);
        }
        if (isSuv) {
          c.fillStyle = '#cbd5e1'; c.fillRect(-halfL + 36, 0, len - 72, 3); // Подножка
        }

        // Остекление с диагональным бликом
        c.fillStyle = v.tint ? '#03050a' : '#0f172a';
        c.beginPath();
        c.moveTo(roofBack + 4, -bodyH - roofH + 3.5);
        c.lineTo(halfL - 46, -bodyH - roofH + 3.5);
        c.lineTo(halfL - 28, -bodyH - 1);
        c.lineTo(roofBack - 8, -bodyH - 1);
        c.closePath(); c.fill();

        if (!v.tint) {
          c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1.4;
          c.beginPath(); c.moveTo(0, -bodyH - roofH + 5); c.lineTo(-7, -bodyH - 2); c.stroke();
        }
        // Центральная стойка дверей и зеркало
        c.fillStyle = baseCol; c.fillRect(-2, -bodyH - roofH + 3, 4, roofH - 3);
        c.fillStyle = '#1e293b'; c.beginPath(); c.roundRect(halfL - 36, -bodyH - 4, 6, 4.5, 1.5); c.fill();
      }

      // 3. Дверные зазоры, ручки, выхлопная труба и хромированный молдинг
      c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(-2, -bodyH); c.lineTo(-2, 0); c.stroke();
      c.fillStyle = '#e2e8f0';
      c.fillRect(-16, -bodyH + 6, 7, 2);
      c.fillRect(14, -bodyH + 6, 7, 2);
      c.fillStyle = '#94a3b8';
      c.fillRect(-halfL - 2, -3, 4, 3); // Выхлопной патрубок

      // 4. Ведомственная полоса, золотой герб на двери, крест СМП и чёткая надпись
      if (v.stripe) {
        c.fillStyle = v.stripe;
        c.fillRect(-halfL + 6, -13, len - 12, 4.8);
        // Золотой герб службы на передней двери
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(16, -18, 3.6, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#78350f'; c.lineWidth = 0.8; c.stroke();
      }
      if (v.isMedical) {
        c.fillStyle = '#dc2626';
        c.fillRect(-halfL + 16, -26, 11, 3.2);
        c.fillRect(-halfL + 19.8, -29.8, 3.2, 11);
      }
      if (v.sideText) {
        c.save();
        c.scale(dir, 1);
        c.fillStyle = (baseCol === '#090d16' || baseCol === '#1d4ed8' || baseCol === '#475569') ? '#ffffff' : '#0f172a';
        c.font = '900 7.2px sans-serif';
        c.textAlign = 'center';
        c.fillText(v.sideText, -4, -15.5);
        c.restore();
      }

      // 5. Линзованные фары, ДХО, задние фонари и раздельные мигалки
      c.fillStyle = (v.engineOn && v.lightsMode > 0) ? '#e0f2fe' : '#cbd5e1';
      c.beginPath(); c.roundRect(halfL - 7, -bodyH + 5, 7, 5, 2); c.fill();
      c.fillStyle = '#38bdf8'; c.fillRect(halfL - 7, -bodyH + 4, 7, 1.3); // LED ресничка ДХО
      c.fillStyle = '#dc2626'; c.beginPath(); c.roundRect(-halfL, -bodyH + 4, 5.5, 6, 1.5); c.fill();

      if (v.grilleStrobesOn && v.strobes) {
        const flash = Math.sin(t * 26) > 0;
        c.fillStyle = flash ? '#38bdf8' : '#1d4ed8';
        c.fillRect(halfL - 3, -bodyH + 11, 3.5, 4.5);
      }

      const roofY = -bodyH - roofH;
      const pulse = Math.sin(t * 16) > 0;
      if (v.beacon === 'single_blue') {
        c.fillStyle = (v.lightbarOn && pulse) ? '#38bdf8' : '#1d4ed8';
        c.beginPath(); c.roundRect(4, roofY - 6.5, 7, 6.5, 2.5); c.fill();
      } else if (v.beacon === 'rb_bar' || v.beacon === 'blue_bar') {
        c.fillStyle = '#1e293b'; c.fillRect(-10, roofY - 2.5, 20, 2.5);
        c.fillStyle = (v.lightbarOn && pulse) ? '#38bdf8' : '#0284c7';
        c.fillRect(-9, roofY - 6.5, 9, 4);
        const rightOn = v.beacon === 'rb_bar' ? '#ef4444' : '#38bdf8';
        const rightOff = v.beacon === 'rb_bar' ? '#991b1b' : '#1d4ed8';
        c.fillStyle = (v.lightbarOn && !pulse) ? rightOn : rightOff;
        c.fillRect(0, roofY - 6.5, 9, 4);
      }
      if (v.rearBeacon) {
        c.fillStyle = (v.lightbarOn && !pulse) ? '#38bdf8' : '#1d4ed8';
        c.beginPath(); c.roundRect(-halfL + 10, roofY - 5.5, 6, 5.5, 2); c.fill();
      }

      c.restore();

      // 6. Колёса с многоспицевыми дисками и красными суппортами
      const wheelR = isTruck ? 16 : (isSuv ? 14.5 : 13);
      const wPos = (body === 'truck' || body === 'truck_army') ? [-halfL + 22, -halfL + 58, halfL - 26] : [-halfL + 28, halfL - 28];
      wPos.forEach(wx => drawWheelHD(c, wx, 5, wheelR, isTruck || isSuv, v.wheelAngle));

      c.restore();
      drawCleanPlate(c, scr, s, v, -bodyH - roofH - 14 + airOffset);
    }

    function drawCleanPlate(c, scr, s, v, topY) {
      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);
      const isPolice = !!v.policePlate;
      c.fillStyle = isPolice ? '#1d4ed8' : '#f8fafc';
      c.strokeStyle = isPolice ? '#ffffff' : '#0f172a';
      c.lineWidth = 1;
      c.beginPath(); c.roundRect(-34, topY - 11, 68, 13, 2.5); c.fill(); c.stroke();
      c.fillStyle = isPolice ? '#ffffff' : '#0f172a';
      c.font = '900 8.5px monospace'; c.textAlign = 'center';
      c.fillText(v.plate || 'В100ОР 25', 0, topY - 2);

      // Если игрок сидит в танке — показываем статус зарядки орудия прямо под номером
      if ((v.body === 'tank' || v.id === 'army_t34') && VL.player && VL.player.inVehicle === v) {
        c.fillStyle = tankReloadTimer > 0 ? '#ef4444' : '#4ade80';
        c.font = '900 8.5px sans-serif';
        c.fillText(tankReloadTimer > 0 ? `ПЕРЕЗАРЯДКА ${tankReloadTimer.toFixed(1)}с` : 'ОРУДИЕ ЗАРЯЖЕНО [ЛКМ]', 0, topY - 16);
      }
      c.restore();
    }

    VL.registerLayer('entities', (c) => {
      const list = VL.fractionVehicles || [];
      const sorted = [...list].sort((a, b) => a.y - b.y);
      for (let i = 0; i < sorted.length; i++) drawUltraHDVehicle(c, sorted[i]);
    }, 56);
  });
})();
