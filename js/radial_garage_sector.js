(function () {
  'use strict';

  VL.registerModule('radial_garage_sector', function (VL) {
    function isServiceVehicle(v) {
      if (!v) return true;
      if (v.isService) return true;
      if (v.fractionId) return true;
      if (String(v.uid || '').startsWith('frac_')) return true;
      if (['bmw_dps', 'kamaz'].includes(v.modelKey || v.id)) return true;
      return false;
    }

    function purgeServiceCarsFromPersonalGarage() {
      if (!VL.player || !Array.isArray(VL.player.garage)) return;
      const before = VL.player.garage.length;
      VL.player.garage = VL.player.garage.filter(car => !isServiceVehicle(car));
      if (VL.player.garage.length !== before) {
        try {
          localStorage.setItem('vl_player_personal_garage_v1', JSON.stringify(VL.player.garage));
        } catch (_) {}
      }
    }

    // Непрерывно следим, чтобы в личный гараж игрока попадали только личные авто (без служебных)
    setInterval(purgeServiceCarsFromPersonalGarage, 700);

    function openPlayerGarage() {
      purgeServiceCarsFromPersonalGarage();
      if (typeof VL.openGarageModal === 'function') {
        VL.openGarageModal();
      } else {
        VL.addChatMessage('[Гараж] Модуль гаража не загружен.', '#ef4444');
      }
    }

    if (VL.radial && typeof VL.radial.onAction === 'function') {
      VL.radial.onAction('garage', openPlayerGarage);
    }

    VL.on('radial:select', (item) => {
      if (item && item.id === 'garage') openPlayerGarage();
    });
  });
})();
