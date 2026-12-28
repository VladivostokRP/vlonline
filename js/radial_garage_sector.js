(function () {
  'use strict';

  VL.registerModule('radial_garage_sector', function (VL) {
    function openPlayerGarage() {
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
