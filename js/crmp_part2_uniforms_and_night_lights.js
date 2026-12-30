(function () {
  'use strict';

  VL.registerModule('crmp_part2_uniforms_and_night_lights', function (VL) {
    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => ![51, 52, 55].includes(l.priority));
    }

    VL.fractionUniformCatalog = VL.fractionUniformCatalog || {};

    VL.fractionUniformCatalog.fsb = [
      { id: 'fsb_office', name: 'Повседневная форма ФСБ (Муж. • Фуражка)', top: '#090d16', pants: '#090d16', shirt: '#38bdf8', tie: '#090d16', hat: 'peaked_fsb', stripe: '#2563eb', chevronRf: true, backText: 'ФСБ РОССИИ', badge: 'ФСБ' },
      { id: 'fsb_fem_office', name: 'Женская повседневная форма ФСБ (Юбка + Пилотка)', isFemale: true, skirt: true, top: '#090d16', pants: '#090d16', shirt: '#38bdf8', tie: '#090d16', hat: 'pilotka_fsb', stripe: '#2563eb', chevronRf: true, badge: 'ФСБ' },
      { id: 'fsb_alpha_multi', name: 'Боевой комплект ЦСН «Альфа» (Мультикам + Шлем)', top: '#6b6447', pants: '#6b6447', shirt: '#3f3d2c', hat: 'helmet_visor', vest: '#4d4834', camo: 'multicam', kneepads: true, chevronRf: true, backText: 'ФСБ АЛЬФА' },
      { id: 'fsb_vympel_black', name: 'Штурмовой комплект ЦСН «Вымпел» (Чёрный)', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_visor', vest: '#18181b', kneepads: true, chevronRf: true, backText: 'ЦСН ФСБ' },
      { id: 'fsb_oper', name: 'Оперативная тактическая куртка ФСБ', top: '#0f172a', pants: '#1e293b', shirt: '#090d16', hat: 'none', vest: '#090d16', chevronRf: true, backText: 'ФСБ РОССИИ', badge: 'ФСБ' },
      { id: 'fsb_fem_parade', name: 'Женский парадный мундир офицера ФСБ', isFemale: true, skirt: true, top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsb', goldTrim: true, stripe: '#2563eb', chevronRf: true },
      { id: 'fsb_parade', name: 'Парадный мундир офицера ФСБ (Васильковый кант)', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsb', goldTrim: true, stripe: '#2563eb', chevronRf: true }
    ];

    VL.fractionUniformCatalog.mvd = [
      { id: 'mvd_pps', name: 'Повседневная форма ППС (Кепи + шеврон РФ)', top: '#172554', pants: '#172554', shirt: '#38bdf8', tie: '#0f172a', hat: 'cap_police', stripe: '#dc2626', chevronRf: true, backText: 'МВД РОССИИ', badge: 'ППС' },
      { id: 'mvd_fem_pps', name: 'Женская форма сотрудника полиции (Пилотка)', isFemale: true, skirt: true, top: '#172554', pants: '#172554', shirt: '#38bdf8', tie: '#0f172a', hat: 'pilotka_police', stripe: '#dc2626', chevronRf: true, badge: 'МВД' },
      { id: 'mvd_dps', name: 'Форма инспектора ДПС (Жилет СОП + Белая фуражка)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#0f172a', hat: 'peaked_white', vest: '#a3e635', stripe: '#dc2626', chevronRf: true, backText: 'ДПС ГИБДД' },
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
    function drawCenteredFramedBackPatch(c, text, torsoY) {
      if (!text) return;
      const upper = text.toUpperCase();

      let patchBg = '#090d16';
      let frameCol = '#38bdf8';
      let textFill = '#ffffff';

      if (upper.includes('МВД') || upper.includes('ДПС') || upper.includes('ППС') || upper.includes('ОМОН')) {
        patchBg = '#0f172a';
        frameCol = upper.includes('ОМОН') ? '#ef4444' : '#3b82f6';
      } else if (upper.includes('ФСБ')) {
        patchBg = '#05070c';
        frameCol = '#2563eb';
        textFill = '#e0f2fe';
      } else if (upper.includes('РОСГВАРДИЯ')) {
        patchBg = '#4c0519';
        frameCol = '#facc15';
      } else if (upper.includes('ФСИН')) {
        patchBg = '#172554';
        frameCol = '#e11d48';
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
      const maxBoxW = 17.5;
      const boxH = 6.2;
      const boxY = torsoY + 7.5;

      c.fillStyle = patchBg;
      c.beginPath();
      c.roundRect(-maxBoxW * 0.5, boxY, maxBoxW, boxH, 1.5);
      c.fill();

      c.strokeStyle = frameCol;
      c.lineWidth = 0.95;
      c.stroke();

      let fontSize = 4.4;
      c.font = `900 ${fontSize}px "Arial Black", "Segoe UI", sans-serif`;
      const rawW = c.measureText(text).width;
      const innerMaxW = maxBoxW - 2.6;
      if (rawW > innerMaxW) {
        fontSize = Math.max(2.7, fontSize * (innerMaxW / rawW));
        c.font = `900 ${fontSize.toFixed(1)}px "Arial Black", "Segoe UI", sans-serif`;
      }

      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const textY = boxY + boxH * 0.53;

      c.lineWidth = 0.75;
      c.strokeStyle = 'rgba(0, 0, 0, 0.85)';
      c.strokeText(text, 0, textY);

      c.fillStyle = textFill;
      c.fillText(text, 0, textY);
      c.restore();
    }

    function drawRichCamoTexture(c, camoType, x, y, w, h) {
      if (!camoType) return;
      c.save();
      c.beginPath(); c.roundRect(x, y, w, h, 3); c.clip();

      let cDark = '#1b2415', cMid = '#586949', cLight = '#8a825c';
      if (camoType === 'blue_digit') { cDark = '#090d16'; cMid = '#2563eb'; cLight = '#93c5fd'; }
      else if (camoType === 'urban_gray') { cDark = '#0f172a'; cMid = '#64748b'; cLight = '#cbd5e1'; }
      else if (camoType === 'urban_dark') { cDark = '#05070a'; cMid = '#27272a'; cLight = '#52525b'; }
      else if (camoType === 'multicam') { cDark = '#3a4224'; cMid = '#8c7e54'; cLight = '#d6c79c'; }

      c.globalAlpha = 0.55;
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
      c.beginPath(); c.roundRect(sx - 2.4, sy, 4.8, 6.4, 1.3); c.fill();
      c.strokeStyle = '#facc15'; c.lineWidth = 0.55; c.stroke();
      c.fillStyle = '#ffffff'; c.fillRect(sx - 1.6, sy + 1.0, 3.2, 1.2);
      c.fillStyle = '#2563eb'; c.fillRect(sx - 1.6, sy + 2.2, 3.2, 1.2);
      c.fillStyle = '#dc2626'; c.fillRect(sx - 1.6, sy + 3.4, 3.2, 1.2);
      c.restore();
    }

    function drawFullCharacterWithUniform(c, ent) {
      if (!ent || ent.inVehicle || !ent.activeUniform) return;
      const u = ent.activeUniform;
      const scr = VL.worldToScreen(ent.x, ent.y, ent.z || 0);
      const s = scr.scale * 1.25;
      const facing = ent.facing || 'down';
      const bob = Math.abs(Math.sin(ent.walkCycle || 0)) * 2.2;
      const swing = Math.sin(ent.walkCycle || 0) * 5.2;
      const isFem = !!u.isFemale;

      const skinCol = (ent.appearance && ent.appearance.skinTone) || '#f1c6a7';
      const hairCol = (ent.appearance && ent.appearance.hairColor) || (isFem ? '#4a3219' : '#1e1b18');

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);

      c.fillStyle = 'rgba(0, 0, 0, 0.42)';
      c.beginPath(); c.ellipse(0, 2, 13, 5, 0, 0, Math.PI * 2); c.fill();

      const legY = -28 - bob * 0.4;
      if (u.skirt) {
        c.fillStyle = skinCol;
        c.beginPath();
        c.roundRect(-7.5, legY + 8 + swing * 0.2, 5.8, 15, 2);
        c.roundRect(1.7, legY + 8 - swing * 0.2, 5.8, 15, 2);
        c.fill();
        c.fillStyle = u.pants || '#0f172a';
        c.beginPath(); c.roundRect(-9.2, legY - 1, 18.4, 13, [2, 2, 4, 4]); c.fill();
      } else {
        c.fillStyle = u.pants || '#1e293b';
        c.beginPath();
        c.roundRect(-8.8, legY + swing * 0.25, 7.6, 23, 2.5);
        c.roundRect(1.2, legY - swing * 0.25, 7.6, 23, 2.5);
        c.fill();
        if (u.camo) {
          drawRichCamoTexture(c, u.camo, -8.8, legY + swing * 0.25, 7.6, 21);
          drawRichCamoTexture(c, u.camo, 1.2, legY - swing * 0.25, 7.6, 21);
        }
        if (u.kneepads) {
          c.fillStyle = '#090d16';
          c.beginPath();
          c.roundRect(-8.3, legY + 9 + swing * 0.25, 6.6, 4.5, 1.5);
          c.roundRect(1.7, legY + 9 - swing * 0.25, 6.6, 4.5, 1.5);
          c.fill();
        }
        if (u.stripe) {
          c.fillStyle = u.stripe;
          c.fillRect(-8.8, legY + 1, 1.3, 20);
          c.fillRect(7.5, legY + 1, 1.3, 20);
        }
        if (u.reflective) {
          c.fillStyle = '#f8fafc';
          c.fillRect(-8.8, legY + 14, 7.6, 2.2);
          c.fillRect(1.2, legY + 14, 7.6, 2.2);
        }
      }

      c.fillStyle = '#05070c';
      c.beginPath();
      c.roundRect(-9, -6 + swing * 0.15, 7.8, 6.5, 2);
      c.roundRect(1.2, -6 - swing * 0.15, 7.8, 6.5, 2);
      c.fill();

      const torsoY = -56 - bob;
      const torsoH = u.isCoat ? 34 : 29;
      const torsoW = isFem ? 21.6 : 24;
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
          c.beginPath(); c.moveTo(-4.2, torsoY); c.lineTo(4.2, torsoY); c.lineTo(0, torsoY + 11.5); c.closePath(); c.fill();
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
        drawCenteredFramedBackPatch(c, u.backText, torsoY);
      }

      c.fillStyle = '#090d16'; c.fillRect(torsoX, torsoY + 24.5, torsoW, 3.2);
      c.fillStyle = '#facc15'; c.fillRect(-2.2, torsoY + 24.3, 4.4, 3.6);
      if (u.holster || u.vest) {
        c.fillStyle = '#0f172a'; c.beginPath(); c.roundRect(torsoX + torsoW - 2, torsoY + 25.5, 4, 7.2, 1.5); c.fill();
      }

      const armTopY = torsoY + 2;
      const lx = torsoX - 4.8;
      const rx = torsoX + torsoW;
      c.fillStyle = u.top || '#1e293b';
      c.beginPath();
      c.roundRect(lx, armTopY - swing * 0.25, 4.8, 17.5, 2.2);
      c.roundRect(rx, armTopY + swing * 0.25, 4.8, 17.5, 2.2);
      c.fill();
      if (u.camo) {
        drawRichCamoTexture(c, u.camo, lx, armTopY - swing * 0.25, 4.8, 17.5);
        drawRichCamoTexture(c, u.camo, rx, armTopY + swing * 0.25, 4.8, 17.5);
      }
      if (u.chevronRf) {
        drawSleeveChevronRf(c, lx + 2.4, armTopY + 3.2 - swing * 0.25);
        drawSleeveChevronRf(c, rx + 2.4, armTopY + 3.2 + swing * 0.25);
      }
      if (u.medCross) {
        c.fillStyle = '#dc2626';
        c.fillRect(lx + 0.9, armTopY + 5.8 - swing * 0.25, 3, 1.1);
        c.fillRect(lx + 1.8, armTopY + 4.9 - swing * 0.25, 1.1, 3);
        c.fillRect(rx + 0.9, armTopY + 5.8 + swing * 0.25, 3, 1.1);
        c.fillRect(rx + 1.8, armTopY + 4.9 + swing * 0.25, 1.1, 3);
      }

      c.fillStyle = u.vest ? '#0f172a' : skinCol;
      c.beginPath();
      c.arc(lx + 2.4, armTopY + 18.5 - swing * 0.25, 2.3, 0, Math.PI * 2);
      c.arc(rx + 2.4, armTopY + 18.5 + swing * 0.25, 2.3, 0, Math.PI * 2);
      c.fill();

      const headY = -67 - bob;
      c.fillStyle = skinCol;
      c.fillRect(-2.5, torsoY - 3, 5, 4);

      if (isFem && facing !== 'down') {
        c.fillStyle = hairCol;
        c.beginPath(); c.roundRect(-8.5, headY - 4, 17, 14, 5); c.fill();
      }

      c.fillStyle = skinCol;
      c.beginPath(); c.arc(0, headY, 8.2, 0, Math.PI * 2); c.fill();

      if (facing === 'down') {
        c.fillStyle = '#0f172a';
        c.beginPath(); c.arc(-2.8, headY - 0.5, 1.1, 0, Math.PI * 2); c.arc(2.8, headY - 0.5, 1.1, 0, Math.PI * 2); c.fill();
        if (isFem) {
          c.fillStyle = '#e11d48';
          c.beginPath(); c.ellipse(0, headY + 3.4, 1.7, 0.85, 0, 0, Math.PI * 2); c.fill();
        }
      }

      c.fillStyle = hairCol;
      c.beginPath(); c.arc(0, headY - 1.5, 8.4, Math.PI * 0.92, Math.PI * 2.08); c.fill();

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
    const hoodSmokeParticles = [];

    function drawVehicleDentsAndScratches(c, v, halfL, bodyH) {
      const hp = v.health !== undefined ? v.health : 100;
      if (hp > 70) return;

      c.save();
      c.fillStyle = 'rgba(0, 0, 0, 0.48)';
      c.beginPath(); c.ellipse(halfL - 22, -bodyH + 11, 8.5, 3.8, 0.25, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(226, 232, 240, 0.72)';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(halfL - 30, -bodyH + 9); c.lineTo(halfL - 15, -bodyH + 13);
      c.moveTo(halfL - 27, -bodyH + 13); c.lineTo(halfL - 17, -bodyH + 10);
      c.stroke();

      if (hp <= 45) {
        c.fillStyle = 'rgba(0, 0, 0, 0.45)';
        c.beginPath(); c.ellipse(-6, -12, 11, 4.2, -0.15, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 1.05;
        c.beginPath();
        c.moveTo(-18, -14); c.lineTo(7, -10);
        c.moveTo(-15, -10); c.lineTo(4, -14);
        c.stroke();
      }
      c.restore();
    }

    function drawPhotorealisticCarUnified(c, v) {
      const t = VL.time ? VL.time.elapsed : 0;
      const scr = VL.worldToScreen(v.x, v.y, 0);
      const s = scr.scale * 1.25;
      const dir = v.dir || 1;
      const airOffset = (v.airRideLevel || 0) * -4.5;
      const hp = v.health !== undefined ? v.health : 100;

      if (hp <= 20 && Math.random() < 0.55) {
        hoodSmokeParticles.push({
          x: v.x + dir * 48 + (Math.random() - 0.5) * 14,
          y: v.y - 16,
          vx: (Math.random() - 0.5) * 16,
          vy: -32 - Math.random() * 22,
          size: 7 + Math.random() * 5,
          life: 0.95,
          maxLife: 0.95
        });
      }

      const idLow = `${v.id || ''} ${v.name || ''} ${v.body || ''}`.toLowerCase();
      const isVan = idLow.includes('sprinter') || idLow.includes('газель') || idLow.includes('transit') || idLow.includes('minibus') || idLow.includes('смп');
      const isSuv = idLow.includes('cruiser') || idLow.includes('patriot') || idLow.includes('gelik') || idLow.includes('suv') || idLow.includes('тигр');
      const isTruck = idLow.includes('камаз') || idLow.includes('урал') || idLow.includes('автозак') || idLow.includes('truck');
      const isCyber = idLow.includes('cybertruck');

      const len = isTruck ? 194 : (isVan ? 178 : (isSuv ? 168 : 162));
      const halfL = len * 0.5;
      const bodyH = isTruck ? 32 : (isVan ? 34 : (isSuv ? 29 : 23.5));
      const roofH = isTruck ? 26 : (isVan ? 17 : (isSuv ? 21 : 16.5));

      const baseCol = v.color || '#1e293b';
      const cleanHex = baseCol.replace('#', '');
      const num = parseInt(cleanHex.length === 3 ? cleanHex.split('').map(x => x + x).join('') : cleanHex, 16) || 0x1e293b;
      const r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
      const shade = (f) => `rgb(${Math.min(255, Math.round(r * f))}, ${Math.min(255, Math.round(g * f))}, ${Math.min(255, Math.round(b * f))})`;

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s * dir, s);

      const sh = c.createRadialGradient(0, 7, 10, 0, 7, halfL + 22);
      sh.addColorStop(0, 'rgba(2, 4, 9, 0.88)'); sh.addColorStop(1, 'rgba(2, 4, 9, 0)');
      c.fillStyle = sh; c.beginPath(); c.ellipse(0, 7, halfL + 20, 25, 0, 0, Math.PI * 2); c.fill();

      c.save();
      c.translate(0, airOffset);

      const cGrad = c.createLinearGradient(0, -bodyH - roofH, 0, 4);
      cGrad.addColorStop(0, shade(1.85)); cGrad.addColorStop(0.25, shade(1.25));
      cGrad.addColorStop(0.5, baseCol); cGrad.addColorStop(0.85, shade(0.9)); cGrad.addColorStop(1, '#04060a');

      c.fillStyle = cGrad;
      c.strokeStyle = '#060911'; c.lineWidth = 1.6;

      if (isCyber) {
        c.beginPath(); c.moveTo(-halfL, 2); c.lineTo(-halfL + 2, -26); c.lineTo(-6, -bodyH - roofH); c.lineTo(halfL - 2, -22); c.lineTo(halfL, 2); c.closePath(); c.fill(); c.stroke();
      } else if (isTruck) {
        c.fillStyle = '#14171c'; c.fillRect(-halfL + 6, -7, len - 14, 7);
        c.fillStyle = cGrad;
        c.beginPath(); c.moveTo(halfL - 56, -6); c.lineTo(halfL - 56, -bodyH - roofH); c.lineTo(halfL - 14, -bodyH - roofH); c.lineTo(halfL - 2, -bodyH + 5); c.lineTo(halfL, -6); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = idLow.includes('автозак') ? '#475569' : (v.secondaryColor || baseCol);
        c.beginPath(); c.roundRect(-halfL + 2, -bodyH - roofH - 2, len - 62, bodyH + roofH - 6, 4); c.fill(); c.stroke();
      } else if (isVan) {
        c.beginPath(); c.moveTo(-halfL, 2); c.lineTo(-halfL + 2, -bodyH - roofH + 4); c.quadraticCurveTo(-halfL + 4, -bodyH - roofH, -halfL + 12, -bodyH - roofH); c.lineTo(halfL - 42, -bodyH - roofH); c.lineTo(halfL - 22, -bodyH + 2); c.lineTo(halfL, 2); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(15, 23, 42, 0.65)';
        c.beginPath(); c.moveTo(halfL - 40, -bodyH - roofH + 5); c.lineTo(halfL - 23, -bodyH + 3); c.lineTo(halfL - 40, -bodyH + 3); c.closePath(); c.fill();
        c.fillRect(halfL - 66, -bodyH - roofH + 5, 23, roofH - 2);
      } else {
        const roofBack = isSuv ? -halfL + 12 : -halfL + 38;
        c.beginPath(); c.moveTo(-halfL, 2); c.lineTo(-halfL + 4, -bodyH); c.lineTo(roofBack, -bodyH - roofH); c.lineTo(halfL - 46, -bodyH - roofH); c.lineTo(halfL - 25, -bodyH); c.lineTo(halfL - 2, -bodyH + 3); c.lineTo(halfL, 2); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = v.tint ? '#020408' : 'rgba(30, 41, 59, 0.62)';
        c.beginPath(); c.moveTo(roofBack - 4, -bodyH - 1); c.lineTo(roofBack + 4, -bodyH - roofH + 3.5); c.lineTo(halfL - 48, -bodyH - roofH + 3.5); c.lineTo(halfL - 29, -bodyH - 1); c.closePath(); c.fill();
      }

      if (!v.tint) {
        const drvX = isTruck ? halfL - 25 : (isVan ? halfL - 48 : 10);
        const headY = isTruck ? -bodyH - roofH + 12 : (isVan ? -bodyH - roofH + 11 : -bodyH - 9);
        c.fillStyle = '#1e293b'; c.fillRect(drvX - 4, headY + 3, 8, 7);
        c.fillStyle = '#f1c6a7'; c.beginPath(); c.arc(drvX, headY, 3.6, 0, Math.PI * 2); c.fill();
      }

      c.fillStyle = '#090d16'; c.fillRect(halfL - 4.5, -bodyH + 7, 4.5, 9);
      c.fillStyle = '#ffffff'; c.fillRect(halfL - 1.2, -6.5, 3.2, 5);
      c.fillStyle = '#f8fafc'; c.fillRect(-16, -bodyH + 6.5, 8, 2.2); c.fillRect(14, -bodyH + 6.5, 8, 2.2);
      c.fillStyle = '#dc2626'; c.fillRect(-halfL, -bodyH + 4, 5.5, 6);
      c.fillStyle = (v.engineOn && v.lightsMode > 0) ? '#ffffff' : '#cbd5e1';
      c.fillRect(halfL - 8, -bodyH + 4, 8, 4.5);

      if (v.stripe) { c.fillStyle = v.stripe; c.fillRect(-halfL + 6, -13.5, len - 12, 4.8); }
      if (v.isMedical) { c.fillStyle = '#dc2626'; c.fillRect(-halfL + 16, -27, 12, 3.5); c.fillRect(-halfL + 20.2, -31.2, 3.5, 12); }

      if (v.hazardOn && Math.sin(t * 10) > 0) {
        c.fillStyle = '#f59e0b';
        c.beginPath(); c.arc(halfL - 3, -bodyH + 10, 3.4, 0, Math.PI * 2); c.arc(-halfL + 2, -bodyH + 10, 3.4, 0, Math.PI * 2); c.fill();
      }

      drawVehicleDentsAndScratches(c, v, halfL, bodyH);

      c.restore();
      const wheelR = isTruck ? 16 : (isSuv ? 15 : 13.5);
      [-halfL + 28, halfL - 28].forEach(wx => {
        c.fillStyle = '#030508'; c.beginPath(); c.arc(wx, 4, wheelR + 3, Math.PI, 0); c.fill();
        c.fillStyle = '#11141a'; c.beginPath(); c.arc(wx, 5, wheelR, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 2; c.beginPath(); c.arc(wx, 5, wheelR * 0.64, 0, Math.PI * 2); c.stroke();
      });
      c.restore();

      c.save(); c.translate(scr.x, scr.y); c.scale(s, s);
      const topY = -bodyH - roofH - 13 + airOffset;
      const isPol = !!v.policePlate;
      c.fillStyle = isPol ? '#1d4ed8' : '#f8fafc'; c.strokeStyle = isPol ? '#ffffff' : '#0f172a'; c.lineWidth = 1;
      c.beginPath(); c.roundRect(-34, topY - 11, 68, 13, 2.5); c.fill(); c.stroke();
      c.fillStyle = isPol ? '#ffffff' : '#0f172a'; c.font = '900 8.5px monospace'; c.textAlign = 'center';
      c.fillText(v.plate || 'В100ОР 25', 0, topY - 2);
      c.restore();
    }
    function drawDetailedPedestrians(c) {
      const peds = VL.trafficPedestrians || [];
      for (let i = 0; i < peds.length; i++) {
        const ped = peds[i];
        const scr = VL.worldToScreen(ped.x, ped.y, 0);
        const s = scr.scale * 1.22;
        const bob = Math.abs(Math.sin(ped.walkCycle || 0)) * 2.1;
        const swing = Math.sin(ped.walkCycle || 0) * 5;
        const isFem = !!ped.isFemale;

        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s, s);

        c.fillStyle = 'rgba(0,0,0,0.38)';
        c.beginPath(); c.ellipse(0, 2, 11.5, 4.5, 0, 0, Math.PI * 2); c.fill();

        if (isFem && ped.skirt) {
          c.fillStyle = ped.skinTone;
          c.beginPath();
          c.roundRect(-6.2, -22 + swing * 0.2, 5.2, 18, 2);
          c.roundRect(1.0, -22 - swing * 0.2, 5.2, 18, 2);
          c.fill();
          c.fillStyle = ped.pants;
          c.beginPath(); c.roundRect(-8.5, -28, 17, 11, [2, 2, 4, 4]); c.fill();
        } else {
          c.fillStyle = ped.pants;
          c.beginPath();
          c.roundRect(-7, -26 + swing * 0.25, 6, 23, 2);
          c.roundRect(1, -26 - swing * 0.25, 6, 23, 2);
          c.fill();
        }

        c.fillStyle = isFem ? '#be123c' : '#090d16';
        c.beginPath();
        c.roundRect(-7.2, -4 + swing * 0.12, 6.2, 4.5, 1.5);
        c.roundRect(1, -4 - swing * 0.12, 6.2, 4.5, 1.5);
        c.fill();

        const torsoW = isFem ? 17.5 : 20;
        c.fillStyle = ped.top;
        c.beginPath(); c.roundRect(-torsoW * 0.5, -51 - bob, torsoW, 25, 4); c.fill();

        c.beginPath();
        c.roundRect(-torsoW * 0.5 - 3.6, -49 - bob - swing * 0.2, 3.6, 16, 1.8);
        c.roundRect(torsoW * 0.5, -49 - bob + swing * 0.2, 3.6, 16, 1.8);
        c.fill();

        if (isFem && ped.bag) {
          c.strokeStyle = ped.bag; c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(-6, -50 - bob); c.lineTo(7, -34 - bob); c.stroke();
          c.fillStyle = ped.bag;
          c.beginPath(); c.roundRect(5, -35 - bob, 5.5, 4.5, 1.5); c.fill();
        }

        const headY = -61 - bob;
        if (isFem) {
          c.fillStyle = ped.hair;
          if (ped.hairStyle === 'long') {
            c.beginPath(); c.roundRect(-8.5, headY - 4, 17, 17, 5); c.fill();
          } else if (ped.hairStyle === 'ponytail') {
            c.beginPath(); c.arc(7.5, headY - 2, 4.5, 0, Math.PI * 2); c.fill();
          }
        }

        c.fillStyle = ped.skinTone;
        c.beginPath(); c.arc(0, headY, 7.6, 0, Math.PI * 2); c.fill();

        c.fillStyle = '#0f172a';
        c.beginPath(); c.arc(-2.5, headY - 0.5, 1, 0, Math.PI * 2); c.arc(2.5, headY - 0.5, 1, 0, Math.PI * 2); c.fill();
        if (isFem) {
          c.fillStyle = '#e11d48';
          c.beginPath(); c.ellipse(0, headY + 3.2, 1.6, 0.8, 0, 0, Math.PI * 2); c.fill();
        }

        c.fillStyle = ped.hair;
        c.beginPath(); c.arc(0, headY - 1.5, 7.9, Math.PI * 0.9, Math.PI * 2.1); c.fill();
        if (!isFem && ped.cap) {
          c.fillStyle = ped.cap;
          c.beginPath(); c.arc(0, headY - 3, 8.1, Math.PI, 0); c.fill();
          c.fillRect(-8, headY - 3.5, 16, 2);
        }

        c.restore();
      }
    }

    VL.registerLayer('entities', (c) => {
      const list = [];
      if (VL.player && !VL.player.inVehicle) list.push(VL.player);
      const npcs = VL.npcs || [];
      for (let i = 0; i < npcs.length; i++) {
        if (npcs[i] && !npcs[i].inVehicle) list.push(npcs[i]);
      }
      list.sort((a, b) => a.y - b.y);
      for (let i = 0; i < list.length; i++) drawFullCharacterWithUniform(c, list[i]);
    }, 51);

    VL.registerLayer('entities', (c) => {
      drawDetailedPedestrians(c);

      const allCars = [...(VL.fractionVehicles || []), ...(VL.trafficVehicles || [])];
      allCars.sort((a, b) => a.y - b.y);
      for (let i = 0; i < allCars.length; i++) {
        drawPhotorealisticCarUnified(c, allCars[i]);
      }

      const dt = 0.016;
      for (let i = hoodSmokeParticles.length - 1; i >= 0; i--) {
        const pt = hoodSmokeParticles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.size += dt * 14;
        pt.life -= dt;
        if (pt.life <= 0) {
          hoodSmokeParticles.splice(i, 1);
          continue;
        }
        const scr = VL.worldToScreen(pt.x, pt.y, 0);
        const ratio = pt.life / pt.maxLife;
        c.save();
        c.fillStyle = `rgba(30, 35, 42, ${(ratio * 0.65).toFixed(2)})`;
        c.beginPath(); c.arc(scr.x, scr.y, pt.size * scr.scale, 0, Math.PI * 2); c.fill();
        c.restore();
      }

      const bubbles = VL.trafficReactionBubbles || [];
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        if (!b.car) continue;
        const scr = VL.worldToScreen(b.car.x, b.car.y, 0);
        const s = scr.scale * 1.25;
        c.save();
        c.translate(scr.x, scr.y - 74 * s);
        c.scale(s, s);
        c.fillStyle = 'rgba(15, 23, 42, 0.92)';
        c.strokeStyle = '#ef4444'; c.lineWidth = 1.4;
        c.beginPath(); c.roundRect(-46, -15, 92, 22, 11); c.fill(); c.stroke();
        c.font = '900 10px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffffff';
        c.fillText(`${b.emoji} ${b.text}`, 0, -1);
        c.restore();
      }
    }, 55);
  });
})();
