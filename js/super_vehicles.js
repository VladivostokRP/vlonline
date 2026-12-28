(function () {
  'use strict';

  VL.registerModule('super_vehicles', function (VL) {
    // Обновляем автопарк Правительства на премиальные детализированные модели
    if (VL.fractionDB && VL.fractionDB.gov) {
      VL.fractionDB.gov.vehicles = [
        { id: 'gov_camry',   name: 'Toyota Camry V70 Правительство', bodyType: 'sedan', minRank: 1, color: '#0f172a', stripe: '#fbbf24', plate: 'А105АА 25', beacon: 'blue' },
        { id: 'gov_lc300',   name: 'Toyota Land Cruiser 300 ФСО',    bodyType: 'suv',   minRank: 4, color: '#09090b', stripe: '#38bdf8', plate: 'О007ОО 25', beacon: 'blue_red' },
        { id: 'gov_maybach', name: 'Mercedes-Maybach S680',          bodyType: 'sedan', minRank: 7, color: '#18181b', stripe: '#facc15', plate: 'А002МР 25', beacon: 'blue' },
        { id: 'gov_aurus',   name: 'Aurus Senat Губернатор',         bodyType: 'limo',  minRank: 9, color: '#05080f', stripe: '#facc15', plate: 'А001АА 25', beacon: 'blue_red' }
      ];
    }

    function detectBodyType(cfg) {
      if (cfg.bodyType) return cfg.bodyType;
      const n = (cfg.name || '').toLowerCase();
      if (n.includes('aurus') || n.includes('maybach')) return 'limo';
      if (n.includes('cruiser') || n.includes('patriot') || n.includes('тигр') || n.includes('джип')) return 'suv';
      if (n.includes('газель') || n.includes('фургон') || n.includes('автозак') || n.includes('реанимобиль') || n.includes('микроавтобус')) return 'van';
      return 'sedan';
    }

    // При спавне машины через курсор добавляем направление, скорость, угол и госномер 25 RUS
    const origStartPlace = VL.startVehicleCursorPlacement;
    if (typeof origStartPlace === 'function') {
      VL.startVehicleCursorPlacement = function (vehCfg) {
        const enriched = Object.assign({
          bodyType: detectBodyType(vehCfg),
          plate: vehCfg.plate || `В${100 + Math.floor(Math.random() * 899)}ОР 25`,
          beacon: vehCfg.beacon || 'blue_red'
        }, vehCfg);
        origStartPlace(enriched);
      };
    }
    function drawSuperDetailedCar(c, v, isGhost = false) {
      const scr = VL.worldToScreen(v.x, v.y, 0);
      const s = scr.scale * 1.18;
      const bodyType = detectBodyType(v);
      const dir = v.dir || 1; // 1 = вправо, -1 = влево
      const isSuv = bodyType === 'suv';
      const isVan = bodyType === 'van';
      const isLimo = bodyType === 'limo';

      const len = isLimo ? 168 : (isVan ? 162 : (isSuv ? 154 : 148));
      const halfL = len * 0.5;
      const bodyH = isVan ? 34 : (isSuv ? 28 : 23);
      const roofH = isVan ? 24 : (isSuv ? 21 : 17);

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s * dir, s);
      if (isGhost) c.globalAlpha = 0.65;

      // 1. Реалистичная мягкая тень на асфальте под днищем и колёсами
      const shGrad = c.createRadialGradient(0, 6, 12, 0, 6, halfL + 16);
      shGrad.addColorStop(0, 'rgba(3, 6, 12, 0.78)');
      shGrad.addColorStop(0.7, 'rgba(3, 6, 12, 0.42)');
      shGrad.addColorStop(1, 'rgba(3, 6, 12, 0)');
      c.fillStyle = shGrad;
      c.beginPath();
      c.ellipse(0, 7, halfL + 14, 24, 0, 0, Math.PI * 2);
      c.fill();

      // 2. Световой конус LED-фар на асфальте (если машина не призрак)
      if (!isGhost) {
        const beamGrad = c.createLinearGradient(halfL - 4, 0, halfL + 95, 0);
        beamGrad.addColorStop(0, 'rgba(224, 242, 254, 0.36)');
        beamGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
        c.fillStyle = beamGrad;
        c.beginPath();
        c.moveTo(halfL - 4, -8);
        c.lineTo(halfL + 95, -24);
        c.lineTo(halfL + 95, 18);
        c.lineTo(halfL - 4, 4);
        c.closePath();
        c.fill();
      }

      // 3. Колёсные арки и нижний обвес
      const wheelFrontX = halfL - 28;
      const wheelRearX = -halfL + 28;
      const wheelR = isSuv || isVan ? 14.5 : 13;

      // 4. Основной кузов с металлическим градиентом и рефлексом неба
      const baseCol = v.color || '#0f172a';
      const bodyGrad = c.createLinearGradient(0, -bodyH - roofH, 0, 4);
      bodyGrad.addColorStop(0, '#475569');
      bodyGrad.addColorStop(0.35, baseCol);
      bodyGrad.addColorStop(0.75, baseCol);
      bodyGrad.addColorStop(1, '#020617');

      c.fillStyle = bodyGrad;
      c.strokeStyle = isGhost ? '#38bdf8' : '#020617';
      c.lineWidth = 1.6;

      c.beginPath();
      if (isVan) {
        c.moveTo(-halfL, 2);
        c.lineTo(-halfL, -bodyH - roofH + 8);
        c.quadraticCurveTo(-halfL, -bodyH - roofH, -halfL + 10, -bodyH - roofH);
        c.lineTo(halfL - 28, -bodyH - roofH);
        c.lineTo(halfL - 8, -bodyH + 2);
        c.lineTo(halfL, -bodyH + 6);
        c.lineTo(halfL, 2);
      } else if (isSuv) {
        c.moveTo(-halfL, 2);
        c.lineTo(-halfL + 3, -bodyH - roofH + 4);
        c.quadraticCurveTo(-halfL + 5, -bodyH - roofH, -halfL + 14, -bodyH - roofH);
        c.lineTo(halfL - 42, -bodyH - roofH);
        c.lineTo(halfL - 24, -bodyH);
        c.lineTo(halfL - 3, -bodyH + 2);
        c.quadraticCurveTo(halfL + 2, -bodyH + 4, halfL, 2);
      } else {
        // Представительский седан / лимузин (Aurus / Camry / Maybach)
        c.moveTo(-halfL, 2);
        c.lineTo(-halfL + 4, -bodyH + 2);
        c.lineTo(-halfL + 18, -bodyH);
        c.lineTo(-halfL + 36, -bodyH - roofH);
        c.lineTo(halfL - 46, -bodyH - roofH);
        c.lineTo(halfL - 26, -bodyH);
        c.lineTo(halfL - 3, -bodyH + 2);
        c.quadraticCurveTo(halfL + 3, -bodyH + 5, halfL, 2);
      }
      c.closePath();
      c.fill();
      c.stroke();

      // 5. Глянцевый блик по плечевой линии кузова
      c.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-halfL + 8, -bodyH + 4);
      c.lineTo(halfL - 8, -bodyH + 4);
      c.stroke();

      // 6. Ведомственная полоса / ливрея по борту (если задана)
      if (v.stripe) {
        c.fillStyle = v.stripe;
        c.fillRect(-halfL + 6, -11, len - 12, 3.8);
      }

      // 7. Тонированные стёкла салона с градиентным отражением неба и стойками дверей
      const glassGrad = c.createLinearGradient(0, -bodyH - roofH, 0, -bodyH);
      glassGrad.addColorStop(0, '#1e293b');
      glassGrad.addColorStop(0.5, '#090d16');
      glassGrad.addColorStop(1, '#1e293b');
      c.fillStyle = glassGrad;
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 0.9;

      c.beginPath();
      if (isVan) {
        c.roundRect(-halfL + 10, -bodyH - roofH + 5, len - 44, roofH - 4, 4);
      } else if (isSuv) {
        c.moveTo(-halfL + 10, -bodyH - 1);
        c.lineTo(-halfL + 14, -bodyH - roofH + 4);
        c.lineTo(halfL - 44, -bodyH - roofH + 4);
        c.lineTo(halfL - 28, -bodyH - 1);
        c.closePath();
      } else {
        c.moveTo(-halfL + 22, -bodyH - 1);
        c.lineTo(-halfL + 38, -bodyH - roofH + 3.5);
        c.lineTo(halfL - 48, -bodyH - roofH + 3.5);
        c.lineTo(halfL - 30, -bodyH - 1);
        c.closePath();
      }
      c.fill();
      c.stroke();

      // Центральная стойка двери (B-pillar) и хромированные дверные ручки
      c.fillStyle = '#05080f';
      c.fillRect(-2, -bodyH - roofH + 3, 4, roofH - 3);
      c.fillStyle = '#e2e8f0';
      c.fillRect(-16, -bodyH + 7, 7, 1.8);
      c.fillRect(14, -bodyH + 7, 7, 1.8);

      // Боковое зеркало заднего вида
      c.fillStyle = baseCol;
      c.strokeStyle = '#475569';
      c.lineWidth = 0.8;
      c.beginPath();
      c.roundRect(halfL - 34, -bodyH - 3, 7, 5, 2);
      c.fill(); c.stroke();

      // 8. Передняя линзованная LED-фара и хромированная решётка радиатора
      c.fillStyle = '#e0f2fe';
      c.shadowColor = '#38bdf8';
      c.shadowBlur = 10;
      c.beginPath();
      c.roundRect(halfL - 7, -bodyH + 5, 7, 5.5, 2);
      c.fill();
      c.shadowBlur = 0;

      // Хромированная решётка радиатора
      c.fillStyle = '#cbd5e1';
      c.fillRect(halfL - 2.5, -bodyH + 11, 2.5, 9);

      // 9. Задний светодиодный фонарь (красный неон)
      c.fillStyle = '#ef4444';
      c.shadowColor = '#ef4444';
      c.shadowBlur = 8;
      c.beginPath();
      c.roundRect(-halfL, -bodyH + 4, 5.5, 6.5, 1.5);
      c.fill();
      c.shadowBlur = 0;

      // 10. Колёсные арки и детализированные многоспицевые литые диски с тормозными суппортами
      const drawDetailedWheel = (wx) => {
        // Тёмная ниша арки
        c.fillStyle = '#03050a';
        c.beginPath();
        c.arc(wx, 4, wheelR + 2.5, Math.PI, Math.PI * 2);
        c.fill();

        // Покрышка
        c.fillStyle = '#0f172a';
        c.strokeStyle = '#020617';
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(wx, 5, wheelR, 0, Math.PI * 2);
        c.fill(); c.stroke();

        // Литой диск
        const rimR = wheelR * 0.64;
        c.fillStyle = '#cbd5e1';
        c.beginPath();
        c.arc(wx, 5, rimR, 0, Math.PI * 2);
        c.fill();

        // Тормозной диск и красный/золотой суппорт внутри
        c.fillStyle = '#475569';
        c.beginPath();
        c.arc(wx, 5, rimR * 0.72, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#dc2626';
        c.fillRect(wx + 1, 1, 3.5, 4);

        // Спицы диска (вращаются при движении)
        const rot = v.wheelAngle || 0;
        c.strokeStyle = '#f8fafc';
        c.lineWidth = 1.4;
        for (let k = 0; k < 5; k++) {
          const a = rot + (k * Math.PI * 2) / 5;
          c.beginPath();
          c.moveTo(wx, 5);
          c.lineTo(wx + Math.cos(a) * rimR * 0.92, 5 + Math.sin(a) * rimR * 0.92);
          c.stroke();
        }
        // Центральный колпачок
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.arc(wx, 5, 2.2, 0, Math.PI * 2);
        c.fill();
      };

      drawDetailedWheel(wheelRearX);
      drawDetailedWheel(wheelFrontX);

      // 11. Проблесковый маячок на крыше с живым миганием
      if (v.beacon) {
        const roofY = -bodyH - roofH;
        const pulse = Math.sin((VL.time ? VL.time.elapsed : 0) * 12) > 0;
        c.fillStyle = '#1e293b';
        c.fillRect(-6, roofY - 3, 12, 3);

        c.fillStyle = pulse ? '#38bdf8' : '#0284c7';
        if (pulse && !isGhost) { c.shadowColor = '#38bdf8'; c.shadowBlur = 14; }
        c.beginPath(); c.roundRect(-5, roofY - 6, 5, 3.5, 1.5); c.fill();
        c.shadowBlur = 0;

        if (v.beacon === 'blue_red') {
          c.fillStyle = !pulse ? '#ef4444' : '#991b1b';
          if (!pulse && !isGhost) { c.shadowColor = '#ef4444'; c.shadowBlur = 14; }
          c.beginPath(); c.roundRect(0, roofY - 6, 5, 3.5, 1.5); c.fill();
          c.shadowBlur = 0;
        }
      }

      // 12. Подпись модели и госномер 25 RUS над крышей (выравниваем текст без зеркалирования)
      c.save();
      c.scale(dir, 1);
      const topY = -bodyH - roofH - 14;
      if (isGhost) {
        c.fillStyle = '#38bdf8';
        c.font = '900 10.5px sans-serif';
        c.textAlign = 'center';
        c.fillText(`ЛКМ: Поставить ${v.name}`, 0, topY);
      } else {
        // Госномер РФ (25 RUS)
        const plateText = v.plate || 'А001АА 25';
        c.fillStyle = '#f8fafc';
        c.strokeStyle = '#0f172a';
        c.lineWidth = 1;
        c.beginPath();
        c.roundRect(-34, topY - 11, 68, 13, 2.5);
        c.fill(); c.stroke();

        c.fillStyle = '#0f172a';
        c.font = '900 8.5px monospace';
        c.textAlign = 'center';
        c.fillText(plateText, 0, topY - 2);
      }
      c.restore();

      c.restore();
    }
    VL.player.inVehicle = null;

    // Посадка и выход из ближайшей заспавненной машины на клавишу F
    VL.on('input:keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyF') {
        const p = VL.player;
        if (p.inVehicle) {
          // Выход из машины
          const veh = p.inVehicle;
          veh.driver = null;
          p.inVehicle = null;
          p.x = veh.x;
          p.y = veh.y + 32;
          if (typeof VL.addChatMessage === 'function') {
            VL.addChatMessage(`${p.name} вышел(ла) из автомобиля «${veh.name}».`, '#d8b4fe');
          }
          return;
        }

        // Поиск ближайшей машины в радиусе 85 px
        let nearest = null;
        let minDist = 85;
        for (let i = 0; i < VL.fractionVehicles.length; i++) {
          const v = VL.fractionVehicles[i];
          const d = Math.hypot(v.x - p.x, v.y - p.y);
          if (d < minDist) {
            minDist = d;
            nearest = v;
          }
        }
        if (nearest) {
          p.inVehicle = nearest;
          nearest.driver = p;
          nearest.vx = nearest.vx || 0;
          nearest.vy = nearest.vy || 0;
          if (typeof VL.addChatMessage === 'function') {
            VL.addChatMessage(`${p.name} сел(а) за руль автомобиля «${nearest.name}» [F — выйти, Пробел — ручник].`, '#38bdf8');
          }
        }
      }
    });

    // Физика вождения заспавненного автомобиля
    VL.on('update', (dt) => {
      const p = VL.player;
      const veh = p.inVehicle;
      if (!veh) return;

      const accel = 580;
      const maxSpeed = 520;
      const brake = VL.input.jumpPressed ? 1100 : 280;

      veh.vx = (veh.vx || 0) + VL.input.moveX * accel * dt;
      veh.vy = (veh.vy || 0) + VL.input.moveY * accel * dt;

      // Сопротивление / торможение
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

      // Синхронизируем позицию игрока с машиной
      p.x = veh.x;
      p.y = veh.y;
      p.z = 0;
    });

    // Скрываем пешего персонажа, когда он сидит за рулём автомобиля
    const origDrawCharVeh = VL.drawCharacter;
    VL.drawCharacter = function (c, p) {
      if (p && p.inVehicle) return;
      if (typeof origDrawCharVeh === 'function') origDrawCharVeh(c, p);
    };
    // Отрисовываем все заспавненные машины и голограмму выбора места курсором новым супердетализированным рендером
    VL.registerLayer('entities', (c) => {
      if (!Array.isArray(VL.fractionVehicles)) return;
      for (let i = 0; i < VL.fractionVehicles.length; i++) {
        drawSuperDetailedCar(c, VL.fractionVehicles[i], false);
      }

      if (VL.vehiclePlacement && VL.vehiclePlacement.active && VL.vehiclePlacement.vehConfig) {
        const scale = VL.camera.zoom || 1;
        const wx = VL.camera.x + (VL.vehiclePlacement.mouseX - VL.viewport.width * 0.5) / scale;
        const wy = VL.camera.y + (VL.vehiclePlacement.mouseY - VL.viewport.height * 0.5) / scale;
        const ghostVeh = Object.assign({}, VL.vehiclePlacement.vehConfig, { x: wx, y: wy, dir: 1 });
        drawSuperDetailedCar(c, ghostVeh, true);
      }
    }, 45);
  });
})();
