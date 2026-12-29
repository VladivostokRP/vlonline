(function () {
  'use strict';

  VL.registerModule('fractions_uniforms_and_epaulettes', function (VL) {
    // 1. БАЗА ВСЕХ 7 ОРГАНИЗАЦИЙ СЕРВЕРА (Правительство, Полиция, ФСБ, ФСИН, МЗ, ТРК, Армия)
    const ORGS_CONFIG = {
      gov: {
        id: 'gov',
        title: 'ПРАВИТЕЛЬСТВО ПРИМОРСКОГО КРАЯ',
        shortName: 'Правительство',
        color: '#38bdf8',
        hasEpaulettes: true,
        departments: ['Аппарат', 'Охрана (ФСО)', 'Лицензирование', 'Министерство'],
        ranks: [
          { level: 1, title: 'Водитель', uniform: 'gov_intern' },
          { level: 2, title: 'Охранник', uniform: 'gov_intern' },
          { level: 3, title: 'Начальник охраны', uniform: 'gov_staff' },
          { level: 4, title: 'Секретарь', uniform: 'gov_staff' },
          { level: 5, title: 'Лицензёр', uniform: 'gov_staff' },
          { level: 6, title: 'Адвокат', uniform: 'gov_staff' },
          { level: 7, title: 'Депутат', uniform: 'gov_gold' },
          { level: 8, title: 'Министр', uniform: 'gov_gold' },
          { level: 9, title: 'Вице-губернатор', uniform: 'gov_gold' },
          { level: 10, title: 'Губернатор края', uniform: 'gov_gold' }
        ]
      },
      mvd: {
        id: 'mvd',
        title: 'У-МВД РОССИИ ПО Г. ВЛАДИВОСТОК',
        shortName: 'Полиция',
        color: '#2563eb',
        hasEpaulettes: true,
        hasParadeStyle: true,
        departments: ['ППС', 'ДПС', 'ОМОН', 'Росгвардия', 'ОУР'],
        ranks: [
          { level: 1, title: 'Рядовой полиции', uniform: 'mvd_pps' },
          { level: 2, title: 'Младший сержант полиции', uniform: 'mvd_pps' },
          { level: 3, title: 'Сержант полиции', uniform: 'mvd_dps' },
          { level: 4, title: 'Старшина полиции', uniform: 'mvd_dps' },
          { level: 5, title: 'Прапорщик полиции', uniform: 'mvd_kitel' },
          { level: 6, title: 'Младший лейтенант полиции', uniform: 'mvd_kitel' },
          { level: 7, title: 'Лейтенант полиции', uniform: 'mvd_shirt' },
          { level: 8, title: 'Капитан полиции', uniform: 'mvd_parade' },
          { level: 9, title: 'Полковник полиции', uniform: 'mvd_parade' },
          { level: 10, title: 'Генерал-майор полиции', uniform: 'mvd_parade' }
        ]
      },
      fsb: {
        id: 'fsb',
        title: 'У-ФСБ РОССИИ ПО ПРИМОРСКОМУ КРАЮ',
        shortName: 'ФСБ',
        color: '#6366f1',
        hasEpaulettes: true,
        hasParadeStyle: true,
        departments: ['ЦСН «Альфа»', 'УБОП', 'ФСКН', 'Следственный отдел'],
        ranks: [
          { level: 1, title: 'Сотрудник ФСКН', uniform: 'fsb_windbreaker' },
          { level: 2, title: 'Сотрудник УБОП', uniform: 'fsb_black_op' },
          { level: 3, title: 'Зам. начальника ФСКН', uniform: 'fsb_multi_olive' },
          { level: 4, title: 'Начальник ФСКН', uniform: 'fsb_multi_blk' },
          { level: 5, title: 'Оперуполномоченный ЦСН', uniform: 'fsb_alpha' },
          { level: 6, title: 'Зам. начальника ЦСН', uniform: 'fsb_alpha' },
          { level: 7, title: 'Начальник ЦСН «Альфа»', uniform: 'fsb_alpha' },
          { level: 8, title: 'Инспектор ФСБ', uniform: 'fsb_parade' },
          { level: 9, title: 'Зам. начальника У-ФСБ', uniform: 'fsb_parade' },
          { level: 10, title: 'Начальник У-ФСБ', uniform: 'fsb_parade' }
        ]
      },
      fsin: {
        id: 'fsin',
        title: 'ГУФСИН РОССИИ ПО ПРИМОРСКОМУ КРАЮ',
        shortName: 'ФСИН',
        color: '#10b981',
        hasEpaulettes: true,
        departments: ['Охрана ИК', 'Конвой', 'ОСН «Лидер»', 'Кадры'],
        ranks: [
          { level: 1, title: 'Рядовой внутренней службы', uniform: 'fsin_camo' },
          { level: 2, title: 'Сержант внутренней службы', uniform: 'fsin_camo' },
          { level: 3, title: 'Старшина внутренней службы', uniform: 'fsin_convoy' },
          { level: 4, title: 'Прапорщик внутренней службы', uniform: 'fsin_convoy' },
          { level: 5, title: 'Лейтенант внутренней службы', uniform: 'fsin_office' },
          { level: 6, title: 'Капитан внутренней службы', uniform: 'fsin_office' },
          { level: 7, title: 'Майор внутренней службы', uniform: 'fsin_osn' },
          { level: 8, title: 'Подполковник внутренней службы', uniform: 'fsin_parade' },
          { level: 9, title: 'Полковник внутренней службы', uniform: 'fsin_parade' },
          { level: 10, title: 'Генерал-лейтенант внутренней службы', uniform: 'fsin_parade' }
        ]
      },
      ems: {
        id: 'ems',
        title: 'МИНЗДРАВ • ГОРОДСКАЯ БОЛЬНИЦА СМП',
        shortName: 'МЗ',
        color: '#ef4444',
        hasEpaulettes: false,
        departments: ['СМП', 'Терапия', 'Хирургия', 'Медицина катастроф'],
        ranks: [
          { level: 1, title: 'Интерн', uniform: 'ems_intern' },
          { level: 2, title: 'Парамедик СМП', uniform: 'ems_smp_male' },
          { level: 3, title: 'Фельдшер СМП', uniform: 'ems_smp_male' },
          { level: 4, title: 'Нарколог', uniform: 'ems_doc_steth' },
          { level: 5, title: 'Педиатр', uniform: 'ems_cardio' },
          { level: 6, title: 'Терапевт', uniform: 'ems_doc_steth' },
          { level: 7, title: 'Травматолог', uniform: 'ems_catastrophe' },
          { level: 8, title: 'Хирург', uniform: 'ems_surgeon' },
          { level: 9, title: 'Заведующий отделением', uniform: 'ems_chief' },
          { level: 10, title: 'Главный врач', uniform: 'ems_chief' }
        ]
      },
      trk: {
        id: 'trk',
        title: 'ТРК «НОВОСТНАЯ СЕТЬ ПРИМОРЬЯ»',
        shortName: 'ТРК',
        color: '#f59e0b',
        hasEpaulettes: false,
        departments: ['Редакция', 'Выездная группа', 'Эфирная студия', 'Дизайн'],
        ranks: [
          { level: 1, title: 'Стажёр', uniform: 'trk_intern' },
          { level: 2, title: 'Светотехник', uniform: 'trk_light' },
          { level: 3, title: 'Монтажёр', uniform: 'trk_editor' },
          { level: 4, title: 'Оператор', uniform: 'trk_operator' },
          { level: 5, title: 'Дизайнер', uniform: 'trk_designer' },
          { level: 6, title: 'Репортёр', uniform: 'trk_reporter' },
          { level: 7, title: 'Ведущий эфира', uniform: 'trk_host' },
          { level: 8, title: 'Режиссёр', uniform: 'trk_director' },
          { level: 9, title: 'Редактор', uniform: 'trk_redactor' },
          { level: 10, title: 'Главный редактор', uniform: 'trk_chief' }
        ]
      },
      army: {
        id: 'army',
        title: 'ВООРУЖЁННЫЕ СИЛЫ РФ (ВВО)',
        shortName: 'Армия',
        color: '#65a30d',
        hasEpaulettes: true,
        departments: ['Мотострелки', 'ВДВ', 'Военная полиция', 'Штаб ВВО'],
        ranks: [
          { level: 1, title: 'Рядовой', uniform: 'army_field' },
          { level: 2, title: 'Ефрейтор', uniform: 'army_field' },
          { level: 3, title: 'Сержант', uniform: 'army_ratnik' },
          { level: 4, title: 'Старшина', uniform: 'army_ratnik' },
          { level: 5, title: 'Прапорщик', uniform: 'army_vdv' },
          { level: 6, title: 'Лейтенант', uniform: 'army_office' },
          { level: 7, title: 'Капитан', uniform: 'army_office' },
          { level: 8, title: 'Майор', uniform: 'army_parade' },
          { level: 9, title: 'Полковник', uniform: 'army_parade' },
          { level: 10, title: 'Генерал-майор', uniform: 'army_general' }
        ]
      }
    };

    // Синхронизируем VL.fractionDB из fraction_panel.js с новыми 7 организациями
    VL.fractionDB = VL.fractionDB || {};
    Object.keys(ORGS_CONFIG).forEach(fid => {
      const src = ORGS_CONFIG[fid];
      VL.fractionDB[fid] = Object.assign(VL.fractionDB[fid] || {}, {
        id: src.id,
        title: src.title,
        shortName: src.shortName,
        budget: (VL.fractionDB[fid] && VL.fractionDB[fid].budget) || 6500000,
        storageOpen: !!(VL.fractionDB[fid] && VL.fractionDB[fid].storageOpen),
        departments: src.departments,
        ranks: src.ranks,
        vehicles: (VL.fractionDB[fid] && VL.fractionDB[fid].vehicles) || [
          { id: `${fid}_veh1`, name: `Служебный транспорт ${src.shortName}`, minRank: 1, color: '#1e293b', stripe: '#38bdf8' }
        ]
      });
    });

    // Перезаписываем команду /fraction в чате, чтобы в подсказках и при вводе работали ВСЕ 7 ФРАКЦИЙ!
    const FRACTION_ALIASES = {
      'у-мвд': 'mvd', 'мвд': 'mvd', 'полиция': 'mvd', 'mvd': 'mvd',
      'правительство': 'gov', 'право': 'gov', 'gov': 'gov',
      'фсб': 'fsb', 'у-фсб': 'fsb', 'fsb': 'fsb',
      'фсин': 'fsin', 'гуфсин': 'fsin', 'fsin': 'fsin',
      'мз': 'ems', 'минздрав': 'ems', 'больница': 'ems', 'ems': 'ems',
      'трк': 'trk', 'сми': 'trk', 'trk': 'trk',
      'армия': 'army', 'вво': 'army', 'army': 'army',
      'гражданин': null, 'уволить': null, 'none': null
    };

    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('fraction', {
        args: ['[организация]', '[ранг 1-10]'],
        suggestions: () => ['правительство', 'полиция', 'фсб', 'фсин', 'мз', 'трк', 'армия', 'гражданин'],
        desc: 'Вступить в любую из 7 организаций (Правительство, Полиция, ФСБ, ФСИН, МЗ, ТРК, Армия)',
        exec: (args) => {
          const raw = (args[0] || '').toLowerCase();
          if (!(raw in FRACTION_ALIASES)) {
            return VL.addChatMessage('[Фракции] Доступно: правительство, полиция, фсб, фсин, мз, трк, армия, гражданин', '#f87171');
          }
          const fid = FRACTION_ALIASES[raw];
          if (!fid) {
            VL.player.fraction = { id: null, name: null, rank: 0, rankTitle: '', department: '', tag: '', warnings: 0 };
            VL.player.role = 'citizen';
            VL.player.activeUniform = null;
            VL.player.wornEpaulette = null;
            if (typeof VL.applyFractionUniformToEntity === 'function') VL.applyFractionUniformToEntity(VL.player);
            return VL.addChatMessage('[Фракции] Вы покинули организацию и стали гражданином.', '#94a3b8');
          }
          const cfg = VL.fractionDB[fid];
          const rankLvl = Math.max(1, Math.min(10, parseInt(args[1], 10) || 10));
          const rObj = cfg.ranks.find(r => r.level === rankLvl) || cfg.ranks[cfg.ranks.length - 1];
          VL.player.fraction = {
            id: fid,
            name: cfg.shortName,
            rank: rankLvl,
            rankTitle: rObj.title,
            department: cfg.departments[0] || 'Основной',
            tag: '',
            warnings: 0
          };
          VL.player.role = rankLvl >= 10 ? 'leader' : (fid === 'mvd' ? 'police' : (fid === 'ems' ? 'medic' : 'citizen'));
          if (typeof VL.equipFractionUniformById === 'function') VL.equipFractionUniformById(rObj.uniform);
          VL.addChatMessage(`[Фракции] Вы назначены в «${cfg.title}» на должность «${rObj.title}» (${rankLvl} ранг).`, '#4ade80');
        }
      });
    }
    // 2. ИЗОЛИРОВАННЫЕ ГАРДЕРОБЫ ФОРМЫ И ГОЛОВНЫХ УБОРОВ (строго по фото-референсам)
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

    // Надевание комплекта формы по ID с синхронизацией в fraction_panel.js
    VL.equipFractionUniformById = function (uniId, targetEntity = VL.player) {
      if (!targetEntity) return;
      if (!uniId || uniId === 'civilian') {
        targetEntity.activeUniform = null;
        delete targetEntity.fractionUniform;
        return;
      }
      let found = null;
      Object.keys(VL.fractionUniformCatalog).forEach(k => {
        const hit = VL.fractionUniformCatalog[k].find(x => x.id === uniId);
        if (hit) found = hit;
      });
      if (found) {
        targetEntity.activeUniform = found;
        targetEntity.fractionUniform = {
          key: found.id,
          label: found.name,
          topColor: found.top,
          bottomColor: found.pants,
          hatColor: found.hat && found.hat !== 'none' ? '#0f172a' : null,
          stripeColor: found.stripe || '#38bdf8'
        };
      }
    };

    // Перехватываем VL.applyFractionUniformToEntity из fraction_panel.js
    VL.applyFractionUniformToEntity = function (entity, forcedPresetKey = null) {
      if (!entity) return;
      const fr = entity.fraction || {};
      if (!fr.id) {
        entity.activeUniform = null;
        delete entity.fractionUniform;
        return;
      }
      const cfg = VL.fractionDB[fr.id];
      const rankObj = cfg && cfg.ranks ? (cfg.ranks.find(r => r.level === fr.rank) || cfg.ranks[0]) : null;
      const uniId = forcedPresetKey || (rankObj ? rankObj.uniform : null);
      if (uniId) VL.equipFractionUniformById(uniId, entity);
    };

    // База погон по ведомствам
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
      if (!fracId || fracId === 'ems' || fracId === 'trk') return [];
      if (fracId === 'gov') {
        return [
          { id: 'gov_1', title: 'Секретарь гос. службы 3 класса', type: 'small_stars', count: 1 },
          { id: 'gov_2', title: 'Советник гос. службы 1 класса', type: 'lt_stars', count: 3 },
          { id: 'gov_3', title: 'Государственный советник РФ', type: 'maj_stars', count: 2 },
          { id: 'gov_4', title: 'Действительный гос. советник', type: 'gen_stars', count: 2 },
          { id: 'gov_5', title: 'Губернатор Приморского края', type: 'gen_stars', count: 3 }
        ];
      }
      const suffix = { mvd: ' полиции', fsb: ' ФСБ РФ', fsin: ' внутренней службы РФ', army: ' ВС РФ' }[fracId] || '';
      const list = BASE_RANKS_18.map(item => ({ id: `${fracId}_${item.id}`, title: `${item.title}${suffix}`, type: item.type, count: item.count || 0 }));
      if (fracId === 'army') list.splice(1, 0, { id: 'army_efr', title: 'Ефрейтор ВС РФ', type: 'stripes', count: 1 });
      return list;
    };

    VL.renderEpauletteSvg = function (fracId, epObj, isParade = false) {
      if (!epObj) return '';
      let bg = '#2c4c6e', piping = '#dc2626';
      if (fracId === 'fsb') { bg = '#181c24'; piping = '#2563eb'; }
      else if (fracId === 'fsin') { bg = '#1e293b'; piping = '#9f1239'; }
      else if (fracId === 'army') { bg = '#4b5a3e'; piping = '#dc2626'; }
      else if (fracId === 'gov') { bg = '#0f172a'; piping = '#facc15'; }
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
    // 3. ВЫСОКОДЕТАЛИЗИРОВАННАЯ 2.5D-ПРОРИСОВКА ФОРМЫ, ФУРАЖЕК, ШЛЕМОВ, ПОГОН И НАДПИСЕЙ НА ПЕРСОНАЖЕ
    VL.registerLayer('entities', (c) => {
      // Прячем старый навязанный виджет погон над картой, если погоны сняты или фракция МЗ/ТРК
      const oldEpHud = document.getElementById('vl-epaulettes-hud');
      if (oldEpHud) {
        const fr = VL.player && VL.player.fraction;
        const org = fr && ORGS_CONFIG[fr.id];
        if (!fr || !fr.id || !org || !org.hasEpaulettes || !VL.player.wornEpaulette) {
          oldEpHud.style.display = 'none';
        } else {
          oldEpHud.style.display = 'flex';
          const pill = oldEpHud.querySelector('.vl-ep-rank-pill');
          if (pill) {
            pill.innerHTML = `<div style="color:#facc15;font-size:9px;">${org.shortName}</div><div>${VL.player.wornEpaulette.title}</div>`;
          }
        }
      }

      const p = VL.player;
      if (!p || p.inVehicle || !p.fraction || !p.fraction.id || !p.activeUniform) return;
      const u = p.activeUniform;
      const scr = VL.worldToScreen(p.x, p.y, p.z || 0);
      const s = scr.scale * 1.18;
      const crouch = p.crouchBlend || 0;
      const isSide = p.facing === 'left' || p.facing === 'right';
      const dirSign = p.facing === 'left' ? -1 : 1;
      const t = p.animTime || 0;
      const isMoving = p.anim === 'walk' || p.anim === 'run' || p.anim === 'crouch_walk';
      const bob = isMoving ? Math.abs(Math.sin(t)) * 2 : 0;
      const crouchDrop = crouch * 16;

      const hipY = -36 + crouchDrop + bob;
      const shoulderY = -66 + crouchDrop * 0.85 + bob;
      const leanX = isSide ? dirSign * 3 : 0;
      const headX = leanX + (isSide ? dirSign * 1.5 : 0);
      const headY = shoulderY - 11;

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);

      // 1. Форменные брюки / Юбка с лампасами и берцами
      const legW = isSide ? 13 : 11;
      c.fillStyle = u.pants || '#1e293b';
      c.strokeStyle = '#090d16';
      c.lineWidth = 1;
      if (u.isSkirt && !isSide) {
        c.beginPath(); c.moveTo(-12, hipY); c.lineTo(12, hipY); c.lineTo(14, -18); c.lineTo(-14, -18); c.closePath(); c.fill(); c.stroke();
      } else if (!isSide) {
        c.beginPath(); c.roundRect(-13.5, hipY, legW, 33 - crouchDrop, 3); c.fill(); c.stroke();
        c.beginPath(); c.roundRect(2.5, hipY, legW, 33 - crouchDrop, 3); c.fill(); c.stroke();
        if (u.stripe) {
          c.fillStyle = u.stripe;
          c.fillRect(-13.5, hipY + 1, 2, 31 - crouchDrop);
          c.fillRect(11.5, hipY + 1, 2, 31 - crouchDrop);
        }
      } else {
        c.beginPath(); c.roundRect(-legW * 0.5, hipY, legW + 2, 33 - crouchDrop, 3); c.fill(); c.stroke();
        if (u.stripe) {
          c.fillStyle = u.stripe;
          c.fillRect(-1, hipY + 1, 2, 31 - crouchDrop);
        }
      }

      // 2. Объёмный китель / Халат / Боевая куртка
      const torsoW = isSide ? 22 : 31;
      const torsoH = (hipY - shoulderY) + (u.isCoat ? 19 : 7);
      const coatGrad = c.createLinearGradient(leanX - torsoW * 0.5, shoulderY, leanX + torsoW * 0.5, shoulderY + torsoH);
      coatGrad.addColorStop(0, u.top || '#1e293b');
      coatGrad.addColorStop(1, '#090d16');

      c.fillStyle = u.isCoat ? (u.top || '#f8fafc') : coatGrad;
      c.beginPath();
      c.roundRect(leanX - torsoW * 0.5, shoulderY, torsoW, torsoH, [9, 9, 4, 4]);
      c.fill();
      c.strokeStyle = '#090d16';
      c.lineWidth = 1.2;
      c.stroke();

      // Камуфляжный паттерн (Мультикам / Цифра / Городской)
      if (u.camo) {
        c.fillStyle = u.camo === 'multicam' ? 'rgba(168, 162, 126, 0.5)' : (u.camo === 'digit' ? 'rgba(20, 38, 14, 0.52)' : 'rgba(148, 163, 184, 0.38)');
        c.fillRect(leanX - 11, shoulderY + 4, 8, 6);
        c.fillRect(leanX + 2, shoulderY + 11, 9, 7);
        c.fillRect(leanX - 9, shoulderY + 20, 7, 6);
      }

      // 3. Детализация спереди и сбоку: лацканы, рубашка, галстук, золотые пуговицы, орденские планки, жилет ДПС, бронежилет, стетоскоп
      if (p.facing === 'down') {
        if (u.shirt && u.shirt !== u.top) {
          c.fillStyle = u.shirt;
          c.beginPath(); c.moveTo(leanX - 5, shoulderY); c.lineTo(leanX + 5, shoulderY); c.lineTo(leanX, shoulderY + 14); c.closePath(); c.fill();
        }
        if (u.tie) {
          c.fillStyle = u.tie;
          c.fillRect(leanX - 1.5, shoulderY + 3, 3, 14);
        }
        if (u.goldTrim) {
          c.fillStyle = '#facc15';
          [14, 21].forEach(dy => {
            c.beginPath(); c.arc(leanX - 4.5, shoulderY + dy, 1.5, 0, Math.PI * 2); c.fill();
            c.beginPath(); c.arc(leanX + 4.5, shoulderY + dy, 1.5, 0, Math.PI * 2); c.fill();
          });
          // Орденские планки на груди
          c.fillStyle = '#ef4444'; c.fillRect(leanX + 4, shoulderY + 9, 6, 2.5);
          c.fillStyle = '#38bdf8'; c.fillRect(leanX + 4, shoulderY + 12, 6, 2.5);
        }
        if (u.vest) {
          c.fillStyle = u.vest;
          c.beginPath(); c.roundRect(leanX - 13, shoulderY + 2, 26, 25, 3); c.fill();
          if (u.id === 'mvd_dps') {
            c.fillStyle = '#f8fafc';
            c.fillRect(leanX - 13, shoulderY + 16, 26, 2.5);
            c.fillRect(leanX - 13, shoulderY + 21, 26, 2.5);
          } else {
            // Тактические подсумки на разгрузке
            c.strokeStyle = 'rgba(255,255,255,0.22)';
            c.strokeRect(leanX - 10, shoulderY + 14, 5, 9);
            c.strokeRect(leanX - 3, shoulderY + 14, 5, 9);
            c.strokeRect(leanX + 4, shoulderY + 14, 5, 9);
          }
        }
        if (u.stethoscope) {
          c.strokeStyle = '#090d16';
          c.lineWidth = 1.8;
          c.beginPath(); c.arc(leanX, shoulderY + 6, 7.5, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
          c.fillStyle = '#cbd5e1';
          c.beginPath(); c.arc(leanX + 6, shoulderY + 15, 2.4, 0, Math.PI * 2); c.fill();
        }
        if (u.bag) {
          c.strokeStyle = '#090d16';
          c.lineWidth = 2.5;
          c.beginPath(); c.moveTo(leanX - 12, shoulderY + 1); c.lineTo(leanX + 12, hipY - 2); c.stroke();
        }
        // Поясной ремень с золотой бляхой
        if (!u.isCoat) {
          c.fillStyle = '#090d16';
          c.fillRect(leanX - 14.5, hipY - 3, 29, 3.5);
          c.fillStyle = '#facc15';
          c.fillRect(leanX - 2.5, hipY - 3.2, 5, 4);
        }
      }

      // 4. Чёткая надпись на спине (МВД РОССИИ, ФСБ АЛЬФА, ОМОН, РОСГВАРДИЯ, ФСИН, СМП 03, ВДВ)
      if (p.facing === 'up' && u.backText) {
        c.fillStyle = (u.id && u.id.startsWith('fsb')) ? '#facc15' : '#ffffff';
        c.font = '900 5.5px sans-serif';
        c.textAlign = 'center';
        c.fillText(u.backText, leanX, shoulderY + 13);
      }

      // 5. Погоны на плечах (если надеты и организация имеет погоны)
      const org = ORGS_CONFIG[p.fraction.id];
      if (p.wornEpaulette && org && org.hasEpaulettes) {
        let epBg = p.paradeEpaulettes ? '#f8fafc' : (p.fraction.id === 'fsb' ? '#181c24' : (p.fraction.id === 'army' ? '#4b5a3e' : '#2c4c6e'));
        c.fillStyle = epBg;
        c.strokeStyle = '#facc15';
        c.lineWidth = 0.9;
        if (isSide) {
          c.beginPath(); c.roundRect(leanX - 3.5, shoulderY - 1, 7, 3.5, 1); c.fill(); c.stroke();
        } else {
          c.beginPath(); c.roundRect(-15, shoulderY - 1, 7, 3.5, 1); c.roundRect(8, shoulderY - 1, 7, 3.5, 1); c.fill(); c.stroke();
        }
      }

      // 6. Балаклава / Маска спецназа (если задана в комплекте)
      if (u.mask && p.facing !== 'up') {
        c.fillStyle = '#18181b';
        c.beginPath(); c.arc(headX, headY + 1, 9.6, 0, Math.PI * 2); c.fill();
        c.fillStyle = p.appearance ? p.appearance.skinTone : '#f1c6a7';
        c.fillRect(headX - 5.5, headY - 2, 11, 3.2);
      }

      // 7. Детализированные головные уборы (Фуражки с кокардой и козырьком, шлемы с забралом, береты, ушанка)
      if (u.hat && u.hat !== 'none') {
        if (u.hat.startsWith('peaked_')) {
          const crownCol = u.hat === 'peaked_white' ? '#f8fafc' : (u.hat === 'peaked_army' ? '#36452b' : '#0f172a');
          const bandCol = u.hat === 'peaked_fsb' ? '#2563eb' : (u.hat === 'peaked_fsin' ? '#9f1239' : '#dc2626');
          c.fillStyle = crownCol;
          c.beginPath(); c.ellipse(headX, headY - 9.5, 14, 4.8, 0, 0, Math.PI * 2); c.fill();
          c.strokeStyle = bandCol; c.lineWidth = 1.2; c.stroke();
          c.fillStyle = bandCol;
          c.fillRect(headX - 9.5, headY - 8.5, 19, 3.8);
          // Золотой филигранный ремешок и кокарда
          c.fillStyle = '#facc15';
          c.fillRect(headX - 9, headY - 5.2, 18, 1.3);
          c.beginPath(); c.arc(headX, headY - 7, 2.1, 0, Math.PI * 2); c.fill();
          if (p.facing !== 'up') {
            c.fillStyle = '#090d16';
            c.beginPath(); c.ellipse(headX + (isSide ? dirSign * 4 : 0), headY - 4.2, 10, 2.4, 0, 0, Math.PI); c.fill();
          }
        } else if (u.hat.startsWith('helmet_')) {
          c.fillStyle = u.hat === 'helmet_army' ? '#3f4d34' : '#18181b';
          c.beginPath(); c.arc(headX, headY - 3, 11, Math.PI, 0); c.fill();
          if (u.hat === 'helmet_visor' && p.facing !== 'up') {
            c.fillStyle = 'rgba(186, 230, 253, 0.5)';
            c.strokeStyle = '#64748b'; c.lineWidth = 1;
            c.fillRect(headX - 8.5, headY - 4.5, 17, 6.5);
            c.strokeRect(headX - 8.5, headY - 4.5, 17, 6.5);
          }
        } else if (u.hat === 'beret_vdv') {
          c.fillStyle = '#0284c7';
          c.beginPath(); c.ellipse(headX + 2.5, headY - 7.5, 10.5, 4.8, 0.22, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#facc15';
          c.beginPath(); c.arc(headX - 3, headY - 6.5, 1.5, 0, Math.PI * 2); c.fill();
        } else if (u.hat === 'ushanka') {
          c.fillStyle = '#334155';
          c.beginPath(); c.roundRect(headX - 10.5, headY - 12, 21, 12, 3); c.fill();
          c.fillStyle = '#facc15';
          c.beginPath(); c.arc(headX, headY - 6.5, 1.8, 0, Math.PI * 2); c.fill();
        } else if (u.hat.startsWith('cap_') || u.hat === 'beanie_dark' || u.hat === 'pilotka_police') {
          c.fillStyle = u.hat === 'cap_army' ? '#3f4d34' : (u.hat.includes('police') || u.hat.includes('fsin') ? '#172554' : '#090d16');
          c.beginPath(); c.arc(headX, headY - 4, 9.5, Math.PI, 0); c.fill();
          if (u.hat !== 'beanie_dark' && u.hat !== 'pilotka_police' && p.facing !== 'up') {
            c.fillRect(headX - 7.5 + (isSide ? dirSign * 4 : 0), headY - 4.5, 15, 2.2);
          }
        }
      }

      c.restore();
    }, 52);
    // 4. ОКНО ГАРДЕРОБА И ПОГОН (только форма текущей фракции + «Снять погоны»)
    const uStyle = document.createElement('style');
    uStyle.textContent = `
      #vl-uniform-overlay {
        position: fixed; inset: 0; z-index: 495; display: none;
        align-items: center; justify-content: center;
        background: rgba(5, 8, 15, 0.84); backdrop-filter: blur(8px);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      #vl-uniform-overlay.open { display: flex; }
      .vl-uni-modal {
        width: 800px; max-width: 96vw; max-height: 86vh;
        border-radius: 18px; padding: 18px 20px;
        background: linear-gradient(155deg, rgba(15, 23, 42, 0.98), rgba(9, 13, 22, 0.99));
        border: 1.5px solid #38bdf8; box-shadow: 0 24px 65px rgba(0, 0, 0, 0.92);
        display: flex; flex-direction: column; gap: 12px; color: #f8fafc;
      }
      .vl-uni-tabs { display: flex; gap: 6px; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 8px; }
      .vl-uni-tab {
        padding: 7px 13px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.15);
        background: #0f172a; color: #94a3b8; font-size: 11.5px; font-weight: 800; cursor: pointer;
      }
      .vl-uni-tab.active { background: #1e3a8a; border-color: #38bdf8; color: #fff; }
      .vl-uni-grid {
        flex: 1; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; padding-right: 4px;
      }
      .vl-uni-card {
        padding: 10px 12px; border-radius: 11px;
        background: rgba(30, 41, 59, 0.72); border: 1.5px solid rgba(255,255,255,0.1);
        display: flex; align-items: center; justify-content: space-between; gap: 8px; cursor: pointer;
      }
      .vl-uni-card:hover { border-color: #38bdf8; }
      .vl-uni-card.selected { border-color: #4ade80; background: rgba(6, 95, 70, 0.38); }
    `;
    document.head.appendChild(uStyle);

    const uniOverlay = document.createElement('div');
    uniOverlay.id = 'vl-uniform-overlay';
    document.body.appendChild(uniOverlay);

    let uniOpen = false;
    let activeUniTab = 'uniform';
    let targetPerson = null;
    VL.player.epauletteMinRank = VL.player.epauletteMinRank || 8;

    function closeUniModal() {
      if (!uniOpen) return;
      uniOpen = false;
      targetPerson = null;
      uniOverlay.classList.remove('open');
      uniOverlay.innerHTML = '';
      VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
    }

    VL.openUniformAndEpaulettesModal = function (startTab = 'uniform', entity = null) {
      if (!VL.player || !VL.player.fraction || !VL.player.fraction.id) {
        return VL.addChatMessage('[Организация] Вы не состоите в организации.', '#f87171');
      }
      activeUniTab = startTab;
      targetPerson = entity || VL.player;
      if (!uniOpen) {
        uniOpen = true;
        VL.state.uiFocusCount++;
        uniOverlay.classList.add('open');
      }
      renderUniModal();
    };

    function renderUniModal() {
      if (!uniOpen) return;
      const person = targetPerson || VL.player;
      const fid = (person.fraction && person.fraction.id) || (VL.player.fraction && VL.player.fraction.id);
      const org = ORGS_CONFIG[fid] || { id: fid, title: fid, shortName: fid, color: '#38bdf8', hasEpaulettes: false };
      const hasEp = !!org.hasEpaulettes;
      const myRank = (VL.player.fraction && VL.player.fraction.rank) || 1;
      const canManageEp = myRank >= (VL.player.epauletteMinRank || 8) || myRank >= 9;

      const tabsHtml = `
        <div class="vl-uni-tabs">
          <button class="vl-uni-tab ${activeUniTab === 'uniform' ? 'active' : ''}" data-utab="uniform">👔 Форма (${org.shortName})</button>
          ${hasEp ? `<button class="vl-uni-tab ${activeUniTab === 'epaulettes' ? 'active' : ''}" data-utab="epaulettes">🎖️ Погоны (${org.shortName})</button>` : ''}
          ${hasEp && myRank >= 9 ? `<button class="vl-uni-tab ${activeUniTab === 'access' ? 'active' : ''}" data-utab="access">⚙️ Доступ к погонам</button>` : ''}
        </div>
      `;

      let contentHtml = '';
      if (activeUniTab === 'uniform') {
        const list = VL.fractionUniformCatalog[fid] || [];
        const curId = person.activeUniform ? person.activeUniform.id : '';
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
                    ${item.backText ? `Спина: ${item.backText}` : (item.badge || org.shortName)}
                  </div>
                </div>
                <div style="width:20px;height:20px;border-radius:5px;background:${item.top};border:1.5px solid #cbd5e1;flex-shrink:0;"></div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (activeUniTab === 'epaulettes' && hasEp) {
        const epList = VL.getFractionEpaulettesList(fid);
        const curEp = person.wornEpaulette;
        const isParade = !!person.paradeEpaulettes;

        contentHtml = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 10px;border-radius:10px;background:#1e293b;">
            <div style="font-size:11px;">
              Для: <b>${person.name}</b> • Погоны: <b style="color:#4ade80;">${curEp ? curEp.title : 'Сняты (Без погон)'}</b>
            </div>
            <div style="display:flex;gap:6px;">
              ${org.hasParadeStyle ? `
                <button id="vl-ep-style-toggle" style="padding:5px 10px;border-radius:8px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">
                  Вид: ${isParade ? '⬜ Парадные (Белые)' : '🟦 Повседневные'}
                </button>
              ` : ''}
              <button id="vl-ep-remove-btn" style="padding:5px 10px;border-radius:8px;border:1px solid #ef4444;background:#7f1d1d;color:#fff;font-size:10.5px;font-weight:900;cursor:pointer;">
                🚫 Снять погоны
              </button>
            </div>
          </div>
          ${!canManageEp ? `<div style="padding:14px;text-align:center;color:#f59e0b;font-size:11.5px;">Выдача и смена погон разрешена с <b>${VL.player.epauletteMinRank}</b> ранга. Вы можете только снять погоны.</div>` : `
            <div class="vl-uni-grid">
              ${epList.map(ep => `
                <div class="vl-uni-card ${curEp && curEp.id === ep.id ? 'selected' : ''}" data-pick-ep="${ep.id}">
                  <div>
                    <div style="font-size:11.5px;font-weight:900;color:#fff;">${ep.title}</div>
                    <div style="font-size:9.5px;color:#94a3b8;">Надеть на плечи</div>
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
            <div style="font-weight:900;color:#38bdf8;">ДОСТУП К ВЫДАЧЕ И СМЕНЕ ПОГОН (${org.shortName})</div>
            <div>Минимальный ранг для смены погон: <b style="color:#facc15;">${VL.player.epauletteMinRank} ранг</b></div>
            <input id="vl-ep-rank-slider" type="range" min="1" max="10" value="${VL.player.epauletteMinRank}" style="accent-color:#38bdf8;">
            <div style="font-size:10.5px;color:#94a3b8;">Погоны не привязаны жёстко к рангу — сотрудник носит установленные погоны либо ходит без них.</div>
          </div>
        `;
      }

      uniOverlay.innerHTML = `
        <div class="vl-uni-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:10px;font-weight:900;color:${org.color};letter-spacing:1px;">ТОЛЬКО ГАРДЕРОБ ОРГАНИЗАЦИИ • ${org.shortName.toUpperCase()}</div>
              <div style="font-size:16px;font-weight:900;">${org.title}</div>
            </div>
            <button id="vl-uni-close" style="padding:5px 10px;border-radius:8px;border:1px solid #ef4444;background:#7f1d1d;color:#fff;font-weight:900;cursor:pointer;">✕ [ESC]</button>
          </div>
          ${tabsHtml}
          ${contentHtml}
        </div>
      `;

      bindUniModalEvents(person, fid);
    }
    // 5. ПРИВЯЗКА СОБЫТИЙ ОКНА, ПЛАНШЕТА ФРАКЦИИ, РАДИАЛЬНОГО МЕНЮ (К) И КОМАНД
    function bindUniModalEvents(person, fid) {
      document.getElementById('vl-uni-close').onclick = closeUniModal;
      uniOverlay.querySelectorAll('[data-utab]').forEach(t => {
        t.onclick = () => { activeUniTab = t.dataset.utab; renderUniModal(); };
      });

      uniOverlay.querySelectorAll('[data-pick-uni]').forEach(card => {
        card.onclick = () => {
          const uid = card.dataset.pickUni;
          VL.equipFractionUniformById(uid, person);
          VL.addChatMessage(`${VL.player.name} сменил(а) форму (${person.name}).`, '#d8b4fe');
          renderUniModal();
        };
      });

      const remBtn = document.getElementById('vl-ep-remove-btn');
      if (remBtn) {
        remBtn.onclick = () => {
          person.wornEpaulette = null;
          VL.addChatMessage(`${VL.player.name} снял(а) погоны (${person.name}).`, '#d8b4fe');
          renderUniModal();
        };
      }

      const stToggle = document.getElementById('vl-ep-style-toggle');
      if (stToggle) {
        stToggle.onclick = () => { person.paradeEpaulettes = !person.paradeEpaulettes; renderUniModal(); };
      }

      uniOverlay.querySelectorAll('[data-pick-ep]').forEach(card => {
        card.onclick = () => {
          const found = VL.getFractionEpaulettesList(fid).find(x => x.id === card.dataset.pickEp);
          if (found) {
            person.wornEpaulette = found;
            VL.addChatMessage(`${VL.player.name} выдал(а) погоны: ${found.title} (${person.name}).`, '#4ade80');
            renderUniModal();
          }
        };
      });

      const slider = document.getElementById('vl-ep-rank-slider');
      if (slider) {
        slider.oninput = () => { VL.player.epauletteMinRank = Number(slider.value); renderUniModal(); };
      }
    }

    uniOverlay.addEventListener('click', (e) => { if (e.target === uniOverlay) closeUniModal(); });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && uniOpen) { e.stopImmediatePropagation(); closeUniModal(); }
    }, true);

    // Перехват кнопок в планшете фракции («Сменить форму», «Сменить погоны», «Ранги и форма»)
    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest('button');
      if (!btn) return;
      const txt = btn.textContent.trim();
      if (txt === 'Сменить форму') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (VL.fractionPanel && VL.fractionPanel.isOpen) VL.fractionPanel.close();
        VL.openUniformAndEpaulettesModal('uniform');
      } else if (txt === 'Сменить погоны') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (VL.fractionPanel && VL.fractionPanel.isOpen) VL.fractionPanel.close();
        VL.openUniformAndEpaulettesModal('epaulettes');
      } else if (txt === 'Ранги и форма') {
        const fid = VL.player && VL.player.fraction && VL.player.fraction.id;
        if (fid && VL.fractionUniformCatalog[fid]) {
          const isolated = {};
          VL.fractionUniformCatalog[fid].forEach(u => {
            isolated[u.id] = { label: u.name, topColor: u.top, bottomColor: u.pants, hatColor: u.hat !== 'none' ? '#0f172a' : null, stripeColor: u.stripe || '#38bdf8' };
          });
          VL.uniformPresets = isolated;
        }
      }
    }, true);

    // Интеграция с Радиальным меню (К) и командами чата /dress и /pogon
    if (VL.radial && typeof VL.radial.onAction === 'function') {
      VL.radial.onAction('dress', () => VL.openUniformAndEpaulettesModal('uniform'));
      VL.radial.onAction('epaulettes', () => VL.openUniformAndEpaulettesModal('epaulettes'));
    }

    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('dress', {
        args: [],
        suggestions: () => [],
        desc: 'Открыть гардероб формы своей фракции',
        exec: () => VL.openUniformAndEpaulettesModal('uniform')
      });
      VL.registerChatCommand('pogon', {
        args: [],
        suggestions: () => [],
        desc: 'Управление погонами своей фракции (или снять погоны)',
        exec: () => VL.openUniformAndEpaulettesModal('epaulettes')
      });
    }
  });
})();
