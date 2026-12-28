(function () {
  'use strict';

  VL.registerModule('radial_garage_sector', function (VL) {
    function launchGarageFromRadial() {
      if (VL.radial && typeof VL.radial.close === 'function') {
        VL.radial.close();
      }
      setTimeout(() => {
        if (typeof VL.openGarageModal === 'function') {
          VL.openGarageModal();
        } else {
          VL.addChatMessage('[Гараж] Модуль гаража не найден.', '#ef4444');
        }
      }, 20);
    }

    const GARAGE_SECTOR = {
      id: 'my_garage',
      label: 'Мой гараж',
      title: 'Мой гараж',
      grad: ['#0ea5e9', '#1d4ed8'],
      color: '#0ea5e9',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7L5 12v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
      onClick: launchGarageFromRadial,
      onSelect: launchGarageFromRadial,
      action: launchGarageFromRadial,
      exec: launchGarageFromRadial
    };

    // 1. Внедряем сектор «Мой гараж» во все корневые массивы дерева VL.radial
    function injectSectorIntoRadialTree() {
      if (!VL.radial || typeof VL.radial !== 'object') return;
      const candidateKeys = ['sectors', 'rootSectors', 'rootItems', 'items', 'menu', 'tree'];
      candidateKeys.forEach(k => {
        const arr = VL.radial[k];
        if (Array.isArray(arr) && arr.length > 0) {
          const idx = arr.findIndex(item => item && (item.id === 'my_garage' || item.label === 'Мой гараж'));
          if (idx === -1) arr.push(Object.assign({}, GARAGE_SECTOR));
          else arr[idx] = Object.assign(arr[idx], GARAGE_SECTOR);
        }
      });
    }

    injectSectorIntoRadialTree();
    setTimeout(injectSectorIntoRadialTree, 250);
    setTimeout(injectSectorIntoRadialTree, 1000);

    // 2. Перехватываем открытие Радиального меню на клавишу К (KeyR) и клик по лепестку «Мой гараж» в DOM
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyR' && !VL.isInputBlocked() && (!VL.player || !VL.player.inVehicle)) {
        injectSectorIntoRadialTree();
      }
    }, true);

    document.addEventListener('pointerdown', (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      const radialWrap = target.closest('#vl-radial-overlay, .vl-radial-overlay, [id*="radial"]');
      if (!radialWrap) return;

      const sectorNode = target.closest('[data-id="my_garage"], .vl-radial-sector, g, button, div');
      const txt = (sectorNode && sectorNode.textContent) ? sectorNode.textContent.trim() : '';
      if ((sectorNode && sectorNode.dataset && sectorNode.dataset.id === 'my_garage') || txt.includes('Мой гараж')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        launchGarageFromRadial();
      }
    }, true);
  });
})();
