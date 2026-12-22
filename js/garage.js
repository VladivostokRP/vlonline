const GarageManager = {
    isOpen: false,
    selectedCarId: null,
    container: null,
    _initialized: false,

    ownedCars: [],

    presetCatalog: {
        m5: {
            model: 'BMW M5 Competition (F90)',
            bodyType: 'bmw_m5',
            plate: 'М555ММ 125',
            paintColor: '#1e3a8a',
            ownership: 'owned',
            govPrice: 12500000,
            fuel: 68,
            maxFuel: 68,
            condition: 100,
            mileage: 1420
        },
        mark2: {
            model: 'Toyota Mark II (JZX100)',
            bodyType: 'mark2',
            plate: 'К200ТТ 125',
            paintColor: '#f8fafc',
            ownership: 'owned',
            govPrice: 1850000,
            fuel: 55,
            maxFuel: 60,
            condition: 94,
            mileage: 184500
        },
        lc200: {
            model: 'Toyota Land Cruiser 200',
            bodyType: 'suv_lc200',
            plate: 'В200ОР 125',
            paintColor: '#11141a',
            ownership: 'rent',
            govPrice: 8900000,
            fuel: 85,
            maxFuel: 93,
            condition: 98,
            mileage: 42300
        }
    },

    init() {
        if (this._initialized) return;
        this._initialized = true;
        this._createContainer();
        this._hookRadialAndCommands();
        this._bindEsc();
    },

    _createContainer() {
        const frame = document.getElementById('viewport-frame') || document.body;
        const div = document.createElement('div');
        div.id = 'vl-garage-modal';
        div.style.cssText = 'position:absolute;inset:0;background:rgba(6,8,14,0.64);display:none;align-items:center;justify-content:center;z-index:55;font-family:"Segoe UI","Inter","Roboto",Arial,sans-serif;';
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
        if (!this.selectedCarId && this.ownedCars.length > 0) {
            this.selectedCarId = this.ownedCars[0].id;
        }
        this.container.style.display = 'flex';
        this.renderHtml();
    },

    close() {
        this.isOpen = false;
        if (this.container) {
            this.container.style.display = 'none';
            this.container.innerHTML = '';
        }
    },

    givePresetCar(key) {
        const cleanKey = String(key || '').toLowerCase().trim();
        const keys = Object.keys(this.presetCatalog);
        const chosenKey = this.presetCatalog[cleanKey]
            ? cleanKey
            : keys[this.ownedCars.length % keys.length];
        const tpl = this.presetCatalog[chosenKey];

        const carObj = {
            id: 'personal_' + Date.now() + '_' + Math.floor(Math.random() * 999),
            model: tpl.model,
            bodyType: tpl.bodyType,
            plate: tpl.plate,
            paintColor: tpl.paintColor,
            ownership: tpl.ownership,
            govPrice: tpl.govPrice,
            fuel: tpl.fuel,
            maxFuel: tpl.maxFuel,
            condition: tpl.condition,
            mileage: tpl.mileage,
            locked: true,
            trunkOpen: false
        };
        this.ownedCars.push(carObj);
        this.selectedCarId = carObj.id;
        return carObj;
    },

    _hookRadialAndCommands() {
        const attach = () => {
            if (typeof RadialMenu === 'undefined' || !RadialMenu._getMenuItems || !RadialMenu._handleSectorSelect || typeof HudManager === 'undefined') {
                setTimeout(attach, 30);
                return;
            }

            const prevGetItems = RadialMenu._getMenuItems.bind(RadialMenu);
            RadialMenu._getMenuItems = (menuName) => {
                if (menuName === 'main') {
                    const isEmployee = Boolean(RadialMenu.playerMembership && RadialMenu.playerMembership.factionId);
                    return [
                        { id: 'inventory', label: 'Инвентарь', icon: 'bag', available: true },
                        { id: 'phone', label: 'Телефон', icon: 'phone', available: true },
                        { id: 'clothes', label: 'Меню одежды', icon: 'shirt', available: true },
                        { id: 'garage_open', label: 'Гараж', icon: 'garage', available: true },
                        { id: 'interact_select', label: 'Взаимодействие', icon: 'users', available: true },
                        { id: 'my_docs', label: 'Документы', icon: 'doc', available: true },
                        { id: 'faction_panel', label: 'Меню фракции', icon: 'badge', available: isEmployee },
                        { id: 'anims', label: 'Анимации', icon: 'anim', available: true }
                    ];
                }
                return prevGetItems(menuName);
            };

            const prevSector = RadialMenu._handleSectorSelect.bind(RadialMenu);
            RadialMenu._handleSectorSelect = (item) => {
                if (item.id === 'garage_open') {
                    RadialMenu.close(true);
                    this.open();
                    return;
                }
                prevSector(item);
            };

            const prevSlash = HudManager._handleSlashCommand.bind(HudManager);
            HudManager._handleSlashCommand = (rawCommand) => {
                const parts = rawCommand.trim().split(/\s+/);
                const cmd = parts[0].toLowerCase();

                if (cmd === '/garage') {
                    this.open();
                    return;
                }

                if (cmd === '/givecar') {
                    const added = this.givePresetCar(parts[1]);
                    HudManager._addSystemMessage('[Гараж] В ваш гараж добавлен автомобиль: ' + added.model + ' [' + added.plate + ']', '#86efac');
                    return;
                }

                prevSlash(rawCommand);
            };
        };
        attach();
    },

    renderHtml() {
        if (!this.isOpen) return;

        const selected = this.ownedCars.find((c) => c.id === this.selectedCarId) || this.ownedCars[0] || null;
        if (selected) this.selectedCarId = selected.id;

        let listHtml = '';
        if (this.ownedCars.length === 0) {
            listHtml = '' +
                '<div style="padding:36px 20px;text-align:center;color:#94a3b8;background:rgba(9,13,20,0.75);border-radius:10px;border:1px solid rgba(255,255,255,0.08);">' +
                '  <div style="font-size:15px;font-weight:700;color:#e2e8f0;margin-bottom:6px;">В вашем гараже пока нет автомобилей</div>' +
                '  <div style="font-size:12.5px;">Приобретите транспорт в автосалоне или введите <span style="color:#38bdf8;">/givecar</span> (m5, mark2, lc200) для теста</div>' +
                '</div>';
        } else {
            listHtml = '<div style="display:flex;flex-direction:column;gap:8px;max-height:220px;overflow-y:auto;">';
            this.ownedCars.forEach((c) => {
                const active = selected && c.id === selected.id;
                const spawned = VehicleManager.isVehicleSpawned(c.id);
                const st = active
                    ? 'background:rgba(56,189,248,0.22);border-color:rgba(56,189,248,0.65);'
                    : 'background:rgba(15,20,30,0.85);border-color:rgba(255,255,255,0.08);';

                const badge = c.ownership === 'rent'
                    ? '<span style="color:#38bdf8;font-size:11.5px;font-weight:700;">Аренда</span>'
                    : '<span style="color:#4ade80;font-size:11.5px;font-weight:700;">Собственность</span>';

                listHtml += '' +
                    '<div class="vl-gr-item" data-cid="' + c.id + '" style="display:flex;align-items:center;justify-content:space-between;padding:11px 14px;border-radius:9px;border:1px solid transparent;cursor:pointer;' + st + '">' +
                    '  <div style="font-size:14px;font-weight:700;color:#ffffff;">' + c.model + ' <span style="color:#94a3b8;font-weight:600;">/ ' + c.plate + '</span></div>' +
                    '  <div style="display:flex;align-items:center;gap:10px;">' +
                    (spawned ? '<span style="color:#fde047;font-size:11.5px;font-weight:700;">● На карте</span>' : '') +
                    badge +
                    '  </div>' +
                    '</div>';
            });
            listHtml += '</div>';
        }

        let controlsHtml = '';
        if (selected) {
            const spawned = VehicleManager.isVehicleSpawned(selected.id);
            const sellPrice = Math.floor(selected.govPrice * 0.7);

            const spawnBtnHtml = spawned
                ? '<button id="vl-gr-despawn" style="padding:10px 12px;border-radius:8px;border:none;background:#dc2626;color:#ffffff;font-weight:700;font-size:13px;cursor:pointer;">Респавн (удалить)</button>'
                : '<button id="vl-gr-spawn" style="padding:10px 12px;border-radius:8px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:13px;cursor:pointer;">Заспавнить (ЛКМ)</button>';

            const lockBtnLabel = selected.locked ? 'Открыть замки 🔓' : 'Закрыть замки 🔒';
            const sellBtnLabel = selected.ownership === 'rent'
                ? 'Отказаться от аренды'
                : 'Продать государству (' + HudManager._formatNumber(sellPrice) + ' ₽)';

            controlsHtml = '' +
                '<div style="margin-top:16px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.1);">' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
                '    <div style="font-size:15px;font-weight:800;color:#ffffff;">' + selected.model + ' [' + selected.plate + ']</div>' +
                '    <div style="font-size:12px;color:' + (selected.locked ? '#f87171' : '#4ade80') + ';font-weight:700;">' + (selected.locked ? 'Двери закрыты' : 'Двери открыты') + '</div>' +
                '  </div>' +
                '  <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">' +
                spawnBtnHtml +
                '    <button id="vl-gr-lock" style="padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.9);color:#f8fafc;font-weight:600;font-size:13px;cursor:pointer;">' + lockBtnLabel + '</button>' +
                '    <button id="vl-gr-info" style="padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.9);color:#f8fafc;font-weight:600;font-size:13px;cursor:pointer;">Информация (бак / сост.)</button>' +
                '    <button id="vl-gr-pts" style="padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.9);color:#f8fafc;font-weight:600;font-size:13px;cursor:pointer;">Посмотреть ПТС</button>' +
                '    <button id="vl-gr-trunk" style="padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.9);color:#f8fafc;font-weight:600;font-size:13px;cursor:pointer;">Открыть багажник</button>' +
                '    <button id="vl-gr-sell" style="padding:10px 12px;border-radius:8px;border:none;background:rgba(220,38,38,0.25);border:1px solid rgba(248,113,113,0.45);color:#fecaca;font-weight:700;font-size:12.5px;cursor:pointer;">' + sellBtnLabel + '</button>' +
                '  </div>' +
                '</div>';
        }

        this.container.innerHTML = '' +
            '<div style="width:620px;max-width:94vw;background:linear-gradient(180deg,rgba(15,20,30,0.97),rgba(10,13,20,0.99));border:1px solid rgba(255,255,255,0.14);border-radius:14px;box-shadow:0 28px 70px rgba(0,0,0,0.88);padding:20px 24px;color:#f8fafc;">' +
            '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
            '    <div>' +
            '      <div style="font-size:19px;font-weight:800;color:#ffffff;">Личный гараж</div>' +
            '      <div style="font-size:12px;color:#94a3b8;">Транспорт в собственности и аренде (' + this.ownedCars.length + ')</div>' +
            '    </div>' +
            '    <button id="vl-gr-close" style="width:32px;height:32px;border-radius:50%;border:none;background:rgba(255,255,255,0.12);color:#ffffff;font-size:16px;font-weight:700;cursor:pointer;">✕</button>' +
            '  </div>' +
            listHtml +
            controlsHtml +
            '</div>';

        this._bindEvents(selected);
    },

    _bindEvents(selected) {
        const closeBtn = document.getElementById('vl-gr-close');
        if (closeBtn) closeBtn.onclick = () => this.close();

        this.container.querySelectorAll('.vl-gr-item').forEach((el) => {
            el.onclick = () => {
                this.selectedCarId = el.getAttribute('data-cid');
                this.renderHtml();
            };
        });

        if (!selected) return;

        const nick = HudManager.playerState.name;

        const spawnBtn = document.getElementById('vl-gr-spawn');
        if (spawnBtn) {
            spawnBtn.onclick = () => {
                this.close();
                VehicleManager.startSpawnPlacement({
                    id: selected.id,
                    model: selected.model,
                    bodyType: selected.bodyType,
                    plate: selected.plate,
                    paintColor: selected.paintColor,
                    isGov: false
                });
            };
        }

        const despawnBtn = document.getElementById('vl-gr-despawn');
        if (despawnBtn) {
            despawnBtn.onclick = () => {
                const removed = VehicleManager.despawnVehicleBySpecId(selected.id);
                if (removed) {
                    HudManager._addSystemMessage('* ' + nick + ' отправил личный автомобиль «' + selected.model + '» в гараж', '#f0abfc');
                    this.renderHtml();
                }
            };
        }

        const lockBtn = document.getElementById('vl-gr-lock');
        if (lockBtn) {
            lockBtn.onclick = () => {
                selected.locked = !selected.locked;
                const actionWord = selected.locked ? 'закрыл центральный замок' : 'открыл центральный замок';
                HudManager._addSystemMessage('* ' + nick + ' нажал на кнопку брелока и ' + actionWord + ' «' + selected.model + '»', '#f0abfc');
                this.renderHtml();
            };
        }

        const infoBtn = document.getElementById('vl-gr-info');
        if (infoBtn) {
            infoBtn.onclick = () => {
                HudManager._addSystemMessage(
                    '[Авто] ' + selected.model + ' [' + selected.plate + '] | Топливо: ' + selected.fuel + '/' + selected.maxFuel + ' л | Состояние: ' + selected.condition + '% | Пробег: ' + HudManager._formatNumber(selected.mileage) + ' км | Гос. цена: ' + HudManager._formatNumber(selected.govPrice) + ' ₽',
                    '#7dd3fc'
                );
            };
        }

        const ptsBtn = document.getElementById('vl-gr-pts');
        if (ptsBtn) {
            ptsBtn.onclick = () => {
                HudManager._addSystemMessage('Паспорт транспортного средства в бардачке. | ' + nick, '#7dd3fc');
                HudManager._addSystemMessage('* ' + nick + ' достал ПТС на «' + selected.model + '» [' + selected.plate + '] и изучил данные владельца', '#f0abfc');
            };
        }

        const trunkBtn = document.getElementById('vl-gr-trunk');
        if (trunkBtn) {
            trunkBtn.onclick = () => {
                selected.trunkOpen = !selected.trunkOpen;
                const st = selected.trunkOpen ? 'открыл багажник' : 'закрыл багажник';
                HudManager._addSystemMessage('* ' + nick + ' ' + st + ' автомобиля «' + selected.model + '» (вместимость: 30 кг, пока пусто)', '#f0abfc');
            };
        }

        const sellBtn = document.getElementById('vl-gr-sell');
        if (sellBtn) {
            sellBtn.onclick = () => {
                const isRent = selected.ownership === 'rent';
                const sellPrice = Math.floor(selected.govPrice * 0.7);
                const confirmText = isRent
                    ? 'Вы действительно хотите отказаться от аренды «' + selected.model + '»?'
                    : 'Продать «' + selected.model + '» государству за ' + HudManager._formatNumber(sellPrice) + ' ₽ (70% от гос. стоимости)?';

                if (!confirm(confirmText)) return;

                VehicleManager.despawnVehicleBySpecId(selected.id);
                this.ownedCars = this.ownedCars.filter((c) => c.id !== selected.id);
                this.selectedCarId = this.ownedCars.length > 0 ? this.ownedCars[0].id : null;

                if (!isRent) {
                    HudManager.addMoney(sellPrice);
                    HudManager._addSystemMessage('[Автосалон] Вы продали «' + selected.model + '» государству за ' + HudManager._formatNumber(sellPrice) + ' ₽.', '#4ade80');
                } else {
                    HudManager._addSystemMessage('[Аренда] Договор аренды на «' + selected.model + '» расторгнут.', '#cbd5e1');
                }
                this.renderHtml();
            };
        }
    }
};

window.addEventListener('DOMContentLoaded', () => {
    GarageManager.init();
});
