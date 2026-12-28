(function () {
  'use strict';

  VL.registerModule('player', function (VL) {
    // Палитра должностей для бейджей игрока и будущих NPC/игроков
    VL.roleStyles = {
      citizen: { label: 'Гражданин', bg: 'rgba(15, 23, 42, 0.72)', border: 'rgba(148, 163, 184, 0.35)', text: '#e2e8f0' },
      police:  { label: 'Полицейский', bg: 'rgba(29, 78, 216, 0.68)', border: 'rgba(96, 165, 250, 0.6)', text: '#dbeafe' },
      medic:   { label: 'Врач', bg: 'rgba(185, 28, 28, 0.68)', border: 'rgba(248, 113, 113, 0.6)', text: '#fee2e2' },
      leader:  { label: 'Лидер', bg: 'rgba(180, 83, 9, 0.72)', border: 'rgba(251, 191, 36, 0.65)', text: '#fef3c7' },
      moder:   { label: 'Модер', bg: 'rgba(4, 120, 87, 0.72)', border: 'rgba(52, 211, 153, 0.65)', text: '#d1fae5' },
      admin:   { label: 'Админ', bg: 'rgba(126, 34, 206, 0.75)', border: 'rgba(192, 132, 252, 0.7)', text: '#f3e8ff' }
    };

    // Открытый реестр анимаций для игрока и будущих NPC
    VL.animRegistry = {
      idle: { speed: 2.2, loop: true },
      walk: { speed: 7.5, loop: true },
      run:  { speed: 12.0, loop: true },
      crouch_idle: { speed: 1.8, loop: true },
      crouch_walk: { speed: 5.2, loop: true }
    };

    // Коллизии мира (будущие модули зданий/машин будут добавлять сюда свои хитбоксы)
    VL.colliders = VL.colliders || [];
    VL.addCollider = function (box) {
      VL.colliders.push(box);
    };

    VL.player = {
      id: 1,
      name: 'Денис Вишневский',
      gender: 'male', // male | female (поддержка на будущее)
      role: 'citizen',
      customRoleLabel: null,
      hp: 100,
      maxHp: 100,
      displayHp: 100, // Плавная анимация полоски HP
      armor: 0,
      stamina: 100,
      maxStamina: 100,
      x: 0,
      y: 440,
      z: 0,
      vx: 0,
      vy: 0,
      facing: 'down', // down | up | left | right
      lookX: 0,
      lookY: 1,
      crouching: false,
      anim: 'idle',
      animTime: 0,
      crouchBlend: 0, // Плавный переход 0 -> 1 в присед
      appearance: {
        skinTone: '#f1c6a7',
        skinShadow: '#d49e7c',
        hairColor: '#2c1b12',
        hairHighlight: '#462c1e',
        eyeColor: '#2e4756'
      },
      outfit: {
        head: null,
        top: 'hoodie_vladivostok_graphite',
        bottom: 'jeans_baggy_navy',
        shoes: 'sneakers_adidas_classic'
      }
    };
    // Привязка клавиши Я (KeyZ) с защитой от ввода в чате/полях
    VL.on('input:keydown', (e) => {
      if (e.code === 'KeyZ' && !e.repeat) {
        VL.player.crouching = !VL.player.crouching;
      }
    });

    // Добавляем сенсорную кнопку ПРИСЕД для мобильного режима
    function injectMobileCrouchButton() {
      const actBtn = document.getElementById('vl-btn-act');
      if (!actBtn || !actBtn.parentElement) return;
      const crouchBtn = document.createElement('button');
      crouchBtn.id = 'vl-btn-crouch';
      crouchBtn.className = 'interactive';
      crouchBtn.textContent = 'ПРИСЕД';
      crouchBtn.style.cssText = 'width:56px;height:56px;border-radius:50%;border:1.5px solid rgba(255,255,255,0.24);background:rgba(15,23,42,0.75);color:#fff;font-weight:700;font-size:10px;';
      crouchBtn.addEventListener('pointerdown', () => {
        if (VL.isInputBlocked()) return;
        VL.player.crouching = !VL.player.crouching;
        crouchBtn.style.borderColor = VL.player.crouching ? '#38bdf8' : 'rgba(255,255,255,0.24)';
        crouchBtn.style.background = VL.player.crouching ? 'rgba(14,165,233,0.45)' : 'rgba(15,23,42,0.75)';
      });
      actBtn.parentElement.insertBefore(crouchBtn, actBtn.parentElement.firstChild);
    }
    injectMobileCrouchButton();

    function resolveCollisions(nx, ny, radius) {
      let rx = nx;
      let ry = ny;
      for (let i = 0; i < VL.colliders.length; i++) {
        const b = VL.colliders[i];
        const closestX = Math.max(b.x, Math.min(rx, b.x + b.w));
        const closestY = Math.max(b.y, Math.min(ry, b.y + b.h));
        const dx = rx - closestX;
        const dy = ry - closestY;
        const distSq = dx * dx + dy * dy;
        if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq) || 0.001;
          const overlap = radius - dist;
          rx += (dx / dist) * overlap;
          ry += (dy / dist) * overlap;
        }
      }
      return { x: rx, y: ry };
    }

    VL.on('update', (dt) => {
      const p = VL.player;
      const mx = VL.input.moveX;
      const my = VL.input.moveY;
      const isMoving = Math.hypot(mx, my) > 0.05;

      // Если включен спринт при движении — автоматически встаём из приседа
      if (VL.input.sprint && isMoving && p.stamina > 8) {
        p.crouching = false;
      }

      const targetCrouch = p.crouching ? 1 : 0;
      p.crouchBlend += (targetCrouch - p.crouchBlend) * Math.min(1, dt * 12);

      const canSprint = VL.input.sprint && isMoving && !p.crouching && p.stamina > 2;
      if (canSprint) {
        p.stamina = Math.max(0, p.stamina - 22 * dt);
      } else {
        p.stamina = Math.min(p.maxStamina, p.stamina + (isMoving ? 10 : 18) * dt);
      }

      let speed = 155;
      if (p.crouching) speed = 78;
      else if (canSprint) speed = 295;

      const targetVx = mx * speed;
      const targetVy = my * speed;
      p.vx += (targetVx - p.vx) * Math.min(1, dt * 14);
      p.vy += (targetVy - p.vy) * Math.min(1, dt * 14);

      const nextPos = resolveCollisions(p.x + p.vx * dt, p.y + p.vy * dt, 18);
      p.x = nextPos.x;
      p.y = Math.max(-220, Math.min(1150, nextPos.y));

      if (isMoving) {
        p.lookX = mx;
        p.lookY = my;
        if (Math.abs(mx) > Math.abs(my) * 1.15) {
          p.facing = mx < 0 ? 'left' : 'right';
        } else {
          p.facing = my < 0 ? 'up' : 'down';
        }
      }

      // Выбор текущей анимации из реестра
      let nextAnim = 'idle';
      if (p.crouching) nextAnim = isMoving ? 'crouch_walk' : 'crouch_idle';
      else if (isMoving) nextAnim = canSprint ? 'run' : 'walk';

      if (p.anim !== nextAnim) p.anim = nextAnim;
      const animCfg = VL.animRegistry[p.anim] || { speed: 4 };
      p.animTime += dt * animCfg.speed;

      // Плавная интерполяция отображаемого HP для живого бейджа
      p.displayHp += (p.hp - p.displayHp) * Math.min(1, dt * 10);

      // Плавное слежение камеры за персонажем
      const camTargetX = p.x + p.vx * 0.14;
      const camTargetY = p.y + p.vy * 0.14;
      VL.camera.x += (camTargetX - VL.camera.x) * Math.min(1, dt * 7.5);
      VL.camera.y += (camTargetY - VL.camera.y) * Math.min(1, dt * 7.5);
    });
    // Универсальная отрисовка живого RP-бейджа с пилюлями (ID, Должность, HP)
    VL.drawCharacterNametag = function (c, entity, headScreenX, headScreenY, scale) {
      if (!entity || !entity.name) return;
      c.save();
      const s = Math.max(0.75, Math.min(1.25, scale));
      const baseY = headScreenY - 16 * s;

      // 1. Никнейм над головой
      c.font = `700 ${Math.round(13 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'bottom';
      c.fillStyle = 'rgba(5, 8, 15, 0.85)';
      c.fillText(entity.name, headScreenX + 1, baseY - 21 * s + 1);
      c.fillStyle = '#f8fafc';
      c.fillText(entity.name, headScreenX, baseY - 21 * s);

      // 2. Раздельные полупрозрачные пилюли: [ID] [Должность] [HP]
      const roleCfg = VL.roleStyles[entity.role] || VL.roleStyles.citizen;
      const roleText = entity.customRoleLabel || roleCfg.label;
      const idText = `ID ${entity.id}`;

      const pillH = Math.round(16 * s);
      const fontSize = Math.round(9.5 * s);
      c.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

      const padX = 7 * s;
      const gap = 4 * s;
      const idW = c.measureText(idText).width + padX * 2;
      const roleW = c.measureText(roleText).width + padX * 2;
      const hpPillW = 48 * s;

      const totalW = idW + roleW + hpPillW + gap * 2;
      let curX = headScreenX - totalW * 0.5;
      const pillY = baseY - pillH;

      // Пилюля ID
      c.fillStyle = 'rgba(15, 23, 42, 0.72)';
      c.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      c.lineWidth = 1;
      c.beginPath();
      c.roundRect(curX, pillY, idW, pillH, pillH * 0.5);
      c.fill();
      c.stroke();

      c.fillStyle = '#94a3b8';
      c.textBaseline = 'middle';
      c.fillText(idText, curX + idW * 0.5, pillY + pillH * 0.52);
      curX += idW + gap;

      // Пилюля Должности
      c.fillStyle = roleCfg.bg;
      c.strokeStyle = roleCfg.border;
      c.beginPath();
      c.roundRect(curX, pillY, roleW, pillH, pillH * 0.5);
      c.fill();
      c.stroke();

      c.fillStyle = roleCfg.text;
      c.fillText(roleText, curX + roleW * 0.5, pillY + pillH * 0.52);
      curX += roleW + gap;

      // Живая пилюля HP
      const hpVal = entity.displayHp !== undefined ? entity.displayHp : entity.hp;
      const hpRatio = Math.max(0, Math.min(1, hpVal / (entity.maxHp || 100)));

      c.fillStyle = 'rgba(15, 23, 42, 0.76)';
      c.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      c.beginPath();
      c.roundRect(curX, pillY, hpPillW, pillH, pillH * 0.5);
      c.fill();
      c.stroke();

      // Внутренняя живая шкала здоровья с градиентом
      const innerPad = 2 * s;
      const innerMaxW = hpPillW - innerPad * 2;
      const innerH = pillH - innerPad * 2;
      if (hpRatio > 0.01) {
        const hpGrad = c.createLinearGradient(curX, pillY, curX + hpPillW, pillY);
        if (hpRatio > 0.5) {
          hpGrad.addColorStop(0, '#16a34a');
          hpGrad.addColorStop(1, '#4ade80');
        } else if (hpRatio > 0.25) {
          hpGrad.addColorStop(0, '#d97706');
          hpGrad.addColorStop(1, '#fbbf24');
        } else {
          hpGrad.addColorStop(0, '#dc2626');
          hpGrad.addColorStop(1, '#f87171');
        }
        c.fillStyle = hpGrad;
        c.beginPath();
        c.roundRect(curX + innerPad, pillY + innerPad, innerMaxW * hpRatio, innerH, innerH * 0.5);
        c.fill();
      }

      // Число HP поверх пилюли
      c.fillStyle = '#ffffff';
      c.font = `800 ${Math.round(8.5 * s)}px monospace`;
      c.fillText(Math.round(hpVal), curX + hpPillW * 0.5, pillY + pillH * 0.53);

      c.restore();
    };
    // Детализированный кроссовок Adidas
    function drawAdidasShoe(c, x, y, dirSign, isSide) {
      c.save();
      c.translate(x, y);
      const w = isSide ? 17 : 12;
      const h = 7.5;
      const offsetX = isSide ? dirSign * 3 : 0;

      // Белая рельефная подошва
      c.fillStyle = '#e2e8f0';
      c.beginPath();
      c.roundRect(-w * 0.5 + offsetX, -2, w, h, [2, 2, 3.5, 3.5]);
      c.fill();

      // Чёрный кожаный верх кроссовка
      c.fillStyle = '#111827';
      c.beginPath();
      c.roundRect(-w * 0.48 + offsetX, -4.5, w * 0.96, h - 1.5, [4, 4, 1, 1]);
      c.fill();

      // Фирменные 3 белые полоски Adidas
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 1.35;
      for (let i = -1; i <= 1; i++) {
        const sx = offsetX + i * 2.8;
        c.beginPath();
        c.moveTo(sx - 1, -3.5);
        c.lineTo(sx + 1, 1.5);
        c.stroke();
      }
      c.restore();
    }

    // Широкая штанина джинсов Бэгги (тёмно-синий деним со складками и швами)
    function drawBaggyLeg(c, hipX, hipY, footX, footY, isSide) {
      c.save();
      const topW = isSide ? 14 : 13.5;
      const botW = isSide ? 18.5 : 16.5; // Реально широкий клёш/бэгги книзу

      const grad = c.createLinearGradient(hipX - botW, hipY, hipX + botW, footY);
      grad.addColorStop(0, '#132238');
      grad.addColorStop(0.5, '#1b3152');
      grad.addColorStop(1, '#0f1b2e');

      c.fillStyle = grad;
      c.beginPath();
      c.moveTo(hipX - topW * 0.5, hipY);
      c.lineTo(hipX + topW * 0.5, hipY);
      c.quadraticCurveTo(
        (hipX + footX) * 0.5 + botW * 0.62,
        (hipY + footY) * 0.55,
        footX + botW * 0.5,
        footY - 2
      );
      // Характерный напуск/складка широких бэгги на кроссовок
      c.lineTo(footX - botW * 0.5, footY - 2);
      c.quadraticCurveTo(
        (hipX + footX) * 0.5 - botW * 0.62,
        (hipY + footY) * 0.55,
        hipX - topW * 0.5,
        hipY
      );
      c.closePath();
      c.fill();

      // Контур и джинсовая строчка
      c.strokeStyle = '#09111e';
      c.lineWidth = 1.1;
      c.stroke();

      // Складки денима у колена и внизу (эффект бэгги)
      c.strokeStyle = 'rgba(96, 165, 250, 0.22)';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(footX - botW * 0.35, footY - 6);
      c.quadraticCurveTo(footX, footY - 4, footX + botW * 0.35, footY - 6.5);
      c.moveTo((hipX + footX) * 0.5 - topW * 0.3, (hipY + footY) * 0.52);
      c.lineTo((hipX + footX) * 0.5 + topW * 0.25, (hipY + footY) * 0.55);
      c.stroke();

      c.restore();
    }

    // Дизайнерский принт Золотого моста и надпись ВЛАДИВОСТОК на худи
    function drawVladivostokHoodiePrint(c, cx, cy, w, h) {
      c.save();
      c.translate(cx, cy);

      // Золотистое свечение моста
      c.strokeStyle = '#fbbf24';
      c.lineWidth = 1.4;
      // Два V-образных пилона Золотого моста
      const p1 = -w * 0.22;
      const p2 = w * 0.22;
      const topY = -h * 0.28;
      const deckY = h * 0.08;

      c.beginPath();
      // Левый V-пилон
      c.moveTo(p1 - 3, deckY);
      c.lineTo(p1, topY);
      c.lineTo(p1 + 3, deckY);
      // Правый V-пилон
      c.moveTo(p2 - 3, deckY);
      c.lineTo(p2, topY);
      c.lineTo(p2 + 3, deckY);
      // Полотно моста
      c.moveTo(-w * 0.42, deckY);
      c.lineTo(w * 0.42, deckY);
      c.stroke();

      // Ванты (тросы)
      c.strokeStyle = 'rgba(253, 224, 71, 0.75)';
      c.lineWidth = 0.65;
      c.beginPath();
      c.moveTo(p1, topY); c.lineTo(-w * 0.38, deckY);
      c.moveTo(p1, topY); c.lineTo(0, deckY);
      c.moveTo(p2, topY); c.lineTo(0, deckY);
      c.moveTo(p2, topY); c.lineTo(w * 0.38, deckY);
      c.stroke();

      // Стильная надпись ВЛАДИВОСТОК под мостом
      c.fillStyle = '#f8fafc';
      c.font = '900 4.3px "Arial Black", Impact, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'top';
      c.fillText('ВЛАДИВОСТОК', 0, deckY + 2.5);

      c.restore();
    }
    VL.drawCharacter = function (c, p) {
      const scr = VL.worldToScreen(p.x, p.y, p.z);
      const s = scr.scale * 1.18;
      const t = p.animTime;
      const crouch = p.crouchBlend; // 0 = стоит, 1 = в приседе (гуськом)
      const isSide = p.facing === 'left' || p.facing === 'right';
      const dirSign = p.facing === 'left' ? -1 : 1;

      const isMoving = p.anim === 'walk' || p.anim === 'run' || p.anim === 'crouch_walk';
      const isRun = p.anim === 'run';

      // Фазы шага ног и рук
      const phaseL = isMoving ? Math.sin(t) : 0;
      const phaseR = isMoving ? Math.sin(t + Math.PI) : 0;
      const liftL = isMoving ? Math.max(0, -Math.cos(t)) : 0;
      const liftR = isMoving ? Math.max(0, -Math.cos(t + Math.PI)) : 0;

      const stride = isRun ? 13 : (p.crouching ? 7 : 8.5);
      const bob = isMoving ? Math.abs(Math.sin(t)) * (isRun ? 3.5 : 2) : Math.sin(t) * 0.8;
      const crouchDrop = crouch * 16; // Опускание таза при ходьбе гуськом

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);

      // 1. Мягкая реалистичная тень на земле
      const shadowW = 22 + crouch * 4;
      const shadowGrad = c.createRadialGradient(0, 0, 2, 0, 0, shadowW);
      shadowGrad.addColorStop(0, 'rgba(5, 8, 14, 0.52)');
      shadowGrad.addColorStop(1, 'rgba(5, 8, 14, 0)');
      c.fillStyle = shadowGrad;
      c.beginPath();
      c.ellipse(0, 2, shadowW, 8.5, 0, 0, Math.PI * 2);
      c.fill();

      // Координаты суставов
      const hipY = -36 + crouchDrop + bob;
      const shoulderY = -66 + crouchDrop * 0.85 + bob;
      const leanX = isSide ? dirSign * (isRun ? 4.5 : crouch * 3.5) : 0;

      // Позиции стоп
      let footLX, footLY, footRX, footRY;
      if (isSide) {
        footLX = phaseL * stride * dirSign;
        footLY = -liftL * (isRun ? 7 : 4.5);
        footRX = phaseR * stride * dirSign;
        footRY = -liftR * (isRun ? 7 : 4.5);
      } else {
        footLX = -7.5;
        footLY = phaseL * (stride * 0.45) - liftL * 4;
        footRX = 7.5;
        footRY = phaseR * (stride * 0.45) - liftR * 4;
      }

      // 2. Дальняя рука (при виде сбоку)
      if (isSide) {
        const backArmSwing = phaseL * (isRun ? 14 : 8);
        c.strokeStyle = '#181a1f';
        c.lineWidth = 8.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(leanX, shoulderY + 3);
        c.lineTo(leanX - backArmSwing * dirSign, shoulderY + 21);
        c.stroke();
      }

      // 3. Ноги в широких тёмно-синих джинсах Бэгги + кроссовки Adidas
      if (isSide) {
        // Дальняя нога
        drawAdidasShoe(c, footLX, footLY, dirSign, true);
        drawBaggyLeg(c, 0, hipY, footLX, footLY, true);
        // Ближняя нога
        drawAdidasShoe(c, footRX, footRY, dirSign, true);
        drawBaggyLeg(c, 0, hipY, footRX, footRY, true);
      } else {
        drawAdidasShoe(c, footLX, footLY, 0, false);
        drawAdidasShoe(c, footRX, footRY, 0, false);
        drawBaggyLeg(c, -6.5, hipY, footLX, footLY, false);
        drawBaggyLeg(c, 6.5, hipY, footRX, footRY, false);
      }

      // 4. Графитово-чёрное дизайнерское оверсайз-худи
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

      // Капюшон худи на плечах / спине
      c.fillStyle = '#16181d';
      c.beginPath();
      if (p.facing === 'up') {
        c.roundRect(leanX - 11, shoulderY - 3, 22, 14, 7);
      } else if (isSide) {
        c.ellipse(leanX - dirSign * 7, shoulderY + 4, 7, 8, 0, 0, Math.PI * 2);
      } else {
        c.roundRect(leanX - 10, shoulderY - 1, 20, 6, 3);
      }
      c.fill();

      // Принт Золотого моста и надпись ВЛАДИВОСТОК (на груди спереди или на спине)
      if (!isSide) {
        drawVladivostokHoodiePrint(c, leanX, shoulderY + torsoH * 0.44, torsoW * 0.9, torsoH * 0.65);
      }

      // 5. Руки в широких рукавах худи и кисти
      if (!isSide) {
        const armSwingL = phaseR * (isRun ? 6 : 3.5);
        const armSwingR = phaseL * (isRun ? 6 : 3.5);
        // Левый рукав
        c.strokeStyle = '#22252b';
        c.lineWidth = 8.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-torsoW * 0.5 + 1, shoulderY + 4);
        c.lineTo(-torsoW * 0.5 - 3, shoulderY + 21 + armSwingL);
        c.stroke();
        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.arc(-torsoW * 0.5 - 3, shoulderY + 23 + armSwingL, 3.2, 0, Math.PI * 2);
        c.fill();

        // Правый рукав
        c.beginPath();
        c.moveTo(torsoW * 0.5 - 1, shoulderY + 4);
        c.lineTo(torsoW * 0.5 + 3, shoulderY + 21 + armSwingR);
        c.stroke();
        c.beginPath();
        c.arc(torsoW * 0.5 + 3, shoulderY + 23 + armSwingR, 3.2, 0, Math.PI * 2);
        c.fill();
      } else {
        // Ближняя рука при виде сбоку
        const frontArmSwing = phaseR * (isRun ? 14 : 8);
        c.strokeStyle = '#24272e';
        c.lineWidth = 9;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(leanX, shoulderY + 4);
        c.lineTo(leanX + frontArmSwing * dirSign, shoulderY + 21);
        c.stroke();
        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.arc(leanX + frontArmSwing * dirSign, shoulderY + 23, 3.3, 0, Math.PI * 2);
        c.fill();
      }

      // 6. Голова, лицо и тёмно-коричневые волосы
      const headX = leanX + (isSide ? dirSign * 1.5 : 0);
      const headY = shoulderY - 11;

      // Шея
      c.fillStyle = p.appearance.skinShadow;
      c.fillRect(headX - 3.5, shoulderY - 4, 7, 6);

      // Лицо / основа головы
      c.fillStyle = p.appearance.skinTone;
      c.beginPath();
      c.arc(headX, headY, 9.5, 0, Math.PI * 2);
      c.fill();

      // Глаза и черты лица (если не со спины)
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

      // Объёмные тёмно-коричневые волосы
      c.fillStyle = p.appearance.hairColor;
      c.beginPath();
      if (p.facing === 'up') {
        c.arc(headX, headY - 0.5, 10.2, 0, Math.PI * 2);
      } else if (isSide) {
        c.arc(headX - dirSign * 1.2, headY - 2, 10, Math.PI * 0.65, Math.PI * 2.15);
        c.lineTo(headX - dirSign * 6, headY + 5);
        c.closePath();
      } else {
        c.arc(headX, headY - 2.2, 10.1, Math.PI * 0.92, Math.PI * 2.08);
        c.quadraticCurveTo(headX, headY - 4.5, headX - 9.8, headY - 1);
      }
      c.fill();

      // Блик на волосах
      c.strokeStyle = p.appearance.hairHighlight;
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(headX, headY - 3, 7, Math.PI * 1.2, Math.PI * 1.75);
      c.stroke();

      c.restore();

      // Живой бейдж над головой
      const topOfHeadScreenY = scr.y + (headY - 12) * s;
      VL.drawCharacterNametag(c, p, scr.x, topOfHeadScreenY, scr.scale);
    };

    VL.registerLayer('entities', (c) => {
      VL.drawCharacter(c, VL.player);
    }, 50);
  });
})();
