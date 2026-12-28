(function () {
  'use strict';

  VL.registerModule('gov_uniforms_epaulettes', function (VL) {
    // 11 ДЕТАЛИЗИРОВАННЫХ КОСТЮМОВ ПРАВИТЕЛЬСТВА
    VL.govUniforms = [
      {
        id: 'gov_1_m_white',
        num: 1,
        label: 'Костюм №1 • Мужской (Белая рубашка)',
        desc: 'Чёрные брюки, белая рубашка, классические туфли',
        gender: 'male',
        hasEpaulettes: false,
        style: { topType: 'shirt', topColor: '#f8fafc', bottomType: 'pants', bottomColor: '#0f172a', shoeColor: '#090d16', soleColor: '#1e293b', tieColor: null, hairStyle: 'short' }
      },
      {
        id: 'gov_2_f_skirt',
        num: 2,
        label: 'Костюм №2 • Женский (Длинная юбка)',
        desc: 'Длинная юбка, белая рубашка, туфли, косичка',
        gender: 'female',
        hasEpaulettes: false,
        style: { topType: 'shirt', topColor: '#f8fafc', bottomType: 'long_skirt', bottomColor: '#0f172a', shoeColor: '#090d16', soleColor: '#1e293b', tieColor: null, hairStyle: 'braid' }
      },
      {
        id: 'gov_3_m_blue_blazer',
        num: 3,
        label: 'Костюм №3 • Мужской (Синий пиджак)',
        desc: 'Синий пиджак, белая рубашка, синие джинсы, туфли',
        gender: 'male',
        hasEpaulettes: false,
        style: { topType: 'blazer', topColor: '#1d4ed8', shirtColor: '#f8fafc', bottomType: 'jeans', bottomColor: '#1e3a8a', shoeColor: '#090d16', soleColor: '#1e293b', tieColor: null, hairStyle: 'short' }
      },
      {
        id: 'gov_4_m_fso_armor',
        num: 4,
        label: 'Костюм №4 • Мужской (Охрана / Бронежилет)',
        desc: 'Чёрный костюм, бронежилет, кроссовки, чёрные очки и микрофон в ухе',
        gender: 'male',
        hasEpaulettes: false,
        style: { topType: 'suit', topColor: '#090d16', shirtColor: '#f8fafc', bottomType: 'pants', bottomColor: '#090d16', shoeColor: '#111827', soleColor: '#e2e8f0', hasArmor: true, hasGlasses: true, hasEarpiece: true, hairStyle: 'short' }
      },
      {
        id: 'gov_5_f_fso_ponytail',
        num: 5,
        label: 'Костюм №5 • Женский (Охрана / Хвостик)',
        desc: 'Чёрный костюм, кроссовки, чёрные очки, высокий хвостик',
        gender: 'female',
        hasEpaulettes: false,
        style: { topType: 'suit', topColor: '#090d16', shirtColor: '#f8fafc', bottomType: 'pants', bottomColor: '#090d16', shoeColor: '#111827', soleColor: '#e2e8f0', hasGlasses: true, hairStyle: 'ponytail' }
      },
      {
        id: 'gov_6_m_black_tie',
        num: 6,
        label: 'Костюм №6 • Мужской (Чёрный галстук)',
        desc: 'Чёрный пиджак, чёрный галстук, белая рубашка, чёрные брюки и туфли',
        gender: 'male',
        hasEpaulettes: false,
        style: { topType: 'suit', topColor: '#0f172a', shirtColor: '#f8fafc', bottomType: 'pants', bottomColor: '#0f172a', shoeColor: '#090d16', soleColor: '#1e293b', tieColor: '#090d16', hairStyle: 'short' }
      },
      {
        id: 'gov_7_f_black_tie_braid',
        num: 7,
        label: 'Костюм №7 • Женский (Чёрный галстук)',
        desc: 'Чёрный пиджак, чёрный галстук, белая рубашка, чёрные брюки, туфли, косичка',
        gender: 'female',
        hasEpaulettes: false,
        style: { topType: 'suit', topColor: '#0f172a', shirtColor: '#f8fafc', bottomType: 'pants', bottomColor: '#0f172a', shoeColor: '#090d16', soleColor: '#1e293b', tieColor: '#090d16', hairStyle: 'braid' }
      },
      {
        id: 'gov_8_m_minister_red_tie',
        num: 8,
        label: 'Костюм №8 • Мужской (Министр / Красный галстук)',
        desc: 'Седые волосы, чёрный деловой костюм, красный длинный галстук, коричневые кожаные туфли, золотые часы',
        gender: 'male',
        hasEpaulettes: false,
        style: { topType: 'suit', topColor: '#090d16', shirtColor: '#f8fafc', bottomType: 'pants', bottomColor: '#090d16', shoeColor: '#78350f', soleColor: '#451a03', tieColor: '#dc2626', greyHair: true, goldWatch: true, hairStyle: 'short' }
      },
      {
        id: 'gov_9_f_minister_gold',
        num: 9,
        label: 'Костюм №9 • Женский (Деловой / Золотой ободок)',
        desc: 'Распущенные волосы за спиной, чёрный брючный костюм, красный галстук, золотой браслет, золотой ободок и туфли на высоком каблуке',
        gender: 'female',
        hasEpaulettes: false,
        style: { topType: 'suit', topColor: '#090d16', shirtColor: '#f8fafc', bottomType: 'pants', bottomColor: '#090d16', shoeColor: '#090d16', soleColor: '#dc2626', tieColor: '#dc2626', goldBracelet: true, goldHeadband: true, highHeels: true, hairStyle: 'long_back' }
      },
      {
        id: 'gov_10_m_prosecutor',
        num: 10,
        label: 'Костюм №10 • Прокурор (Синий мундир)',
        desc: 'Синяя фуражка, синий офицерский китель юстиции с погонами и золотыми пуговицами',
        gender: 'male',
        hasEpaulettes: true,
        style: { topType: 'uniform', topColor: '#172554', shirtColor: '#e2e8f0', bottomType: 'pants', bottomColor: '#172554', shoeColor: '#090d16', soleColor: '#1e293b', tieColor: '#0f172a', capColor: '#172554', capBand: '#2563eb', goldButtons: true, hairStyle: 'short' }
      },
      {
        id: 'gov_11_f_prosecutor',
        num: 11,
        label: 'Костюм №11 • Прокурорша (Синий мундир)',
        desc: 'Синяя фуражка, синий офицерский мундир юстиции с погонами и золотыми пуговицами',
        gender: 'female',
        hasEpaulettes: true,
        style: { topType: 'uniform', topColor: '#172554', shirtColor: '#e2e8f0', bottomType: 'pants', bottomColor: '#172554', shoeColor: '#090d16', soleColor: '#1e293b', tieColor: '#0f172a', capColor: '#172554', capBand: '#2563eb', goldButtons: true, hairStyle: 'bun' }
      }
    ];

    // 10 КЛАССНЫХ ЧИНОВ ЮСТИЦИИ (ПРОКУРАТУРЫ) С КАРТИНКИ-РЕФЕРЕНСА
    VL.justiceEpaulettes = [
      { level: 1,  title: 'Юрист 3-го класса',                        stripes: 1, stars: 2, layout: 'line' },
      { level: 2,  title: 'Юрист 2-го класса',                        stripes: 1, stars: 3, layout: 'triangle' },
      { level: 3,  title: 'Юрист 1-го класса',                        stripes: 1, stars: 4, layout: 'four' },
      { level: 4,  title: 'Мл. советник юстиции',                     stripes: 2, stars: 1, layout: 'center' },
      { level: 5,  title: 'Советник юстиции',                         stripes: 2, stars: 2, layout: 'line' },
      { level: 6,  title: 'Ст. советник юстиции',                     stripes: 2, stars: 3, layout: 'triangle' },
      { level: 7,  title: 'Государственный советник юстиции 3-го класса', stripes: 0, stars: 1, layout: 'general1' },
      { level: 8,  title: 'Государственный советник юстиции 2-го класса', stripes: 0, stars: 2, layout: 'general2' },
      { level: 9,  title: 'Государственный советник юстиции 1-го класса', stripes: 0, stars: 3, layout: 'general3' },
      { level: 10, title: 'Действительный государственный советник юстиции', stripes: 0, stars: 1, layout: 'marshal' }
    ];
    // Генератор реалистичного SVG-погона юстиции по уровню классного чина (1–10)
    VL.renderJusticeEpauletteSVG = function (level, vertical = false) {
      const cfg = VL.justiceEpaulettes.find(x => x.level === level) || VL.justiceEpaulettes[0];
      const w = vertical ? 38 : 114;
      const h = vertical ? 96 : 40;
      const viewBox = vertical ? '0 0 38 96' : '0 0 114 40';

      // Синий галун прокуратуры/юстиции с зелёно-голубым кантом
      const bodyShape = vertical
        ? `<polygon points="7,0 31,0 38,16 38,96 0,96 0,16" fill="url(#epBlue)" stroke="#22c55e" stroke-width="1.3"/>`
        : `<polygon points="0,0 98,0 114,8 114,32 98,40 0,40" fill="url(#epBlue)" stroke="#22c55e" stroke-width="1.3"/>`;

      // Золотая форменная пуговица
      const btn = vertical
        ? `<circle cx="19" cy="10" r="4.2" fill="url(#epGold)" stroke="#713f12" stroke-width="0.7"/>`
        : `<circle cx="101" cy="20" r="4.5" fill="url(#epGold)" stroke="#713f12" stroke-width="0.7"/>`;

      // Просветы (1 просвет для юристов 1-3 кл., 2 просвета для советников юстиции, 0 для высших чинов)
      let stripesSvg = '';
      if (cfg.stripes === 1) {
        stripesSvg = vertical
          ? `<line x1="19" y1="18" x2="19" y2="94" stroke="#22c55e" stroke-width="2.2" opacity="0.85"/>`
          : `<line x1="2" y1="20" x2="92" y2="20" stroke="#22c55e" stroke-width="2.2" opacity="0.85"/>`;
      } else if (cfg.stripes === 2) {
        stripesSvg = vertical
          ? `<line x1="12" y1="18" x2="12" y2="94" stroke="#22c55e" stroke-width="2" opacity="0.85"/>
             <line x1="26" y1="18" x2="26" y2="94" stroke="#22c55e" stroke-width="2" opacity="0.85"/>`
          : `<line x1="2" y1="13" x2="92" y2="13" stroke="#22c55e" stroke-width="2" opacity="0.85"/>
             <line x1="2" y1="27" x2="92" y2="27" stroke="#22c55e" stroke-width="2" opacity="0.85"/>`;
      }

      const drawStar = (cx, cy, r = 5.2) => {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const rad = (i * 36 - 90) * Math.PI / 180;
          const radR = i % 2 === 0 ? r : r * 0.42;
          pts.push(`${(cx + radR * Math.cos(rad)).toFixed(1)},${(cy + radR * Math.sin(rad)).toFixed(1)}`);
        }
        return `<polygon points="${pts.join(' ')}" fill="url(#epGold)" stroke="#78350f" stroke-width="0.6"/>`;
      };

      // Расположение звёзд в точности по картинке-референсу
      let starsSvg = '';
      if (!vertical) {
        if (cfg.layout === 'line') {
          starsSvg = drawStar(18, 12, 4.6) + drawStar(18, 28, 4.6);
        } else if (cfg.layout === 'triangle') {
          starsSvg = drawStar(18, 11, 4.5) + drawStar(18, 29, 4.5) + drawStar(38, 20, 4.5);
        } else if (cfg.layout === 'four') {
          starsSvg = drawStar(18, 11, 4.4) + drawStar(18, 29, 4.4) + drawStar(38, 20, 4.4) + drawStar(58, 20, 4.4);
        } else if (cfg.layout === 'center') {
          starsSvg = drawStar(44, 20, 5.2);
        } else if (cfg.layout === 'general1') {
          starsSvg = drawStar(45, 20, 6.8);
        } else if (cfg.layout === 'general2') {
          starsSvg = drawStar(30, 20, 6.6) + drawStar(56, 20, 6.6);
        } else if (cfg.layout === 'general3') {
          starsSvg = drawStar(22, 20, 6.2) + drawStar(45, 20, 6.2) + drawStar(68, 20, 6.2);
        } else if (cfg.layout === 'marshal') {
          // Крупная звезда в дубовых листьях + герб РФ
          starsSvg = `
            <circle cx="26" cy="20" r="10.5" fill="none" stroke="#eab308" stroke-width="1.6" stroke-dasharray="3 1.5"/>
            ${drawStar(26, 20, 7.6)}
            <ellipse cx="62" cy="20" rx="8.5" ry="10.5" fill="url(#epGold)" stroke="#78350f" stroke-width="0.8"/>
            <circle cx="62" cy="18" r="3" fill="#b45309"/>
          `;
        }
      } else {
        if (cfg.layout === 'line') {
          starsSvg = drawStar(11, 74, 4.4) + drawStar(27, 74, 4.4);
        } else if (cfg.layout === 'triangle') {
          starsSvg = drawStar(11, 76, 4.3) + drawStar(27, 76, 4.3) + drawStar(19, 58, 4.3);
        } else if (cfg.layout === 'four') {
          starsSvg = drawStar(11, 78, 4.2) + drawStar(27, 78, 4.2) + drawStar(19, 60, 4.2) + drawStar(19, 42, 4.2);
        } else if (cfg.layout === 'center') {
          starsSvg = drawStar(19, 56, 5);
        } else if (cfg.layout === 'general1') {
          starsSvg = drawStar(19, 55, 6.4);
        } else if (cfg.layout === 'general2') {
          starsSvg = drawStar(19, 68, 6.1) + drawStar(19, 44, 6.1);
        } else if (cfg.layout === 'general3') {
          starsSvg = drawStar(19, 76, 5.6) + drawStar(19, 56, 5.6) + drawStar(19, 36, 5.6);
        } else if (cfg.layout === 'marshal') {
          starsSvg = `
            <circle cx="19" cy="72" r="9.5" fill="none" stroke="#eab308" stroke-width="1.5" stroke-dasharray="3 1.5"/>
            ${drawStar(19, 72, 7)}
            <ellipse cx="19" cy="40" rx="9" ry="7.5" fill="url(#epGold)" stroke="#78350f" stroke-width="0.8"/>
          `;
        }
      }

      return `
        <svg width="${w}" height="${h}" viewBox="${viewBox}" style="display:block;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.65));">
          <defs>
            <linearGradient id="epBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#1e3a8a"/>
              <stop offset="50%" stop-color="#172554"/>
              <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
            <linearGradient id="epGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="50%" stop-color="#eab308"/>
              <stop offset="100%" stop-color="#a16207"/>
            </linearGradient>
          </defs>
          ${bodyShape}
          ${stripesSvg}
          ${btn}
          ${starsSvg}
        </svg>
      `;
    };
    // Применение конкретного костюма Правительства (1–11) на персонажа
    VL.applyGovUniform = function (entity, uniformId) {
      const u = VL.govUniforms.find(x => x.id === uniformId) || VL.govUniforms[0];
      entity.govUniformId = u.id;
      entity.gender = u.gender;
      if (entity.passport) entity.passport.gender = u.gender === 'female' ? 'ЖЕН' : 'МУЖ';
      if (!u.hasEpaulettes) {
        entity.hideEpaulettes = true;
      } else {
        entity.hideEpaulettes = false;
      }
    };

    const prevRenderCharModelGov = VL.renderCharacterModel;
    VL.renderCharacterModel = function (c, p, screenX, screenY, scaleVal, options = {}) {
      if (!p || !p.govUniformId) {
        if (typeof prevRenderCharModelGov === 'function') {
          prevRenderCharModelGov(c, p, screenX, screenY, scaleVal, options);
        }
        return;
      }

      const u = VL.govUniforms.find(x => x.id === p.govUniformId) || VL.govUniforms[0];
      const st = u.style;
      const isFemale = u.gender === 'female';
      const isAir = !options.staticPose && p.z > 0.5;
      const t = options.staticPose ? 0.5 : (p.animTime || 0);
      const facing = options.forceFacing || p.facing || 'down';
      const isSide = facing === 'left' || facing === 'right';
      const dirSign = facing === 'left' ? -1 : 1;
      const isMoving = !options.staticPose && !isAir && (p.anim === 'walk' || p.anim === 'run');

      let phaseL = 0, phaseR = 0, liftL = 0, liftR = 0;
      if (isMoving) {
        phaseL = Math.sin(t);
        phaseR = Math.sin(t + Math.PI);
        liftL = Math.max(0, -Math.cos(t));
        liftR = Math.max(0, -Math.cos(t + Math.PI));
      }
      const stride = 8.5;
      const bob = isMoving ? Math.abs(Math.sin(t)) * 2 : Math.sin(t) * 0.6;

      c.save();
      c.translate(screenX, screenY);
      c.scale(scaleVal, scaleVal);

      if (options.drawFloorShadow) {
        const sg = c.createRadialGradient(0, 2, 2, 0, 2, 25);
        sg.addColorStop(0, 'rgba(5, 8, 14, 0.45)');
        sg.addColorStop(1, 'rgba(5, 8, 14, 0)');
        c.fillStyle = sg;
        c.beginPath(); c.ellipse(0, 2, 25, 8, 0, 0, Math.PI * 2); c.fill();
      }

      const hipY = -36 + bob;
      const shoulderY = (isFemale ? -64 : -66) + bob;
      const headX = isSide ? dirSign * 1.2 : 0;
      const headY = shoulderY - 10.5;
      const hairCol = st.greyHair ? '#d1d5db' : (p.appearance.hairColor || '#2c1b12');

      let footLX = isSide ? phaseL * stride * dirSign : -6.6;
      let footLY = isSide ? -liftL * 4.5 : (phaseL * 3.5 - liftL * 4);
      let footRX = isSide ? phaseR * stride * dirSign : 6.6;
      let footRY = isSide ? -liftR * 4.5 : (phaseR * 3.5 - liftR * 4);

      // 1. РАСПУЩЕННЫЕ ВОЛОСЫ (Костюм №9) — РИСУЮТСЯ СТРОГО ПОЗАДИ ГОЛОВЫ И ТЕЛА (НЕ ПЕРЕД НИМ!)
      if (isFemale && st.hairStyle === 'long_back') {
        c.fillStyle = hairCol;
        c.strokeStyle = 'rgba(0,0,0,0.4)';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(headX - 10.5, headY - 3);
        c.quadraticCurveTo(headX - 13.5, shoulderY + 14, headX - 11, shoulderY + 26);
        c.lineTo(headX + 11, shoulderY + 26);
        c.quadraticCurveTo(headX + 13.5, shoulderY + 14, headX + 10.5, headY - 3);
        c.closePath();
        c.fill(); c.stroke();
      }

      // 2. ОБУВЬ (классические туфли, коричневые кожаные туфли №8, кроссовки №4/№5 или туфли на высоком каблуке №9)
      const drawGovShoe = (fx, fy) => {
        c.save();
        c.translate(fx, fy);
        if (st.highHeels) {
          // Туфли на высоком каблуке (Костюм №9)
          c.fillStyle = st.shoeColor;
          c.beginPath();
          c.moveTo(-5, -4); c.lineTo(5, -4); c.lineTo(6, 2); c.lineTo(-5, 2);
          c.closePath(); c.fill();
          // Шпилька каблука и красная подошва
          c.fillStyle = '#090d16';
          c.fillRect(-4.5, 2, 1.8, 4.5);
          c.fillStyle = '#dc2626';
          c.fillRect(-1, 2, 6.5, 1.5);
        } else {
          c.fillStyle = st.soleColor || '#1e293b';
          c.beginPath(); c.roundRect(isSide ? dirSign * 2 - 7 : -5.5, -1.5, isSide ? 15 : 11, 5.5, 2); c.fill();
          c.fillStyle = st.shoeColor || '#090d16';
          c.beginPath(); c.roundRect(isSide ? dirSign * 2 - 6.5 : -5.2, -4.2, isSide ? 14 : 10.4, 4.5, 3); c.fill();
        }
        c.restore();
      };
      drawGovShoe(footLX, footLY);
      drawGovShoe(footRX, footRY);

      // 3. НИЗ (Длинная юбка №2, синие джинсы №3 или классические брюки)
      if (st.bottomType === 'long_skirt') {
        // Длинная юбка в пол (Костюм №2)
        c.fillStyle = st.bottomColor;
        c.strokeStyle = '#000000';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(-10.5, hipY);
        c.lineTo(10.5, hipY);
        c.lineTo(14.5, -4);
        c.lineTo(-14.5, -4);
        c.closePath();
        c.fill(); c.stroke();
      } else {
        const legW = isFemale ? 10 : 12.8;
        const drawTrousers = (hx, fx, fy) => {
          c.fillStyle = st.bottomColor;
          c.strokeStyle = '#05080f';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(hx - legW * 0.45, hipY);
          c.lineTo(hx + legW * 0.45, hipY);
          c.lineTo(fx + legW * 0.5, fy - 2);
          c.lineTo(fx - legW * 0.5, fy - 2);
          c.closePath();
          c.fill(); c.stroke();
        };
        drawTrousers(-5.8, footLX, footLY);
        drawTrousers(5.8, footRX, footRY);
      }

      // 4. ТОРС (Белая рубашка, синий/чёрный пиджак, прокурорский мундир с золотыми пуговицами)
      const torsoW = isFemale ? (isSide ? 18 : 25) : (isSide ? 21 : 30);
      const torsoH = (hipY - shoulderY) + 5;
      c.fillStyle = st.topColor;
      c.strokeStyle = '#05080f';
      c.lineWidth = 1.1;

      if (isFemale && !isSide) {
        c.beginPath();
        c.moveTo(-torsoW * 0.48, shoulderY + 2);
        c.quadraticCurveTo(0, shoulderY - 2, torsoW * 0.48, shoulderY + 2);
        c.lineTo(torsoW * 0.37, shoulderY + torsoH * 0.55);
        c.lineTo(torsoW * 0.48, hipY + 3);
        c.lineTo(-torsoW * 0.48, hipY + 3);
        c.lineTo(-torsoW * 0.37, shoulderY + torsoH * 0.55);
        c.closePath();
        c.fill(); c.stroke();
      } else {
        c.beginPath();
        c.roundRect(-torsoW * 0.5, shoulderY, torsoW, torsoH, [8, 8, 4, 4]);
        c.fill(); c.stroke();
      }

      // Вырез белой рубашки под пиджаком + галстук (чёрный или длинный красный) + пуговицы
      if (!isSide && facing === 'down') {
        if (st.shirtColor) {
          c.fillStyle = st.shirtColor;
          c.beginPath();
          c.moveTo(-5.5, shoulderY);
          c.lineTo(5.5, shoulderY);
          c.lineTo(0, shoulderY + 15);
          c.closePath();
          c.fill();
        }
        if (st.tieColor) {
          c.fillStyle = st.tieColor;
          c.beginPath();
          c.moveTo(-1.8, shoulderY + 2);
          c.lineTo(1.8, shoulderY + 2);
          c.lineTo(2.4, shoulderY + 19);
          c.lineTo(0, shoulderY + 22);
          c.lineTo(-2.4, shoulderY + 19);
          c.closePath();
          c.fill();
        }
        if (st.goldButtons) {
          c.fillStyle = '#facc15';
          for (let b = 0; b < 3; b++) {
            c.beginPath(); c.arc(0, shoulderY + 12 + b * 6, 1.3, 0, Math.PI * 2); c.fill();
          }
        }
      }

      // Бронежилет ФСО (Костюм №4)
      if (st.hasArmor) {
        c.fillStyle = '#111827';
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 0.9;
        c.beginPath();
        c.roundRect(-torsoW * 0.45, shoulderY + 4, torsoW * 0.9, torsoH * 0.68, 4);
        c.fill(); c.stroke();
      }

      // 5. РУКИ + ЗОЛОТЫЕ ЧАСЫ (Костюм №8) / ЗОЛОТОЙ БРАСЛЕТ (Костюм №9)
      const armW = isFemale ? 6 : 8;
      if (!isSide) {
        const armL = phaseR * 3.5;
        const armR = phaseL * 3.5;
        c.strokeStyle = st.topColor;
        c.lineWidth = armW; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-torsoW * 0.48, shoulderY + 4); c.lineTo(-torsoW * 0.52 - 2, shoulderY + 20 + armL);
        c.moveTo(torsoW * 0.48, shoulderY + 4); c.lineTo(torsoW * 0.52 + 2, shoulderY + 20 + armR);
        c.stroke();

        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.arc(-torsoW * 0.52 - 2, shoulderY + 21 + armL, 2.8, 0, Math.PI * 2);
        c.arc(torsoW * 0.52 + 2, shoulderY + 21 + armR, 2.8, 0, Math.PI * 2);
        c.fill();

        if (st.goldWatch || st.goldBracelet) {
          c.fillStyle = '#facc15';
          c.fillRect(torsoW * 0.52 - 0.5, shoulderY + 17 + armR, 5, 2.3);
        }
      } else {
        const swing = phaseR * 8;
        c.strokeStyle = st.topColor;
        c.lineWidth = armW; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(0, shoulderY + 4); c.lineTo(swing * dirSign, shoulderY + 20);
        c.stroke();
      }

      // 6. ГОЛОВА, ПРИЧЁСКИ (Косичка №2/№7, Хвостик №5, Седые волосы №8), ОЧКИ, ГАРНИТУРА В УХЕ, ЗОЛОТОЙ ОБОДОК, ФУРАЖКА ПРОКУРОРА
      c.fillStyle = p.appearance.skinTone;
      c.beginPath(); c.arc(headX, headY, isFemale ? 8.8 : 9.4, 0, Math.PI * 2); c.fill();

      // Хвостик (Костюм №5)
      if (isFemale && st.hairStyle === 'ponytail') {
        c.fillStyle = hairCol;
        c.beginPath();
        c.arc(headX + (isSide ? -dirSign * 9 : 7), headY - 5, 5.5, 0, Math.PI * 2);
        c.fill();
      }

      // Лицо
      if (facing === 'down') {
        c.fillStyle = '#1e293b';
        c.beginPath();
        c.arc(headX - 3, headY + 0.3, 1.15, 0, Math.PI * 2);
        c.arc(headX + 3, headY + 0.3, 1.15, 0, Math.PI * 2);
        c.fill();
        if (isFemale) {
          c.fillStyle = '#e11d48';
          c.beginPath(); c.ellipse(headX, headY + 4.3, 2.1, 1, 0, 0, Math.PI * 2); c.fill();
        }
      } else if (isSide) {
        c.fillStyle = '#1e293b';
        c.beginPath(); c.arc(headX + dirSign * 4.8, headY + 0.2, 1.15, 0, Math.PI * 2); c.fill();
      }

      // Чёрные очки охраны (Костюмы №4 и №5)
      if (st.hasGlasses && facing === 'down') {
        c.fillStyle = '#090d16';
        c.strokeStyle = '#475569'; c.lineWidth = 0.8;
        c.beginPath();
        c.roundRect(headX - 6.5, headY - 1.5, 5.5, 3.4, 1.4);
        c.roundRect(headX + 1, headY - 1.5, 5.5, 3.4, 1.4);
        c.fill(); c.stroke();
      }

      // Микрофон / гарнитура в ухе (Костюм №4)
      if (st.hasEarpiece && facing === 'down') {
        c.strokeStyle = '#38bdf8'; c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(headX + 8.8, headY + 1);
        c.lineTo(headX + 5.5, headY + 3.5);
        c.stroke();
      }

      // Верхняя причёска
      c.fillStyle = hairCol;
      c.beginPath();
      c.arc(headX, headY - 2.1, isFemale ? 9.5 : 10, Math.PI * 0.9, Math.PI * 2.1);
      c.fill();

      // Косичка на плечо (Костюмы №2 и №7)
      if (isFemale && st.hairStyle === 'braid') {
        c.fillStyle = hairCol;
        for (let b = 0; b < 5; b++) {
          c.beginPath();
          c.arc(headX + 8.5, headY + 3 + b * 3.8, 2.5 - b * 0.15, 0, Math.PI * 2);
          c.fill();
        }
      }

      // Золотой ободок на голове (Костюм №9)
      if (st.goldHeadband) {
        c.strokeStyle = '#facc15';
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(headX, headY - 1.5, 9.2, Math.PI * 1.15, Math.PI * 1.85);
        c.stroke();
      }

      // Синяя фуражка прокурора / прокурорши (Костюмы №10 и №11)
      if (st.capColor) {
        c.fillStyle = st.capColor;
        c.beginPath();
        c.ellipse(headX, headY - 7.5, 12.5, 4.5, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = st.capBand || '#2563eb';
        c.fillRect(headX - 8.5, headY - 6, 17, 2.5);
        c.fillStyle = '#090d16';
        c.fillRect(headX - 7.5, headY - 3.8, 15, 2.2);
        // Золотая кокарда
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(headX, headY - 6.8, 1.8, 0, Math.PI * 2); c.fill();
      }

      c.restore();
    };
    // Скрываем или показываем 2 погона в левом нижнем углу над картой в зависимости от формы/организации
    VL.on('update', () => {
      const epHud = document.getElementById('vl-epaulettes-hud');
      if (!epHud) return;
      const fr = VL.player.fraction || {};
      if (!fr.id || VL.player.hideEpaulettes) {
        epHud.classList.remove('visible');
        return;
      }

      // Если игрок в Правительстве в прокурорском мундире — рисуем настоящие погоны юстиции с картинки
      if (fr.id === 'gov' && !VL.player.hideEpaulettes) {
        epHud.classList.add('visible');
        const svgBoard = VL.renderJusticeEpauletteSVG(fr.rank || 1, true);
        const rankObj = VL.justiceEpaulettes.find(x => x.level === (fr.rank || 1)) || VL.justiceEpaulettes[0];
        const key = `${fr.id}_${fr.rank}_${rankObj.title}`;
        if (epHud.dataset.lastKey !== key) {
          epHud.dataset.lastKey = key;
          epHud.innerHTML = `
            ${svgBoard}
            ${svgBoard}
            <div class="vl-ep-rank-pill">
              <div style="color:#facc15;font-size:9px;">ПРОКУРАТУРА / ЮСТИЦИЯ</div>
              <div>${fr.rankTitle || rankObj.title}</div>
            </div>
          `;
        }
      }
    });
    const modalStyle = document.createElement('style');
    modalStyle.textContent = `
      #vl-visual-picker-overlay {
        position: fixed; inset: 0; z-index: 485;
        display: none; align-items: center; justify-content: center;
        background: rgba(5, 8, 15, 0.8); backdrop-filter: blur(10px);
      }
      #vl-visual-picker-overlay.open { display: flex; }

      .vl-vp-window {
        width: 820px; max-width: 96vw; max-height: 88vh; border-radius: 18px;
        background: linear-gradient(155deg, rgba(18, 24, 38, 0.98), rgba(10, 14, 22, 0.99));
        border: 1.5px solid rgba(56, 189, 248, 0.45);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.88);
        padding: 18px 22px; display: flex; flex-direction: column; gap: 14px;
        color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .vl-vp-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 10px; overflow-y: auto; padding-right: 4px;
      }
      .vl-vp-card {
        border-radius: 12px; padding: 10px; cursor: pointer;
        background: rgba(15, 23, 42, 0.88); border: 1.5px solid rgba(255, 255, 255, 0.12);
        display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px;
        transition: border-color 0.16s, transform 0.14s, background 0.16s;
      }
      .vl-vp-card:hover { border-color: #38bdf8; background: rgba(30, 41, 59, 0.85); transform: translateY(-2px); }
      .vl-vp-card.active { border-color: #facc15; background: rgba(250, 204, 21, 0.12); }
    `;
    document.head.appendChild(modalStyle);

    const vpOverlay = document.createElement('div');
    vpOverlay.id = 'vl-visual-picker-overlay';
    document.body.appendChild(vpOverlay);

    function closeVisualPicker() {
      vpOverlay.classList.remove('open');
      vpOverlay.innerHTML = '';
    }

    // 1. ВИЗУАЛЬНОЕ МЕНЮ ВЫБОРА ФОРМЫ С ЖИВЫМИ КАРТИНКАМИ ВСЕХ 11 КОСТЮМОВ ПРАВИТЕЛЬСТВА
    VL.openUniformVisualPicker = function (targetEntity, onDone) {
      const cardsHtml = VL.govUniforms.map((u, idx) => `
        <div class="vl-vp-card ${targetEntity.govUniformId === u.id ? 'active' : ''}" data-uidx="${idx}">
          <canvas id="vl-u-prev-${idx}" width="110" height="145" style="border-radius:8px;background:radial-gradient(circle,rgba(56,189,248,0.14),rgba(10,14,22,0.8));"></canvas>
          <div style="font-size:11.5px;font-weight:800;color:#fff;">${u.label}</div>
          <div style="font-size:9.5px;color:#94a3b8;line-height:1.25;">${u.desc}</div>
        </div>
      `).join('');

      vpOverlay.innerHTML = `
        <div class="vl-vp-window">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div>
              <div style="font-size:10px;font-weight:900;color:#38bdf8;letter-spacing:1px;">ГАРДЕРОБ ОРГАНИЗАЦИИ</div>
              <div style="font-size:17px;font-weight:900;">ВЫБЕРИТЕ КОМПЛЕКТ ФОРМЫ ДЛЯ: ${targetEntity.name.toUpperCase()}</div>
            </div>
            <button id="vl-vp-close" class="vl-fp-btn ghost" style="color:#f87171;">✕</button>
          </div>
          <div class="vl-vp-grid">${cardsHtml}</div>
        </div>
      `;
      vpOverlay.classList.add('open');
      document.getElementById('vl-vp-close').onclick = closeVisualPicker;

      // Отрисовываем живой рендер каждого из 11 костюмов на мини-подиуме карточки
      VL.govUniforms.forEach((u, idx) => {
        const cv = document.getElementById(`vl-u-prev-${idx}`);
        if (!cv) return;
        const ctx = cv.getContext('2d');
        const dummy = Object.assign({}, targetEntity, {
          govUniformId: u.id,
          gender: u.gender,
          appearance: Object.assign({}, targetEntity.appearance)
        });
        VL.renderCharacterModel(ctx, dummy, cv.width * 0.5, cv.height - 10, 1.35, { staticPose: true, forceFacing: 'down' });
      });

      vpOverlay.querySelectorAll('[data-uidx]').forEach(card => {
        card.onclick = () => {
          const u = VL.govUniforms[parseInt(card.dataset.uidx, 10)];
          VL.applyGovUniform(targetEntity, u.id);
          const dative = VL.toDativeName ? VL.toDativeName(targetEntity.name) : targetEntity.name;
          VL.addChatMessage(`${VL.player.name} выдал(а) «${u.label}» для ${dative}.`, '#d8b4fe');
          closeVisualPicker();
          if (typeof onDone === 'function') onDone();
        };
      });
    };

    // 2. ВИЗУАЛЬНОЕ МЕНЮ ВЫБОРА ПОГОН С ПОЛНОЦЕННЫМИ КАРТИНКАМИ 10 КЛАССНЫХ ЧИНОВ ЮСТИЦИИ
    VL.openEpaulettesVisualPicker = function (targetEntity, onDone) {
      const cardsHtml = VL.justiceEpaulettes.map((ep, idx) => `
        <div class="vl-vp-card ${(targetEntity.fraction && targetEntity.fraction.rank === ep.level) ? 'active' : ''}" data-epidx="${idx}" style="padding:12px 10px;">
          <div style="margin:4px 0;">${VL.renderJusticeEpauletteSVG(ep.level, false)}</div>
          <div style="font-size:11.5px;font-weight:800;color:#facc15;">${ep.title}</div>
          <div style="font-size:10px;color:#94a3b8;">Классный чин (${ep.level} ранг)</div>
        </div>
      `).join('');

      vpOverlay.innerHTML = `
        <div class="vl-vp-window" style="width:740px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div>
              <div style="font-size:10px;font-weight:900;color:#facc15;letter-spacing:1px;">КЛАССНЫЕ ЧИНЫ ЮСТИЦИИ</div>
              <div style="font-size:17px;font-weight:900;">ВЫБЕРИТЕ ПОГОНЫ ДЛЯ: ${targetEntity.name.toUpperCase()}</div>
            </div>
            <button id="vl-vp-close" class="vl-fp-btn ghost" style="color:#f87171;">✕</button>
          </div>
          <div class="vl-vp-grid" style="grid-template-columns:repeat(auto-fill, minmax(210px, 1fr));">${cardsHtml}</div>
        </div>
      `;
      vpOverlay.classList.add('open');
      document.getElementById('vl-vp-close').onclick = closeVisualPicker;

      vpOverlay.querySelectorAll('[data-epidx]').forEach(card => {
        card.onclick = () => {
          const ep = VL.justiceEpaulettes[parseInt(card.dataset.epidx, 10)];
          targetEntity.fraction.rank = ep.level;
          targetEntity.fraction.rankTitle = ep.title;
          targetEntity.hideEpaulettes = false;
          // Автоматически надеваем прокурорский мундир при присвоении классного чина юстиции
          if (!targetEntity.govUniformId || !targetEntity.govUniformId.includes('prosecutor')) {
            VL.applyGovUniform(targetEntity, targetEntity.gender === 'female' ? 'gov_11_f_prosecutor' : 'gov_10_m_prosecutor');
          }
          const dative = VL.toDativeName ? VL.toDativeName(targetEntity.name) : targetEntity.name;
          VL.addChatMessage(`${VL.player.name} присвоил(а) классный чин «${ep.title}» и вручил(а) погоны ${dative}.`, '#d8b4fe');
          closeVisualPicker();
          if (typeof onDone === 'function') onDone();
        };
      });
    };

    // 3. ОКНО ВЫБОРА ОТДЕЛА ИЗ СПИСКА И РУЧНОГО ВВОДА ТЭГА
    VL.openDeptAndTagModal = function (targetEntity, cfg, onDone) {
      const depts = (cfg && cfg.departments) || ['Аппарат', 'Прокуратура', 'Охрана (ФСО)', 'Лицензирование'];
      const opts = depts.map(d => `<option value="${d}" ${targetEntity.fraction.department === d ? 'selected' : ''}>${d}</option>`).join('');

      vpOverlay.innerHTML = `
        <div class="vl-vp-window" style="width:420px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div style="font-size:16px;font-weight:900;color:#38bdf8;">ОТДЕЛ И ТЭГ СОТРУДНИКА</div>
            <button id="vl-vp-close" class="vl-fp-btn ghost" style="color:#f87171;">✕</button>
          </div>
          <div style="font-size:12px;color:#94a3b8;">Сотрудник: <b style="color:#fff;">${targetEntity.name}</b></div>
          <div>
            <div style="font-size:11px;font-weight:800;color:#cbd5e1;margin-bottom:4px;">Выберите отдел организации:</div>
            <select id="vl-dt-dept" class="vl-fp-search">${opts}</select>
          </div>
          <div>
            <div style="font-size:11px;font-weight:800;color:#cbd5e1;margin-bottom:4px;">Впишите значение тэга (или оставьте пустым):</div>
            <input id="vl-dt-tag" class="vl-fp-search" type="text" placeholder="Например: Прокурор / Нач. Охраны" value="${targetEntity.fraction.tag || ''}">
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
            <button id="vl-dt-cancel" class="vl-fp-btn ghost">Отмена</button>
            <button id="vl-dt-save" class="vl-fp-btn primary" style="background:#0284c7;color:#fff;">Применить</button>
          </div>
        </div>
      `;
      vpOverlay.classList.add('open');
      const tagInp = document.getElementById('vl-dt-tag');
      tagInp.addEventListener('keydown', e => e.stopPropagation());
      document.getElementById('vl-vp-close').onclick = closeVisualPicker;
      document.getElementById('vl-dt-cancel').onclick = closeVisualPicker;
      document.getElementById('vl-dt-save').onclick = () => {
        targetEntity.fraction.department = document.getElementById('vl-dt-dept').value;
        targetEntity.fraction.tag = tagInp.value.trim();
        const dative = VL.toDativeName ? VL.toDativeName(targetEntity.name) : targetEntity.name;
        VL.addChatMessage(`${VL.player.name} назначил(а) отдел «${targetEntity.fraction.department}»${targetEntity.fraction.tag ? ` и тэг [${targetEntity.fraction.tag}]` : ''} для ${dative}.`, '#d8b4fe');
        closeVisualPicker();
        if (typeof onDone === 'function') onDone();
      };
    };

    // Перехватываем нажатия на «Сменить форму», «Сменить погоны» и «Установить тэг / отдел» в планшете фракции
    if (VL.fractionPanel && typeof VL.fractionPanel.bindMainEvents === 'function') {
      const origBind = VL.fractionPanel.bindMainEvents.bind(VL.fractionPanel);
      VL.fractionPanel.bindMainEvents = function (cfg, target) {
        origBind(cfg, target);
        if (!target) return;

        const btnUniform = document.querySelector('[data-act="uniform"]');
        if (btnUniform) {
          btnUniform.onclick = () => VL.openUniformVisualPicker(target, () => this.render());
        }
        const btnEp = document.querySelector('[data-act="epaulettes"]');
        if (btnEp) {
          btnEp.onclick = () => VL.openEpaulettesVisualPicker(target, () => this.render());
        }
        const btnTag = document.querySelector('[data-act="tag"]');
        if (btnTag) {
          btnTag.onclick = () => VL.openDeptAndTagModal(target, cfg, () => this.render());
        }
      };
    }

    // При старте в Правительстве по умолчанию ставим Костюм №1 (без погон), пока не выбраны прокурорские погоны/форма
    VL.on('update', () => {
      const fr = VL.player.fraction || {};
      if (fr.id === 'gov' && !VL.player.govUniformId) {
        VL.applyGovUniform(VL.player, 'gov_1_m_white');
      } else if (!fr.id && VL.player.govUniformId) {
        delete VL.player.govUniformId;
        delete VL.player.hideEpaulettes;
      }
    });
  });
})();
