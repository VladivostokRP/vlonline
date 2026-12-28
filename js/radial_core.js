(function () {
  'use strict';

  VL.registerModule('radial_core', function (VL) {
    // 1. ФИКС АНИМАЦИИ ПРЫЖКА: сохраняем полную детализацию персонажа в воздухе
    VL.drawCharacter = function (c, p) {
      if (!p) return;
      const isAir = p.z > 0.5;
      const scrGround = VL.worldToScreen(p.x, p.y, 0);
      const scr = VL.worldToScreen(p.x, p.y, p.z);
      const s = scr.scale * 1.18;
      const t = p.animTime;
      const crouch = isAir ? 0 : (p.crouchBlend || 0);
      const isSide = p.facing === 'left' || p.facing === 'right';
      const dirSign = p.facing === 'left' ? -1 : 1;

      const isMoving = !isAir && (p.anim === 'walk' || p.anim === 'run' || p.anim === 'crouch_walk');
      const isRun = !isAir && p.anim === 'run';
      const airFactor = isAir ? Math.min(1, p.z / 52) : 0;

      // Тень всегда остаётся на земле (Y=0) и плавно уменьшается при прыжке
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

      // Фазы ног и рук (на земле — шаг/бег, в воздухе — динамичная фаза прыжка)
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
      const bob = isAir ? 0 : (isMoving ? Math.abs(Math.sin(t)) * (isRun ? 3.5 : 2) : Math.sin(t) * 0.8);
      const crouchDrop = crouch * 16;

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);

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

      function drawShoe(x, y, sideMode) {
        c.save();
        c.translate(x, y);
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

      function drawBaggy(hx, hy, fx, fy, sideMode) {
        c.save();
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

        c.strokeStyle = 'rgba(96, 165, 250, 0.22)';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(fx - botW * 0.35, fy - 6);
        c.quadraticCurveTo(fx, fy - 4, fx + botW * 0.35, fy - 6.5);
        c.stroke();
        c.restore();
      }

      if (isSide) {
        const backSwing = isAir ? -9 * airFactor : phaseL * (isRun ? 14 : 8);
        c.strokeStyle = '#181a1f';
        c.lineWidth = 8.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(leanX, shoulderY + 3);
        c.lineTo(leanX - backSwing * dirSign, shoulderY + (isAir ? 13 : 21));
        c.stroke();
      }

      if (isSide) {
        drawShoe(footLX, footLY, true);
        drawBaggy(0, hipY, footLX, footLY, true);
        drawShoe(footRX, footRY, true);
        drawBaggy(0, hipY, footRX, footRY, true);
      } else {
        drawShoe(footLX, footLY, false);
        drawShoe(footRX, footRY, false);
        drawBaggy(-6.5, hipY, footLX, footLY, false);
        drawBaggy(6.5, hipY, footRX, footRY, false);
      }

      const torsoW = isSide ? 22 : 31;
      const torsoH = (hipY - shoulderY) + 7;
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

      c.fillStyle = '#16181d';
      c.beginPath();
      if (p.facing === 'up') c.roundRect(leanX - 11, shoulderY - 3, 22, 14, 7);
      else if (isSide) c.ellipse(leanX - dirSign * 7, shoulderY + 4, 7, 8, 0, 0, Math.PI * 2);
      else c.roundRect(leanX - 10, shoulderY - 1, 20, 6, 3);
      c.fill();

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

      if (!isSide) {
        const armL = isAir ? -16 * airFactor : phaseR * (isRun ? 6 : 3.5);
        const armR = isAir ? -16 * airFactor : phaseL * (isRun ? 6 : 3.5);
        c.strokeStyle = '#22252b';
        c.lineWidth = 8.5;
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
        c.strokeStyle = '#24272e';
        c.lineWidth = 9;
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

      const headX = leanX + (isSide ? dirSign * 1.5 : 0);
      const headY = shoulderY - 11;
      c.fillStyle = p.appearance.skinShadow;
      c.fillRect(headX - 3.5, shoulderY - 4, 7, 6);
      c.fillStyle = p.appearance.skinTone;
      c.beginPath();
      c.arc(headX, headY, 9.5, 0, Math.PI * 2);
      c.fill();

      if (p.facing === 'down') {
        c.fillStyle = '#1e293b';
        c.beginPath();
        c.arc(headX - 3.2, headY + 0.5, 1.15, 0, Math.PI * 2);
        c.arc(headX + 3.2, headY + 0.5, 1.15, 0, Math.PI * 2);
        c.fill();
      } else if (isSide) {
        c.fillStyle = '#1e293b';
        c.beginPath();
        c.arc(headX + dirSign * 5.2, headY + 0.2, 1.15, 0, Math.PI * 2);
        c.fill();
      }

      c.fillStyle = p.appearance.hairColor;
      c.beginPath();
      if (p.facing === 'up') c.arc(headX, headY - 0.5, 10.2, 0, Math.PI * 2);
      else if (isSide) {
        c.arc(headX - dirSign * 1.2, headY - 2, 10, Math.PI * 0.65, Math.PI * 2.15);
        c.lineTo(headX - dirSign * 6, headY + 5);
        c.closePath();
      } else {
        c.arc(headX, headY - 2.2, 10.1, Math.PI * 0.92, Math.PI * 2.08);
        c.quadraticCurveTo(headX, headY - 4.5, headX - 9.8, headY - 1);
      }
      c.fill();

      c.strokeStyle = p.appearance.hairHighlight;
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(headX, headY - 3, 7, Math.PI * 1.2, Math.PI * 1.75);
      c.stroke();

      c.restore();

      if (typeof VL.drawCharacterNametag === 'function') {
        const topOfHeadScreenY = scr.y + (headY - 12) * s;
        VL.drawCharacterNametag(c, p, scr.x, topOfHeadScreenY, scr.scale);
      }
    };
    const radStyle = document.createElement('style');
    radStyle.textContent = `
      #vl-radial-overlay {
        position: fixed; inset: 0; z-index: 420;
        display: flex; align-items: center; justify-content: center;
        background: radial-gradient(circle, rgba(8,12,20,0.45), rgba(5,8,15,0.72));
        backdrop-filter: blur(4px);
        opacity: 0; pointer-events: none;
        transition: opacity 0.24s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #vl-radial-overlay.open { opacity: 1; pointer-events: auto; }

      .vl-radial-stage {
        position: relative; width: 460px; height: 460px;
        transform: scale(0.84); opacity: 0;
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
      }
      #vl-radial-overlay.open .vl-radial-stage { transform: scale(1); opacity: 1; }

      .vl-rad-slice {
        cursor: pointer;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), filter 0.22s ease;
        transform-origin: 230px 230px;
      }
      .vl-rad-icon-wrap {
        position: absolute; width: 42px; height: 42px; margin: -21px 0 0 -21px;
        display: flex; align-items: center; justify-content: center;
        pointer-events: none; color: #f8fafc;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
        filter: drop-shadow(0 2px 5px rgba(0,0,0,0.65));
      }

      .vl-rad-center {
        position: absolute; left: 50%; top: 50%; width: 176px; height: 176px;
        margin: -88px 0 0 -88px; border-radius: 50%;
        background: radial-gradient(circle at 30% 25%, rgba(30, 36, 48, 0.96), rgba(14, 18, 26, 0.98));
        border: 1.5px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 10px 32px rgba(0, 0, 0, 0.65), inset 0 0 20px rgba(255, 255, 255, 0.04);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        text-align: center; padding: 14px; cursor: pointer;
        transition: transform 0.18s ease, border-color 0.2s ease;
      }
      .vl-rad-center:hover { border-color: rgba(56, 189, 248, 0.45); }
      .vl-rad-kicker {
        font-size: 9.5px; font-weight: 800; letter-spacing: 1.4px;
        color: #94a3b8; text-transform: uppercase; margin-bottom: 5px;
      }
      .vl-rad-title {
        font-size: 16px; font-weight: 800; color: #ffffff;
        line-height: 1.2; min-height: 20px; transition: opacity 0.15s ease;
      }
      .vl-rad-controls {
        display: flex; flex-direction: column; gap: 4px; margin-top: 12px;
      }
      .vl-rad-hint-line {
        display: flex; align-items: center; justify-content: center; gap: 6px;
        font-size: 10px; font-weight: 700; color: #cbd5e1;
      }
      .vl-rad-pill {
        padding: 1.5px 6px; border-radius: 4px;
        background: rgba(255, 255, 255, 0.12); border: 1px solid rgba(255, 255, 255, 0.18);
        font-size: 9px; font-weight: 900; color: #f8fafc;
      }
    `;
    document.head.appendChild(radStyle);

    const ROOT_ITEMS = [
      {
        id: 'phone',
        label: 'Телефон',
        grad: ['#38bdf8', '#2563eb'],
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01"/></svg>'
      },
      {
        id: 'documents',
        label: 'Документы',
        grad: ['#fbbf24', '#d97706'],
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>'
      },
      {
        id: 'fraction',
        label: 'Фракция',
        grad: ['#818cf8', '#4f46e5'],
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
      },
      {
        id: 'inventory',
        label: 'Инвентарь',
        grad: ['#34d399', '#059669'],
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7V6a6 6 0 0 1 12 0v1"/><rect x="4" y="7" width="16" height="14" rx="3"/><path d="M9 12h6"/></svg>'
      },
      {
        id: 'garage',
        label: 'Гараж',
        grad: ['#fb923c', '#ea580c'],
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>'
      },
      {
        id: 'animations',
        label: 'Анимации',
        grad: ['#c084fc', '#7e22ce'],
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="m9 20 3-6 3 6"/><path d="m6 8 6 2 6-2"/><path d="M12 10v4"/></svg>'
      },
      {
        id: 'interaction',
        label: 'Взаимодействие',
        grad: ['#f472b6', '#db2777'],
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
      },
      {
        id: 'clothes',
        label: 'Меню одежды',
        grad: ['#2dd4bf', '#0d9488'],
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>'
      }
    ];
    const overlay = document.createElement('div');
    overlay.id = 'vl-radial-overlay';
    overlay.innerHTML = `
      <div id="vl-radial-stage" class="vl-radial-stage">
        <svg id="vl-radial-svg" width="460" height="460" viewBox="0 0 460 460" style="overflow:visible;"></svg>
        <div id="vl-radial-icons" style="position:absolute;inset:0;pointer-events:none;"></div>
        <div id="vl-rad-center" class="vl-rad-center">
          <div id="vl-rad-kicker" class="vl-rad-kicker">ДЕЙСТВИЕ</div>
          <div id="vl-rad-title" class="vl-rad-title">Выберите пункт</div>
          <div class="vl-rad-controls">
            <div class="vl-rad-hint-line"><span class="vl-rad-pill">ЛКМ</span><span>Выбрать</span></div>
            <div class="vl-rad-hint-line"><span class="vl-rad-pill">ПКМ</span><span id="vl-rad-back-label">Закрыть</span></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const stageEl = document.getElementById('vl-radial-stage');
    const svgEl = document.getElementById('vl-radial-svg');
    const iconsEl = document.getElementById('vl-radial-icons');
    const titleEl = document.getElementById('vl-rad-title');
    const kickerEl = document.getElementById('vl-rad-kicker');
    const backLabelEl = document.getElementById('vl-rad-back-label');

    VL.radial = {
      isOpen: false,
      menuStack: [],
      submenus: {},
      handlers: {},
      activeIndex: -1,

      registerSubmenu: function (parentId, items) {
        this.submenus[parentId] = items;
      },

      onAction: function (itemId, fn) {
        if (!this.handlers[itemId]) this.handlers[itemId] = [];
        this.handlers[itemId].push(fn);
      },

      open: function (items = ROOT_ITEMS, title = 'ДЕЙСТВИЕ') {
        if (!this.isOpen) {
          this.isOpen = true;
          VL.state.uiFocusCount++;
          overlay.classList.add('open');
        }
        this.menuStack = [{ items, title }];
        this.renderCurrentLevel();
      },

      pushLevel: function (items, title) {
        this.menuStack.push({ items, title });
        stageEl.style.transform = 'scale(0.93)';
        setTimeout(() => {
          this.renderCurrentLevel();
          stageEl.style.transform = 'scale(1)';
        }, 90);
      },

      popLevel: function () {
        if (this.menuStack.length > 1) {
          this.menuStack.pop();
          stageEl.style.transform = 'scale(0.93)';
          setTimeout(() => {
            this.renderCurrentLevel();
            stageEl.style.transform = 'scale(1)';
          }, 90);
        } else {
          this.close();
        }
      },

      close: function () {
        if (!this.isOpen) return;
        this.isOpen = false;
        this.menuStack = [];
        this.activeIndex = -1;
        overlay.classList.remove('open');
        VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
      }
    };
    function polarToCartesian(cx, cy, r, angleDeg) {
      const rad = ((angleDeg - 90) * Math.PI) / 180;
      return {
        x: cx + r * Math.cos(rad),
        y: cy + r * Math.sin(rad)
      };
    }

    function buildSectorPath(cx, cy, rIn, rOut, startAngle, endAngle) {
      const p1 = polarToCartesian(cx, cy, rOut, startAngle);
      const p2 = polarToCartesian(cx, cy, rOut, endAngle);
      const p3 = polarToCartesian(cx, cy, rIn, endAngle);
      const p4 = polarToCartesian(cx, cy, rIn, startAngle);
      const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
      return [
        `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
        `A ${rOut} ${rOut} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
        `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
        `A ${rIn} ${rIn} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
        'Z'
      ].join(' ');
    }

    VL.radial.renderCurrentLevel = function () {
      const current = this.menuStack[this.menuStack.length - 1];
      if (!current) return;
      const items = typeof current.items === 'function' ? current.items() : current.items;
      const count = items.length;
      const cx = 230, cy = 230;
      const rIn = 96, rOut = 204;
      const step = 360 / count;
      const gapDeg = count > 1 ? 2.4 : 0;

      kickerEl.textContent = current.title;
      titleEl.textContent = items[0] ? items[0].label : 'Выберите пункт';
      backLabelEl.textContent = this.menuStack.length > 1 ? 'Назад' : 'Закрыть';

      let defsHtml = '<defs>';
      let pathsHtml = '';
      iconsEl.innerHTML = '';

      items.forEach((item, idx) => {
        const midAngle = idx * step;
        const startA = midAngle - step * 0.5 + gapDeg * 0.5;
        const endA = midAngle + step * 0.5 - gapDeg * 0.5;
        const gId = `vl-rad-grad-${idx}`;
        const c1 = (item.grad && item.grad[0]) || '#38bdf8';
        const c2 = (item.grad && item.grad[1]) || '#0284c7';

        defsHtml += `
          <linearGradient id="${gId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${c1}" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="${c2}" stop-opacity="0.95"/>
          </linearGradient>
        `;

        const d = buildSectorPath(cx, cy, rIn, rOut, startA, endA);
        pathsHtml += `
          <path class="vl-rad-slice" data-idx="${idx}" d="${d}"
            fill="rgba(18, 22, 31, 0.84)" stroke="rgba(255, 255, 255, 0.12)" stroke-width="1.2" />
        `;

        const iconPos = polarToCartesian(cx, cy, (rIn + rOut) * 0.5, midAngle);
        const iconDiv = document.createElement('div');
        iconDiv.className = 'vl-rad-icon-wrap';
        iconDiv.dataset.idx = idx;
        iconDiv.style.left = `${iconPos.x}px`;
        iconDiv.style.top = `${iconPos.y}px`;
        iconDiv.innerHTML = item.svg || '';
        iconsEl.appendChild(iconDiv);
      });

      defsHtml += '</defs>';
      svgEl.innerHTML = defsHtml + pathsHtml;

      const slices = svgEl.querySelectorAll('.vl-rad-slice');
      const iconWraps = iconsEl.querySelectorAll('.vl-rad-icon-wrap');

      const highlightSlice = (hoverIdx) => {
        this.activeIndex = hoverIdx;
        slices.forEach((sl, i) => {
          const ic = iconWraps[i];
          const midAngle = i * step;
          const offset = polarToCartesian(0, 0, 12, midAngle);
          if (i === hoverIdx) {
            sl.setAttribute('fill', `url(#vl-rad-grad-${i})`);
            sl.setAttribute('stroke', 'rgba(255, 255, 255, 0.55)');
            sl.style.transform = `translate(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px)`;
            sl.style.filter = 'drop-shadow(0 6px 18px rgba(0, 0, 0, 0.55))';
            if (ic) ic.style.transform = `translate(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px) scale(1.12)`;
            titleEl.textContent = items[i].label;
          } else {
            sl.setAttribute('fill', 'rgba(18, 22, 31, 0.84)');
            sl.setAttribute('stroke', 'rgba(255, 255, 255, 0.12)');
            sl.style.transform = 'translate(0px, 0px)';
            sl.style.filter = 'none';
            if (ic) ic.style.transform = 'translate(0px, 0px) scale(1)';
          }
        });
      };

      slices.forEach((sl, idx) => {
        sl.addEventListener('pointerenter', () => highlightSlice(idx));
        sl.addEventListener('click', (e) => {
          e.stopPropagation();
          selectRadialItem(items[idx]);
        });
      });

      highlightSlice(0);
    };
    function selectRadialItem(item) {
      if (!item) return;
      const sub = VL.radial.submenus[item.id];
      const subItems = typeof sub === 'function' ? sub() : sub;
      if (Array.isArray(subItems) && subItems.length > 0) {
        VL.radial.pushLevel(subItems, item.label.toUpperCase());
        return;
      }

      if (typeof item.action === 'function') {
        VL.radial.close();
        item.action(item);
        VL.emit('radial:select', item);
        return;
      }

      VL.radial.close();

      const list = VL.radial.handlers[item.id];
      if (Array.isArray(list) && list.length > 0) {
        list.forEach(fn => fn(item));
      } else {
        if (typeof VL.addChatMessage === 'function') {
          VL.addChatMessage(`[Меню] Раздел «${item.label}» подготовлен к подключению модуля.`, '#38bdf8');
        }
      }
      VL.emit('radial:select', item);
    }

    overlay.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (VL.radial.isOpen) VL.radial.popLevel();
    });

    document.getElementById('vl-rad-center').addEventListener('click', (e) => {
      e.stopPropagation();
      VL.radial.popLevel();
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) VL.radial.close();
    });

    VL.on('input:keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyR') {
        e.preventDefault();
        if (VL.radial.isOpen) VL.radial.close();
        else VL.radial.open();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && VL.radial.isOpen) {
        e.stopImmediatePropagation();
        VL.radial.close();
      }
    }, true);

    const mobRadBtn = document.createElement('button');
    mobRadBtn.className = 'interactive';
    mobRadBtn.textContent = 'МЕНЮ [К]';
    mobRadBtn.style.cssText = 'position:absolute;left:76px;top:124px;padding:6px 12px;border-radius:8px;border:1px solid rgba(56,189,248,0.45);background:rgba(15,23,42,0.82);color:#38bdf8;font-size:11px;font-weight:800;display:none;z-index:35;';
    mobRadBtn.onclick = () => {
      if (VL.radial.isOpen) VL.radial.close();
      else VL.radial.open();
    };
    VL.uiLayer.appendChild(mobRadBtn);
    const syncMobRad = (p) => { mobRadBtn.style.display = p === 'mobile' ? 'block' : 'none'; };
    syncMobRad(VL.platform);
    VL.on('platform:changed', syncMobRad);
  });
})();
