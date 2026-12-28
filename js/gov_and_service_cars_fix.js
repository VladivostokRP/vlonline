(function () {
  'use strict';

  VL.registerModule('gov_and_service_cars_fix', function (VL) {
    // 1. ЧЁТКОЕ РАЗДЕЛЕНИЕ: /car = ГРАЖДАНСКИЕ (без СГУ и люстр, кроме bmw_dps и kamaz)
    VL.spawnVehicleByKey = function (modelKey, atPlayerPos = false) {
      const cfg = VL.vehicleCatalog && VL.vehicleCatalog[modelKey];
      if (!cfg) return null;

      const isBuiltInService = !!cfg.isService; // true только для bmw_dps и kamaz
      const vehObj = {
        uid: `veh_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        id: cfg.id,
        modelKey: cfg.id,
        name: cfg.name,
        bodyStyle: cfg.bodyStyle,
        color: cfg.color,
        secondaryColor: cfg.secondaryColor,
        plate: cfg.plate,
        hoodText: cfg.hoodText || '',
        maxSpeed: cfg.maxSpeed,
        accel: cfg.accel,
        isService: isBuiltInService,
        hasLightbar: isBuiltInService,
        hasGrilleStrobes: isBuiltInService,
        x: VL.player ? VL.player.x : 0,
        y: VL.player ? Math.min(700, VL.player.y + 45) : 440,
        dir: 1, vx: 0, vy: 0, wheelAngle: 0,
        fuel: 65, maxFuel: 70, health: 100, odometer: 0,
        engineOn: false, lightsMode: 0, hazardOn: false, locked: false,
        cabinTemp: 21, windowsOpen: false,
        sirenOn: false, lightbarOn: false, grilleStrobesOn: false,
        neonOn: false, subOn: false, airRideLevel: 0,
        tuning: { nitro: false, subwoofer: false, neon: false, airRide: false, sgu: isBuiltInService },
        glovebox: new Array(12).fill(null)
      };

      if (atPlayerPos) {
        VL.fractionVehicles.push(vehObj);
        if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
        return vehObj;
      }
      VL.startVehicleCursorPlacement(vehObj);
      return vehObj;
    };

    // 2. ПЕРЕХВАТ СПАВНА ИЗ ПЛАНШЕТА ФРАКЦИИ (Правительство, У-МВД, ФСБ, СМП, ФСИН)
    if (VL._events && Array.isArray(VL._events['fraction:spawnVehicle'])) {
      VL._events['fraction:spawnVehicle'].length = 0;
    }

    VL.on('fraction:spawnVehicle', (vehCfg) => {
      if (!vehCfg) return;
      const fracId = (VL.player && VL.player.fraction && VL.player.fraction.id) || vehCfg.fractionId || '';
      const isGovOrService = ['gov', 'mvd', 'fsb', 'ems', 'fsin', 'army'].includes(fracId);

      const n = `${vehCfg.id || ''} ${vehCfg.name || ''}`.toLowerCase();
      let style = 'luxury_sedan';
      if (n.includes('maybach') || n.includes('майбах')) style = 'maybach';
      else if (n.includes('land cruiser') || n.includes('lc300') || n.includes('крузак') || n.includes('patrol')) style = 'suv_lux';
      else if (n.includes('g63') || n.includes('геленд')) style = 'g_wagon';
      else if (n.includes('camry') || n.includes('камри') || n.includes('m5') || n.includes('дпс')) style = fracId === 'mvd' ? 'dps_sedan' : 'sport_coupe';
      else if (n.includes('камаз') || n.includes('урал')) style = 'truck_army';

      const serviceVeh = Object.assign({}, vehCfg, {
        uid: `frac_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        fractionId: fracId,
        bodyStyle: style,
        color: fracId === 'mvd' ? '#f8fafc' : (vehCfg.color || '#090d16'),
        secondaryColor: fracId === 'mvd' ? '#1d4ed8' : (style === 'maybach' ? '#cbd5e1' : null),
        hoodText: fracId === 'mvd' ? 'ДПС' : '',
        plate: vehCfg.plate || (fracId === 'gov' ? 'А001АА 25' : (fracId === 'mvd' ? 'Р0021 25' : 'В001ОР 25')),
        isService: isGovOrService,
        hasLightbar: isGovOrService && style !== 'truck_army',
        hasGrilleStrobes: isGovOrService,
        tuning: { nitro: false, subwoofer: false, neon: false, airRide: false, sgu: isGovOrService }
      });

      VL.startVehicleCursorPlacement(serviceVeh);
    });

    // 3. ХРОМ-ДЕТАЛИЗАЦИЯ КУЗОВОВ (молдинги, ручки, зеркала, решётка, тормозные суппорты)
    VL.registerLayer('entities', (c) => {
      const list = VL.fractionVehicles || [];
      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v || v.bodyStyle === 'truck_army') continue;
        const scr = VL.worldToScreen(v.x, v.y, 0);
        const s = scr.scale * 1.18;
        const dir = v.dir || 1;
        const st = v.bodyStyle || 'sport_coupe';

        const isLimo = st === 'luxury_sedan' || st === 'maybach';
        const isSuv = st === 'suv_lux' || st === 'g_wagon' || st === 'crossover';
        const len = isLimo ? 172 : (isSuv ? 156 : 150);
        const halfL = len * 0.5;
        const bodyH = isSuv ? 28 : 23;
        const airOffset = (v.airRideLevel || 0) * -4.5;

        c.save();
        c.translate(scr.x, scr.y);
        c.scale(s * dir, s);

        // Красные тормозные суппорты в литых дисках
        [-halfL + 28, halfL - 28].forEach(wx => {
          c.fillStyle = '#dc2626';
          c.beginPath();
          c.arc(wx - 3, 4, 4.5, Math.PI * 0.7, Math.PI * 1.35);
          c.fill();
        });

        c.translate(0, airOffset);

        // Хромированный молдинг и дверные ручки
        c.strokeStyle = 'rgba(226, 232, 240, 0.65)';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-halfL + 12, -4);
        c.lineTo(halfL - 12, -4);
        c.stroke();

        c.fillStyle = '#e2e8f0';
        c.fillRect(-16, -bodyH + 6, 7, 2);
        c.fillRect(14, -bodyH + 6, 7, 2);

        // Боковое зеркало заднего вида
        c.fillStyle = '#1e293b';
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 0.8;
        c.beginPath();
        c.roundRect(halfL - 36, -bodyH - 4, 6, 4.5, 1.5);
        c.fill();
        c.stroke();

        // Хромированная решётка радиатора
        c.fillStyle = '#cbd5e1';
        c.fillRect(halfL - 2.5, -bodyH + 11, 2.5, 9);

        c.restore();
      }
    }, 46.5);

    // 4. РАБОЧИЙ «МОЙ ГАРАЖ» В РАДИАЛЬНОМ МЕНЮ (К), В СМАРТФОНЕ (P) И ПО КОМАНДЕ /garage
    function triggerGarage() {
      if (typeof VL.openGarageModal === 'function') {
        VL.openGarageModal();
      } else {
        VL.addChatMessage('[Гараж] Модуль гаража ещё загружается.', '#f59e0b');
      }
    }

    function hookGarageIntoRadial() {
      if (!VL.radial) return;
      const list = VL.radial.sectors || VL.radial.items || VL.radial.rootSectors;
      if (Array.isArray(list)) {
        const existing = list.find(s => s.id === 'my_garage');
        if (existing) {
          existing.onSelect = triggerGarage;
          existing.action = triggerGarage;
        } else {
          list.push({
            id: 'my_garage',
            label: 'Мой гараж',
            grad: ['#0ea5e9', '#1d4ed8'],
            svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7L5 12v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
            onSelect: triggerGarage,
            action: triggerGarage
          });
        }
      }
    }

    hookGarageIntoRadial();
    setTimeout(hookGarageIntoRadial, 400);
    VL.on('input:keydown', (e) => {
      if (e.code === 'KeyR') hookGarageIntoRadial();
    });

    // Иконка «Мой гараж» прямо на рабочем столе смартфона (P)
    if (VL.phone && typeof VL.phone.registerApp === 'function') {
      VL.phone.registerApp({
        id: 'garage_app',
        name: 'Мой гараж',
        grad: 'linear-gradient(135deg, #0ea5e9, #1d4ed8)',
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7L5 12v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
        render: () => {
          if (VL.phone.isOpen) VL.phone.close();
          triggerGarage();
        }
      });
    }
  });
})();
