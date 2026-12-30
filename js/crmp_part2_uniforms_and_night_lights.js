(function () {
  'use strict';

  VL.registerModule('crmp_part2_uniforms_and_night_lights', function (VL) {
    // 1. Зачищаем старые дублирующие слои рендера одежды (51 и 52), чтобы форма не накладывалась друг на друга
    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => ![51, 52].includes(l.priority));
    }

    // 2. Полные мужские и женские каталоги униформы для ВСЕХ 7 фракций (с камуфляжем, разгрузками и рамками на спине)
    VL.fractionUniformCatalog = VL.fractionUniformCatalog || {};

    VL.fractionUniformCatalog.fsb = [
      { id: 'fsb_office', name: 'Повседневная форма ФСБ (Муж. • Фуражка)', top: '#090d16', pants: '#090d16', shirt: '#38bdf8', tie: '#090d16', hat: 'peaked_fsb', stripe: '#2563eb', chevronRf: true, backText: 'ФСБ РОССИИ', badge: 'ФСБ' },
      { id: 'fsb_fem_office', name: 'Женская повседневная форма ФСБ (Юбка + Пилотка)', isFemale: true, skirt: true, top: '#090d16', pants: '#090d16', shirt: '#38bdf8', tie: '#090d16', hat: 'pilotka_fsb', stripe: '#2563eb', chevronRf: true, badge: 'ФСБ' },
      { id: 'fsb_alpha_multi', name: 'Боевой комплект ЦСН «Альфа» (Мультикам + Шлем)', top: '#6b6447', pants: '#6b6447', shirt: '#3f3d2c', hat: 'helmet_visor', vest: '#4d4834', camo: 'multicam', kneepads: true, chevronRf: true, backText: 'ФСБ • АЛЬФА' },
      { id: 'fsb_vympel_black', name: 'Штурмовой комплект ЦСН «Вымпел» (Чёрный)', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_visor', vest: '#18181b', kneepads: true, chevronRf: true, backText: 'ЦСН ФСБ' },
      { id: 'fsb_oper', name: 'Оперативная тактическая куртка ФСБ (Муж./Жен.)', top: '#0f172a', pants: '#1e293b', shirt: '#090d16', hat: 'none', vest: '#090d16', chevronRf: true, backText: 'ФСБ РОССИИ', badge: 'ФСБ' },
      { id: 'fsb_fem_parade', name: 'Женский парадный мундир офицера ФСБ', isFemale: true, skirt: true, top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsb', goldTrim: true, stripe: '#2563eb', chevronRf: true },
      { id: 'fsb_parade', name: 'Парадный мундир офицера ФСБ (Васильковый кант)', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsb', goldTrim: true, stripe: '#2563eb', chevronRf: true }
    ];

    VL.fractionUniformCatalog.mvd = [
      { id: 'mvd_pps', name: 'Повседневная форма ППС (Кепи + шеврон РФ)', top: '#172554', pants: '#172554', shirt: '#38bdf8', tie: '#0f172a', hat: 'cap_police', stripe: '#dc2626', chevronRf: true, backText: 'ППС • МВД', badge: 'ППС' },
      { id: 'mvd_fem_pps', name: 'Женская форма сотрудника полиции (Пилотка)', isFemale: true, skirt: true, top: '#172554', pants: '#172554', shirt: '#38bdf8', tie: '#0f172a', hat: 'pilotka_police', stripe: '#dc2626', chevronRf: true, badge: 'МВД' },
      { id: 'mvd_dps', name: 'Форма инспектора ДПС (Жилет СОП + Белая фуражка)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#0f172a', hat: 'peaked_white', vest: '#a3e635', stripe: '#dc2626', chevronRf: true, backText: 'ДПС • ГИБДД' },
      { id: 'mvd_rosg', name: 'Тактический синий камуфляж Росгвардии', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#0f172a', hat: 'cap_police', vest: '#0f172a', camo: 'blue_digit', kneepads: true, chevronRf: true, backText: 'РОСГВАРДИЯ', badge: 'ВНГ РФ' },
      { id: 'mvd_omon_camo', name: 'Боевой городской камуфляж ОМОН (Шлем с забралом)', top: '#475569', pants: '#475569', shirt: '#090d16', hat: 'helmet_visor', vest: '#090d16', camo: 'urban_gray', kneepads: true, chevronRf: true, backText: 'ОМОН' },
      { id: 'mvd_fem_parade', name: 'Женский парадный китель полиции (Фуражка)', isFemale: true, skirt: true, top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_police', goldTrim: true, stripe: '#dc2626', chevronRf: true },
      { id: 'mvd_parade', name: 'Парадный двубортный мундир полиции', top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_police', goldTrim: true, stripe: '#dc2626', chevronRf: true }
    ];

    VL.fractionUniformCatalog.fsin = [
      { id: 'fsin_camo', name: 'Полевой синий камуфляж ФСИН «Точка» (Кепи)', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#cbd5e1', hat: 'cap_fsin', camo: 'blue_digit', kneepads: true, chevronRf: true, backText: 'ФСИН РОССИИ', badge: 'ФСИН' },
      { id: 'fsin_fem_camo', name: 'Женская форма ФСИН «Точка» (Пилотка)', isFemale: true, top: '#1e3a8a', pants: '#1e3a8a', shirt: '#cbd5e1', hat: 'pilotka_fsin', camo: 'blue_digit', chevronRf: true, backText: 'ФСИН РОССИИ', badge: 'ФСИН' },
      { id: 'fsin_convoy', name: 'Конвойный камуфляж ФСИН + бронежилет', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#0f172a', hat: 'cap_fsin', vest: '#090d16', camo: 'blue_digit', kneepads: true, chevronRf: true, backText: 'КОНВОЙ ФСИН', badge: 'ФСИН' },
      { id: 'fsin_osn', name: 'Штурмовой комплект ОСН «Лидер» ФСИН', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_visor', vest: '#18181b', camo: 'urban_dark', kneepads: true, chevronRf: true, backText: 'ОСН ФСИН' },
      { id: 'fsin_parade', name: 'Парадный мундир офицера ФСИН (Фуражка)', top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsin', goldTrim: true, stripe: '#9f1239', chevronRf: true }
    ];

    VL.fractionUniformCatalog.army = [
      { id: 'army_field', name: 'Полевая форма ВС РФ «Цифра ЕМР» (Кепи + разгрузка)', top: '#3f4d34', pants: '#3f4d34', shirt: '#283320', hat: 'cap_army', vest: '#2d3824', camo: 'army_emr', kneepads: true, chevronRf: true, backText: 'АРМИЯ РФ', badge: 'ВС РФ' },
      { id: 'army_fem_field', name: 'Женская полевая форма ВС РФ «Цифра» (Пилотка)', isFemale: true, top: '#3f4d34', pants: '#3f4d34', shirt: '#283320', hat: 'pilotka_army', camo: 'army_emr', chevronRf: true, backText: 'АРМИЯ РФ', badge: 'ВС РФ' },
      { id: 'army_ratnik', name: 'Боевой комплект «Ратник» (Шлем + Броня 6Б45)', top: '#3f4d34', pants: '#3f4d34', shirt: '#283320', hat: 'helmet_army', vest: '#4b5a3e', camo: 'army_emr', kneepads: true, chevronRf: true, backText: 'ВС РФ' },
      { id: 'army_vdv', name: 'Форма ВДВ (Голубой берет + тельняшка + разгрузка)', top: '#3f4d34', pants: '#3f4d34', shirt: '#38bdf8', hat: 'beret_vdv', vest: '#283320', camo: 'army_emr', kneepads: true, chevronRf: true, backText: 'ВДВ' },
      { id: 'army_vp', name: 'Военная полиция / ВАИ (Красный берет + жилет)', top: '#3f4d34', pants: '#3f4d34', shirt: '#0f172a', hat: 'beret_vp', vest: '#dc2626', camo: 'army_emr', chevronRf: true, backText: 'ВОЕННАЯ ПОЛИЦИЯ' },
      { id: 'army_parade', name: 'Парадный китель с золотым аксельбантом', top: '#283320', pants: '#283320', shirt: '#e2e8f0', tie: '#0f172a', hat: 'peaked_army', goldTrim: true, stripe: '#dc2626', chevronRf: true }
    ];

    VL.fractionUniformCatalog.ems = [
      { id: 'ems_smp_male', name: 'Костюм бригады СМП 103 (Синий + СОП)', top: '#1d4ed8', pants: '#1d4ed8', shirt: '#f8fafc', hat: 'none', reflective: true, medCross: true, backText: 'СМП 103', badge: 'СМП 103' },
      { id: 'ems_smp_fem', name: 'Женский костюм фельдшера СМП 103', isFemale: true, top: '#1d4ed8', pants: '#1d4ed8', shirt: '#f8fafc', hat: 'none', reflective: true, medCross: true, backText: 'СМП 103', badge: 'ФЕЛЬДШЕР' },
      { id: 'ems_doc_steth', name: 'Халат дежурного врача со стетоскопом', top: '#f8fafc', pants: '#0f172a', shirt: '#bae6fd', hat: 'none', isCoat: true, stethoscope: true, medCross: true, badge: 'ВРАЧ СМП' },
      { id: 'ems_fem_doc', name: 'Женский белый халат врача (Бейдж + стетоскоп)', isFemale: true, top: '#f8fafc', pants: '#1e3a8a', shirt: '#e0f2fe', hat: 'none', isCoat: true, stethoscope: true, medCross: true, badge: 'ВРАЧ' },
      { id: 'ems_catastrophe', name: 'Костюм Медицины Катастроф (Бордо + СОП)', top: '#881337', pants: '#881337', shirt: '#f8fafc', hat: 'none', reflective: true, medCross: true, backText: 'РЕАНИМАЦИЯ', badge: 'МЧС / СМП' },
      { id: 'ems_surgeon', name: 'Хирургический костюм (Изумруд + шапочка)', top: '#0f766e', pants: '#0f766e', shirt: '#0f766e', hat: 'med_cap', medCross: true, badge: 'ХИРУРГ' },
      { id: 'ems_chief', name: 'Парадный халат Главного врача', top: '#f8fafc', pants: '#1e293b', shirt: '#e0f2fe', tie: '#dc2626', hat: 'none', isCoat: true, stethoscope: true, goldTrim: true, medCross: true, badge: 'ГЛАВВРАЧ' }
    ];

    VL.fractionUniformCatalog.gov = [
      { id: 'gov_suit_navy', name: 'Деловой костюм чиновника (Тёмно-синий + триколор)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#dc2626', hat: 'none', pinRf: true, badge: 'ПРАВИТЕЛЬСТВО' },
      { id: 'gov_fem_suit', name: 'Женский деловой костюм Правительства (Юбка)', isFemale: true, skirt: true, top: '#1e3a8a', pants: '#1e3a8a', shirt: '#f8fafc', hat: 'none', pinRf: true, badge: 'МИНИСТЕРСТВО' },
      { id: 'gov_fso', name: 'Форма сотрудника охраны ФСО (Наушник + Кобура)', top: '#090d16', pants: '#090d16', shirt: '#f8fafc', tie: '#090d16', hat: 'none', earpiece: true, holster: true, badge: 'ФСО РФ' },
      { id: 'gov_prosecutor', name: 'Форменный китель Прокуратуры РФ (Зелёный кант)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_proc', stripe: '#10b981', chevronRf: true, badge: 'ПРОКУРАТУРА' },
      { id: 'gov_suit_black', name: 'Строгий чёрный костюм Губернатора', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#1d4ed8', hat: 'none', pinRf: true, goldTrim: true, badge: 'ГУБЕРНАТОР' }
    ];

    VL.fractionUniformCatalog.trk = [
      { id: 'trk_press', name: 'Жилет корреспондента «ПРЕССА • ТРК 25»', top: '#1e3a8a', pants: '#0f172a', shirt: '#f8fafc', hat: 'none', vest: '#2563eb', backText: 'ПРЕССА', badge: 'ТРК 25' },
      { id: 'trk_fem_anchor', name: 'Женский образ телеведущей новостей', isFemale: true, skirt: true, top: '#be123c', pants: '#0f172a', shirt: '#ffffff', hat: 'none', pinRf: true, badge: 'ЭФИР' },
      { id: 'trk_cam', name: 'Полевая куртка телеоператора', top: '#334155', pants: '#1e293b', shirt: '#94a3b8', hat: 'cap_trk', backText: 'ТРК 25', badge: 'ОПЕРАТОР' }
    ];
    // 3. Фирменная векторная нашивка на спине в рамке с художественным шрифтом (МВД, ФСБ, Росгвардия, СМП, Армия, ФСИН, ТРК)
    function drawFramedBackPatch(c, text, torsoY, u) {
      if (!text) return;
      const upper = text.toUpperCase();

      let patchBg = 'rgba(9, 13, 22, 0.92)';
      let frameCol = '#38bdf8';
      let textFill = '#ffffff';

      if (upper.includes('МВД') || upper.includes('ДПС') || upper.includes('ППС') || upper.includes('ОМОН')) {
        patchBg = '#0f172a';
        frameCol = upper.includes('ОМОН') ? '#ef4444' : '#3b82f6';
        textFill = '#ffffff';
      } else if (upper.includes('ФСБ')) {
        patchBg = '#05070c';
        frameCol = '#2563eb';
        textFill = '#e0f2fe';
      } else if (upper.includes('РОСГВАРДИЯ')) {
        patchBg = '#4c0519';
        frameCol = '#facc15';
        textFill = '#ffffff';
      } else if (upper.includes('ФСИН')) {
        patchBg = '#172554';
        frameCol = '#e11d48';
        textFill = '#f8fafc';
      } else if (upper.includes('АРМИЯ') || upper.includes('ВС РФ') || upper.includes('ВДВ') || upper.includes('ВОЕННАЯ')) {
        patchBg = '#1b2415';
        frameCol = upper.includes('ВОЕННАЯ') ? '#ef4444' : '#facc15';
        textFill = '#fef08a';
      } else if (upper.includes('СМП') || upper.includes('РЕАНИМ')) {
        patchBg = '#ffffff';
        frameCol = '#dc2626';
        textFill = '#dc2626';
      } else if (upper.includes('ПРЕССА') || upper.includes('ТРК')) {
        patchBg = '#1e3a8a';
        frameCol = '#facc15';
        textFill = '#facc15';
      }

      c.save();
      const fontSize = text.length > 12 ? 3.5 : (text.length > 7 ? 4.1 : 4.8);
      c.font = `900 ${fontSize}px "Arial Black", "Segoe UI", sans-serif`;
      const tw = Math.min(20, c.measureText(text).width + 4.5);
      const th = fontSize + 3.4;
      const py = torsoY + 7.5;

      // Объёмная нашивка-шеврон с двойной простроченной рамкой
      c.fillStyle = patchBg;
      c.beginPath(); c.roundRect(-tw * 0.5, py, tw, th, 1.8); c.fill();

      c.strokeStyle = frameCol;
      c.lineWidth = 0.95;
      c.stroke();

      // Наклонный художественный шрифт каждой буквы с контуром
      c.transform(1, 0, -0.14, 1, 0, 0);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 0.7;
      c.strokeStyle = 'rgba(0,0,0,0.75)';
      c.strokeText(text, 1.2, py + th * 0.52);
      c.fillStyle = textFill;
      c.fillText(text, 1.2, py + th * 0.52);
      c.restore();
    }

    // 4. Реалистичный многослойный камуфляж внутри силуэта одежды
    function drawRichCamoTexture(c, camoType, x, y, w, h) {
      if (!camoType) return;
      c.save();
      c.beginPath(); c.roundRect(x, y, w, h, 3); c.clip();

      let cDark = '#1b2415', cMid = '#586949', cLight = '#8a825c';
      if (camoType === 'blue_digit') { cDark = '#090d16'; cMid = '#2563eb'; cLight = '#93c5fd'; }
      else if (camoType === 'urban_gray') { cDark = '#0f172a'; cMid = '#64748b'; cLight = '#cbd5e1'; }
      else if (camoType === 'urban_dark') { cDark = '#05070a'; cMid = '#27272a'; cLight = '#52525b'; }
      else if (camoType === 'multicam') { cDark = '#3a4224'; cMid = '#8c7e54'; cLight = '#d6c79c'; }

      c.globalAlpha = 0.52;
      c.fillStyle = cDark;
      c.fillRect(x + 1, y + 2, 6, 4); c.fillRect(x + w - 8, y + 8, 7, 5); c.fillRect(x + 3, y + h - 9, 8, 5);
      c.fillStyle = cMid;
      c.fillRect(x + w - 7, y + 2, 6, 5); c.fillRect(x + 2, y + 10, 6, 6); c.fillRect(x + w - 9, y + h - 7, 7, 4);
      c.fillStyle = cLight;
      c.fillRect(x + 6, y + 5, 5, 3); c.fillRect(x + 4, y + 16, 5, 3);
      c.restore();
    }

    function drawSleeveChevronRf(c, sx, sy) {
      c.save();
      c.fillStyle = '#090d16';
      c.beginPath(); c.roundRect(sx - 2.5, sy, 5, 6.6, 1.4); c.fill();
      c.strokeStyle = '#facc15'; c.lineWidth = 0.55; c.stroke();
      c.fillStyle = '#ffffff'; c.fillRect(sx - 1.7, sy + 1.1, 3.4, 1.2);
      c.fillStyle = '#2563eb'; c.fillRect(sx - 1.7, sy + 2.3, 3.4, 1.2);
      c.fillStyle = '#dc2626'; c.fillRect(sx - 1.7, sy + 3.5, 3.4, 1.2);
      c.restore();
    }

    // 5. Единый высокодетализированный рендер формы (без дублирующих слоёв!)
    function drawMonolithicUniformLayer(c, ent) {
      if (!ent || ent.inVehicle || !ent.activeUniform) return;
      const u = ent.activeUniform;
      const scr = VL.worldToScreen(ent.x, ent.y, ent.z || 0);
      const s = scr.scale * 1.25;
      const facing = ent.facing || 'down';
      const bob = Math.abs(Math.sin(ent.walkCycle || 0)) * 2.2;
      const swing = Math.sin(ent.walkCycle || 0) * 5.2;
      const isFem = !!u.isFemale;

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);

      // Ноги / Брюки / Юбка + Берцы / Туфли
      const legY = -28 - bob * 0.4;
      const skinCol = (ent.appearance && ent.appearance.skinTone) || '#f1c6a7';

      if (u.skirt) {
        // Ноги в колготках + форменная юбка-карандаш
        c.fillStyle = skinCol;
        c.beginPath();
        c.roundRect(-7.5, legY + 8 + swing * 0.2, 5.8, 15, 2);
        c.roundRect(1.7, legY + 8 - swing * 0.2, 5.8, 15, 2);
        c.fill();

        c.fillStyle = u.pants || '#0f172a';
        c.beginPath(); c.roundRect(-9.2, legY - 1, 18.4, 13, [2, 2, 4, 4]); c.fill();
        if (u.camo) drawRichCamoTexture(c, u.camo, -9.2, legY - 1, 18.4, 13);
      } else {
        c.fillStyle = u.pants || '#1e293b';
        c.beginPath();
        c.roundRect(-8.5, legY + swing * 0.25, 7.2, 23, 2.5);
        c.roundRect(1.3, legY - swing * 0.25, 7.2, 23, 2.5);
        c.fill();

        if (u.camo) {
          drawRichCamoTexture(c, u.camo, -8.5, legY + swing * 0.25, 7.2, 21);
          drawRichCamoTexture(c, u.camo, 1.3, legY - swing * 0.25, 7.2, 21);
        }
        if (u.kneepads) {
          c.fillStyle = '#090d16';
          c.beginPath();
          c.roundRect(-8.2, legY + 9 + swing * 0.25, 6.6, 4.5, 1.5);
          c.roundRect(1.6, legY + 9 - swing * 0.25, 6.6, 4.5, 1.5);
          c.fill();
        }
        if (u.stripe) {
          c.fillStyle = u.stripe;
          c.fillRect(-8.6, legY + 1, 1.3, 20);
          c.fillRect(7.3, legY + 1, 1.3, 20);
        }
        if (u.reflective) {
          c.fillStyle = '#f8fafc';
          c.fillRect(-8.5, legY + 14, 7.2, 2.2);
          c.fillRect(1.3, legY + 14, 7.2, 2.2);
        }
      }

      // Тактические берцы / форменная обувь
      c.fillStyle = '#05070c';
      c.beginPath();
      c.roundRect(-8.8, -6 + swing * 0.15, 7.6, 6.5, 2);
      c.roundRect(1.2, -6 - swing * 0.15, 7.6, 6.5, 2);
      c.fill();

      // Китель / Халат / Куртка (приталенный крой для женских скинов)
      const torsoY = -55 - bob;
      const torsoH = u.isCoat ? 33 : 28;
      const torsoW = isFem ? 20.6 : 23;
      const torsoX = -torsoW * 0.5;

      c.fillStyle = u.top || '#1e293b';
      c.beginPath(); c.roundRect(torsoX, torsoY, torsoW, torsoH, 4.5); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.48)'; c.lineWidth = 0.85; c.stroke();

      if (u.camo) drawRichCamoTexture(c, u.camo, torsoX, torsoY, torsoW, torsoH);

      if (u.reflective) {
        c.fillStyle = '#f8fafc';
        c.fillRect(torsoX + 0.3, torsoY + 18, torsoW - 0.6, 2.4);
        c.fillRect(torsoX + 0.3, torsoY + 23, torsoW - 0.6, 2.4);
        c.fillStyle = '#38bdf8';
        c.fillRect(torsoX + 0.3, torsoY + 20.4, torsoW - 0.6, 0.8);
      }

      if (facing !== 'up') {
        if (u.shirt && u.shirt !== u.top) {
          c.fillStyle = u.shirt;
          c.beginPath(); c.moveTo(-4, torsoY); c.lineTo(4, torsoY); c.lineTo(0, torsoY + 11.5); c.closePath(); c.fill();
        }
        if (u.tie) {
          c.fillStyle = u.tie;
          c.beginPath(); c.moveTo(-1.3, torsoY + 2); c.lineTo(1.3, torsoY + 2); c.lineTo(1.6, torsoY + 13); c.lineTo(0, torsoY + 15.5); c.lineTo(-1.6, torsoY + 13); c.closePath(); c.fill();
        }
        if (u.isCoat) {
          c.strokeStyle = '#cbd5e1'; c.lineWidth = 0.9;
          c.beginPath(); c.moveTo(0, torsoY + 9); c.lineTo(0, torsoY + torsoH); c.stroke();
        }
        if (u.stethoscope) {
          c.strokeStyle = '#0f172a'; c.lineWidth = 1.4;
          c.beginPath(); c.arc(0, torsoY + 4, 5, 0.15, Math.PI - 0.15); c.stroke();
          c.fillStyle = '#cbd5e1'; c.beginPath(); c.arc(4, torsoY + 9.5, 1.7, 0, Math.PI * 2); c.fill();
        }
        if (u.goldTrim) {
          c.fillStyle = '#facc15';
          for (let py = torsoY + 11; py <= torsoY + 23; py += 4) {
            c.beginPath(); c.arc(-2, py, 1.05, 0, Math.PI * 2); c.arc(2, py, 1.05, 0, Math.PI * 2); c.fill();
          }
          c.strokeStyle = '#facc15'; c.lineWidth = 1.1;
          c.beginPath(); c.moveTo(torsoX + torsoW - 1.5, torsoY + 2); c.quadraticCurveTo(5, torsoY + 12, 2, torsoY + 10); c.stroke();
        }
        if (u.badge) {
          c.fillStyle = u.medCross ? '#dc2626' : '#facc15';
          c.beginPath(); c.roundRect(3.8, torsoY + 8, 4.6, 3.2, 1); c.fill();
        }
        if (u.vest) {
          c.fillStyle = u.vest;
          c.beginPath(); c.roundRect(torsoX + 1, torsoY + 3, torsoW - 2, 21, 3); c.fill();
          c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 0.8; c.stroke();
          c.fillStyle = 'rgba(0,0,0,0.52)';
          c.fillRect(-7.5, torsoY + 13, 4.2, 7.5);
          c.fillRect(-2.1, torsoY + 13, 4.2, 7.5);
          c.fillRect(3.3, torsoY + 13, 4.2, 7.5);
        }
      } else {
        // На спине — фирменная нашивка в рамке!
        drawFramedBackPatch(c, u.backText, torsoY, u);
      }

      // Ремень, бляха, кобура
      c.fillStyle = '#090d16'; c.fillRect(torsoX, torsoY + 24, torsoW, 3.2);
      c.fillStyle = '#facc15'; c.fillRect(-2.2, torsoY + 23.8, 4.4, 3.6);
      if (u.holster || u.vest) {
        c.fillStyle = '#0f172a'; c.beginPath(); c.roundRect(torsoX + torsoW - 2, torsoY + 25, 4, 7.2, 1.5); c.fill();
      }

      // Рукава с камуфляжем, шевроном РФ и кистями рук
      const armTopY = torsoY + 2;
      const lx = torsoX - 4.2;
      const rx = torsoX + torsoW;
      c.fillStyle = u.top || '#1e293b';
      c.beginPath();
      c.roundRect(lx, armTopY - swing * 0.25, 4.2, 17, 2);
      c.roundRect(rx, armTopY + swing * 0.25, 4.2, 17, 2);
      c.fill();
      if (u.camo) {
        drawRichCamoTexture(c, u.camo, lx, armTopY - swing * 0.25, 4.2, 17);
        drawRichCamoTexture(c, u.camo, rx, armTopY + swing * 0.25, 4.2, 17);
      }
      if (u.chevronRf) {
        drawSleeveChevronRf(c, lx + 2.1, armTopY + 3.2 - swing * 0.25);
        drawSleeveChevronRf(c, rx + 2.1, armTopY + 3.2 + swing * 0.25);
      }
      if (u.medCross) {
        c.fillStyle = '#dc2626';
        c.fillRect(lx + 0.6, armTopY + 5.8 - swing * 0.25, 3, 1.1);
        c.fillRect(lx + 1.5, armTopY + 4.9 - swing * 0.25, 1.1, 3);
        c.fillRect(rx + 0.6, armTopY + 5.8 + swing * 0.25, 3, 1.1);
        c.fillRect(rx + 1.5, armTopY + 4.9 + swing * 0.25, 1.1, 3);
      }

      // Кисти рук (или тактические перчатки)
      c.fillStyle = u.vest ? '#0f172a' : skinCol;
      c.beginPath();
      c.arc(lx + 2.1, armTopY + 18 - swing * 0.25, 2.2, 0, Math.PI * 2);
      c.arc(rx + 2.1, armTopY + 18 + swing * 0.25, 2.2, 0, Math.PI * 2);
      c.fill();

      // Головные уборы (Фуражка, Пилотка, Шлем с забралом, Берет, Кепи)
      const headY = -67 - bob;
      if (u.hat && u.hat !== 'none') {
        if (u.hat.startsWith('peaked_')) {
          const crownCol = u.hat === 'peaked_white' ? '#ffffff' : (u.hat === 'peaked_army' ? '#3f4d34' : (u.hat === 'peaked_fsb' ? '#090d16' : '#172554'));
          const bandCol = u.hat === 'peaked_proc' ? '#10b981' : (u.hat === 'peaked_fsin' ? '#9f1239' : (u.hat === 'peaked_fsb' ? '#2563eb' : '#dc2626'));
          c.fillStyle = crownCol; c.beginPath(); c.ellipse(0, headY - 9.8, 12.6, 4.1, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = bandCol; c.fillRect(-8.6, headY - 8.2, 17.2, 3.1);
          c.fillStyle = '#05070c'; c.beginPath(); c.ellipse(0, headY - 5.2, 9.4, 2.1, 0, 0, Math.PI); c.fill();
          c.strokeStyle = '#facc15'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-8, headY - 5.6); c.lineTo(8, headY - 5.6); c.stroke();
          c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(0, headY - 8.5, 1.8, 2.2, 0, 0, Math.PI * 2); c.fill();
        } else if (u.hat.startsWith('pilotka_')) {
          const pCol = u.hat === 'pilotka_army' ? '#3f4d34' : (u.hat === 'pilotka_fsb' ? '#090d16' : '#172554');
          const pPip = u.hat === 'pilotka_fsb' ? '#2563eb' : (u.hat === 'pilotka_fsin' ? '#9f1239' : '#dc2626');
          c.fillStyle = pCol; c.strokeStyle = pPip; c.lineWidth = 1;
          c.beginPath(); c.moveTo(-8, headY - 5.5); c.lineTo(-5, headY - 11); c.lineTo(6, headY - 10); c.lineTo(8, headY - 5); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#facc15'; c.beginPath(); c.arc(4, headY - 7.5, 1.3, 0, Math.PI * 2); c.fill();
        } else if (u.hat === 'helmet_visor' || u.hat === 'helmet_army') {
          c.fillStyle = u.hat === 'helmet_army' ? '#36452b' : '#0f172a';
          c.beginPath(); c.arc(0, headY - 2.5, 10.2, Math.PI * 0.92, Math.PI * 2.08); c.fill();
          if (u.hat === 'helmet_visor') {
            c.fillStyle = 'rgba(186, 230, 253, 0.34)'; c.strokeStyle = '#38bdf8'; c.lineWidth = 0.8;
            c.beginPath(); c.roundRect(-8.5, headY - 3.5, 17, 7.5, 2); c.fill(); c.stroke();
          }
        } else if (u.hat.startsWith('beret_')) {
          c.fillStyle = u.hat === 'beret_vdv' ? '#0284c7' : '#dc2626';
          c.beginPath(); c.ellipse(2, headY - 7.8, 10.2, 4.5, 0.22, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#facc15'; c.beginPath(); c.arc(-4.5, headY - 7.2, 1.5, 0, Math.PI * 2); c.fill();
        } else if (u.hat === 'med_cap') {
          c.fillStyle = '#0f766e'; c.beginPath(); c.roundRect(-8.5, headY - 9.5, 17, 5, [3, 3, 0, 0]); c.fill();
          c.fillStyle = '#dc2626'; c.fillRect(-1.5, headY - 8.2, 3, 1); c.fillRect(-0.5, headY - 9.2, 1, 3);
        } else if (u.hat.startsWith('cap_')) {
          c.fillStyle = u.hat === 'cap_army' ? '#3f4d34' : (u.hat === 'cap_trk' ? '#1d4ed8' : '#172554');
          c.beginPath(); c.arc(0, headY - 4.5, 9, Math.PI, 0); c.fill();
          c.fillRect(-8.5, headY - 5.2, 17, 2.2);
        }
      }

      c.restore();
    }
    // 6. Яркий, сочный ночной свет фар, фонарей и спецсигналов (globalCompositeOperation = 'lighter')
    function drawNightAdditiveBoost(c) {
      const daylight = (VL.env && VL.env.daylight !== undefined) ? VL.env.daylight : 0.85;
      if (daylight > 0.65) return; // Днём не пересвечиваем, ночью и в сумерках даём мощное свечение!

      const nightStrength = Math.min(1, (0.68 - daylight) * 2.2);
      const t = VL.time ? VL.time.elapsed : 0;
      const allVehicles = [...(VL.fractionVehicles || []), ...(VL.trafficVehicles || [])];

      c.save();
      c.globalCompositeOperation = 'lighter';

      for (let i = 0; i < allVehicles.length; i++) {
        const v = allVehicles[i];
        if (!v || v.isDestroyed) continue;
        const scr = VL.worldToScreen(v.x, v.y, 0);
        const s = scr.scale * 1.25;
        const dir = v.dir || 1;

        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s * dir, s);

        // Яркий прожектор фар ночью
        if (v.engineOn && v.lightsMode > 0) {
          const isHigh = v.lightsMode === 2;
          const beamLen = isHigh ? 340 : 220;
          const spread = isHigh ? 58 : 38;
          const bGrad = c.createLinearGradient(74, -14, 74 + beamLen, -4);
          bGrad.addColorStop(0, `rgba(255, 255, 240, ${(0.68 * nightStrength).toFixed(2)})`);
          bGrad.addColorStop(0.35, `rgba(186, 230, 253, ${(0.34 * nightStrength).toFixed(2)})`);
          bGrad.addColorStop(0.75, `rgba(56, 189, 248, ${(0.12 * nightStrength).toFixed(2)})`);
          bGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          c.fillStyle = bGrad;
          c.beginPath();
          c.moveTo(74, -18);
          c.lineTo(74 + beamLen, -spread - 10);
          c.lineTo(74 + beamLen, spread + 16);
          c.lineTo(74, -8);
          c.closePath();
          c.fill();

          // Яркая вспышка самой фары
          const lens = c.createRadialGradient(75, -14, 1, 75, -14, 22);
          lens.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * nightStrength).toFixed(2)})`);
          lens.addColorStop(1, 'rgba(186, 230, 253, 0)');
          c.fillStyle = lens;
          c.beginPath(); c.arc(75, -14, 22, 0, Math.PI * 2); c.fill();
        }

        // Сочный ночной отблеск люстры и передних стробоскопов
        const pulse = Math.sin(t * 16) > 0;
        const fastFlash = Math.sin(t * 28) > 0;
        const isRB = v.beacon === 'rb_bar';

        if (v.lightbarOn && v.beacon && v.beacon !== 'none') {
          const isRed = isRB && !pulse;
          const roofAura = c.createRadialGradient(0, -45, 2, 0, -45, 65);
          roofAura.addColorStop(0, isRed ? `rgba(255, 80, 80, ${(0.95 * nightStrength).toFixed(2)})` : `rgba(80, 210, 255, ${(0.95 * nightStrength).toFixed(2)})`);
          roofAura.addColorStop(0.45, isRed ? `rgba(239, 68, 68, ${(0.42 * nightStrength).toFixed(2)})` : `rgba(56, 189, 248, ${(0.42 * nightStrength).toFixed(2)})`);
          roofAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
          c.fillStyle = roofAura;
          c.beginPath(); c.arc(0, -45, 65, 0, Math.PI * 2); c.fill();

          // Широкий ночной отблеск на асфальте
          const groundAura = c.createRadialGradient(0, 6, 6, 0, 6, 175);
          groundAura.addColorStop(0, isRed ? `rgba(239, 68, 68, ${(0.48 * nightStrength).toFixed(2)})` : `rgba(56, 189, 248, ${(0.48 * nightStrength).toFixed(2)})`);
          groundAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
          c.fillStyle = groundAura;
          c.beginPath(); c.ellipse(0, 6, 175, 55, 0, 0, Math.PI * 2); c.fill();
        }

        if (v.grilleStrobesOn && v.strobes) {
          const stCone = c.createLinearGradient(76, -12, 220, -12);
          stCone.addColorStop(0, fastFlash ? `rgba(125, 211, 252, ${(0.82 * nightStrength).toFixed(2)})` : `rgba(248, 113, 113, ${(0.75 * nightStrength).toFixed(2)})`);
          stCone.addColorStop(1, 'rgba(0, 0, 0, 0)');
          c.fillStyle = stCone;
          c.beginPath(); c.moveTo(76, -15); c.lineTo(220, -42); c.lineTo(220, 18); c.lineTo(76, -9); c.closePath(); c.fill();
        }

        c.restore();
      }

      c.restore();
    }

    // 7. Отрисовка трафика машин (с аварийкой при уступании и пузырями раздражения 😡/❓) и живых пешеходов
    function drawTrafficAndPedestrians(c) {
      const t = VL.time ? VL.time.elapsed : 0;
      const peds = VL.trafficPedestrians || [];
      const cars = VL.trafficVehicles || [];
      const bubbles = VL.trafficReactionBubbles || [];

      // Пешеходы на тротуарах и набережной
      for (let i = 0; i < peds.length; i++) {
        const ped = peds[i];
        const scr = VL.worldToScreen(ped.x, ped.y, 0);
        const s = scr.scale * 1.2;
        const bob = Math.abs(Math.sin(ped.walkCycle || 0)) * 2;
        const swing = Math.sin(ped.walkCycle || 0) * 4.8;

        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s, s);

        // Тень пешехода
        c.fillStyle = 'rgba(0,0,0,0.38)';
        c.beginPath(); c.ellipse(0, 2, 11, 4.5, 0, 0, Math.PI * 2); c.fill();

        // Ноги
        c.fillStyle = ped.pantsColor;
        c.beginPath();
        c.roundRect(-6.5, -26 + swing * 0.25, 5.5, 24, 2);
        c.roundRect(1, -26 - swing * 0.25, 5.5, 24, 2);
        c.fill();

        // Куртка / Футболка
        c.fillStyle = ped.topColor;
        c.beginPath(); c.roundRect(-9.5, -51 - bob, 19, 26, 4); c.fill();

        // Руки
        c.beginPath();
        c.roundRect(-13, -49 - bob - swing * 0.2, 3.6, 16, 1.8);
        c.roundRect(9.4, -49 - bob + swing * 0.2, 3.6, 16, 1.8);
        c.fill();

        // Голова и причёска
        c.fillStyle = ped.skinTone;
        c.beginPath(); c.arc(0, -61 - bob, 7.5, 0, Math.PI * 2); c.fill();
        c.fillStyle = ped.hairColor;
        c.beginPath(); c.arc(0, -63 - bob, 7.8, Math.PI, 0); c.fill();

        c.restore();
      }

      // Машины городского трафика
      for (let i = 0; i < cars.length; i++) {
        const tc = cars[i];
        const scr = VL.worldToScreen(tc.x, tc.y, 0);
        const s = scr.scale * 1.25;
        const dir = tc.dir || 1;
        const isVan = tc.body === 'minibus';
        const isSuv = tc.body === 'suv';
        const halfL = isVan ? 84 : (isSuv ? 82 : 76);
        const bodyH = isVan ? 32 : (isSuv ? 28 : 23);
        const roofH = isVan ? 16 : (isSuv ? 20 : 16);

        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s * dir, s);

        // Тень
        c.fillStyle = 'rgba(2, 4, 9, 0.72)';
        c.beginPath(); c.ellipse(0, 6, halfL + 12, 18, 0, 0, Math.PI * 2); c.fill();

        // Кузов
        c.fillStyle = tc.color;
        c.strokeStyle = '#090d16'; c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 4, -bodyH);
        c.lineTo(-halfL + (isVan ? 10 : 34), -bodyH - roofH);
        c.lineTo(halfL - (isVan ? 38 : 44), -bodyH - roofH);
        c.lineTo(halfL - 22, -bodyH); c.lineTo(halfL, -bodyH + 3); c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        // Стёкла
        c.fillStyle = 'rgba(15, 23, 42, 0.72)';
        c.beginPath();
        c.moveTo(-halfL + (isVan ? 14 : 30), -bodyH - 1);
        c.lineTo(-halfL + (isVan ? 16 : 38), -bodyH - roofH + 3.5);
        c.lineTo(halfL - (isVan ? 40 : 46), -bodyH - roofH + 3.5);
        c.lineTo(halfL - 26, -bodyH - 1);
        c.closePath(); c.fill();

        // Фары и задние фонари
        c.fillStyle = '#fef9c3'; c.fillRect(halfL - 6, -bodyH + 5, 6, 4.5);
        c.fillStyle = '#dc2626'; c.fillRect(-halfL, -bodyH + 4, 5, 5.5);

        // Мигающая аварийка, когда трафик уступает полосу спецтранспорту
        if (tc.hazardOn && Math.sin(t * 10) > 0) {
          c.fillStyle = '#f59e0b';
          c.beginPath(); c.arc(halfL - 3, -bodyH + 10, 3.2, 0, Math.PI * 2); c.arc(-halfL + 2, -bodyH + 10, 3.2, 0, Math.PI * 2); c.fill();
        }

        // Колёса
        [-halfL + 26, halfL - 26].forEach(wx => {
          c.fillStyle = '#0f172a'; c.beginPath(); c.arc(wx, 5, 13, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#cbd5e1'; c.lineWidth = 2; c.beginPath(); c.arc(wx, 5, 7.5, 0, Math.PI * 2); c.stroke();
        });

        c.restore();

        // Госномер трафика
        c.save(); c.translate(scr.x, scr.y); c.scale(s, s);
        const topY = -bodyH - roofH - 12;
        c.fillStyle = '#f8fafc'; c.strokeStyle = '#0f172a'; c.lineWidth = 1;
        c.beginPath(); c.roundRect(-32, topY - 10, 64, 12, 2); c.fill(); c.stroke();
        c.fillStyle = '#0f172a'; c.font = '900 8px monospace'; c.textAlign = 'center';
        c.fillText(tc.plate, 0, topY - 1.5);
        c.restore();
      }

      // Всплывающие смайлики раздражения (😡 / ❓), если сигналить трафику обычным гудком без спецсигналов
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        if (!b.car) continue;
        const scr = VL.worldToScreen(b.car.x, b.car.y, 0);
        const s = scr.scale * 1.25;
        const floatY = -74 - (1 - b.life / b.maxLife) * 14;

        c.save();
        c.translate(scr.x, scr.y + floatY * s);
        c.scale(s, s);
        c.fillStyle = 'rgba(15, 23, 42, 0.92)';
        c.strokeStyle = '#ef4444';
        c.lineWidth = 1.4;
        c.beginPath(); c.roundRect(-46, -15, 92, 22, 11); c.fill(); c.stroke();
        c.font = '900 10px sans-serif';
        c.textAlign = 'center';
        c.fillStyle = '#ffffff';
        c.fillText(`${b.emoji} ${b.text}`, 0, -1);
        c.restore();
      }
    }

    // Регистрация итоговых слоёв (форма 51, трафик и пешеходы 53, ночной свет 58)
    VL.registerLayer('entities', (c) => {
      const list = [];
      if (VL.player && !VL.player.inVehicle) list.push(VL.player);
      const npcs = VL.npcs || [];
      for (let i = 0; i < npcs.length; i++) {
        if (npcs[i] && !npcs[i].inVehicle) list.push(npcs[i]);
      }
      list.sort((a, b) => a.y - b.y);
      for (let i = 0; i < list.length; i++) {
        drawMonolithicUniformLayer(c, list[i]);
      }
    }, 51);

    VL.registerLayer('entities', (c) => {
      drawTrafficAndPedestrians(c);
    }, 53);

    VL.registerLayer('entities', (c) => {
      drawNightAdditiveBoost(c);
    }, 58);
  });
})();
