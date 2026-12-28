(function () {
  'use strict';

  VL.registerModule('inventory', function (VL) {
    const invStyle = document.createElement('style');
    invStyle.textContent = `
      #vl-inv-overlay {
        position: fixed; inset: 0; z-index: 430;
        display: flex; align-items: center; justify-content: center;
        background: rgba(6, 9, 16, 0.72); backdrop-filter: blur(8px);
        opacity: 0; pointer-events: none;
        transition: opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #vl-inv-overlay.open { opacity: 1; pointer-events: auto; }

      .vl-inv-window {
        width: 460px; max-width: 94vw; border-radius: 16px;
        background: linear-gradient(160deg, rgba(20, 25, 36, 0.96), rgba(12, 15, 22, 0.98));
        border: 1.5px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.75);
        padding: 16px; display: flex; flex-direction: column; gap: 12px;
        transform: scale(0.92); transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #vl-inv-overlay.open .vl-inv-window { transform: scale(1); }

      .vl-inv-header {
        display: flex; align-items: center; justify-content: space-between;
      }
      .vl-inv-title { font-size: 17px; font-weight: 800; color: #f8fafc; letter-spacing: 0.3px; }
      .vl-inv-filters { display: flex; align-items: center; gap: 6px; }
      .vl-inv-filter-btn {
        width: 30px; height: 30px; border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.12); background: rgba(30, 41, 59, 0.65);
        color: #94a3b8; display: flex; align-items: center; justify-content: center;
        cursor: pointer; transition: all 0.15s ease;
      }
      .vl-inv-filter-btn:hover, .vl-inv-filter-btn.active {
        border-color: #38bdf8; color: #38bdf8; background: rgba(56, 189, 248, 0.16);
      }

      /* Сетка 5x10 (50 слотов) */
      .vl-inv-grid {
        display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px;
        max-height: 410px; overflow-y: auto; padding-right: 4px;
      }
      .vl-inv-grid::-webkit-scrollbar { width: 4px; }
      .vl-inv-grid::-webkit-scrollbar-thumb { background: rgba(56, 189, 248, 0.45); border-radius: 4px; }

      .vl-inv-slot {
        position: relative; aspect-ratio: 1 / 1; border-radius: 10px;
        background: rgba(15, 20, 30, 0.85); border: 1px solid rgba(255, 255, 255, 0.09);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        cursor: pointer; transition: border-color 0.15s, background 0.15s, transform 0.12s;
        user-select: none; overflow: hidden;
      }
      .vl-inv-slot:hover { border-color: rgba(56, 189, 248, 0.55); background: rgba(30, 41, 59, 0.72); }
      .vl-inv-slot.drag-over { border-color: #4ade80; background: rgba(74, 222, 128, 0.16); transform: scale(1.03); }
      .vl-inv-slot.dimmed { opacity: 0.25; }

      .vl-inv-item-icon { width: 34px; height: 34px; pointer-events: none; }
      .vl-inv-item-name {
        font-size: 9px; font-weight: 700; color: #cbd5e1; text-align: center;
        max-width: 92%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        margin-top: 2px; pointer-events: none;
      }
      .vl-inv-item-qty {
        position: absolute; top: 4px; right: 6px; font-size: 10px; font-weight: 900;
        color: #f8fafc; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.95); pointer-events: none;
      }
      .vl-inv-item-wear {
        position: absolute; bottom: 0; left: 0; right: 0; height: 3px; background: rgba(0,0,0,0.6);
      }
      .vl-inv-item-wear-fill { height: 100%; background: #38bdf8; }

      /* Шкала заполненности слотов снизу (без веса) */
      .vl-inv-footer { display: flex; flex-direction: column; gap: 6px; }
      .vl-inv-cap-bar {
        position: relative; height: 18px; border-radius: 8px;
        background: rgba(15, 20, 30, 0.9); border: 1px solid rgba(255, 255, 255, 0.12);
        overflow: hidden; display: flex; align-items: center; justify-content: center;
      }
      .vl-inv-cap-fill {
        position: absolute; left: 0; top: 0; bottom: 0;
        background: linear-gradient(90deg, #0284c7, #38bdf8); transition: width 0.25s ease;
      }
      .vl-inv-cap-text {
        position: relative; z-index: 2; font-size: 10.5px; font-weight: 800; color: #fff;
        text-shadow: 0 1px 2px rgba(0,0,0,0.85);
      }
      .vl-inv-hints {
        display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8; font-weight: 600;
      }

      /* Всплывающее меню действий при клике ЛКМ на предмет */
      #vl-inv-ctx-menu {
        position: fixed; z-index: 460; min-width: 175px; border-radius: 11px;
        background: rgba(15, 23, 42, 0.97); border: 1px solid rgba(56, 189, 248, 0.45);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.75); padding: 6px;
        display: none; flex-direction: column; gap: 4px;
      }
      #vl-inv-ctx-menu.open { display: flex; }
      .vl-ctx-header {
        padding: 4px 8px; font-size: 11px; font-weight: 800; color: #38bdf8;
        border-bottom: 1px solid rgba(255,255,255,0.08); margin-bottom: 2px;
      }
      .vl-ctx-btn {
        padding: 7px 10px; border-radius: 7px; border: none; background: transparent;
        color: #f8fafc; font-size: 12px; font-weight: 700; text-align: left; cursor: pointer;
        transition: background 0.14s;
      }
      .vl-ctx-btn:hover { background: rgba(56, 189, 248, 0.2); color: #38bdf8; }
      .vl-ctx-btn.danger:hover { background: rgba(239, 68, 68, 0.22); color: #f87171; }

      /* Модалка разъединения количества */
      #vl-split-modal {
        position: fixed; inset: 0; z-index: 470; display: none;
        align-items: center; justify-content: center; background: rgba(5, 8, 15, 0.65);
      }
      #vl-split-modal.open { display: flex; }
      .vl-split-box {
        width: 280px; padding: 16px; border-radius: 13px;
        background: rgba(18, 24, 36, 0.98); border: 1px solid rgba(56, 189, 248, 0.45);
        display: flex; flex-direction: column; gap: 10px; box-shadow: 0 14px 36px rgba(0,0,0,0.8);
      }
    `;
    document.head.appendChild(invStyle);
    const SLOT_COUNT = 50; // Сетка 5x10 без веса

    // Базовый каталог предметов для будущих магазинов, крафта, обыска и выдачи
    VL.itemCatalog = VL.itemCatalog || {
      hoodie_vladivostok_graphite: {
        id: 'hoodie_vladivostok_graphite',
        name: 'Худи «Золотой мост»',
        category: 'clothes',
        equipSlot: 'top',
        stackable: false,
        color: '#38bdf8',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.9"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>'
      },
      jeans_baggy_navy: {
        id: 'jeans_baggy_navy',
        name: 'Джинсы Бэгги Navy',
        category: 'clothes',
        equipSlot: 'bottom',
        stackable: false,
        color: '#60a5fa',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="1.9"><path d="M6 3h12l2 18h-5l-3-11-3 11H4L6 3z"/></svg>'
      },
      sneakers_adidas_classic: {
        id: 'sneakers_adidas_classic',
        name: 'Кроссовки Adidas',
        category: 'clothes',
        equipSlot: 'shoes',
        stackable: false,
        color: '#e2e8f0',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#e2e8f0" stroke-width="1.9"><path d="M3 16h18v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3z"/><path d="M3 16l4-7 4 3 4-2 6 6"/></svg>'
      },
      cap_black: {
        id: 'cap_black',
        name: 'Кепка «Владивосток»',
        category: 'clothes',
        equipSlot: 'head',
        stackable: false,
        color: '#94a3b8',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.9"><path d="M4 14a8 8 0 0 1 16 0v2H4v-2z"/><path d="M16 14h6l-2 2h-4"/></svg>'
      },
      mask_balaclava: {
        id: 'mask_balaclava',
        name: 'Чёрная балаклава',
        category: 'clothes',
        equipSlot: 'mask',
        stackable: false,
        color: '#f87171',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="1.9"><circle cx="12" cy="11" r="7"/><path d="M8 10h3M13 10h3M9 15h6"/></svg>'
      },
      glasses_aviator: {
        id: 'glasses_aviator',
        name: 'Очки Авиаторы',
        category: 'clothes',
        equipSlot: 'glasses',
        stackable: false,
        color: '#fbbf24',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="1.9"><circle cx="7" cy="13" r="4"/><circle cx="17" cy="13" r="4"/><path d="M11 13h2"/></svg>'
      },
      armor_vest_light: {
        id: 'armor_vest_light',
        name: 'Лёгкий бронежилет',
        category: 'clothes',
        equipSlot: 'armor',
        armorValue: 50,
        stackable: false,
        color: '#3b82f6',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="1.9"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
      },
      energy_drink: {
        id: 'energy_drink',
        name: 'Энергетик «Восток»',
        category: 'food',
        stackable: true,
        maxStack: 10,
        hungerRestore: 5,
        vigourRestore: 45,
        color: '#38bdf8',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.9"><rect x="7" y="4" width="10" height="16" rx="2"/><polygon points="13 8 10 13 13 13 11 17 15 12 12 12 13 8"/></svg>'
      },
      coffee_cup: {
        id: 'coffee_cup',
        name: 'Двойной эспрессо',
        category: 'food',
        stackable: true,
        maxStack: 10,
        hungerRestore: 8,
        vigourRestore: 35,
        color: '#d97706',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="1.9"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/></svg>'
      },
      shawarma_vl: {
        id: 'shawarma_vl',
        name: 'Шаурма Приморская',
        category: 'food',
        stackable: true,
        maxStack: 5,
        hungerRestore: 55,
        vigourRestore: 10,
        color: '#f59e0b',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="1.9"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V5s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>'
      },
      medkit: {
        id: 'medkit',
        name: 'Аптечка СМП',
        category: 'misc',
        stackable: true,
        maxStack: 5,
        hpRestore: 60,
        color: '#ef4444',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.9"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M12 11v5M9.5 13.5h5"/></svg>'
      }
    };

    VL.inventory = {
      isOpen: false,
      slots: new Array(SLOT_COUNT).fill(null), // Пустой на старте, заполняется в процессе игры
      filter: 'all',
      dragFromIndex: null,

      getUsedCount: function () {
        let count = 0;
        for (let i = 0; i < SLOT_COUNT; i++) if (this.slots[i]) count++;
        return count;
      },

      findFreeSlot: function () {
        for (let i = 0; i < SLOT_COUNT; i++) if (!this.slots[i]) return i;
        return -1;
      },

      addItem: function (itemIdOrObj, qty = 1, extraProps = {}) {
        const base = typeof itemIdOrObj === 'string' ? VL.itemCatalog[itemIdOrObj] : itemIdOrObj;
        if (!base) return false;
        let remaining = Math.max(1, qty);

        // 1. Если предмет стакаемый — сначала докладываем в существующие стаки
        if (base.stackable) {
          const maxS = base.maxStack || 20;
          for (let i = 0; i < SLOT_COUNT && remaining > 0; i++) {
            const cur = this.slots[i];
            if (cur && cur.id === base.id && cur.qty < maxS) {
              const add = Math.min(maxS - cur.qty, remaining);
              cur.qty += add;
              remaining -= add;
            }
          }
        }

        // 2. Остаток раскладываем в свободные слоты
        while (remaining > 0) {
          const freeIdx = this.findFreeSlot();
          if (freeIdx === -1) {
            if (typeof VL.addChatMessage === 'function') {
              VL.addChatMessage('[Инвентарь] Нет свободных слотов (50/50)!', '#f87171');
            }
            this.render();
            return false;
          }
          const maxS = base.stackable ? (base.maxStack || 20) : 1;
          const putQty = Math.min(maxS, remaining);
          this.slots[freeIdx] = Object.assign({}, base, extraProps, {
            qty: putQty,
            wear: extraProps.wear !== undefined ? extraProps.wear : (base.category === 'clothes' ? 100 : null)
          });
          remaining -= putQty;
        }

        this.render();
        VL.emit('inventory:updated', this.slots);
        return true;
      },

      removeSlot: function (idx, qty = null) {
        const item = this.slots[idx];
        if (!item) return null;
        if (qty === null || qty >= item.qty) {
          this.slots[idx] = null;
        } else {
          item.qty -= qty;
        }
        this.render();
        VL.emit('inventory:updated', this.slots);
        return item;
      },

      open: function () {
        if (this.isOpen) return;
        this.isOpen = true;
        VL.state.uiFocusCount++;
        invOverlay.classList.add('open');
        this.render();
      },

      close: function () {
        if (!this.isOpen) return;
        this.isOpen = false;
        hideContextMenu();
        splitModal.classList.remove('open');
        invOverlay.classList.remove('open');
        VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
      }
    };
    const invOverlay = document.createElement('div');
    invOverlay.id = 'vl-inv-overlay';
    invOverlay.innerHTML = `
      <div class="vl-inv-window">
        <div class="vl-inv-header">
          <div class="vl-inv-title">Инвентарь</div>
          <div class="vl-inv-filters">
            <button class="vl-inv-filter-btn active" data-filter="all" title="Все предметы">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            </button>
            <button class="vl-inv-filter-btn" data-filter="clothes" title="Одежда и экипировка">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>
            </button>
            <button class="vl-inv-filter-btn" data-filter="food" title="Еда и напитки">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/></svg>
            </button>
            <button class="vl-inv-filter-btn" data-filter="misc" title="Прочее">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/></svg>
            </button>
            <button id="vl-inv-close" class="vl-inv-filter-btn" title="Закрыть [ESC]" style="margin-left:6px;color:#f87171;">✕</button>
          </div>
        </div>

        <div id="vl-inv-grid" class="vl-inv-grid"></div>

        <div class="vl-inv-footer">
          <div class="vl-inv-cap-bar">
            <div id="vl-inv-cap-fill" class="vl-inv-cap-fill" style="width:0%;"></div>
            <div id="vl-inv-cap-text" class="vl-inv-cap-text">0 / 50 слотов</div>
          </div>
          <div class="vl-inv-hints">
            <span>ЛКМ — действия с предметом</span>
            <span>Зажать ЛКМ — перетащить / стакнуть</span>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(invOverlay);

    // Всплывающее меню действий по ЛКМ
    const ctxMenu = document.createElement('div');
    ctxMenu.id = 'vl-inv-ctx-menu';
    document.body.appendChild(ctxMenu);

    // Модальное окно разъединения количества
    const splitModal = document.createElement('div');
    splitModal.id = 'vl-split-modal';
    splitModal.innerHTML = `
      <div class="vl-split-box">
        <div style="font-size:13px;font-weight:800;color:#f8fafc;">РАЗЪЕДИНИТЬ ПРЕДМЕТ</div>
        <div id="vl-split-item-label" style="font-size:11px;color:#94a3b8;"></div>
        <div style="display:flex;align-items:center;gap:8px;">
          <input id="vl-split-range" type="range" min="1" max="1" value="1" style="flex:1;accent-color:#38bdf8;">
          <span id="vl-split-val" style="font-size:13px;font-weight:900;color:#38bdf8;min-width:24px;text-align:right;">1</span>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px;">
          <button id="vl-split-cancel" style="padding:6px 12px;border-radius:7px;border:1px solid rgba(255,255,255,0.2);background:transparent;color:#cbd5e1;font-size:11px;font-weight:700;cursor:pointer;">ОТМЕНА</button>
          <button id="vl-split-ok" style="padding:6px 12px;border-radius:7px;border:none;background:#0284c7;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">РАЗДЕЛИТЬ</button>
        </div>
      </div>
    `;
    document.body.appendChild(splitModal);

    const gridEl = document.getElementById('vl-inv-grid');
    const capFillEl = document.getElementById('vl-inv-cap-fill');
    const capTextEl = document.getElementById('vl-inv-cap-text');

    function hideContextMenu() {
      ctxMenu.classList.remove('open');
    }
    VL.inventory.render = function () {
      const used = this.getUsedCount();
      capFillEl.style.width = `${(used / SLOT_COUNT) * 100}%`;
      capTextEl.textContent = `${used} / ${SLOT_COUNT} слотов`;

      gridEl.innerHTML = '';
      for (let i = 0; i < SLOT_COUNT; i++) {
        const item = this.slots[i];
        const slot = document.createElement('div');
        slot.className = 'vl-inv-slot';
        slot.dataset.idx = i;

        if (item) {
          if (this.filter !== 'all' && item.category !== this.filter) {
            slot.classList.add('dimmed');
          }
          slot.draggable = true;
          slot.innerHTML = `
            <div class="vl-inv-item-icon">${item.svg || ''}</div>
            <div class="vl-inv-item-name">${item.name}</div>
            ${item.qty > 1 ? `<div class="vl-inv-item-qty">x${item.qty}</div>` : ''}
            ${item.wear !== null && item.wear !== undefined ? `<div class="vl-inv-item-wear"><div class="vl-inv-item-wear-fill" style="width:${item.wear}%;"></div></div>` : ''}
          `;

          // Перетаскивание зажатием ЛКМ
          slot.addEventListener('dragstart', (e) => {
            hideContextMenu();
            this.dragFromIndex = i;
            e.dataTransfer.effectAllowed = 'move';
          });

          // Клик ЛКМ по предмету -> меню действий (Использовать/Надеть, Разъединить, Выбросить)
          slot.addEventListener('click', (e) => {
            e.stopPropagation();
            openItemContextMenu(i, e.clientX, e.clientY);
          });
        }

        slot.addEventListener('dragover', (e) => {
          e.preventDefault();
          slot.classList.add('drag-over');
        });
        slot.addEventListener('dragleave', () => slot.classList.remove('drag-over'));
        slot.addEventListener('drop', (e) => {
          e.preventDefault();
          slot.classList.remove('drag-over');
          const from = this.dragFromIndex;
          this.dragFromIndex = null;
          if (from === null || from === i) return;
          handleSlotDrop(from, i);
        });

        gridEl.appendChild(slot);
      }
    };

    // Логика перетаскивания и автоматического стака одинаковых предметов
    function handleSlotDrop(fromIdx, toIdx) {
      const src = VL.inventory.slots[fromIdx];
      const dst = VL.inventory.slots[toIdx];
      if (!src) return;

      // Если в целевом слоте лежит такой же стакаемый предмет — стакаем их
      if (dst && dst.id === src.id && src.stackable) {
        const maxS = src.maxStack || 20;
        const space = maxS - dst.qty;
        if (space > 0) {
          const moveQty = Math.min(space, src.qty);
          dst.qty += moveQty;
          src.qty -= moveQty;
          if (src.qty <= 0) VL.inventory.slots[fromIdx] = null;
          VL.inventory.render();
          VL.emit('inventory:updated', VL.inventory.slots);
          return;
        }
      }

      // Иначе меняем слоты местами
      VL.inventory.slots[toIdx] = src;
      VL.inventory.slots[fromIdx] = dst;
      VL.inventory.render();
      VL.emit('inventory:updated', VL.inventory.slots);
    }

    function openItemContextMenu(slotIdx, clientX, clientY) {
      const item = VL.inventory.slots[slotIdx];
      if (!item) return;

      const isEquip = !!item.equipSlot;
      const primaryLabel = isEquip ? 'Надеть' : 'Использовать';
      const canSplit = item.stackable && item.qty > 1;

      ctxMenu.innerHTML = `
        <div class="vl-ctx-header">${item.name}${item.qty > 1 ? ` (x${item.qty})` : ''}</div>
        <button class="vl-ctx-btn" id="vl-act-use">${primaryLabel}</button>
        ${canSplit ? '<button class="vl-ctx-btn" id="vl-act-split">Разъединить (кол-во)</button>' : ''}
        <button class="vl-ctx-btn danger" id="vl-act-drop">Выбросить</button>
      `;

      const menuW = 185, menuH = canSplit ? 135 : 105;
      const left = Math.min(window.innerWidth - menuW - 10, clientX + 6);
      const top = Math.min(window.innerHeight - menuH - 10, clientY + 6);
      ctxMenu.style.left = `${left}px`;
      ctxMenu.style.top = `${top}px`;
      ctxMenu.classList.add('open');

      document.getElementById('vl-act-use').onclick = () => {
        hideContextMenu();
        useInventoryItem(slotIdx);
      };

      if (canSplit) {
        document.getElementById('vl-act-split').onclick = () => {
          hideContextMenu();
          openSplitDialog(slotIdx);
        };
      }

      document.getElementById('vl-act-drop').onclick = () => {
        hideContextMenu();
        const dropped = VL.inventory.removeSlot(slotIdx);
        if (dropped && typeof VL.addChatMessage === 'function') {
          VL.addChatMessage(`${VL.player.name} выбросил «${dropped.name}»${dropped.qty > 1 ? ` (x${dropped.qty})` : ''}.`, '#d8b4fe');
        }
      };
    }

    function useInventoryItem(slotIdx) {
      const item = VL.inventory.slots[slotIdx];
      if (!item) return;

      // Если одежда / экипировка -> передаём в систему одежды (следующий файл clothes_menu.js подхватит событие)
      if (item.equipSlot) {
        VL.emit('inventory:equipRequest', { slotIdx, item });
        // Если модуль одежды ещё не подключён — базово надеваем в VL.player.outfit
        if (!VL._clothesMenuReady && VL.player.outfit) {
          const prevId = VL.player.outfit[item.equipSlot];
          VL.player.outfit[item.equipSlot] = item.id;
          if (item.equipSlot === 'mask') VL.player.inMask = true;
          if (item.equipSlot === 'armor') VL.player.armor = item.armorValue || 50;
          VL.inventory.removeSlot(slotIdx, 1);
          if (prevId && VL.itemCatalog[prevId]) VL.inventory.addItem(prevId, 1);
          if (typeof VL.addChatMessage === 'function') {
            VL.addChatMessage(`${VL.player.name} надел «${item.name}».`, '#d8b4fe');
          }
        }
        return;
      }

      // Если еда / напиток / аптечка
      if (item.hungerRestore && typeof VL.player.addHunger === 'function') VL.player.addHunger(item.hungerRestore);
      if (item.vigourRestore && typeof VL.player.addVigour === 'function') VL.player.addVigour(item.vigourRestore);
      if (item.hpRestore) VL.player.hp = Math.min(VL.player.maxHp || 100, VL.player.hp + item.hpRestore);

      VL.inventory.removeSlot(slotIdx, 1);
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`${VL.player.name} использовал «${item.name}».`, '#d8b4fe');
      }
      VL.emit('inventory:itemUsed', item);
    }

    function openSplitDialog(slotIdx) {
      const item = VL.inventory.slots[slotIdx];
      if (!item || item.qty <= 1) return;

      const freeSlot = VL.inventory.findFreeSlot();
      if (freeSlot === -1) {
        if (typeof VL.addChatMessage === 'function') {
          VL.addChatMessage('[Инвентарь] Нет свободного слота для разделения!', '#f87171');
        }
        return;
      }

      const rangeEl = document.getElementById('vl-split-range');
      const valEl = document.getElementById('vl-split-val');
      document.getElementById('vl-split-item-label').textContent = `${item.name} (всего: ${item.qty} шт.)`;
      rangeEl.max = item.qty - 1;
      rangeEl.value = Math.max(1, Math.floor(item.qty / 2));
      valEl.textContent = rangeEl.value;

      rangeEl.oninput = () => { valEl.textContent = rangeEl.value; };
      splitModal.classList.add('open');

      document.getElementById('vl-split-cancel').onclick = () => splitModal.classList.remove('open');
      document.getElementById('vl-split-ok').onclick = () => {
        const splitQty = parseInt(rangeEl.value, 10);
        const targetFree = VL.inventory.findFreeSlot();
        if (targetFree !== -1 && splitQty > 0 && splitQty < item.qty) {
          item.qty -= splitQty;
          VL.inventory.slots[targetFree] = Object.assign({}, item, { qty: splitQty });
          VL.inventory.render();
          VL.emit('inventory:updated', VL.inventory.slots);
        }
        splitModal.classList.remove('open');
      };
    }
    // Фильтры категорий
    invOverlay.querySelectorAll('.vl-inv-filter-btn[data-filter]').forEach(btn => {
      btn.onclick = () => {
        invOverlay.querySelectorAll('.vl-inv-filter-btn[data-filter]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        VL.inventory.filter = btn.dataset.filter;
        VL.inventory.render();
      };
    });

    document.getElementById('vl-inv-close').onclick = () => VL.inventory.close();
    invOverlay.addEventListener('click', (e) => {
      hideContextMenu();
      if (e.target === invOverlay) VL.inventory.close();
    });

    // Подключаем к лепестку «Инвентарь» в радиальном меню
    if (VL.radial && typeof VL.radial.onAction === 'function') {
      VL.radial.onAction('inventory', () => VL.inventory.open());
    }

    // Открытие / закрытие по Tab или I (когда не пишем в чат)
    VL.on('input:keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'Tab' || e.code === 'KeyI') {
        e.preventDefault();
        if (VL.inventory.isOpen) VL.inventory.close();
        else VL.inventory.open();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && VL.inventory.isOpen) {
        e.stopImmediatePropagation();
        VL.inventory.close();
      }
    }, true);

    // Команда в чате /giveitem для удобного теста предметов и одежды
    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('giveitem', {
        args: ['[предмет]', '[кол-во]'],
        suggestions: () => Object.keys(VL.itemCatalog),
        desc: 'Выдать предмет в инвентарь',
        exec: (args) => {
          const id = (args[0] || '').toLowerCase();
          const qty = Math.max(1, parseInt(args[1], 10) || 1);
          if (!VL.itemCatalog[id]) {
            return VL.addChatMessage(`[Ошибка] Предмет не найден. Доступны: ${Object.keys(VL.itemCatalog).join(', ')}`, '#f87171');
          }
          if (VL.inventory.addItem(id, qty)) {
            VL.addChatMessage(`[Инвентарь] Получен предмет: ${VL.itemCatalog[id].name} (x${qty})`, '#4ade80');
          }
        }
      });
    }
  });
})();
