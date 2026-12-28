(function () {
  'use strict';

  VL.registerModule('vehicles_road_fix', function (VL) {
    // Вычисляем точные границы проезжей части в реальных мировых координатах нашего 2.5D-мира:
    // В базовом мире тротуар у набережной находится в районе y = +130..+240,
    // двухполосная дорога — в районе y = -10..+150, а верхний тротуар с люками — около y = -65.
    function getExactAsphaltBounds() {
      const w = VL.world || {};
      const minX = (w.minX !== undefined) ? w.minX + 90 : -2800;
      const maxX = (w.maxX !== undefined) ? w.maxX - 90 : 2800;
      const minY = (w.roadTopY !== undefined) ? w.roadTopY : -62;
      const maxY = (w.barrierY !== undefined) ? w.barrierY - 18 : 235;
      return { minX, maxX, minY, maxY };
    }

    // При каждом кадре корректируем позицию всех машин, чтобы они не зависали в небе
    // и свободно катались по всей ширине дороги до переднего забора набережной
    VL.on('update', () => {
      const list = VL.fractionVehicles || [];
      if (!list.length) return;
      const b = getExactAsphaltBounds();

      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v) continue;

        if (v.y < b.minY) {
          v.y = b.minY;
          if (v.vy < 0) v.vy = 0;
        }
        if (v.y > b.maxY) {
          v.y = b.maxY;
          if (v.vy > 0) v.vy = -v.vy * 0.2;
        }
        if (v.x < b.minX) {
          v.x = b.minX;
          if (v.vx < 0) v.vx = 0;
        }
        if (v.x > b.maxX) {
          v.x = b.maxX;
          if (v.vx > 0) v.vx = 0;
        }

        if (VL.player && VL.player.inVehicle === v) {
          VL.player.x = v.x;
          VL.player.y = v.y;
          VL.player.z = 0;
        }
      }
    });

    // Корректируем точку спавна сразу в момент клика ЛКМ по дороге
    window.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      setTimeout(() => {
        const list = VL.fractionVehicles || [];
        const b = getExactAsphaltBounds();
        for (let i = 0; i < list.length; i++) {
          const v = list[i];
          if (v.y < b.minY) v.y = b.minY;
          if (v.y > b.maxY) v.y = b.maxY;
        }
      }, 0);
    }, true);
  });
})();
