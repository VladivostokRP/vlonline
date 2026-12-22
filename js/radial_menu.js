const RadialMenu = {
    isOpen: false,
    isSelectingTarget: false,
    currentMenu: 'main',
    hoveredIndex: -1,
    centerX: 683,
    centerY: 384,
    outerRadius: 196,
    innerRadius: 68,

    playerMembership: {
        factionId: null,
        rank: 0,
        tag: '',
        department: '',
        warnings: 0
    },

    playerDocuments: {
        passport: true,
        medcard: false,
        certificate: false,
        licenses: false,
        military: false,
        workrecord: false,
        pass: false
    },

    playerInventory: [],
    playerFines: [],
    wantedIssuedBy: '',
    wantedReasonText: '',
    _lastDecayTotalHours: 0,

    bottomBanner: null,
    activeModal: null,
    _initialized: false,

    init() {
        if (this._initialized) {
            return;
        }
        this._initialized = true;

        this._createModalContainer();
        this._bindInputs();
        this._registerChatCommands();
        this._hookRenderAndTime();
    },

    _createModalContainer() {
        const frame = document.getElementById('viewport-frame') || document.body;
        const overlay = document.createElement('div');
        overlay.id = 'vl-modal-overlay';
        overlay.style.position = 'absolute';
        overlay.style.inset = '0';
        overlay.style.background = 'rgba(6, 9, 14, 0.58)';
        overlay.style.display = 'none';
        overlay.style.alignItems = 'center';
        overlay.style.justifyContent = 'center';
        overlay.style.zIndex = '50';
        overlay.style.fontFamily = '"Segoe UI", "Inter", "Roboto", Arial, sans-serif';
        frame.appendChild(overlay);
        this.activeModal = overlay;
    },

    closeModal() {
        if (this.activeModal) {
            this.activeModal.style.display = 'none';
            this.activeModal.innerHTML = '';
        }
    },

    isModalOpen() {
        return this.activeModal && this.activeModal.style.display === 'flex';
    },

    _bindInputs() {
        window.addEventListener('keydown', (e) => {
            if (typeof HudManager !== 'undefined' && HudManager.chat && HudManager.chat.isOpen) {
                return;
            }

            if (this.isModalOpen()) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    this.closeModal();
                }
                return;
            }

            const code = e.code;
            const key = e.key.toLowerCase();

            if (code === 'KeyQ' || key === 'q' || key === 'й') {
                e.preventDefault();
                if (this.isSelectingTarget) {
                    this.cancelTargetSelection();
                } else if (this.isOpen) {
                    this.close();
                } else {
                    this.open('main');
                }
            } else if (e.key === 'Escape') {
                if (this.isSelectingTarget) {
                    e.preventDefault();
                    this.cancelTargetSelection();
                } else if (this.isOpen) {
                    e.preventDefault();
                    this.close();
                }
            }
        });

        const attachCanvas = () => {
            if (!Renderer || !Renderer.canvas) {
                setTimeout(attachCanvas, 30);
                return;
            }

            Renderer.canvas.addEventListener('mousemove', (e) => {
                if (!this.isOpen) {
                    return;
                }
                const pt = this._getCanvasCoords(e);
                this._updateHover(pt.x, pt.y);
            });

            Renderer.canvas.addEventListener('mousedown', (e) => {
                if (this.isModalOpen()) {
                    return;
                }

                if (e.button === 2) {
                    if (this.isOpen || this.isSelectingTarget) {
                        e.preventDefault();
                        this.close();
                        this.cancelTargetSelection();
                    }
                    return;
                }

                if (e.button !== 0) {
                    return;
                }

                const pt = this._getCanvasCoords(e);

                if (this.isSelectingTarget) {
                    const hitBot = BotManager.getBotAtPoint(pt.x, pt.y);
                    if (hitBot) {
                        BotManager.selectedBotId = hitBot.id;
                        this.isSelectingTarget = false;
                        this.open('interact');
                    }
                    return;
                }

                if (this.isOpen) {
                    this._updateHover(pt.x, pt.y);
                    if (this.hoveredIndex >= 0) {
                        const items = this._getMenuItems(this.currentMenu);
                        const item = items[this.hoveredIndex];
                        if (item) {
                            this._handleSectorSelect(item);
                        }
                    } else {
                        const dist = Math.hypot(pt.x - this.centerX, pt.y - this.centerY);
                        if (dist > this.outerRadius) {
                            this.close();
                        }
                    }
                }
            });

            Renderer.canvas.addEventListener('contextmenu', (e) => {
                if (this.isOpen || this.isSelectingTarget) {
                    e.preventDefault();
                }
            });
        };
        attachCanvas();
    },

    _getCanvasCoords(e) {
        const rect = Renderer.canvas.getBoundingClientRect();
        const scaleX = GameConfig.viewport.width / rect.width;
        const scaleY = GameConfig.viewport.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    },

    open(menuName) {
        this.currentMenu = menuName || 'main';
        this.isOpen = true;
        this.isSelectingTarget = false;
        this.hoveredIndex = -1;
    },

    close() {
        this.isOpen = false;
        this.hoveredIndex = -1;
    },

    startTargetSelection() {
        this.close();
        this.isSelectingTarget = true;
    },

    cancelTargetSelection() {
        this.isSelectingTarget = false;
    },

    _updateHover(mx, my) {
        const dx = mx - this.centerX;
        const dy = my - this.centerY;
        const dist = Math.hypot(dx, dy);

        if (dist < this.innerRadius || dist > this.outerRadius) {
            this.hoveredIndex = -1;
            return;
        }

        const items = this._getMenuItems(this.currentMenu);
        if (items.length === 0) {
            this.hoveredIndex = -1;
            return;
        }

        let angle = Math.atan2(dy, dx) + Math.PI * 0.5;
        if (angle < 0) {
            angle += Math.PI * 2;
        }
        const step = (Math.PI * 2) / items.length;
        this.hoveredIndex = Math.floor(angle / step) % items.length;
    },

    _sendRpAction(actionText) {
        const nick = HudManager.playerState.name;
        HudManager._addSystemMessage('* ' + nick + ' ' + actionText, '#f0abfc');
    },

    _sendDoEvent(eventText) {
        const nick = HudManager.playerState.name;
        const formatted = eventText.charAt(0).toUpperCase() + eventText.slice(1);
        const dot = /[.!?]$/.test(formatted) ? '' : '.';
        HudManager._addSystemMessage(formatted + dot + ' | ' + nick, '#7dd3fc');
    },

    _sendDepartmentMsg(text) {
        const nick = HudManager.playerState.name;
        const faction = FactionData.getFaction(this.playerMembership.factionId);
        const fTag = faction ? '[' + faction.shortName + '] ' : '';
        const pTag = this.playerMembership.tag ? '[' + this.playerMembership.tag + '] ' : '';
        HudManager._addSystemMessage('[D] ' + fTag + pTag + nick + ': ' + text, '#fb923c');
    },

    _sendRadioMsg(text) {
        const nick = HudManager.playerState.name;
        const pTag = this.playerMembership.tag ? '[' + this.playerMembership.tag + '] ' : '';
        HudManager._addSystemMessage('[R] ' + pTag + nick + ': ' + text, '#38bdf8');
    },

    _sendGovMsg(text) {
        const nick = HudManager.playerState.name;
        const faction = FactionData.getFaction(this.playerMembership.factionId);
        const fName = faction ? faction.name : 'Правительство';
        HudManager._addSystemMessage('[GOV] [' + fName + '] ' + nick + ': ' + text, '#60a5fa');
    },

    triggerWantedBanner(issuerName, level, reason) {
        this.wantedIssuedBy = issuerName;
        this.wantedReasonText = reason || 'Не указана';
        HudManager.setWanted(level);

        if (level > 0) {
            this.bottomBanner = {
                type: 'wanted',
                title: 'ВАС РОЗЫСКИВАЮТ',
                line1: 'Вас объявил в розыск: ' + issuerName,
                line2: 'Текущий уровень розыска: ' + level + '/10 | 1 ед. розыска спадает каждые 4 часа',
                timer: 8.5
            };
        }
    },

    triggerFineBanner(issuerName, amount, reason) {
        this.playerFines.push({
            issuer: issuerName,
            amount: amount,
            reason: reason || 'Нарушение порядка'
        });

        this.bottomBanner = {
            type: 'fine',
            title: 'Вам выписали штраф',
            line1: 'Выписал: ' + issuerName + ' | Сумма штрафа: ' + HudManager._formatNumber(amount) + ' руб.',
            line2: 'Причина: ' + (reason || 'Не указана') + ' | Оплатить можно в отделении УМВД',
            timer: 8.5
        };
    },

    _getMenuItems(menuName) {
        const bot = BotManager.getSelectedBot();
        const isEmployee = Boolean(this.playerMembership.factionId);

        if (menuName === 'main') {
            return [
                { id: 'inventory', label: 'Инвентарь', icon: 'bag', available: true },
                { id: 'phone', label: 'Телефон', icon: 'phone', available: true },
                { id: 'clothes', label: 'Меню одежды', icon: 'shirt', available: true },
                { id: 'interact_select', label: 'Взаимодействие', icon: 'users', available: true },
                { id: 'my_docs', label: 'Документы', icon: 'doc', available: true },
                { id: 'faction_panel', label: 'Меню фракции', icon: 'badge', available: isEmployee },
                { id: 'anims', label: 'Анимации', icon: 'anim', available: true }
            ];
        }

        if (menuName === 'my_docs') {
            return FactionData.documentCatalog.map((d) => ({
                id: 'self_doc_' + d.id,
                docId: d.id,
                label: d.label,
                icon: 'doc',
                available: Boolean(this.playerDocuments[d.id])
            }));
        }

        if (menuName === 'show_docs_to_bot') {
            return FactionData.documentCatalog.map((d) => ({
                id: 'give_doc_' + d.id,
                docId: d.id,
                label: d.label,
                icon: 'doc',
                available: Boolean(this.playerDocuments[d.id])
            }));
        }

        if (menuName === 'interact') {
            return [
                { id: 'handshake', label: 'Пожать руку', icon: 'hand', available: true },
                { id: 'kiss', label: 'Поцеловать', icon: 'heart', available: true },
                { id: 'show_doc_menu', label: 'Показать документ', icon: 'doc', available: true },
                { id: 'faction_actions', label: 'Фракция', icon: 'badge', available: isEmployee }
            ];
        }

        if (menuName === 'faction_actions') {
            const cuffed = bot && bot.isCuffed;
            const escorted = bot && bot.isEscorted;
            return [
                {
                    id: 'toggle_cuffs',
                    label: cuffed ? 'Снять наручники' : 'Одеть наручники',
                    icon: 'cuffs',
                    available: isEmployee && FactionData.hasPermission(this.playerMembership, 'cuffs')
                },
                {
                    id: 'toggle_escort',
                    label: escorted ? 'Остановиться' : 'Вести за собой',
                    icon: 'escort',
                    available: isEmployee && cuffed && FactionData.hasPermission(this.playerMembership, 'escort')
                },
                {
                    id: 'open_wanted',
                    label: 'Розыск',
                    icon: 'siren',
                    available: isEmployee && FactionData.hasPermission(this.playerMembership, 'wanted')
                },
                {
                    id: 'open_database',
                    label: 'База данных',
                    icon: 'db',
                    available: isEmployee && FactionData.hasPermission(this.playerMembership, 'database')
                },
                {
                    id: 'do_frisk',
                    label: 'Провести обыск',
                    icon: 'search',
                    available: isEmployee && FactionData.hasPermission(this.playerMembership, 'frisk')
                },
                {
                    id: 'open_fine',
                    label: 'Штраф',
                    icon: 'fine',
                    available: isEmployee && FactionData.hasPermission(this.playerMembership, 'fine')
                },
                {
                    id: 'citizen_docs_menu',
                    label: 'Документы',
                    icon: 'doc',
                    available: isEmployee && FactionData.hasPermission(this.playerMembership, 'viewDocs')
                },
                {
                    id: 'hr_menu',
                    label: 'Кадровые действия',
                    icon: 'hr',
                    available: isEmployee && FactionData.hasPermission(this.playerMembership, 'hrInviteFire')
                }
            ];
        }

        if (menuName === 'citizen_docs') {
            return [
                {
                    id: 'revoke_license_modal',
                    label: 'Изъять лицензии',
                    icon: 'scissors',
                    available: isEmployee && FactionData.hasPermission(this.playerMembership, 'revokeLicense')
                },
                {
                    id: 'view_citizen_docs',
                    label: 'Посмотреть документы',
                    icon: 'doc',
                    available: isEmployee && FactionData.hasPermission(this.playerMembership, 'viewDocs')
                }
            ];
        }

        if (menuName === 'hr_actions') {
            const targetInMyFaction = bot && bot.factionId === this.playerMembership.factionId;
            return [
                {
                    id: 'hr_invite_fire',
                    label: targetInMyFaction ? 'Уволить' : 'Принять',
                    icon: 'hr',
                    available: FactionData.hasPermission(this.playerMembership, 'hrInviteFire')
                },
                {
                    id: 'hr_promote',
                    label: 'Повысить',
                    icon: 'up',
                    available: Boolean(targetInMyFaction) && FactionData.hasPermission(this.playerMembership, 'hrPromoteDemote')
                },
                {
                    id: 'hr_demote',
                    label: 'Понизить',
                    icon: 'down',
                    available: Boolean(targetInMyFaction) && FactionData.hasPermission(this.playerMembership, 'hrPromoteDemote')
                },
                {
                    id: 'hr_warn',
                    label: 'Выдать выговор',
                    icon: 'warn',
                    available: Boolean(targetInMyFaction) && FactionData.hasPermission(this.playerMembership, 'hrWarn')
                },
                {
                    id: 'hr_unwarn',
                    label: 'Снять выговор',
                    icon: 'check',
                    available: Boolean(targetInMyFaction) && FactionData.hasPermission(this.playerMembership, 'hrWarn')
                },
                {
                    id: 'hr_skin',
                    label: 'Сменить форму',
                    icon: 'shirt',
                    available: Boolean(targetInMyFaction) && FactionData.hasPermission(this.playerMembership, 'hrSkin')
                },
                {
                    id: 'hr_tag',
                    label: 'Сменить тэг',
                    icon: 'tag',
                    available: Boolean(targetInMyFaction) && FactionData.hasPermission(this.playerMembership, 'hrTag')
                },
                {
                    id: 'hr_dept',
                    label: 'Сменить отдел',
                    icon: 'dept',
                    available: Boolean(targetInMyFaction) && FactionData.hasPermission(this.playerMembership, 'hrDept')
                }
            ];
        }

        return [];
    },
    _handleSectorSelect(item) {
        if (!item.available) {
            HudManager._addSystemMessage('[Система] Не доступно.', '#f87171');
            return;
        }

        const bot = BotManager.getSelectedBot();
        const faction = FactionData.getFaction(this.playerMembership.factionId);
        const factionName = faction ? faction.name : 'Правительство';

        if (item.id === 'inventory') {
            this.close();
            if (this.playerInventory.length === 0) {
                HudManager._addSystemMessage('[Инвентарь] Ваш инвентарь пока пуст.', '#cbd5e1');
            } else {
                const list = this.playerInventory.map((x) => x.name).join(', ');
                HudManager._addSystemMessage('[Инвентарь] Изъятые предметы: ' + list, '#fde047');
            }
            return;
        }

        if (item.id === 'phone' || item.id === 'clothes' || item.id === 'anims' || item.id === 'faction_panel') {
            this.close();
            HudManager._addSystemMessage('[Система] Раздел «' + item.label + '» будет добавлен в следующем обновлении.', '#94a3b8');
            return;
        }

        if (item.id === 'interact_select') {
            if (BotManager.bots.length === 0) {
                this.close();
                HudManager._addSystemMessage('[Система] Рядом никого нет. Создайте бота командой /bot', '#fca5a5');
                return;
            }
            this.startTargetSelection();
            return;
        }

        if (item.id === 'my_docs') {
            this.open('my_docs');
            return;
        }

        if (item.id.startsWith('self_doc_')) {
            this.close();
            const docLabel = FactionData.getDocumentLabel(item.docId);
            this._sendDoEvent(docLabel + ' в кармане');
            this._sendRpAction('достал ' + docLabel.toLowerCase() + ' из кармана и осмотрел его');
            return;
        }

        if (item.id === 'handshake' && bot) {
            this.close();
            this._sendRpAction('пожал руку ' + bot.fullName);
            return;
        }

        if (item.id === 'kiss' && bot) {
            this.close();
            this._sendRpAction('поцеловал ' + bot.fullName);
            return;
        }

        if (item.id === 'show_doc_menu' && bot) {
            this.open('show_docs_to_bot');
            return;
        }

        if (item.id.startsWith('give_doc_') && bot) {
            this.close();
            const docLabel = FactionData.getDocumentLabel(item.docId);
            this._sendDoEvent(docLabel + ' в кармане');
            this._sendRpAction('достал ' + docLabel.toLowerCase() + ' и показал ' + bot.fullName + ' из рук');
            return;
        }

        if (item.id === 'faction_actions' && bot) {
            this.open('faction_actions');
            return;
        }

        if (item.id === 'toggle_cuffs' && bot) {
            this.close();
            if (!bot.isCuffed) {
                bot.isCuffed = true;
                this._sendRpAction('сковал руки наручниками ' + bot.fullName);
            } else {
                bot.isCuffed = false;
                bot.isEscorted = false;
                this._sendRpAction('снял наручники с ' + bot.fullName);
            }
            return;
        }

        if (item.id === 'toggle_escort' && bot) {
            this.close();
            if (!bot.isEscorted) {
                bot.isEscorted = true;
                this._sendRpAction('повел за собой ' + bot.fullName);
            } else {
                bot.isEscorted = false;
                this._sendRpAction('перестал вести за собой ' + bot.fullName);
            }
            return;
        }

        if (item.id === 'open_wanted' && bot) {
            this.close();
            this._openWantedModal(bot, false);
            return;
        }

        if (item.id === 'open_database') {
            this.close();
            this._openDatabaseModal();
            return;
        }

        if (item.id === 'do_frisk' && bot) {
            this.close();
            this._openFriskModal(bot);
            return;
        }

        if (item.id === 'open_fine' && bot) {
            this.close();
            this._openFineModal(bot);
            return;
        }

        if (item.id === 'citizen_docs_menu' && bot) {
            this.open('citizen_docs');
            return;
        }

        if (item.id === 'view_citizen_docs' && bot) {
            this.close();
            this._sendRpAction('нашел в кармане у ' + bot.fullName + ' документы, достал и посмотрел');
            this._openCitizenDocsModal(bot);
            return;
        }

        if (item.id === 'revoke_license_modal' && bot) {
            this.close();
            this._openRevokeLicenseModal(bot);
            return;
        }

        if (item.id === 'hr_menu' && bot) {
            this.open('hr_actions');
            return;
        }

        if (item.id === 'hr_invite_fire' && bot) {
            this.close();
            if (bot.factionId === this.playerMembership.factionId) {
                bot.factionId = null;
                bot.rank = 0;
                bot.tag = '';
                bot.department = '';
                bot.warnings = 0;
                bot.skinType = 'civilian';
                this._sendRpAction('достал КПК, авторизовался как сотрудник ' + factionName + ', уволил ' + bot.fullName + ' и забрал форму');
            } else {
                bot.factionId = this.playerMembership.factionId;
                bot.rank = 1;
                bot.department = faction ? faction.departments[0] : 'Аппарат Губернатора';
                bot.warnings = 0;
                bot.skinType = 'gov_suit';
                this._sendRpAction('достал КПК, авторизовался как сотрудник ' + factionName + ', принял ' + bot.fullName + ' на 1 ранг и выдал форму');
            }
            return;
        }

        if (item.id === 'hr_promote' && bot) {
            this.close();
            if (bot.rank < 10) {
                bot.rank += 1;
                const rName = FactionData.getRankName(bot.factionId, bot.rank);
                this._sendRpAction('достал КПК, повысил ' + bot.fullName + ' до должности «' + rName + '» (' + bot.rank + ' ранг)');
            } else {
                HudManager._addSystemMessage('[Кадры] У сотрудника уже максимальный 10 ранг.', '#fca5a5');
            }
            return;
        }

        if (item.id === 'hr_demote' && bot) {
            this.close();
            if (bot.rank > 1) {
                bot.rank -= 1;
                const rName = FactionData.getRankName(bot.factionId, bot.rank);
                this._sendRpAction('достал КПК, понизил ' + bot.fullName + ' до должности «' + rName + '» (' + bot.rank + ' ранг)');
            } else {
                HudManager._addSystemMessage('[Кадры] У сотрудника минимальный 1 ранг.', '#fca5a5');
            }
            return;
        }

        if (item.id === 'hr_warn' && bot) {
            this.close();
            bot.warnings = Math.min(3, bot.warnings + 1);
            this._sendRpAction('достал КПК и выдал письменный выговор сотруднику ' + bot.fullName + ' (' + bot.warnings + '/3)');
            return;
        }

        if (item.id === 'hr_unwarn' && bot) {
            this.close();
            if (bot.warnings > 0) {
                bot.warnings -= 1;
                this._sendRpAction('достал КПК и снял выговор сотруднику ' + bot.fullName + ' (' + bot.warnings + '/3)');
            } else {
                HudManager._addSystemMessage('[Кадры] У сотрудника нет активных выговоров.', '#cbd5e1');
            }
            return;
        }

        if (item.id === 'hr_skin' && bot) {
            this.close();
            this._openHrSkinModal(bot);
            return;
        }

        if (item.id === 'hr_tag' && bot) {
            this.close();
            this._openHrTagModal(bot);
            return;
        }

        if (item.id === 'hr_dept' && bot) {
            this.close();
            this._openHrDeptModal(bot);
            return;
        }
    },

    _buildCardHtml(title, subtitle, bodyHtml, buttonsHtml) {
        return '' +
            '<div style="width:440px;max-width:92vw;background:linear-gradient(180deg,rgba(15,20,30,0.96),rgba(10,13,20,0.98));border:1px solid rgba(255,255,255,0.14);border-radius:12px;box-shadow:0 24px 60px rgba(0,0,0,0.85);padding:20px 22px;color:#f8fafc;">' +
            '  <div style="font-size:17px;font-weight:700;color:#ffffff;margin-bottom:4px;">' + title + '</div>' +
            '  <div style="font-size:12.5px;color:#94a3b8;margin-bottom:16px;">' + subtitle + '</div>' +
            '  <div>' + bodyHtml + '</div>' +
            '  <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px;">' + buttonsHtml + '</div>' +
            '</div>';
    },

    _showModalHtml(html) {
        this.activeModal.innerHTML = html;
        this.activeModal.style.display = 'flex';
    },

    _openWantedModal(bot, fromDatabase) {
        const faction = FactionData.getFaction(this.playerMembership.factionId);
        const factionName = faction ? faction.name : 'Правительство';

        const body = '' +
            '<label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">Уровень розыска (0 — снять розыск, 1–10 — выдать):</label>' +
            '<input id="vl-wanted-lvl" type="number" min="0" max="10" value="' + bot.wantedLevel + '" style="width:100%;padding:9px 11px;border-radius:7px;border:1px solid rgba(255,255,255,0.18);background:#090d14;color:#fff;font-size:14px;margin-bottom:12px;outline:none;">' +
            '<label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">Причина внесения в базу данных:</label>' +
            '<input id="vl-wanted-reason" type="text" maxlength="80" value="' + (bot.wantedReason || '') + '" placeholder="Например: Неподчинение сотруднику" style="width:100%;padding:9px 11px;border-radius:7px;border:1px solid rgba(255,255,255,0.18);background:#090d14;color:#fff;font-size:14px;outline:none;">';

        const buttons = '' +
            '<button id="vl-modal-cancel" style="padding:8px 16px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.8);color:#e2e8f0;cursor:pointer;font-size:13px;">Отмена</button>' +
            '<button id="vl-modal-confirm" style="padding:8px 18px;border-radius:7px;border:none;background:#2563eb;color:#ffffff;font-weight:600;cursor:pointer;font-size:13px;">Применить</button>';

        this._showModalHtml(this._buildCardHtml(
            'Федеральный розыск: ' + bot.fullName,
            'ID: ' + bot.id + ' | Текущий розыск: ' + bot.wantedLevel + '/10',
            body,
            buttons
        ));

        document.getElementById('vl-modal-cancel').onclick = () => {
            if (fromDatabase) {
                this._openDossierModal(bot);
            } else {
                this.closeModal();
            }
        };

        document.getElementById('vl-modal-confirm').onclick = () => {
            const lvl = Math.max(0, Math.min(10, parseInt(document.getElementById('vl-wanted-lvl').value, 10) || 0));
            const reason = document.getElementById('vl-wanted-reason').value.trim();

            bot.wantedLevel = lvl;
            bot.wantedReason = lvl > 0 ? (reason || 'Не указана') : '';

            this._sendRpAction('достал КПК, авторизовался как сотрудник ' + factionName + ', внес изменения в базу данных, убрал КПК');

            if (fromDatabase) {
                this._openDatabaseModal();
            } else {
                this.closeModal();
            }
        };
    },

    _openDatabaseModal() {
        const wantedList = BotManager.bots.filter((b) => b.wantedLevel > 0);
        let listHtml = '';

        if (wantedList.length === 0) {
            listHtml = '<div style="padding:18px;text-align:center;color:#94a3b8;background:rgba(9,13,20,0.7);border-radius:8px;font-size:13px;">В базе данных сейчас нет разыскиваемых граждан.</div>';
        } else {
            listHtml = '<div style="max-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:7px;">';
            wantedList.forEach((b) => {
                const statusText = b.online ? '<span style="color:#4ade80;">В сети</span>' : '<span style="color:#94a3b8;">Оффлайн</span>';
                listHtml += '' +
                    '<div data-bot-id="' + b.id + '" class="vl-db-row" style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:8px;background:rgba(18,24,36,0.9);border:1px solid rgba(255,255,255,0.1);cursor:pointer;">' +
                    '  <div style="font-size:13.5px;font-weight:600;color:#f8fafc;">' + b.fullName + ' <span style="color:#64748b;font-weight:400;">[' + b.id + ']</span></div>' +
                    '  <div style="font-size:12.5px;display:flex;gap:12px;align-items:center;">' +
                    '    <span style="color:#ff4d5a;font-weight:700;">Розыск: ' + b.wantedLevel + '/10</span>' +
                    '    <span>|</span>' +
                    '    ' + statusText +
                    '  </div>' +
                    '</div>';
            });
            listHtml += '</div>';
        }

        const buttons = '<button id="vl-db-close" style="padding:8px 18px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.85);color:#f8fafc;cursor:pointer;font-size:13px;">Закрыть</button>';

        this._showModalHtml(this._buildCardHtml(
            'База данных разыскиваемых',
            'Нажмите на гражданина для открытия личного досье',
            listHtml,
            buttons
        ));

        document.getElementById('vl-db-close').onclick = () => this.closeModal();

        const rows = this.activeModal.querySelectorAll('.vl-db-row');
        rows.forEach((row) => {
            row.onclick = () => {
                const id = parseInt(row.getAttribute('data-bot-id'), 10);
                const target = BotManager.getBotById(id);
                if (target) {
                    this._openDossierModal(target);
                }
            };
        });
    },

    _openDossierModal(bot) {
        const faction = FactionData.getFaction(this.playerMembership.factionId);
        const factionName = faction ? faction.name : 'Правительство';
        const statusLabel = bot.online ? 'В сети' : 'Оффлайн';

        const body = '' +
            '<div style="background:rgba(9,13,20,0.82);border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:13px 15px;font-size:13.5px;line-height:1.75;">' +
            '  <div><span style="color:#94a3b8;">Имя и Фамилия:</span> <strong>' + bot.fullName + ' [' + bot.id + ']</strong></div>' +
            '  <div><span style="color:#94a3b8;">Возраст:</span> ' + bot.age + ' лет</div>' +
            '  <div><span style="color:#94a3b8;">Статус:</span> <span style="color:' + (bot.online ? '#4ade80' : '#94a3b8') + ';">' + statusLabel + '</span></div>' +
            '  <div><span style="color:#94a3b8;">Уровень розыска:</span> <span style="color:#ff4d5a;font-weight:700;">' + bot.wantedLevel + '/10</span></div>' +
            '  <div><span style="color:#94a3b8;">Причина выдачи розыска:</span> ' + (bot.wantedReason || 'Не указана') + '</div>' +
            '</div>';

        const buttons = '' +
            '<button id="vl-dos-back" style="padding:8px 14px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.8);color:#cbd5e1;cursor:pointer;font-size:13px;">Назад</button>' +
            '<button id="vl-dos-edit" style="padding:8px 16px;border-radius:7px;border:none;background:#2563eb;color:#ffffff;font-weight:600;cursor:pointer;font-size:13px;">Изменить</button>' +
            '<button id="vl-dos-search" style="padding:8px 16px;border-radius:7px;border:none;background:#ea580c;color:#ffffff;font-weight:600;cursor:pointer;font-size:13px;">Поиск</button>';

        this._showModalHtml(this._buildCardHtml(
            'Личное досье гражданина',
            'Федеральная база МВД и Правительства',
            body,
            buttons
        ));

        document.getElementById('vl-dos-back').onclick = () => this._openDatabaseModal();
        document.getElementById('vl-dos-edit').onclick = () => this._openWantedModal(bot, true);
        document.getElementById('vl-dos-search').onclick = () => {
            this.closeModal();
            this._sendRpAction('достал КПК, авторизовался как сотрудник ' + factionName + ', отследил местоположение ' + bot.fullName + ' и убрал КПК');
            this._sendDepartmentMsg('Преступник ' + bot.fullName + ' находится ' + bot.locationText + '.');
        };
    },

    _openFriskModal(bot) {
        const foundItems = bot.pockets || [];
        const hasContraband = foundItems.length > 0;

        this._sendRpAction('надел перчатки для обыска');
        this._sendRpAction('начал обыск ' + bot.fullName);

        if (hasContraband) {
            const names = foundItems.map((i) => i.name).join(', ');
            this._sendDoEvent('При обыске найдено: ' + names);
        } else {
            this._sendDoEvent('При обыске найдено: Не найдено запрещенных предметов');
        }

        let itemsHtml = '';
        if (!hasContraband) {
            itemsHtml = '<div style="padding:14px;border-radius:8px;background:rgba(9,13,20,0.8);color:#94a3b8;font-size:13.5px;">Запрещенных предметов при гражданине не обнаружено.</div>';
        } else {
            itemsHtml = '<div style="padding:12px 14px;border-radius:8px;background:rgba(9,13,20,0.85);border:1px solid rgba(248,113,113,0.35);">';
            foundItems.forEach((it) => {
                itemsHtml += '<div style="padding:4px 0;color:#fca5a5;font-size:13.5px;font-weight:600;">• ' + it.name + '</div>';
            });
            itemsHtml += '</div>';
        }

        const buttons = '' +
            '<button id="vl-frisk-leave" style="padding:8px 18px;border-radius:7px;border:none;background:#dc2626;color:#ffffff;font-weight:600;cursor:pointer;font-size:13px;">Оставить</button>' +
            (hasContraband
                ? '<button id="vl-frisk-seize" style="padding:8px 18px;border-radius:7px;border:none;background:#16a34a;color:#ffffff;font-weight:600;cursor:pointer;font-size:13px;">Изъять</button>'
                : '');

        this._showModalHtml(this._buildCardHtml(
            'Обыск гражданина: ' + bot.fullName,
            'При обыске найдено:',
            itemsHtml,
            buttons
        ));

        document.getElementById('vl-frisk-leave').onclick = () => {
            this.closeModal();
            this._sendRpAction('снял перчатки и убрал в карман');
        };

        const seizeBtn = document.getElementById('vl-frisk-seize');
        if (seizeBtn) {
            seizeBtn.onclick = () => {
                bot.pockets.forEach((item) => {
                    this.playerInventory.push(item);
                });
                bot.pockets = [];
                this.closeModal();
                this._sendRpAction('изъял запрещенные предметы у ' + bot.fullName + ' в пакет для вещдоков');
                this._sendRpAction('снял перчатки и убрал в карман');
            };
        }
    },

    _openFineModal(bot) {
        const body = '' +
            '<label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">Сумма штрафа (руб.):</label>' +
            '<input id="vl-fine-sum" type="number" min="100" max="500000" value="5000" style="width:100%;padding:9px 11px;border-radius:7px;border:1px solid rgba(255,255,255,0.18);background:#090d14;color:#fff;font-size:14px;margin-bottom:12px;outline:none;">' +
            '<label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">Причина штрафа:</label>' +
            '<input id="vl-fine-reason" type="text" maxlength="80" placeholder="Например: Нарушение общественного порядка" style="width:100%;padding:9px 11px;border-radius:7px;border:1px solid rgba(255,255,255,0.18);background:#090d14;color:#fff;font-size:14px;outline:none;">';

        const buttons = '' +
            '<button id="vl-fine-cancel" style="padding:8px 16px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.8);color:#e2e8f0;cursor:pointer;font-size:13px;">Отмена</button>' +
            '<button id="vl-fine-confirm" style="padding:8px 18px;border-radius:7px;border:none;background:#2563eb;color:#ffffff;font-weight:600;cursor:pointer;font-size:13px;">Выписать</button>';

        this._showModalHtml(this._buildCardHtml(
            'Выписка штрафа: ' + bot.fullName,
            'Заполните бланк административного штрафа',
            body,
            buttons
        ));

        document.getElementById('vl-fine-cancel').onclick = () => this.closeModal();
        document.getElementById('vl-fine-confirm').onclick = () => {
            const sum = Math.max(100, parseInt(document.getElementById('vl-fine-sum').value, 10) || 1000);
            const reason = document.getElementById('vl-fine-reason').value.trim() || 'Нарушение порядка';
            this.closeModal();
            this._sendRpAction('достал блокнот и ручку, выписал штраф ' + bot.lastName + ' ' + bot.firstName + ' на сумму ' + HudManager._formatNumber(sum) + ' руб. (Причина: ' + reason + ')');
        };
    },

    _openCitizenDocsModal(bot) {
        let docsHtml = '<div style="display:flex;flex-direction:column;gap:6px;">';
        FactionData.documentCatalog.forEach((doc) => {
            const hasDoc = Boolean(bot.documents[doc.id]);
            docsHtml += '' +
                '<div style="display:flex;justify-content:space-between;padding:8px 12px;border-radius:7px;background:rgba(9,13,20,0.8);font-size:13px;">' +
                '  <span>' + doc.label + '</span>' +
                '  <span style="color:' + (hasDoc ? '#4ade80' : '#f87171') + ';font-weight:600;">' + (hasDoc ? 'В наличии' : 'Отсутствует') + '</span>' +
                '</div>';
        });
        docsHtml += '</div>';

        const buttons = '<button id="vl-cdocs-close" style="padding:8px 18px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.85);color:#f8fafc;cursor:pointer;font-size:13px;">Закрыть</button>';

        this._showModalHtml(this._buildCardHtml(
            'Документы гражданина: ' + bot.fullName,
            'Возраст: ' + bot.age + ' лет | ID: ' + bot.id,
            docsHtml,
            buttons
        ));

        document.getElementById('vl-cdocs-close').onclick = () => this.closeModal();
    },

    _openRevokeLicenseModal(bot) {
        const activeLicenses = bot.licenses || [];
        let body = '';

        if (activeLicenses.length === 0) {
            body = '<div style="padding:14px;border-radius:8px;background:rgba(9,13,20,0.8);color:#94a3b8;font-size:13px;">У данного гражданина нет действующих лицензий.</div>';
        } else {
            body = '<label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:8px;">Выберите лицензию для аннулирования:</label>' +
                '<select id="vl-lic-select" style="width:100%;padding:9px 11px;border-radius:7px;border:1px solid rgba(255,255,255,0.18);background:#090d14;color:#fff;font-size:13.5px;outline:none;">';
            activeLicenses.forEach((licId) => {
                body += '<option value="' + licId + '">' + FactionData.getLicenseLabel(licId) + '</option>';
            });
            body += '</select>';
        }

        const buttons = '' +
            '<button id="vl-lic-cancel" style="padding:8px 16px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.8);color:#e2e8f0;cursor:pointer;font-size:13px;">Отмена</button>' +
            (activeLicenses.length > 0
                ? '<button id="vl-lic-revoke" style="padding:8px 18px;border-radius:7px;border:none;background:#dc2626;color:#ffffff;font-weight:600;cursor:pointer;font-size:13px;">Изъять</button>'
                : '');

        this._showModalHtml(this._buildCardHtml(
            'Изъятие лицензий: ' + bot.fullName,
            'Выберите документ для изъятия',
            body,
            buttons
        ));

        document.getElementById('vl-lic-cancel').onclick = () => this.closeModal();

        const revokeBtn = document.getElementById('vl-lic-revoke');
        if (revokeBtn) {
            revokeBtn.onclick = () => {
                const selectedLicId = document.getElementById('vl-lic-select').value;
                const licName = FactionData.getLicenseLabel(selectedLicId);
                bot.licenses = bot.licenses.filter((id) => id !== selectedLicId);
                if (bot.licenses.length === 0) {
                    bot.documents.licenses = false;
                }
                this.closeModal();
                this._sendRpAction('нащупал лицензии в кармане ' + bot.fullName + ', достал их');
                this._sendDoEvent('Папка с лицензиями в руках');
                this._sendRpAction('разорвал на глазах ' + bot.fullName + ' лицензию (' + licName + ')');
            };
        }
    },
    _openHrSkinModal(bot) {
        const body = '' +
            '<label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:8px;">Выберите комплект служебной формы:</label>' +
            '<select id="vl-hr-skin" style="width:100%;padding:9px 11px;border-radius:7px;border:1px solid rgba(255,255,255,0.18);background:#090d14;color:#fff;font-size:13.5px;outline:none;">' +
            '  <option value="gov_suit">Деловой костюм сотрудника Правительства</option>' +
            '  <option value="gov_guard">Форма службы безопасности (ФСО)</option>' +
            '  <option value="civilian">Гражданская одежда</option>' +
            '</select>';

        const buttons = '' +
            '<button id="vl-hr-cancel" style="padding:8px 16px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.8);color:#e2e8f0;cursor:pointer;font-size:13px;">Отмена</button>' +
            '<button id="vl-hr-ok" style="padding:8px 18px;border-radius:7px;border:none;background:#2563eb;color:#ffffff;font-weight:600;cursor:pointer;font-size:13px;">Выдать форму</button>';

        this._showModalHtml(this._buildCardHtml(
            'Смена формы: ' + bot.fullName,
            'Кадровый отдел Правительства',
            body,
            buttons
        ));

        document.getElementById('vl-hr-cancel').onclick = () => this.closeModal();
        document.getElementById('vl-hr-ok').onclick = () => {
            const sel = document.getElementById('vl-hr-skin');
            bot.skinType = sel.value;
            const label = sel.options[sel.selectedIndex].text;
            this.closeModal();
            this._sendRpAction('достал КПК, обновил комплект формы сотрудника ' + bot.fullName + ' (' + label + ')');
        };
    },

    _openHrTagModal(bot) {
        const body = '' +
            '<label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:8px;">Введите служебный тэг для рации (в синих скобках []):</label>' +
            '<input id="vl-hr-tag-input" type="text" maxlength="16" value="' + (bot.tag || '') + '" placeholder="Например: ФСО или ЮРИСТ" style="width:100%;padding:9px 11px;border-radius:7px;border:1px solid rgba(255,255,255,0.18);background:#090d14;color:#fff;font-size:14px;outline:none;">';

        const buttons = '' +
            '<button id="vl-hr-cancel" style="padding:8px 16px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.8);color:#e2e8f0;cursor:pointer;font-size:13px;">Отмена</button>' +
            '<button id="vl-hr-ok" style="padding:8px 18px;border-radius:7px;border:none;background:#2563eb;color:#ffffff;font-weight:600;cursor:pointer;font-size:13px;">Сохранить</button>';

        this._showModalHtml(this._buildCardHtml(
            'Смена тэга: ' + bot.fullName,
            'Отображается в рации и служебных списках',
            body,
            buttons
        ));

        document.getElementById('vl-hr-cancel').onclick = () => this.closeModal();
        document.getElementById('vl-hr-ok').onclick = () => {
            const val = document.getElementById('vl-hr-tag-input').value.trim().toUpperCase();
            bot.tag = val;
            this.closeModal();
            if (val) {
                this._sendRpAction('достал КПК и назначил тэг [' + val + '] сотруднику ' + bot.fullName);
            } else {
                this._sendRpAction('достал КПК и снял служебный тэг с сотрудника ' + bot.fullName);
            }
        };
    },

    _openHrDeptModal(bot) {
        const faction = FactionData.getFaction(this.playerMembership.factionId);
        const depts = faction ? faction.departments : ['Аппарат Губернатора'];
        let optionsHtml = '';
        depts.forEach((d) => {
            const selected = bot.department === d ? ' selected' : '';
            optionsHtml += '<option value="' + d + '"' + selected + '>' + d + '</option>';
        });

        const body = '' +
            '<label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:8px;">Выберите отдел подразделения:</label>' +
            '<select id="vl-hr-dept-sel" style="width:100%;padding:9px 11px;border-radius:7px;border:1px solid rgba(255,255,255,0.18);background:#090d14;color:#fff;font-size:13.5px;outline:none;">' +
            optionsHtml +
            '</select>';

        const buttons = '' +
            '<button id="vl-hr-cancel" style="padding:8px 16px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.8);color:#e2e8f0;cursor:pointer;font-size:13px;">Отмена</button>' +
            '<button id="vl-hr-ok" style="padding:8px 18px;border-radius:7px;border:none;background:#2563eb;color:#ffffff;font-weight:600;cursor:pointer;font-size:13px;">Перевести</button>';

        this._showModalHtml(this._buildCardHtml(
            'Смена отдела: ' + bot.fullName,
            'Текущий отдел: ' + (bot.department || 'Не назначен'),
            body,
            buttons
        ));

        document.getElementById('vl-hr-cancel').onclick = () => this.closeModal();
        document.getElementById('vl-hr-ok').onclick = () => {
            const dept = document.getElementById('vl-hr-dept-sel').value;
            bot.department = dept;
            this.closeModal();
            this._sendRpAction('достал КПК и перевел сотрудника ' + bot.fullName + ' в отдел «' + dept + '»');
        };
    },

    _registerChatCommands() {
        const attachChatHook = () => {
            if (typeof HudManager === 'undefined' || !HudManager._handleSlashCommand) {
                setTimeout(attachChatHook, 30);
                return;
            }
            const origSlash = HudManager._handleSlashCommand.bind(HudManager);
            HudManager._handleSlashCommand = (rawCommand) => {
                const parts = rawCommand.trim().split(/\s+/);
                const cmd = parts[0].toLowerCase();

                if (cmd === '/bot') {
                    const nameArg = parts.slice(1).join(' ');
                    const created = BotManager.spawnBot(nameArg);
                    HudManager._addSystemMessage('[Сервер] Создан бот: ' + created.fullName + ' [ID: ' + created.id + ']', '#86efac');
                    return;
                }

                if (cmd === '/botclear') {
                    BotManager.clearBots();
                    HudManager._addSystemMessage('[Сервер] Все тестовые боты удалены.', '#cbd5e1');
                    return;
                }

                if (cmd === '/makeleader' || cmd === '/leader') {
                    this.playerMembership.factionId = 'government';
                    this.playerMembership.rank = 10;
                    this.playerMembership.department = 'Аппарат Губернатора';
                    this.playerMembership.tag = 'ГУБЕРНАТОР';
                    this.playerDocuments.certificate = true;
                    this.playerDocuments.pass = true;
                    HudManager._addSystemMessage('[Фракция] Вы назначены лидером фракции «Правительство» (Губернатор, 10 ранг).', '#60a5fa');
                    return;
                }

                if (cmd === '/setrank') {
                    if (!this.playerMembership.factionId) {
                        HudManager._addSystemMessage('[Фракция] Вы не состоите во фракции. Введите /makeleader', '#f87171');
                        return;
                    }
                    const r = Math.max(1, Math.min(10, parseInt(parts[1], 10) || 1));
                    this.playerMembership.rank = r;
                    const rName = FactionData.getRankName('government', r);
                    HudManager._addSystemMessage('[Фракция] Ваш ранг изменен: ' + rName + ' (' + r + ' ранг).', '#93c5fd');
                    return;
                }

                if (cmd === '/givedoc') {
                    FactionData.documentCatalog.forEach((d) => {
                        this.playerDocuments[d.id] = true;
                    });
                    HudManager._addSystemMessage('[Система] Вам выданы все 7 личных документов.', '#86efac');
                    return;
                }

                if (cmd === '/wantedbot') {
                    const targetId = parseInt(parts[1], 10);
                    const lvl = Math.max(0, Math.min(10, parseInt(parts[2], 10) || 0));
                    const reason = parts.slice(3).join(' ') || 'Нарушение закона';
                    const bot = BotManager.getBotById(targetId);
                    if (!bot) {
                        HudManager._addSystemMessage('[База] Бот с ID ' + targetId + ' не найден.', '#f87171');
                        return;
                    }
                    bot.wantedLevel = lvl;
                    bot.wantedReason = lvl > 0 ? reason : '';
                    HudManager._addSystemMessage('[База] Боту ' + bot.fullName + ' [' + bot.id + '] установлен розыск ' + lvl + '/10.', '#fca5a5');
                    return;
                }

                if (cmd === '/testwanted') {
                    const lvl = Math.max(0, Math.min(10, parseInt(parts[1], 10) || 3));
                    const reason = parts.slice(2).join(' ') || 'Федеральный розыск';
                    this.triggerWantedBanner('Иван Сидоров', lvl, reason);
                    return;
                }

                if (cmd === '/testfine') {
                    const sum = Math.max(100, parseInt(parts[1], 10) || 5000);
                    const reason = parts.slice(2).join(' ') || 'Нарушение общественного порядка';
                    this.triggerFineBanner('Иван Сидоров', sum, reason);
                    return;
                }

                if (cmd === '/payfines') {
                    if (this.playerFines.length === 0) {
                        HudManager._addSystemMessage('[УМВД] У вас нет неоплаченных штрафов.', '#cbd5e1');
                        return;
                    }
                    const total = this.playerFines.reduce((acc, f) => acc + f.amount, 0);
                    if (HudManager.playerState.money < total) {
                        HudManager._addSystemMessage('[УМВД] Недостаточно средств для оплаты штрафов (' + HudManager._formatNumber(total) + ' руб.).', '#f87171');
                        return;
                    }
                    HudManager.addMoney(-total);
                    this.playerFines = [];
                    HudManager._addSystemMessage('[УМВД] Вы оплатили все штрафы на сумму ' + HudManager._formatNumber(total) + ' руб.', '#4ade80');
                    return;
                }

                origSlash(rawCommand);
            };

            const origSubmit = HudManager._submitChat.bind(HudManager);
            HudManager._submitChat = () => {
                const raw = HudManager.chat.inputText.trim();
                const mode = HudManager.chat.activeMode;
                const isMember = Boolean(this.playerMembership.factionId);

                if (raw && !raw.startsWith('/')) {
                    if (mode === 'radio') {
                        if (!isMember || !FactionData.hasPermission(this.playerMembership, 'radio')) {
                            HudManager._addSystemMessage('[Рация] Не доступно. Вы не состоите во фракции.', '#f87171');
                            HudManager.closeChat();
                            return;
                        }
                        this._sendRadioMsg(raw);
                        HudManager.closeChat();
                        return;
                    }
                    if (mode === 'dep') {
                        if (!isMember || !FactionData.hasPermission(this.playerMembership, 'department')) {
                            HudManager._addSystemMessage('[Департамент] Не доступно для вашего ранга или статуса.', '#f87171');
                            HudManager.closeChat();
                            return;
                        }
                        this._sendDepartmentMsg(raw);
                        HudManager.closeChat();
                        return;
                    }
                    if (mode === 'gov') {
                        if (!isMember || !FactionData.hasPermission(this.playerMembership, 'govWave')) {
                            HudManager._addSystemMessage('[ГосВолна] Не доступно для вашего ранга или статуса.', '#f87171');
                            HudManager.closeChat();
                            return;
                        }
                        this._sendGovMsg(raw);
                        HudManager.closeChat();
                        return;
                    }
                }

                origSubmit();
            };
        };
        attachChatHook();
    },

    _hookRenderAndTime() {
        const tryAttach = () => {
            if (typeof Renderer === 'undefined' || !Renderer.render || typeof HudManager === 'undefined' || !HudManager.render) {
                setTimeout(tryAttach, 30);
                return;
            }
            const prevRender = Renderer.render.bind(Renderer);
            let lastNow = performance.now();

            Renderer.render = (deltaTime) => {
                const now = performance.now();
                const dt = deltaTime ? deltaTime / 1000 : (now - lastNow) / 1000;
                lastNow = now;

                this._updateSystems(dt);
                prevRender(deltaTime);

                if (Renderer.ctx) {
                    this.render(Renderer.ctx);
                }
            };
        };
        tryAttach();
    },

    _updateSystems(dt) {
        if (this.bottomBanner && this.bottomBanner.timer > 0) {
            this.bottomBanner.timer -= dt;
            if (this.bottomBanner.timer <= 0) {
                this.bottomBanner = null;
            }
        }

        if (typeof TimeManager !== 'undefined' && typeof HudManager !== 'undefined') {
            const totalHours = (TimeManager.day - 1) * 24 + TimeManager.getFloatHour();
            if (this._lastDecayTotalHours === 0) {
                this._lastDecayTotalHours = totalHours;
            }
            const diff = totalHours - this._lastDecayTotalHours;
            if (diff >= 4.0) {
                const steps = Math.floor(diff / 4.0);
                this._lastDecayTotalHours += steps * 4.0;
                if (HudManager.playerState.wanted > 0) {
                    const nextWanted = Math.max(0, HudManager.playerState.wanted - steps);
                    HudManager.setWanted(nextWanted);
                    HudManager._addSystemMessage('[Розыск] Уровень розыска снижен на ' + steps + ' ед. (Текущий: ' + nextWanted + '/10)', '#fca5a5');
                }
            }
        }
    },

    render(ctx) {
        ctx.save();

        if (this.isSelectingTarget) {
            this._renderTargetSelectionBanner(ctx);
        } else if (this.bottomBanner) {
            this._renderAlertGradientBanner(ctx, this.bottomBanner);
        }

        if (this.isOpen) {
            this._renderRadialWheel(ctx);
        }

        ctx.restore();
    },

    _renderTargetSelectionBanner(ctx) {
        const w = GameConfig.viewport.width;
        const h = GameConfig.viewport.height;
        const gradH = 155;

        const grad = ctx.createLinearGradient(0, h - gradH, 0, h);
        grad.addColorStop(0, 'rgba(15, 65, 165, 0)');
        grad.addColorStop(0.45, 'rgba(22, 88, 215, 0.58)');
        grad.addColorStop(1, 'rgba(18, 72, 195, 0.88)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, h - gradH, w, gradH);

        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.82)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;

        ctx.font = '800 24px "Segoe UI", "Inter", Arial, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('ВЫБЕРИТЕ ИГРОКА', w * 0.5, h - 54);

        ctx.font = '600 14px "Segoe UI", "Inter", Arial, sans-serif';
        ctx.fillStyle = 'rgba(224, 242, 254, 0.92)';
        ctx.fillText('ДЛЯ ВЗАИМОДЕЙСТВИЯ (ЛКМ по гражданину | ПКМ или Й — Отмена)', w * 0.5, h - 28);
    },

    _renderAlertGradientBanner(ctx, banner) {
        const w = GameConfig.viewport.width;
        const h = GameConfig.viewport.height;
        const gradH = 175;
        const alphaScale = Math.min(1, banner.timer);

        const grad = ctx.createLinearGradient(0, h - gradH, 0, h);
        grad.addColorStop(0, 'rgba(165, 15, 25, 0)');
        grad.addColorStop(0.42, 'rgba(195, 18, 30, ' + (0.64 * alphaScale).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(165, 12, 22, ' + (0.92 * alphaScale).toFixed(3) + ')');
        ctx.fillStyle = grad;
        ctx.fillRect(0, h - gradH, w, gradH);

        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.88)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;

        ctx.font = '800 24px "Segoe UI", "Inter", Arial, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, ' + alphaScale.toFixed(3) + ')';
        ctx.fillText(banner.title, w * 0.5, h - 72);

        ctx.font = '600 14.5px "Segoe UI", "Inter", Arial, sans-serif';
        ctx.fillStyle = 'rgba(254, 226, 226, ' + alphaScale.toFixed(3) + ')';
        ctx.fillText(banner.line1, w * 0.5, h - 46);

        ctx.font = '500 13px "Segoe UI", "Inter", Arial, sans-serif';
        ctx.fillStyle = 'rgba(254, 202, 202, ' + (0.92 * alphaScale).toFixed(3) + ')';
        ctx.fillText(banner.line2, w * 0.5, h - 24);
    },

    _renderRadialWheel(ctx) {
        const items = this._getMenuItems(this.currentMenu);
        const count = items.length;
        if (count === 0) {
            return;
        }

        const cx = this.centerX;
        const cy = this.centerY;
        const rOut = this.outerRadius;
        const rIn = this.innerRadius;
        const step = (Math.PI * 2) / count;
        const gap = 0.025;

        for (let i = 0; i < count; i++) {
            const item = items[i];
            const startA = -Math.PI * 0.5 + i * step + gap;
            const endA = -Math.PI * 0.5 + (i + 1) * step - gap;
            const isHovered = i === this.hoveredIndex;

            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, rOut, startA, endA);
            ctx.arc(cx, cy, rIn, endA, startA, true);
            ctx.closePath();

            if (!item.available) {
                ctx.fillStyle = isHovered ? 'rgba(40, 44, 52, 0.82)' : 'rgba(18, 22, 28, 0.78)';
            } else if (isHovered) {
                ctx.fillStyle = 'rgba(234, 179, 8, 0.92)';
            } else {
                ctx.fillStyle = 'rgba(16, 21, 30, 0.84)';
            }
            ctx.fill();

            ctx.strokeStyle = isHovered && item.available
                ? 'rgba(254, 240, 138, 0.95)'
                : 'rgba(255, 255, 255, 0.14)';
            ctx.lineWidth = isHovered ? 2 : 1.1;
            ctx.stroke();

            const midA = (startA + endA) * 0.5;
            const midR = (rIn + rOut) * 0.5;
            const lx = cx + Math.cos(midA) * midR;
            const ly = cy + Math.sin(midA) * midR;

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            if (!item.available) {
                ctx.font = '600 12.5px "Segoe UI", "Inter", Arial, sans-serif';
                ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
                ctx.fillText(item.label, lx, ly - 7);
                ctx.font = '500 10.5px "Segoe UI", Arial, sans-serif';
                ctx.fillStyle = 'rgba(248, 113, 113, 0.82)';
                ctx.fillText('Не доступно', lx, ly + 9);
            } else {
                ctx.font = isHovered
                    ? '700 13px "Segoe UI", "Inter", Arial, sans-serif'
                    : '600 12.5px "Segoe UI", "Inter", Arial, sans-serif';
                ctx.fillStyle = isHovered ? '#0f172a' : '#f8fafc';
                this._drawWrappedSectorLabel(ctx, item.label, lx, ly, 92);
            }

            ctx.restore();
        }

        ctx.save();
        ctx.fillStyle = 'rgba(12, 16, 24, 0.92)';
        ctx.beginPath();
        ctx.arc(cx, cy, rIn - 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const selectedBot = BotManager.getSelectedBot();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (this.currentMenu !== 'main' && selectedBot) {
            ctx.font = '700 11.5px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#fde047';
            ctx.fillText(selectedBot.firstName, cx, cy - 14);
            ctx.fillText(selectedBot.lastName + ' [' + selectedBot.id + ']', cx, cy);
        } else {
            ctx.font = '700 12px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#f8fafc';
            ctx.fillText('МЕНЮ', cx, cy - 8);
        }

        ctx.font = '500 10px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('ПКМ / Й — Закрыть', cx, cy + 16);
        ctx.restore();
    },

    _drawWrappedSectorLabel(ctx, text, x, y, maxW) {
        const words = text.split(' ');
        if (words.length === 1 || ctx.measureText(text).width <= maxW) {
            ctx.fillText(text, x, y);
            return;
        }
        const mid = Math.ceil(words.length / 2);
        const line1 = words.slice(0, mid).join(' ');
        const line2 = words.slice(mid).join(' ');
        ctx.fillText(line1, x, y - 7);
        ctx.fillText(line2, x, y + 8);
    }
};

window.addEventListener('DOMContentLoaded', () => {
    RadialMenu.init();
});
