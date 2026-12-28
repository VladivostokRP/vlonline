(function () {
  'use strict';

  VL.registerModule('fraction_panel', function (VL) {
    // Пресеты служебной формы (используются лидером при настройке формы каждого ранга и при смене формы)
    VL.uniformPresets = {
      police_cadet:   { label: 'Форма курсанта / ППС (тёмно-синяя)', topColor: '#1e3a8a', bottomColor: '#0f172a', hatColor: '#1e3a8a', stripeColor: '#ef4444' },
      police_officer: { label: 'Повседневная форма МВД (синяя)',     topColor: '#1d4ed8', bottomColor: '#172554', hatColor: '#1e3a8a', stripeColor: '#ef4444' },
      police_senior:  { label: 'Парадный китель МВД (офицерский)',  topColor: '#0f172a', bottomColor: '#090d16', hatColor: '#0f172a', stripeColor: '#facc15' },
      fsb_operative:  { label: 'Спецформа У-ФСБ (чёрная)',           topColor: '#09090b', bottomColor: '#09090b', hatColor: '#09090b', stripeColor: '#38bdf8' },
      gov_suit:       { label: 'Деловой костюм Правительства',       topColor: '#1e293b', bottomColor: '#0f172a', hatColor: null,      stripeColor: '#fbbf24' },
      army_camo:      { label: 'Полевая форма Армии (олива)',        topColor: '#365314', bottomColor: '#1a2e05', hatColor: '#365314', stripeColor: '#facc15' },
      fsin_guard:     { label: 'Форма ФСИН (серо-синяя)',            topColor: '#334155', bottomColor: '#1e293b', hatColor: '#334155', stripeColor: '#9f1239' },
      ems_doctor:     { label: 'Медицинский халат СМП (белый)',      topColor: '#f8fafc', bottomColor: '#cbd5e1', hatColor: null,      stripeColor: '#ef4444' },
      trk_press:      { label: 'Деловой стиль ТРК (фиолетово-серый)',topColor: '#4c1d95', bottomColor: '#1e1b4b', hatColor: null,      stripeColor: '#c084fc' }
    };

    // Живая база данных организаций Владивостока (редактируется лидером в реальном времени)
    VL.fractionDB = VL.fractionDB || {
      mvd: {
        id: 'mvd',
        title: 'У-МВД РОССИИ ПО Г. ВЛАДИВОСТОК',
        shortName: 'У-МВД',
        budget: 5400000,
        storageOpen: false,
        departments: ['ППС', 'ДПС', 'ОУР', 'СОБР'],
        ranks: [
          { level: 1, title: 'Рядовой полиции',       uniform: 'police_cadet' },
          { level: 2, title: 'Младший сержант',       uniform: 'police_cadet' },
          { level: 3, title: 'Сержант полиции',       uniform: 'police_officer' },
          { level: 4, title: 'Старшина полиции',      uniform: 'police_officer' },
          { level: 5, title: 'Прапорщик полиции',     uniform: 'police_officer' },
          { level: 6, title: 'Младший лейтенант',     uniform: 'police_officer' },
          { level: 7, title: 'Лейтенант полиции',     uniform: 'police_senior' },
          { level: 8, title: 'Капитан полиции',       uniform: 'police_senior' },
          { level: 9, title: 'Полковник полиции',     uniform: 'police_senior' },
          { level: 10, title: 'Генерал-майор полиции',uniform: 'police_senior' }
        ],
        vehicles: [
          { id: 'mvd_vesta',  name: 'Lada Vesta ДПС',       minRank: 1, color: '#f8fafc', stripe: '#2563eb' },
          { id: 'mvd_patrol', name: 'UAZ Patriot ППС',      minRank: 2, color: '#1e3a8a', stripe: '#f8fafc' },
          { id: 'mvd_camry',  name: 'Toyota Camry У-МВД',   minRank: 5, color: '#0f172a', stripe: '#38bdf8' },
          { id: 'mvd_tigr',   name: 'Бронеавтомобиль Тигр', minRank: 8, color: '#18181b', stripe: '#ef4444' }
        ]
      },
      gov: {
        id: 'gov',
        title: 'ПРАВИТЕЛЬСТВО ПРИМОРСКОГО КРАЯ',
        shortName: 'Правительство',
        budget: 12500000,
        storageOpen: true,
        departments: ['Аппарат', 'Охрана (ФСО)', 'Лицензирование', 'Министерство'],
        ranks: [
          { level: 1, title: 'Водитель',           uniform: 'gov_suit' },
          { level: 2, title: 'Охранник',           uniform: 'gov_suit' },
          { level: 3, title: 'Начальник охраны',   uniform: 'gov_suit' },
          { level: 4, title: 'Секретарь',          uniform: 'gov_suit' },
          { level: 5, title: 'Лицензёр',           uniform: 'gov_suit' },
          { level: 6, title: 'Адвокат',            uniform: 'gov_suit' },
          { level: 7, title: 'Депутат',            uniform: 'gov_suit' },
          { level: 8, title: 'Министр',            uniform: 'gov_suit' },
          { level: 9, title: 'Вице-губернатор',    uniform: 'gov_suit' },
          { level: 10, title: 'Губернатор края',   uniform: 'gov_suit' }
        ],
        vehicles: [
          { id: 'gov_camry',  name: 'Toyota Camry Правительство', minRank: 1, color: '#0f172a', stripe: '#fbbf24' },
          { id: 'gov_land',   name: 'Land Cruiser 300 Кортеж',    minRank: 5, color: '#09090b', stripe: '#fbbf24' },
          { id: 'gov_aur',    name: 'Aurus Senat Губернатор',     minRank: 9, color: '#09090b', stripe: '#facc15' }
        ]
      },
      ems: {
        id: 'ems',
        title: 'МИНЗДРАВ • ГОРОДСКАЯ БОЛЬНИЦА СМП',
        shortName: 'Минздрав',
        budget: 4200000,
        storageOpen: true,
        departments: ['СМП', 'Терапия', 'Хирургия', 'Наркология'],
        ranks: [
          { level: 1, title: 'Интерн',             uniform: 'ems_doctor' },
          { level: 2, title: 'Фельдшер СМП',       uniform: 'ems_doctor' },
          { level: 3, title: 'Участковый врач',    uniform: 'ems_doctor' },
          { level: 4, title: 'Терапевт',           uniform: 'ems_doctor' },
          { level: 5, title: 'Нарколог',           uniform: 'ems_doctor' },
          { level: 6, title: 'Хирург',             uniform: 'ems_doctor' },
          { level: 8, title: 'Зав. отделением',    uniform: 'ems_doctor' },
          { level: 9, title: 'Зам. главврача',     uniform: 'ems_doctor' },
          { level: 10, title: 'Главный врач',      uniform: 'ems_doctor' }
        ],
        vehicles: [
          { id: 'ems_gazel', name: 'Карета СМП ГАЗель Next', minRank: 1, color: '#f8fafc', stripe: '#ef4444' },
          { id: 'ems_reanim',name: 'Реанимобиль Mercedes',   minRank: 4, color: '#fef08a', stripe: '#dc2626' }
        ]
      }
    };

    // Получить или создать запись фракции по ID (для ФСБ, Армии, ФСИН, ТРК)
    VL.getFractionConfig = function (fracId) {
      if (!fracId) return null;
      if (!VL.fractionDB[fracId]) {
        const defaults = {
          fsb:  { title: 'У-ФСБ РОССИИ ПО ПРИМОРСКОМУ КРАЮ', shortName: 'У-ФСБ', uniform: 'fsb_operative', veh: 'Чёрный микроавтобус ФСБ' },
          army: { title: 'ВОИНСКАЯ ЧАСТЬ №25108 • ВВО',       shortName: 'Армия', uniform: 'army_camo',     veh: 'КамАЗ Военный' },
          fsin: { title: 'ГУФСИН ПО ПРИМОРСКОМУ КРАЮ',       shortName: 'ФСИН',  uniform: 'fsin_guard',    veh: 'Автозак ФСИН' },
          trk:  { title: 'ТРК «ВЛАДИВОСТОК» • СМИ',          shortName: 'ТРК',   uniform: 'trk_press',     veh: 'Фургон ПТС ТРК' }
        }[fracId] || { title: fracId.toUpperCase(), shortName: fracId, uniform: 'gov_suit', veh: 'Служебный седан' };

        VL.fractionDB[fracId] = {
          id: fracId,
          title: defaults.title,
          shortName: defaults.shortName,
          budget: 5000000,
          storageOpen: false,
          departments: ['Основной отдел', 'Руководство'],
          ranks: [
            { level: 1, title: 'Стажёр / Рядовой', uniform: defaults.uniform },
            { level: 5, title: 'Старший специалист', uniform: defaults.uniform },
            { level: 8, title: 'Начальник отдела', uniform: defaults.uniform },
            { level: 10, title: 'Руководитель организации', uniform: defaults.uniform }
          ],
          vehicles: [
            { id: `${fracId}_veh1`, name: defaults.veh, minRank: 1, color: '#1e293b', stripe: '#38bdf8' }
          ]
        };
      }
      return VL.fractionDB[fracId];
    };

    // Функция автоматического применения формы ранга на живого персонажа (игрока или бота)
    VL.applyFractionUniformToEntity = function (entity, forcedPresetKey = null) {
      if (!entity) return;
      const fr = entity.fraction || {};
      if (!fr.id) {
        // Уволен -> возвращаем гражданскую одежду
        delete entity.fractionUniform;
        if (!entity.isNpc) {
          entity.outfit = Object.assign(entity.outfit || {}, {
            top: 'hoodie_vladivostok_graphite',
            bottom: 'jeans_baggy_navy',
            shoes: 'sneakers_adidas_classic',
            head: null
          });
        }
        return;
      }

      const cfg = VL.getFractionConfig(fr.id);
      const rankObj = cfg.ranks.find(r => r.level === fr.rank) || cfg.ranks[0];
      const presetKey = forcedPresetKey || (rankObj ? rankObj.uniform : 'police_officer');
      const preset = VL.uniformPresets[presetKey] || VL.uniformPresets.police_officer;

      entity.fractionUniform = Object.assign({ key: presetKey }, preset);
      if (rankObj && !forcedPresetKey) {
        fr.rankTitle = rankObj.title;
      }
    };
    // 1. ВИДЖЕТ 2 РЕАЛИСТИЧНЫХ ПОГОН НАД КАРТОЙ В ЛЕВОМ НИЖНЕМ УГЛУ
    const epStyle = document.createElement('style');
    epStyle.textContent = `
      #vl-epaulettes-hud {
        position: absolute; left: 16px; bottom: 168px; z-index: 25;
        display: none; align-items: center; gap: 8px;
        pointer-events: none; transition: opacity 0.25s ease;
      }
      body.mobile-mode #vl-epaulettes-hud { left: 16px; top: 162px; bottom: auto; }
      #vl-epaulettes-hud.visible { display: flex; }

      .vl-ep-board {
        width: 34px; height: 76px; position: relative;
        clip-path: polygon(18% 0%, 82% 0%, 100% 18%, 100% 100%, 0% 100%, 0% 18%);
        background:
          repeating-linear-gradient(45deg, rgba(255,255,255,0.06) 0, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 3px),
          linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
        border: 1.5px solid #facc15;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.65), inset 0 0 8px rgba(250, 204, 21, 0.25);
        display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
        padding-bottom: 6px; box-sizing: border-box;
      }
      .vl-ep-button {
        position: absolute; top: 5px; width: 7px; height: 7px; border-radius: 50%;
        background: radial-gradient(circle at 30% 30%, #fef08a, #ca8a04);
        box-shadow: 0 1px 2px rgba(0,0,0,0.8);
      }
      .vl-ep-stripe {
        width: 78%; height: 4px; margin-bottom: 3px;
        background: linear-gradient(90deg, #ca8a04, #fef08a, #ca8a04);
        border-radius: 1px;
      }
      .vl-ep-star {
        color: #facc15; font-size: 11px; line-height: 1;
        text-shadow: 0 1px 3px rgba(0,0,0,0.9); margin-bottom: 2px;
      }
      .vl-ep-rank-pill {
        padding: 4px 9px; border-radius: 8px;
        background: rgba(15, 23, 42, 0.84); border: 1px solid rgba(250, 204, 21, 0.35);
        backdrop-filter: blur(8px);
        font-size: 10px; font-weight: 800; color: #f8fafc;
        text-shadow: 0 1px 2px rgba(0,0,0,0.85);
      }
    `;
    document.head.appendChild(epStyle);

    const epHud = document.createElement('div');
    epHud.id = 'vl-epaulettes-hud';
    VL.uiLayer.appendChild(epHud);

    function buildSingleEpauletteHtml(rank, stripeColor) {
      let insignia = '';
      if (rank >= 9) {
        // Высший офицерский состав (крупные золотые звёзды)
        const stars = rank >= 10 ? 2 : 1;
        for (let i = 0; i < stars; i++) insignia += '<div class="vl-ep-star" style="font-size:14px;">★</div>';
      } else if (rank >= 6) {
        // Офицерский состав (просвет + звёзды)
        const stars = Math.min(4, rank - 5);
        insignia += `<div style="position:absolute;top:14px;bottom:4px;width:2px;background:${stripeColor};opacity:0.85;"></div>`;
        for (let i = 0; i < stars; i++) insignia += '<div class="vl-ep-star" style="position:relative;z-index:2;">★</div>';
      } else {
        // Рядовой и сержантский состав (лычки)
        const stripes = Math.max(1, rank);
        for (let i = 0; i < stripes; i++) insignia += '<div class="vl-ep-stripe"></div>';
      }
      return `<div class="vl-ep-board"><div class="vl-ep-button"></div>${insignia}</div>`;
    }

    function updateEpaulettesHud() {
      const fr = VL.player.fraction || {};
      if (!fr.id) {
        epHud.classList.remove('visible');
        return;
      }
      epHud.classList.add('visible');
      const sc = (VL.player.fractionUniform && VL.player.fractionUniform.stripeColor) || '#ef4444';
      const boardHtml = buildSingleEpauletteHtml(fr.rank || 1, sc);
      epHud.innerHTML = `
        ${boardHtml}
        ${boardHtml}
        <div class="vl-ep-rank-pill">
          <div style="color:#facc15;font-size:9px;">${fr.name || ''}</div>
          <div>${fr.rankTitle || `Ранг ${fr.rank}`}</div>
        </div>
      `;
    }

    // 2. ОБОРАЧИВАЕМ РЕНДЕР ПЕРСОНАЖА, ЧТОБЫ РИСОВАТЬ СЛУЖЕБНУЮ ФОРМУ И ПОГОНЫ НА ПЛЕЧАХ В РЕАЛЬНОМ ВРЕМЕНИ
    const prevDrawCharForUniform = VL.drawCharacter;
    VL.drawCharacter = function (c, p) {
      if (!p) return;

      // Если на персонаже надета служебная форма фракции — временно подставляем её цвета
      const fu = p.fractionUniform;
      let savedCustomStyle = p.customStyle;
      let tempApplied = false;

      if (fu && p.fraction && p.fraction.id) {
        p.customStyle = {
          topType: 'jacket',
          bottomType: 'pants',
          topColor: fu.topColor,
          bottomColor: fu.bottomColor,
          shoeColor: '#0f172a',
          soleColor: '#1e293b',
          shortSleeve: false,
          hasBeard: false,
          hairStyle: p.gender === 'female' ? 'bun' : 'short',
          hatColor: fu.hatColor || '#0f172a'
        };
        if (fu.hatColor && p.outfit) p.outfit.head = 'cap_black';
        tempApplied = true;
      }

      if (typeof prevDrawCharForUniform === 'function') {
        prevDrawCharForUniform(c, p);
      }

      if (tempApplied) {
        p.customStyle = savedCustomStyle;
      }

      // Отрисовка золотых/серебряных погон прямо на плечах персонажа в мире
      if (p.fraction && p.fraction.id && !p.rpAnim) {
        const scr = VL.worldToScreen(p.x, p.y, p.z || 0);
        const s = scr.scale * 1.18;
        const crouch = p.z > 0.5 ? 0 : (p.crouchBlend || 0);
        const shoulderY = -66 + crouch * 13.6;

        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s, s);
        c.fillStyle = '#0f172a';
        c.strokeStyle = '#facc15';
        c.lineWidth = 1;

        if (p.facing === 'left' || p.facing === 'right') {
          const dir = p.facing === 'left' ? -1 : 1;
          c.beginPath();
          c.roundRect(dir * 1 - 3.5, shoulderY + 1, 7, 3.5, 1);
          c.fill(); c.stroke();
        } else {
          // Левый и правый погон на плечах
          c.beginPath();
          c.roundRect(-14.5, shoulderY + 0.5, 6.5, 3.5, 1);
          c.roundRect(8, shoulderY + 0.5, 6.5, 3.5, 1);
          c.fill(); c.stroke();
        }
        c.restore();
      }
    };
    VL.fractionVehicles = VL.fractionVehicles || [];
    VL.vehiclePlacement = {
      active: false,
      vehConfig: null,
      mouseX: 0,
      mouseY: 0
    };

    VL.startVehicleCursorPlacement = function (vehCfg) {
      if (!vehCfg) return;
      VL.vehiclePlacement.active = true;
      VL.vehiclePlacement.vehConfig = vehCfg;
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`[Автопарк] Выберите курсором место на дороге и нажмите ЛКМ, чтобы поставить «${vehCfg.name}» (ПКМ — отмена).`, '#38bdf8');
      }
    };

    VL.respawnAllFractionVehicles = function () {
      const frId = VL.player.fraction && VL.player.fraction.id;
      const before = VL.fractionVehicles.length;
      VL.fractionVehicles = VL.fractionVehicles.filter(v => v.fractionId !== frId);
      const removed = before - VL.fractionVehicles.length;
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`[Автопарк] Служебный транспорт организации отправлен на парковку (${removed} ед.).`, '#4ade80');
      }
    };

    window.addEventListener('pointermove', (e) => {
      if (!VL.vehiclePlacement.active) return;
      VL.vehiclePlacement.mouseX = e.clientX;
      VL.vehiclePlacement.mouseY = e.clientY;
    });

    window.addEventListener('pointerdown', (e) => {
      if (!VL.vehiclePlacement.active) return;
      if (e.button === 2) {
        e.preventDefault();
        VL.vehiclePlacement.active = false;
        VL.vehiclePlacement.vehConfig = null;
        return;
      }
      if (e.button === 0) {
        e.stopPropagation();
        const cfg = VL.vehiclePlacement.vehConfig;
        VL.vehiclePlacement.active = false;
        VL.vehiclePlacement.vehConfig = null;

        // Переводим экранные координаты курсора в мировые координаты дороги
        const scale = VL.camera.zoom || 1;
        const wx = VL.camera.x + (e.clientX - VL.viewport.width * 0.5) / scale;
        const wy = VL.camera.y + (e.clientY - VL.viewport.height * 0.5) / scale;

        VL.fractionVehicles.push({
          id: cfg.id,
          name: cfg.name,
          fractionId: VL.player.fraction.id,
          color: cfg.color,
          stripe: cfg.stripe,
          x: wx,
          y: wy
        });

        if (typeof VL.addChatMessage === 'function') {
          VL.addChatMessage(`[Автопарк] Служебный автомобиль «${cfg.name}» доставлен в указанную точку.`, '#4ade80');
        }
      }
    }, true);

    // Отрисовка заспавненных фракционных машин и голографического призрака под курсором
    function drawCar25D(c, x, y, color, stripe, label, isGhost = false) {
      const scr = VL.worldToScreen(x, y, 0);
      const s = scr.scale * 1.15;
      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);
      if (isGhost) c.globalAlpha = 0.62;

      // Тень
      c.fillStyle = 'rgba(5, 8, 14, 0.55)';
      c.beginPath(); c.ellipse(0, 6, 68, 22, 0, 0, Math.PI * 2); c.fill();

      // Колёса
      c.fillStyle = '#090d16';
      c.beginPath();
      c.arc(-38, 6, 12, 0, Math.PI * 2);
      c.arc(38, 6, 12, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#94a3b8';
      c.beginPath();
      c.arc(-38, 6, 5.5, 0, Math.PI * 2);
      c.arc(38, 6, 5.5, 0, Math.PI * 2);
      c.fill();

      // Кузов
      c.fillStyle = color;
      c.strokeStyle = isGhost ? '#38bdf8' : '#0f172a';
      c.lineWidth = 1.6;
      c.beginPath();
      c.roundRect(-64, -18, 128, 24, [10, 12, 4, 4]);
      c.fill(); c.stroke();

      // Крыша и стёкла
      c.fillStyle = '#1e293b';
      c.beginPath();
      c.moveTo(-36, -18);
      c.lineTo(-22, -36);
      c.lineTo(24, -36);
      c.lineTo(40, -18);
      c.closePath();
      c.fill(); c.stroke();

      // Ведомственная полоса по борту
      c.fillStyle = stripe;
      c.fillRect(-58, -9, 116, 4.5);

      // Мигалка на крыше
      c.fillStyle = '#38bdf8';
      c.fillRect(-6, -40, 6, 4);
      c.fillStyle = '#ef4444';
      c.fillRect(0, -40, 6, 4);

      if (label) {
        c.fillStyle = '#f8fafc';
        c.font = '800 10px sans-serif';
        c.textAlign = 'center';
        c.fillText(label, 0, -47);
      }
      c.restore();
    }

    VL.registerLayer('entities', (c) => {
      for (let i = 0; i < VL.fractionVehicles.length; i++) {
        const v = VL.fractionVehicles[i];
        drawCar25D(c, v.x, v.y, v.color, v.stripe, v.name, false);
      }

      if (VL.vehiclePlacement.active && VL.vehiclePlacement.vehConfig) {
        const scale = VL.camera.zoom || 1;
        const wx = VL.camera.x + (VL.vehiclePlacement.mouseX - VL.viewport.width * 0.5) / scale;
        const wy = VL.camera.y + (VL.vehiclePlacement.mouseY - VL.viewport.height * 0.5) / scale;
        const cfg = VL.vehiclePlacement.vehConfig;
        drawCar25D(c, wx, wy, cfg.color, cfg.stripe, `ЛКМ: Поставить ${cfg.name}`, true);
      }
    }, 44);
    const fpStyle = document.createElement('style');
    fpStyle.textContent = `
      #vl-fp-overlay {
        position: fixed; inset: 0; z-index: 440;
        display: none; align-items: center; justify-content: center;
        background: rgba(5, 8, 15, 0.78); backdrop-filter: blur(10px);
      }
      #vl-fp-overlay.open { display: flex; }

      .vl-fp-tablet {
        width: 960px; max-width: 96vw; height: 590px; max-height: 92vh;
        border-radius: 18px; padding: 18px 22px; box-sizing: border-box;
        background: linear-gradient(155deg, rgba(19, 25, 38, 0.97), rgba(11, 15, 24, 0.99));
        border: 1.5px solid rgba(56, 189, 248, 0.35);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85);
        display: flex; flex-direction: column; gap: 14px; color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }

      .vl-fp-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .vl-fp-org-title { font-size: 20px; font-weight: 900; letter-spacing: 0.5px; color: #ffffff; }
      .vl-fp-budget-pill {
        padding: 6px 14px; border-radius: 10px;
        background: rgba(6, 78, 59, 0.65); border: 1px solid rgba(52, 211, 153, 0.45);
        color: #4ade80; font-size: 14px; font-weight: 900; font-variant-numeric: tabular-nums;
      }

      .vl-fp-main { flex: 1; display: flex; gap: 16px; min-height: 0; }

      /* Левая колонка (Склад, Автомобили, Меню лидера) */
      .vl-fp-side { width: 215px; display: flex; flex-direction: column; gap: 11px; flex-shrink: 0; }
      .vl-fp-side-card {
        padding: 13px; border-radius: 13px;
        background: rgba(15, 23, 42, 0.82); border: 1px solid rgba(255, 255, 255, 0.1);
        display: flex; flex-direction: column; gap: 8px;
      }
      .vl-fp-btn {
        padding: 8px 11px; border-radius: 8px; border: none;
        font-size: 11.5px; font-weight: 800; cursor: pointer; transition: filter 0.15s;
      }
      .vl-fp-btn:hover { filter: brightness(1.12); }
      .vl-fp-btn.blue   { background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff; }
      .vl-fp-btn.green  { background: linear-gradient(135deg, #10b981, #059669); color: #fff; }
      .vl-fp-btn.red    { background: linear-gradient(135deg, #ef4444, #b91c1c); color: #fff; }
      .vl-fp-btn.amber  { background: linear-gradient(135deg, #f59e0b, #d97706); color: #fff; }
      .vl-fp-btn.purple { background: linear-gradient(135deg, #8b5cf6, #6d28d9); color: #fff; }
      .vl-fp-btn.ghost  { background: rgba(255, 255, 255, 0.09); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.14); }

      /* Центральная таблица живого состава */
      .vl-fp-center {
        flex: 1; display: flex; flex-direction: column; gap: 10px; min-width: 0;
        background: rgba(15, 23, 42, 0.65); border: 1px solid rgba(255, 255, 255, 0.09);
        border-radius: 14px; padding: 12px;
      }
      .vl-fp-search {
        width: 100%; box-sizing: border-box; padding: 8px 12px; border-radius: 9px;
        background: rgba(10, 14, 24, 0.9); border: 1px solid rgba(56, 189, 248, 0.3);
        color: #fff; font-size: 12.5px; outline: none;
      }
      .vl-fp-table-head {
        display: grid; grid-template-columns: 44px 1.6fr 1fr 70px;
        padding: 6px 10px; font-size: 11px; font-weight: 800; color: #94a3b8;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .vl-fp-table-body {
        flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 5px;
      }
      .vl-fp-row {
        display: grid; grid-template-columns: 44px 1.6fr 1fr 70px; align-items: center;
        padding: 8px 10px; border-radius: 9px;
        background: rgba(30, 41, 59, 0.48); border: 1px solid transparent;
        cursor: pointer; transition: background 0.14s, border-color 0.14s; font-size: 12px;
      }
      .vl-fp-row:hover { background: rgba(30, 41, 59, 0.85); }
      .vl-fp-row.selected { border-color: #38bdf8; background: rgba(56, 189, 248, 0.14); }

      /* Нижняя панель действий над выбранным сотрудником */
      .vl-fp-bottom {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.1);
      }
      .vl-fp-actions-grid { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; }
    `;
    document.head.appendChild(fpStyle);

    const fpOverlay = document.createElement('div');
    fpOverlay.id = 'vl-fp-overlay';
    document.body.appendChild(fpOverlay);
    VL.fractionPanel = {
      isOpen: false,
      viewMode: 'members', // 'members' | 'vehicles' | 'leader'
      leaderTab: 'ranks',  // 'ranks' | 'depts' | 'vehicles' | 'perms'
      selectedMemberId: null,
      searchQuery: '',

      open: function () {
        const fr = VL.player.fraction || {};
        if (!fr.id) {
          if (typeof VL.addChatMessage === 'function') {
            VL.addChatMessage('Вы не состоите во фракции', '#ef4444');
          }
          return;
        }
        if (!this.isOpen) {
          this.isOpen = true;
          VL.state.uiFocusCount++;
          fpOverlay.classList.add('open');
        }
        this.viewMode = 'members';
        this.render();
      },

      close: function () {
        if (!this.isOpen) return;
        this.isOpen = false;
        fpOverlay.classList.remove('open');
        fpOverlay.innerHTML = '';
        VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
      },

      // Собираем актуальный живой список всех сотрудников фракции (игрок + все боты в этой фракции)
      getLiveMembers: function (fracId) {
        const list = [];
        if (VL.player.fraction && VL.player.fraction.id === fracId) {
          list.push(VL.player);
        }
        if (Array.isArray(VL.npcs)) {
          VL.npcs.forEach(npc => {
            if (npc.fraction && npc.fraction.id === fracId) list.push(npc);
          });
        }
        return list;
      },

      render: function () {
        const fr = VL.player.fraction || {};
        const cfg = VL.getFractionConfig(fr.id);
        if (!cfg) return;

        const isLeader = (fr.rank || 0) >= 10 || VL.player.role === 'leader';

        if (this.viewMode === 'leader' && isLeader) {
          this.renderLeaderMenu(cfg);
          return;
        }
        if (this.viewMode === 'vehicles') {
          this.renderVehiclesMenu(cfg, fr);
          return;
        }

        const allMembers = this.getLiveMembers(fr.id);
        const q = this.searchQuery.toLowerCase();
        const filtered = allMembers.filter(m =>
          !q ||
          String(m.id).includes(q) ||
          m.name.toLowerCase().includes(q) ||
          (m.fraction.rankTitle || '').toLowerCase().includes(q) ||
          (m.fraction.department || '').toLowerCase().includes(q)
        );

        if (!this.selectedMemberId && filtered.length) {
          this.selectedMemberId = filtered[0].id;
        }
        const selectedEntity = allMembers.find(m => m.id === this.selectedMemberId) || filtered[0] || null;

        const rowsHtml = filtered.map(m => {
          const isSel = selectedEntity && m.id === selectedEntity.id;
          return `
            <div class="vl-fp-row ${isSel ? 'selected' : ''}" data-mid="${m.id}">
              <div style="font-weight:800;color:#94a3b8;">${m.id}</div>
              <div>
                <div style="font-weight:800;color:#f8fafc;">${m.name}</div>
                <div style="font-size:10.5px;color:#38bdf8;">${m.fraction.rankTitle || `Ранг ${m.fraction.rank}`} (${m.fraction.rank} р.)</div>
              </div>
              <div style="font-size:11px;color:#cbd5e1;">
                ${m.fraction.department || 'Без отдела'}${m.fraction.tag ? ` <b style="color:#fbbf24;">[${m.fraction.tag}]</b>` : ''}
              </div>
              <div style="font-weight:800;color:${(m.fraction.warnings || 0) > 0 ? '#f87171' : '#94a3b8'};">
                ${m.fraction.warnings || 0}/3
              </div>
            </div>
          `;
        }).join('');

        fpOverlay.innerHTML = `
          <div class="vl-fp-tablet">
            <div class="vl-fp-header">
              <div>
                <div style="font-size:10px;font-weight:800;color:#38bdf8;letter-spacing:1px;">ПЛАНШЕТ ОРГАНИЗАЦИИ</div>
                <div class="vl-fp-org-title">${cfg.title}</div>
              </div>
              <div style="display:flex;align-items:center;gap:12px;">
                <div class="vl-fp-budget-pill">Бюджет: ${cfg.budget.toLocaleString('ru-RU')} ₽</div>
                <button id="vl-fp-close" class="vl-fp-btn ghost" style="color:#f87171;">✕</button>
              </div>
            </div>

            <div class="vl-fp-main">
              <!-- Левая колонка -->
              <div class="vl-fp-side">
                <div class="vl-fp-side-card">
                  <div style="font-size:12px;font-weight:800;">Склад</div>
                  <div style="font-size:14px;font-weight:900;color:${cfg.storageOpen ? '#4ade80' : '#f87171'};">
                    ${cfg.storageOpen ? 'ОТКРЫТ' : 'ЗАКРЫТ'}
                  </div>
                  <button id="vl-fp-toggle-storage" class="vl-fp-btn ${cfg.storageOpen ? 'red' : 'green'}">
                    ${cfg.storageOpen ? 'Закрыть склад' : 'Открыть склад'}
                  </button>
                </div>

                <div class="vl-fp-side-card">
                  <div style="font-size:12px;font-weight:800;">АВТОМОБИЛИ</div>
                  <div style="font-size:10.5px;color:#94a3b8;">Служебный автопарк организации</div>
                  <button id="vl-fp-open-vehs" class="vl-fp-btn blue">Заспавнить</button>
                  <button id="vl-fp-respawn-vehs" class="vl-fp-btn ghost">Респавн авто</button>
                </div>

                ${isLeader ? `
                  <div class="vl-fp-side-card" style="border-color:rgba(250,204,21,0.4);">
                    <div style="font-size:11px;font-weight:900;color:#facc15;">УПРАВЛЕНИЕ ЛИДЕРА</div>
                    <button id="vl-fp-open-leader" class="vl-fp-btn amber">МЕНЮ ЛИДЕРА</button>
                  </div>
                ` : ''}
              </div>

              <!-- Центральная таблица живого состава -->
              <div class="vl-fp-center">
                <input id="vl-fp-search-inp" class="vl-fp-search" type="text" placeholder="Введите ник, ранг, отдел или ID..." value="${this.searchQuery}">
                <div class="vl-fp-table-head">
                  <span>ID</span>
                  <span>Имя и ранг</span>
                  <span>Отдел / Тэг</span>
                  <span>Выговоры</span>
                </div>
                <div class="vl-fp-table-body">${rowsHtml}</div>
              </div>
            </div>

            <!-- Нижняя панель действий над выбранным сотрудником -->
            <div class="vl-fp-bottom">
              <div style="display:flex;align-items:center;gap:12px;">
                <div style="padding:6px 12px;border-radius:9px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);font-size:12px;font-weight:800;">
                  Всего участников: <span style="color:#38bdf8;">${allMembers.length}</span>
                </div>
                ${selectedEntity ? `
                  <div>
                    <div style="font-size:13px;font-weight:900;color:#fff;">${selectedEntity.name.toUpperCase()}</div>
                    <div style="font-size:10.5px;color:#94a3b8;">${selectedEntity.fraction.rankTitle || ''}</div>
                  </div>
                ` : ''}
              </div>

              ${selectedEntity ? `
                <div class="vl-fp-actions-grid">
                  <button class="vl-fp-btn green"  data-act="rankUp">Повысить ↑</button>
                  <button class="vl-fp-btn amber"  data-act="rankDown">Понизить ↓</button>
                  <button class="vl-fp-btn green"  data-act="unwarn">Снять выговор</button>
                  <button class="vl-fp-btn red"    data-act="warn">Выдать выговор</button>
                  <button class="vl-fp-btn blue"   data-act="uniform">Сменить форму</button>
                  <button class="vl-fp-btn purple" data-act="epaulettes">Сменить погоны</button>
                  <button class="vl-fp-btn ghost"  data-act="tag">Установить тэг / отдел</button>
                  <button class="vl-fp-btn green"  data-act="bonus">Выдать премию</button>
                  <button class="vl-fp-btn red"    data-act="dismiss">Уволить</button>
                </div>
              ` : ''}
            </div>
          </div>
        `;

        this.bindMainEvents(cfg, selectedEntity);
      },

      bindMainEvents: function (cfg, target) {
        document.getElementById('vl-fp-close').onclick = () => this.close();

        const searchInp = document.getElementById('vl-fp-search-inp');
        searchInp.addEventListener('keydown', e => e.stopPropagation());
        searchInp.addEventListener('input', () => {
          this.searchQuery = searchInp.value;
          this.render();
          const newInp = document.getElementById('vl-fp-search-inp');
          if (newInp) { newInp.focus(); newInp.setSelectionRange(newInp.value.length, newInp.value.length); }
        });

        fpOverlay.querySelectorAll('.vl-fp-row').forEach(row => {
          row.onclick = () => {
            this.selectedMemberId = parseInt(row.dataset.mid, 10);
            this.render();
          };
        });

        document.getElementById('vl-fp-toggle-storage').onclick = () => {
          cfg.storageOpen = !cfg.storageOpen;
          VL.addChatMessage(`${VL.player.name} ${cfg.storageOpen ? 'открыл(а)' : 'закрыл(а)'} склад организации.`, '#d8b4fe');
          this.render();
        };

        document.getElementById('vl-fp-open-vehs').onclick = () => {
          this.viewMode = 'vehicles';
          this.render();
        };

        document.getElementById('vl-fp-respawn-vehs').onclick = () => {
          VL.respawnAllFractionVehicles();
        };

        const leaderBtn = document.getElementById('vl-fp-open-leader');
        if (leaderBtn) {
          leaderBtn.onclick = () => {
            this.viewMode = 'leader';
            this.render();
          };
        }

        if (!target) return;
        const dative = VL.toDativeName ? VL.toDativeName(target.name) : target.name;

        fpOverlay.querySelectorAll('[data-act]').forEach(btn => {
          btn.onclick = () => {
            const act = btn.dataset.act;
            const sortedRanks = [...cfg.ranks].sort((a, b) => a.level - b.level);
            const curIdx = sortedRanks.findIndex(r => r.level === target.fraction.rank);

            if (act === 'rankUp') {
              const nextR = sortedRanks[Math.min(sortedRanks.length - 1, (curIdx === -1 ? 0 : curIdx + 1))];
              target.fraction.rank = nextR.level;
              target.fraction.rankTitle = nextR.title;
              VL.applyFractionUniformToEntity(target);
              updateEpaulettesHud();
              VL.addChatMessage(`${VL.player.name} повысил(а) до звания «${nextR.title}» и выдал(а) форму ранга ${dative}.`, '#d8b4fe');
              this.render();
            } else if (act === 'rankDown') {
              const prevR = sortedRanks[Math.max(0, (curIdx <= 0 ? 0 : curIdx - 1))];
              target.fraction.rank = prevR.level;
              target.fraction.rankTitle = prevR.title;
              VL.applyFractionUniformToEntity(target);
              updateEpaulettesHud();
              VL.addChatMessage(`${VL.player.name} понизил(а) до звания «${prevR.title}» и сменил(а) форму ${dative}.`, '#d8b4fe');
              this.render();
            } else if (act === 'warn') {
              target.fraction.warnings = (target.fraction.warnings || 0) + 1;
              VL.addChatMessage(`${VL.player.name} выдал(а) выговор (${target.fraction.warnings}/3) ${dative}.`, '#d8b4fe');
              this.render();
            } else if (act === 'unwarn') {
              target.fraction.warnings = Math.max(0, (target.fraction.warnings || 0) - 1);
              VL.addChatMessage(`${VL.player.name} снял(а) выговор (${target.fraction.warnings}/3) с ${dative}.`, '#d8b4fe');
              this.render();
            } else if (act === 'uniform') {
              const keys = Object.keys(VL.uniformPresets);
              const curK = target.fractionUniform ? target.fractionUniform.key : keys[0];
              const nextK = keys[(keys.indexOf(curK) + 1) % keys.length];
              VL.applyFractionUniformToEntity(target, nextK);
              VL.addChatMessage(`${VL.player.name} выдал(а) комплект «${VL.uniformPresets[nextK].label}» ${dative}.`, '#d8b4fe');
              this.render();
            } else if (act === 'epaulettes') {
              const nextR = sortedRanks[(curIdx + 1) % sortedRanks.length];
              target.fraction.rank = nextR.level;
              target.fraction.rankTitle = nextR.title;
              updateEpaulettesHud();
              VL.addChatMessage(`${VL.player.name} вручил(а) погоны «${nextR.title}» ${dative}.`, '#d8b4fe');
              this.render();
            } else if (act === 'tag') {
              const depts = cfg.departments || ['Основной'];
              const nextDept = depts[(depts.indexOf(target.fraction.department) + 1) % depts.length];
              target.fraction.department = nextDept;
              target.fraction.tag = target.fraction.tag ? '' : 'Сотрудник';
              VL.addChatMessage(`${VL.player.name} перевёл(а) в отдел «${nextDept}» ${dative}.`, '#d8b4fe');
              this.render();
            } else if (act === 'bonus') {
              const sum = 25000;
              if (cfg.budget < sum) return VL.addChatMessage('[Фракция] Недостаточно средств в бюджете организации!', '#f87171');
              cfg.budget -= sum;
              if (target === VL.player) VL.player.cash += sum;
              VL.addChatMessage(`${VL.player.name} выписал(а) премию ${sum.toLocaleString('ru-RU')} ₽ из бюджета организации для ${dative}.`, '#4ade80');
              this.render();
            } else if (act === 'dismiss') {
              target.fraction = { id: null, name: null, rank: 0, rankTitle: '', department: '', tag: '', warnings: 0 };
              target.role = 'citizen';
              VL.applyFractionUniformToEntity(target);
              updateEpaulettesHud();
              VL.addChatMessage(`${VL.player.name} уволил(а) из организации ${dative}.`, '#f87171');
              if (target === VL.player) this.close();
              else { this.selectedMemberId = null; this.render(); }
            }
          };
        });
      },
      // Экран выбора служебного транспорта (доступен по рангу -> спавн курсором мыши)
      renderVehiclesMenu: function (cfg, fr) {
        const myRank = fr.rank || 1;
        const cardsHtml = cfg.vehicles.map((v, i) => {
          const allowed = myRank >= v.minRank;
          const borderCol = allowed ? 'rgba(56,189,248,0.35)' : 'rgba(255,255,255,0.08)';
          const titleCol = allowed ? '#fff' : '#64748b';
          const subCol = allowed ? '#38bdf8' : '#ef4444';
          const btnClass = allowed ? 'blue' : 'ghost';
          const btnAttr = allowed ? '' : 'disabled style="opacity:0.45;cursor:not-allowed;"';
          const btnText = allowed ? 'Выбрать место курсором' : 'Недоступно по рангу';

          return `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:11px;background:rgba(15,23,42,0.85);border:1px solid ${borderCol};">
              <div>
                <div style="font-size:14px;font-weight:800;color:${titleCol};">${v.name}</div>
                <div style="font-size:11px;color:${subCol};">Доступно с ${v.minRank} ранга (ваш ранг: ${myRank})</div>
              </div>
              <button class="vl-fp-btn ${btnClass}" data-spawn-veh="${i}" ${btnAttr}>${btnText}</button>
            </div>
          `;
        }).join('');

        fpOverlay.innerHTML = `
          <div class="vl-fp-tablet" style="width:620px;height:auto;max-height:85vh;">
            <div class="vl-fp-header">
              <div class="vl-fp-org-title" style="font-size:17px;">АВТОПАРК: ${cfg.shortName.toUpperCase()}</div>
              <button id="vl-fp-back-main" class="vl-fp-btn ghost">← Назад</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;overflow-y:auto;">${cardsHtml}</div>
          </div>
        `;

        document.getElementById('vl-fp-back-main').onclick = () => { this.viewMode = 'members'; this.render(); };
        fpOverlay.querySelectorAll('[data-spawn-veh]').forEach(btn => {
          btn.onclick = () => {
            const v = cfg.vehicles[parseInt(btn.dataset.spawnVeh, 10)];
            if (!v || myRank < v.minRank) return;
            this.close();
            VL.startVehicleCursorPlacement(v);
          };
        });
      },

      // Меню лидера (настройка рангов и их форм, отделов, автопарка и бюджета)
      renderLeaderMenu: function (cfg) {
        const presetOptions = (selectedKey) => Object.keys(VL.uniformPresets).map(k =>
          `<option value="${k}" ${k === selectedKey ? 'selected' : ''}>${VL.uniformPresets[k].label}</option>`
        ).join('');

        let tabBody = '';
        if (this.leaderTab === 'ranks') {
          const rankRows = [...cfg.ranks].sort((a, b) => a.level - b.level).map((r, i) => `
            <div style="display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:9px;background:rgba(15,23,42,0.85);">
              <b style="color:#facc15;min-width:34px;">${r.level} р.</b>
              <input data-rtitle="${i}" class="vl-fp-search" style="padding:5px 8px;" value="${r.title}">
              <select data-runiform="${i}" class="vl-fp-search" style="padding:5px 8px;max-width:230px;">${presetOptions(r.uniform)}</select>
              <button data-rdel="${i}" class="vl-fp-btn red" style="padding:5px 9px;">✕</button>
            </div>
          `).join('');

          tabBody = `
            <div style="display:flex;gap:8px;margin-bottom:8px;">
              <input id="vl-ld-new-rnum" class="vl-fp-search" style="width:70px;" type="number" min="1" max="20" placeholder="№">
              <input id="vl-ld-new-rname" class="vl-fp-search" type="text" placeholder="Название нового ранга...">
              <button id="vl-ld-add-rank" class="vl-fp-btn green">+ Добавить ранг</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;flex:1;">${rankRows}</div>
          `;
        } else if (this.leaderTab === 'depts') {
          const deptRows = cfg.departments.map((d, i) => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:9px;background:rgba(15,23,42,0.85);">
              <b>${d}</b>
              <button data-ddel="${i}" class="vl-fp-btn red" style="padding:5px 10px;">Удалить</button>
            </div>
          `).join('');

          tabBody = `
            <div style="display:flex;gap:8px;margin-bottom:8px;">
              <input id="vl-ld-new-dept" class="vl-fp-search" type="text" placeholder="Название нового отдела (например: УСБ)...">
              <button id="vl-ld-add-dept" class="vl-fp-btn green">+ Добавить отдел</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;flex:1;">${deptRows}</div>
          `;
        } else if (this.leaderTab === 'vehicles') {
          const vehRows = cfg.vehicles.map((v, i) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-radius:9px;background:rgba(15,23,42,0.85);">
              <b>${v.name}</b>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="font-size:11px;color:#94a3b8;">Доступ с ранга:</span>
                <input data-vrank="${i}" type="number" min="1" max="15" value="${v.minRank}" class="vl-fp-search" style="width:60px;padding:4px 6px;">
                <button data-vdel="${i}" class="vl-fp-btn red" style="padding:5px 9px;">✕</button>
              </div>
            </div>
          `).join('');

          tabBody = `
            <div style="display:flex;gap:8px;margin-bottom:8px;">
              <input id="vl-ld-new-vname" class="vl-fp-search" type="text" placeholder="Модель служебного авто...">
              <input id="vl-ld-new-vrank" class="vl-fp-search" style="width:90px;" type="number" min="1" max="15" value="1" placeholder="Ранг">
              <button id="vl-ld-add-veh" class="vl-fp-btn green">+ Добавить авто</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;flex:1;">${vehRows}</div>
          `;
        }
        fpOverlay.innerHTML = `
          <div class="vl-fp-tablet">
            <div class="vl-fp-header">
              <div>
                <div style="font-size:10px;font-weight:900;color:#facc15;letter-spacing:1px;">ПАНЕЛЬ УПРАВЛЕНИЯ ЛИДЕРА</div>
                <div class="vl-fp-org-title" style="font-size:17px;">${cfg.title}</div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <input id="vl-ld-budget-inp" class="vl-fp-search" style="width:130px;padding:6px 8px;" type="number" value="${cfg.budget}">
                <button id="vl-ld-save-budget" class="vl-fp-btn green">Сохранить бюджет</button>
                <button id="vl-ld-back" class="vl-fp-btn ghost">← В планшет</button>
              </div>
            </div>

            <div style="display:flex;gap:8px;">
              <button class="vl-fp-btn ${this.leaderTab === 'ranks' ? 'amber' : 'ghost'}" data-ltab="ranks">Ранги и форма</button>
              <button class="vl-fp-btn ${this.leaderTab === 'depts' ? 'amber' : 'ghost'}" data-ltab="depts">Отделы</button>
              <button class="vl-fp-btn ${this.leaderTab === 'vehicles' ? 'amber' : 'ghost'}" data-ltab="vehicles">Автопарк и доступ</button>
            </div>

            <div style="flex:1;display:flex;flex-direction:column;min-height:0;background:rgba(15,23,42,0.6);padding:12px;border-radius:12px;">
              ${tabBody}
            </div>
          </div>
        `;

        fpOverlay.querySelectorAll('input, select').forEach(el => el.addEventListener('keydown', e => e.stopPropagation()));
        document.getElementById('vl-ld-back').onclick = () => { this.viewMode = 'members'; this.render(); };
        document.getElementById('vl-ld-save-budget').onclick = () => {
          cfg.budget = Math.max(0, parseInt(document.getElementById('vl-ld-budget-inp').value, 10) || 0);
          VL.addChatMessage(`[Лидер] Бюджет организации обновлён: ${cfg.budget.toLocaleString('ru-RU')} ₽`, '#4ade80');
        };

        fpOverlay.querySelectorAll('[data-ltab]').forEach(b => {
          b.onclick = () => { this.leaderTab = b.dataset.ltab; this.render(); };
        });

        if (this.leaderTab === 'ranks') {
          document.getElementById('vl-ld-add-rank').onclick = () => {
            const lvl = parseInt(document.getElementById('vl-ld-new-rnum').value, 10) || (cfg.ranks.length + 1);
            const title = document.getElementById('vl-ld-new-rname').value.trim();
            if (!title) return;
            cfg.ranks.push({ level: lvl, title, uniform: cfg.ranks[0] ? cfg.ranks[0].uniform : 'police_officer' });
            this.render();
          };
          fpOverlay.querySelectorAll('[data-rtitle]').forEach(inp => {
            inp.onchange = () => { cfg.ranks[parseInt(inp.dataset.rtitle, 10)].title = inp.value; };
          });
          fpOverlay.querySelectorAll('[data-runiform]').forEach(sel => {
            sel.onchange = () => {
              cfg.ranks[parseInt(sel.dataset.runiform, 10)].uniform = sel.value;
              VL.applyFractionUniformToEntity(VL.player);
            };
          });
          fpOverlay.querySelectorAll('[data-rdel]').forEach(btn => {
            btn.onclick = () => { cfg.ranks.splice(parseInt(btn.dataset.rdel, 10), 1); this.render(); };
          });
        } else if (this.leaderTab === 'depts') {
          document.getElementById('vl-ld-add-dept').onclick = () => {
            const d = document.getElementById('vl-ld-new-dept').value.trim();
            if (!d) return;
            cfg.departments.push(d);
            this.render();
          };
          fpOverlay.querySelectorAll('[data-ddel]').forEach(btn => {
            btn.onclick = () => { cfg.departments.splice(parseInt(btn.dataset.ddel, 10), 1); this.render(); };
          });
        } else if (this.leaderTab === 'vehicles') {
          document.getElementById('vl-ld-add-veh').onclick = () => {
            const name = document.getElementById('vl-ld-new-vname').value.trim();
            const minRank = parseInt(document.getElementById('vl-ld-new-vrank').value, 10) || 1;
            if (!name) return;
            cfg.vehicles.push({ id: `custom_${Date.now()}`, name, minRank, color: '#1e293b', stripe: '#38bdf8' });
            this.render();
          };
          fpOverlay.querySelectorAll('[data-vrank]').forEach(inp => {
            inp.onchange = () => { cfg.vehicles[parseInt(inp.dataset.vrank, 10)].minRank = Math.max(1, parseInt(inp.value, 10) || 1); };
          });
          fpOverlay.querySelectorAll('[data-vdel]').forEach(btn => {
            btn.onclick = () => { cfg.vehicles.splice(parseInt(btn.dataset.vdel, 10), 1); this.render(); };
          });
        }
      }
    };

    // Синхронизируем форму и погоны при изменении фракции игрока (/fraction) или кадровых действиях с ботами
    VL.on('update', () => {
      const fr = VL.player.fraction || {};
      if (fr.id && !VL.player.fractionUniform) {
        VL.applyFractionUniformToEntity(VL.player);
        updateEpaulettesHud();
      } else if (!fr.id && VL.player.fractionUniform) {
        VL.applyFractionUniformToEntity(VL.player);
        updateEpaulettesHud();
      }
      if (Array.isArray(VL.npcs)) {
        for (let i = 0; i < VL.npcs.length; i++) {
          const n = VL.npcs[i];
          if (n.fraction && n.fraction.id && !n.fractionUniform) {
            VL.applyFractionUniformToEntity(n);
          } else if ((!n.fraction || !n.fraction.id) && n.fractionUniform) {
            VL.applyFractionUniformToEntity(n);
          }
        }
      }
    });

    // Подключаем планшет «Фракция» к лепестку «Фракция» в радиальном меню на К
    if (VL.radial && typeof VL.radial.onAction === 'function') {
      VL.radial.onAction('fraction', () => VL.fractionPanel.open());
    }

    fpOverlay.addEventListener('click', (e) => {
      if (e.target === fpOverlay) VL.fractionPanel.close();
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && VL.fractionPanel.isOpen) {
        e.stopImmediatePropagation();
        VL.fractionPanel.close();
      }
    }, true);
  });
})();
