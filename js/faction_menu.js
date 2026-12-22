const FactionMenu = {
    isOpen: false,
    activeScreen: 'main',
    leaderTab: 'basic',
    selectedLeaderRank: 1,
    selectedMemberUid: 'self',
    searchQuery: '',
    container: null,
    _initialized: false,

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
        div.id = 'vl-faction-tablet';
        div.style.cssText = 'position:absolute;inset:0;background:rgba(6,8,14,0.68);display:none;align-items:center;justify-content:center;z-index:60;font-family:"Segoe UI","Inter","Roboto",Arial,sans-serif;';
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

    open(screenName) {
        const membership = RadialMenu.playerMembership;
        if (!membership || !membership.factionId) {
            HudManager._addSystemMessage('[Фракция] Вы не состоите во фракции. Для теста введите /makeleader', '#f87171');
            return;
        }
        const faction = FactionData.getFaction(membership.factionId);
        if (!faction) return;

        if (!this.selectedLeaderRank && faction.ranks.length > 0) {
            this.selectedLeaderRank = faction.ranks[0].level;
        }

        this.activeScreen = screenName || 'main';
        this.isOpen = true;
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

    _hookRadialAndCommands() {
        const attach = () => {
            if (typeof RadialMenu === 'undefined' || !RadialMenu._handleSectorSelect || typeof HudManager === 'undefined' || !HudManager._handleSlashCommand) {
                setTimeout(attach, 30);
                return;
            }
            const prevSector = RadialMenu._handleSectorSelect.bind(RadialMenu);
            RadialMenu._handleSectorSelect = (item) => {
                if (item.id === 'faction_panel') {
                    if (!item.available) {
                        HudManager._addSystemMessage('[Система] Не доступно.', '#f87171');
                        return;
                    }
                    RadialMenu.close(true);
                    this.open('main');
                    return;
                }
                prevSector(item);
            };

            const prevSlash = HudManager._handleSlashCommand.bind(HudManager);
            HudManager._handleSlashCommand = (rawCommand) => {
                const cmd = rawCommand.trim().split(/\s+/)[0].toLowerCase();
                if (cmd === '/fmenu' || cmd === '/lmenu') {
                    this.open(cmd === '/lmenu' ? 'leader' : 'main');
                    return;
                }
                prevSlash(rawCommand);
            };
        };
        attach();
    },

    _getRosterList() {
        const membership = RadialMenu.playerMembership;
        const factionId = membership.factionId;
        const list = [];

        list.push({
            uid: 'self',
            id: 1,
            isSelf: true,
            fullName: HudManager.playerState.name,
            rank: membership.rank,
            rankName: FactionData.getRankName(factionId, membership.rank),
            department: membership.department || 'Не назначен',
            tag: membership.tag || '',
            warnings: membership.warnings || 0,
            ref: null
        });

        BotManager.bots.forEach((b) => {
            if (b.factionId === factionId) {
                list.push({
                    uid: 'bot_' + b.id,
                    id: b.id,
                    isSelf: false,
                    fullName: b.fullName,
                    rank: b.rank,
                    rankName: FactionData.getRankName(factionId, b.rank),
                    department: b.department || 'Не назначен',
                    tag: b.tag || '',
                    warnings: b.warnings || 0,
                    ref: b
                });
            }
        });

        return list;
    },

    renderHtml() {
        if (!this.isOpen) return;
        const membership = RadialMenu.playerMembership;
        const faction = FactionData.getFaction(membership.factionId);
        if (!faction) return;

        let innerHtml = '';
        if (this.activeScreen === 'main') {
            innerHtml = this._buildMainScreenHtml(faction, membership);
        } else if (this.activeScreen === 'leader') {
            innerHtml = this._buildLeaderScreenHtml(faction, membership);
        } else if (this.activeScreen === 'vehicles_spawn') {
            innerHtml = this._buildVehicleSpawnScreenHtml(faction, membership);
        } else if (this.activeScreen === 'database') {
            innerHtml = this._buildDatabaseScreenHtml(faction);
        }

        this.container.innerHTML = '' +
            '<div style="width:1120px;max-width:95vw;height:640px;max-height:92vh;background:linear-gradient(145deg,#271f47 0%,#1c1938 48%,#15172e 100%);border:1px solid rgba(255,255,255,0.14);border-radius:16px;box-shadow:0 32px 80px rgba(0,0,0,0.9);display:flex;flex-direction:column;overflow:hidden;color:#ffffff;">' +
            innerHtml +
            '</div>';

        this._bindScreenEvents(faction, membership);
    },

    _buildHeaderHtml(titleText, showBudget, budgetValue, showBackBtn) {
        const budgetHtml = showBudget
            ? '<div style="background:linear-gradient(180deg,rgba(34,197,94,0.25),rgba(22,163,74,0.35));border:1.5px solid #4ade80;border-radius:10px;padding:6px 22px;font-weight:800;font-size:20px;color:#ecfdf5;box-shadow:0 0 20px rgba(74,222,128,0.22);">' + HudManager._formatNumber(budgetValue) + ' ₽</div>'
            : '';

        const backHtml = showBackBtn
            ? '<button id="vl-fm-back" style="padding:7px 14px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#e2e8f0;font-size:13px;font-weight:600;cursor:pointer;">← В меню фракции</button>'
            : '<div></div>';

        return '' +
            '<div style="height:64px;padding:0 24px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.08);background:rgba(12,10,26,0.35);flex-shrink:0;">' +
            '  <div style="display:flex;align-items:center;gap:14px;">' + backHtml + '<span style="font-size:24px;font-weight:800;letter-spacing:0.6px;text-transform:uppercase;">' + titleText + '</span></div>' +
            '  <div>' + budgetHtml + '</div>' +
            '  <button id="vl-fm-close" style="width:34px;height:34px;border-radius:50%;border:none;background:#ffffff;color:#1e1b4b;font-size:18px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>' +
            '</div>';
    },

    _buildMainScreenHtml(faction, membership) {
        const roster = this._getRosterList();
        const q = this.searchQuery.trim().toLowerCase();
        const filtered = roster.filter((m) => {
            if (!q) return true;
            return m.fullName.toLowerCase().includes(q) ||
                m.rankName.toLowerCase().includes(q) ||
                String(m.id).includes(q) ||
                m.department.toLowerCase().includes(q) ||
                m.tag.toLowerCase().includes(q);
        });

        let selected = filtered.find((m) => m.uid === this.selectedMemberUid) || filtered[0] || roster[0];
        if (selected) this.selectedMemberUid = selected.uid;

        let rowsHtml = '';
        filtered.forEach((m) => {
            const isSel = selected && m.uid === selected.uid;
            const rowBg = isSel ? 'background:rgba(99,102,241,0.32);border-color:rgba(129,140,248,0.65);' : 'background:rgba(255,255,255,0.04);border-color:transparent;';
            const tagBadge = m.tag
                ? '<span style="color:#38bdf8;font-weight:700;">[' + m.tag + ']</span>'
                : '<span style="color:#64748b;">—</span>';

            rowsHtml += '' +
                '<div class="vl-fm-row" data-uid="' + m.uid + '" style="display:grid;grid-template-columns:56px 1.4fr 1.1fr 0.8fr 85px;align-items:center;padding:10px 14px;border-radius:9px;border:1px solid transparent;cursor:pointer;margin-bottom:6px;' + rowBg + '">' +
                '  <div style="font-weight:700;color:#cbd5e1;">' + m.id + '</div>' +
                '  <div>' +
                '    <div style="font-weight:700;font-size:14px;color:#ffffff;">' + m.fullName + '</div>' +
                '    <div style="font-size:12px;color:#f87171;font-weight:600;">' + m.rankName + ' (' + m.rank + ')</div>' +
                '  </div>' +
                '  <div style="font-size:12.5px;color:#e2e8f0;">' + m.department + '</div>' +
                '  <div style="font-size:12.5px;">' + tagBadge + '</div>' +
                '  <div style="font-weight:700;color:#e2e8f0;text-align:right;">' + m.warnings + '/3</div>' +
                '</div>';
        });

        const storageStateText = faction.storageOpen ? 'ОТКРЫТ' : 'ЗАКРЫТ';
        const storageColor = faction.storageOpen ? '#4ade80' : '#ef4444';
        const toggleKnobPos = faction.storageOpen ? 'left:34px;background:#22c55e;' : 'left:4px;background:#ffffff;';

        const isLeaderRank = membership.rank >= FactionData.getMaxRankLevel(faction.id) - 1;

        return this._buildHeaderHtml(faction.name, true, faction.budget, false) +
            '<div style="flex:1;display:flex;padding:18px 22px;gap:18px;overflow:hidden;">' +
            '  <div style="width:195px;display:flex;flex-direction:column;gap:12px;flex-shrink:0;">' +
            '    <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:14px;">' +
            '      <div style="font-size:15px;font-weight:700;">Склад</div>' +
            '      <div style="font-size:17px;font-weight:800;color:' + storageColor + ';margin:2px 0 6px;">' + storageStateText + '</div>' +
            '      <div style="font-size:11.5px;color:#94a3b8;margin-bottom:10px;">Открыть/закрыть склад</div>' +
            '      <div id="vl-fm-storage-toggle" style="width:62px;height:30px;border-radius:15px;background:rgba(15,23,42,0.85);border:1px solid rgba(255,255,255,0.18);position:relative;cursor:pointer;">' +
            '        <div style="width:22px;height:22px;border-radius:50%;position:absolute;top:3px;transition:0.15s;' + toggleKnobPos + '"></div>' +
            '      </div>' +
            '    </div>' +
            '    <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:14px;">' +
            '      <div style="font-size:15px;font-weight:800;line-height:1.15;">АВТО-<br>МОБИЛИ</div>' +
            '      <div style="font-size:11.5px;color:#94a3b8;margin:6px 0 10px;">Спавн авто организации</div>' +
            '      <button id="vl-fm-cars-btn" style="width:100%;padding:8px 0;border-radius:8px;border:none;background:#38bdf8;color:#0f172a;font-weight:700;font-size:13px;cursor:pointer;">Заспавнить</button>' +
            '    </div>' +
            '    <button id="vl-fm-db-btn" style="padding:11px 12px;border-radius:11px;border:1px solid rgba(248,113,113,0.4);background:rgba(220,38,38,0.18);color:#fecaca;font-weight:700;font-size:13px;cursor:pointer;">База данных МВД</button>' +
            '    <button id="vl-fm-leader-btn" style="margin-top:auto;padding:14px 10px;border-radius:12px;border:1.5px solid rgba(255,255,255,0.35);background:rgba(255,255,255,0.08);color:#ffffff;font-weight:800;font-size:14px;cursor:pointer;text-transform:uppercase;">' + (isLeaderRank ? 'Меню лидера' : 'Меню лидера') + '</button>' +
            '  </div>' +
            '  <div style="flex:1;display:flex;flex-direction:column;overflow:hidden;">' +
            '    <input id="vl-fm-search" type="text" value="' + this.searchQuery + '" placeholder="Введите ник, ранг, отдел или ID игрока..." style="width:100%;padding:10px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:rgba(15,18,34,0.72);color:#ffffff;font-size:13.5px;outline:none;margin-bottom:12px;">' +
            '    <div style="display:grid;grid-template-columns:56px 1.4fr 1.1fr 0.8fr 85px;padding:6px 14px;font-size:12px;font-weight:700;color:#94a3b8;border-bottom:1px solid rgba(255,255,255,0.08);margin-bottom:8px;">' +
            '      <div>ID</div><div>Имя и ранг</div><div>Отдел</div><div>ТЭГ</div><div style="text-align:right;">Выговоры</div>' +
            '    </div>' +
            '    <div style="flex:1;overflow-y:auto;padding-right:4px;">' + rowsHtml + '</div>' +
            '    <div style="margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:space-between;gap:12px;">' +
            '      <div style="display:flex;flex-direction:column;gap:6px;min-width:155px;">' +
            '        <div style="padding:6px 12px;border-radius:8px;border:1px solid #4ade80;background:rgba(34,197,94,0.16);font-size:12.5px;font-weight:700;color:#bbf7d0;">● В сети: ' + roster.length + '</div>' +
            '        <div style="padding:6px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.06);font-size:12px;color:#e2e8f0;">Всего участников: ' + roster.length + '</div>' +
            '      </div>' +
            '      <div style="font-size:17px;font-weight:800;text-transform:uppercase;text-align:center;max-width:165px;line-height:1.2;">' + (selected ? selected.fullName : '') + '</div>' +
            '      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;">' +
            '        <button class="vl-act-btn" data-act="promote" style="padding:8px 10px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Повысить ↑</button>' +
            '        <button class="vl-act-btn" data-act="unwarn" style="padding:8px 10px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Снять выговор</button>' +
            '        <button class="vl-act-btn" data-act="tag" style="padding:8px 10px;border-radius:7px;border:none;background:rgba(255,255,255,0.16);color:#fff;font-weight:600;font-size:12px;cursor:pointer;">Установить тег</button>' +
            '        <button class="vl-act-btn" data-act="dept" style="padding:8px 10px;border-radius:7px;border:none;background:rgba(56,189,248,0.28);color:#e0f2fe;font-weight:600;font-size:12px;cursor:pointer;">Сменить отдел</button>' +
            '        <button class="vl-act-btn" data-act="demote" style="padding:8px 10px;border-radius:7px;border:none;background:#dc2626;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Понизить ↓</button>' +
            '        <button class="vl-act-btn" data-act="warn" style="padding:8px 10px;border-radius:7px;border:none;background:#dc2626;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Выдать выговор</button>' +
            '        <button class="vl-act-btn" data-act="bonus" style="padding:8px 10px;border-radius:7px;border:none;background:rgba(255,255,255,0.16);color:#fff;font-weight:600;font-size:12px;cursor:pointer;">Выдать премию</button>' +
            '        <button class="vl-act-btn" data-act="fire" style="padding:8px 10px;border-radius:7px;border:none;background:#b91c1c;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Уволить</button>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '</div>';
    },

    _buildLeaderScreenHtml(faction) {
        const tabs = [
            { id: 'basic', title: 'Основные права', sub: 'Принимать/увольнять и т.д.' },
            { id: 'faction', title: 'Фракционные права', sub: 'Права Правительства' },
            { id: 'vehicles', title: 'Автомобили', sub: 'Доступ к автомобилям' },
            { id: 'ranks', title: 'Редактировать ранги', sub: 'Создание и названия рангов' },
            { id: 'depts', title: 'Редактировать отделы', sub: 'Управление отделами' }
        ];

        let leftTabsHtml = '';
        tabs.forEach((t) => {
            const active = this.leaderTab === t.id;
            const st = active ? 'background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.32);' : 'background:transparent;border-color:transparent;';
            leftTabsHtml += '' +
                '<div class="vl-ld-tab" data-tab="' + t.id + '" style="padding:11px 13px;border-radius:10px;border:1px solid transparent;cursor:pointer;margin-bottom:6px;' + st + '">' +
                '  <div style="font-size:13.5px;font-weight:700;color:#ffffff;">' + t.title + '</div>' +
                '  <div style="font-size:11px;color:#94a3b8;margin-top:2px;">' + t.sub + '</div>' +
                '</div>';
        });

        let rankOptions = '';
        faction.ranks.forEach((r) => {
            const sel = r.level === this.selectedLeaderRank ? ' selected' : '';
            rankOptions += '<option value="' + r.level + '"' + sel + '>' + r.name + ' (' + r.level + ' ранг)</option>';
        });

        const showRankSelector = (this.leaderTab === 'basic' || this.leaderTab === 'faction' || this.leaderTab === 'vehicles');
        const selectorHtml = showRankSelector
            ? '<select id="vl-ld-rank-sel" style="padding:8px 14px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#161430;color:#ffffff;font-size:13.5px;font-weight:600;outline:none;">' + rankOptions + '</select>'
            : '';

        let rightBodyHtml = '';
        let rightHeaderTitle = '';

        if (this.leaderTab === 'basic' || this.leaderTab === 'faction') {
            rightHeaderTitle = this.leaderTab === 'basic' ? 'ОСНОВНЫЕ ПРАВА' : 'ФРАКЦИОННЫЕ ПРАВА';
            const catalog = this.leaderTab === 'basic' ? FactionData.basicPermCatalog : FactionData.factionPermCatalog;
            const permMap = faction.rankPermissions[this.selectedLeaderRank] || {};

            rightBodyHtml = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">';
            catalog.forEach((p) => {
                const enabled = Boolean(permMap[p.key]);
                const bg = enabled ? 'background:#22c55e;' : 'background:rgba(15,23,42,0.85);';
                const knob = enabled ? 'left:30px;background:#ffffff;' : 'left:4px;background:#94a3b8;';
                rightBodyHtml += '' +
                    '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">' +
                    '  <div style="padding-right:10px;">' +
                    '    <div style="font-size:14.5px;font-weight:700;">' + p.label + '</div>' +
                    '    <div style="font-size:11.5px;color:#94a3b8;margin-top:2px;">' + p.desc + '</div>' +
                    '  </div>' +
                    '  <div class="vl-perm-toggle" data-key="' + p.key + '" style="width:54px;height:28px;border-radius:14px;position:relative;cursor:pointer;flex-shrink:0;border:1px solid rgba(255,255,255,0.18);' + bg + '">' +
                    '    <div style="width:20px;height:20px;border-radius:50%;position:absolute;top:3px;transition:0.15s;' + knob + '"></div>' +
                    '  </div>' +
                    '</div>';
            });
            rightBodyHtml += '</div>';
        } else if (this.leaderTab === 'vehicles') {
            rightHeaderTitle = 'АВТОМОБИЛИ';
            const vMap = faction.vehicleAccessByRank[this.selectedLeaderRank] || {};
            rightBodyHtml = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">';
            faction.vehicles.forEach((v) => {
                const enabled = Boolean(vMap[v.id]);
                const bg = enabled ? 'background:#22c55e;' : 'background:rgba(15,23,42,0.85);';
                const knob = enabled ? 'left:30px;background:#ffffff;' : 'left:4px;background:#94a3b8;';
                rightBodyHtml += '' +
                    '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">' +
                    '  <div>' +
                    '    <div style="font-size:14px;font-weight:700;">' + v.model + '</div>' +
                    '    <div style="font-size:11.5px;color:#94a3b8;margin-top:2px;">Госномер: ' + v.plate + '</div>' +
                    '  </div>' +
                    '  <div class="vl-veh-toggle" data-vid="' + v.id + '" style="width:54px;height:28px;border-radius:14px;position:relative;cursor:pointer;flex-shrink:0;border:1px solid rgba(255,255,255,0.18);' + bg + '">' +
                    '    <div style="width:20px;height:20px;border-radius:50%;position:absolute;top:3px;transition:0.15s;' + knob + '"></div>' +
                    '  </div>' +
                    '</div>';
            });
            rightBodyHtml += '</div>';
        } else if (this.leaderTab === 'ranks') {
            rightHeaderTitle = 'РЕДАКТИРОВАТЬ РАНГИ';
            rightBodyHtml = '' +
                '<div style="display:flex;gap:10px;margin-bottom:14px;">' +
                '  <input id="vl-new-rank-name" type="text" placeholder="Название нового ранга..." style="flex:1;padding:9px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.18);background:#121028;color:#fff;font-size:13.5px;outline:none;">' +
                '  <button id="vl-add-rank-btn" style="padding:9px 18px;border-radius:8px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:13px;cursor:pointer;">+ Добавить ранг</button>' +
                '</div>' +
                '<div style="display:flex;flex-direction:column;gap:8px;">';
            faction.ranks.forEach((r) => {
                rightBodyHtml += '' +
                    '<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:8px;background:rgba(255,255,255,0.05);">' +
                    '  <span style="width:72px;font-weight:700;color:#94a3b8;">Ранг ' + r.level + '</span>' +
                    '  <input class="vl-rank-rename-inp" data-lvl="' + r.level + '" type="text" value="' + r.name + '" style="flex:1;padding:7px 10px;border-radius:6px;border:1px solid rgba(255,255,255,0.15);background:#121028;color:#fff;font-size:13px;outline:none;">' +
                    '  <button class="vl-rank-save-btn" data-lvl="' + r.level + '" style="padding:7px 12px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-weight:600;font-size:12px;cursor:pointer;">Сохранить</button>' +
                    (faction.ranks.length > 1
                        ? '<button class="vl-rank-del-btn" data-lvl="' + r.level + '" style="padding:7px 10px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Удалить</button>'
                        : '') +
                    '</div>';
            });
            rightBodyHtml += '</div>';
        } else if (this.leaderTab === 'depts') {
            rightHeaderTitle = 'РЕДАКТИРОВАТЬ ОТДЕЛЫ';
            rightBodyHtml = '' +
                '<div style="display:flex;gap:10px;margin-bottom:14px;">' +
                '  <input id="vl-new-dept-name" type="text" placeholder="Название нового отдела..." style="flex:1;padding:9px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.18);background:#121028;color:#fff;font-size:13.5px;outline:none;">' +
                '  <button id="vl-add-dept-btn" style="padding:9px 18px;border-radius:8px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:13px;cursor:pointer;">+ Создать отдел</button>' +
                '</div>' +
                '<div style="display:flex;flex-direction:column;gap:8px;">';
            faction.departments.forEach((dName, idx) => {
                rightBodyHtml += '' +
                    '<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:8px;background:rgba(255,255,255,0.05);">' +
                    '  <input class="vl-dept-rename-inp" data-idx="' + idx + '" type="text" value="' + dName + '" style="flex:1;padding:7px 10px;border-radius:6px;border:1px solid rgba(255,255,255,0.15);background:#121028;color:#fff;font-size:13px;outline:none;">' +
                    '  <button class="vl-dept-save-btn" data-idx="' + idx + '" style="padding:7px 12px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-weight:600;font-size:12px;cursor:pointer;">Переименовать</button>' +
                    (faction.departments.length > 1
                        ? '<button class="vl-dept-del-btn" data-idx="' + idx + '" style="padding:7px 10px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Удалить</button>'
                        : '') +
                    '</div>';
            });
            rightBodyHtml += '</div>';
        }

        return this._buildHeaderHtml(faction.name + ' — Меню лидера', false, 0, true) +
            '<div style="flex:1;display:flex;padding:18px 22px;gap:18px;overflow:hidden;">' +
            '  <div style="width:230px;display:flex;flex-direction:column;background:rgba(255,255,255,0.04);border-radius:12px;padding:12px;flex-shrink:0;">' +
            '    <div>' + leftTabsHtml + '</div>' +
            '    <button id="vl-ld-announce" style="margin-top:auto;padding:13px 10px;border-radius:12px;border:1.5px solid rgba(255,255,255,0.35);background:rgba(255,255,255,0.08);color:#ffffff;font-weight:800;font-size:13px;cursor:pointer;text-transform:uppercase;">Фракционное уведомление</button>' +
            '  </div>' +
            '  <div style="flex:1;display:flex;flex-direction:column;background:rgba(255,255,255,0.04);border-radius:12px;padding:18px;overflow:hidden;">' +
            '    <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid rgba(255,255,255,0.1);">' +
            '      <div style="font-size:22px;font-weight:800;">' + rightHeaderTitle + '</div>' +
            '      <div>' + selectorHtml + '</div>' +
            '    </div>' +
            '    <div style="flex:1;overflow-y:auto;padding-right:4px;">' + rightBodyHtml + '</div>' +
            '  </div>' +
            '</div>';
    },

    _buildVehicleSpawnScreenHtml(faction, membership) {
        let cardsHtml = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">';
        faction.vehicles.forEach((v) => {
            const allowed = FactionData.canDriveVehicle(membership, v.id);
            const btnHtml = allowed
                ? '<button class="vl-spawn-car-btn" data-vid="' + v.id + '" style="padding:8px 16px;border-radius:8px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:13px;cursor:pointer;">Выбрать место (ЛКМ)</button>'
                : '<span style="padding:6px 12px;border-radius:7px;background:rgba(239,68,68,0.2);color:#fca5a5;font-size:12px;font-weight:700;">Не доступно по рангу</span>';

            cardsHtml += '' +
                '<div style="display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-radius:11px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);">' +
                '  <div>' +
                '    <div style="font-size:15px;font-weight:700;color:#ffffff;">' + v.model + '</div>' +
                '    <div style="font-size:12px;color:#94a3b8;margin-top:3px;">Госномер: ' + v.plate + ' | Мигалки + тонировка</div>' +
                '  </div>' +
                '  <div>' + btnHtml + '</div>' +
                '</div>';
        });
        cardsHtml += '</div>';

        return this._buildHeaderHtml('Автопарк: ' + faction.name, false, 0, true) +
            '<div style="flex:1;padding:20px 24px;overflow-y:auto;">' +
            '  <div style="font-size:13.5px;color:#cbd5e1;margin-bottom:14px;">Выберите служебный автомобиль. После нажатия окно закроется, и вы сможете указать точку спавна на площади кликом ЛКМ.</div>' +
            cardsHtml +
            '</div>';
    },

    _buildDatabaseScreenHtml(faction) {
        const wantedList = BotManager.bots.filter((b) => b.wantedLevel > 0);
        let body = '';
        if (wantedList.length === 0) {
            body = '<div style="padding:28px;text-align:center;color:#94a3b8;background:rgba(255,255,255,0.04);border-radius:12px;">В федеральной базе данных сейчас нет разыскиваемых граждан.</div>';
        } else {
            body = '<div style="display:flex;flex-direction:column;gap:8px;">';
            wantedList.forEach((b) => {
                body += '' +
                    '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);">' +
                    '  <div>' +
                    '    <div style="font-size:15px;font-weight:700;">' + b.fullName + ' [' + b.id + '] <span style="color:#ff4d5a;margin-left:8px;">Розыск: ' + b.wantedLevel + '/10</span></div>' +
                    '    <div style="font-size:12.5px;color:#94a3b8;margin-top:2px;">Возраст: ' + b.age + ' | Статус: ' + (b.online ? 'В сети' : 'Оффлайн') + ' | Причина: ' + (b.wantedReason || 'Не указана') + '</div>' +
                    '  </div>' +
                    '  <div style="display:flex;gap:8px;">' +
                    '    <button class="vl-db-track-btn" data-bid="' + b.id + '" style="padding:8px 14px;border-radius:7px;border:none;background:#ea580c;color:#fff;font-weight:700;font-size:12.5px;cursor:pointer;">Поиск в [D]</button>' +
                    '    <button class="vl-db-clear-btn" data-bid="' + b.id + '" style="padding:8px 14px;border-radius:7px;border:none;background:#2563eb;color:#fff;font-weight:700;font-size:12.5px;cursor:pointer;">Снять розыск</button>' +
                    '  </div>' +
                    '</div>';
            });
            body += '</div>';
        }

        return this._buildHeaderHtml('База данных разыскиваемых', false, 0, true) +
            '<div style="flex:1;padding:20px 24px;overflow-y:auto;">' + body + '</div>';
    },

    _bindScreenEvents(faction, membership) {
        const closeBtn = document.getElementById('vl-fm-close');
        if (closeBtn) closeBtn.onclick = () => this.close();

        const backBtn = document.getElementById('vl-fm-back');
        if (backBtn) backBtn.onclick = () => this.open('main');

        if (this.activeScreen === 'main') {
            const searchInp = document.getElementById('vl-fm-search');
            if (searchInp) {
                searchInp.oninput = (e) => {
                    this.searchQuery = e.target.value;
                    const pos = e.target.selectionStart;
                    this.renderHtml();
                    const nextInp = document.getElementById('vl-fm-search');
                    if (nextInp) {
                        nextInp.focus();
                        nextInp.setSelectionRange(pos, pos);
                    }
                };
            }

            this.container.querySelectorAll('.vl-fm-row').forEach((row) => {
                row.onclick = () => {
                    this.selectedMemberUid = row.getAttribute('data-uid');
                    this.renderHtml();
                };
            });

            const storageTgl = document.getElementById('vl-fm-storage-toggle');
            if (storageTgl) {
                storageTgl.onclick = () => {
                    if (!FactionData.hasPermission(membership, 'storage')) {
                        HudManager._addSystemMessage('[Фракция] Не доступно для вашего ранга.', '#f87171');
                        return;
                    }
                    faction.storageOpen = !faction.storageOpen;
                    const stateWord = faction.storageOpen ? 'открыл' : 'закрыл';
                    HudManager._addSystemMessage('* ' + HudManager.playerState.name + ' ' + stateWord + ' склад организации', '#f0abfc');
                    this.renderHtml();
                };
            }

            const carsBtn = document.getElementById('vl-fm-cars-btn');
            if (carsBtn) {
                carsBtn.onclick = () => {
                    if (!FactionData.hasPermission(membership, 'transport')) {
                        HudManager._addSystemMessage('[Фракция] Не доступно для вашего ранга.', '#f87171');
                        return;
                    }
                    this.open('vehicles_spawn');
                };
            }

            const dbBtn = document.getElementById('vl-fm-db-btn');
            if (dbBtn) dbBtn.onclick = () => this.open('database');

            const leaderBtn = document.getElementById('vl-fm-leader-btn');
            if (leaderBtn) leaderBtn.onclick = () => this.open('leader');

            this.container.querySelectorAll('.vl-act-btn').forEach((btn) => {
                btn.onclick = () => this._handleRosterAction(btn.getAttribute('data-act'), faction, membership);
            });
        } else if (this.activeScreen === 'leader') {
            this.container.querySelectorAll('.vl-ld-tab').forEach((t) => {
                t.onclick = () => {
                    this.leaderTab = t.getAttribute('data-tab');
                    this.renderHtml();
                };
            });

            const rankSel = document.getElementById('vl-ld-rank-sel');
            if (rankSel) {
                rankSel.onchange = (e) => {
                    this.selectedLeaderRank = parseInt(e.target.value, 10);
                    this.renderHtml();
                };
            }

            this.container.querySelectorAll('.vl-perm-toggle').forEach((tgl) => {
                tgl.onclick = () => {
                    const key = tgl.getAttribute('data-key');
                    const map = faction.rankPermissions[this.selectedLeaderRank];
                    if (map) {
                        map[key] = !map[key];
                        this.renderHtml();
                    }
                };
            });

            this.container.querySelectorAll('.vl-veh-toggle').forEach((tgl) => {
                tgl.onclick = () => {
                    const vid = tgl.getAttribute('data-vid');
                    const map = faction.vehicleAccessByRank[this.selectedLeaderRank];
                    if (map) {
                        map[vid] = !map[vid];
                        this.renderHtml();
                    }
                };
            });

            const addRankBtn = document.getElementById('vl-add-rank-btn');
            if (addRankBtn) {
                addRankBtn.onclick = () => {
                    const inp = document.getElementById('vl-new-rank-name');
                    const val = inp ? inp.value.trim() : '';
                    if (!val) return;
                    const nextLvl = FactionData.getMaxRankLevel(faction.id) + 1;
                    faction.ranks.push({ level: nextLvl, name: val });
                    faction.rankPermissions[nextLvl] = {};
                    faction.vehicleAccessByRank[nextLvl] = {};
                    this.selectedLeaderRank = nextLvl;
                    this.renderHtml();
                };
            }

            this.container.querySelectorAll('.vl-rank-save-btn').forEach((btn) => {
                btn.onclick = () => {
                    const lvl = parseInt(btn.getAttribute('data-lvl'), 10);
                    const inp = this.container.querySelector('.vl-rank-rename-inp[data-lvl="' + lvl + '"]');
                    const rObj = faction.ranks.find((r) => r.level === lvl);
                    if (rObj && inp && inp.value.trim()) {
                        rObj.name = inp.value.trim();
                        this.renderHtml();
                    }
                };
            });

            this.container.querySelectorAll('.vl-rank-del-btn').forEach((btn) => {
                btn.onclick = () => {
                    const lvl = parseInt(btn.getAttribute('data-lvl'), 10);
                    faction.ranks = faction.ranks.filter((r) => r.level !== lvl);
                    delete faction.rankPermissions[lvl];
                    delete faction.vehicleAccessByRank[lvl];
                    if (this.selectedLeaderRank === lvl && faction.ranks.length > 0) {
                        this.selectedLeaderRank = faction.ranks[0].level;
                    }
                    this.renderHtml();
                };
            });

            const addDeptBtn = document.getElementById('vl-add-dept-btn');
            if (addDeptBtn) {
                addDeptBtn.onclick = () => {
                    const inp = document.getElementById('vl-new-dept-name');
                    const val = inp ? inp.value.trim() : '';
                    if (!val) return;
                    faction.departments.push(val);
                    this.renderHtml();
                };
            }

            this.container.querySelectorAll('.vl-dept-save-btn').forEach((btn) => {
                btn.onclick = () => {
                    const idx = parseInt(btn.getAttribute('data-idx'), 10);
                    const inp = this.container.querySelector('.vl-dept-rename-inp[data-idx="' + idx + '"]');
                    if (inp && inp.value.trim()) {
                        const oldName = faction.departments[idx];
                        const newName = inp.value.trim();
                        faction.departments[idx] = newName;
                        if (membership.department === oldName) membership.department = newName;
                        BotManager.bots.forEach((b) => {
                            if (b.department === oldName) b.department = newName;
                        });
                        this.renderHtml();
                    }
                };
            });

            this.container.querySelectorAll('.vl-dept-del-btn').forEach((btn) => {
                btn.onclick = () => {
                    const idx = parseInt(btn.getAttribute('data-idx'), 10);
                    faction.departments.splice(idx, 1);
                    this.renderHtml();
                };
            });

            const announceBtn = document.getElementById('vl-ld-announce');
            if (announceBtn) {
                announceBtn.onclick = () => {
                    const msg = prompt('Введите текст фракционного уведомления для состава:');
                    if (msg && msg.trim()) {
                        HudManager._addSystemMessage('[Уведомление ' + faction.name + '] ' + HudManager.playerState.name + ': ' + msg.trim(), '#fde047');
                    }
                };
            }
        } else if (this.activeScreen === 'vehicles_spawn') {
            this.container.querySelectorAll('.vl-spawn-car-btn').forEach((btn) => {
                btn.onclick = () => {
                    const vid = btn.getAttribute('data-vid');
                    const vSpec = faction.vehicles.find((v) => v.id === vid);
                    if (vSpec) {
                        this.close();
                        VehicleManager.startSpawnPlacement(vSpec);
                    }
                };
            });
        } else if (this.activeScreen === 'database') {
            this.container.querySelectorAll('.vl-db-track-btn').forEach((btn) => {
                btn.onclick = () => {
                    const bid = parseInt(btn.getAttribute('data-bid'), 10);
                    const bot = BotManager.getBotById(bid);
                    if (bot) {
                        HudManager._addSystemMessage('[D] [' + faction.shortName + '] ' + HudManager.playerState.name + ': Преступник ' + bot.fullName + ' находится ' + bot.locationText + '.', '#fb923c');
                    }
                };
            });
            this.container.querySelectorAll('.vl-db-clear-btn').forEach((btn) => {
                btn.onclick = () => {
                    const bid = parseInt(btn.getAttribute('data-bid'), 10);
                    const bot = BotManager.getBotById(bid);
                    if (bot) {
                        bot.wantedLevel = 0;
                        bot.wantedReason = '';
                        HudManager._addSystemMessage('* ' + HudManager.playerState.name + ' удалил ' + bot.fullName + ' из базы розыска через планшет', '#f0abfc');
                        this.renderHtml();
                    }
                };
            });
        }
    },

    _handleRosterAction(act, faction, membership) {
        const roster = this._getRosterList();
        const target = roster.find((m) => m.uid === this.selectedMemberUid);
        if (!target) return;

        const maxLvl = FactionData.getMaxRankLevel(faction.id);
        const nick = HudManager.playerState.name;

        if (act === 'promote') {
            if (!FactionData.hasPermission(membership, 'hrPromoteDemote')) {
                HudManager._addSystemMessage('[Фракция] Не доступно для вашего ранга.', '#f87171');
                return;
            }
            if (target.isSelf) {
                membership.rank = Math.min(maxLvl, membership.rank + 1);
            } else if (target.ref) {
                target.ref.rank = Math.min(maxLvl, target.ref.rank + 1);
            }
            HudManager._addSystemMessage('* ' + nick + ' повысил сотрудника ' + target.fullName + ' через планшет', '#f0abfc');
            this.renderHtml();
        } else if (act === 'demote') {
            if (!FactionData.hasPermission(membership, 'hrPromoteDemote')) {
                HudManager._addSystemMessage('[Фракция] Не доступно для вашего ранга.', '#f87171');
                return;
            }
            if (target.isSelf) {
                membership.rank = Math.max(1, membership.rank - 1);
            } else if (target.ref) {
                target.ref.rank = Math.max(1, target.ref.rank - 1);
            }
            HudManager._addSystemMessage('* ' + nick + ' понизил сотрудника ' + target.fullName + ' через планшет', '#f0abfc');
            this.renderHtml();
        } else if (act === 'warn') {
            if (!FactionData.hasPermission(membership, 'hrWarn')) {
                HudManager._addSystemMessage('[Фракция] Не доступно для вашего ранга.', '#f87171');
                return;
            }
            if (target.isSelf) membership.warnings = Math.min(3, (membership.warnings || 0) + 1);
            else if (target.ref) target.ref.warnings = Math.min(3, target.ref.warnings + 1);
            HudManager._addSystemMessage('* ' + nick + ' выдал выговор сотруднику ' + target.fullName, '#f0abfc');
            this.renderHtml();
        } else if (act === 'unwarn') {
            if (!FactionData.hasPermission(membership, 'hrWarn')) {
                HudManager._addSystemMessage('[Фракция] Не доступно для вашего ранга.', '#f87171');
                return;
            }
            if (target.isSelf) membership.warnings = Math.max(0, (membership.warnings || 0) - 1);
            else if (target.ref) target.ref.warnings = Math.max(0, target.ref.warnings - 1);
            HudManager._addSystemMessage('* ' + nick + ' снял выговор сотруднику ' + target.fullName, '#f0abfc');
            this.renderHtml();
        } else if (act === 'tag') {
            if (!FactionData.hasPermission(membership, 'hrTag')) {
                HudManager._addSystemMessage('[Фракция] Не доступно для вашего ранга.', '#f87171');
                return;
            }
            const newTag = prompt('Введите новый служебный ТЭГ для ' + target.fullName + ' (оставьте пустым для снятия):', target.tag);
            if (newTag !== null) {
                const clean = newTag.trim().toUpperCase();
                if (target.isSelf) membership.tag = clean;
                else if (target.ref) target.ref.tag = clean;
                HudManager._addSystemMessage('* ' + nick + ' обновил служебный тег сотрудника ' + target.fullName, '#f0abfc');
                this.renderHtml();
            }
        } else if (act === 'dept') {
            if (!FactionData.hasPermission(membership, 'hrDept')) {
                HudManager._addSystemMessage('[Фракция] Не доступно для вашего ранга.', '#f87171');
                return;
            }
            const currentIdx = faction.departments.indexOf(target.department);
            const nextDept = faction.departments[(currentIdx + 1) % faction.departments.length];
            if (target.isSelf) membership.department = nextDept;
            else if (target.ref) target.ref.department = nextDept;
            HudManager._addSystemMessage('* ' + nick + ' перевел сотрудника ' + target.fullName + ' в отдел «' + nextDept + '»', '#f0abfc');
            this.renderHtml();
        } else if (act === 'bonus') {
            if (!FactionData.hasPermission(membership, 'hrBonus')) {
                HudManager._addSystemMessage('[Фракция] Не доступно для вашего ранга.', '#f87171');
                return;
            }
            const rawSum = prompt('Введите сумму премии из бюджета организации для ' + target.fullName + ':', '10000');
            const sum = Math.max(0, parseInt(rawSum, 10) || 0);
            if (sum > 0 && faction.budget >= sum) {
                faction.budget -= sum;
                if (target.isSelf) HudManager.addMoney(sum);
                HudManager._addSystemMessage('* ' + nick + ' выплатил премию ' + HudManager._formatNumber(sum) + ' руб. сотруднику ' + target.fullName, '#f0abfc');
                this.renderHtml();
            }
        } else if (act === 'fire') {
            if (target.isSelf) {
                HudManager._addSystemMessage('[Фракция] Вы не можете уволить самого себя.', '#f87171');
                return;
            }
            if (!FactionData.hasPermission(membership, 'hrFire')) {
                HudManager._addSystemMessage('[Фракция] Не доступно для вашего ранга.', '#f87171');
                return;
            }
            if (target.ref) {
                target.ref.factionId = null;
                target.ref.rank = 0;
                target.ref.tag = '';
                target.ref.department = '';
                target.ref.warnings = 0;
                target.ref.skinType = 'civilian';
                this.selectedMemberUid = 'self';
                HudManager._addSystemMessage('* ' + nick + ' уволил сотрудника ' + target.fullName + ' из фракции', '#f0abfc');
                this.renderHtml();
            }
        }
    }
};

window.addEventListener('DOMContentLoaded', () => {
    FactionMenu.init();
});

