(function () {
  'use strict';

  VL.registerModule('clothes_menu', function (VL) {
    VL._clothesMenuReady = true;

    // Расширяем слоты одежды персонажа
    VL.player.outfit = Object.assign({
      head: null,
      mask: null,
      glasses: null,
      top: 'hoodie_vladivostok_graphite',
      bottom: 'jeans_baggy_navy',
      shoes: 'sneakers_adidas_classic',
      bag: null,
      armor: null,
      accessory: null
    }, VL.player.outfit || {});

    VL.player.skinInfo = VL.player.skinInfo || {
      id: 101,
      name: 'Денис Вишневский (Кэжуал)'
    };

    const cmStyle = document.createElement('style');
    cmStyle.textContent = `
      #vl-clothes-overlay {
        position: fixed; inset: 0; z-index: 435;
        display: flex; align-items: center; justify-content: center;
        background: radial-gradient(circle, rgba(10, 14, 24, 0.78), rgba(5, 8, 15, 0.92));
        backdrop-filter: blur(10px);
        opacity: 0; pointer-events: none;
        transition: opacity 0.24s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #vl-clothes-overlay.open { opacity: 1; pointer-events: auto; }

      .vl-clothes-stage {
        position: relative; width: 780px; max-width: 96vw; height: 540px; max-height: 92vh;
        border-radius: 18px;
        background: linear-gradient(155deg, rgba(20, 26, 38, 0.95), rgba(11, 15, 23, 0.98));
        border: 1.5px solid rgba(56, 189, 248, 0.28);
        box-shadow: 0 22px 60px rgba(0, 0, 0, 0.8);
        padding: 18px 22px; display: flex; flex-direction: column; justify-content: space-between;
        transform: scale(0.92); transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #vl-clothes-overlay.open .vl-clothes-stage { transform: scale(1); }

      .vl-cm-top {
        display: flex; align-items: center; justify-content: space-between;
      }
      .vl-cm-title { font-size: 18px; font-weight: 900; color: #f8fafc; letter-spacing: 0.4px; }
      .vl-cm-close {
        width: 32px; height: 32px; border-radius: 9px;
        border: 1px solid rgba(255, 255, 255, 0.16); background: rgba(30, 41, 59, 0.75);
        color: #f87171; font-weight: 800; cursor: pointer;
      }

      .vl-cm-body {
        flex: 1; display: flex; align-items: center; justify-content: space-between; gap: 16px;
        margin: 10px 0;
      }

      /* Левый столбец круговых показателей */
      .vl-cm-vitals {
        display: flex; flex-direction: column; gap: 10px; align-items: center;
        padding: 12px 10px; border-radius: 14px;
        background: rgba(15, 20, 30, 0.75); border: 1px solid rgba(255, 255, 255, 0.09);
      }
      .vl-cm-vital-item { display: flex; align-items: center; gap: 8px; width: 105px; }
      .vl-cm-vital-ring {
        position: relative; width: 38px; height: 38px; border-radius: 50%;
        background: rgba(15, 23, 42, 0.9); border: 1px solid rgba(255,255,255,0.14);
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .vl-cm-vital-info { display: flex; flex-direction: column; }
      .vl-cm-vital-lbl { font-size: 9.5px; font-weight: 700; color: #94a3b8; }
      .vl-cm-vital-val { font-size: 13px; font-weight: 900; color: #f8fafc; font-variant-numeric: tabular-nums; }

      /* Центральный подиум живого персонажа */
      .vl-cm-preview {
        flex: 1; height: 100%; border-radius: 16px; position: relative;
        background: radial-gradient(circle at 50% 60%, rgba(56, 189, 248, 0.14), rgba(10, 14, 22, 0.65));
        border: 1px solid rgba(56, 189, 248, 0.2);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
      }

      /* Правый столбец слотов одежды */
      .vl-cm-right-slots {
        display: flex; flex-direction: column; gap: 8px;
      }

      /* Нижний ряд слотов под персонажем */
      .vl-cm-bottom-slots {
        display: flex; align-items: center; justify-content: center; gap: 10px;
      }

      .vl-eq-slot {
        position: relative; width: 64px; height: 64px; border-radius: 12px;
        background: rgba(15, 20, 30, 0.88); border: 1.5px solid rgba(255, 255, 255, 0.12);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        cursor: pointer; transition: border-color 0.16s, transform 0.14s, background 0.16s;
      }
      .vl-eq-slot:hover { border-color: #38bdf8; background: rgba(30, 41, 59, 0.8); transform: translateY(-1px); }
      .vl-eq-slot.filled { border-color: rgba(56, 189, 248, 0.42); }
      .vl-eq-slot-icon { width: 30px; height: 30px; }
      .vl-eq-slot-label {
        font-size: 8.5px; font-weight: 700; color: #94a3b8; text-align: center;
        margin-top: 2px; max-width: 58px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .vl-eq-slot.filled .vl-eq-slot-label { color: #e2e8f0; }

      .vl-skin-card {
        display: flex; align-items: center; gap: 10px; padding: 8px 14px; height: 64px;
        border-radius: 12px; background: rgba(15, 20, 30, 0.88);
        border: 1.5px solid rgba(56, 189, 248, 0.32);
      }

      /* Всплывающая кнопка «Снять» по ЛКМ */
      #vl-eq-unequip-pop {
        position: fixed; z-index: 480; display: none; flex-direction: column; gap: 4px;
        padding: 7px; border-radius: 10px; min-width: 150px;
        background: rgba(15, 23, 42, 0.98); border: 1px solid rgba(56, 189, 248, 0.5);
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.78);
      }
      #vl-eq-unequip-pop.open { display: flex; }
      .vl-unequip-btn {
        padding: 7px 10px; border-radius: 7px; border: none;
        background: linear-gradient(135deg, #0284c7, #2563eb);
        color: #fff; font-size: 12px; font-weight: 800; cursor: pointer;
      }
      .vl-unequip-btn:hover { filter: brightness(1.12); }
    `;
    document.head.appendChild(cmStyle);
    // Универсальная функция рендера персонажа с учётом текущей надетой/снятой одежды (для мира, подиума и паспорта)
    VL.renderCharacterModel = function (c, p, screenX, screenY, scaleVal, options = {}) {
      if (!p) return;
      const outfit = p.outfit || {};
      const isAir = !options.staticPose && p.z > 0.5;
      const t = options.staticPose ? 0.5 : p.animTime;
      const crouch = (options.staticPose || isAir) ? 0 : (p.crouchBlend || 0);
      const facing = options.forceFacing || p.facing || 'down';
      const isSide = facing === 'left' || facing === 'right';
      const dirSign = facing === 'left' ? -1 : 1;

      const isMoving = !options.staticPose && !isAir && (p.anim === 'walk' || p.anim === 'run' || p.anim === 'crouch_walk');
      const isRun = !options.staticPose && !isAir && p.anim === 'run';
      const airFactor = isAir ? Math.min(1, p.z / 52) : 0;

      let phaseL = 0, phaseR = 0, liftL = 0, liftR = 0;
      if (isAir) {
        phaseL = 0.65 * airFactor;
        phaseR = -0.55 * airFactor;
        liftL = 0.9 * airFactor;
        liftR = 0.45 * airFactor;
      } else if (isMoving) {
        phaseL = Math.sin(t);
        phaseR = Math.sin(t + Math.PI);
        liftL = Math.max(0, -Math.cos(t));
        liftR = Math.max(0, -Math.cos(t + Math.PI));
      }

      const stride = isAir ? 10 : (isRun ? 13 : (p.crouching ? 7 : 8.5));
      const bob = (options.staticPose || isAir) ? 0 : (isMoving ? Math.abs(Math.sin(t)) * (isRun ? 3.5 : 2) : Math.sin(t) * 0.8);
      const crouchDrop = crouch * 16;

      c.save();
      c.translate(screenX, screenY);
      c.scale(scaleVal, scaleVal);

      // Тень на подиуме (в мире тень рисуется отдельно на земле)
      if (options.drawFloorShadow) {
        const sg = c.createRadialGradient(0, 2, 2, 0, 2, 26);
        sg.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
        sg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        c.fillStyle = sg;
        c.beginPath();
        c.ellipse(0, 2, 26, 8, 0, 0, Math.PI * 2);
        c.fill();
      }

      const hipY = -36 + crouchDrop + bob;
      const shoulderY = -66 + crouchDrop * 0.85 + bob;
      const leanX = isSide ? dirSign * (isAir ? 3.5 : (isRun ? 4.5 : crouch * 3.5)) : 0;

      let footLX, footLY, footRX, footRY;
      if (isSide) {
        footLX = phaseL * stride * dirSign;
        footLY = -liftL * (isAir ? 8 : (isRun ? 7 : 4.5));
        footRX = phaseR * stride * dirSign;
        footRY = -liftR * (isAir ? 6 : (isRun ? 7 : 4.5));
      } else {
        footLX = -7.5;
        footLY = isAir ? -6 * airFactor : (phaseL * (stride * 0.45) - liftL * 4);
        footRX = 7.5;
        footRY = isAir ? -3 * airFactor : (phaseR * (stride * 0.45) - liftR * 4);
      }

      // Отрисовка стоп: кроссовки Adidas или босые ступни (если обувь снята)
      function drawFoot(x, y, sideMode) {
        c.save();
        c.translate(x, y);
        if (!outfit.shoes) {
          // Базовые босые ступни
          const fw = sideMode ? 14 : 9.5;
          const ox = sideMode ? dirSign * 2.5 : 0;
          c.fillStyle = p.appearance.skinTone;
          c.beginPath();
          c.roundRect(-fw * 0.5 + ox, -3, fw, 6.5, [3, 3, 2, 2]);
          c.fill();
          c.strokeStyle = p.appearance.skinShadow;
          c.lineWidth = 0.9;
          c.stroke();
          c.restore();
          return;
        }
        const w = sideMode ? 17 : 12;
        const h = 7.5;
        const ox = sideMode ? dirSign * 3 : 0;
        c.fillStyle = '#e2e8f0';
        c.beginPath();
        c.roundRect(-w * 0.5 + ox, -2, w, h, [2, 2, 3.5, 3.5]);
        c.fill();
        c.fillStyle = '#111827';
        c.beginPath();
        c.roundRect(-w * 0.48 + ox, -4.5, w * 0.96, h - 1.5, [4, 4, 1, 1]);
        c.fill();
        c.strokeStyle = '#f8fafc';
        c.lineWidth = 1.35;
        for (let i = -1; i <= 1; i++) {
          const sx = ox + i * 2.8;
          c.beginPath();
          c.moveTo(sx - 1, -3.5);
          c.lineTo(sx + 1, 1.5);
          c.stroke();
        }
        c.restore();
      }

      // Отрисовка ног: широкие джинсы бэгги или базовые ноги в нижнем белье (если штаны сняты)
      function drawLeg(hx, hy, fx, fy, sideMode) {
        c.save();
        if (!outfit.bottom) {
          // Базовые ноги (телесный цвет)
          c.strokeStyle = p.appearance.skinTone;
          c.lineWidth = sideMode ? 9.5 : 8.5;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(hx, hy + 4);
          c.lineTo(fx, fy - 2);
          c.stroke();
          c.restore();
          return;
        }
        const topW = sideMode ? 14 : 13.5;
        const botW = sideMode ? 18.5 : 16.5;
        const grad = c.createLinearGradient(hx - botW, hy, hx + botW, fy);
        grad.addColorStop(0, '#132238');
        grad.addColorStop(0.5, '#1b3152');
        grad.addColorStop(1, '#0f1b2e');
        c.fillStyle = grad;
        c.beginPath();
        c.moveTo(hx - topW * 0.5, hy);
        c.lineTo(hx + topW * 0.5, hy);
        c.quadraticCurveTo((hx + fx) * 0.5 + botW * 0.62, (hy + fy) * 0.55, fx + botW * 0.5, fy - 2);
        c.lineTo(fx - botW * 0.5, fy - 2);
        c.quadraticCurveTo((hx + fx) * 0.5 - botW * 0.62, (hy + fy) * 0.55, hx - topW * 0.5, hy);
        c.closePath();
        c.fill();
        c.strokeStyle = '#09111e';
        c.lineWidth = 1.1;
        c.stroke();
        c.restore();
      }

      // Дальняя рука при виде сбоку
      if (isSide) {
        const backSwing = isAir ? -9 * airFactor : phaseL * (isRun ? 14 : 8);
        c.strokeStyle = outfit.top ? '#181a1f' : p.appearance.skinShadow;
        c.lineWidth = outfit.top ? 8.5 : 6.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(leanX, shoulderY + 3);
        c.lineTo(leanX - backSwing * dirSign, shoulderY + (isAir ? 13 : 21));
        c.stroke();
      }

      // Ноги и обувь
      if (isSide) {
        drawFoot(footLX, footLY, true);
        drawLeg(0, hipY, footLX, footLY, true);
        drawFoot(footRX, footRY, true);
        drawLeg(0, hipY, footRX, footRY, true);
      } else {
        drawFoot(footLX, footLY, false);
        drawFoot(footRX, footRY, false);
        drawLeg(-6.5, hipY, footLX, footLY, false);
        drawLeg(6.5, hipY, footRX, footRY, false);
      }

      // Нижнее бельё (боксеры / спортивный комплект), когда снят низ
      if (!outfit.bottom) {
        const uwW = isSide ? 18 : 24;
        c.fillStyle = '#1e293b';
        c.beginPath();
        c.roundRect(leanX - uwW * 0.5, hipY - 3, uwW, 13, [3, 3, 5, 5]);
        c.fill();
        c.fillStyle = '#38bdf8';
        c.fillRect(leanX - uwW * 0.5, hipY - 3, uwW, 2.2);
      }

      // Торс: худи «Золотой мост» или базовый голый торс (когда снят верх)
      const torsoW = outfit.top ? (isSide ? 22 : 31) : (isSide ? 18 : 25);
      const torsoH = (hipY - shoulderY) + (outfit.top ? 7 : 2);

      if (outfit.top) {
        const hoodieGrad = c.createLinearGradient(-torsoW * 0.5, shoulderY, torsoW * 0.5, hipY);
        hoodieGrad.addColorStop(0, '#2a2d34');
        hoodieGrad.addColorStop(0.5, '#1d2026');
        hoodieGrad.addColorStop(1, '#121418');
        c.fillStyle = hoodieGrad;
        c.beginPath();
        c.roundRect(leanX - torsoW * 0.5, shoulderY, torsoW, torsoH, [10, 10, 5, 5]);
        c.fill();
        c.strokeStyle = '#090a0d';
        c.lineWidth = 1.2;
        c.stroke();

        // Капюшон
        c.fillStyle = '#16181d';
        c.beginPath();
        if (facing === 'up') c.roundRect(leanX - 11, shoulderY - 3, 22, 14, 7);
        else if (isSide) c.ellipse(leanX - dirSign * 7, shoulderY + 4, 7, 8, 0, 0, Math.PI * 2);
        else c.roundRect(leanX - 10, shoulderY - 1, 20, 6, 3);
        c.fill();

        // Принт Золотого моста + ВЛАДИВОСТОК
        if (!isSide) {
          c.save();
          c.translate(leanX, shoulderY + torsoH * 0.44);
          const pw = torsoW * 0.9, ph = torsoH * 0.65;
          const p1 = -pw * 0.22, p2 = pw * 0.22, topY = -ph * 0.28, deckY = ph * 0.08;
          c.strokeStyle = '#fbbf24';
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(p1 - 3, deckY); c.lineTo(p1, topY); c.lineTo(p1 + 3, deckY);
          c.moveTo(p2 - 3, deckY); c.lineTo(p2, topY); c.lineTo(p2 + 3, deckY);
          c.moveTo(-pw * 0.42, deckY); c.lineTo(pw * 0.42, deckY);
          c.stroke();
          c.fillStyle = '#f8fafc';
          c.font = '900 4.3px "Arial Black", Impact, sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'top';
          c.fillText('ВЛАДИВОСТОК', 0, deckY + 2.5);
          c.restore();
        }
      } else {
        // Базовый голый торс (анатомия плеч и груди)
        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.roundRect(leanX - torsoW * 0.5, shoulderY, torsoW, torsoH, [8, 8, 4, 4]);
        c.fill();
        c.strokeStyle = p.appearance.skinShadow;
        c.lineWidth = 1;
        c.stroke();
        if (!isSide && facing === 'down') {
          c.beginPath();
          c.moveTo(leanX - 6, shoulderY + 11);
          c.quadraticCurveTo(leanX - 3, shoulderY + 13, leanX, shoulderY + 11);
          c.quadraticCurveTo(leanX + 3, shoulderY + 13, leanX + 6, shoulderY + 11);
          c.stroke();
        }
      }

      // Бронежилет (если надет)
      if (outfit.armor) {
        c.fillStyle = '#1e3a5f';
        c.beginPath();
        c.roundRect(leanX - torsoW * 0.46, shoulderY + 4, torsoW * 0.92, torsoH * 0.68, 5);
        c.fill();
        c.strokeStyle = '#60a5fa';
        c.lineWidth = 1;
        c.stroke();
      }

      // Руки
      const armColor = outfit.top ? '#22252b' : p.appearance.skinTone;
      const armWidth = outfit.top ? 8.5 : 6.5;
      if (!isSide) {
        const armL = isAir ? -16 * airFactor : phaseR * (isRun ? 6 : 3.5);
        const armR = isAir ? -16 * airFactor : phaseL * (isRun ? 6 : 3.5);
        c.strokeStyle = armColor;
        c.lineWidth = armWidth;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-torsoW * 0.5 + 1, shoulderY + 4);
        c.lineTo(-torsoW * 0.5 - (isAir ? 6 : 3), shoulderY + 21 + armL);
        c.moveTo(torsoW * 0.5 - 1, shoulderY + 4);
        c.lineTo(torsoW * 0.5 + (isAir ? 6 : 3), shoulderY + 21 + armR);
        c.stroke();
        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.arc(-torsoW * 0.5 - (isAir ? 6 : 3), shoulderY + 23 + armL, 3.2, 0, Math.PI * 2);
        c.arc(torsoW * 0.5 + (isAir ? 6 : 3), shoulderY + 23 + armR, 3.2, 0, Math.PI * 2);
        c.fill();
      } else {
        const frontSwing = isAir ? 11 * airFactor : phaseR * (isRun ? 14 : 8);
        const handY = shoulderY + (isAir ? 11 : 21);
        c.strokeStyle = armColor;
        c.lineWidth = armWidth + 0.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(leanX, shoulderY + 4);
        c.lineTo(leanX + frontSwing * dirSign, handY);
        c.stroke();
        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.arc(leanX + frontSwing * dirSign, handY + 2, 3.3, 0, Math.PI * 2);
        c.fill();
      }

      // Голова, волосы, маска, очки, кепка
      const headX = leanX + (isSide ? dirSign * 1.5 : 0);
      const headY = shoulderY - 11;
      c.fillStyle = p.appearance.skinShadow;
      c.fillRect(headX - 3.5, shoulderY - 4, 7, 6);
      c.fillStyle = p.appearance.skinTone;
      c.beginPath();
      c.arc(headX, headY, 9.5, 0, Math.PI * 2);
      c.fill();

      // Балаклава / Маска
      if (outfit.mask) {
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.arc(headX, headY, 9.8, 0, Math.PI * 2);
        c.fill();
      }

      if (facing === 'down') {
        c.fillStyle = outfit.mask ? '#f8fafc' : '#1e293b';
        c.beginPath();
        c.arc(headX - 3.2, headY + 0.5, 1.15, 0, Math.PI * 2);
        c.arc(headX + 3.2, headY + 0.5, 1.15, 0, Math.PI * 2);
        c.fill();
      } else if (isSide) {
        c.fillStyle = outfit.mask ? '#f8fafc' : '#1e293b';
        c.beginPath();
        c.arc(headX + dirSign * 5.2, headY + 0.2, 1.15, 0, Math.PI * 2);
        c.fill();
      }

      // Очки
      if (outfit.glasses && facing === 'down') {
        c.fillStyle = 'rgba(15, 23, 42, 0.85)';
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 0.9;
        c.beginPath();
        c.roundRect(headX - 6.5, headY - 1.5, 5.5, 3.5, 1.5);
        c.roundRect(headX + 1, headY - 1.5, 5.5, 3.5, 1.5);
        c.fill();
        c.stroke();
      }

      // Волосы (если нет балаклавы)
      if (!outfit.mask) {
        c.fillStyle = p.appearance.hairColor;
        c.beginPath();
        if (facing === 'up') c.arc(headX, headY - 0.5, 10.2, 0, Math.PI * 2);
        else if (isSide) {
          c.arc(headX - dirSign * 1.2, headY - 2, 10, Math.PI * 0.65, Math.PI * 2.15);
          c.lineTo(headX - dirSign * 6, headY + 5);
          c.closePath();
        } else {
          c.arc(headX, headY - 2.2, 10.1, Math.PI * 0.92, Math.PI * 2.08);
          c.quadraticCurveTo(headX, headY - 4.5, headX - 9.8, headY - 1);
        }
        c.fill();
      }

      // Головной убор (кепка)
      if (outfit.head) {
        c.fillStyle = '#111827';
        c.beginPath();
        c.arc(headX, headY - 3.5, 10.3, Math.PI, Math.PI * 2);
        c.fill();
        if (facing === 'down') {
          c.fillStyle = '#1e293b';
          c.fillRect(headX - 7, headY - 4.5, 14, 2.5);
        } else if (isSide) {
          c.fillStyle = '#1e293b';
          c.fillRect(headX + (dirSign > 0 ? 0 : -13), headY - 4.5, 13, 2.5);
        }
      }

      c.restore();
    };

    // Переключаем мировой рендер персонажа на единую модель (чтобы снятая одежда сразу меняла игрока и в мире!)
    const prevDrawChar = VL.drawCharacter;
    VL.drawCharacter = function (c, p) {
      if (!p) return;
      const isAir = p.z > 0.5;
      const scrGround = VL.worldToScreen(p.x, p.y, 0);
      const scr = VL.worldToScreen(p.x, p.y, p.z);
      const s = scr.scale * 1.18;
      const crouch = isAir ? 0 : (p.crouchBlend || 0);
      const airFactor = isAir ? Math.min(1, p.z / 52) : 0;

      // Тень на земле
      c.save();
      c.translate(scrGround.x, scrGround.y);
      c.scale(s, s);
      const shadowW = Math.max(12, 22 + crouch * 4 - airFactor * 8);
      const shadowAlpha = Math.max(0.22, 0.52 - airFactor * 0.25);
      const shadowGrad = c.createRadialGradient(0, 0, 2, 0, 0, shadowW);
      shadowGrad.addColorStop(0, `rgba(5, 8, 14, ${shadowAlpha.toFixed(2)})`);
      shadowGrad.addColorStop(1, 'rgba(5, 8, 14, 0)');
      c.fillStyle = shadowGrad;
      c.beginPath();
      c.ellipse(0, 2, shadowW, Math.max(4.5, 8.5 - airFactor * 3), 0, 0, Math.PI * 2);
      c.fill();
      c.restore();

      VL.renderCharacterModel(c, p, scr.x, scr.y, s, { drawFloorShadow: false });

      if (typeof VL.drawCharacterNametag === 'function') {
        const headY = -77 + crouch * 13.6;
        VL.drawCharacterNametag(c, p, scr.x, scr.y + (headY - 12) * s, scr.scale);
      }
    };
    const RIGHT_SLOTS = [
      { key: 'head', label: 'Головной убор', emptySvg: '<svg viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="1.8"><path d="M4 14a8 8 0 0 1 16 0v2H4v-2z"/></svg>' },
      { key: 'mask', label: 'Маска', emptySvg: '<svg viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M8 10h2M14 10h2"/></svg>' },
      { key: 'glasses', label: 'Очки', emptySvg: '<svg viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="1.8"><circle cx="7" cy="12" r="4"/><circle cx="17" cy="12" r="4"/><path d="M11 12h2"/></svg>' },
      { key: 'top', label: 'Верх', emptySvg: '<svg viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="1.8"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>' },
      { key: 'bottom', label: 'Низ', emptySvg: '<svg viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="1.8"><path d="M6 3h12l2 18h-5l-3-11-3 11H4L6 3z"/></svg>' },
      { key: 'shoes', label: 'Обувь', emptySvg: '<svg viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="1.8"><path d="M3 16h18v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3z"/></svg>' }
    ];

    const BOTTOM_SLOTS = [
      { key: 'bag', label: 'Рюкзак', emptySvg: '<svg viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="1.8"><rect x="5" y="7" width="14" height="14" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>' },
      { key: 'armor', label: 'Бронежилет', emptySvg: '<svg viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' },
      { key: 'accessory', label: 'Аксессуар', emptySvg: '<svg viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="1.8"><circle cx="12" cy="12" r="7"/><polyline points="12 9 12 12 14 14"/></svg>' }
    ];

    const cmOverlay = document.createElement('div');
    cmOverlay.id = 'vl-clothes-overlay';
    cmOverlay.innerHTML = `
      <div class="vl-clothes-stage">
        <div class="vl-cm-top">
          <div class="vl-cm-title">Меню одежды и внешности</div>
          <button id="vl-cm-close" class="vl-cm-close" title="Закрыть [ESC]">✕</button>
        </div>

        <div class="vl-cm-body">
          <!-- Левый столбец показателей -->
          <div id="vl-cm-vitals" class="vl-cm-vitals"></div>

          <!-- Центральный подиум персонажа -->
          <div class="vl-cm-preview">
            <canvas id="vl-cm-canvas" width="280" height="330" style="width:280px;height:330px;"></canvas>
            <div style="font-size:11px;color:#94a3b8;font-weight:700;margin-top:4px;">Нажмите ЛКМ на вещь справа, чтобы снять её в инвентарь</div>
          </div>

          <!-- Правый столбец слотов -->
          <div id="vl-cm-right" class="vl-cm-right-slots"></div>
        </div>

        <!-- Нижние слоты: Скин + Рюкзак + Бронежилет + Аксессуар -->
        <div id="vl-cm-bottom" class="vl-cm-bottom-slots"></div>
      </div>
    `;
    document.body.appendChild(cmOverlay);

    const unequipPop = document.createElement('div');
    unequipPop.id = 'vl-eq-unequip-pop';
    document.body.appendChild(unequipPop);

    const cmCanvas = document.getElementById('vl-cm-canvas');
    const cmCtx = cmCanvas.getContext('2d');
    const vitalsEl = document.getElementById('vl-cm-vitals');
    const rightEl = document.getElementById('vl-cm-right');
    const bottomEl = document.getElementById('vl-cm-bottom');
    VL.clothesMenu = {
      isOpen: false,

      open: function () {
        if (this.isOpen) return;
        this.isOpen = true;
        VL.state.uiFocusCount++;
        cmOverlay.classList.add('open');
        this.render();
      },

      close: function () {
        if (!this.isOpen) return;
        this.isOpen = false;
        unequipPop.classList.remove('open');
        cmOverlay.classList.remove('open');
        VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
      },

      unequipSlot: function (slotKey) {
        const itemId = VL.player.outfit[slotKey];
        if (!itemId) return;

        if (VL.inventory && typeof VL.inventory.addItem === 'function') {
          const added = VL.inventory.addItem(itemId, 1);
          if (!added) return; // Если инвентарь переполнен (50/50) — не снимаем
        }

        const itemObj = VL.itemCatalog ? VL.itemCatalog[itemId] : null;
        VL.player.outfit[slotKey] = null;
        if (slotKey === 'mask') VL.player.inMask = false;
        if (slotKey === 'armor') VL.player.armor = 0;

        if (typeof VL.addChatMessage === 'function') {
          VL.addChatMessage(`${VL.player.name} снял «${itemObj ? itemObj.name : itemId}» в инвентарь.`, '#d8b4fe');
        }
        this.render();
      },

      render: function () {
        const p = VL.player;
        // 1. Левый столбец круговых показателей
        const stats = [
          { label: 'Здоровье', val: Math.round(p.hp), color: '#ef4444' },
          { label: 'Броня', val: Math.round(p.armor || 0), color: '#3b82f6' },
          { label: 'Сытость', val: Math.round(p.hunger || 100), color: '#f59e0b' },
          { label: 'Бодрость', val: Math.round(p.vigour || 100), color: '#38bdf8' },
          { label: 'Розыск', val: `${p.wanted || 0}/10`, color: '#ff2a4b' }
        ];
        vitalsEl.innerHTML = stats.map(st => `
          <div class="vl-cm-vital-item">
            <div class="vl-cm-vital-ring" style="border-color:${st.color}55;box-shadow:0 0 10px ${st.color}33;">
              <span style="width:10px;height:10px;border-radius:50%;background:${st.color};"></span>
            </div>
            <div class="vl-cm-vital-info">
              <span class="vl-cm-vital-lbl">${st.label}</span>
              <span class="vl-cm-vital-val">${st.val}</span>
            </div>
          </div>
        `).join('');

        // 2. Правый столбец слотов
        rightEl.innerHTML = '';
        RIGHT_SLOTS.forEach(sCfg => {
          rightEl.appendChild(createEquipSlotElement(sCfg));
        });

        // 3. Нижний ряд (Скин + доп. слоты)
        bottomEl.innerHTML = `
          <div class="vl-skin-card">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
            <div>
              <div style="font-size:10px;color:#38bdf8;font-weight:800;">СКИН ID #${p.skinInfo.id}</div>
              <div style="font-size:12px;color:#f8fafc;font-weight:800;">${p.skinInfo.name}</div>
            </div>
          </div>
        `;
        BOTTOM_SLOTS.forEach(sCfg => {
          bottomEl.appendChild(createEquipSlotElement(sCfg));
        });

        // 4. Отрисовка живого персонажа в реальном времени на подиуме
        cmCtx.clearRect(0, 0, cmCanvas.width, cmCanvas.height);
        VL.renderCharacterModel(cmCtx, p, cmCanvas.width * 0.5, cmCanvas.height - 28, 2.85, {
          staticPose: true,
          forceFacing: 'down',
          drawFloorShadow: true
        });
      }
    };

    function createEquipSlotElement(sCfg) {
      const equippedId = VL.player.outfit[sCfg.key];
      const itemObj = equippedId && VL.itemCatalog ? VL.itemCatalog[equippedId] : null;
      const el = document.createElement('div');
      el.className = 'vl-eq-slot' + (itemObj ? ' filled' : '');
      el.title = itemObj ? `${itemObj.name} (ЛКМ — снять)` : `${sCfg.label} (пусто)`;
      el.innerHTML = `
        <div class="vl-eq-slot-icon">${itemObj ? itemObj.svg : sCfg.emptySvg}</div>
        <div class="vl-eq-slot-label">${itemObj ? itemObj.name : sCfg.label}</div>
      `;

      if (itemObj) {
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          unequipPop.innerHTML = `
            <div style="font-size:10.5px;font-weight:800;color:#cbd5e1;padding:2px 4px;">${itemObj.name}</div>
            <button id="vl-do-unequip" class="vl-unequip-btn">Снять</button>
          `;
          unequipPop.style.left = `${Math.min(window.innerWidth - 170, e.clientX + 6)}px`;
          unequipPop.style.top = `${Math.min(window.innerHeight - 90, e.clientY + 6)}px`;
          unequipPop.classList.add('open');

          document.getElementById('vl-do-unequip').onclick = () => {
            unequipPop.classList.remove('open');
            VL.clothesMenu.unequipSlot(sCfg.key);
          };
        });
      }
      return el;
    }

    // Обработка события надевания предмета из Инвентаря
    VL.on('inventory:equipRequest', ({ slotIdx, item }) => {
      if (!item || !item.equipSlot) return;
      const slotKey = item.equipSlot;
      const prevId = VL.player.outfit[slotKey];

      VL.player.outfit[slotKey] = item.id;
      if (slotKey === 'mask') VL.player.inMask = true;
      if (slotKey === 'armor') VL.player.armor = item.armorValue || 50;

      VL.inventory.removeSlot(slotIdx, 1);
      if (prevId && VL.itemCatalog[prevId]) {
        VL.inventory.addItem(prevId, 1);
      }

      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`${VL.player.name} надел «${item.name}».`, '#d8b4fe');
      }
      if (VL.clothesMenu.isOpen) VL.clothesMenu.render();
    });
    document.getElementById('vl-cm-close').onclick = () => VL.clothesMenu.close();
    cmOverlay.addEventListener('click', (e) => {
      unequipPop.classList.remove('open');
      if (e.target === cmOverlay) VL.clothesMenu.close();
    });

    if (VL.radial && typeof VL.radial.onAction === 'function') {
      VL.radial.onAction('clothes', () => VL.clothesMenu.open());
    }

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && VL.clothesMenu.isOpen) {
        e.stopImmediatePropagation();
        VL.clothesMenu.close();
      }
    }, true);
  });
})();
