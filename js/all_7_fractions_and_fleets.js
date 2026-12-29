(function () {
  'use strict';

  VL.registerModule('all_7_fractions_and_fleets', function (VL) {
    // 1. ПОЛНЫЙ АВТОПАРК ВСЕХ 7 ФРАКЦИЙ (по всем референсам + лимиты + макс. скорость км/ч)
    VL.allFractionsFleets = {
      gov: [
        { id: 'gov_aurus', name: 'Aurus Senat Limousine', limit: 1, body: 'limo', color: '#090d16', topKmh: 250, accel: 620, beacon: 'single_blue', strobes: true, sgu: true, tint: true, plate: 'А001АА 25' },
        { id: 'gov_sclass', name: 'Mercedes-Benz S-Class W222', limit: 3, body: 'sedan', color: '#090d16', topKmh: 260, accel: 660, beacon: 'single_blue', strobes: true, sgu: true, tint: true, plate: 'А005АА 25' },
        { id: 'gov_lx570', name: 'Lexus LX 570 Кортеж', limit: 2, body: 'suv', color: '#090d16', topKmh: 220, accel: 560, beacon: 'single_blue', strobes: true, sgu: true, tint: true, plate: 'О010ОО 25' },
        { id: 'gov_gle', name: 'Mercedes-Benz GLE Сопровождение', limit: 1, body: 'crossover', color: '#090d16', topKmh: 240, accel: 600, beacon: 'single_blue', strobes: true, sgu: true, tint: true, plate: 'А015АА 25' },
        { id: 'gov_prok_transit', name: 'Ford Transit Прокуратура России', limit: 1, body: 'minibus', color: '#090d16', stripe: '#dc2626', sideText: 'ПРОКУРАТУРА РОССИИ', topKmh: 165, accel: 450, beacon: 'single_blue', strobes: true, sgu: true, tint: true, plate: 'Р001ПК 25' }
      ],
      mvd: [
        { id: 'mvd_granta', name: 'Lada Granta ППС', limit: 2, body: 'sedan', color: '#f8fafc', stripe: '#1d4ed8', sideText: 'ПОЛИЦИЯ', hoodText: 'ППС', topKmh: 110, accel: 310, beacon: 'rb_bar', strobes: true, sgu: true, policePlate: true, plate: 'Р0101 25' },
        { id: 'mvd_octavia', name: 'Skoda Octavia ДПС', limit: 2, body: 'liftback', color: '#f8fafc', stripe: '#1d4ed8', sideText: 'ПОЛИЦИЯ', hoodText: 'ДПС', topKmh: 195, accel: 510, beacon: 'rb_bar', strobes: true, sgu: true, policePlate: true, plate: 'Р0201 25' },
        { id: 'mvd_bmwm5', name: 'BMW M5 F90 ДПС', limit: 2, body: 'sport', color: '#f8fafc', stripe: '#1d4ed8', sideText: 'ПОЛИЦИЯ', hoodText: 'ДПС', topKmh: 280, accel: 760, beacon: 'rb_bar', strobes: true, sgu: true, policePlate: true, plate: 'Т0004 25' },
        { id: 'mvd_patriot', name: 'UAZ Patriot ППС', limit: 1, body: 'g_wagon', color: '#f8fafc', stripe: '#1d4ed8', sideText: 'ПОЛИЦИЯ', hoodText: 'ДПС', topKmh: 155, accel: 420, beacon: 'rb_bar', strobes: true, sgu: true, policePlate: true, plate: 'М0008 25' },
        { id: 'mvd_lc200', name: 'Toyota Land Cruiser 200 ДПС', limit: 1, body: 'suv', color: '#f8fafc', stripe: '#1d4ed8', sideText: 'ПОЛИЦИЯ', hoodText: 'ДПС', topKmh: 225, accel: 580, beacon: 'rb_bar', strobes: true, sgu: true, policePlate: true, plate: 'Т0037 25' },
        { id: 'mvd_tigr', name: 'ГАЗ-2330 «Тигр» ОМОН', limit: 1, body: 'armored', color: '#475569', stripe: '#1d4ed8', sideText: 'ОМОН', hoodText: 'ПОЛИЦИЯ', topKmh: 135, accel: 380, beacon: 'blue_bar', strobes: true, sgu: true, policePlate: true, plate: 'Т1005 25' },
        { id: 'mvd_audir8', name: 'Audi R8 V10 Перехватчик ДПС', limit: 1, body: 'supercar', color: '#f8fafc', stripe: '#1d4ed8', sideText: 'ДПС', hoodText: 'ДПС', topKmh: 320, accel: 920, beacon: 'rb_bar', strobes: true, sgu: true, policePlate: true, plate: 'Р8529 25' },
        { id: 'mvd_rosg_granta', name: 'Lada Granta Росгвардия', limit: 1, body: 'sedan', color: '#cbd5e1', stripe: '#9f1239', sideText: 'РОСГВАРДИЯ', topKmh: 120, accel: 340, beacon: 'blue_bar', strobes: true, sgu: true, plate: '1501 КА 25' },
        { id: 'mvd_rosg_patrol', name: 'Бронеавтомобиль «Патруль» Росгвардия', limit: 1, body: 'armored', color: '#64748b', stripe: '#9f1239', sideText: 'РОСГВАРДИЯ', topKmh: 130, accel: 370, beacon: 'blue_bar', strobes: true, sgu: true, plate: '1505 КА 25' },
        { id: 'mvd_rosg_uaz', name: 'UAZ Patriot Росгвардия', limit: 1, body: 'g_wagon', color: '#f8fafc', stripe: '#9f1239', sideText: 'РОСГВАРДИЯ', topKmh: 155, accel: 430, beacon: 'blue_bar', strobes: true, sgu: true, plate: '1509 КА 25' },
        { id: 'mvd_ural_avtozak', name: 'Автозак Урал-4320 6x6', limit: 1, body: 'truck', color: '#64748b', stripe: '#1d4ed8', sideText: 'ПОЛИЦИЯ', topKmh: 115, accel: 330, beacon: 'blue_bar', strobes: true, sgu: true, policePlate: true, plate: 'А6409 25' },
        { id: 'mvd_moto', name: 'Мотоцикл BMW R1250RT ДПС', limit: 2, body: 'moto', color: '#f8fafc', stripe: '#1d4ed8', sideText: 'ДПС', topKmh: 260, accel: 820, beacon: 'rb_bar', strobes: true, sgu: true, policePlate: true, plate: '0025 25' },
        { id: 'mvd_sk_camry', name: 'Toyota Camry Следственный Комитет', limit: 1, body: 'sedan', color: '#090d16', stripe: '#dc2626', sideText: 'СЛЕДСТВЕННЫЙ КОМИТЕТ', topKmh: 225, accel: 580, beacon: 'blue_bar', strobes: true, sgu: true, tint: true, plate: 'С101КР 25' },
        { id: 'mvd_sk_multivan', name: 'VW Multivan Следственный Комитет', limit: 1, body: 'minibus', color: '#090d16', stripe: '#dc2626', sideText: 'СЛЕДСТВЕННЫЙ КОМИТЕТ', topKmh: 185, accel: 480, beacon: 'blue_bar', strobes: true, sgu: true, tint: true, plate: 'С201КР 25' },
        { id: 'mvd_sk_bmw', name: 'BMW 5-Series F10 Следственный Комитет', limit: 1, body: 'sport', color: '#090d16', stripe: '#dc2626', sideText: 'СЛЕДСТВЕННЫЙ КОМИТЕТ', topKmh: 255, accel: 680, beacon: 'blue_bar', strobes: true, sgu: true, tint: true, plate: 'С301КР 25' }
      ],
      fsb: [
        { id: 'fsb_transit', name: 'Ford Transit ФСБ России', limit: 1, body: 'minibus', color: '#475569', stripe: '#2563eb', sideText: 'ФСБ РОССИИ', topKmh: 155, accel: 440, beacon: 'blue_bar', strobes: true, sgu: true, tint: true, plate: 'Е101КХ 25' },
        { id: 'fsb_octavia', name: 'Skoda Octavia ФСБ России', limit: 4, body: 'liftback', color: '#52525b', stripe: '#2563eb', sideText: 'ФСБ РОССИИ', topKmh: 210, accel: 560, beacon: 'blue_bar', strobes: true, sgu: true, tint: true, plate: 'Е201КХ 25' },
        { id: 'fsb_patriot', name: 'UAZ Patriot ФСБ России', limit: 2, body: 'g_wagon', color: '#090d16', stripe: '#0284c7', sideText: 'ФСБ РОССИИ', topKmh: 160, accel: 450, beacon: 'blue_bar', strobes: true, sgu: true, tint: true, plate: '2030 УС 25' },
        { id: 'fsb_multivan', name: 'VW Multivan ФСБ России', limit: 1, body: 'minibus', color: '#1e241b', stripe: '#2563eb', sideText: 'ФСБ РОССИИ', topKmh: 185, accel: 490, beacon: 'rb_bar', strobes: true, sgu: true, tint: true, plate: '5280 ТО 25' },
        { id: 'fsb_camry', name: 'Toyota Camry V70 ФСБ', limit: 2, body: 'sedan', color: '#090d16', stripe: '#dc2626', sideText: 'ФСБ РОССИИ', topKmh: 235, accel: 610, beacon: 'blue_bar', strobes: true, sgu: true, tint: true, plate: 'Е301КХ 25' },
        { id: 'fsb_explorer', name: 'Ford Explorer ФСБ России', limit: 2, body: 'suv', color: '#090d16', stripe: '#dc2626', sideText: 'ФСБ РОССИИ', topKmh: 225, accel: 590, beacon: 'rb_bar', strobes: true, sgu: true, tint: true, plate: 'Е401КХ 25' },
        { id: 'fsb_aurus', name: 'Aurus Komendant ФСБ', limit: 1, body: 'suv', color: '#090d16', stripe: null, sideText: '', topKmh: 250, accel: 660, beacon: 'rb_bar', strobes: true, sgu: true, tint: true, plate: 'Е001КХ 25' },
        { id: 'fsb_sk_camry', name: 'Toyota Camry Следственный Комитет', limit: 1, body: 'sedan', color: '#090d16', stripe: '#dc2626', sideText: 'СЛЕДСТВЕННЫЙ КОМИТЕТ', topKmh: 225, accel: 580, beacon: 'blue_bar', strobes: true, sgu: true, tint: true, plate: 'С102КР 25' },
        { id: 'fsb_sk_multivan', name: 'VW Multivan Следственный Комитет', limit: 1, body: 'minibus', color: '#090d16', stripe: '#dc2626', sideText: 'СЛЕДСТВЕННЫЙ КОМИТЕТ', topKmh: 185, accel: 480, beacon: 'blue_bar', strobes: true, sgu: true, tint: true, plate: 'С202КР 25' },
        { id: 'fsb_sk_bmw', name: 'BMW 5-Series F10 Следственный Комитет', limit: 1, body: 'sport', color: '#090d16', stripe: '#dc2626', sideText: 'СЛЕДСТВЕННЫЙ КОМИТЕТ', topKmh: 255, accel: 680, beacon: 'blue_bar', strobes: true, sgu: true, tint: true, plate: 'С302КР 25' }
      ]
    };
    // 2. АВТОПАРКИ ФСИН, МЗ, ТРК И АРМИИ + ПОДКЛЮЧЕНИЕ В /car И ПЛАНШЕТ ФРАКЦИЙ
    VL.allFractionsFleets.fsin = [
      { id: 'fsin_kamaz', name: 'Автозак КамАЗ-43118 ФСИН', limit: 3, body: 'truck', color: '#f8fafc', stripe: '#10b981', sideText: 'ФСИН РОССИИ', topKmh: 115, accel: 330, beacon: 'blue_bar', strobes: false, sgu: true, plate: 'С101УФ 25' },
      { id: 'fsin_granta', name: 'Lada Granta ФСИН России', limit: 3, body: 'sedan', color: '#f8fafc', stripe: '#10b981', sideText: 'ФСИН РОССИИ', topKmh: 115, accel: 320, beacon: 'blue_bar', strobes: false, sgu: true, plate: 'С201УФ 25' },
      { id: 'fsin_gaz3309', name: 'Автозак ГАЗ-3309 ФСИН', limit: 2, body: 'truck_2axle', color: '#f8fafc', stripe: '#10b981', sideText: 'ФСИН РОССИИ', topKmh: 110, accel: 310, beacon: 'blue_bar', strobes: false, sgu: true, plate: 'В916КХ 25' },
      { id: 'fsin_gazel', name: 'ГАЗель ФСИН России', limit: 2, body: 'minibus', color: '#f8fafc', stripe: '#10b981', sideText: 'ФСИН РОССИИ', topKmh: 135, accel: 380, beacon: 'blue_bar', strobes: false, sgu: true, plate: 'С301УФ 25' },
      { id: 'fsin_lc200', name: 'Toyota Land Cruiser 200 ФСИН', limit: 1, body: 'suv', color: '#f8fafc', stripe: '#10b981', sideText: 'ФСИН РОССИИ', topKmh: 220, accel: 570, beacon: 'blue_bar', strobes: false, sgu: true, plate: 'С001УФ 25' },
      { id: 'fsin_patriot', name: 'UAZ Patriot ФСИН России', limit: 2, body: 'g_wagon', color: '#f8fafc', stripe: '#10b981', sideText: 'ФСИН РОССИИ', topKmh: 155, accel: 420, beacon: 'blue_bar', strobes: false, sgu: true, plate: 'С401УФ 25' }
    ];

    VL.allFractionsFleets.ems = [
      { id: 'ems_sprinter', name: 'Mercedes-Benz Sprinter СМП 103', limit: 3, body: 'minibus', color: '#f8fafc', stripe: '#dc2626', sideText: '103 • СКОРАЯ ПОМОЩЬ', isMedical: true, topKmh: 155, accel: 430, beacon: 'blue_bar', rearBeacon: true, strobes: false, sgu: true, plate: 'М103МП 25' },
      { id: 'ems_gazel_reanim', name: 'ГАЗель Next Реанимобиль', limit: 3, body: 'minibus', color: '#facc15', stripe: '#dc2626', sideText: 'РЕАНИМАЦИЯ', isMedical: true, topKmh: 145, accel: 400, beacon: 'blue_bar', rearBeacon: true, strobes: false, sgu: true, plate: 'М003МП 25' },
      { id: 'ems_audia6', name: 'Audi A6 Медслужба 03', limit: 2, body: 'sport', color: '#f8fafc', stripe: '#dc2626', sideText: 'МЕДСЛУЖБА 03', isMedical: true, topKmh: 255, accel: 670, beacon: 'blue_bar', rearBeacon: true, strobes: false, sgu: true, plate: 'М030МП 25' },
      { id: 'ems_minivan', name: 'Микроавтобус Медслужба M7', limit: 1, body: 'minibus', color: '#f8fafc', stripe: '#dc2626', sideText: 'МЕДСЛУЖБА', isMedical: true, topKmh: 165, accel: 450, beacon: 'blue_bar', rearBeacon: true, strobes: false, sgu: true, plate: 'М070МП 25' },
      { id: 'ems_buhanka', name: 'УАЗ-452 «Буханка» СМП', limit: 2, body: 'buhanka', color: '#f8fafc', stripe: '#dc2626', sideText: 'СКОРАЯ ПОМОЩЬ', isMedical: true, topKmh: 115, accel: 310, beacon: 'blue_bar', rearBeacon: true, strobes: false, sgu: true, plate: 'М452МП 25' },
      { id: 'ems_niva', name: 'Lada Niva Travel Медслужба', limit: 2, body: 'crossover', color: '#f8fafc', stripe: '#dc2626', sideText: 'МЕДСЛУЖБА', isMedical: true, topKmh: 140, accel: 390, beacon: 'blue_bar', rearBeacon: true, strobes: false, sgu: true, plate: 'М212МП 25' },
      { id: 'ems_aurus', name: 'Aurus Komendant СМП', limit: 1, body: 'suv', color: '#f8fafc', stripe: '#dc2626', sideText: 'МЕДСЛУЖБА', isMedical: true, topKmh: 240, accel: 630, beacon: 'blue_bar', rearBeacon: true, strobes: false, sgu: true, plate: 'М001МП 25' }
    ];

    VL.allFractionsFleets.trk = [
      { id: 'trk_transit', name: 'Ford Transit «Новостная сеть»', limit: 3, body: 'minibus', color: '#1d4ed8', stripe: '#dc2626', sideText: 'НОВОСТНАЯ СЕТЬ', hasSatellite: true, topKmh: 155, accel: 430, beacon: 'none', strobes: false, sgu: false, plate: 'Т101РК 25' },
      { id: 'trk_cybertruck', name: 'Tesla Cybertruck «Новостная сеть»', limit: 1, body: 'cybertruck', color: '#1e3a8a', stripe: '#dc2626', sideText: 'НОВОСТНАЯ СЕТЬ', topKmh: 230, accel: 740, beacon: 'none', strobes: false, sgu: false, plate: 'Т001РК 25' }
    ];

    VL.allFractionsFleets.army = [
      { id: 'army_vai_uaz', name: 'UAZ Patriot Военная Полиция', limit: 2, body: 'g_wagon', color: '#3f4d34', stripe: '#dc2626', sideText: 'ВОЕННАЯ ПОЛИЦИЯ', topKmh: 160, accel: 440, beacon: 'rb_bar', strobes: true, sgu: true, plate: '2501 ВА 25' },
      { id: 'army_vai_tigr', name: 'ГАЗ «Тигр» Военная Полиция', limit: 2, body: 'armored', color: '#3f4d34', stripe: '#dc2626', sideText: 'ПОЛИЦИЯ • ВАИ', topKmh: 140, accel: 390, beacon: 'rb_bar', strobes: true, sgu: true, plate: '2505 ВА 25' },
      { id: 'army_kamaz', name: 'КамАЗ-5350 Армейский 6x6', limit: 3, body: 'truck', color: '#3f4d34', stripe: null, sideText: 'ВВО', topKmh: 120, accel: 340, beacon: 'none', strobes: false, sgu: false, plate: '2510 МО 25' },
      { id: 'army_tigr_desert', name: 'Бронеавтомобиль «Тигр-М»', limit: 2, body: 'armored', color: '#857756', stripe: null, sideText: 'ВС РФ', topKmh: 145, accel: 410, beacon: 'none', strobes: false, sgu: false, plate: '2520 МО 25' },
      { id: 'army_paz', name: 'Автобус ПАЗ-3205 Армейский', limit: 1, body: 'bus', color: '#3f4d34', stripe: null, sideText: 'ВВО', topKmh: 110, accel: 300, beacon: 'none', strobes: false, sgu: false, plate: '3133 МО 25' },
      { id: 'army_t34', name: 'Танк Т-34-85 (Боевой / Парадный)', limit: 3, body: 'tank', color: '#36452b', stripe: null, sideText: 'ГВАРДИЯ', topKmh: 75, accel: 250, beacon: 'none', strobes: false, sgu: false, plate: 'Т-34 ВВО' }
    ];

    // Подключаем автопарки во все 7 фракций (VL.fractionDB) и одновременно регистрируем КАЖДУЮ машину в /car
    VL.vehicleCatalog = VL.vehicleCatalog || {};
    Object.keys(VL.allFractionsFleets).forEach(fid => {
      const fleet = VL.allFractionsFleets[fid];
      if (VL.fractionDB && VL.fractionDB[fid]) {
        VL.fractionDB[fid].vehicles = fleet.map(v => Object.assign({}, v, { minRank: 1, fractionId: fid }));
      }
      fleet.forEach(item => {
        VL.vehicleCatalog[item.id] = Object.assign({}, item, {
          modelKey: item.id,
          fractionId: fid,
          maxSpeed: Math.round(item.topKmh / 0.36), // Конвертируем честные км/ч в внутреннюю скорость
          isService: !!item.sgu,
          hasLightbar: item.beacon && item.beacon !== 'none',
          hasGrilleStrobes: !!item.strobes
        });
      });
    });

    // Перехватываем спавн авто из планшета фракции с проверкой лимита количества (1 / 2 / 3 / 4 шт.)
    const origStartPlace = VL.startVehicleCursorPlacement;
    VL.startVehicleCursorPlacement = function (vehCfg) {
      if (!vehCfg) return;
      const catalogItem = VL.vehicleCatalog[vehCfg.id] || vehCfg;
      const merged = Object.assign({}, catalogItem, vehCfg, {
        maxSpeed: Math.round((catalogItem.topKmh || vehCfg.topKmh || 195) / 0.36),
        accel: catalogItem.accel || vehCfg.accel || 500,
        isService: !!catalogItem.sgu,
        hasLightbar: catalogItem.beacon && catalogItem.beacon !== 'none',
        hasGrilleStrobes: !!catalogItem.strobes,
        tuning: Object.assign({ nitro: false, subwoofer: false, neon: false, airRide: false, sgu: !!catalogItem.sgu }, vehCfg.tuning || {})
      });

      // Если спавн из планшета фракции — проверяем лимит одновременных машин этой модели
      if (!vehCfg.isCommandCar && merged.limit) {
        const activeCount = (VL.fractionVehicles || []).filter(v => v.id === merged.id).length;
        if (activeCount >= merged.limit) {
          return VL.addChatMessage(`[Автопарк] Достигнут лимит модели «${merged.name}» на линии (${activeCount}/${merged.limit} шт.).`, '#f59e0b');
        }
      }

      if (typeof origStartPlace === 'function') {
        origStartPlace.call(this, merged);
      }
    };

    // Обновляем /car, чтобы можно было заспавнить любую из 55+ машин по ID
    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('car', {
        args: ['[id_машины]'],
        suggestions: () => Object.keys(VL.vehicleCatalog),
        desc: 'Выдать любой автомобиль из базы (mvd_audir8, army_t34, trk_cybertruck, gov_aurus, ems_sprinter...)',
        exec: (args) => {
          const key = (args[0] || '').toLowerCase();
          const cfg = VL.vehicleCatalog[key];
          if (!cfg) {
            return VL.addChatMessage(`[Авто] Модель не найдена. Примеры: mvd_audir8, mvd_moto, army_t34, army_paz, trk_cybertruck, gov_aurus, ems_sprinter`, '#f87171');
          }
          VL.startVehicleCursorPlacement(Object.assign({}, cfg, {
            uid: `veh_${Date.now()}_${Math.floor(Math.random() * 999)}`,
            modelKey: cfg.id,
            isCommandCar: true
          }));
        }
      });
    }
    // 3. ВЫСОКОДЕТАЛИЗИРОВАННЫЙ HD 2.5D-РЕНДЕР СПЕЦТЕХНИКИ (Танк Т-34, Мотоцикл ДПС, Cybertruck, ПАЗ)
    function drawSpecialVehiclesHD(c, v, t) {
      const scr = VL.worldToScreen(v.x, v.y, 0);
      const s = scr.scale * 1.22;
      const dir = v.dir || 1;
      const body = v.body || v.bodyStyle || 'sedan';

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s * dir, s);

      // Мягкая тень под днищем
      const shW = body === 'moto' ? 48 : (body === 'tank' ? 98 : 88);
      const shGrad = c.createRadialGradient(0, 6, 8, 0, 6, shW);
      shGrad.addColorStop(0, 'rgba(3, 6, 12, 0.85)');
      shGrad.addColorStop(1, 'rgba(3, 6, 12, 0)');
      c.fillStyle = shGrad;
      c.beginPath(); c.ellipse(0, 7, shW, 24, 0, 0, Math.PI * 2); c.fill();

      // А. ТАНК Т-34-85 (Фото 10 Армии: гусеничная лента с катками, наклонная броня, башня с длинной пушкой)
      if (body === 'tank') {
        // Гусеничная рама и 5 опорных катков
        c.fillStyle = '#18181b';
        c.beginPath(); c.roundRect(-78, -11, 156, 22, 10); c.fill();
        c.strokeStyle = '#3f3f46'; c.lineWidth = 1.5; c.stroke();
        for (let kx = -56; kx <= 56; kx += 28) {
          c.fillStyle = '#36452b';
          c.beginPath(); c.arc(kx, 1, 9.5, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#18181b';
          c.beginPath(); c.arc(kx, 1, 3.5, 0, Math.PI * 2); c.fill();
        }
        // Наклонный бронекорпус Т-34
        const hullGrad = c.createLinearGradient(0, -28, 0, -8);
        hullGrad.addColorStop(0, '#5a7048'); hullGrad.addColorStop(1, '#283320');
        c.fillStyle = hullGrad;
        c.beginPath();
        c.moveTo(-76, -10); c.lineTo(-64, -27); c.lineTo(54, -27); c.lineTo(80, -10);
        c.closePath(); c.fill(); c.strokeStyle = '#090d16'; c.stroke();

        // Башня и длинное орудие 85-мм
        c.fillStyle = '#3f4d34';
        c.beginPath();
        c.moveTo(-26, -27); c.lineTo(-18, -46); c.lineTo(24, -46); c.lineTo(34, -27);
        c.closePath(); c.fill(); c.stroke();
        // Ствол пушки
        c.fillStyle = '#283320';
        c.fillRect(30, -39, 68, 5);
        c.fillRect(92, -40.5, 8, 8);
        // Красная гвардейская звезда на башне
        c.fillStyle = '#dc2626';
        c.beginPath(); c.arc(4, -36, 4.5, 0, Math.PI * 2); c.fill();
        c.restore();
        return;
      }

      // Б. ПАТРУЛЬНЫЙ МОТОЦИКЛ BMW R1250RT ДПС (Фото 4: обтекатель, ветровик, кофры, маячок на штанге)
      if (body === 'moto') {
        // Колёса
        [-32, 32].forEach(wx => {
          c.fillStyle = '#090d16'; c.beginPath(); c.arc(wx, 5, 13, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#cbd5e1'; c.beginPath(); c.arc(wx, 5, 7.5, 0, Math.PI * 2); c.fill();
        });
        // Рама, двигатель и бело-синий обтекатель
        c.fillStyle = '#1e293b'; c.fillRect(-20, -14, 42, 14);
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.moveTo(-36, -12); c.lineTo(-14, -22); c.lineTo(14, -26); c.lineTo(34, -12); c.lineTo(22, -2); c.lineTo(-32, -4);
        c.closePath(); c.fill(); c.strokeStyle = '#0f172a'; c.stroke();
        // Синяя полоса ДПС и боковой кофр
        c.fillStyle = '#1d4ed8';
        c.fillRect(-32, -13, 56, 4);
        // Прозрачное ветровое стекло
        c.fillStyle = 'rgba(186, 230, 253, 0.55)';
        c.beginPath(); c.moveTo(12, -26); c.lineTo(20, -39); c.lineTo(25, -24); c.closePath(); c.fill();
        // Задняя штанга с проблесковым маячком
        c.strokeStyle = '#94a3b8'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-34, -14); c.lineTo(-34, -38); c.stroke();
        const pulse = Math.sin(t * 16) > 0;
        c.fillStyle = (v.lightbarOn && pulse) ? '#38bdf8' : '#ef4444';
        c.beginPath(); c.arc(-34, -40, 3.5, 0, Math.PI * 2); c.fill();
        c.restore();
        return;
      }

      // В. TESLA CYBERTRUCK ТРК (Фото 3: рубленый треугольный кузов + передняя LED-линия)
      if (body === 'cybertruck') {
        const cbGrad = c.createLinearGradient(0, -44, 0, 2);
        cbGrad.addColorStop(0, '#3b82f6'); cbGrad.addColorStop(0.5, '#1e3a8a'); cbGrad.addColorStop(1, '#090d16');
        c.fillStyle = cbGrad;
        c.beginPath();
        c.moveTo(-78, 2); c.lineTo(-76, -24); c.lineTo(-6, -46); c.lineTo(76, -21); c.lineTo(78, 2);
        c.closePath(); c.fill(); c.strokeStyle = '#090d16'; c.lineWidth = 1.6; c.stroke();
        // Сплошная тонированная крыша-стекло
        c.fillStyle = '#090d16';
        c.beginPath(); c.moveTo(-36, -25); c.lineTo(-6, -43); c.lineTo(44, -24); c.closePath(); c.fill();
        // Передняя световая полоса LED
        c.fillStyle = '#e0f2fe';
        c.fillRect(72, -21, 5, 3);
        // Колёса
        [-48, 48].forEach(wx => {
          c.fillStyle = '#090d16'; c.beginPath(); c.arc(wx, 5, 14.5, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#334155'; c.beginPath(); c.arc(wx, 5, 8.5, 0, Math.PI * 2); c.fill();
        });
        c.restore();
        return;
      }

      // Г. АВТОБУС ПАЗ-3205 АРМЕЙСКИЙ (Фото 9: высокий кузов хаки с панорамным остеклением)
      if (body === 'bus') {
        c.fillStyle = v.color || '#3f4d34';
        c.beginPath(); c.roundRect(-84, -48, 168, 50, [8, 12, 3, 3]); c.fill(); c.strokeStyle = '#090d16'; c.stroke();
        c.fillStyle = '#0f172a';
        for (let wx = -74; wx <= 54; wx += 26) {
          c.beginPath(); c.roundRect(wx, -42, 21, 18, 3); c.fill();
        }
        [-52, 52].forEach(wx => {
          c.fillStyle = '#090d16'; c.beginPath(); c.arc(wx, 5, 14.5, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#64748b'; c.beginPath(); c.arc(wx, 5, 8, 0, Math.PI * 2); c.fill();
        });
        c.restore();
      }
    }
    // 4. HD 2.5D-РЕНДЕР ВСЕХ ОСНОВНЫХ КУЗОВОВ, ЛИВРЕЙ, МИГАЛОК И МЯГКОГО СВЕТА ФАР
    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => ![44, 45, 46, 46.5, 46.8].includes(l.priority));
    }

    function drawAllVehiclesHD(c, v) {
      const body = v.body || v.bodyStyle || 'sedan';
      const t = VL.time ? VL.time.elapsed : 0;
      const scr = VL.worldToScreen(v.x, v.y, 0);
      const s = scr.scale * 1.22;
      const dir = v.dir || 1;
      const airOffset = (v.airRideLevel || 0) * -4.5;

      // 1. Мягкий многослойный конус света фар на асфальте
      if (v.engineOn && v.lightsMode > 0) {
        const noseX = body === 'moto' ? 34 : 76;
        const beamLen = v.lightsMode === 2 ? 195 : 115;
        const spread = v.lightsMode === 2 ? 42 : 26;
        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s * dir, s);
        const bGrad = c.createLinearGradient(noseX, 0, noseX + beamLen, 0);
        bGrad.addColorStop(0, v.lightsMode === 2 ? 'rgba(224, 242, 254, 0.55)' : 'rgba(254, 249, 195, 0.38)');
        bGrad.addColorStop(0.6, 'rgba(224, 242, 254, 0.14)');
        bGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
        c.fillStyle = bGrad;
        c.beginPath();
        c.moveTo(noseX, -9); c.lineTo(noseX + beamLen, -spread);
        c.lineTo(noseX + beamLen, spread * 0.85); c.lineTo(noseX, 4);
        c.closePath(); c.fill();
        c.restore();
      }

      // 2. Мягкие отблески проблесковых маячков на асфальте
      if (v.lightbarOn || v.grilleStrobesOn) {
        const pulse = Math.sin(t * 16) > 0;
        const isRedBlue = v.beacon === 'rb_bar';
        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s * dir, s);
        const gCol = (isRedBlue && !pulse) ? 'rgba(239, 68, 68, 0.42)' : 'rgba(56, 189, 248, 0.42)';
        const rGrad = c.createRadialGradient(pulse ? -18 : 22, 10, 4, pulse ? -18 : 22, 10, 95);
        rGrad.addColorStop(0, gCol); rGrad.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = rGrad;
        c.beginPath(); c.ellipse(pulse ? -18 : 22, 10, 95, 32, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }

      // Спецтехника (Танк, Мотоцикл, Cybertruck, Автобус)
      if (['tank', 'moto', 'cybertruck', 'bus'].includes(body)) {
        drawSpecialVehiclesHD(c, v, t);
        drawPlateOnly(c, scr, s, v, -56 + airOffset);
        return;
      }

      const isTruck = body === 'truck' || body === 'truck_2axle' || body === 'truck_army';
      const isVan = body === 'minibus' || body === 'buhanka';
      const isLimo = body === 'limo' || body === 'luxury_sedan' || body === 'maybach';
      const isSuv = body === 'suv' || body === 'suv_lux' || body === 'g_wagon' || body === 'crossover' || body === 'armored';

      const len = isTruck ? 186 : (isLimo ? 182 : (isVan ? 164 : (isSuv ? 158 : 152)));
      const halfL = len * 0.5;
      const bodyH = isTruck ? 30 : (isVan ? 34 : (isSuv ? 28 : 23));
      const roofH = isTruck ? 26 : (isVan ? 14 : (isSuv ? 21 : 16));

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s * dir, s);

      // Тень и неон
      const shGrad = c.createRadialGradient(0, 6, 12, 0, 6, halfL + 18);
      shGrad.addColorStop(0, 'rgba(3, 6, 12, 0.84)'); shGrad.addColorStop(1, 'rgba(3, 6, 12, 0)');
      c.fillStyle = shGrad;
      c.beginPath(); c.ellipse(0, 7, halfL + 16, 25, 0, 0, Math.PI * 2); c.fill();

      c.save();
      c.translate(0, airOffset);

      // Металлический градиент кузова
      const baseCol = v.color || '#1e293b';
      const cGrad = c.createLinearGradient(0, -bodyH - roofH, 0, 4);
      cGrad.addColorStop(0, '#e2e8f0');
      cGrad.addColorStop(0.22, baseCol);
      cGrad.addColorStop(0.82, baseCol);
      cGrad.addColorStop(1, '#090d16');
      c.fillStyle = cGrad;
      c.strokeStyle = '#090d16';
      c.lineWidth = 1.6;

      if (isVan) {
        // МИКРОАВТОБУС (СМП 103, ТРК, ФСБ, Прокуратура, Буханка): покатый капот, 2 оси, окна салона
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 3, -bodyH - roofH + 4);
        c.quadraticCurveTo(-halfL + 4, -bodyH - roofH, -halfL + 12, -bodyH - roofH);
        c.lineTo(halfL - 36, -bodyH - roofH);
        c.lineTo(halfL - 18, -bodyH + 2);
        c.lineTo(halfL - 2, -bodyH + 6);
        c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        // Остекление микроавтобуса (глухая тонировка для ФСБ/Прокуратуры)
        c.fillStyle = v.tint ? '#05080f' : '#0f172a';
        c.beginPath();
        c.moveTo(halfL - 34, -bodyH - roofH + 5);
        c.lineTo(halfL - 20, -bodyH + 1);
        c.lineTo(halfL - 34, -bodyH + 1);
        c.closePath(); c.fill();
        c.fillRect(-halfL + 12, -bodyH - roofH + 5, len - 54, 15);

        // Спутниковая тарелка на крыше фургона ТРК
        if (v.hasSatellite) {
          c.fillStyle = '#f8fafc'; c.strokeStyle = '#334155';
          c.beginPath(); c.ellipse(-18, -bodyH - roofH - 4, 12, 4, -0.25, 0, Math.PI * 2); c.fill(); c.stroke();
        }
      } else if (isTruck) {
        // ГРУЗОВИКИ И АВТОЗАКИ (КамАЗ 6х6, Урал, ГАЗ-3309)
        c.fillStyle = '#18181b'; c.fillRect(-halfL + 6, -7, len - 14, 7);
        c.fillStyle = cGrad;
        c.beginPath();
        c.moveTo(halfL - 54, -6); c.lineTo(halfL - 54, -bodyH - roofH);
        c.lineTo(halfL - 14, -bodyH - roofH); c.lineTo(halfL - 2, -bodyH + 5); c.lineTo(halfL, -6);
        c.closePath(); c.fill(); c.stroke();
        // Кунг / тент
        c.fillStyle = v.secondaryColor || baseCol;
        c.beginPath(); c.roundRect(-halfL + 2, -bodyH - roofH - 2, len - 60, bodyH + roofH - 6, 4); c.fill(); c.stroke();
      } else if (body === 'armored') {
        // БРОНЕАВТОМОБИЛИ «ТИГР» ОМОН / ВАИ / ПАТРУЛЬ
        c.beginPath();
        c.moveTo(-halfL + 4, 2); c.lineTo(-halfL + 8, -bodyH - roofH + 2);
        c.lineTo(halfL - 38, -bodyH - roofH + 2); c.lineTo(halfL - 24, -bodyH);
        c.lineTo(halfL, -bodyH + 2); c.lineTo(halfL + 2, 2);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#090d16';
        c.fillRect(-halfL + 16, -bodyH - roofH + 6, 22, 11);
        c.fillRect(-halfL + 44, -bodyH - roofH + 6, 24, 11);
        c.fillRect(-halfL + 74, -bodyH - roofH + 6, 20, 11);
      } else {
        // ЛЕГКОВЫЕ, СУПЕРКАРЫ (Audi R8 ДПС), ЛИМУЗИНЫ AURUS И ВНЕДОРОЖНИКИ
        const roofBack = isSuv ? -halfL + 8 : -halfL + 36;
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 4, -bodyH + 1);
        c.lineTo(roofBack, -bodyH - roofH);
        c.lineTo(halfL - 44, -bodyH - roofH);
        c.lineTo(halfL - 24, -bodyH);
        c.lineTo(halfL - 2, -bodyH + (body === 'supercar' ? 6 : 2));
        c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        // Антикрыло у суперкара Audi R8 ДПС
        if (body === 'supercar') {
          c.fillStyle = '#090d16';
          c.fillRect(-halfL + 2, -bodyH - 7, 14, 3);
        }

        // Остекление салона
        c.fillStyle = v.tint ? '#03050a' : '#0f172a';
        c.beginPath();
        c.moveTo(roofBack + 4, -bodyH - roofH + 3.5);
        c.lineTo(halfL - 46, -bodyH - roofH + 3.5);
        c.lineTo(halfL - 28, -bodyH - 1);
        c.lineTo(roofBack - 8, -bodyH - 1);
        c.closePath(); c.fill();
      }

      // Ведомственная полоса, медицинский крест и чёткая надпись на борту
      if (v.stripe) {
        c.fillStyle = v.stripe;
        c.fillRect(-halfL + 6, -13, len - 12, 4.5);
      }
      if (v.isMedical) {
        c.fillStyle = '#dc2626';
        c.fillRect(-halfL + 16, -25, 10, 3);
        c.fillRect(-halfL + 19.5, -28.5, 3, 10);
      }
      if (v.sideText) {
        c.save();
        c.scale(dir, 1);
        c.fillStyle = (baseCol === '#090d16' || baseCol === '#1d4ed8' || baseCol === '#475569') ? '#ffffff' : '#0f172a';
        c.font = '900 7px sans-serif';
        c.textAlign = 'center';
        c.fillText(v.sideText, 0, -15.5);
        c.restore();
      }

      // Оптика и стробоскопы в решётке
      c.fillStyle = (v.engineOn && v.lightsMode > 0) ? '#e0f2fe' : '#cbd5e1';
      c.beginPath(); c.roundRect(halfL - 7, -bodyH + 5, 7, 5, 2); c.fill();

      if (v.grilleStrobesOn && v.strobes) {
        const flash = Math.sin(t * 26) > 0;
        c.fillStyle = flash ? '#38bdf8' : '#1d4ed8';
        c.fillRect(halfL - 3, -bodyH + 11, 3.5, 4.5);
      }

      // Раздельные мигалки на крыше (Одиночное «ведёрко» Правительства / Красно-синяя или Синяя балка / Задний маячок МЗ)
      const roofY = -bodyH - roofH;
      const pulse = Math.sin(t * 16) > 0;
      if (v.beacon === 'single_blue') {
        c.fillStyle = (v.lightbarOn && pulse) ? '#38bdf8' : '#1d4ed8';
        c.beginPath(); c.roundRect(4, roofY - 6, 6.5, 6, 2.5); c.fill();
      } else if (v.beacon === 'rb_bar' || v.beacon === 'blue_bar') {
        c.fillStyle = '#1e293b'; c.fillRect(-9, roofY - 2.5, 18, 2.5);
        c.fillStyle = (v.lightbarOn && pulse) ? '#38bdf8' : '#0284c7';
        c.fillRect(-8, roofY - 6, 8, 3.5);
        const rightOn = v.beacon === 'rb_bar' ? '#ef4444' : '#38bdf8';
        const rightOff = v.beacon === 'rb_bar' ? '#991b1b' : '#1d4ed8';
        c.fillStyle = (v.lightbarOn && !pulse) ? rightOn : rightOff;
        c.fillRect(0, roofY - 6, 8, 3.5);
      }
      if (v.rearBeacon) {
        c.fillStyle = (v.lightbarOn && !pulse) ? '#38bdf8' : '#1d4ed8';
        c.beginPath(); c.roundRect(-halfL + 10, roofY - 5, 5.5, 5, 2); c.fill();
      }

      c.restore();

      // Колёса (3 оси для КамАЗ/Урал, 2 оси для всех микроавтобусов, броневиков и легковушек)
      const wheelR = isTruck ? 16 : (isSuv ? 14.5 : 13);
      const wPos = (body === 'truck' || body === 'truck_army') ? [-halfL + 22, -halfL + 58, halfL - 26] : [-halfL + 28, halfL - 28];
      wPos.forEach(wx => {
        c.fillStyle = '#090d16'; c.beginPath(); c.arc(wx, 5, wheelR, 0, Math.PI * 2); c.fill();
        c.fillStyle = isTruck ? '#3f4d34' : '#cbd5e1'; c.beginPath(); c.arc(wx, 5, wheelR * 0.62, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#dc2626'; c.beginPath(); c.arc(wx - 2.5, 4, 4, Math.PI * 0.7, Math.PI * 1.35); c.fill();
      });

      c.restore();
      drawPlateOnly(c, scr, s, v, -bodyH - roofH - 13 + airOffset);
    }

    function drawPlateOnly(c, scr, s, v, topY) {
      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);
      const isPolice = !!v.policePlate;
      c.fillStyle = isPolice ? '#1d4ed8' : '#f8fafc';
      c.strokeStyle = isPolice ? '#ffffff' : '#0f172a';
      c.lineWidth = 1;
      c.beginPath(); c.roundRect(-34, topY - 11, 68, 13, 2.5); c.fill(); c.stroke();
      c.fillStyle = isPolice ? '#ffffff' : '#0f172a';
      c.font = '900 8.5px monospace'; c.textAlign = 'center';
      c.fillText(v.plate || 'В100ОР 25', 0, topY - 2);
      c.restore();
    }

    VL.registerLayer('entities', (c) => {
      const list = VL.fractionVehicles || [];
      const sorted = [...list].sort((a, b) => a.y - b.y);
      for (let i = 0; i < sorted.length; i++) drawAllVehiclesHD(c, sorted[i]);
    }, 55);
  });
})();
