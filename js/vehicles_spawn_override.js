(function () {
  'use strict';

  VL.registerModule('vehicles_spawn_override', function (VL) {
    // 1. Очищаем старые сломанные записи одинаковых седанов из localStorage при первом запуске патча
    if (!localStorage.getItem('vl_veh_migration_v2')) {
      localStorage.removeItem('vl_saved_world_vehicles_v1');
      localStorage.removeItem('vl_player_personal_garage_v1');
      if (Array.isArray(VL.fractionVehicles)) VL.fractionVehicles.length = 0;
      if (VL.player && Array.isArray(VL.player.garage)) VL.player.garage.length = 0;
      localStorage.setItem('vl_veh_migration_v2', '1');
    }

    // Определение точного кузова по названию или ID модели (для /car и планшета фракций)
    function resolveBodyStyle(cfg) {
      if (cfg.bodyStyle && cfg.bodyStyle !== 'sedan') return cfg.bodyStyle;
      const n = `${cfg.id || ''} ${cfg.name || ''}`.toLowerCase();
      if (n.includes('g63') || n.includes('gelik') || n.includes('геленд')) return 'g_wagon';
      if (n.includes('камаз') || n.includes('kamaz') || n.includes('урал')) return 'truck_army';
      if (n.includes('дпс') || n.includes('dps') || n.includes('m5') || n.includes('патрул')) return 'dps_sedan';
      if (n.includes('land cruiser') || n.includes('lc300') || n.includes('крузак') || n.includes('patrol')) return 'suv_lux';
      if (n.includes('универсал') || n.includes('wagon') || n.includes('avant')) return 'wagon';
      if (n.includes('granta') || n.includes('гранта') || n.includes('лифтбек')) return 'liftback';
      if (n.includes('rolls') || n.includes('phantom') || n.includes('aurus') || n.includes('аурус')) return 'luxury_sedan';
      if (n.includes('maybach') || n.includes('майбах')) return 'maybach';
      if (n.includes('кроссовер') || n.includes('crossover') || n.includes('tiggo')) return 'crossover';
      return 'sport_coupe';
    }

    function clientToWorldPoint(clientX, clientY) {
      let wx = VL.player ? VL.player.x : 0;
      let wy = VL.player ? VL.player.y : 440;
      if (typeof VL.worldToScreen === 'function') {
        for (let iter = 0; iter < 12; iter++) {
          const p0 = VL.worldToScreen(wx, wy, 0);
          const px = VL.worldToScreen(wx + 10, wy, 0);
          const py = VL.worldToScreen(wx, wy + 10, 0);
          const dSx = (px.x - p0.x) / 10 || 1;
          const dSy = (py.y - p0.y) / 10 || 1;
          const errX = clientX - p0.x;
          const errY = clientY - p0.y;
          wx += errX / dSx;
          wy += errY / dSy;
          if (Math.abs(errX) < 0.25 && Math.abs(errY) < 0.25) break;
        }
      }
      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: -210, maxY: 725 };
      return {
        x: Math.max(d.minX, Math.min(d.maxX, wx)),
        y: Math.max(d.minY, Math.min(d.maxY, wy))
      };
    }

    // 2. НЕЗАВИСИМЫЙ КУРСОР СПАВНА (обходит старый super_vehicles.js и ставит авто строго под мышь)
    VL.cleanCarPlacement = { active: false, cfg: null, mx: 0, my: 0 };

    VL.startVehicleCursorPlacement = function (vehConfig) {
      if (!vehConfig) return;
      if (VL.vehiclePlacement) VL.vehiclePlacement.active = false;
      const resolvedStyle = resolveBodyStyle(vehConfig);
      const isService = !!vehConfig.isService || ['mvd', 'fsb', 'gov', 'ems', 'fsin'].includes(vehConfig.fractionId);

      VL.cleanCarPlacement = {
        active: true,
        cfg: Object.assign({}, vehConfig, {
          bodyStyle: resolvedStyle,
          isService,
          hasLightbar: vehConfig.hasLightbar || isService || resolvedStyle === 'dps_sedan',
          hasGrilleStrobes: vehConfig.hasGrilleStrobes || isService || resolvedStyle === 'dps_sedan',
          hoodText: vehConfig.hoodText || (resolvedStyle === 'dps_sedan' ? 'ДПС' : ''),
          plate: vehConfig.plate || (resolvedStyle === 'dps_sedan' ? 'Р0021 25' : `В${100 + Math.floor(Math.random() * 899)}ОР 25`)
        }),
        mx: (VL.viewport ? VL.viewport.width : window.innerWidth) * 0.5,
        my: (VL.viewport ? VL.viewport.height : window.innerHeight) * 0.65
      };
      VL.addChatMessage(`[Авто] Наведите курсор на любую точку дороги/асфальта и нажмите ЛКМ, чтобы поставить «${vehConfig.name}» (ПКМ — отмена).`, '#38bdf8');
    };

    window.addEventListener('pointermove', (e) => {
      if (VL.cleanCarPlacement.active) {
        VL.cleanCarPlacement.mx = e.clientX;
        VL.cleanCarPlacement.my = e.clientY;
      }
    }, true);

    window.addEventListener('pointerdown', (e) => {
      if (!VL.cleanCarPlacement.active) return;
      if (e.button === 2) {
        e.preventDefault();
        e.stopImmediatePropagation();
        VL.cleanCarPlacement.active = false;
        VL.cleanCarPlacement.cfg = null;
        return;
      }
      if (e.button !== 0) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      const pos = clientToWorldPoint(e.clientX, e.clientY);
      const cfg = VL.cleanCarPlacement.cfg;
      VL.cleanCarPlacement.active = false;
      VL.cleanCarPlacement.cfg = null;

      let worldVeh = (VL.fractionVehicles || []).find(v => v.uid === cfg.uid);
      if (!worldVeh) {
        worldVeh = Object.assign({
          uid: cfg.uid || `veh_${Date.now()}_${Math.floor(Math.random() * 999)}`,
          dir: 1, vx: 0, vy: 0, wheelAngle: 0,
          fuel: 65, maxFuel: 70, health: 100, odometer: 0,
          engineOn: false, lightsMode: 0, hazardOn: false, locked: false,
          cabinTemp: 21, windowsOpen: false,
          sirenOn: false, lightbarOn: false, grilleStrobesOn: false,
          neonOn: false, subOn: false, airRideLevel: 0,
          tuning: { nitro: false, subwoofer: false, neon: false, airRide: false, sgu: !!cfg.isService },
          glovebox: new Array(12).fill(null)
        }, cfg);
        VL.fractionVehicles.push(worldVeh);
      }

      worldVeh.x = pos.x;
      worldVeh.y = pos.y;
      worldVeh.vx = 0;
      worldVeh.vy = 0;
      if (!worldVeh.fuel || worldVeh.fuel < 5) worldVeh.fuel = 65;

      VL.player.garage = VL.player.garage || [];
      if (!VL.player.garage.some(g => g.uid === worldVeh.uid)) {
        VL.player.garage.unshift(Object.assign({}, worldVeh));
        try { localStorage.setItem('vl_player_personal_garage_v1', JSON.stringify(VL.player.garage)); } catch (_) {}
      }

      if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
      VL.addChatMessage(`[Авто] «${worldVeh.name}» [${worldVeh.plate}] установлен точно под курсор!`, '#4ade80');
    }, true);

    // Отрисовка полупрозрачного силуэта при наведении курсора
    VL.registerLayer('entities', (c) => {
      if (!VL.cleanCarPlacement.active || !VL.cleanCarPlacement.cfg) return;
      const pos = clientToWorldPoint(VL.cleanCarPlacement.mx, VL.cleanCarPlacement.my);
      const scr = VL.worldToScreen(pos.x, pos.y, 0);
      c.save();
      c.strokeStyle = '#38bdf8';
      c.fillStyle = 'rgba(56, 189, 248, 0.25)';
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(scr.x - 75 * scr.scale, scr.y - 34 * scr.scale, 150 * scr.scale, 38 * scr.scale, 8);
      c.fill();
      c.stroke();
      c.fillStyle = '#ffffff';
      c.font = '900 11px sans-serif';
      c.textAlign = 'center';
      c.fillText(`ЛКМ: Поставить ${VL.cleanCarPlacement.cfg.name}`, scr.x, scr.y - 42 * scr.scale);
      c.restore();
    }, 49);

    // 3. ДОБАВЛЕНИЕ СЕКТОРА «МОЙ ГАРАЖ» В РАДИАЛЬНОЕ МЕНЮ (VL.radial.sectors) НА КЛАВИШУ К
    function injectGarageToRadial() {
      if (!VL.radial || !Array.isArray(VL.radial.sectors)) return;
      if (VL.radial.sectors.some(s => s.id === 'my_garage')) return;
      VL.radial.sectors.push({
        id: 'my_garage',
        label: 'Мой гараж',
        grad: ['#0ea5e9', '#1d4ed8'],
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7L5 12v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
        action: () => {
          if (typeof VL.openGarageModal === 'function') VL.openGarageModal();
        }
      });
    }
    injectGarageToRadial();
    setTimeout(injectGarageToRadial, 300);
  });
})();
