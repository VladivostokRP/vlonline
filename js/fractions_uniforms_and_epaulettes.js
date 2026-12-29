(function () {
  'use strict';

  VL.registerModule('fractions_uniforms_and_epaulettes', function (VL) {
    // 1. РЕЕСТР ВСЕХ 7 ФРАКЦИЙ СЕРВЕРА (Правительство, Полиция, ФСБ, ФСИН, МЗ, ТРК, Армия)
    VL.fractions = VL.fractions || {};

    const FULL_7_FRACTIONS = {
      gov: {
        id: 'gov',
        name: 'Правительство Приморского края',
        shortName: 'Правительство',
        color: '#38bdf8',
        hasEpaulettes: true,
        ranks: [
          'Водитель', 'Охранник', 'Начальник охраны', 'Секретарь', 'Советник',
          'Лицензёр', 'Адвокат', 'Депутат', 'Вице-губернатор', 'Губернатор Приморского края'
        ]
      },
      mvd: {
        id: 'mvd',
        name: 'У-МВД России по г. Владивосток',
        shortName: 'Полиция',
        color: '#2563eb',
        hasEpaulettes: true,
        hasParadeStyle: true,
        ranks: [
          'Рядовой полиции', 'Младший сержант полиции', 'Сержант полиции', 'Прапорщик полиции',
          'Младший лейтенант полиции', 'Лейтенант полиции', 'Капитан полиции',
          'Майор полиции', 'Полковник полиции', 'Генерал-майор полиции'
        ]
      },
      fsb: {
        id: 'fsb',
        name: 'У-ФСБ России по Приморскому краю',
        shortName: 'ФСБ',
        color: '#6366f1',
        hasEpaulettes: true,
        hasParadeStyle: true,
        ranks: [
          'Сотрудник ФСКН', 'Сотрудник УБОП', 'Зам. начальника ФСКН', 'Начальник ФСКН',
          'Оперуполномоченный ЦСН', 'Зам. начальника ЦСН', 'Начальник ЦСН «Альфа»',
          'Инспектор ФСБ', 'Зам. начальника У-ФСБ', 'Начальник У-ФСБ (Генерал-майор)'
        ]
      },
      fsin: {
        id: 'fsin',
        name: 'ГУФСИН России по Приморскому краю',
        shortName: 'ФСИН',
        color: '#10b981',
        hasEpaulettes: true,
        ranks: [
          'Рядовой внутренней службы', 'Сержант внутренней службы', 'Старшина внутренней службы',
          'Прапорщик внутренней службы', 'Лейтенант внутренней службы', 'Капитан внутренней службы',
          'Майор внутренней службы', 'Подполковник внутренней службы', 'Полковник внутренней службы',
          'Генерал-лейтенант внутренней службы'
        ]
      },
      ems: {
        id: 'ems',
        name: 'Министерство Здравоохранения ВЛ',
        shortName: 'МЗ',
        color: '#ef4444',
        hasEpaulettes: false, // МЗ без погон
        ranks: [
          'Интерн', 'Парамедик', 'Фельдшер', 'Нарколог', 'Педиатр',
          'Терапевт', 'Травматолог', 'Хирург', 'Заведующий отделением', 'Главный врач'
        ]
      },
      trk: {
        id: 'trk',
        name: 'ТРК «Новостная сеть Приморья»',
        shortName: 'ТРК',
        color: '#f59e0b',
        hasEpaulettes: false, // ТРК без погон
        ranks: [
          'Стажёр', 'Светотехник', 'Монтажёр', 'Оператор', 'Дизайнер',
          'Репортёр', 'Ведущий эфира', 'Режиссёр', 'Редактор', 'Главный редактор'
        ]
      },
      army: {
        id: 'army',
        name: 'Вооружённые Силы РФ (ВВО)',
        shortName: 'Армия',
        color: '#65a30d',
        hasEpaulettes: true,
        ranks: [
          'Рядовой', 'Ефрейтор', 'Сержант', 'Старшина', 'Прапорщик',
          'Лейтенант', 'Капитан', 'Майор', 'Полковник', 'Генерал-майор'
        ]
      }
    };

    Object.keys(FULL_7_FRACTIONS).forEach(fid => {
      VL.fractions[fid] = Object.assign(VL.fractions[fid] || {}, FULL_7_FRACTIONS[fid]);
    });

    // 2. ИЗОЛИРОВАННЫЕ ГАРДЕРОБЫ ФОРМЫ И ГОЛОВНЫХ УБОРОВ ПО КАЖДОЙ ОРГАНИЗАЦИИ (строго по фото-референсам)
    VL.fractionUniformCatalog = {
      gov: [
        { id: 'gov_intern', name: 'Деловой костюм стажёра', top: '#475569', pants: '#1e293b', shirt: '#f8fafc', tie: '#334155', hat: 'none', badge: 'ПРАВ-ВО' },
        { id: 'gov_staff', name: 'Костюм сотрудника аппарата', top: '#1e3a8a', pants: '#0f172a', shirt: '#e0f2fe', tie: '#1d4ed8', hat: 'none', badge: 'СОВЕТНИК' },
        { id: 'gov_gold', name: 'Парадный китель Правительства', top: '#090d16', pants: '#090d16', shirt: '#ffffff', tie: '#ca8a04', hat: 'none', goldTrim: true, badge: 'ГЕРБ ПК' },
        { id: 'gov_female', name: 'Женский деловой костюм ПК', top: '#1e293b', pants: '#1e293b', shirt: '#f8fafc', tie: '#dc2626', hat: 'none', isSkirt: true, badge: 'ПРАВ-ВО' }
      ],
      mvd: [
        { id: 'mvd_pps', name: 'Повседневная форма ППС (Кепи)', top: '#172554', pants: '#172554', shirt: '#38bdf8', tie: '#0f172a', hat: 'cap_police', stripe: '#dc2626', backText: 'МВД РОССИИ', chevron: 'ППС' },
        { id: 'mvd_dps', name: 'Форма инспектора ДПС (Жилет + Белая фуражка)', top: '#172554', pants: '#172554', shirt: '#ffffff', tie: '#0f172a', hat: 'peaked_white', vest: '#a3e635', stripe: '#e2e8f0', backText: 'ДПС • МВД', chevron: 'ДПС' },
        { id: 'mvd_shirt', name: 'Парадная белая рубашка с фуражкой', top: '#f8fafc', pants: '#0f172a', shirt: '#f8fafc', tie: '#1e293b', hat: 'peaked_police', stripe: '#dc2626', backText: 'ПОЛИЦИЯ', chevron: 'МВД' },
        { id: 'mvd_kitel', name: 'Повседневный китель с фуражкой', top: '#1e293b', pants: '#1e293b', shirt: '#60a5fa', tie: '#0f172a', hat: 'peaked_police', stripe: '#dc2626', backText: 'МВД РОССИИ', chevron: 'МВД' },
        { id: 'mvd_parade', name: 'Парадный двубортный мундир офицера', top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_police', goldTrim: true, stripe: '#dc2626', backText: 'МВД РОССИИ' },
        { id: 'mvd_omon_camo', name: 'Боевой комплект ОМОН (Городской камуфляж)', top: '#475569', pants: '#475569', shirt: '#090d16', hat: 'helmet_visor', vest: '#090d16', camo: 'urban', backText: 'ОМОН', chevron: 'ОМОН' },
        { id: 'mvd_omon_black', name: 'Тяжёлый штурмовой комплект ОМОН (Чёрный)', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_visor', vest: '#18181b', backText: 'ОМОН', chevron: 'ОМОН' },
        { id: 'mvd_rosg', name: 'Тактический комплект Росгвардия', top: '#1d4ed8', pants: '#1d4ed8', shirt: '#0f172a', hat: 'cap_police', camo: 'blue', backText: 'РОСГВАРДИЯ', chevron: 'ВНГ' },
        { id: 'mvd_fem_dress', name: 'Женская повседневная форма с пилоткой', top: '#172554', pants: '#172554', shirt: '#dc2626', hat: 'pilotka_police', isSkirt: true, chevron: 'МВД' },
        { id: 'mvd_fem_tac', name: 'Женский штурмовой комплект МВД', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_tactical', vest: '#1e293b', chevron: 'МВД' }
      ],
      fsb: [
        { id: 'fsb_parade', name: 'Парадный китель ФСБ (Васильковая фуражка)', top: '#090d16', pants: '#090d16', shirt: '#f8fafc', tie: '#090d16', hat: 'peaked_fsb', goldTrim: true, stripe: '#2563eb', backText: 'ФСБ РОССИИ' },
        { id: 'fsb_multi_blk', name: 'Оперативник ФСБ (Мультикам / Чёрный верх)', top: '#090d16', pants: '#6b7280', shirt: '#090d16', hat: 'cap_fsb', vest: '#78716c', camo: 'multicam', mask: true, backText: 'ФСБ' },
        { id: 'fsb_multi_olive', name: 'Полевая форма ФСБ (Мультикам / Олива)', top: '#57534e', pants: '#6b7280', shirt: '#57534e', hat: 'none', camo: 'multicam', mask: true, backText: 'ФСБ' },
        { id: 'fsb_windbreaker', name: 'Оперативная синяя куртка ФСБ', top: '#1d4ed8', pants: '#6b7280', shirt: '#090d16', hat: 'cap_black', camo: 'multicam', mask: true, badge: 'ФСБ', backText: 'ФСБ' },
        { id: 'fsb_alpha', name: 'Штурмовой комплект ЦСН «ФСБ АЛЬФА»', top: '#52525b', pants: '#52525b', shirt: '#3f3f46', hat: 'helmet_tactical', vest: '#44403c', camo: 'moss', mask: true, backText: 'ФСБ АЛЬФА' },
        { id: 'fsb_black_op', name: 'Чёрный оперативный костюм ФСБ', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'cap_black', mask: true, backText: 'ФСБ' },
        { id: 'fsb_fem_tac', name: 'Женский штурмовой комплект ФСБ', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_tactical', vest: '#18181b', backText: 'ФСБ' },
        { id: 'fsb_fem_suit', name: 'Женский офицерский китель ФСБ', top: '#0f172a', pants: '#0f172a', shirt: '#e0f2fe', tie: '#1e3a8a', hat: 'none', isSkirt: true, goldTrim: true }
      ],
      fsin: [
        { id: 'fsin_camo', name: 'Повседневный камуфляж ФСИН (Кепи)', top: '#1e40af', pants: '#1e40af', shirt: '#cbd5e1', hat: 'cap_fsin', camo: 'blue', badge: 'ФСИН РОССИИ', backText: 'ФСИН' },
        { id: 'fsin_convoy', name: 'Конвойный камуфляж с бронежилетом', top: '#1e3a8a', pants: '#1e3a8a', shirt: '#0f172a', hat: 'cap_black', vest: '#090d16', camo: 'blue', backText: 'ФСИН' },
        { id: 'fsin_office', name: 'Офисный китель ФСИН (Голубая рубашка)', top: '#0f172a', pants: '#0f172a', shirt: '#38bdf8', tie: '#1e3a8a', hat: 'none', stripe: '#9f1239' },
        { id: 'fsin_parade', name: 'Парадный мундир старшего состава ФСИН', top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#090d16', hat: 'peaked_fsin', goldTrim: true, stripe: '#9f1239' },
        { id: 'fsin_osn', name: 'Боевой комплект ОСН «Лидер» ФСИН', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'helmet_visor', vest: '#18181b', backText: 'ОСН ФСИН' },
        { id: 'fsin_fem', name: 'Женский конвойный комплект ФСИН', top: '#334155', pants: '#334155', shirt: '#1e293b', hat: 'none', vest: '#090d16', camo: 'urban', backText: 'ФСИН' }
      ],
      ems: [
        { id: 'ems_intern', name: 'Белый халат интерна поверх одежды', top: '#f8fafc', pants: '#2563eb', shirt: '#090d16', hat: 'none', isCoat: true, badge: 'ИНТЕРН' },
        { id: 'ems_smp_male', name: 'Костюм бригады СМП (Синий + полосы)', top: '#2563eb', pants: '#2563eb', shirt: '#f8fafc', hat: 'none', stripe: '#e2e8f0', backText: 'СМП 03' },
        { id: 'ems_smp_fem', name: 'Женский летний костюм СМП', top: '#2563eb', pants: '#2563eb', shirt: '#2563eb', hat: 'none', stripe: '#e2e8f0', backText: 'СМП 03' },
        { id: 'ems_doc_steth', name: 'Белый халат врача со стетоскопом', top: '#f8fafc', pants: '#1d4ed8', shirt: '#e2e8f0', hat: 'none', isCoat: true, stethoscope: true },
        { id: 'ems_cardio', name: 'Халат терапевта (Мятная рубашка)', top: '#f8fafc', pants: '#1e293b', shirt: '#6ee7b7', tie: '#090d16', hat: 'none', isCoat: true, stethoscope: true },
        { id: 'ems_catastrophe', name: 'Бордовый костюм медицины катастроф', top: '#7f1d1d', pants: '#7f1d1d', shirt: '#f8fafc', hat: 'none', stripe: '#e2e8f0', backText: 'РЕАНИМАЦИЯ' },
        { id: 'ems_surgeon', name: 'Бирюзовый хирургический костюм', top: '#0d9488', pants: '#0d9488', shirt: '#0d9488', hat: 'none', badge: 'ХИРУРГ' },
        { id: 'ems_chief', name: 'Застёгнутый халат Главного врача', top: '#f8fafc', pants: '#334155', shirt: '#cbd5e1', tie: '#090d16', hat: 'none', isCoat: true, badge: 'ГЛАВВРАЧ' },
        { id: 'ems_fem_mint', name: 'Женский халат с мятной отделкой', top: '#f8fafc', pants: '#34d399', shirt: '#a7f3d0', hat: 'none', isCoat: true, stethoscope: true }
      ],
      trk: [
        { id: 'trk_intern', name: 'Стажёр ТРК (Белая футболка + шарф)', top: '#f8fafc', pants: '#3b82f6', shirt: '#1e3a8a', hat: 'none', bag: true, badge: 'PRESS' },
        { id: 'trk_light', name: 'Светотехник ТРК (Белая куртка)', top: '#e2e8f0', pants: '#2563eb', shirt: '#94a3b8', hat: 'none', bag: true },
        { id: 'trk_editor', name: 'Монтажёр ТРК (Синий свитер + очки)', top: '#1e3a8a', pants: '#1e293b', shirt: '#1e3a8a', hat: 'none', bag: true },
        { id: 'trk_operator', name: 'Оператор ТРК (Чёрная рубашка + гарнитура)', top: '#18181b', pants: '#334155', shirt: '#18181b', hat: 'none', bag: true, badge: 'CAM' },
        { id: 'trk_designer', name: 'Дизайнер ТРК (Бордовая футболка)', top: '#991b1b', pants: '#1e293b', shirt: '#27272a', hat: 'none', bag: true },
        { id: 'trk_reporter', name: 'Репортёр ТРК (Жилет + бабочка)', top: '#18181b', pants: '#090d16', shirt: '#ffffff', tie: '#090d16', hat: 'none', bag: true },
        { id: 'trk_host', name: 'Ведущий ТРК (Джинсовка + бини)', top: '#3b82f6', pants: '#2563eb', shirt: '#ffffff', hat: 'beanie_dark', bag: true },
        { id: 'trk_director', name: 'Режиссёр ТРК (Бордовый клетчатый пиджак)', top: '#7f1d1d', pants: '#090d16', shirt: '#090d16', hat: 'none', bag: true, badge: 'РЕЖИССЁР' },
        { id: 'trk_redactor', name: 'Редактор ТРК (Серо-синее пальто)', top: '#475569', pants: '#090d16', shirt: '#60a5fa', tie: '#0f172a', hat: 'none', isCoat: true },
        { id: 'trk_chief', name: 'Главный редактор ТРК (Костюм + красный галстук)', top: '#0f172a', pants: '#0f172a', shirt: '#ffffff', tie: '#dc2626', hat: 'none', badge: 'ГЛ. РЕДАКТОР' },
        { id: 'trk_fem_casual', name: 'Женский комплект ТРК (Голубой свитер)', top: '#60a5fa', pants: '#334155', shirt: '#60a5fa', hat: 'beanie_dark' },
        { id: 'trk_fem_dress', name: 'Женское строгое чёрное платье ТРК', top: '#090d16', pants: '#090d16', shirt: '#090d16', hat: 'none', isSkirt: true },
        { id: 'trk_fem_office', name: 'Женский офисный комплект (Розовый кардиган)', top: '#f9a8d4', pants: '#090d16', shirt: '#090d16', hat: 'none' }
      ],
      army: [
        { id: 'army_ratnik', name: 'Боевая экипировка «Ратник» (Шлем + Броня)', top: '#3f4d34', pants: '#3f4d34', shirt: '#283320', hat: 'helmet_army', vest: '#4b5a3e', camo: 'digit', backText: 'АРМИЯ РФ' },
        { id: 'army_field', name: 'Полевая форма «Цифра» (Кепи)', top: '#3f4d34', pants: '#3f4d34', shirt: '#3f4d34', hat: 'cap_army', camo: 'digit', badge: 'ВС РФ' },
        { id: 'army_winter', name: 'Зимний бушлат с шапкой-ушанкой', top: '#36452b', pants: '#36452b', shirt: '#1e293b', hat: 'ushanka', camo: 'digit' },
        { id: 'army_vdv', name: 'Десантник ВДВ (Голубой берет + разгрузка)', top: '#3f4d34', pants: '#3f4d34', shirt: '#38bdf8', hat: 'beret_vdv', vest: '#283320', camo: 'digit', backText: 'ВДВ' },
        { id: 'army_office', name: 'Офисная зелёная форма с фуражкой', top: '#166534', pants: '#166534', shirt: '#166534', hat: 'peaked_army' },
        { id: 'army_parade', name: 'Парадный китель офицера с аксельбантом', top: '#36452b', pants: '#36452b', shirt: '#94a3b8', tie: '#0f172a', hat: 'peaked_army', goldTrim: true, stripe: '#dc2626' },
        { id: 'army_general', name: 'Генеральский мундир с красными лампасами', top: '#283320', pants: '#283320', shirt: '#cbd5e1', tie: '#0f172a', hat: 'peaked_army', goldTrim: true, stripe: '#dc2626' },
        { id: 'army_fem_digit', name: 'Женская полевая форма «Цифра»', top: '#3f4d34', pants: '#3f4d34', shirt: '#3f4d34', hat: 'cap_army', camo: 'digit' },
        { id: 'army_fem_office', name: 'Женская офисная форма ВС РФ (Юбка)', top: '#166534', pants: '#166534', shirt: '#166534', hat: 'peaked_army', isSkirt: true }
      ]
    };
    // 3. БАЗА ПОГОН ПО ВЕДОМСТВАМ (Полиция, ФСБ, ФСИН, Армия, Правительство; МЗ и ТРК — без погон)
    const BASE_RANKS_18 = [
      { id: 'r1', title: 'Рядовой', type: 'empty' },
      { id: 'r2', title: 'Младший сержант', type: 'stripes', count: 2 },
      { id: 'r3', title: 'Сержант', type: 'stripes', count: 3 },
      { id: 'r4', title: 'Старший сержант', type: 'stripe_wide', count: 1 },
      { id: 'r5', title: 'Старшина', type: 'stripe_t', count: 1 },
      { id: 'r6', title: 'Прапорщик', type: 'small_stars', count: 2 },
      { id: 'r7', title: 'Старший прапорщик', type: 'small_stars', count: 3 },
      { id: 'r8', title: 'Младший лейтенант', type: 'lt_stars', count: 1 },
      { id: 'r9', title: 'Лейтенант', type: 'lt_stars', count: 2 },
      { id: 'r10', title: 'Старший лейтенант', type: 'lt_stars', count: 3 },
      { id: 'r11', title: 'Капитан', type: 'lt_stars', count: 4 },
      { id: 'r12', title: 'Майор', type: 'maj_stars', count: 1 },
      { id: 'r13', title: 'Подполковник', type: 'maj_stars', count: 2 },
      { id: 'r14', title: 'Полковник', type: 'maj_stars', count: 3 },
      { id: 'r15', title: 'Генерал-майор', type: 'gen_stars', count: 1 },
      { id: 'r16', title: 'Генерал-лейтенант', type: 'gen_stars', count: 2 },
      { id: 'r17', title: 'Генерал-полковник', type: 'gen_stars', count: 3 },
      { id: 'r18', title: 'Генерал службы / РФ', type: 'gen_stars', count: 4 }
    ];

    VL.getFractionEpaulettesList = function (fracId) {
      if (!fracId || fracId === 'ems' || fracId === 'trk') return []; // МЗ и ТРК без погон
      if (fracId === 'gov') {
        return [
          { id: 'gov_1', title: 'Секретарь гос. службы 3 класса', type: 'small_stars', count: 1 },
          { id: 'gov_2', title: 'Советник гос. службы 1 класса', type: 'lt_stars', count: 3 },
          { id: 'gov_3', title: 'Государственный советник РФ', type: 'maj_stars', count: 2 },
          { id: 'gov_4', title: 'Действительный гос. советник (Вице-губернатор)', type: 'gen_stars', count: 2 },
          { id: 'gov_5', title: 'Губернатор Приморского края', type: 'gen_stars', count: 3 }
        ];
      }
      const suffixMap = {
        mvd: ' полиции',
        fsb: ' ФСБ РФ',
        fsin: ' внутренней службы РФ',
        army: ' ВС РФ'
      };
      const suffix = suffixMap[fracId] || '';
      const list = BASE_RANKS_18.map(item => ({
        id: `${fracId}_${item.id}`,
        title: `${item.title}${suffix}`,
        type: item.type,
        count: item.count || 0
      }));
      if (fracId === 'army') {
        list.splice(1, 0, { id: 'army_efr', title: 'Ефрейтор ВС РФ', type: 'stripes', count: 1 });
      }
      return list;
    };

    // Отрисовка миниатюры погона в SVG (с учётом ведомства и парадного/повседневного стиля)
    VL.renderEpauletteSvg = function (fracId, epObj, isParade = false) {
      if (!epObj) {
        return `<svg width="26" height="54" viewBox="0 0 26 54"><rect x="2" y="2" width="22" height="50" rx="4" fill="#1e293b" stroke="#475569" stroke-dasharray="3 2"/><text x="13" y="30" fill="#64748b" font-size="8" text-anchor="middle">НЕТ</text></svg>`;
      }
      let bg = '#2c4c6e'; // Полиция повседневные (иссиня-голубой)
      let piping = '#dc2626';
      if (fracId === 'fsb') { bg = '#181c24'; piping = '#2563eb'; } // ФСБ тёмные с васильковым кантом
      else if (fracId === 'fsin') { bg = '#1e293b'; piping = '#9f1239'; }
      else if (fracId === 'army') { bg = '#4b5a3e'; piping = '#dc2626'; }
      else if (fracId === 'gov') { bg = '#0f172a'; piping = '#facc15'; }

      if (isParade && (fracId === 'mvd' || fracId === 'fsb')) {
        bg = '#f8fafc'; // Белые парадные погоны (Фото 4)
        piping = '#2563eb';
      }

      let marks = '';
      if (epObj.type === 'stripes') {
        for (let i = 0; i < epObj.count; i++) {
          marks += `<rect x="4" y="${36 - i * 6}" width="18" height="3" fill="#facc15"/>`;
        }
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

      return `
        <svg width="26" height="54" viewBox="0 0 26 54">
          <polygon points="4,4 22,4 24,51 2,51" fill="${bg}" stroke="${piping}" stroke-width="1.8"/>
          <circle cx="13" cy="8.5" r="2.2" fill="#facc15"/>
          ${marks}
        </svg>
      `;
    };
    // 4. ВЫСОКОДЕТАЛИЗИРОВАННЫЙ 2.5D-РЕНДЕР ФОРМЫ, ФУРАЖЕК, ШЛЕМОВ, ПОГОН И НАДПИСЕЙ НА ПЕРСОНАЖЕ
    VL.registerLayer('entities', (c) => {
      const p = VL.player;
      if (!p || p.inVehicle || !p.fraction || !p.activeUniform) return;
      const u = p.activeUniform;
      const scr = VL.worldToScreen(p.x, p.y, p.z || 0);
      const s = scr.scale * (p.modelScale || 1);
      const facing = p.facing || 'down';

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);

      // 1. Брюки / Юбка с лампасами (если заданы)
      c.fillStyle = u.pants || '#1e293b';
      if (u.isSkirt) {
        c.beginPath(); c.moveTo(-10, -34); c.lineTo(10, -34); c.lineTo(12, -16); c.lineTo(-12, -16); c.closePath(); c.fill();
      } else {
        c.fillRect(-10, -34, 8, 30);
        c.fillRect(2, -34, 8, 30);
        if (u.stripe) {
          c.fillStyle = u.stripe;
          c.fillRect(-10.5, -34, 1.8, 29);
          c.fillRect(8.7, -34, 1.8, 29);
        }
      }

      // 2. Китель / Халат / Куртка
      c.fillStyle = u.top || '#1e293b';
      c.beginPath();
      c.roundRect(-13, -64, 26, u.isCoat ? 44 : 31, 4);
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.45)';
      c.lineWidth = 1;
      c.stroke();

      // Камуфляжные пятна (Мультикам / Цифра / Город)
      if (u.camo) {
        c.fillStyle = u.camo === 'multicam' ? 'rgba(163, 163, 128, 0.45)' : (u.camo === 'digit' ? 'rgba(20, 40, 15, 0.45)' : 'rgba(148, 163, 184, 0.35)');
        c.fillRect(-10, -60, 7, 6); c.fillRect(3, -52, 8, 7); c.fillRect(-8, -42, 6, 6);
        c.fillRect(-9, -28, 6, 8); c.fillRect(3, -22, 6, 8);
      }

      // 3. Детали спереди (рубашка, галстук, золотые пуговицы, бронежилет, жилет ДПС, стетоскоп)
      if (facing !== 'up') {
        if (u.shirt && u.shirt !== u.top) {
          c.fillStyle = u.shirt;
          c.beginPath(); c.moveTo(-4, -64); c.lineTo(4, -64); c.lineTo(0, -52); c.closePath(); c.fill();
        }
        if (u.tie) {
          c.fillStyle = u.tie;
          c.fillRect(-1.3, -60, 2.6, 13);
        }
        if (u.goldTrim) {
          c.fillStyle = '#facc15';
          [-48, -41].forEach(by => {
            c.beginPath(); c.arc(-4, by, 1.4, 0, Math.PI * 2); c.fill();
            c.beginPath(); c.arc(4, by, 1.4, 0, Math.PI * 2); c.fill();
          });
        }
        if (u.vest) {
          c.fillStyle = u.vest;
          c.beginPath(); c.roundRect(-12, -62, 24, 24, 3); c.fill();
          if (u.id === 'mvd_dps') {
            c.fillStyle = '#f8fafc';
            c.fillRect(-12, -47, 24, 2.5);
            c.fillRect(-12, -42, 24, 2.5);
          }
        }
        if (u.stethoscope) {
          c.strokeStyle = '#090d16';
          c.lineWidth = 1.6;
          c.beginPath(); c.arc(0, -57, 6.5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
          c.fillStyle = '#cbd5e1';
          c.beginPath(); c.arc(5, -49, 2.2, 0, Math.PI * 2); c.fill();
        }
        if (u.bag) {
          c.strokeStyle = '#090d16';
          c.lineWidth = 2.2;
          c.beginPath(); c.moveTo(-11, -63); c.lineTo(11, -35); c.stroke();
        }
      }

      // 4. Чёткая надпись на спине (МВД РОССИИ, ФСБ АЛЬФА, ОМОН, РОСГВАРДИЯ, СМП 03, ВДВ)
      if (facing === 'up' && u.backText) {
        c.fillStyle = u.id && u.id.startsWith('fsb') ? '#facc15' : '#ffffff';
        c.font = '900 5.5px sans-serif';
        c.textAlign = 'center';
        c.fillText(u.backText, 0, -50);
      }

      // 5. Погоны на плечах (если надеты и фракция силовая/гос.)
      if (p.wornEpaulette && p.fraction.hasEpaulettes) {
        let epBg = p.paradeEpaulettes ? '#f8fafc' : (p.fraction.id === 'fsb' ? '#181c24' : (p.fraction.id === 'army' ? '#4b5a3e' : '#2563eb'));
        c.fillStyle = epBg;
        c.strokeStyle = '#facc15';
        c.lineWidth = 0.8;
        c.fillRect(-14, -65, 6, 3.5); c.strokeRect(-14, -65, 6, 3.5);
        c.fillRect(8, -65, 6, 3.5); c.strokeRect(8, -65, 6, 3.5);
      }

      // 6. Головные уборы (Фуражки МВД/ФСБ/Армии, Белая фуражка ДПС, Шлемы, Береты, Ушанка)
      const headY = -74;
      if (u.hat && u.hat !== 'none') {
        if (u.hat.startsWith('peaked_')) {
          const crownCol = u.hat === 'peaked_white' ? '#f8fafc' : (u.hat === 'peaked_army' ? '#36452b' : '#0f172a');
          const bandCol = u.hat === 'peaked_fsb' ? '#2563eb' : (u.hat === 'peaked_fsin' ? '#9f1239' : '#dc2626');
          c.fillStyle = crownCol;
          c.beginPath(); c.ellipse(0, headY - 9, 13, 4.5, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = bandCol;
          c.fillRect(-9, headY - 8, 18, 3.5);
          c.fillStyle = '#facc15';
          c.beginPath(); c.arc(0, headY - 6.5, 1.8, 0, Math.PI * 2); c.fill(); // Кокарда
          if (facing !== 'up') {
            c.fillStyle = '#090d16';
            c.beginPath(); c.ellipse(0, headY - 4.5, 9.5, 2.2, 0, 0, Math.PI); c.fill(); // Козырёк
          }
        } else if (u.hat.startsWith('helmet_')) {
          c.fillStyle = u.hat === 'helmet_army' ? '#3f4d34' : '#18181b';
          c.beginPath(); c.arc(0, headY - 3, 10.5, Math.PI, 0); c.fill();
          if (u.hat === 'helmet_visor' && facing !== 'up') {
            c.fillStyle = 'rgba(186, 230, 253, 0.45)';
            c.fillRect(-8, headY - 4, 16, 6);
          }
        } else if (u.hat === 'beret_vdv') {
          c.fillStyle = '#0284c7';
          c.beginPath(); c.ellipse(2, headY - 7, 10, 4.5, 0.2, 0, Math.PI * 2); c.fill();
        } else if (u.hat === 'ushanka') {
          c.fillStyle = '#334155';
          c.beginPath(); c.roundRect(-10, headY - 11, 20, 11, 3); c.fill();
          c.fillStyle = '#facc15';
          c.beginPath(); c.arc(0, headY - 6, 1.6, 0, Math.PI * 2); c.fill();
        } else if (u.hat.startsWith('cap_') || u.hat === 'beanie_dark') {
          c.fillStyle = u.hat === 'cap_army' ? '#3f4d34' : (u.hat === 'cap_police' || u.hat === 'cap_fsin' ? '#172554' : '#090d16');
          c.beginPath(); c.arc(0, headY - 4, 9, Math.PI, 0); c.fill();
          if (u.hat !== 'beanie_dark' && facing !== 'up') {
            c.fillRect(-7, headY - 4.5, 14, 2);
          }
        }
      }

      c.restore();
    }, 52);
    // 5. ИНТЕРАКТИВНОЕ ОКНО ФОРМЫ И ПОГОН + ИНТЕГРАЦИЯ В РАДИАЛЬНОЕ МЕНЮ (К)
    const uStyle = document.createElement('style');
    uStyle.textContent = `
      #vl-uniform-overlay {
        position: fixed; inset: 0; z-index: 492; display: none;
        align-items: center; justify-content: center;
        background: rgba(5, 8, 15, 0.82); backdrop-filter: blur(8px);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      #vl-uniform-overlay.open { display: flex; }
      .vl-uni-modal {
        width: 780px; max-width: 96vw; max-height: 86vh;
        border-radius: 18px; padding: 18px 20px;
        background: linear-gradient(155deg, rgba(15, 23, 42, 0.97), rgba(9, 13, 22, 0.99));
        border: 1.5px solid #38bdf8; box-shadow: 0 24px 65px rgba(0, 0, 0, 0.9);
        display: flex; flex-direction: column; gap: 12px; color: #f8fafc;
      }
      .vl-uni-tabs { display: flex; gap: 6px; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 8px; }
      .vl-uni-tab {
        padding: 7px 13px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.15);
        background: #0f172a; color: #94a3b8; font-size: 11.5px; font-weight: 800; cursor: pointer;
      }
      .vl-uni-tab.active { background: #1e3a8a; border-color: #38bdf8; color: #fff; }
      .vl-uni-grid {
        flex: 1; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; padding-right: 4px;
      }
      .vl-uni-card {
        padding: 10px 12px; border-radius: 11px;
        background: rgba(30, 41, 59, 0.68); border: 1.5px solid rgba(255,255,255,0.1);
        display: flex; align-items: center; justify-content: space-between; gap: 8px; cursor: pointer;
      }
      .vl-uni-card:hover { border-color: #38bdf8; }
      .vl-uni-card.selected { border-color: #4ade80; background: rgba(6, 95, 70, 0.35); }
    `;
    document.head.appendChild(uStyle);

    const uniOverlay = document.createElement('div');
    uniOverlay.id = 'vl-uniform-overlay';
    document.body.appendChild(uniOverlay);

    let uniOpen = false;
    let activeUniTab = 'uniform'; // 'uniform' | 'epaulettes' | 'access'
    VL.player.epauletteMinRank = VL.player.epauletteMinRank || 8; // По умолчанию доступ с 8 ранга (Лидер может менять)

    function closeUniModal() {
      if (!uniOpen) return;
      uniOpen = false;
      uniOverlay.classList.remove('open');
      uniOverlay.innerHTML = '';
      VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
    }

    VL.openUniformAndEpaulettesModal = function (startTab = 'uniform') {
      if (!VL.player || !VL.player.fraction) {
        return VL.addChatMessage('[Организация] Вы не состоите в государственной или коммерческой организации.', '#f87171');
      }
      activeUniTab = startTab;
      if (!uniOpen) {
        uniOpen = true;
        VL.state.uiFocusCount++;
        uniOverlay.classList.add('open');
      }
      renderUniModal();
    };

    function renderUniModal() {
      if (!uniOpen) return;
      const frac = VL.fractions[VL.player.fraction.id] || VL.player.fraction;
      const fid = frac.id;
      const hasEp = !!frac.hasEpaulettes;
      const myRank = VL.player.fraction.rank || 1;
      const canManageEp = myRank >= (VL.player.epauletteMinRank || 8) || myRank >= 9;

      const tabsHtml = `
        <div class="vl-uni-tabs">
          <button class="vl-uni-tab ${activeUniTab === 'uniform' ? 'active' : ''}" data-utab="uniform">👔 Сменить форму (${frac.shortName})</button>
          ${hasEp ? `<button class="vl-uni-tab ${activeUniTab === 'epaulettes' ? 'active' : ''}" data-utab="epaulettes">🎖️ Погоны и знаки</button>` : ''}
          ${hasEp && myRank >= 9 ? `<button class="vl-uni-tab ${activeUniTab === 'access' ? 'active' : ''}" data-utab="access">⚙️ Доступ к погонам</button>` : ''}
        </div>
      `;

      let contentHtml = '';
      if (activeUniTab === 'uniform') {
        const list = VL.fractionUniformCatalog[fid] || [];
        const curId = VL.player.activeUniform ? VL.player.activeUniform.id : '';
        contentHtml = `
          <div class="vl-uni-grid">
            <div class="vl-uni-card ${!curId ? 'selected' : ''}" data-pick-uni="civilian">
              <div>
                <div style="font-size:12px;font-weight:900;color:#facc15;">Гражданская одежда</div>
                <div style="font-size:10px;color:#94a3b8;">Снять служебную форму</div>
              </div>
              <span style="font-size:16px;">👕</span>
            </div>
            ${list.map(item => `
              <div class="vl-uni-card ${curId === item.id ? 'selected' : ''}" data-pick-uni="${item.id}">
                <div>
                  <div style="font-size:11.5px;font-weight:900;color:#fff;">${item.name}</div>
                  <div style="font-size:9.5px;color:#38bdf8;margin-top:2px;">
                    ${item.backText ? `Спина: ${item.backText}` : (item.badge || frac.shortName)}
                  </div>
                </div>
                <div style="width:18px;height:18px;border-radius:5px;background:${item.top};border:1.5px solid #cbd5e1;flex-shrink:0;"></div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (activeUniTab === 'epaulettes' && hasEp) {
        const epList = VL.getFractionEpaulettesList(fid);
        const curEp = VL.player.wornEpaulette;
        const isParade = !!VL.player.paradeEpaulettes;

        contentHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 10px;border-radius:10px;background:#1e293b;">
            <div style="font-size:11px;">
              Текущие погоны: <b style="color:#4ade80;">${curEp ? curEp.title : 'Без погон (Сняты)'}</b>
            </div>
            <div style="display:flex;gap:6px;">
              ${frac.hasParadeStyle ? `
                <button id="vl-ep-style-toggle" style="padding:5px 10px;border-radius:8px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">
                  Вид: ${isParade ? '⬜ Парадные (Белые)' : '🟦 Повседневные'}
                </button>
              ` : ''}
              <button id="vl-ep-remove-btn" style="padding:5px 10px;border-radius:8px;border:1px solid #ef4444;background:#7f1d1d;color:#fff;font-size:10.5px;font-weight:900;cursor:pointer;">
                🚫 Снять погоны
              </button>
            </div>
          </div>
          ${!canManageEp ? `<div style="padding:14px;text-align:center;color:#f59e0b;font-size:11.5px;">Выдача и смена погон разрешена с <b>${VL.player.epauletteMinRank}</b> ранга (настраивается лидером). Вы можете только снять погоны.</div>` : `
            <div class="vl-uni-grid">
              ${epList.map(ep => `
                <div class="vl-uni-card ${curEp && curEp.id === ep.id ? 'selected' : ''}" data-pick-ep="${ep.id}">
                  <div>
                    <div style="font-size:11.5px;font-weight:900;color:#fff;">${ep.title}</div>
                    <div style="font-size:9.5px;color:#94a3b8;">Нажать, чтобы надеть</div>
                  </div>
                  ${VL.renderEpauletteSvg(fid, ep, isParade)}
                </div>
              `).join('')}
            </div>
          `}
        `;
      } else if (activeUniTab === 'access') {
        contentHtml = `
          <div style="padding:14px;border-radius:12px;background:#1e293b;display:flex;flex-direction:column;gap:10px;font-size:12px;">
            <div style="font-weight:900;color:#38bdf8;">НАСТРОЙКА ДОСТУПА К ВЫДАЧЕ / СМЕНЕ ПОГОН (${frac.shortName})</div>
            <div>Минимальный ранг для смены и выдачи погон: <b style="color:#facc15;">${VL.player.epauletteMinRank} ранг</b></div>
            <input id="vl-ep-rank-slider" type="range" min="1" max="10" value="${VL.player.epauletteMinRank}" style="accent-color:#38bdf8;">
            <div style="font-size:10.5px;color:#94a3b8;">Погоны не привязаны к рангу автоматически — сотрудник носит те погоны, которые вы ему установили, либо ходит без погон.</div>
          </div>
        `;
      }

      uniOverlay.innerHTML = `
        <div class="vl-uni-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:10px;font-weight:900;color:${frac.color};letter-spacing:1px;">ГАРДЕРОБ ОРГАНИЗАЦИИ (ТОЛЬКО ${frac.shortName.toUpperCase()})</div>
              <div style="font-size:16px;font-weight:900;">${frac.name}</div>
            </div>
            <button id="vl-uni-close" style="padding:5px 10px;border-radius:8px;border:1px solid #ef4444;background:#7f1d1d;color:#fff;font-weight:900;cursor:pointer;">✕ [ESC]</button>
          </div>
          ${tabsHtml}
          ${contentHtml}
        </div>
      `;

      document.getElementById('vl-uni-close').onclick = closeUniModal;
      uniOverlay.querySelectorAll('[data-utab]').forEach(t => {
        t.onclick = () => { activeUniTab = t.dataset.utab; renderUniModal(); };
      });

      uniOverlay.querySelectorAll('[data-pick-uni]').forEach(card => {
        card.onclick = () => {
          const uid = card.dataset.pickUni;
          if (uid === 'civilian') {
            VL.player.activeUniform = null;
            VL.addChatMessage(`${VL.player.name} переоделся(ась) в гражданскую одежду.`, '#d8b4fe');
          } else {
            const found = (VL.fractionUniformCatalog[fid] || []).find(x => x.id === uid);
            if (found) {
              VL.player.activeUniform = found;
              VL.addChatMessage(`${VL.player.name} надел(а) форму «${found.name}».`, '#d8b4fe');
            }
          }
          renderUniModal();
        };
      });

      const remBtn = document.getElementById('vl-ep-remove-btn');
      if (remBtn) {
        remBtn.onclick = () => {
          VL.player.wornEpaulette = null;
          VL.addChatMessage(`${VL.player.name} снял(а) погоны с плеч.`, '#d8b4fe');
          renderUniModal();
        };
      }

      const stToggle = document.getElementById('vl-ep-style-toggle');
      if (stToggle) {
        stToggle.onclick = () => {
          VL.player.paradeEpaulettes = !VL.player.paradeEpaulettes;
          renderUniModal();
        };
      }

      uniOverlay.querySelectorAll('[data-pick-ep]').forEach(card => {
        card.onclick = () => {
          const epId = card.dataset.pickEp;
          const found = VL.getFractionEpaulettesList(fid).find(x => x.id === epId);
          if (found) {
            VL.player.wornEpaulette = found;
            VL.addChatMessage(`${VL.player.name} прикрепил(а) погоны: ${found.title}.`, '#4ade80');
            renderUniModal();
          }
        };
      });

      const slider = document.getElementById('vl-ep-rank-slider');
      if (slider) {
        slider.oninput = () => {
          VL.player.epauletteMinRank = Number(slider.value);
          renderUniModal();
        };
      }
    }

    uniOverlay.addEventListener('click', (e) => { if (e.target === uniOverlay) closeUniModal(); });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && uniOpen) { e.stopImmediatePropagation(); closeUniModal(); }
    }, true);

    // 6. ИНТЕГРАЦИЯ КНОПОК «СМЕНИТЬ ФОРМУ» И «ПОГОНЫ» В РАДИАЛЬНОЕ МЕНЮ (К) + КОМАНДЫ /dress И /pogon
    if (VL.radial && typeof VL.radial.onAction === 'function') {
      VL.radial.onAction('dress', () => VL.openUniformAndEpaulettesModal('uniform'));
      VL.radial.onAction('uniform', () => VL.openUniformAndEpaulettesModal('uniform'));
      VL.radial.onAction('epaulettes', () => VL.openUniformAndEpaulettesModal('epaulettes'));
    }

    VL.on('radial:select', (item) => {
      if (!item) return;
      if (item.id === 'dress' || item.id === 'uniform' || (item.label && item.label.includes('форм'))) {
        VL.openUniformAndEpaulettesModal('uniform');
      } else if (item.id === 'epaulettes' || (item.label && item.label.includes('Погон'))) {
        VL.openUniformAndEpaulettesModal('epaulettes');
      }
    });

    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('dress', {
        args: [],
        suggestions: () => [],
        desc: 'Открыть раздевалку формы своей фракции (только форма вашей организации)',
        exec: () => VL.openUniformAndEpaulettesModal('uniform')
      });
      VL.registerChatCommand('pogon', {
        args: [],
        suggestions: () => [],
        desc: 'Управление погонами (надеть, сменить повседневные/парадные или снять погоны)',
        exec: () => VL.openUniformAndEpaulettesModal('epaulettes')
      });
    }
  });
})();
