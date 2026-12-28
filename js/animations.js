(function () {
  'use strict';

  VL.registerModule('animations', function (VL) {
    VL.player.rpAnim = null;      // Текущая активная RP-анимация (или null)
    VL.player.rpAnimTime = 0;     // Таймер цикла текущей RP-анимации

    const ANIM_DEFS = {
      sit_ground:  { label: 'Сесть на землю',          speed: 2.0, me: 'присел на землю.' },
      sit_chair:   { label: 'Сесть на стул',           speed: 1.8, me: 'сел на стул.' },
      sit_sofa:    { label: 'Сесть на диван',          speed: 1.6, me: 'расслабленно откинулся на диван.' },
      lie_ground:  { label: 'Лечь на землю',           speed: 1.4, me: 'лёг на землю.' },
      lie_heart:   { label: 'Лечь держась за сердце',  speed: 2.6, me: 'схватился за грудь в области сердца и упал на землю.' },
      hands_up:    { label: 'Поднять руки (арест)',    speed: 2.2, me: 'поднял руки вверх.' },
      salute:      { label: 'Воинское приветствие',    speed: 1.5, me: 'выполнил воинское приветствие.' },
      attention:   { label: 'Стойка смирно',           speed: 1.2, me: 'встал по стойке смирно.' },
      arms_cross:  { label: 'Скрестить руки',          speed: 1.6, me: 'скрестил руки на груди.' },
      point_hand:  { label: 'Указать рукой',           speed: 2.0, me: 'указал рукой вперёд.' },
      dance_lezg:  { label: 'Танец Лезгинка',          speed: 9.5, me: 'начал зажигательно танцевать лезгинку.' },
      dance_mognu: { label: 'Танец Могну',             speed: 7.2, me: 'начал танцевать «Я тебя могну».' },
      dance_67:    { label: 'Танец Сиксевен',          speed: 6.5, me: 'начал ритмично танцевать Сиксевен.' },
      dance_tango: { label: 'Танец Танго',             speed: 5.4, me: 'встал в стойку и начал танцевать танго.' },
      pushups:     { label: 'Отжимания',               speed: 4.2, me: 'принял упор лёжа и начал отжиматься.' },
      squats:      { label: 'Приседания',              speed: 4.5, me: 'начал выполнять глубокие приседания.' }
    };

    VL.animations = {
      defs: ANIM_DEFS,

      play: function (animKey, targetEntity = VL.player, silent = false) {
        if (!ANIM_DEFS[animKey]) return;
        targetEntity.rpAnim = animKey;
        targetEntity.rpAnimTime = 0;
        if (!silent && targetEntity === VL.player && typeof VL.addChatMessage === 'function') {
          VL.addChatMessage(`${VL.player.name} ${ANIM_DEFS[animKey].me}`, '#d8b4fe');
        }
        VL.emit('animation:started', { entity: targetEntity, anim: animKey });
      },

      stop: function (targetEntity = VL.player) {
        if (!targetEntity.rpAnim) return;
        const prev = targetEntity.rpAnim;
        targetEntity.rpAnim = null;
        targetEntity.rpAnimTime = 0;
        VL.emit('animation:stopped', { entity: targetEntity, anim: prev });
      }
    };

    // Обновление таймера RP-анимации и автоматический выход при движении игрока
    VL.on('update', (dt) => {
      const p = VL.player;
      if (!p.rpAnim) return;

      const isMoving = Math.hypot(VL.input.moveX, VL.input.moveY) > 0.12;
      if (isMoving || p.z > 1) {
        VL.animations.stop(p);
        return;
      }

      const cfg = ANIM_DEFS[p.rpAnim] || { speed: 2 };
      p.rpAnimTime += dt * cfg.speed;

      // При отжиманиях и приседаниях тратится немного бодрости
      if ((p.rpAnim === 'pushups' || p.rpAnim === 'squats') && typeof p.addVigour === 'function') {
        p.addVigour(-0.18 * dt);
      }
    });
    // Вспомогательная отрисовка деталей одежды персонажа в нестандартных позах (сидя / лёжа / упор лёжа)
    function drawSeatedOrLyingPose(c, p, mode, t) {
      const outfit = p.outfit || {};
      const isSide = p.facing === 'left' || p.facing === 'right';
      const dirSign = p.facing === 'left' ? -1 : 1;

      // 1. Позы СИДЯ (на земле / на стуле / на диване)
      if (mode === 'sit_ground' || mode === 'sit_chair' || mode === 'sit_sofa') {
        const isGround = mode === 'sit_ground';
        const isSofa = mode === 'sit_sofa';
        const hipY = isGround ? -12 : -22;
        const shoulderY = hipY - 28;
        const leanBack = isSofa ? -dirSign * 5 : 0;

        // Ноги в широких джинсах бэгги и кроссовках Adidas
        c.fillStyle = outfit.bottom ? '#162742' : p.appearance.skinTone;
        c.strokeStyle = '#09111e';
        c.lineWidth = 1.1;

        if (isSide) {
          const kneeX = dirSign * 16;
          const footX = isGround ? dirSign * 26 : dirSign * 18;
          const footY = -3;
          // Бедро и голень
          c.beginPath();
          c.moveTo(0, hipY - 4);
          c.lineTo(kneeX, hipY - 2);
          c.lineTo(footX, footY);
          c.lineTo(footX - dirSign * 11, footY);
          c.lineTo(kneeX - dirSign * 6, hipY + 8);
          c.lineTo(-4, hipY + 6);
          c.closePath();
          c.fill();
          c.stroke();

          // Кроссовок Adidas
          if (outfit.shoes) {
            c.fillStyle = '#e2e8f0';
            c.beginPath();
            c.roundRect(footX - 6, footY - 3, 15, 6.5, 3);
            c.fill();
            c.fillStyle = '#111827';
            c.beginPath();
            c.roundRect(footX - 5, footY - 5.5, 13, 4.5, 3);
            c.fill();
          }
        } else {
          // Вид спереди / сзади сидя
          c.beginPath();
          c.roundRect(-15, hipY - 4, 13, 18, 5);
          c.roundRect(2, hipY - 4, 13, 18, 5);
          c.fill();
          c.stroke();
          if (outfit.shoes) {
            c.fillStyle = '#111827';
            c.beginPath();
            c.roundRect(-14, -7, 11, 7, 3);
            c.roundRect(3, -7, 11, 7, 3);
            c.fill();
          }
        }

        // Торс в графитово-чёрном худи
        const torsoW = isSide ? 21 : 30;
        const torsoH = (hipY - shoulderY) + 5;
        c.fillStyle = outfit.top ? '#1d2026' : p.appearance.skinTone;
        c.beginPath();
        c.roundRect(leanBack - torsoW * 0.5, shoulderY, torsoW, torsoH, [9, 9, 5, 5]);
        c.fill();
        c.stroke();

        // Руки (опора на землю или расслабленно на коленях)
        c.strokeStyle = outfit.top ? '#24272e' : p.appearance.skinTone;
        c.lineWidth = 8;
        c.lineCap = 'round';
        c.beginPath();
        if (isSide) {
          c.moveTo(leanBack, shoulderY + 5);
          c.lineTo(isGround ? -dirSign * 9 : dirSign * 10, isGround ? -3 : hipY);
        } else {
          c.moveTo(-14, shoulderY + 5); c.lineTo(-16, hipY + 2);
          c.moveTo(14, shoulderY + 5); c.lineTo(16, hipY + 2);
        }
        c.stroke();

        // Голова
        const headX = leanBack + (isSide ? dirSign * 1.5 : 0);
        const headY = shoulderY - 10 + Math.sin(t) * 0.6;
        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.arc(headX, headY, 9.2, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = p.appearance.hairColor;
        c.beginPath();
        c.arc(headX, headY - 2, 9.8, Math.PI * 0.9, Math.PI * 2.1);
        c.fill();
        return headY - 12;
      }

      // 2. Позы ЛЁЖА (лечь на землю / лечь держась за сердце)
      if (mode === 'lie_ground' || mode === 'lie_heart') {
        const isHeart = mode === 'lie_heart';
        const pulse = isHeart ? Math.sin(t * 2.2) * 1.5 : Math.sin(t) * 0.5;
        const dir = p.facing === 'left' ? -1 : 1;

        // Ноги в широких джинсах вдоль земли
        c.fillStyle = outfit.bottom ? '#162742' : p.appearance.skinTone;
        c.strokeStyle = '#09111e';
        c.lineWidth = 1.1;
        c.beginPath();
        c.roundRect(-2 * dir, -15, 36 * dir, 14, 6);
        c.fill();
        c.stroke();

        // Кроссовки на конце ног
        if (outfit.shoes) {
          c.fillStyle = '#111827';
          c.beginPath();
          c.roundRect(32 * dir - 5, -16, 10, 14, 3);
          c.fill();
        }

        // Торс в худи вдоль земли
        c.fillStyle = outfit.top ? '#1d2026' : p.appearance.skinTone;
        c.beginPath();
        c.roundRect(-30 * dir, -17 + pulse * 0.3, 30 * dir, 16, 7);
        c.fill();
        c.stroke();

        // Рука: если «держась за сердце» — прижата к груди с пульсацией боли
        c.strokeStyle = outfit.top ? '#262932' : p.appearance.skinTone;
        c.lineWidth = 7.5;
        c.lineCap = 'round';
        c.beginPath();
        if (isHeart) {
          c.moveTo(-22 * dir, -14);
          c.lineTo(-14 * dir, -11 + pulse);
          c.stroke();
          c.fillStyle = p.appearance.skinTone;
          c.beginPath();
          c.arc(-13 * dir, -11 + pulse, 3.3, 0, Math.PI * 2);
          c.fill();
        } else {
          c.moveTo(-22 * dir, -12);
          c.lineTo(-6 * dir, -5);
          c.stroke();
        }

        // Голова на земле
        const headX = -38 * dir;
        const headY = -10;
        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.arc(headX, headY, 9, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = p.appearance.hairColor;
        c.beginPath();
        c.arc(headX - 2 * dir, headY - 1, 9.5, Math.PI * 0.5, Math.PI * 1.7);
        c.fill();
        return -24;
      }

      // 3. ОТЖИМАНИЯ (упор лёжа с циклическим опусканием корпуса)
      if (mode === 'pushups') {
        const dir = p.facing === 'left' ? -1 : 1;
        const dip = (Math.sin(t) + 1) * 0.5 * 9; // 0..9 опускание груди к земле

        // Ноги в бэгги под углом к носкам
        c.fillStyle = outfit.bottom ? '#162742' : p.appearance.skinTone;
        c.strokeStyle = '#09111e';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(32 * dir, -4);
        c.lineTo(0, -14 + dip * 0.45);
        c.lineTo(0, -4 + dip * 0.45);
        c.lineTo(32 * dir, 0);
        c.closePath();
        c.fill();
        c.stroke();

        // Торс в худи
        c.fillStyle = outfit.top ? '#1d2026' : p.appearance.skinTone;
        c.beginPath();
        c.moveTo(2 * dir, -16 + dip * 0.5);
        c.lineTo(-26 * dir, -22 + dip);
        c.lineTo(-26 * dir, -11 + dip);
        c.lineTo(2 * dir, -5 + dip * 0.5);
        c.closePath();
        c.fill();
        c.stroke();

        // Руки в упоре на землю (сгибаются в локтях)
        c.strokeStyle = outfit.top ? '#24272e' : p.appearance.skinTone;
        c.lineWidth = 7.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-22 * dir, -14 + dip);
        c.lineTo(-26 * dir - dip * 0.5 * dir, -7 + dip * 0.5);
        c.lineTo(-22 * dir, -1);
        c.stroke();

        // Голова
        const headX = -34 * dir;
        const headY = -17 + dip;
        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.arc(headX, headY, 8.8, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = p.appearance.hairColor;
        c.beginPath();
        c.arc(headX, headY - 2, 9.2, Math.PI, Math.PI * 2.1);
        c.fill();
        return headY - 12;
      }

      return null;
    }
    function drawStandingRpPose(c, p, mode, t) {
      const outfit = p.outfit || {};
      const isSide = p.facing === 'left' || p.facing === 'right';
      const dirSign = p.facing === 'left' ? -1 : 1;

      // Расчёт смещения таза, рук и ног для каждой стойки / танца / приседаний
      let squatDrop = 0;
      let swayX = 0;
      let footLX = -7.5, footLY = 0, footRX = 7.5, footRY = 0;
      let handLX = -18, handLY = -45, handRX = 18, handRY = -45;

      if (mode === 'squats') {
        squatDrop = ((Math.sin(t) + 1) * 0.5) * 20;
        handLX = isSide ? dirSign * 18 : -11;
        handLY = -60 + squatDrop * 0.85;
        handRX = isSide ? dirSign * 20 : 11;
        handRY = -60 + squatDrop * 0.85;
      } else if (mode === 'hands_up') {
        handLX = -15; handLY = -88 + Math.sin(t) * 1.2;
        handRX = 15;  handRY = -88 + Math.sin(t) * 1.2;
      } else if (mode === 'salute') {
        // Левая рука по швам, правая чётко у виска
        handLX = -16; handLY = -42;
        handRX = 8;   handRY = -79;
      } else if (mode === 'attention') {
        handLX = -15.5; handLY = -41;
        handRX = 15.5;  handRY = -41;
      } else if (mode === 'arms_cross') {
        handLX = 6;  handLY = -53;
        handRX = -6; handRY = -51;
      } else if (mode === 'point_hand') {
        handLX = -16; handLY = -43;
        handRX = isSide ? dirSign * 26 : 22;
        handRY = -64 + Math.sin(t * 2) * 1.5;
      } else if (mode === 'dance_lezg') {
        // Лезгинка: быстрая работа ног, гордые взмахи руками в стороны/вверх
        const step = Math.sin(t);
        swayX = step * 4;
        footLX = -9 + step * 5;
        footLY = -Math.max(0, Math.cos(t)) * 6;
        footRX = 9 + step * 5;
        footRY = -Math.max(0, -Math.cos(t)) * 6;
        handLX = -26 + step * 6;
        handLY = -74 - step * 10;
        handRX = 26 + step * 6;
        handRY = -74 + step * 10;
      } else if (mode === 'dance_mognu') {
        // Могну («Я тебя могну»): кач корпусом, ритмичные движения локтями и головой
        const beat = Math.sin(t);
        squatDrop = Math.abs(beat) * 5;
        swayX = beat * 6;
        handLX = -20 + beat * 8;
        handLY = -58 + Math.cos(t) * 7;
        handRX = 20 + beat * 8;
        handRY = -58 - Math.cos(t) * 7;
      } else if (mode === 'dance_67') {
        // Сиксевен (6-7): плавная волна руками вверх-вниз и переступание
        const wave = Math.sin(t);
        swayX = wave * 3.5;
        footLY = -Math.max(0, wave) * 4;
        footRY = -Math.max(0, -wave) * 4;
        handLX = -22;
        handLY = -62 + wave * 12;
        handRX = 22;
        handRY = -62 - wave * 12;
      } else if (mode === 'dance_tango') {
        // Танго: гордая осанка, выпады в стороны, одна рука вытянута, вторая согнута
        const lunge = Math.sin(t);
        swayX = lunge * 7;
        footLX = -11 + lunge * 6;
        footRX = 11 + lunge * 6;
        handLX = -26 + swayX;
        handLY = -66;
        handRX = 12 + swayX;
        handRY = -78;
      }

      const hipY = -36 + squatDrop;
      const shoulderY = -66 + squatDrop * 0.85;

      // Кроссовки Adidas
      const drawFoot = (fx, fy) => {
        if (!outfit.shoes) {
          c.fillStyle = p.appearance.skinTone;
          c.beginPath(); c.roundRect(fx - 5, fy - 3, 10, 6, 3); c.fill();
          return;
        }
        c.fillStyle = '#e2e8f0';
        c.beginPath(); c.roundRect(fx - 6, fy - 2, 12, 7.5, 3); c.fill();
        c.fillStyle = '#111827';
        c.beginPath(); c.roundRect(fx - 5.8, fy - 4.5, 11.5, 6, 3); c.fill();
        c.strokeStyle = '#f8fafc'; c.lineWidth = 1.3;
        for (let k = -1; k <= 1; k++) {
          c.beginPath(); c.moveTo(fx + k * 2.8 - 1, fy - 3.5); c.lineTo(fx + k * 2.8 + 1, fy + 1.5); c.stroke();
        }
      };
      drawFoot(footLX, footLY);
      drawFoot(footRX, footRY);

      // Широкие джинсы Бэгги
      if (outfit.bottom) {
        const drawLeg = (hx, fx, fy) => {
          c.fillStyle = '#162742';
          c.strokeStyle = '#09111e';
          c.lineWidth = 1.1;
          c.beginPath();
          c.moveTo(hx - 6.8, hipY);
          c.lineTo(hx + 6.8, hipY);
          c.lineTo(fx + 8.5, fy - 2);
          c.lineTo(fx - 8.5, fy - 2);
          c.closePath();
          c.fill();
          c.stroke();
        };
        drawLeg(-6.5 + swayX * 0.5, footLX, footLY);
        drawLeg(6.5 + swayX * 0.5, footRX, footRY);
      } else {
        c.strokeStyle = p.appearance.skinTone;
        c.lineWidth = 8.5; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-6.5 + swayX * 0.5, hipY + 3); c.lineTo(footLX, footLY - 2);
        c.moveTo(6.5 + swayX * 0.5, hipY + 3); c.lineTo(footRX, footRY - 2);
        c.stroke();
      }

      // Торс (худи «Золотой мост» или голый торс)
      const torsoW = outfit.top ? 31 : 25;
      const torsoH = (hipY - shoulderY) + 7;
      c.fillStyle = outfit.top ? '#1d2026' : p.appearance.skinTone;
      c.beginPath();
      c.roundRect(swayX - torsoW * 0.5, shoulderY, torsoW, torsoH, [10, 10, 5, 5]);
      c.fill();
      c.strokeStyle = '#090a0d';
      c.lineWidth = 1.2;
      c.stroke();

      // Принт Золотого моста и надпись ВЛАДИВОСТОК
      if (outfit.top && p.facing !== 'up') {
        c.save();
        c.translate(swayX, shoulderY + torsoH * 0.44);
        c.strokeStyle = '#fbbf24'; c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-8, 2); c.lineTo(-6, -6); c.lineTo(-4, 2);
        c.moveTo(4, 2); c.lineTo(6, -6); c.lineTo(8, 2);
        c.moveTo(-12, 2); c.lineTo(12, 2);
        c.stroke();
        c.fillStyle = '#f8fafc'; c.font = '900 4.3px "Arial Black", sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'top';
        c.fillText('ВЛАДИВОСТОК', 0, 4);
        c.restore();
      }

      // Руки
      c.strokeStyle = outfit.top ? '#22252b' : p.appearance.skinTone;
      c.lineWidth = outfit.top ? 8.5 : 6.5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(swayX - torsoW * 0.5 + 1, shoulderY + 4);
      c.lineTo(handLX, handLY);
      c.moveTo(swayX + torsoW * 0.5 - 1, shoulderY + 4);
      c.lineTo(handRX, handRY);
      c.stroke();

      c.fillStyle = p.appearance.skinTone;
      c.beginPath();
      c.arc(handLX, handLY, 3.2, 0, Math.PI * 2);
      c.arc(handRX, handRY, 3.2, 0, Math.PI * 2);
      c.fill();

      // Голова и тёмно-коричневые волосы
      const headX = swayX;
      const headY = shoulderY - 11;
      c.fillStyle = p.appearance.skinTone;
      c.beginPath(); c.arc(headX, headY, 9.5, 0, Math.PI * 2); c.fill();

      if (p.facing !== 'up') {
        c.fillStyle = '#1e293b';
        c.beginPath();
        c.arc(headX - 3.2, headY + 0.5, 1.15, 0, Math.PI * 2);
        c.arc(headX + 3.2, headY + 0.5, 1.15, 0, Math.PI * 2);
        c.fill();
      }

      c.fillStyle = p.appearance.hairColor;
      c.beginPath();
      if (p.facing === 'up') c.arc(headX, headY - 0.5, 10.2, 0, Math.PI * 2);
      else {
        c.arc(headX, headY - 2.2, 10.1, Math.PI * 0.92, Math.PI * 2.08);
        c.quadraticCurveTo(headX, headY - 4.5, headX - 9.8, headY - 1);
      }
      c.fill();

      return headY - 12;
    }
    const prevDrawCharacter = VL.drawCharacter;

    VL.drawCharacter = function (c, p) {
      if (!p || !p.rpAnim || !ANIM_DEFS[p.rpAnim]) {
        if (typeof prevDrawCharacter === 'function') prevDrawCharacter(c, p);
        return;
      }

      const scr = VL.worldToScreen(p.x, p.y, p.z || 0);
      const s = scr.scale * 1.18;
      const mode = p.rpAnim;
      const t = p.rpAnimTime || 0;

      // Тень на земле (шире для лежачих поз и отжиманий)
      const isHorizontal = mode === 'lie_ground' || mode === 'lie_heart' || mode === 'pushups';
      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);
      const shadowW = isHorizontal ? 38 : 22;
      const sg = c.createRadialGradient(0, 0, 2, 0, 0, shadowW);
      sg.addColorStop(0, 'rgba(5, 8, 14, 0.52)');
      sg.addColorStop(1, 'rgba(5, 8, 14, 0)');
      c.fillStyle = sg;
      c.beginPath();
      c.ellipse(0, 2, shadowW, 8.5, 0, 0, Math.PI * 2);
      c.fill();

      let topOffsetY = drawSeatedOrLyingPose(c, p, mode, t);
      if (topOffsetY === null) {
        topOffsetY = drawStandingRpPose(c, p, mode, t);
      }

      c.restore();

      if (typeof VL.drawCharacterNametag === 'function') {
        VL.drawCharacterNametag(c, p, scr.x, scr.y + topOffsetY * s, scr.scale);
      }
    };
    if (VL.radial && typeof VL.radial.registerSubmenu === 'function') {
      const makeAnimItem = (key, grad, svg) => ({
        id: `anim_${key}`,
        label: ANIM_DEFS[key].label,
        grad,
        svg,
        action: () => VL.animations.play(key, VL.player)
      });

      const iconSit = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 5v11h10v5"/><circle cx="7" cy="3" r="1.5"/></svg>';
      const iconPose = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="2"/><path d="M12 8v8M8 11l4-2 4 2M9 21l3-5 3 5"/></svg>';
      const iconDance = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
      const iconSport = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9v6M18 9v6M2 11v2M22 11v2M6 12h12"/></svg>';

      VL.radial.registerSubmenu('animations', [
        {
          id: 'anim_cat_sit',
          label: 'Сидеть / Лежать',
          grad: ['#38bdf8', '#0284c7'],
          svg: iconSit,
          submenu: [
            makeAnimItem('sit_ground', ['#38bdf8', '#0284c7'], iconSit),
            makeAnimItem('sit_chair',  ['#60a5fa', '#2563eb'], iconSit),
            makeAnimItem('sit_sofa',   ['#818cf8', '#4f46e5'], iconSit),
            makeAnimItem('lie_ground', ['#34d399', '#059669'], iconSit),
            makeAnimItem('lie_heart',  ['#f43f5e', '#be123c'], iconSit)
          ]
        },
        {
          id: 'anim_cat_poses',
          label: 'Стойки и жесты',
          grad: ['#fbbf24', '#d97706'],
          svg: iconPose,
          submenu: [
            makeAnimItem('hands_up',   ['#f87171', '#dc2626'], iconPose),
            makeAnimItem('salute',     ['#34d399', '#059669'], iconPose),
            makeAnimItem('attention',  ['#60a5fa', '#2563eb'], iconPose),
            makeAnimItem('arms_cross', ['#fbbf24', '#d97706'], iconPose),
            makeAnimItem('point_hand', ['#38bdf8', '#0284c7'], iconPose)
          ]
        },
        {
          id: 'anim_cat_dances',
          label: 'Танцы',
          grad: ['#c084fc', '#7e22ce'],
          svg: iconDance,
          submenu: [
            makeAnimItem('dance_lezg',  ['#f43f5e', '#be123c'], iconDance),
            makeAnimItem('dance_mognu', ['#c084fc', '#7e22ce'], iconDance),
            makeAnimItem('dance_67',    ['#38bdf8', '#2563eb'], iconDance),
            makeAnimItem('dance_tango', ['#f59e0b', '#b45309'], iconDance)
          ]
        },
        {
          id: 'anim_cat_sport',
          label: 'Спорт и тренировка',
          grad: ['#34d399', '#059669'],
          svg: iconSport,
          submenu: [
            makeAnimItem('pushups', ['#34d399', '#059669'], iconSport),
            makeAnimItem('squats',  ['#2dd4bf', '#0d9488'], iconSport)
          ]
        },
        {
          id: 'anim_stop',
          label: 'Остановить анимацию',
          grad: ['#ef4444', '#991b1b'],
          svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
          action: () => {
            VL.animations.stop(VL.player);
            if (typeof VL.addChatMessage === 'function') {
              VL.addChatMessage('[Анимации] Текущая анимация остановлена.', '#94a3b8');
            }
          }
        }
      ]);
    }

    // Регистрация команды /anim в чате с автоподсказками
    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('anim', {
        args: ['[название|stop]'],
        suggestions: () => ['stop', ...Object.keys(ANIM_DEFS)],
        desc: 'Запустить или остановить RP-анимацию',
        exec: (args) => {
          const k = (args[0] || '').toLowerCase();
          if (k === 'stop' || k === 'стоп') return VL.animations.stop(VL.player);
          if (!ANIM_DEFS[k]) {
            return VL.addChatMessage(`[Ошибка] Доступные анимации: ${Object.keys(ANIM_DEFS).join(', ')}`, '#f87171');
          }
          VL.animations.play(k, VL.player);
        }
      });
    }
  });
})();
