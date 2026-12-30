(function () {
  'use strict';

  VL.registerModule('crmp_part2_uniforms_and_night_lights', function (VL) {
    // 1. Удаляем ТОЛЬКО наши старые накладные слои (51, 52, 58), НЕ ТРОГАЯ родной красивый рендер машин (55) и игрока (50)!
    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => ![51, 52, 58].includes(l.priority));
    }

    // 2. Полные мужские и женские каталоги униформы всех 7 фракций (напрямую для родного рендера игры)
    VL.fractionUniformCatalog = VL.fractionUniformCatalog || {};

    VL.fractionUniformCatalog.fsb = [
      { id: 'fsb_office', name: 'Повседневная форма ФСБ (Муж. • Фуражка)', top: '#090d16', pants: '#090d16', shirt: '#38bdf8', tie: '#090d16', hat: 'peaked_fsb', stripe: '#2563eb', badge: 'ФСБ' },
      { id: 'fsb_fem_office', name: 'Женская повседневная форма ФСБ (Юбка + Пилотка)', isFemale: true, skirt: true, top: '#090d16', pants: '#090d16', shirt: '#38bdf8', tie: '#090d16', hat: 'pilotka_fsb', stripe: '#2563eb', badge: 'ФСБ' },
      { id: 'fsb_alpha_multi', name: 'Боевой комплект ЦСН «Альфа» (Мультикам + Шлем)', top: '#6b6447', pants: '#6b6447', shirt: '#3f3d2c', hat: 'helmet_visor', vest: '#4d4834', camo: 'multicam' },
      { id: 'fsb_vympel_black', name: 'Штурмовой комплект ЦСН «Вымпел» (Чёрный)', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_visor', vest: '#18181b' },
      { id: 'fsb_oper', name: 'Оперативная тактическая куртка ФСБ', top: '#0f172a', pants: '#1e293b', shirt: '#090d16', hat: 'none', vest: '#090d16', badge: 'ФСБ' },
      { id: 'fsb_fem_parade', name: 'Женский парадный мундир офицера ФСБ', isFemale: true, skirt: true, top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsb', goldTrim: true, stripe: '#2563eb' },
      { id: 'fsb_parade', name: 'Парадный мундир офицера ФСБ (Васильковый кант)', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsb', goldTrim: true, stripe: '#2563eb' }
    ];

    VL.fractionUniformCatalog.mvd = [
      { id: 'mvd_pps', name: 'Повседневная форма ППС (Кепи)', top: '#172554', pants: '#172554', shirt: '#38bdf8', tie: '#0f172a', hat: 'cap_police', stripe: '#dc2626', badge: 'ППС' },
      { id: 'mvd_fem_pps', name: 'Женская форма сотрудника полиции (Пилотка)', isFemale: true, skirt: true, top: '#172554', pants: '#172554', shirt: '#38bdf8', tie: '#0f172a', hat: 'pilotka_police', stripe: '#dc2626', badge: 'МВД' },
      { id: 'mvd_dps', name: 'Форма инспектора ДПС (Жилет СОП + Белая фуражка)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#0f172a', hat: 'peaked_white', vest: '#a3e635', stripe: '#dc2626' },
      { id: 'mvd_rosg', name: 'Тактический синий камуфляж Росгвардии', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#0f172a', hat: 'cap_police', vest: '#0f172a', camo: 'blue_digit', badge: 'ВНГ РФ' },
      { id: 'mvd_omon_camo', name: 'Боевой городской камуфляж ОМОН (Шлем с забралом)', top: '#475569', pants: '#475569', shirt: '#090d16', hat: 'helmet_visor', vest: '#090d16', camo: 'urban_gray' },
      { id: 'mvd_fem_parade', name: 'Женский парадный китель полиции (Фуражка)', isFemale: true, skirt: true, top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_police', goldTrim: true, stripe: '#dc2626' },
      { id: 'mvd_parade', name: 'Парадный двубортный мундир полиции', top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_police', goldTrim: true, stripe: '#dc2626' }
    ];

    VL.fractionUniformCatalog.fsin = [
      { id: 'fsin_camo', name: 'Полевой синий камуфляж ФСИН «Точка» (Кепи)', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#cbd5e1', hat: 'cap_fsin', camo: 'blue_digit', badge: 'ФСИН' },
      { id: 'fsin_fem_camo', name: 'Женская форма ФСИН «Точка» (Пилотка)', isFemale: true, top: '#1e3a8a', pants: '#1e3a8a', shirt: '#cbd5e1', hat: 'pilotka_fsin', camo: 'blue_digit', badge: 'ФСИН' },
      { id: 'fsin_convoy', name: 'Конвойный камуфляж ФСИН + бронежилет', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#0f172a', hat: 'cap_fsin', vest: '#090d16', camo: 'blue_digit', badge: 'ФСИН' },
      { id: 'fsin_osn', name: 'Штурмовой комплект ОСН «Лидер» ФСИН', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_visor', vest: '#18181b', camo: 'urban_dark' },
      { id: 'fsin_parade', name: 'Парадный мундир офицера ФСИН (Фуражка)', top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsin', goldTrim: true, stripe: '#9f1239' }
    ];

    VL.fractionUniformCatalog.army = [
      { id: 'army_field', name: 'Полевая форма ВС РФ «Цифра ЕМР» (Кепи + разгрузка)', top: '#3f4d34', pants: '#3f4d34', shirt: '#283320', hat: 'cap_army', vest: '#2d3824', camo: 'army_emr', badge: 'ВС РФ' },
      { id: 'army_fem_field', name: 'Женская полевая форма ВС РФ «Цифра» (Пилотка)', isFemale: true, top: '#3f4d34', pants: '#3f4d34', shirt: '#283320', hat: 'pilotka_army', camo: 'army_emr', badge: 'ВС РФ' },
      { id: 'army_ratnik', name: 'Боевой комплект «Ратник» (Шлем + Броня 6Б45)', top: '#3f4d34', pants: '#3f4d34', shirt: '#283320', hat: 'helmet_army', vest: '#4b5a3e', camo: 'army_emr' },
      { id: 'army_vdv', name: 'Форма ВДВ (Голубой берет + тельняшка + разгрузка)', top: '#3f4d34', pants: '#3f4d34', shirt: '#38bdf8', hat: 'beret_vdv', vest: '#283320', camo: 'army_emr' },
      { id: 'army_vp', name: 'Военная полиция / ВАИ (Красный берет + жилет)', top: '#3f4d34', pants: '#3f4d34', shirt: '#0f172a', hat: 'beret_vp', vest: '#dc2626', camo: 'army_emr' },
      { id: 'army_parade', name: 'Парадный китель с золотым аксельбантом', top: '#283320', pants: '#283320', shirt: '#e2e8f0', tie: '#0f172a', hat: 'peaked_army', goldTrim: true, stripe: '#dc2626' }
    ];

    VL.fractionUniformCatalog.ems = [
      { id: 'ems_smp_male', name: 'Костюм бригады СМП 103 (Синий + СОП)', top: '#1d4ed8', pants: '#1d4ed8', shirt: '#f8fafc', hat: 'none', reflective: true, medCross: true, badge: 'СМП 103' },
      { id: 'ems_smp_fem', name: 'Женский костюм фельдшера СМП 103', isFemale: true, top: '#1d4ed8', pants: '#1d4ed8', shirt: '#f8fafc', hat: 'none', reflective: true, medCross: true, badge: 'ФЕЛЬДШЕР' },
      { id: 'ems_doc_steth', name: 'Халат дежурного врача со стетоскопом', top: '#f8fafc', pants: '#0f172a', shirt: '#bae6fd', hat: 'none', isCoat: true, stethoscope: true, medCross: true, badge: 'ВРАЧ СМП' },
      { id: 'ems_fem_doc', name: 'Женский белый халат врача (Бейдж + стетоскоп)', isFemale: true, top: '#f8fafc', pants: '#1e3a8a', shirt: '#e0f2fe', hat: 'none', isCoat: true, stethoscope: true, medCross: true, badge: 'ВРАЧ' },
      { id: 'ems_catastrophe', name: 'Костюм Медицины Катастроф (Бордо + СОП)', top: '#881337', pants: '#881337', shirt: '#f8fafc', hat: 'none', reflective: true, medCross: true, badge: 'МЧС / СМП' },
      { id: 'ems_surgeon', name: 'Хирургический костюм (Изумруд + шапочка)', top: '#0f766e', pants: '#0f766e', shirt: '#0f766e', hat: 'med_cap', medCross: true, badge: 'ХИРУРГ' },
      { id: 'ems_chief', name: 'Парадный халат Главного врача', top: '#f8fafc', pants: '#1e293b', shirt: '#e0f2fe', tie: '#dc2626', hat: 'none', isCoat: true, stethoscope: true, goldTrim: true, medCross: true, badge: 'ГЛАВВРАЧ' }
    ];

    VL.fractionUniformCatalog.gov = [
      { id: 'gov_suit_navy', name: 'Деловой костюм чиновника (Тёмно-синий + триколор)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#dc2626', hat: 'none', pinRf: true, badge: 'ПРАВИТЕЛЬСТВО' },
      { id: 'gov_fem_suit', name: 'Женский деловой костюм Правительства (Юбка)', isFemale: true, skirt: true, top: '#1e3a8a', pants: '#1e3a8a', shirt: '#f8fafc', hat: 'none', pinRf: true, badge: 'МИНИСТЕРСТВО' },
      { id: 'gov_fso', name: 'Форма сотрудника охраны ФСО (Наушник + Кобура)', top: '#090d16', pants: '#090d16', shirt: '#f8fafc', tie: '#090d16', hat: 'none', earpiece: true, holster: true, badge: 'ФСО РФ' },
      { id: 'gov_prosecutor', name: 'Форменный китель Прокуратуры РФ (Зелёный кант)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_proc', stripe: '#10b981', badge: 'ПРОКУРАТУРА' },
      { id: 'gov_suit_black', name: 'Строгий чёрный костюм Губернатора', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#1d4ed8', hat: 'none', pinRf: true, goldTrim: true, badge: 'ГУБЕРНАТОР' }
    ];

    VL.fractionUniformCatalog.trk = [
      { id: 'trk_press', name: 'Жилет корреспондента «ПРЕССА • ТРК 25»', top: '#1e3a8a', pants: '#0f172a', shirt: '#f8fafc', hat: 'none', vest: '#2563eb', badge: 'ТРК 25' },
      { id: 'trk_fem_anchor', name: 'Женский образ телеведущей новостей', isFemale: true, skirt: true, top: '#be123c', pants: '#0f172a', shirt: '#ffffff', hat: 'none', pinRf: true, badge: 'ЭФИР' },
      { id: 'trk_cam', name: 'Полевая куртка телеоператора', top: '#334155', pants: '#1e293b', shirt: '#94a3b8', hat: 'cap_trk', badge: 'ОПЕРАТОР' }
    ];

    // Прямая привязка формы к родному рендеру игрока и ботов (никакого второго человека поверх!)
    VL.applyUniformToEntity = function (ent, u) {
      if (!ent) return;
      ent.activeUniform = u || null;
      if (!u) return;
      ent.customStyle = ent.customStyle || {};
      ent.customStyle.topColor = u.top || '#1e293b';
      ent.customStyle.pantsColor = u.pants || '#0f172a';
      ent.customStyle.shirtColor = u.shirt || u.top || '#1e293b';
      ent.customStyle.tieColor = u.tie || null;
      ent.customStyle.hat = u.hat || 'none';
    };

    // 3. Подключаем машины трафика к родному красивому рендеру (priority = 55) без его перезаписи!
    let injectedTrafficList = [];
    VL.registerLayer('entities', () => {
      if (!Array.isArray(VL.fractionVehicles) || !Array.isArray(VL.trafficVehicles)) return;
      injectedTrafficList = VL.trafficVehicles.slice();
      for (let i = 0; i < injectedTrafficList.length; i++) {
        if (!VL.fractionVehicles.includes(injectedTrafficList[i])) {
          VL.fractionVehicles.push(injectedTrafficList[i]);
        }
      }
    }, 54);

    // 4. Аккуратные эффекты поверх: убираем трафик из fractionVehicles после отрисовки + вмятины, дым, аварийка и ночной свет
    const hoodSmoke = [];

    VL.registerLayer('entities', (c) => {
      // Возвращаем массив фракционного транспорта в исходное состояние сразу после родного рендера (55)
      if (injectedTrafficList.length && Array.isArray(VL.fractionVehicles)) {
        VL.fractionVehicles = VL.fractionVehicles.filter(v => !v.isTraffic);
        injectedTrafficList = [];
      }

      const t = VL.time ? VL.time.elapsed : 0;
      const daylight = (VL.env && VL.env.daylight !== undefined) ? VL.env.daylight : 0.85;
      const allCars = [...(VL.fractionVehicles || []), ...(VL.trafficVehicles || [])];

      for (let i = 0; i < allCars.length; i++) {
        const v = allCars[i];
        if (!v || v.isDestroyed) continue;
        const scr = VL.worldToScreen(v.x, v.y, 0);
        const s = scr.scale * 1.25;
        const dir = v.dir || 1;
        const hp = v.health !== undefined ? v.health : 100;

        // Дым из-под капота при прочности <= 20%
        if (hp <= 20 && Math.random() < 0.45) {
          hoodSmoke.push({ x: v.x + dir * 48, y: v.y - 16, vx: (Math.random() - 0.5) * 14, vy: -32, size: 7, life: 0.9, maxLife: 0.9 });
        }

        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s * dir, s);

        // Вмятины и металлические царапины на кузове при прочности <= 70%
        if (hp <= 70) {
          c.fillStyle = 'rgba(0, 0, 0, 0.42)';
          c.beginPath(); c.ellipse(54, -14, 8, 3.5, 0.25, 0, Math.PI * 2); c.fill();
          c.strokeStyle = 'rgba(226, 232, 240, 0.72)'; c.lineWidth = 0.9;
          c.beginPath(); c.moveTo(46, -16); c.lineTo(61, -12); c.stroke();
        }

        // Мигающая аварийка при уступании полосы / трафик-стопе
        if (v.hazardOn && Math.sin(t * 10) > 0) {
          c.fillStyle = '#f59e0b';
          c.beginPath(); c.arc(73, -13, 3.4, 0, Math.PI * 2); c.arc(-74, -13, 3.4, 0, Math.PI * 2); c.fill();
        }

        // Сочный ночной свет фар и мигалок
        if (daylight < 0.65) {
          c.save();
          c.globalCompositeOperation = 'lighter';
          if (v.engineOn && v.lightsMode > 0) {
            const bLen = v.lightsMode === 2 ? 320 : 210;
            const bGrad = c.createLinearGradient(74, -14, 74 + bLen, -4);
            bGrad.addColorStop(0, 'rgba(255,255,240,0.62)'); bGrad.addColorStop(1, 'rgba(56,189,248,0)');
            c.fillStyle = bGrad;
            c.beginPath(); c.moveTo(74, -18); c.lineTo(74 + bLen, -48); c.lineTo(74 + bLen, 22); c.lineTo(74, -8); c.closePath(); c.fill();
          }
          if (v.lightbarOn && v.beacon && v.beacon !== 'none') {
            const isRed = v.beacon === 'rb_bar' && Math.sin(t * 16) <= 0;
            const aura = c.createRadialGradient(0, -45, 2, 0, -45, 65);
            aura.addColorStop(0, isRed ? 'rgba(255,80,80,0.88)' : 'rgba(80,210,255,0.88)'); aura.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = aura; c.beginPath(); c.arc(0, -45, 65, 0, Math.PI * 2); c.fill();
          }
          c.restore();
        }

        c.restore();
      }

      // Частицы дыма из-под капота
      for (let i = hoodSmoke.length - 1; i >= 0; i--) {
        const pt = hoodSmoke[i];
        pt.x += pt.vx * 0.016; pt.y += pt.vy * 0.016; pt.size += 0.22; pt.life -= 0.016;
        if (pt.life <= 0) { hoodSmoke.splice(i, 1); continue; }
        const scr = VL.worldToScreen(pt.x, pt.y, 0);
        c.save(); c.fillStyle = `rgba(30,35,42,${(pt.life / pt.maxLife * 0.6).toFixed(2)})`;
        c.beginPath(); c.arc(scr.x, scr.y, pt.size * scr.scale, 0, Math.PI * 2); c.fill(); c.restore();
      }

      // Пузыри реакций трафика (😡 / ❓) на обычный клаксон
      const bubbles = VL.trafficReactionBubbles || [];
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        if (!b.car) continue;
        const scr = VL.worldToScreen(b.car.x, b.car.y, 0);
        const s = scr.scale * 1.25;
        c.save(); c.translate(scr.x, scr.y - 74 * s); c.scale(s, s);
        c.fillStyle = 'rgba(15, 23, 42, 0.92)'; c.strokeStyle = '#ef4444'; c.lineWidth = 1.4;
        c.beginPath(); c.roundRect(-46, -15, 92, 22, 11); c.fill(); c.stroke();
        c.font = '900 10px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffffff';
        c.fillText(`${b.emoji} ${b.text}`, 0, -1);
        c.restore();
      }
    }, 57);
  });
})();
