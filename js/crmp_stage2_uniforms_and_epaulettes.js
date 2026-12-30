(function () {
  'use strict';

  VL.registerModule('crmp_stage2_uniforms_and_epaulettes', function (VL) {
    // 1. База званий строго по уставу РФ (без дублей и чужих званий в чужих ведомствах)
    const POWER_RANKS_18 = [
      { id: 'r1',  title: 'Рядовой',            specTitle: 'Рядовой',               type: 'empty',        count: 0 },
      { id: 'r2',  title: 'Младший сержант',    specTitle: 'Младший сержант',       type: 'stripes',      count: 2 },
      { id: 'r3',  title: 'Сержант',            specTitle: 'Сержант',               type: 'stripes',      count: 3 },
      { id: 'r4',  title: 'Старший сержант',    specTitle: 'Старший сержант',       type: 'stripe_wide',  count: 1 },
      { id: 'r5',  title: 'Старшина',           specTitle: 'Старшина',              type: 'stripe_t',     count: 1 },
      { id: 'r6',  title: 'Прапорщик',          specTitle: 'Прапорщик',             type: 'prap_stars',   count: 2 },
      { id: 'r7',  title: 'Старший прапорщик',  specTitle: 'Старший прапорщик',     type: 'prap_stars',   count: 3 },
      { id: 'r8',  title: 'Младший лейтенант',  specTitle: 'Младший лейтенант',     type: 'lt_stars',     count: 1 },
      { id: 'r9',  title: 'Лейтенант',          specTitle: 'Лейтенант',             type: 'lt_stars',     count: 2 },
      { id: 'r10', title: 'Старший лейтенант',  specTitle: 'Старший лейтенант',     type: 'lt_stars',     count: 3 },
      { id: 'r11', title: 'Капитан',            specTitle: 'Капитан',               type: 'lt_stars',     count: 4 },
      { id: 'r12', title: 'Майор',              specTitle: 'Майор',                 type: 'maj_stars',    count: 1 },
      { id: 'r13', title: 'Подполковник',       specTitle: 'Подполковник',          type: 'maj_stars',    count: 2 },
      { id: 'r14', title: 'Полковник',          specTitle: 'Полковник',             type: 'maj_stars',    count: 3 },
      { id: 'r15', title: 'Генерал-майор',      specTitle: 'Генерал-майор',         type: 'gen_stars',    count: 1 },
      { id: 'r16', title: 'Генерал-лейтенант',  specTitle: 'Генерал-лейтенант',     type: 'gen_stars',    count: 2 },
      { id: 'r17', title: 'Генерал-полковник',  specTitle: 'Генерал-полковник',     type: 'gen_stars',    count: 3 },
      { id: 'r18', title: 'Генерал службы',     specTitle: 'Генерал армии',         type: 'gen_stars',    count: 4 }
    ];

    VL.getFractionEpaulettesList = function (fracId) {
      if (!fracId || fracId === 'ems' || fracId === 'trk') return [];
      if (fracId === 'gov') {
        return [
          { id: 'gov_jus_1', title: 'Юрист 3-го класса (МинЮст)',                type: 'lt_stars',  count: 2 },
          { id: 'gov_jus_2', title: 'Юрист 2-го класса (МинЮст)',                type: 'lt_stars',  count: 3 },
          { id: 'gov_jus_3', title: 'Юрист 1-го класса (МинЮст)',                type: 'lt_stars',  count: 4 },
          { id: 'gov_jus_4', title: 'Младший советник юстиции',                  type: 'maj_stars', count: 1 },
          { id: 'gov_jus_5', title: 'Советник юстиции',                          type: 'maj_stars', count: 2 },
          { id: 'gov_jus_6', title: 'Старший советник юстиции',                  type: 'maj_stars', count: 3 },
          { id: 'gov_jus_7', title: 'Гос. советник юстиции 3 класса',            type: 'gen_stars', count: 1 },
          { id: 'gov_jus_8', title: 'Гос. советник юстиции 2 класса',            type: 'gen_stars', count: 2 },
          { id: 'gov_jus_9', title: 'Гос. советник юстиции 1 класса',            type: 'gen_stars', count: 3 },
          { id: 'gov_jus_10', title: 'Действительный гос. советник юстиции РФ',  type: 'gen_stars', count: 4 },
          { id: 'gov_gub',   title: 'Губернатор Приморского края',               type: 'gen_stars', count: 3 }
        ];
      }

      const suffixMap = {
        mvd: ' полиции',
        fsb: ' ФСБ РФ',
        fsin: ' внутренней службы РФ',
        army: ' ВС РФ'
      };
      const suffix = suffixMap[fracId] || '';

      const list = POWER_RANKS_18.map(item => {
        let fullTitle = `${item.title}${suffix}`;
        if (item.id === 'r18') {
          if (fracId === 'mvd') fullTitle = 'Генерал полиции РФ';
          else if (fracId === 'army') fullTitle = 'Генерал армии ВС РФ';
          else if (fracId === 'fsb') fullTitle = 'Генерал армии ФСБ РФ';
          else if (fracId === 'fsin') fullTitle = 'Генерал внутренней службы РФ';
        }
        return {
          id: `${fracId}_${item.id}`,
          title: fullTitle,
          type: item.type,
          count: item.count
        };
      });

      if (fracId === 'army') {
        list.splice(1, 0, { id: 'army_efr', title: 'Ефрейтор ВС РФ', type: 'stripes', count: 1 });
      }
      return list;
    };

    // Вспомогательная функция рисования чёткой 5-конечной звезды для SVG погон
    function drawStarSvg(cx, cy, r, fill = '#facc15', stroke = '#78350f') {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const angle = (i * 36 - 90) * Math.PI / 180;
        const rad = i % 2 === 0 ? r : r * 0.42;
        pts.push(`${(cx + rad * Math.cos(angle)).toFixed(1)},${(cy + rad * Math.sin(angle)).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="0.45"/>`;
    }

    // 2. Генератор погон РФ с правильным уставным расположением 5-конечных звёзд (от рядового до генерала)
    VL.renderEpauletteSvg = function (fracId, epObj, isParade = false) {
      if (!epObj) return '';
      let bg = '#274363';
      let piping = '#dc2626';

      if (fracId === 'fsb') { bg = '#141820'; piping = '#2563eb'; }
      else if (fracId === 'fsin') { bg = '#1e293b'; piping = '#9f1239'; }
      else if (fracId === 'army') { bg = '#46543a'; piping = '#dc2626'; }
      else if (fracId === 'gov') { bg = '#172554'; piping = '#10b981'; }

      if (isParade && (fracId === 'mvd' || fracId === 'fsb')) {
        bg = '#f8fafc';
        piping = '#2563eb';
      }

      let marks = '';
      if (epObj.type === 'stripes') {
        for (let i = 0; i < epObj.count; i++) {
          marks += `<rect x="4.5" y="${38 - i * 6}" width="17" height="3" fill="#facc15" stroke="#78350f" stroke-width="0.3"/>`;
        }
      } else if (epObj.type === 'stripe_wide') {
        marks += `<rect x="4.5" y="33" width="17" height="6" fill="#facc15" stroke="#78350f" stroke-width="0.3"/>`;
      } else if (epObj.type === 'stripe_t') {
        marks += `<rect x="4.5" y="35" width="17" height="5" fill="#facc15"/>`;
        marks += `<rect x="10.5" y="15" width="5" height="22" fill="#facc15"/>`;
      } else if (epObj.type === 'prap_stars') {
        // Прапорщик (2 звёздочки в 1 ряд по центру), Ст. прапорщик (3 звёздочки в 1 ряд по центру)
        const ys = epObj.count === 2 ? [25, 39] : [19, 31, 43];
        ys.forEach(y => { marks += drawStarSvg(13, y, 2.5); });
      } else if (epObj.type === 'lt_stars') {
        // 1 просвет по центру + уставное расположение звёзд (Мл.лейт -> Капитан)
        marks += `<line x1="13" y1="11" x2="13" y2="50" stroke="${piping}" stroke-width="1.6"/>`;
        if (epObj.count === 1) {
          // Младший лейтенант: 1 звезда на просвете по центру
          marks += drawStarSvg(13, 33, 2.7);
        } else if (epObj.count === 2) {
          // Лейтенант: 2 звезды по бокам снизу (слева и справа от просвета)
          marks += drawStarSvg(7.5, 39, 2.6) + drawStarSvg(18.5, 39, 2.6);
        } else if (epObj.count === 3) {
          // Старший лейтенант: 2 звезды снизу по бокам + 1 выше на просвете
          marks += drawStarSvg(7.5, 41, 2.6) + drawStarSvg(18.5, 41, 2.6) + drawStarSvg(13, 27, 2.6);
        } else if (epObj.count >= 4) {
          // Капитан: 2 звезды снизу по бокам + 2 выше на просвете
          marks += drawStarSvg(7.5, 42, 2.5) + drawStarSvg(18.5, 42, 2.5) + drawStarSvg(13, 30, 2.5) + drawStarSvg(13, 19, 2.5);
        }
      } else if (epObj.type === 'maj_stars') {
        // 2 просвета + крупные звёзды (Майор -> Полковник)
        marks += `<line x1="8.8" y1="11" x2="8.8" y2="50" stroke="${piping}" stroke-width="1.5"/>`;
        marks += `<line x1="17.2" y1="11" x2="17.2" y2="50" stroke="${piping}" stroke-width="1.5"/>`;
        if (epObj.count === 1) {
          // Майор: 1 крупная звезда по центру между просветами
          marks += drawStarSvg(13, 33, 3.5);
        } else if (epObj.count === 2) {
          // Подполковник: 2 крупные звезды по бокам на просветах
          marks += drawStarSvg(8.8, 38, 3.4) + drawStarSvg(17.2, 38, 3.4);
        } else {
          // Полковник: 2 крупные звезды снизу на просветах + 1 выше по центру
          marks += drawStarSvg(8.8, 41, 3.3) + drawStarSvg(17.2, 41, 3.3) + drawStarSvg(13, 25, 3.3);
        }
      } else if (epObj.type === 'gen_stars') {
        // Генералы (1-4 крупные вышитые звезды с красным кантом)
        const ys = epObj.count === 1 ? [33] : (epObj.count === 2 ? [25, 39] : (epObj.count === 3 ? [19, 31, 43] : [15, 25, 35, 45]));
        ys.forEach(y => { marks += drawStarSvg(13, y, 4.1, '#facc15', '#b91c1c'); });
      }

      return `<svg width="26" height="54" viewBox="0 0 26 54">
        <polygon points="4,4 22,4 24,51 2,51" fill="${bg}" stroke="${piping}" stroke-width="1.8"/>
        <circle cx="13" cy="8.2" r="2.1" fill="#facc15" stroke="#78350f" stroke-width="0.4"/>
        ${marks}
      </svg>`;
    };
    // 3. Автоматическая защита: при смене фракции сбрасываем погоны предыдущего ведомства
    let lastTrackedFracId = null;
    VL.on('update', () => {
      const p = VL.player;
      const fid = (p && p.fraction && p.fraction.id) || null;
      if (fid !== lastTrackedFracId) {
        lastTrackedFracId = fid;
        if (p) {
          if (p.wornEpaulette && (!fid || !p.wornEpaulette.id.startsWith(fid))) {
            p.wornEpaulette = null;
          }
          p._epManuallyRemoved = false;
        }
      }
    });

    // 4. Обновлённые детализированные комплекты формы (с камуфляжем, шевронами РФ, разгрузками и мед-деталями)
    VL.fractionUniformCatalog = VL.fractionUniformCatalog || {};

    VL.fractionUniformCatalog.ems = [
      { id: 'ems_intern', name: 'Белый халат интерна с фонендоскопом', top: '#f8fafc', pants: '#1e3a8a', shirt: '#0f172a', hat: 'none', isCoat: true, stethoscope: true, medCross: true, badge: 'ИНТЕРН' },
      { id: 'ems_smp_male', name: 'Боевой костюм бригады СМП 103 (Синий + СОП)', top: '#1d4ed8', pants: '#1d4ed8', shirt: '#f8fafc', hat: 'none', reflective: true, medCross: true, backText: 'СМП 103', badge: 'СМП 103' },
      { id: 'ems_smp_fem', name: 'Женский костюм фельдшера СМП 103', top: '#1d4ed8', pants: '#1d4ed8', shirt: '#f8fafc', hat: 'none', reflective: true, medCross: true, backText: 'СМП 103', badge: 'ФЕЛЬДШЕР' },
      { id: 'ems_doc_steth', name: 'Халат дежурного врача со стетоскопом', top: '#f8fafc', pants: '#0f172a', shirt: '#bae6fd', hat: 'none', isCoat: true, stethoscope: true, medCross: true, badge: 'ВРАЧ СМП' },
      { id: 'ems_catastrophe', name: 'Костюм Медицины Катастроф (Бордо + СОП)', top: '#881337', pants: '#881337', shirt: '#f8fafc', hat: 'none', reflective: true, medCross: true, backText: 'РЕАНИМАЦИЯ', badge: 'МЧС / СМП' },
      { id: 'ems_surgeon', name: 'Хирургический костюм (Изумруд + шапочка)', top: '#0f766e', pants: '#0f766e', shirt: '#0f766e', hat: 'med_cap', medCross: true, badge: 'ХИРУРГ' },
      { id: 'ems_chief', name: 'Парадный халат Главного врача (Золотой бейдж)', top: '#f8fafc', pants: '#1e293b', shirt: '#e0f2fe', tie: '#dc2626', hat: 'none', isCoat: true, stethoscope: true, goldTrim: true, medCross: true, badge: 'ГЛАВВРАЧ' }
    ];

    VL.fractionUniformCatalog.fsin = [
      { id: 'fsin_camo', name: 'Полевой синий камуфляж ФСИН «Точка» (Кепи)', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#cbd5e1', hat: 'cap_fsin', camo: 'blue_digit', chevronRf: true, backText: 'ФСИН РОССИИ', badge: 'ФСИН' },
      { id: 'fsin_convoy', name: 'Конвойный камуфляж ФСИН + бронежилет', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#0f172a', hat: 'cap_fsin', vest: '#090d16', camo: 'blue_digit', chevronRf: true, backText: 'КОНВОЙ ФСИН', badge: 'ФСИН' },
      { id: 'fsin_osn', name: 'Штурмовой комплект ОСН «Лидер» ФСИН', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_visor', vest: '#18181b', camo: 'urban_dark', chevronRf: true, backText: 'ОСН ФСИН' },
      { id: 'fsin_office', name: 'Повседневный китель ФСИН (Краповый кант)', top: '#0f172a', pants: '#0f172a', shirt: '#38bdf8', tie: '#1e3a8a', hat: 'none', stripe: '#9f1239', chevronRf: true, badge: 'ФСИН' },
      { id: 'fsin_parade', name: 'Парадный мундир офицера ФСИН (Фуражка)', top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsin', goldTrim: true, stripe: '#9f1239', chevronRf: true }
    ];

    VL.fractionUniformCatalog.army = [
      { id: 'army_field', name: 'Полевая форма ВС РФ «Цифра ЕМР» (Кепи)', top: '#3f4d34', pants: '#3f4d34', shirt: '#283320', hat: 'cap_army', camo: 'army_emr', chevronRf: true, backText: 'АРМИЯ РФ', badge: 'ВС РФ' },
      { id: 'army_ratnik', name: 'Боевой комплект «Ратник» (Шлем + Броня 6Б45)', top: '#3f4d34', pants: '#3f4d34', shirt: '#283320', hat: 'helmet_army', vest: '#4b5a3e', camo: 'army_emr', chevronRf: true, backText: 'ВС РФ' },
      { id: 'army_vdv', name: 'Форма ВДВ (Голубой берет + тельняшка + разгрузка)', top: '#3f4d34', pants: '#3f4d34', shirt: '#38bdf8', hat: 'beret_vdv', vest: '#283320', camo: 'army_emr', chevronRf: true, backText: 'ВДВ' },
      { id: 'army_vp', name: 'Военная полиция / ВАИ (Красный берет + жилет)', top: '#3f4d34', pants: '#3f4d34', shirt: '#0f172a', hat: 'beret_vp', vest: '#dc2626', camo: 'army_emr', chevronRf: true, backText: 'ВОЕННАЯ ПОЛИЦИЯ' },
      { id: 'army_winter', name: 'Зимний бушлат ВС РФ «Цифра» + шапка-ушанка', top: '#36452b', pants: '#36452b', shirt: '#1e293b', hat: 'ushanka', camo: 'army_emr', chevronRf: true },
      { id: 'army_office', name: 'Офисная зелёная форма ВС РФ (Фуражка)', top: '#166534', pants: '#166534', shirt: '#166534', hat: 'peaked_army', chevronRf: true },
      { id: 'army_parade', name: 'Парадный китель с золотым аксельбантом', top: '#283320', pants: '#283320', shirt: '#e2e8f0', tie: '#0f172a', hat: 'peaked_army', goldTrim: true, stripe: '#dc2626', chevronRf: true }
    ];

    VL.fractionUniformCatalog.mvd = [
      { id: 'mvd_pps', name: 'Повседневная форма ППС (Кепи + шеврон РФ)', top: '#172554', pants: '#172554', shirt: '#38bdf8', tie: '#0f172a', hat: 'cap_police', stripe: '#dc2626', chevronRf: true, backText: 'МВД РОССИИ', badge: 'ППС' },
      { id: 'mvd_dps', name: 'Форма инспектора ДПС (Жилет СОП + Белая фуражка)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#0f172a', hat: 'peaked_white', vest: '#a3e635', stripe: '#dc2626', chevronRf: true, backText: 'ДПС • ГИБДД' },
      { id: 'mvd_rosg', name: 'Тактический синий камуфляж Росгвардии', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#0f172a', hat: 'cap_police', camo: 'blue_digit', chevronRf: true, backText: 'РОСГВАРДИЯ', badge: 'ВНГ РФ' },
      { id: 'mvd_omon_camo', name: 'Боевой городской камуфляж ОМОН (Шлем с забралом)', top: '#475569', pants: '#475569', shirt: '#090d16', hat: 'helmet_visor', vest: '#090d16', camo: 'urban_gray', chevronRf: true, backText: 'ОМОН' },
      { id: 'mvd_omon_black', name: 'Тяжёлый штурмовой комплект ОМОН (Чёрный)', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_visor', vest: '#18181b', chevronRf: true, backText: 'ОМОН' },
      { id: 'mvd_kitel', name: 'Офицерский китель полиции (Фуражка)', top: '#1e293b', pants: '#1e293b', shirt: '#60a5fa', tie: '#0f172a', hat: 'peaked_police', stripe: '#dc2626', chevronRf: true },
      { id: 'mvd_parade', name: 'Парадный двубортный мундир (Золотой шитьё)', top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_police', goldTrim: true, stripe: '#dc2626', chevronRf: true }
    ];
    VL.fractionUniformCatalog.fsb = [
      { id: 'fsb_office', name: 'Повседневная форма ФСБ (Иссиня-чёрная + шеврон РФ)', top: '#090d16', pants: '#090d16', shirt: '#38bdf8', tie: '#090d16', hat: 'peaked_fsb', stripe: '#2563eb', chevronRf: true, badge: 'ФСБ' },
      { id: 'fsb_alpha_multi', name: 'Боевой комплект ЦСН «Альфа» (Мультикам + Шлем)', top: '#6b6447', pants: '#6b6447', shirt: '#3f3d2c', hat: 'helmet_visor', vest: '#4d4834', camo: 'multicam', chevronRf: true, backText: 'ФСБ • АЛЬФА' },
      { id: 'fsb_vympel_black', name: 'Штурмовой комплект ЦСН «Вымпел» (Чёрный)', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_visor', vest: '#18181b', chevronRf: true, backText: 'ЦСН ФСБ' },
      { id: 'fsb_oper', name: 'Оперативная тактическая куртка ФСБ', top: '#0f172a', pants: '#1e293b', shirt: '#090d16', hat: 'none', vest: '#090d16', chevronRf: true, backText: 'ФСБ РОССИИ', badge: 'ФСБ' },
      { id: 'fsb_parade', name: 'Парадный мундир офицера ФСБ (Васильковый кант)', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsb', goldTrim: true, stripe: '#2563eb', chevronRf: true }
    ];

    VL.fractionUniformCatalog.gov = [
      { id: 'gov_suit_navy', name: 'Деловой костюм чиновника (Тёмно-синий + значок РФ)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#dc2626', hat: 'none', pinRf: true, badge: 'ПРАВИТЕЛЬСТВО' },
      { id: 'gov_suit_black', name: 'Строгий чёрный костюм Министра / Губернатора', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#1d4ed8', hat: 'none', pinRf: true, goldTrim: true, badge: 'АДМИНИСТРАЦИЯ' },
      { id: 'gov_fso', name: 'Форма сотрудника охраны ФСО (Наушник + Кобура)', top: '#090d16', pants: '#090d16', shirt: '#f8fafc', tie: '#090d16', hat: 'none', earpiece: true, holster: true, badge: 'ФСО РФ' },
      { id: 'gov_prosecutor', name: 'Форменный китель Прокуратуры РФ (Зелёный кант)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_proc', stripe: '#10b981', chevronRf: true, badge: 'ПРОКУРАТУРА' },
      { id: 'gov_woman', name: 'Деловой женский костюм Правительства', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#f8fafc', hat: 'none', pinRf: true }
    ];

    VL.fractionUniformCatalog.trk = [
      { id: 'trk_press', name: 'Жилет корреспондента «ПРЕССА • ТРК 25»', top: '#1e3a8a', pants: '#0f172a', shirt: '#f8fafc', hat: 'none', vest: '#2563eb', backText: 'ПРЕССА', badge: 'ТРК 25' },
      { id: 'trk_anchor', name: 'Студийный костюм ведущего новостей', top: '#0f172a', pants: '#0f172a', shirt: '#e0f2fe', tie: '#ef4444', hat: 'none', pinRf: true, badge: 'ЭФИР' },
      { id: 'trk_cam', name: 'Полевая куртка телеоператора', top: '#334155', pants: '#1e293b', shirt: '#94a3b8', hat: 'cap_trk', backText: 'ТРК ВЛАДИВОСТОК', badge: 'ОПЕРАТОР' }
    ];

    // 5. Отрисовка камуфляжа внутри области одежды
    function drawClothingCamo(c, camoType, x, y, w, h) {
      if (!camoType) return;
      c.save();
      c.beginPath();
      c.roundRect(x, y, w, h, 3);
      c.clip();

      let c1 = 'rgba(22, 30, 16, 0.58)', c2 = 'rgba(108, 100, 68, 0.48)';
      if (camoType === 'blue_digit') { c1 = 'rgba(15, 23, 42, 0.58)'; c2 = 'rgba(96, 165, 250, 0.36)'; }
      else if (camoType === 'urban_gray') { c1 = 'rgba(15, 23, 42, 0.55)'; c2 = 'rgba(203, 213, 225, 0.35)'; }
      else if (camoType === 'urban_dark') { c1 = 'rgba(39, 39, 42, 0.65)'; c2 = 'rgba(71, 85, 105, 0.35)'; }
      else if (camoType === 'multicam') { c1 = 'rgba(54, 62, 34, 0.55)'; c2 = 'rgba(194, 178, 128, 0.48)'; }

      c.fillStyle = c1;
      c.fillRect(x + 2, y + 3, 7, 5);
      c.fillRect(x + w - 9, y + 9, 7, 6);
      c.fillRect(x + 4, y + h - 8, 8, 5);

      c.fillStyle = c2;
      c.fillRect(x + w - 8, y + 2, 6, 5);
      c.fillRect(x + 3, y + 11, 7, 5);
      c.fillRect(x + w - 10, y + h - 7, 7, 4);
      c.restore();
    }

    // 6. Нарукавный шеврон с флагом РФ
    function drawSleeveChevronRf(c, sx, sy) {
      c.save();
      c.fillStyle = '#090d16';
      c.beginPath(); c.roundRect(sx - 2.6, sy, 5.2, 6.8, 1.5); c.fill();
      c.strokeStyle = '#facc15'; c.lineWidth = 0.55; c.stroke();
      // Триколор РФ внутри шеврона
      c.fillStyle = '#ffffff'; c.fillRect(sx - 1.8, sy + 1.1, 3.6, 1.3);
      c.fillStyle = '#2563eb'; c.fillRect(sx - 1.8, sy + 2.4, 3.6, 1.3);
      c.fillStyle = '#dc2626'; c.fillRect(sx - 1.8, sy + 3.7, 3.6, 1.3);
      c.restore();
    }

    // 7. Детализированный послойный рендер формы поверх персонажа и ботов (priority 51)
    function drawHighDetailUniformOverlay(c, ent) {
      if (!ent || ent.inVehicle || !ent.activeUniform) return;
      const u = ent.activeUniform;
      const scr = VL.worldToScreen(ent.x, ent.y, ent.z || 0);
      const s = scr.scale * 1.25;
      const facing = ent.facing || 'down';
      const bob = Math.abs(Math.sin(ent.walkCycle || 0)) * 2.2;
      const swing = Math.sin(ent.walkCycle || 0) * 5.2;

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);

      // Брюки с камуфляжем, лампасами и светоотражающими полосами
      const legY = -28 - bob * 0.4;
      c.fillStyle = u.pants || '#1e293b';
      c.beginPath();
      c.roundRect(-8.5, legY + swing * 0.25, 7.2, 23, 2.5);
      c.roundRect(1.3, legY - swing * 0.25, 7.2, 23, 2.5);
      c.fill();

      if (u.camo) {
        drawClothingCamo(c, u.camo, -8.5, legY + swing * 0.25, 7.2, 21);
        drawClothingCamo(c, u.camo, 1.3, legY - swing * 0.25, 7.2, 21);
      }
      if (u.stripe) {
        c.fillStyle = u.stripe;
        c.fillRect(-8.6, legY + 1, 1.3, 20);
        c.fillRect(7.3, legY + 1, 1.3, 20);
      }
      if (u.reflective) {
        c.fillStyle = '#e2e8f0';
        c.fillRect(-8.5, legY + 14, 7.2, 2.2);
        c.fillRect(1.3, legY + 14, 7.2, 2.2);
      }

      // Китель / Халат / Куртка
      const torsoY = -55 - bob;
      const torsoH = u.isCoat ? 33 : 28;
      c.fillStyle = u.top || '#1e293b';
      c.beginPath(); c.roundRect(-11.5, torsoY, 23, torsoH, 4.5); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 0.8; c.stroke();

      if (u.camo) drawClothingCamo(c, u.camo, -11.5, torsoY, 23, torsoH);

      // Светоотражающие полосы СОП на костюме бригады СМП 103
      if (u.reflective) {
        c.fillStyle = '#f8fafc';
        c.fillRect(-11.3, torsoY + 18, 22.6, 2.4);
        c.fillRect(-11.3, torsoY + 23, 22.6, 2.4);
        c.fillStyle = '#38bdf8';
        c.fillRect(-11.3, torsoY + 20.4, 22.6, 0.8);
      }

      // Вид спереди: рубашка, галстук, лацканы халата, стетоскоп, жетон, золотые пуговицы, разгрузка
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
          // Линия застёжки медицинского халата + карманы
          c.strokeStyle = '#cbd5e1'; c.lineWidth = 0.9;
          c.beginPath(); c.moveTo(0, torsoY + 9); c.lineTo(0, torsoY + torsoH); c.stroke();
          c.strokeRect(-9.5, torsoY + 18, 6.5, 7);
          c.strokeRect(3, torsoY + 18, 6.5, 7);
        }
        if (u.stethoscope) {
          c.strokeStyle = '#0f172a'; c.lineWidth = 1.4;
          c.beginPath(); c.arc(0, torsoY + 4, 5.2, 0.15, Math.PI - 0.15); c.stroke();
          c.fillStyle = '#cbd5e1'; c.beginPath(); c.arc(4.2, torsoY + 9.5, 1.8, 0, Math.PI * 2); c.fill();
        }
        if (u.goldTrim) {
          // Золотые пуговицы и парадный аксельбант
          c.fillStyle = '#facc15';
          for (let py = torsoY + 11; py <= torsoY + 23; py += 4) {
            c.beginPath(); c.arc(-2.2, py, 1.1, 0, Math.PI * 2); c.arc(2.2, py, 1.1, 0, Math.PI * 2); c.fill();
          }
          c.strokeStyle = '#facc15'; c.lineWidth = 1.1;
          c.beginPath(); c.moveTo(10, torsoY + 2); c.quadraticCurveTo(6, torsoY + 12, 2, torsoY + 10); c.stroke();
        }
        if (u.pinRf) {
          c.fillStyle = '#ffffff'; c.fillRect(5.2, torsoY + 5.5, 3.4, 0.8);
          c.fillStyle = '#2563eb'; c.fillRect(5.2, torsoY + 6.3, 3.4, 0.8);
          c.fillStyle = '#dc2626'; c.fillRect(5.2, torsoY + 7.1, 3.4, 0.8);
        }
        if (u.badge) {
          c.fillStyle = u.medCross ? '#dc2626' : '#facc15';
          c.beginPath(); c.roundRect(4.5, torsoY + 8.5, 4.8, 3.4, 1); c.fill();
        }
        if (u.vest) {
          // Тактический бронежилет / разгрузка с подсумками
          c.fillStyle = u.vest;
          c.beginPath(); c.roundRect(-10.5, torsoY + 3, 21, 21, 3); c.fill();
          c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 0.8; c.stroke();
          c.fillStyle = 'rgba(0,0,0,0.45)';
          c.fillRect(-8.5, torsoY + 13, 4.5, 8);
          c.fillRect(-2.2, torsoY + 13, 4.5, 8);
          c.fillRect(4, torsoY + 13, 4.5, 8);
        }
      } else if (u.backText) {
        // Крупная светоотражающая надпись на спине (СМП 103, ДПС, ОМОН, ФСИН РОССИИ, ФСБ, ПРЕССА)
        c.fillStyle = u.reflective || u.medCross ? '#ffffff' : '#facc15';
        c.font = '900 4.3px sans-serif';
        c.textAlign = 'center';
        c.fillText(u.backText, 0, torsoY + 11);
      }

      // Тактический ремень, бляха и кобура
      c.fillStyle = '#090d16'; c.fillRect(-11.5, torsoY + 24, 23, 3.4);
      c.fillStyle = '#facc15'; c.fillRect(-2.4, torsoY + 23.8, 4.8, 3.8);
      if (u.holster || u.vest) {
        c.fillStyle = '#0f172a'; c.beginPath(); c.roundRect(8.5, torsoY + 25, 4.2, 7.5, 1.5); c.fill();
      }

      // Рукава с камуфляжем, нарукавным шевроном РФ и медицинским крестом
      const armTopY = torsoY + 2;
      c.fillStyle = u.top || '#1e293b';
      c.beginPath();
      c.roundRect(-15.5, armTopY - swing * 0.25, 4.5, 18, 2);
      c.roundRect(11, armTopY + swing * 0.25, 4.5, 18, 2);
      c.fill();
      if (u.camo) {
        drawClothingCamo(c, u.camo, -15.5, armTopY - swing * 0.25, 4.5, 18);
        drawClothingCamo(c, u.camo, 11, armTopY + swing * 0.25, 4.5, 18);
      }
      if (u.chevronRf) {
        drawSleeveChevronRf(c, -13.2, armTopY + 3.5 - swing * 0.25);
        drawSleeveChevronRf(c, 13.2, armTopY + 3.5 + swing * 0.25);
      }
      if (u.medCross) {
        c.fillStyle = '#dc2626';
        c.fillRect(-14.7, armTopY + 6 - swing * 0.25, 3, 1.1);
        c.fillRect(-13.8, armTopY + 5.1 - swing * 0.25, 1.1, 3);
        c.fillRect(11.8, armTopY + 6 + swing * 0.25, 3, 1.1);
        c.fillRect(12.7, armTopY + 5.1 + swing * 0.25, 1.1, 3);
      }

      // Спиральный наушник ФСО
      const headY = -67 - bob;
      if (u.earpiece) {
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(8, headY + 2); c.quadraticCurveTo(10, headY + 8, 7, headY + 13); c.stroke();
      }

      // Детализированные головные уборы
      if (u.hat && u.hat !== 'none') {
        if (u.hat.startsWith('peaked_')) {
          const crownCol = u.hat === 'peaked_white' ? '#ffffff' : (u.hat === 'peaked_army' ? '#3f4d34' : (u.hat === 'peaked_fsb' ? '#090d16' : '#172554'));
          const bandCol = u.hat === 'peaked_proc' ? '#10b981' : (u.hat === 'peaked_fsin' ? '#9f1239' : (u.hat === 'peaked_fsb' ? '#2563eb' : '#dc2626'));
          c.fillStyle = crownCol; c.beginPath(); c.ellipse(0, headY - 9.8, 12.8, 4.2, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = bandCol; c.fillRect(-8.8, headY - 8.2, 17.6, 3.2);
          c.fillStyle = '#05070c'; c.beginPath(); c.ellipse(0, headY - 5.2, 9.6, 2.2, 0, 0, Math.PI); c.fill();
          c.strokeStyle = '#facc15'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-8.2, headY - 5.6); c.lineTo(8.2, headY - 5.6); c.stroke();
          c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(0, headY - 8.5, 1.8, 2.3, 0, 0, Math.PI * 2); c.fill();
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

    // Регистрируем слой детализированной формы поверх базового рендера персонажей и ботов
    VL.registerLayer('entities', (c) => {
      const list = [];
      if (VL.player && !VL.player.inVehicle) list.push(VL.player);
      const npcs = VL.npcs || [];
      for (let i = 0; i < npcs.length; i++) {
        if (npcs[i] && !npcs[i].inVehicle) list.push(npcs[i]);
      }
      list.sort((a, b) => a.y - b.y);
      for (let i = 0; i < list.length; i++) {
        drawHighDetailUniformOverlay(c, list[i]);
      }
    }, 51);
  });
})();
