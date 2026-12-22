const InventoryManager = {
    isOpen: false,
    cols: 5,
    rows: 10,
    totalSlots: 50,
    maxWeight: 50,
    slots: [],
    selectedSlotIdx: null,
    dragSourceIdx: null,
    container: null,
    _initialized: false,

    itemCatalog: {
        medkit: {
            id: 'medkit',
            name: 'Аптечка первой помощи',
            weight: 1.5,
            stackable: true,
            maxStack: 10,
            usable: true,
            iconColor: '#ef4444',
            iconType: 'medkit',
            desc: 'Восстанавливает +45 ед. здоровья'
        },
        bandage: {
            id: 'bandage',
            name: 'Стерильный бинт',
            weight: 0.3,
            stackable: true,
            maxStack: 20,
            usable: true,
            iconColor: '#f8fafc',
            iconType: 'bandage',
            desc: 'Останавливает кровотечение и лечит +15 HP'
        },
        coffee: {
            id: 'coffee',
            name: 'Горячий кофе',
            weight: 0.4,
            stackable: true,
            maxStack: 10,
            usable: true,
            iconColor: '#d97706',
            iconType: 'coffee',
            desc: 'Согревает организм (+0.6° к температуре тела)'
        },
        repair_kit: {
            id: 'repair_kit',
            name: 'Ремкомплект',
            weight: 4.0,
            stackable: true,
            maxStack: 5,
            usable: true,
            iconColor: '#38bdf8',
            iconType: 'tools',
            desc: 'Позволяет починить служебный или личный транспорт'
        },
        canister: {
            id: 'canister',
            name: 'Канистра бензина',
            weight: 5.0,
            stackable: true,
            maxStack: 5,
            usable: true,
            iconColor: '#22c55e',
            iconType: 'canister',
            desc: 'Заправляет +25 литров топлива в бак автомобиля'
        },
        tt_pistol: {
            id: 'tt_pistol',
            name: 'Пистолет ТТ',
            weight: 1.2,
            stackable: false,
            maxStack: 1,
            usable: true,
            iconColor: '#94a3b8',
            iconType: 'gun',
            desc: 'Нелегальное огнестрельное оружие (вещдок)'
        },
        ak47: {
            id: 'ak47',
            name: 'Автомат АК-47',
            weight: 3.8,
            stackable: false,
            maxStack: 1,
            usable: true,
            iconColor: '#b45309',
            iconType: 'rifle',
            desc: 'Автоматическое оружие калибра 7.62 мм (вещдок)'
        },
        mint_powder: {
            id: 'mint_powder',
            name: 'Мятная пудра',
            weight: 0.5,
            stackable: true,
            maxStack: 25,
            usable: false,
            iconColor: '#34d399',
            iconType: 'pouch',
            desc: 'Запрещённое вещество (изъято при обыске)'
        },
        lockpick: {
            id: 'lockpick',
            name: 'Отмычка для замков',
            weight: 0.2,
            stackable: true,
            maxStack: 15,
            usable: false,
            iconColor: '#fbbf24',
            iconType: 'key',
            desc: 'Инструмент для вскрытия замков (вещдок)'
        },
        ammo_box: {
            id: 'ammo_box',
            name: 'Незаконные патроны',
            weight: 1.0,
            stackable: true,
            maxStack: 50,
            usable: false,
            iconColor: '#f59e0b',
            iconType: 'ammo',
            desc: 'Боеприпасы без маркировки (вещдок)'
        }
    },

    init() {
        if (this._initialized) return;
        this._initialized = true;
        this.slots = new Array(this.totalSlots).fill(null);
        this._createContainer();
        this._hookRadialAndCommands();
        this._bindEsc();
    },

    _createContainer() {
        const frame = document.getElementById('viewport-frame') || document.body;
        const div = document.createElement('div');
        div.id = 'vl-inventory-modal';
        div.style.cssText = 'position:absolute;inset:0;background:rgba(5,7,12,0.72);backdrop-filter:blur(3px);display:none;align-items:center;justify-content:center;z-index:70;font-family:"Segoe UI","Inter","Roboto",Arial,sans-serif;';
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
        this.isOpen = true;
        this.container.style.display = 'flex';
        this.renderHtml();
    },

    close() {
        this.isOpen = false;
        this.dragSourceIdx = null;
        if (this.container) {
            this.container.style.display = 'none';
            this.container.innerHTML = '';
        }
    },

    getTotalWeight() {
        let total = 0;
        for (let i = 0; i < this.slots.length; i++) {
            const s = this.slots[i];
            if (s) {
                const meta = this.itemCatalog[s.itemId];
                const unitW = meta ? meta.weight : 1.0;
                total += unitW * s.count;
            }
        }
        return Math.round(total * 10) / 10;
    },

    addItem(itemId, count, customName) {
        const qty = Math.max(1, Math.floor(count || 1));
        const meta = this.itemCatalog[itemId] || {
            id: itemId,
            name: customName || itemId,
            weight: 1.0,
            stackable: true,
            maxStack: 20,
            usable: false,
            iconColor: '#94a3b8',
            iconType: 'box',
            desc: 'Предмет изъят или получен'
        };

        if (!this.itemCatalog[itemId]) {
            this.itemCatalog[itemId] = meta;
        }

        let remaining = qty;

        if (meta.stackable) {
            for (let i = 0; i < this.slots.length && remaining > 0; i++) {
                const s = this.slots[i];
                if (s && s.itemId === itemId && s.count < meta.maxStack) {
                    const space = meta.maxStack - s.count;
                    const addNow = Math.min(space, remaining);
                    s.count += addNow;
                    remaining -= addNow;
                }
            }
        }

        for (let i = 0; i < this.slots.length && remaining > 0; i++) {
            if (!this.slots[i]) {
                const putNow = meta.stackable ? Math.min(meta.maxStack, remaining) : 1;
                this.slots[i] = {
                    itemId: itemId,
                    name: meta.name,
                    count: putNow
                };
                remaining -= putNow;
            }
        }

        if (this.isOpen) this.renderHtml();
        return remaining === 0;
    },

    _moveOrStackSlot(fromIdx, toIdx) {
        if (fromIdx === toIdx || fromIdx === null || toIdx === null) return;
        const src = this.slots[fromIdx];
        const dst = this.slots[toIdx];
        if (!src) return;

        if (!dst) {
            this.slots[toIdx] = src;
            this.slots[fromIdx] = null;
            this.selectedSlotIdx = toIdx;
            return;
        }

        const meta = this.itemCatalog[src.itemId];
        if (src.itemId === dst.itemId && meta && meta.stackable && dst.count < meta.maxStack) {
            const space = meta.maxStack - dst.count;
            const moveQty = Math.min(space, src.count);
            dst.count += moveQty;
            src.count -= moveQty;
            if (src.count <= 0) {
                this.slots[fromIdx] = null;
            }
            this.selectedSlotIdx = toIdx;
            return;
        }

        this.slots[toIdx] = src;
        this.slots[fromIdx] = dst;
        this.selectedSlotIdx = toIdx;
    },

    _splitStack(slotIdx) {
        const slot = this.slots[slotIdx];
        if (!slot || slot.count < 2) return;

        const freeIdx = this.slots.findIndex((s) => s === null);
        if (freeIdx === -1) {
            HudManager._addSystemMessage('[Инвентарь] Нет свободной ячейки для разделения стака.', '#f87171');
            return;
        }

        const half = Math.floor(slot.count / 2);
        slot.count -= half;
        this.slots[freeIdx] = {
            itemId: slot.itemId,
            name: slot.name,
            count: half
        };
        this.selectedSlotIdx = freeIdx;
        this.renderHtml();
    },

    _dropSlot(slotIdx) {
        const slot = this.slots[slotIdx];
        if (!slot) return;
        const nick = HudManager.playerState.name;
        HudManager._addSystemMessage('* ' + nick + ' выбросил предмет «' + slot.name + '» (' + slot.count + ' шт.)', '#f0abfc');
        this.slots[slotIdx] = null;
        if (this.selectedSlotIdx === slotIdx) {
            this.selectedSlotIdx = null;
        }
        this.renderHtml();
    },

    _useSlot(slotIdx) {
        const slot = this.slots[slotIdx];
        if (!slot) return;
        const meta = this.itemCatalog[slot.itemId];
        const nick = HudManager.playerState.name;

        if (!meta || !meta.usable) {
            HudManager._addSystemMessage('[Инвентарь] Этот предмет нельзя использовать напрямую.', '#94a3b8');
            return;
        }

        let consume = true;
        if (slot.itemId === 'medkit') {
            HudManager.setHp(HudManager.playerState.hp + 45);
            HudManager._addSystemMessage('* ' + nick + ' использовал аптечку первой помощи (+45 HP)', '#f0abfc');
        } else if (slot.itemId === 'bandage') {
            HudManager.setHp(HudManager.playerState.hp + 15);
            HudManager._addSystemMessage('* ' + nick + ' перевязал рану стерильным бинтом (+15 HP)', '#f0abfc');
        } else if (slot.itemId === 'coffee') {
            HudManager.setBodyTemp(HudManager.playerState.bodyTemp + 0.6);
            HudManager._addSystemMessage('* ' + nick + ' выпил стакан горячего кофе (+0.6°)', '#f0abfc');
        } else if (slot.itemId === 'repair_kit') {
            HudManager._addSystemMessage('* ' + nick + ' применил ремкомплект для обслуживания транспорта', '#f0abfc');
        } else if (slot.itemId === 'canister') {
            if (typeof GarageManager !== 'undefined' && GarageManager.ownedCars.length > 0) {
                const car = GarageManager.ownedCars[0];
                car.fuel = Math.min(car.maxFuel, car.fuel + 25);
            }
            HudManager._addSystemMessage('* ' + nick + ' залил топливо из канистры (+25 л)', '#f0abfc');
        } else if (slot.itemId === 'tt_pistol' || slot.itemId === 'ak47') {
            consume = false;
            HudManager._addSystemMessage('* ' + nick + ' осмотрел «' + slot.name + '» и убрал обратно в сумку', '#f0abfc');
        }

        if (consume) {
            slot.count -= 1;
            if (slot.count <= 0) {
                this.slots[slotIdx] = null;
                if (this.selectedSlotIdx === slotIdx) this.selectedSlotIdx = null;
            }
        }
        this.renderHtml();
    },
    _buildItemIconSvg(iconType, color) {
        const c = color || '#94a3b8';
        if (iconType === 'medkit') {
            return '<svg viewBox="0 0 48 48" style="width:42px;height:42px;"><rect x="8" y="13" width="32" height="24" rx="5" fill="#dc2626" stroke="#fca5a5" stroke-width="1.5"/><path d="M18,13 V9 H30 V13" fill="none" stroke="#e2e8f0" stroke-width="2.5"/><rect x="22" y="19" width="4" height="12" fill="#ffffff"/><rect x="18" y="23" width="12" height="4" fill="#ffffff"/></svg>';
        }
        if (iconType === 'bandage') {
            return '<svg viewBox="0 0 48 48" style="width:42px;height:42px;"><rect x="12" y="10" width="24" height="28" rx="4" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/><rect x="12" y="20" width="24" height="8" fill="#38bdf8" opacity="0.75"/></svg>';
        }
        if (iconType === 'coffee') {
            return '<svg viewBox="0 0 48 48" style="width:42px;height:42px;"><polygon points="14,15 34,15 31,39 17,39" fill="#b45309" stroke="#fcd34d" stroke-width="1.4"/><rect x="12" y="11" width="24" height="4" rx="2" fill="#f8fafc"/><rect x="15" y="22" width="18" height="8" fill="#78350f"/></svg>';
        }
        if (iconType === 'tools') {
            return '<svg viewBox="0 0 48 48" style="width:42px;height:42px;"><rect x="8" y="16" width="32" height="20" rx="4" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.5"/><path d="M18,16 V11 H30 V16" fill="none" stroke="#cbd5e1" stroke-width="2.5"/><rect x="14" y="24" width="20" height="3" fill="#e0f2fe"/></svg>';
        }
        if (iconType === 'canister') {
            return '<svg viewBox="0 0 48 48" style="width:42px;height:42px;"><rect x="12" y="11" width="24" height="28" rx="5" fill="#16a34a" stroke="#86efac" stroke-width="1.5"/><line x1="17" y1="18" x2="31" y2="32" stroke="#14532d" stroke-width="2.5"/><line x1="31" y1="18" x2="17" y2="32" stroke="#14532d" stroke-width="2.5"/></svg>';
        }
        if (iconType === 'gun') {
            return '<svg viewBox="0 0 48 48" style="width:42px;height:42px;"><path d="M10,17 H36 V23 H23 L20,35 H13 L16,23 H10 Z" fill="#64748b" stroke="#cbd5e1" stroke-width="1.4"/></svg>';
        }
        if (iconType === 'rifle') {
            return '<svg viewBox="0 0 48 48" style="width:42px;height:42px;"><path d="M6,22 H42 V26 H28 L29,34 H24 L23,26 H17 L14,33 H9 L12,26 H6 Z" fill="#92400e" stroke="#fbbf24" stroke-width="1.2"/></svg>';
        }
        if (iconType === 'pouch') {
            return '<svg viewBox="0 0 48 48" style="width:42px;height:42px;"><rect x="13" y="12" width="22" height="25" rx="4" fill="rgba(52,211,153,0.28)" stroke="#6ee7b7" stroke-width="1.5"/><circle cx="24" cy="26" r="6" fill="#ecfdf5"/></svg>';
        }
        if (iconType === 'key') {
            return '<svg viewBox="0 0 48 48" style="width:42px;height:42px;"><circle cx="17" cy="24" r="6" fill="none" stroke="#fbbf24" stroke-width="2.5"/><path d="M23,24 H37 V29 M32,24 V28" stroke="#fbbf24" stroke-width="2.5" fill="none"/></svg>';
        }
        return '<svg viewBox="0 0 48 48" style="width:42px;height:42px;"><rect x="12" y="12" width="24" height="24" rx="5" fill="' + c + '" opacity="0.85" stroke="#e2e8f0" stroke-width="1.4"/></svg>';
    },

    renderHtml() {
        if (!this.isOpen) return;

        const totalW = this.getTotalWeight();
        const weightPct = Math.min(100, Math.round((totalW / this.maxWeight) * 100));
        const selectedSlot = (this.selectedSlotIdx !== null) ? this.slots[this.selectedSlotIdx] : null;
        const selectedMeta = selectedSlot ? this.itemCatalog[selectedSlot.itemId] : null;

        let gridHtml = '';
        for (let i = 0; i < this.totalSlots; i++) {
            const s = this.slots[i];
            const isSel = this.selectedSlotIdx === i;
            const borderCol = isSel ? 'rgba(56,189,248,0.85)' : 'rgba(255,255,255,0.08)';
            const bgCol = isSel ? 'rgba(30,41,59,0.92)' : 'rgba(24,26,31,0.88)';

            if (!s) {
                gridHtml += '' +
                    '<div class="vl-inv-slot" data-idx="' + i + '" style="width:98px;height:98px;border-radius:10px;background:' + bgCol + ';border:1.5px solid ' + borderCol + ';display:flex;align-items:center;justify-content:center;transition:0.12s;"></div>';
            } else {
                const meta = this.itemCatalog[s.itemId] || {};
                const countBadge = s.count > 1
                    ? '<div style="position:absolute;top:6px;right:8px;font-size:11px;font-weight:700;color:#cbd5e1;">' + s.count + ' шт.</div>'
                    : '';

                gridHtml += '' +
                    '<div class="vl-inv-slot" draggable="true" data-idx="' + i + '" style="position:relative;width:98px;height:98px;border-radius:10px;background:' + bgCol + ';border:1.5px solid ' + borderCol + ';display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px;cursor:grab;user-select:none;transition:0.12s;">' +
                    countBadge +
                    this._buildItemIconSvg(meta.iconType, meta.iconColor) +
                    '<div style="margin-top:5px;font-size:11px;font-weight:700;color:#f8fafc;text-align:center;line-height:1.15;max-width:88px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + s.name + '</div>' +
                    '</div>';
            }
        }

        let actionBarHtml = '';
        if (selectedSlot && selectedMeta) {
            const canSplit = selectedSlot.count >= 2;
            const canUse = Boolean(selectedMeta.usable);
            actionBarHtml = '' +
                '<div style="margin-top:12px;padding:12px 14px;border-radius:10px;background:rgba(24,26,31,0.95);border:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:space-between;gap:12px;">' +
                '  <div style="min-width:0;">' +
                '    <div style="font-size:13.5px;font-weight:800;color:#ffffff;">' + selectedSlot.name + ' <span style="color:#94a3b8;font-weight:600;">(' + selectedSlot.count + ' шт. • ' + (Math.round(selectedMeta.weight * selectedSlot.count * 10) / 10) + ' кг)</span></div>' +
                '    <div style="font-size:11.5px;color:#94a3b8;margin-top:2px;">' + selectedMeta.desc + '</div>' +
                '  </div>' +
                '  <div style="display:flex;gap:7px;flex-shrink:0;">' +
                (canUse ? '<button id="vl-inv-use" style="padding:7px 12px;border-radius:7px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:12px;cursor:pointer;">Использовать</button>' : '') +
                (canSplit ? '<button id="vl-inv-split" style="padding:7px 12px;border-radius:7px;border:none;background:#2563eb;color:#ffffff;font-weight:700;font-size:12px;cursor:pointer;">Разделить</button>' : '') +
                '    <button id="vl-inv-drop" style="padding:7px 12px;border-radius:7px;border:none;background:#dc2626;color:#ffffff;font-weight:700;font-size:12px;cursor:pointer;">Выбросить</button>' +
                '  </div>' +
                '</div>';
        } else {
            actionBarHtml = '' +
                '<div style="margin-top:12px;padding:10px 14px;border-radius:10px;background:rgba(24,26,31,0.65);border:1px solid rgba(255,255,255,0.06);font-size:12px;color:#64748b;text-align:center;">' +
                '  Выберите предмет в ячейке, чтобы использовать, разделить стак или выбросить. Перетаскивайте предметы мышкой для сортировки и объединения.' +
                '</div>';
        }

        this.container.innerHTML = '' +
            '<div style="width:568px;max-width:95vw;background:linear-gradient(180deg,rgba(16,18,22,0.97),rgba(11,13,16,0.99));border:1px solid rgba(255,255,255,0.12);border-radius:16px;box-shadow:0 30px 80px rgba(0,0,0,0.9);padding:20px 22px;color:#f8fafc;">' +
            '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
            '    <div style="font-size:21px;font-weight:800;letter-spacing:0.3px;">Инвентарь</div>' +
            '    <div style="display:flex;align-items:center;gap:14px;">' +
            '      <div style="font-size:12.5px;color:#94a3b8;font-weight:600;">Вес: <strong style="color:#e2e8f0;">' + totalW + ' / ' + this.maxWeight + ' кг</strong></div>' +
            '      <button id="vl-inv-close" style="width:30px;height:30px;border-radius:50%;border:none;background:rgba(255,255,255,0.1);color:#ffffff;font-size:15px;font-weight:700;cursor:pointer;">✕</button>' +
            '    </div>' +
            '  </div>' +
            '  <div style="max-height:430px;overflow-y:auto;padding-right:4px;display:grid;grid-template-columns:repeat(5,98px);gap:8px;">' +
            gridHtml +
            '  </div>' +
            '  <div style="margin-top:14px;">' +
            '    <div style="width:100%;height:4px;border-radius:2px;background:rgba(255,255,255,0.1);overflow:hidden;">' +
            '      <div style="width:' + weightPct + '%;height:100%;background:#ffffff;border-radius:2px;transition:0.2s;"></div>' +
            '    </div>' +
            '  </div>' +
            actionBarHtml +
            '</div>';

        this._bindEvents();
    },

    _bindEvents() {
        const closeBtn = document.getElementById('vl-inv-close');
        if (closeBtn) closeBtn.onclick = () => this.close();

        this.container.querySelectorAll('.vl-inv-slot').forEach((el) => {
            const idx = parseInt(el.getAttribute('data-idx'), 10);

            el.onclick = () => {
                this.selectedSlotIdx = this.slots[idx] ? idx : null;
                this.renderHtml();
            };

            el.ondragstart = (e) => {
                if (!this.slots[idx]) {
                    e.preventDefault();
                    return;
                }
                this.dragSourceIdx = idx;
                e.dataTransfer.effectAllowed = 'move';
            };

            el.ondragover = (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
            };

            el.ondrop = (e) => {
                e.preventDefault();
                if (this.dragSourceIdx !== null && this.dragSourceIdx !== idx) {
                    this._moveOrStackSlot(this.dragSourceIdx, idx);
                    this.dragSourceIdx = null;
                    this.renderHtml();
                }
            };
        });

        const useBtn = document.getElementById('vl-inv-use');
        if (useBtn && this.selectedSlotIdx !== null) {
            useBtn.onclick = () => this._useSlot(this.selectedSlotIdx);
        }

        const splitBtn = document.getElementById('vl-inv-split');
        if (splitBtn && this.selectedSlotIdx !== null) {
            splitBtn.onclick = () => this._splitStack(this.selectedSlotIdx);
        }

        const dropBtn = document.getElementById('vl-inv-drop');
        if (dropBtn && this.selectedSlotIdx !== null) {
            dropBtn.onclick = () => this._dropSlot(this.selectedSlotIdx);
        }
    },

    _hookRadialAndCommands() {
        const attach = () => {
            if (typeof RadialMenu === 'undefined' || !RadialMenu._handleSectorSelect || typeof HudManager === 'undefined' || !HudManager._handleSlashCommand) {
                setTimeout(attach, 30);
                return;
            }

            const prevSector = RadialMenu._handleSectorSelect.bind(RadialMenu);
            RadialMenu._handleSectorSelect = (item) => {
                if (item.id === 'inventory') {
                    RadialMenu.close(true);
                    this.open();
                    return;
                }
                prevSector(item);
            };

            const prevFriskModal = RadialMenu._openFriskModal.bind(RadialMenu);
            RadialMenu._openFriskModal = (bot) => {
                const origPockets = bot.pockets ? [...bot.pockets] : [];
                prevFriskModal(bot);
                if (RadialMenu.activeModal) {
                    RadialMenu.activeModal.querySelectorAll('.vl-confiscate-btn').forEach((btn) => {
                        const prevClick = btn.onclick;
                        btn.onclick = () => {
                            const idx = parseInt(btn.getAttribute('data-idx'), 10);
                            const itemObj = origPockets[idx];
                            if (prevClick) prevClick();
                            if (itemObj) {
                                this.addItem(itemObj.id, 1, itemObj.name);
                            }
                        };
                    });
                }
            };

            const prevSlash = HudManager._handleSlashCommand.bind(HudManager);
            HudManager._handleSlashCommand = (rawCommand) => {
                const parts = rawCommand.trim().split(/\s+/);
                const cmd = parts[0].toLowerCase();

                if (cmd === '/inv' || cmd === '/inventory') {
                    this.open();
                    return;
                }

                if (cmd === '/giveitem') {
                    const arg = (parts[1] || '').toLowerCase();
                    const qty = Math.max(1, parseInt(parts[2], 10) || 1);
                    if (arg && this.itemCatalog[arg]) {
                        this.addItem(arg, qty);
                        HudManager._addSystemMessage('[Инвентарь] Получен предмет: ' + this.itemCatalog[arg].name + ' (' + qty + ' шт.)', '#86efac');
                    } else {
                        this.addItem('medkit', 3);
                        this.addItem('bandage', 5);
                        this.addItem('coffee', 4);
                        this.addItem('repair_kit', 2);
                        this.addItem('canister', 2);
                        this.addItem('tt_pistol', 1);
                        HudManager._addSystemMessage('[Инвентарь] Выдан тестовый набор предметов в сумку.', '#86efac');
                    }
                    return;
                }

                prevSlash(rawCommand);
            };
        };
        attach();
    }
};

window.addEventListener('DOMContentLoaded', () => {
    InventoryManager.init();
});
