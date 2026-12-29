(function () {
  'use strict';

  VL.registerModule('fraction_vehicles_liveries', function (VL) {
    function detectBodyAndLivery(vehCfg, fracId) {
      const n = `${vehCfg.id || ''} ${vehCfg.name || ''}`.toLowerCase();

      // 1. Определяем геометрию кузова по названию авто
      let style = 'sport_coupe';
      if (n.includes('камаз') || n.includes('урал') || n.includes('автозак') || n.includes('газель') || n.includes('transit') || n.includes('sprinter') || n.includes('спринтер') || n.includes('реанимобиль') || n.includes('скорая') || n.includes('фургон')) {
        style = 'truck_army';
      } else if (n.includes('g63') || n.includes('геленд') || n.includes('тигр') || n.includes('уаз') || n.includes('uaz') || n.includes('patriot') || n.includes('патриот')) {
        style = 'g_wagon';
      } else if (n.includes('land cruiser') || n.includes('lc300') || n.includes('крузак') || n.includes('patrol') || n.includes('prado') || n.includes('прадо')) {
        style = 'suv_lux';
      } else if (n.includes('maybach') || n.includes('майбах')) {
        style = 'maybach';
      } else if (n.includes('rolls') || n.includes('aurus') || n.includes('аурус') || n.includes('s-class') || n.includes('s600') || n.includes('s500')) {
        style = 'luxury_sedan';
      } else if (n.includes('универсал') || n.includes('wagon') || n.includes('avant')) {
        style = 'wagon';
      } else if (n.includes('granta') || n.includes('гранта') || n.includes('vesta') || n.includes('веста') || n.includes('octavia') || n.includes('октавия')) {
        style = 'liftback';
      } else if (n.includes('кроссовер') || n.includes('tiggo') || n.includes('haval') || n.includes('x5')) {
        style = 'crossover';
      }

      // 2. Определяем ведомственную окраску, надпись на борту и госномер
      const rndNum = String(100 + Math.floor(Math.random() * 899));
      let color = vehCfg.color || '#1e293b';
      let secondaryColor = null;
      let stripeColor = null;
      let hoodText = '';
      let plate = `В${rndNum}ОР 25`;
      let isService = ['gov', 'mvd', 'fsb', 'ems', 'fsin', 'army'].includes(fracId);

      if (fracId === 'mvd' || n.includes('дпс') || n.includes('ппс') || n.includes('полиц')) {
        color = '#f8fafc';
        secondaryColor = '#1d4ed8';
        stripeColor = '#1d4ed8';
        hoodText = n.includes('ппс') ? 'ППС' : 'ДПС';
        plate = `Р0${rndNum} 25`;
        isService = true;
        if (style === 'sport_coupe' || style === 'liftback') style = 'dps_sedan';
      } else if (fracId === 'ems' || n.includes('реанимобиль') || n.includes('смп') || n.includes('скорая')) {
        color = '#f8fafc';
        secondaryColor = '#dc2626';
        stripeColor = '#dc2626';
        hoodText = 'СМП 03';
        plate = `М${rndNum}МП 25`;
        isService = true;
      } else if (fracId === 'fsb' || n.includes('фсб')) {
        color = '#090d16';
        secondaryColor = '#1e293b';
        plate = `Е${rndNum}КХ 25`;
        isService = true;
      } else if (fracId === 'army' || n.includes('вво') || n.includes('арм')) {
        color = '#3f4d34';
        secondaryColor = '#4b5a3e';
        stripeColor = '#65a30d';
        hoodText = 'ВВО';
        plate = `${rndNum}0 ВВО`;
        isService = true;
      } else if (fracId === 'fsin' || n.includes('фсин') || n.includes('автозак')) {
        color = '#334155';
        secondaryColor = '#1e3a8a';
        stripeColor = '#2563eb';
        hoodText = 'ФСИН';
        plate = `С${rndNum}УФ 25`;
        isService = true;
      } else if (fracId === 'gov') {
        color = '#090d16';
        secondaryColor = style === 'maybach' ? '#cbd5e1' : '#1e293b';
        plate = `А${rndNum}АА 25`;
        isService = true;
      }

      return {
        fractionId: fracId,
        bodyStyle: style,
        color,
        secondaryColor,
        stripeColor,
        hoodText,
        plate,
        isService,
        hasLightbar: isService && fracId !== 'army',
        hasGrilleStrobes: isService
      };
    }

    // Оборачиваем VL.startVehicleCursorPlacement напрямую (сюда приходят все авто из планшета фракций)
    const origStartPlacement = VL.startVehicleCursorPlacement;
    VL.startVehicleCursorPlacement = function (vehCfg) {
      if (!vehCfg) return;
      // Если это не машина из каталога /car (где уже задан modelKey), определяем фракцию и кузов
      if (!vehCfg.modelKey) {
        const fracId = vehCfg.fractionId || (VL.player && VL.player.fraction && VL.player.fraction.id) || '';
        const spec = detectBodyAndLivery(vehCfg, fracId);
        vehCfg = Object.assign({}, vehCfg, spec, {
          uid: vehCfg.uid || `frac_${Date.now()}_${Math.floor(Math.random() * 999)}`,
          tuning: Object.assign({ nitro: false, subwoofer: false, neon: false, airRide: false, sgu: spec.isService }, vehCfg.tuning || {})
        });
      }
      if (typeof origStartPlacement === 'function') {
        origStartPlacement.call(this, vehCfg);
      }
    };

    // Отрисовка ведомственных полос и знаков (красный крест СМП, полоса ППС/ФСИН/Армии) поверх кузова
    VL.registerLayer('entities', (c) => {
      const list = VL.fractionVehicles || [];
      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v || !v.stripeColor || v.bodyStyle === 'dps_sedan') continue;

        const scr = VL.worldToScreen(v.x, v.y, 0);
        const s = scr.scale * 1.18;
        const dir = v.dir || 1;
        const isTruck = v.bodyStyle === 'truck_army';
        const isSuv = v.bodyStyle === 'suv_lux' || v.bodyStyle === 'g_wagon' || v.bodyStyle === 'crossover';
        const len = isTruck ? 186 : (isSuv ? 156 : 150);
        const halfL = len * 0.5;
        const airOffset = (v.airRideLevel || 0) * -4.5;

        c.save();
        c.translate(scr.x, scr.y + airOffset * s);
        c.scale(s * dir, s);

        // Ведомственная полоса вдоль борта
        c.fillStyle = v.stripeColor;
        c.fillRect(-halfL + 6, -13, len - 12, 4.5);

        // Для Минздрава (СМП) — красный медицинский крест на борту
        if (v.fractionId === 'ems' || v.stripeColor === '#dc2626') {
          c.fillStyle = '#dc2626';
          c.fillRect(-4, -24, 8, 2.8);
          c.fillRect(-1.4, -26.6, 2.8, 8);
        }

        // Надпись службы на борту (ППС / СМП 03 / ФСИН / ВВО)
        if (v.hoodText) {
          c.save();
          c.scale(dir, 1);
          c.fillStyle = v.fractionId === 'army' ? '#f8fafc' : '#0f172a';
          c.font = '900 7.5px sans-serif';
          c.textAlign = 'center';
          c.fillText(v.hoodText, 0, -15.5);
          c.restore();
        }

        c.restore();
      }
    }, 46.8);
  });
})();
