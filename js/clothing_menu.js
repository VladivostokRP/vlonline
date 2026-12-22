const ClothingMenu = {
    isOpen: false,
    previewDirIdx: 0,
    previewDirs: ['down', 'down_right', 'right', 'up_right', 'up', 'up_left', 'left', 'down_left'],
    previewAnimTimer: null,
    previewPhase: 0,
    wardrobeSlots: [],
    totalWardrobeSlots: 24,
    selectedWardrobeIdx: null,
    selectedEquipSlot: null,
    dragPayload: null,
    container: null,
    _initialized: false,

    slotLabels: {
        head_1: 'Голова 1 (Убор)',
        head_2: 'Голова 2 (Лицо)',
        body_1: 'Тело 1 (База)',
        body_2: 'Тело 2 (Верх)',
        body_3: 'Тело 3 (Поверх)',
        legs: 'Штаны / Ноги',
        shoes: 'Обувь'
    },

    catalog: [
        { uid: 'c_cap_black', slot: 'head_1', name: 'Чёрная кепка', color: '#18181b', style: 'cap' },
        { uid: 'c_beanie_gray', slot: 'head_1', name: 'Серая шапка', color: '#475569', style: 'beanie' },
        { uid: 'c_peaked_blue', slot: 'head_1', name: 'Фуражка офицерская', color: '#172554', bandColor: '#dc2626', style: 'peaked_cap' },
        { uid: 'c_glasses_dark', slot: 'head_2', name: 'Чёрные очки', color: '#090d16', style: 'glasses' },
        { uid: 'c_mask_black', slot: 'head_2', name: 'Чёрная маска', color: '#111827', style: 'mask' },
        { uid: 'c_shirt_white', slot: 'body_1', name: 'Белая рубашка', color: '#f8fafc', style: 'tshirt' },
        { uid: 'c_tshirt_black', slot: 'body_1', name: 'Чёрная футболка', color: '#1e293b', style: 'tshirt' },
        { uid: 'c_hoodie_gray', slot: 'body_2', name: 'Серое худи с капюшоном', color: '#4b5563', shade: '#374151', style: 'hoodie', hood: true },
        { uid: 'c_hoodie_red', slot: 'body_2', name: 'Бордовое худи', color: '#7f1d1d', shade: '#450a0a', style: 'hoodie', hood: true },
        { uid: 'c_suit_navy', slot: 'body_2', name: 'Строгий синий пиджак', color: '#1e3a8a', shade: '#172554', style: 'suit', hood: false, tieColor: '#dc2626' },
        { uid: 'c_suit_black', slot: 'body_2', name: 'Чёрный пиджак', color: '#18181b', shade: '#09090b', style: 'suit', hood: false, tieColor: '#2563eb' },
        { uid: 'c_backpack_dark', slot: 'body_3', name: 'Городской рюкзак', color: '#1e293b', style: 'backpack' },
        { uid: 'c_backpack_red', slot: 'body_3', name: 'Красно-синий рюкзак', color: '#991b1b', style: 'backpack' },
        { uid: 'c_vest_tac', slot: 'body_3', name: 'Тактический жилет', color: '#111827', style: 'vest' },
        { uid: 'c_jeans_blue', slot: 'legs', name: 'Синие джинсы', color: '#1d4ed8', shade: '#1e3a8a', style: 'jeans' },
        { uid: 'c_pants_classic', slot: 'legs', name: 'Классические брюки', color: '#1e293b', shade: '#0f172a', style: 'pants' },
        { uid: 'c_sneakers_white', slot: 'shoes', name: 'Белые кроссовки', color: '#f1f5f9', sole: '#94a3b8', style: 'sneakers' },
        { uid: 'c_shoes_classic', slot: 'shoes', name: 'Чёрные туфли', color: '#090d16', sole: '#334155', style: 'shoes' }
    ],

    init() {
        if (this._initialized) return;
        this._initialized = true;
        this.wardrobeSlots = new Array(this.totalWardrobeSlots).fill(null);
        this._createContainer();
        this._hookRadialAndCommands();
        this._bindEsc();
    },

    _createContainer() {
        const frame = document.getElementById('viewport-frame') || document.body;
        const div = document.createElement('div');
        div.id = 'vl-clothing-modal';
        div.style.cssText = 'position:absolute;inset:0;background:rgba(5,7,12,0.78);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;z-index:74;font-family:"Segoe UI","Inter","Roboto",Arial,sans-serif;';
        frame.appendChild(div);
        this.container = div;
    },

    _bindEsc() {
        window.addEventListener('keydown', (e) => {
            if (this.isOpen && e.key === 'Escape') {
                e.preventDefault();
                this.close();
            }
        });
    },

    open() {
        if (typeof PlayerManager === 'undefined') return;
        this.isOpen = true;
        this.selectedWardrobeIdx = null;
        this.selectedEquipSlot = null;
        this.container.style.display = 'flex';
        this.renderHtml();
        this._startPreviewLoop();
    },

    close() {
        this.isOpen = false;
        this.dragPayload = null;
        if (this.previewAnimTimer) {
            clearInterval(this.previewAnimTimer);
            this.previewAnimTimer = null;
        }
        if (this.container) {
            this.container.style.display = 'none';
            this.container.innerHTML = '';
        }
    },

    addClothingToWardrobe(itemObj) {
        const freeIdx = this.wardrobeSlots.findIndex((s) => s === null);
        if (freeIdx === -1) {
            if (typeof HudManager !== 'undefined') {
                HudManager._addSystemMessage('[Гардероб] Нет свободного места в шкафу одежды.', '#f87171');
            }
            return false;
        }
        this.wardrobeSlots[freeIdx] = Object.assign({}, itemObj);
        if (this.isOpen) this.renderHtml();
        return true;
    },

    equipFromWardrobe(wardrobeIdx, targetSlotKey) {
        const item = this.wardrobeSlots[wardrobeIdx];
        if (!item) return;

        const slotKey = targetSlotKey || item.slot;
        if (item.slot !== slotKey) {
            HudManager._addSystemMessage('[Одежда] Этот предмет предназначен для слота: ' + (this.slotLabels[item.slot] || item.slot), '#f87171');
            return;
        }

        if (PlayerManager.equipment[slotKey]) {
            HudManager._addSystemMessage('[Одежда] Слот занят! Сначала снимите текущую вещь.', '#f87171');
            return;
        }

        PlayerManager.equipment[slotKey] = Object.assign({}, item);
        this.wardrobeSlots[wardrobeIdx] = null;
        if (this.selectedWardrobeIdx === wardrobeIdx) this.selectedWardrobeIdx = null;

        HudManager._addSystemMessage('* ' + HudManager.playerState.name + ' надел: ' + item.name, '#f0abfc');
        this.renderHtml();
    },

    unequipToWardrobe(slotKey, targetWardrobeIdx) {
        const current = PlayerManager.equipment[slotKey];
        if (!current) return;

        let destIdx = (typeof targetWardrobeIdx === 'number') ? targetWardrobeIdx : this.wardrobeSlots.findIndex((s) => s === null);
        if (destIdx === -1 || this.wardrobeSlots[destIdx] !== null) {
            destIdx = this.wardrobeSlots.findIndex((s) => s === null);
        }
        if (destIdx === -1) {
            HudManager._addSystemMessage('[Одежда] В гардеробе нет свободной ячейки.', '#f87171');
            return;
        }

        this.wardrobeSlots[destIdx] = Object.assign({}, current);
        PlayerManager.equipment[slotKey] = null;
        if (this.selectedEquipSlot === slotKey) this.selectedEquipSlot = null;

        HudManager._addSystemMessage('* ' + HudManager.playerState.name + ' снял: ' + current.name, '#f0abfc');
        this.renderHtml();
    },

    dropWardrobeItem(wardrobeIdx) {
        const item = this.wardrobeSlots[wardrobeIdx];
        if (!item) return;
        HudManager._addSystemMessage('* ' + HudManager.playerState.name + ' выбросил одежду «' + item.name + '»', '#f0abfc');
        this.wardrobeSlots[wardrobeIdx] = null;
        if (this.selectedWardrobeIdx === wardrobeIdx) this.selectedWardrobeIdx = null;
        this.renderHtml();
    },

    _buildItemMiniSvg(item) {
        if (!item) return '';
        const col = item.color || '#64748b';
        if (item.slot === 'head_1') {
            return '<svg viewBox="0 0 44 44" style="width:36px;height:36px;"><path d="M10,26 C10,15 34,15 34,26 Z" fill="' + col + '" stroke="#cbd5e1" stroke-width="1.3"/><rect x="10" y="25" width="28" height="3.5" rx="1.5" fill="' + col + '"/></svg>';
        }
        if (item.slot === 'head_2') {
            return '<svg viewBox="0 0 44 44" style="width:36px;height:36px;"><rect x="8" y="18" width="12" height="8" rx="2" fill="' + col + '" stroke="#94a3b8" stroke-width="1.3"/><rect x="24" y="18" width="12" height="8" rx="2" fill="' + col + '" stroke="#94a3b8" stroke-width="1.3"/><line x1="20" y1="21" x2="24" y2="21" stroke="#94a3b8" stroke-width="2"/></svg>';
        }
        if (item.slot === 'legs') {
            return '<svg viewBox="0 0 44 44" style="width:36px;height:36px;"><path d="M14,10 H30 L32,35 H24 L22,20 L20,35 H12 Z" fill="' + col + '" stroke="#94a3b8" stroke-width="1.2"/></svg>';
        }
        if (item.slot === 'shoes') {
            return '<svg viewBox="0 0 44 44" style="width:36px;height:36px;"><path d="M10,26 L14,17 H23 L26,23 L35,25 V30 H10 Z" fill="' + col + '" stroke="#cbd5e1" stroke-width="1.2"/><rect x="10" y="29" width="25" height="2.5" fill="' + (item.sole || '#e2e8f0') + '"/></svg>';
        }
        if (item.style === 'backpack') {
            return '<svg viewBox="0 0 44 44" style="width:36px;height:36px;"><rect x="12" y="11" width="20" height="24" rx="5" fill="' + col + '" stroke="#cbd5e1" stroke-width="1.3"/><rect x="15" y="16" width="14" height="8" rx="2" fill="rgba(255,255,255,0.18)"/></svg>';
        }
        return '<svg viewBox="0 0 44 44" style="width:36px;height:36px;"><path d="M13,11 L18,9 H26 L31,11 L36,20 L31,23 L29,18 V35 H15 V18 L13,23 L8,20 Z" fill="' + col + '" stroke="#cbd5e1" stroke-width="1.2"/></svg>';
    },
    _startPreviewLoop() {
        if (this.previewAnimTimer) clearInterval(this.previewAnimTimer);
        this.previewAnimTimer = setInterval(() => {
            if (!this.isOpen) {
                clearInterval(this.previewAnimTimer);
                this.previewAnimTimer = null;
                return;
            }
            this.previewPhase += 0.08;
            this._drawPreviewCanvas();
        }, 40);
    },

    _drawPreviewCanvas() {
        const cvs = document.getElementById('vl-cloth-preview-canvas');
        if (!cvs || typeof CharacterRenderer === 'undefined' || typeof PlayerManager === 'undefined') return;
        const ctx = cvs.getContext('2d');
        ctx.clearRect(0, 0, cvs.width, cvs.height);

        const grad = ctx.createRadialGradient(cvs.width * 0.5, cvs.height * 0.65, 10, cvs.width * 0.5, cvs.height * 0.65, 110);
        grad.addColorStop(0, 'rgba(56,189,248,0.16)');
        grad.addColorStop(1, 'rgba(15,23,42,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cvs.width, cvs.height);

        const dir = this.previewDirs[this.previewDirIdx % this.previewDirs.length];
        CharacterRenderer.drawHumanoid(ctx, {
            x: cvs.width * 0.5,
            y: 238,
            z: 0,
            dir: dir,
            phase: this.previewPhase,
            speedNorm: 0,
            scale: 2.35,
            equipment: PlayerManager.getActiveRenderEquipment(),
            skinColor: '#eab896',
            skinShadow: '#c68d68',
            hairColor: '#2c1e16',
            hairHighlight: '#543b2a'
        });
    },

    renderHtml() {
        if (!this.isOpen) return;

        const eq = PlayerManager.equipment;
        const leftSlotsOrder = ['head_1', 'head_2', 'body_1', 'body_2'];
        const rightSlotsOrder = ['body_3', 'legs', 'shoes'];

        const renderEquipSlotBox = (slotKey) => {
            const item = eq[slotKey];
            const isSel = this.selectedEquipSlot === slotKey;
            const borderCol = isSel ? '#38bdf8' : 'rgba(255,255,255,0.12)';
            return '' +
                '<div class="vl-eq-slot" data-slot="' + slotKey + '" draggable="' + (item ? 'true' : 'false') + '" style="width:96px;height:86px;border-radius:10px;background:rgba(15,20,30,0.9);border:1.5px solid ' + borderCol + ';padding:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:' + (item ? 'grab' : 'default') + ';position:relative;">' +
                '  <div style="font-size:9px;font-weight:700;color:#64748b;text-align:center;line-height:1.1;margin-bottom:3px;">' + this.slotLabels[slotKey] + '</div>' +
                (item
                    ? this._buildItemMiniSvg(item) + '<div style="font-size:9.5px;font-weight:700;color:#f8fafc;max-width:86px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px;">' + item.name + '</div>'
                    : '<div style="font-size:10px;color:#334155;">Пусто</div>') +
                '</div>';
        };

        let wardrobeGridHtml = '';
        for (let i = 0; i < this.totalWardrobeSlots; i++) {
            const item = this.wardrobeSlots[i];
            const isSel = this.selectedWardrobeIdx === i;
            const borderCol = isSel ? '#38bdf8' : 'rgba(255,255,255,0.08)';
            wardrobeGridHtml += '' +
                '<div class="vl-wd-slot" data-idx="' + i + '" draggable="' + (item ? 'true' : 'false') + '" style="width:94px;height:94px;border-radius:10px;background:rgba(20,23,30,0.9);border:1.5px solid ' + borderCol + ';padding:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:' + (item ? 'grab' : 'default') + ';user-select:none;">' +
                (item
                    ? this._buildItemMiniSvg(item) +
                      '<div style="font-size:10px;font-weight:700;color:#f8fafc;text-align:center;max-width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:4px;">' + item.name + '</div>' +
                      '<div style="font-size:8.5px;color:#94a3b8;margin-top:1px;">' + (this.slotLabels[item.slot] || '') + '</div>'
                    : '') +
                '</div>';
        }

        let footerHtml = '<div style="font-size:12px;color:#94a3b8;">Перетаскивайте вещи мышкой между гардеробом и слотами персонажа или выберите предмет.</div>';
        if (this.selectedWardrobeIdx !== null && this.wardrobeSlots[this.selectedWardrobeIdx]) {
            const it = this.wardrobeSlots[this.selectedWardrobeIdx];
            footerHtml = '' +
                '<div style="display:flex;align-items:center;justify-content:space-between;width:100%;">' +
                '  <div><strong style="color:#fff;font-size:13px;">' + it.name + '</strong> <span style="color:#94a3b8;font-size:11.5px;">(' + this.slotLabels[it.slot] + ')</span></div>' +
                '  <div style="display:flex;gap:8px;">' +
                '    <button id="vl-cl-equip-btn" style="padding:7px 14px;border-radius:7px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:12px;cursor:pointer;">Надеть</button>' +
                '    <button id="vl-cl-drop-btn" style="padding:7px 14px;border-radius:7px;border:none;background:#dc2626;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Выбросить</button>' +
                '  </div>' +
                '</div>';
        } else if (this.selectedEquipSlot && eq[this.selectedEquipSlot]) {
            const it = eq[this.selectedEquipSlot];
            footerHtml = '' +
                '<div style="display:flex;align-items:center;justify-content:space-between;width:100%;">' +
                '  <div><strong style="color:#38bdf8;font-size:13px;">Надето: ' + it.name + '</strong> <span style="color:#94a3b8;font-size:11.5px;">(' + this.slotLabels[this.selectedEquipSlot] + ')</span></div>' +
                '  <button id="vl-cl-unequip-btn" style="padding:7px 14px;border-radius:7px;border:none;background:#2563eb;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Снять в гардероб</button>' +
                '</div>';
        }

        this.container.innerHTML = '' +
            '<div style="width:940px;max-width:96vw;background:linear-gradient(180deg,rgba(15,18,24,0.98),rgba(9,11,15,0.99));border:1px solid rgba(255,255,255,0.12);border-radius:16px;box-shadow:0 32px 85px rgba(0,0,0,0.92);padding:20px 24px;color:#f8fafc;">' +
            '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
            '    <div><div style="font-size:20px;font-weight:800;">Гардероб и Экипировка</div><div style="font-size:12px;color:#94a3b8;">Многослойная одежда персонажа в реальном времени</div></div>' +
            '    <button id="vl-cl-close" style="width:32px;height:32px;border-radius:50%;border:none;background:rgba(255,255,255,0.1);color:#fff;font-size:16px;font-weight:700;cursor:pointer;">✕</button>' +
            '  </div>' +
            '  <div style="display:flex;gap:20px;align-items:stretch;">' +
            '    <div style="width:430px;background:rgba(12,15,22,0.85);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:14px;display:flex;justify-content:space-between;align-items:center;">' +
            '      <div style="display:flex;flex-direction:column;gap:8px;">' + leftSlotsOrder.map(renderEquipSlotBox).join('') + '</div>' +
            '      <div style="display:flex;flex-direction:column;align-items:center;">' +
            '        <canvas id="vl-cloth-preview-canvas" width="200" height="275"></canvas>' +
            '        <div style="display:flex;gap:8px;margin-top:6px;">' +
            '          <button id="vl-cl-rot-l" style="padding:5px 11px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:#1e293b;color:#fff;font-size:11.5px;cursor:pointer;">↺ Поворот</button>' +
            '          <button id="vl-cl-rot-r" style="padding:5px 11px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:#1e293b;color:#fff;font-size:11.5px;cursor:pointer;">Поворот ↻</button>' +
            '        </div>' +
            '      </div>' +
            '      <div style="display:flex;flex-direction:column;gap:8px;">' + rightSlotsOrder.map(renderEquipSlotBox).join('') + '</div>' +
            '    </div>' +
            '    <div style="flex:1;background:rgba(12,15,22,0.85);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:14px;display:flex;flex-direction:column;">' +
            '      <div style="font-size:13px;font-weight:800;color:#cbd5e1;margin-bottom:10px;">Шкаф одежды и аксессуаров (' + this.wardrobeSlots.filter(Boolean).length + ' / ' + this.totalWardrobeSlots + ')</div>' +
            '      <div style="max-height:330px;overflow-y:auto;display:grid;grid-template-columns:repeat(4,94px);gap:8px;padding-right:4px;">' + wardrobeGridHtml + '</div>' +
            '    </div>' +
            '  </div>' +
            '  <div style="margin-top:14px;padding:11px 16px;border-radius:10px;background:rgba(20,24,33,0.92);border:1px solid rgba(255,255,255,0.08);min-height:48px;display:flex;align-items:center;">' +
            footerHtml +
            '  </div>' +
            '</div>';

        this._drawPreviewCanvas();
        this._bindEvents();
    },

    _bindEvents() {
        const closeBtn = document.getElementById('vl-cl-close');
        if (closeBtn) closeBtn.onclick = () => this.close();

        const rotL = document.getElementById('vl-cl-rot-l');
        const rotR = document.getElementById('vl-cl-rot-r');
        if (rotL) rotL.onclick = () => { this.previewDirIdx = (this.previewDirIdx + 1) % this.previewDirs.length; this._drawPreviewCanvas(); };
        if (rotR) rotR.onclick = () => { this.previewDirIdx = (this.previewDirIdx - 1 + this.previewDirs.length) % this.previewDirs.length; this._drawPreviewCanvas(); };

        this.container.querySelectorAll('.vl-wd-slot').forEach((el) => {
            const idx = parseInt(el.getAttribute('data-idx'), 10);

            el.onclick = () => {
                this.selectedWardrobeIdx = this.wardrobeSlots[idx] ? idx : null;
                this.selectedEquipSlot = null;
                this.renderHtml();
            };

            el.ondragstart = (e) => {
                if (!this.wardrobeSlots[idx]) { e.preventDefault(); return; }
                this.dragPayload = { source: 'wardrobe', idx: idx };
                e.dataTransfer.effectAllowed = 'move';
            };

            el.ondragover = (e) => { e.preventDefault(); };

            el.ondrop = (e) => {
                e.preventDefault();
                if (!this.dragPayload) return;
                if (this.dragPayload.source === 'wardrobe' && this.dragPayload.idx !== idx) {
                    const tmp = this.wardrobeSlots[idx];
                    this.wardrobeSlots[idx] = this.wardrobeSlots[this.dragPayload.idx];
                    this.wardrobeSlots[this.dragPayload.idx] = tmp;
                    this.selectedWardrobeIdx = idx;
                    this.dragPayload = null;
                    this.renderHtml();
                } else if (this.dragPayload.source === 'equip') {
                    this.unequipToWardrobe(this.dragPayload.slotKey, idx);
                    this.dragPayload = null;
                }
            };
        });

        this.container.querySelectorAll('.vl-eq-slot').forEach((el) => {
            const slotKey = el.getAttribute('data-slot');

            el.onclick = () => {
                this.selectedEquipSlot = PlayerManager.equipment[slotKey] ? slotKey : null;
                this.selectedWardrobeIdx = null;
                this.renderHtml();
            };

            el.ondragstart = (e) => {
                if (!PlayerManager.equipment[slotKey]) { e.preventDefault(); return; }
                this.dragPayload = { source: 'equip', slotKey: slotKey };
                e.dataTransfer.effectAllowed = 'move';
            };

            el.ondragover = (e) => { e.preventDefault(); };

            el.ondrop = (e) => {
                e.preventDefault();
                if (this.dragPayload && this.dragPayload.source === 'wardrobe') {
                    this.equipFromWardrobe(this.dragPayload.idx, slotKey);
                    this.dragPayload = null;
                }
            };
        });

        const eqBtn = document.getElementById('vl-cl-equip-btn');
        if (eqBtn && this.selectedWardrobeIdx !== null) {
            eqBtn.onclick = () => this.equipFromWardrobe(this.selectedWardrobeIdx);
        }

        const dropBtn = document.getElementById('vl-cl-drop-btn');
        if (dropBtn && this.selectedWardrobeIdx !== null) {
            dropBtn.onclick = () => this.dropWardrobeItem(this.selectedWardrobeIdx);
        }

        const uneqBtn = document.getElementById('vl-cl-unequip-btn');
        if (uneqBtn && this.selectedEquipSlot) {
            uneqBtn.onclick = () => this.unequipToWardrobe(this.selectedEquipSlot);
        }
    },

    _hookRadialAndCommands() {
        const attach = () => {
            if (typeof RadialMenu === 'undefined' || !RadialMenu._getMenuItems || typeof HudManager === 'undefined') {
                setTimeout(attach, 30);
                return;
            }

            const origGetItems = RadialMenu._getMenuItems.bind(RadialMenu);
            RadialMenu._getMenuItems = (menuName) => {
                const items = origGetItems(menuName);
                if (menuName === 'root' && !items.some((it) => it.id === 'clothing_menu')) {
                    items.push({
                        id: 'clothing_menu',
                        label: 'Одежда',
                        icon: 'uniform',
                        available: true
                    });
                }
                return items;
            };

            const origSelect = RadialMenu._handleSectorSelect.bind(RadialMenu);
            RadialMenu._handleSectorSelect = (item) => {
                if (item.id === 'clothing_menu') {
                    RadialMenu.close(true);
                    this.open();
                    return;
                }
                origSelect(item);
            };

            const origSlash = HudManager._handleSlashCommand.bind(HudManager);
            HudManager._handleSlashCommand = (rawCommand) => {
                const cmd = rawCommand.trim().split(/\s+/)[0].toLowerCase();
                if (cmd === '/clothes' || cmd === '/wardrobe') {
                    this.open();
                    return;
                }
                if (cmd === '/giveclothes') {
                    let added = 0;
                    this.catalog.forEach((c) => {
                        if (this.addClothingToWardrobe(c)) added += 1;
                    });
                    HudManager._addSystemMessage('[Гардероб] В ваш шкаф добавлено ' + added + ' предметов одежды и аксессуаров!', '#86efac');
                    return;
                }
                prevSlashSafe(origSlash, rawCommand);
            };

            function prevSlashSafe(fn, raw) {
                fn(raw);
            }
        };
        attach();
    }
};

window.addEventListener('DOMContentLoaded', () => {
    ClothingMenu.init();
});
