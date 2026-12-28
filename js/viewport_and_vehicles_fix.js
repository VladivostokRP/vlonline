(function () {
  'use strict';

  // 1. Гарантируем наличие VL.viewport до и после инициализации модулей
  window.VL = window.VL || {};
  const syncViewport = () => {
    window.VL.viewport = {
      width: window.innerWidth || (window.VL.canvas ? window.VL.canvas.width : 1280),
      height: window.innerHeight || (window.VL.canvas ? window.VL.canvas.height : 720)
    };
  };
  syncViewport();
  window.addEventListener('resize', syncViewport);

  VL.registerModule('viewport_and_vehicles_fix', function (VL) {
    syncViewport();

    // 2. Очищаем устаревший упрощённый слой отрисовки авто (приоритет 44 из fraction_panel.js),
    // чтобы работал только супердетализированный 2.5D-рендер из super_vehicles.js (приоритет 45)
    if (Array.isArray(VL.layers)) {
      VL.layers = VL.layers.filter(layer => layer.priority !== 44);
    }

    // 3. Обновляем координаты курсора при спавне авто без зависимости от порядка загрузки
    window.addEventListener('pointermove', (e) => {
      syncViewport();
      if (VL.vehiclePlacement && VL.vehiclePlacement.active) {
        VL.vehiclePlacement.mouseX = e.clientX;
        VL.vehiclePlacement.mouseY = e.clientY;
      }
    }, true);
  });
})();
