(function () {
  'use strict';

  VL.registerModule('ultimate_fix_uniforms_and_cars', function (VL) {
    // 1. УБИРАЕМ МЕШАЮЩИЙ СТАРЫЙ ВИДЖЕТ ПОГОН НАД КАРТОЙ И КОНФЛИКТНЫЙ СЛОЙ 52
    const oldEpStyle = document.createElement('style');
    oldEpStyle.textContent = `#vl-epaulettes-hud { display: none !important; }`;
    document.head.appendChild(oldEpStyle);

    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => l.priority !== 52);
    }

    // Вычищаем старые однотипные заготовки машин из localStorage и мира
    if (!localStorage.getItem('vl_hd_cars_clean_v3')) {
      localStorage.removeItem('vl_saved_world_vehicles_v1');
      if (Array.isArray(VL.fractionVehicles)) VL.fractionVehicles.length = 0;
      localStorage.setItem('vl_hd_cars_clean_v3', '1');
    }

    // 2. ВОЗВРАЩАЕМ В ПРАВИТЕЛЬСТВО ФОРМУ ФСО (МУЖ И ЖЕН), ПРОКУРАТУРЫ И ПОГОНЫ МИНЮСТИЦИИ
    VL.fractionUniformCatalog = VL.fractionUniformCatalog || {};
    VL.fractionUniformCatalog.gov = [
      { id: 'gov_intern', name: 'Деловой костюм стажёра', top: '#475569', pants: '#1e293b', shirt: '#f8fafc', tie: '#334155', hat: 'none', badge: 'ПРАВ-ВО' },
      { id: 'gov_staff', name: 'Костюм сотрудника аппарата', top: '#1e3a8a', pants: '#0f172a', shirt: '#e0f2fe', tie: '#1d4ed8', hat: 'none', badge: 'СОВЕТНИК' },
      { id: 'gov_fso_male', name: 'Форма сотрудника ФСО (Мужской костюм + гарнитура)', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#090d16', hat: 'none', earpiece: true, badge: 'ФСО РФ' },
      { id: 'gov_fso_fem', name: 'Форма сотрудницы ФСО (Женский костюм + гарнитура)', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#090d16', hat: 'none', isSkirt: true, earpiece: true, badge: 'ФСО РФ' },
      { id: 'gov_prok_male', name: 'Мундир Прокуратуры РФ (Мужской)', top: '#172554', pants: '#172554', shirt: '#e0f2fe', tie: '#0f172a', hat: 'peaked_prok', goldTrim: true, stripe: '#2563eb', badge: 'ПРОКУРАТУРА' },
      { id: 'gov_prok_fem', name: 'Мундир Прокуратуры РФ (Женский)', top: '#172554', pants: '#172554', shirt: '#e0f2fe', tie: '#0f172a', hat: 'peaked_prok', isSkirt: true, goldTrim: true, badge: 'ПРОКУРАТУРА' },
      { id: 'gov_gold', name: 'Парадный китель Правительства / Губернатора', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#ca8a04', hat: 'none', goldTrim: true, badge: 'ГЕРБ ПК' },
      { id: 'gov_female', name: 'Женский деловой костюм Правительства', top: '#1e293b', pants: '#1e293b', shirt: '#f8fafc', tie: '#dc2626', hat: 'none', isSkirt: true, badge: 'ПРАВ-ВО' }
    ];

    // Обновлённая база погон: МинЮстиция (Классные чины юстиции) для Правительства + чистые звания без дублей для ФСБ/МВД/ФСИН/Армии
    const RANKS_LIST = [
      { id: 'r1', title: 'Рядовой', genTitle: 'Рядовой', type: 'empty' },
      { id: 'r2', title: 'Младший сержант', genTitle: 'Младший сержант', type: 'stripes', count: 2 },
      { id: 'r3', title: 'Сержант', genTitle: 'Сержант', type: 'stripes', count: 3 },
      { id: 'r4', title: 'Старший сержант', genTitle: 'Старший сержант', type: 'stripe_wide', count: 1 },
      { id: 'r5', title: 'Старшина', genTitle: 'Старшина', type: 'stripe_t', count: 1 },
      { id: 'r6', title: 'Прапорщик', genTitle: 'Прапорщик', type: 'small_stars', count: 2 },
      { id: 'r7', title: 'Старший прапорщик', genTitle: 'Старший прапорщик', type: 'small_stars', count: 3 },
      { id: 'r8', title: 'Младший лейтенант', genTitle: 'Младший лейтенант', type: 'lt_stars', count: 1 },
      { id: 'r9', title: 'Лейтенант', genTitle: 'Лейтенант', type: 'lt_stars', count: 2 },
      { id: 'r10', title: 'Старший лейтенант', genTitle: 'Старший лейтенант', type: 'lt_stars', count: 3 },
      { id: 'r11', title: 'Капитан', genTitle: 'Капитан', type: 'lt_stars', count: 4 },
      { id: 'r12', title: 'Майор', genTitle: 'Майор', type: 'maj_stars', count: 1 },
      { id: 'r13', title: 'Подполковник', genTitle: 'Подполковник', type: 'maj_stars', count: 2 },
      { id: 'r14', title: 'Полковник', genTitle: 'Полковник', type: 'maj_stars', count: 3 },
      { id: 'r15', title: 'Генерал-майор', genTitle: 'Генерал-майор', type: 'gen_stars', count: 1 },
      { id: 'r16', title: 'Генерал-лейтенант', genTitle: 'Генерал-лейтенант', type: 'gen_stars', count: 2 },
      { id: 'r17', title: 'Генерал-полковник', genTitle: 'Генерал-полковник', type: 'gen_stars', count: 3 },
      { id: 'r18', title: 'Генерал службы', genTitle: 'Генерал армии', type: 'gen_stars', count: 4 }
    ];

    VL.getFractionEpaulettesList = function (fracId) {
      if (!fracId || fracId === 'ems' || fracId === 'trk') return [];
      if (fracId === 'gov') {
        return [
          { id: 'jus_1', title: 'Юрист 3-го класса (МинЮст)', type: 'small_stars', count: 1 },
          { id: 'jus_2', title: 'Юрист 2-го класса (МинЮст)', type: 'small_stars', count: 2 },
          { id: 'jus_3', title: 'Юрист 1-го класса (МинЮст)', type: 'small_stars', count: 3 },
          { id: 'jus_4', title: 'Младший советник юстиции', type: 'lt_stars', count: 1 },
          { id: 'jus_5', title: 'Советник юстиции', type: 'lt_stars', count: 2 },
          { id: 'jus_6', title: 'Старший советник юстиции', type: 'lt_stars', count: 3 },
          { id: 'jus_7', title: 'Гос. советник юстиции 3 класса', type: 'gen_stars', count: 1 },
          { id: 'jus_8', title: 'Гос. советник юстиции 2 класса', type: 'gen_stars', count: 2 },
          { id: 'jus_9', title: 'Гос. советник юстиции 1 класса', type: 'gen_stars', count: 3 },
          { id: 'jus_10', title: 'Действительный гос. советник юстиции РФ', type: 'gen_stars', count: 4 },
          { id: 'gov_gub', title: 'Губернатор Приморского края', type: 'gen_stars', count: 3 }
        ];
      }
      const suffix = { mvd: ' полиции', fsb: ' ФСБ РФ', fsin: ' внутренней службы РФ', army: ' ВС РФ' }[fracId] || '';
      const list = RANKS_LIST.map(item => ({
        id: `${fracId}_${item.id}`,
        title: item.id === 'r18' && fracId === 'mvd' ? 'Генерал полиции РФ' : (item.id === 'r18' ? `${item.genTitle}${suffix}` : `${item.title}${suffix}`),
        type: item.type,
        count: item.count || 0
      }));
      if (fracId === 'army') list.splice(1, 0, { id: 'army_efr', title: 'Ефрейтор ВС РФ', type: 'stripes', count: 1 });
      return list;
    };

    VL.renderEpauletteSvg = function (fracId, epObj, isParade = false) {
      if (!epObj) return '';
      let bg = '#2c4c6e', piping = '#dc2626';
      if (fracId === 'fsb') { bg = '#181c24'; piping = '#2563eb'; }
      else if (fracId === 'fsin') { bg = '#1e293b'; piping = '#9f1239'; }
      else if (fracId === 'army') { bg = '#4b5a3e'; piping = '#dc2626'; }
      else if (fracId === 'gov') { bg = '#172554'; piping = '#10b981'; } // Синие с зелёным кантом МинЮстиции
      if (isParade && (fracId === 'mvd' || fracId === 'fsb')) { bg = '#f8fafc'; piping = '#2563eb'; }

      let marks = '';
      if (epObj.type === 'stripes') {
        for (let i = 0; i < epObj.count; i++) marks += `<rect x="4" y="${36 - i * 6}" width="18" height="3" fill="#facc15"/>`;
      } else if (epObj.type === 'stripe_wide') {
        marks += `<rect x="4" y="32" width="18" height="6" fill="#facc15"/>`;
      } else if (epObj.type === 'stripe_t') {
        marks += `<rect x="4" y="34" width="18" height="5" fill="#facc15"/><rect x="10.5" y="16" width="5" height="20" fill="#facc15"/>`;
      } else if (epObj.type === 'small_stars' || epObj.type === 'lt_stars') {
        marks += `<line x1="13" y1="8" x2="13" y2="50" stroke="${piping}" stroke-width="1.6"/>`;
        const ys = epObj.count === 1 ? [34] : epObj.count === 2 ? [26, 38] : epObj.count === 3 ? [20, 32, 42] : [15, 24, 33, 42];
        ys.forEach(y => { marks += `<circle cx="13" cy="${y}" r="2.3" fill="#facc15" stroke="#78350f" stroke-width="0.6"/>`; });
      } else if (epObj.type === 'maj_stars') {
        marks += `<line x1="9" y1="8" x2="9" y2="50" stroke="${piping}" stroke-width="1.6"/><line x1="17" y1="8" x2="17" y2="50" stroke="${piping}" stroke-width="1.6"/>`;
        const pts = epObj.count === 1 ? [[13, 32]] : epObj.count === 2 ? [[9, 34], [17, 34]] : [[13, 21], [9, 35], [17, 35]];
        pts.forEach(([x, y]) => { marks += `<circle cx="${x}" cy="${y}" r="3" fill="#facc15" stroke="#78350f" stroke-width="0.6"/>`; });
      } else if (epObj.type === 'gen_stars') {
        const ys = epObj.count === 1 ? [32] : epObj.count === 2 ? [24, 38] : epObj.count === 3 ? [18, 30, 42] : [14, 24, 34, 44];
        ys.forEach(y => { marks += `<polygon points="13,${y - 4} 14.3,${y - 1} 17.5,${y - 1} 15,${y + 1.2} 16,${y + 4.2} 13,${y + 2.3} 10,${y + 4.2} 11,${y + 1.2} 8.5,${y - 1} 11.7,${y - 1}" fill="#facc15" stroke="#991b1b" stroke-width="0.5"/>`; });
      }
      return `<svg width="26" height="54" viewBox="0 0 26 54"><polygon points="4,4 22,4 24,51 2,51" fill="${bg}" stroke="${piping}" stroke-width="1.8"/><circle cx="13" cy="8.5" r="2.2" fill="#facc15"/>${marks}</svg>`;
    };
    // 3. ПРАВИЛЬНЫЙ ПОСЛОЙНЫЙ 2.5D-РЕНДЕР ПЕРСОНАЖА В ФОРМЕ (голова и руки всегда поверх одежды!)
    const baseDrawCharacter = VL.drawCharacter;

    function drawUniformedCharacterHD(c, p) {
      const u = p.activeUniform;
      const scr = VL.worldToScreen(p.x, p.y, p.z || 0);
      const s = scr.scale * 1.18;
      const t = p.animTime || 0;
      const crouch = p.crouchBlend || 0;
      const isSide = p.facing === 'left' || p.facing === 'right';
      const dirSign = p.facing === 'left' ? -1 : 1;

      const isMoving = p.anim === 'walk' || p.anim === 'run' || p.anim === 'crouch_walk';
      const isRun = p.anim === 'run';

      const phaseL = isMoving ? Math.sin(t) : 0;
      const phaseR = isMoving ? Math.sin(t + Math.PI) : 0;
      const liftL = isMoving ? Math.max(0, -Math.cos(t)) : 0;
      const liftR = isMoving ? Math.max(0, -Math.cos(t + Math.PI)) : 0;

      const stride = isRun ? 13 : (p.crouching ? 7 : 8.5);
      const bob = isMoving ? Math.abs(Math.sin(t)) * (isRun ? 3.5 : 2) : Math.sin(t) * 0.8;
      const crouchDrop = crouch * 16;

      const hipY = -36 + crouchDrop + bob;
      const shoulderY = -66 + crouchDrop * 0.85 + bob;
      const leanX = isSide ? dirSign * (isRun ? 4.5 : crouch * 3.5) : 0;
      const headX = leanX + (isSide ? dirSign * 1.5 : 0);
      const headY = shoulderY - 11;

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

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);

      // 1. Тень на асфальте
      const shGrad = c.createRadialGradient(0, 0, 2, 0, 0, 22);
      shGrad.addColorStop(0, 'rgba(5, 8, 14, 0.55)');
      shGrad.addColorStop(1, 'rgba(5, 8, 14, 0)');
      c.fillStyle = shGrad;
      c.beginPath(); c.ellipse(0, 2, 22, 8.5, 0, 0, Math.PI * 2); c.fill();

      // 2. Дальняя рука (при виде сбоку)
      if (isSide) {
        const backSwing = phaseL * (isRun ? 14 : 8);
        c.strokeStyle = u.top || '#1e293b';
        c.lineWidth = 8.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(leanX, shoulderY + 3); c.lineTo(leanX - backSwing * dirSign, shoulderY + 21); c.stroke();
      }

      // 3. Ноги в форменных брюках / юбке и служебные ботинки/берцы
      function drawUniformLeg(hx, hy, fx, fy) {
        c.fillStyle = u.pants || '#1e293b';
        c.strokeStyle = '#090d16'; c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(hx - 6.5, hy); c.lineTo(hx + 6.5, hy);
        c.lineTo(fx + 7, fy - 3); c.lineTo(fx - 7, fy - 3);
        c.closePath(); c.fill(); c.stroke();
        if (u.stripe) {
          c.strokeStyle = u.stripe; c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(hx, hy + 1); c.lineTo(fx, fy - 4); c.stroke();
        }
        // Служебные чёрные берцы / туфли
        c.fillStyle = '#090d16';
        c.beginPath(); c.roundRect(fx - 6.5 + (isSide ? dirSign * 2 : 0), fy - 4, isSide ? 15 : 13, 6.5, 2.5); c.fill();
      }

      if (u.isSkirt && !isSide) {
        drawUniformLeg(-6, hipY, footLX, footLY);
        drawUniformLeg(6, hipY, footRX, footRY);
        c.fillStyle = u.pants || '#1e293b';
        c.beginPath(); c.moveTo(-12, hipY); c.lineTo(12, hipY); c.lineTo(14, hipY + 17); c.lineTo(-14, hipY + 17); c.closePath(); c.fill();
      } else if (isSide) {
        drawUniformLeg(0, hipY, footLX, footLY);
        drawUniformLeg(0, hipY, footRX, footRY);
      } else {
        drawUniformLeg(-6.5, hipY, footLX, footLY);
        drawUniformLeg(6.5, hipY, footRX, footRY);
      }

      // 4. Китель / Халат / Куртка
      const torsoW = isSide ? 21 : 30;
      const torsoH = (hipY - shoulderY) + (u.isCoat ? 18 : 7);
      const coatGrad = c.createLinearGradient(leanX - torsoW * 0.5, shoulderY, leanX + torsoW * 0.5, shoulderY + torsoH);
      coatGrad.addColorStop(0, u.top || '#1e293b');
      coatGrad.addColorStop(1, u.isCoat ? '#e2e8f0' : '#090d16');

      c.fillStyle = coatGrad;
      c.beginPath(); c.roundRect(leanX - torsoW * 0.5, shoulderY, torsoW, torsoH, [9, 9, 4, 4]); c.fill();
      c.strokeStyle = '#090d16'; c.lineWidth = 1.2; c.stroke();

      // Камуфляж (Мультикам / Цифра / Город)
      if (u.camo) {
        c.fillStyle = u.camo === 'multicam' ? 'rgba(168, 162, 126, 0.52)' : (u.camo === 'digit' ? 'rgba(20, 38, 14, 0.55)' : 'rgba(148, 163, 184, 0.4)');
        c.fillRect(leanX - 10, shoulderY + 4, 8, 6);
        c.fillRect(leanX + 2, shoulderY + 11, 8, 7);
        c.fillRect(leanX - 8, shoulderY + 19, 7, 6);
      }

      // Детали спереди (рубашка, галстук, золотые пуговицы, орденские планки, бронежилет, жилет ДПС, стетоскоп)
      if (p.facing === 'down') {
        if (u.shirt && u.shirt !== u.top) {
          c.fillStyle = u.shirt;
          c.beginPath(); c.moveTo(leanX - 5, shoulderY); c.lineTo(leanX + 5, shoulderY); c.lineTo(leanX, shoulderY + 14); c.closePath(); c.fill();
        }
        if (u.tie) {
          c.fillStyle = u.tie; c.fillRect(leanX - 1.5, shoulderY + 3, 3, 14);
        }
        if (u.goldTrim) {
          c.fillStyle = '#facc15';
          [14, 21].forEach(dy => {
            c.beginPath(); c.arc(leanX - 4.5, shoulderY + dy, 1.5, 0, Math.PI * 2); c.fill();
            c.beginPath(); c.arc(leanX + 4.5, shoulderY + dy, 1.5, 0, Math.PI * 2); c.fill();
          });
          c.fillStyle = '#ef4444'; c.fillRect(leanX + 4, shoulderY + 9, 6, 2.5);
          c.fillStyle = '#38bdf8'; c.fillRect(leanX + 4, shoulderY + 12, 6, 2.5);
        }
        if (u.vest) {
          c.fillStyle = u.vest;
          c.beginPath(); c.roundRect(leanX - 12.5, shoulderY + 2, 25, 24, 3); c.fill();
          if (u.id === 'mvd_dps') {
            c.fillStyle = '#f8fafc';
            c.fillRect(leanX - 12.5, shoulderY + 16, 25, 2.5);
            c.fillRect(leanX - 12.5, shoulderY + 21, 25, 2.5);
          }
        }
        if (u.stethoscope) {
          c.strokeStyle = '#090d16'; c.lineWidth = 1.7;
          c.beginPath(); c.arc(leanX, shoulderY + 6, 7.2, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
          c.fillStyle = '#cbd5e1'; c.beginPath(); c.arc(leanX + 6, shoulderY + 15, 2.3, 0, Math.PI * 2); c.fill();
        }
        if (u.bag) {
          c.strokeStyle = '#090d16'; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(leanX - 11, shoulderY + 1); c.lineTo(leanX + 11, hipY - 2); c.stroke();
        }
        if (!u.isCoat) {
          c.fillStyle = '#090d16'; c.fillRect(leanX - 14, hipY - 3, 28, 3.5);
          c.fillStyle = '#facc15'; c.fillRect(leanX - 2.5, hipY - 3.2, 5, 4);
        }
      }

      // Надпись на спине (МВД РОССИИ, ФСБ АЛЬФА, ОМОН, РОСГВАРДИЯ, ФСИН, СМП 03, ВДВ)
      if (p.facing === 'up' && u.backText) {
        c.fillStyle = (u.id && u.id.startsWith('fsb')) ? '#facc15' : '#ffffff';
        c.font = '900 5.3px sans-serif'; c.textAlign = 'center';
        c.fillText(u.backText, leanX, shoulderY + 13);
      }

      // 5. Анимированные руки в рукавах формы и кисти (ПОВЕРХ кителя!)
      const skin = (p.appearance && p.appearance.skinTone) || '#f1c6a7';
      if (!isSide) {
        const armSwingL = phaseR * (isRun ? 6 : 3.5);
        const armSwingR = phaseL * (isRun ? 6 : 3.5);
        c.strokeStyle = u.top || '#1e293b';
        c.lineWidth = 8; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-torsoW * 0.5 + 1, shoulderY + 4); c.lineTo(-torsoW * 0.5 - 3, shoulderY + 21 + armSwingL); c.stroke();
        c.fillStyle = skin; c.beginPath(); c.arc(-torsoW * 0.5 - 3, shoulderY + 23 + armSwingL, 3.1, 0, Math.PI * 2); c.fill();

        c.beginPath(); c.moveTo(torsoW * 0.5 - 1, shoulderY + 4); c.lineTo(torsoW * 0.5 + 3, shoulderY + 21 + armSwingR); c.stroke();
        c.beginPath(); c.arc(torsoW * 0.5 + 3, shoulderY + 23 + armSwingR, 3.1, 0, Math.PI * 2); c.fill();
      } else {
        const frontSwing = phaseR * (isRun ? 14 : 8);
        c.strokeStyle = u.top || '#1e293b';
        c.lineWidth = 8.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(leanX, shoulderY + 4); c.lineTo(leanX + frontSwing * dirSign, shoulderY + 21); c.stroke();
        c.fillStyle = skin; c.beginPath(); c.arc(leanX + frontSwing * dirSign, shoulderY + 23, 3.2, 0, Math.PI * 2); c.fill();
      }

      // 6. Погоны на плечах (в реальном времени: меняют цвет и исчезают при «Снять погоны»)
      const fid = p.fraction && p.fraction.id;
      if (p.wornEpaulette && fid && fid !== 'ems' && fid !== 'trk') {
        let epBg = p.paradeEpaulettes ? '#f8fafc' : (fid === 'fsb' ? '#181c24' : (fid === 'army' ? '#4b5a3e' : (fid === 'gov' ? '#172554' : '#2c4c6e')));
        c.fillStyle = epBg;
        c.strokeStyle = fid === 'gov' ? '#10b981' : '#facc15';
        c.lineWidth = 0.95;
        if (isSide) {
          c.beginPath(); c.roundRect(leanX - 3.5, shoulderY - 1, 7, 3.5, 1); c.fill(); c.stroke();
        } else {
          c.beginPath(); c.roundRect(-15, shoulderY - 1, 7, 3.5, 1); c.roundRect(8, shoulderY - 1, 7, 3.5, 1); c.fill(); c.stroke();
        }
      }

      // 7. Голова, лицо, причёска / балаклава и головной убор (Фуражки, шлемы, береты, ушанка)
      c.fillStyle = (p.appearance && p.appearance.skinShadow) || '#d49e7c';
      c.fillRect(headX - 3.5, shoulderY - 4, 7, 6);

      c.fillStyle = skin;
      c.beginPath(); c.arc(headX, headY, 9.5, 0, Math.PI * 2); c.fill();

      if (u.mask && p.facing !== 'up') {
        c.fillStyle = '#18181b';
        c.beginPath(); c.arc(headX, headY + 1, 9.6, 0, Math.PI * 2); c.fill();
        c.fillStyle = skin;
        c.fillRect(headX - 5.5, headY - 2, 11, 3.2);
      }

      if (p.facing === 'down') {
        c.fillStyle = '#1e293b';
        c.beginPath(); c.arc(headX - 3.2, headY + 0.5, 1.15, 0, Math.PI * 2); c.arc(headX + 3.2, headY + 0.5, 1.15, 0, Math.PI * 2); c.fill();
      } else if (isSide) {
        c.fillStyle = '#1e293b';
        c.beginPath(); c.arc(headX + dirSign * 5.2, headY + 0.2, 1.15, 0, Math.PI * 2); c.fill();
        if (u.earpiece) {
          // Спиральный наушник охранника ФСО
          c.strokeStyle = '#e2e8f0'; c.lineWidth = 1;
          c.beginPath(); c.moveTo(headX - dirSign * 2, headY + 1); c.lineTo(headX - dirSign * 3, shoulderY + 3); c.stroke();
        }
      }

      // Волосы (если нет шлема/ушанки)
      if (!u.hat || u.hat === 'none') {
        c.fillStyle = (p.appearance && p.appearance.hairColor) || '#2c1b12';
        c.beginPath();
        if (p.facing === 'up') c.arc(headX, headY - 0.5, 10.2, 0, Math.PI * 2);
        else c.arc(headX, headY - 2.2, 10.1, Math.PI * 0.92, Math.PI * 2.08);
        c.fill();
      } else if (u.hat.startsWith('peaked_')) {
        const crownCol = u.hat === 'peaked_white' ? '#f8fafc' : (u.hat === 'peaked_army' ? '#36452b' : '#0f172a');
        const bandCol = (u.hat === 'peaked_fsb' || u.hat === 'peaked_prok') ? '#2563eb' : (u.hat === 'peaked_fsin' ? '#9f1239' : '#dc2626');
        c.fillStyle = crownCol;
        c.beginPath(); c.ellipse(headX, headY - 9.5, 14, 4.8, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = bandCol; c.lineWidth = 1.2; c.stroke();
        c.fillStyle = bandCol; c.fillRect(headX - 9.5, headY - 8.5, 19, 3.8);
        c.fillStyle = '#facc15'; c.fillRect(headX - 9, headY - 5.2, 18, 1.3);
        c.beginPath(); c.arc(headX, headY - 7, 2.1, 0, Math.PI * 2); c.fill();
        if (p.facing !== 'up') {
          c.fillStyle = '#090d16';
          c.beginPath(); c.ellipse(headX + (isSide ? dirSign * 4 : 0), headY - 4.2, 10, 2.4, 0, 0, Math.PI); c.fill();
        }
      } else if (u.hat.startsWith('helmet_')) {
        c.fillStyle = u.hat === 'helmet_army' ? '#3f4d34' : '#18181b';
        c.beginPath(); c.arc(headX, headY - 3, 11, Math.PI, 0); c.fill();
        if (u.hat === 'helmet_visor' && p.facing !== 'up') {
          c.fillStyle = 'rgba(186, 230, 253, 0.52)'; c.fillRect(headX - 8.5, headY - 4.5, 17, 6.5);
        }
      } else if (u.hat === 'beret_vdv') {
        c.fillStyle = '#0284c7';
        c.beginPath(); c.ellipse(headX + 2.5, headY - 7.5, 10.5, 4.8, 0.22, 0, Math.PI * 2); c.fill();
      } else if (u.hat === 'ushanka') {
        c.fillStyle = '#334155';
        c.beginPath(); c.roundRect(headX - 10.5, headY - 12, 21, 12, 3); c.fill();
      } else if (u.hat.startsWith('cap_') || u.hat === 'beanie_dark' || u.hat === 'pilotka_police') {
        c.fillStyle = u.hat === 'cap_army' ? '#3f4d34' : (u.hat.includes('police') || u.hat.includes('fsin') ? '#172554' : '#090d16');
        c.beginPath(); c.arc(headX, headY - 4, 9.5, Math.PI, 0); c.fill();
        if (u.hat !== 'beanie_dark' && u.hat !== 'pilotka_police' && p.facing !== 'up') {
          c.fillRect(headX - 7.5 + (isSide ? dirSign * 4 : 0), headY - 4.5, 15, 2.2);
        }
      }

      c.restore();
      if (typeof VL.drawCharacterNametag === 'function') {
        VL.drawCharacterNametag(c, p, scr.x, scr.y + (headY - 12) * s, scr.scale);
      }
    }

    VL.drawCharacter = function (c, p) {
      if (p && p.activeUniform && p.fraction && p.fraction.id) {
        drawUniformedCharacterHD(c, p);
      } else if (typeof baseDrawCharacter === 'function') {
        baseDrawCharacter(c, p);
      }
    };
    // 4. ГАРАНТИРОВАННОЕ СОХРАНЕНИЕ ВНЕШНОСТИ И ЛИВРЕИ ВСЕХ HD-МАШИН ПРИ СПАВНЕ
    const prevMasterStart = VL.startVehicleCursorPlacement;

    VL.startVehicleCursorPlacement = function (vehConfig) {
      if (!vehConfig) return;
      const fromCatalog = (VL.vehicleCatalog && VL.vehicleCatalog[vehConfig.id]) || {};
      const fullCfg = Object.assign({}, fromCatalog, vehConfig);

      // Защищаем все визуальные поля от потери при клике ЛКМ
      VL._lockedSpawnVisuals = {
        body: fullCfg.body || fullCfg.bodyStyle || 'sedan',
        bodyStyle: fullCfg.body || fullCfg.bodyStyle || 'sedan',
        color: fullCfg.color || '#1e293b',
        secondaryColor: fullCfg.secondaryColor || null,
        stripe: fullCfg.stripe || null,
        sideText: fullCfg.sideText || '',
        hoodText: fullCfg.hoodText || '',
        isMedical: !!fullCfg.isMedical,
        hasSatellite: !!fullCfg.hasSatellite,
        beacon: fullCfg.beacon || 'none',
        rearBeacon: !!fullCfg.rearBeacon,
        strobes: !!fullCfg.strobes,
        tint: !!fullCfg.tint,
        policePlate: !!fullCfg.policePlate,
        plate: fullCfg.plate || 'В100ОР 25',
        topKmh: fullCfg.topKmh || 195,
        maxSpeed: Math.round((fullCfg.topKmh || 195) / 0.36),
        accel: fullCfg.accel || 500,
        isService: !!fullCfg.sgu || !!fullCfg.isService,
        hasLightbar: (fullCfg.beacon && fullCfg.beacon !== 'none') || !!fullCfg.hasLightbar,
        hasGrilleStrobes: !!fullCfg.strobes || !!fullCfg.hasGrilleStrobes
      };

      if (typeof prevMasterStart === 'function') {
        prevMasterStart.call(this, Object.assign({}, fullCfg, VL._lockedSpawnVisuals));
      }
    };

    // При каждом обновлении проверяем, чтобы у последней заспавненной машины не слетела внешность
    VL.on('update', () => {
      const list = VL.fractionVehicles || [];
      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v || v._visualsSynced) continue;
        const cat = VL.vehicleCatalog && VL.vehicleCatalog[v.id];
        if (cat) {
          Object.assign(v, {
            body: cat.body || v.body,
            bodyStyle: cat.body || v.bodyStyle,
            color: cat.color || v.color,
            stripe: cat.stripe !== undefined ? cat.stripe : v.stripe,
            sideText: cat.sideText || v.sideText,
            isMedical: !!cat.isMedical,
            hasSatellite: !!cat.hasSatellite,
            beacon: cat.beacon || v.beacon,
            rearBeacon: !!cat.rearBeacon,
            strobes: !!cat.strobes,
            tint: !!cat.tint,
            policePlate: !!cat.policePlate,
            plate: cat.plate || v.plate,
            maxSpeed: Math.round((cat.topKmh || 195) / 0.36),
            accel: cat.accel || v.accel,
            isService: !!cat.sgu,
            hasLightbar: cat.beacon && cat.beacon !== 'none',
            hasGrilleStrobes: !!cat.strobes,
            tuning: Object.assign({ nitro: false, subwoofer: false, neon: false, airRide: false, sgu: !!cat.sgu }, v.tuning || {})
          });
        } else if (VL._lockedSpawnVisuals) {
          Object.assign(v, VL._lockedSpawnVisuals);
        }
        v._visualsSynced = true;
      }
    });
    // 5. СИНХРОНИЗАЦИЯ ГАРДЕРОБА ПРАВИТЕЛЬСТВА В МЕНЮ ЛИДЕРА И НАЧАЛЬНОЙ ОДЕЖДЫ ПРИ ВХОДЕ ВО ФРАКЦИЮ
    VL.on('update', () => {
      const p = VL.player;
      if (!p || !p.fraction || !p.fraction.id) return;
      const fid = p.fraction.id;
      if (!p.activeUniform && VL.fractionUniformCatalog[fid] && VL.fractionUniformCatalog[fid][0]) {
        const cfg = VL.fractionDB && VL.fractionDB[fid];
        const rObj = cfg && cfg.ranks ? (cfg.ranks.find(r => r.level === p.fraction.rank) || cfg.ranks[0]) : null;
        const uniId = rObj ? rObj.uniform : VL.fractionUniformCatalog[fid][0].id;
        if (typeof VL.equipFractionUniformById === 'function') {
          VL.equipFractionUniformById(uniId, p);
        }
      }
    });
  });
})();
