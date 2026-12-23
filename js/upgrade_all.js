// js/upgrade_all.js
// Комплексный апгрейд: анимации, z-index, боты-форма, /botset

(function() {
    'use strict';

    // ===== 1. СИСТЕМА АНИМАЦИЙ =====
    window.AnimationSystem = {
        active: null,
        catalog: {
            idle: { name: 'Стойка смирно', duration: 0, loop: true },
            dance: { name: 'Танец', duration: 8.0, loop: false },
            lie: { name: 'Лежать', duration: 0, loop: true },
            sleep: { name: 'Спать', duration: 0, loop: true },
            sit: { name: 'Сидеть', duration: 0, loop: true },
            salute: { name: 'Воинское приветствие', duration: 1.5, loop: false },
            wave: { name: 'Помахать рукой', duration: 1.2, loop: false },
            clap: { name: 'Хлопать', duration: 2.0, loop: false },
            think: { name: 'Задуматься', duration: 2.5, loop: false },
            point: { name: 'Указать', duration: 1.0, loop: false },
            surrender: { name: 'Руки вверх', duration: 0, loop: true },
            handshake: { name: 'Рукопожатие', duration: 1.6, loop: false, needsTarget: true },
            kiss: { name: 'Поцеловать', duration: 2.4, loop: false, needsTarget: true },
            kpc: { name: 'КПК', duration: 2.2, loop: false },
            show_doc: { name: 'Показать документ', duration: 1.8, loop: false },
            frisk: { name: 'Обыск', duration: 3.5, loop: false, needsTarget: true },
            handcuff: { name: 'Надеть наручники', duration: 2.0, loop: false, needsTarget: true }
        },

        init() {
            this._hookPlayer();
            console.log('[AnimationSystem] Инициализирован. Анимаций: ' + Object.keys(this.catalog).length);
        },

        _hookPlayer() {
            const wait = () => {
                if (typeof PlayerManager === 'undefined') { setTimeout(wait, 30); return; }
                PlayerManager.playAnimation = (id, target) => this.start(id, target);
                PlayerManager.stopAnimation = () => this.stop();
            };
            wait();
        },

        start(animId, targetBot) {
            if (!this.catalog[animId]) return;
            if (this.active && this.active.id === animId) {
                this.stop();
                return;
            }
            this.active = {
                id: animId,
                config: this.catalog[animId],
                target: targetBot || null,
                elapsed: 0,
                completed: false
            };
        },

        stop() {
            this.active = null;
        },

        update(dt) {
            if (!this.active) return;
            this.active.elapsed += dt;
            if (this.active.config.duration > 0 && this.active.elapsed >= this.active.config.duration) {
                if (this.active.config.loop) {
                    this.active.elapsed = 0;
                } else {
                    this.active.completed = true;
                    this.active = null;
                }
            }
        },

        getPlayerAnimState() {
            if (!this.active) return null;
            const a = this.active;
            if (a.target) {
                if (a.id === 'frisk' || a.id === 'handcuff') return 'frisk';
                if (a.id === 'handshake') return 'handshake';
                if (a.id === 'kiss') return 'kiss';
            } else {
                if (a.id === 'kpc') return 'kpc';
                if (a.id === 'show_doc') return 'show_doc';
                if (a.id === 'salute') return 'salute';
                if (a.id === 'surrender') return 'surrender';
                if (a.id === 'wave') return 'wave';
                if (a.id === 'clap') return 'clap';
                if (a.id === 'think') return 'think';
                if (a.id === 'point') return 'point';
                if (a.id === 'dance') return 'dance';
                if (a.id === 'sit') return 'sit';
                if (a.id === 'lie' || a.id === 'sleep') return 'lie';
            }
            return null;
        },

        getProgress() {
            if (!this.active) return 0;
            const a = this.active;
            return a.config.duration > 0 ? a.elapsed / a.config.duration : 0;
        },

        getTarget() {
            return this.active ? this.active.target : null;
        },

        getAnimId() {
            return this.active ? this.active.id : null;
        }
    };

    // ===== 2. МЕНЕДЖЕР /botset =====
    window.BotSetManager = {
        mode: 'idle', // idle, selecting, dragging, editing
        selectedBot: null,
        dragOffset: { x: 0, y: 0 },
        bannerTimer: 0,

        init() {
            this._hookCommands();
            this._hookInputs();
            console.log('[BotSetManager] Инициализирован. Команда: /botset');
        },

        _hookCommands() {
            const wait = () => {
                if (typeof HudManager === 'undefined' || !HudManager._handleSlashCommand) {
                    setTimeout(wait, 30);
                    return;
                }
                const origSlash = HudManager._handleSlashCommand.bind(HudManager);
                HudManager._handleSlashCommand = (rawCommand) => {
                    const parts = rawCommand.trim().split(/\s+/);
                    const cmd = parts[0].toLowerCase();
                    if (cmd === '/botset') {
                        if (typeof BotManager === 'undefined' || BotManager.bots.length === 0) {
                            HudManager._addSystemMessage('[BotSet] Нет ботов. Создайте бота: /bot Имя Фамилия', '#f87171');
                            return;
                        }
                        this.mode = 'selecting';
                        this.bannerTimer = 12;
                        HudManager._addSystemMessage('[BotSet] Режим настройки. Кликните по боту для выбора.', '#38bdf8');
                        return;
                    }
                    if (cmd === '/botsetcancel') {
                        this.mode = 'idle';
                        this.selectedBot = null;
                        HudManager._addSystemMessage('[BotSet] Режим настройки отменён.', '#94a3b8');
                        return;
                    }
                    origSlash(rawCommand);
                };
            };
            wait();
        },

        _hookInputs() {
            const wait = () => {
                if (typeof Renderer === 'undefined' || !Renderer.canvas) {
                    setTimeout(wait, 30);
                    return;
                }
                const canvas = Renderer.canvas;

                canvas.addEventListener('mousedown', (e) => {
                    if (this.mode !== 'selecting' && this.mode !== 'dragging') return;
                    if (e.button !== 0) return;
                    const rect = canvas.getBoundingClientRect();
                    const mx = (e.clientX - rect.left) * (1366 / rect.width);
                    const my = (e.clientY - rect.top) * (768 / rect.height);

                    if (this.mode === 'selecting') {
                        const bot = this._findBotAt(mx, my);
                        if (bot) {
                            this.selectedBot = bot;
                            this.mode = 'dragging';
                            this.dragOffset.x = mx - bot.x;
                            this.dragOffset.y = my - bot.y;
                            HudManager._addSystemMessage('[BotSet] Бот выбран: ' + bot.fullName + '. Зажмите ЛКМ для перемещения.', '#38bdf8');
                        } else {
                            HudManager._addSystemMessage('[BotSet] Кликните по боту.', '#f87171');
                        }
                    } else if (this.mode === 'dragging') {
                        // Отпускание - открываем модалку
                        this.mode = 'editing';
                        this._openEditModal();
                    }
                });

                canvas.addEventListener('mousemove', (e) => {
                    if (this.mode !== 'dragging' || !this.selectedBot) return;
                    const rect = canvas.getBoundingClientRect();
                    const mx = (e.clientX - rect.left) * (1366 / rect.width);
                    const my = (e.clientY - rect.top) * (768 / rect.height);
                    this.selectedBot.x = mx - this.dragOffset.x;
                    this.selectedBot.y = my - this.dragOffset.y;
                    // Ограничения
                    this.selectedBot.x = Math.max(60, Math.min(1306, this.selectedBot.x));
                    this.selectedBot.y = Math.max(310, Math.min(720, this.selectedBot.y));
                });

                canvas.addEventListener('mouseup', (e) => {
                    if (this.mode === 'dragging' && e.button === 0) {
                        this.mode = 'editing';
                        this._openEditModal();
                    }
                });

                window.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape' && (this.mode === 'selecting' || this.mode === 'dragging')) {
                        this.mode = 'idle';
                        this.selectedBot = null;
                        HudManager._addSystemMessage('[BotSet] Режим настройки отменён.', '#94a3b8');
                    }
                });
            };
            wait();
        },

        _findBotAt(mx, my) {
            if (typeof BotManager === 'undefined') return null;
            for (let i = 0; i < BotManager.bots.length; i++) {
                const b = BotManager.bots[i];
                if (Math.abs(mx - b.x) < 35 && Math.abs(my - b.y) < 70) {
                    return b;
                }
            }
            return null;
        },

        _openEditModal() {
            const bot = this.selectedBot;
            if (!bot) { this.mode = 'idle'; return; }

            const overlay = document.createElement('div');
            overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:9999;display:flex;align-items:center;justify-content:center;font-family:"Segoe UI",Arial,sans-serif;';

            const panel = document.createElement('div');
            panel.style.cssText = 'width:520px;max-width:92vw;max-height:90vh;overflow-y:auto;background:linear-gradient(180deg,#1e293b,#0f172a);border:1px solid rgba(255,255,255,0.15);border-radius:14px;padding:22px;color:#f8fafc;box-shadow:0 30px 80px rgba(0,0,0,0.9);';

            const title = document.createElement('div');
            title.style.cssText = 'font-size:20px;font-weight:800;margin-bottom:4px;';
            title.textContent = 'Настройка бота: ' + bot.fullName;
            panel.appendChild(title);

            const subtitle = document.createElement('div');
            subtitle.style.cssText = 'font-size:12px;color:#94a3b8;margin-bottom:18px;';
            subtitle.textContent = 'ID: ' + bot.id + ' | Позиция: ' + Math.round(bot.x) + ', ' + Math.round(bot.y);
            panel.appendChild(subtitle);

            const sections = [
                { label: 'Имя', type: 'text', key: 'fullName', value: bot.fullName },
                { label: 'Возраст', type: 'number', key: 'age', value: bot.age, min: 18, max: 80 },
                { label: 'HP', type: 'number', key: 'hp', value: bot.hp, min: 0, max: 100 },
                { label: 'Уровень розыска', type: 'number', key: 'wantedLevel', value: bot.wantedLevel || 0, min: 0, max: 10 },
                { label: 'Причина розыска', type: 'text', key: 'wantedReason', value: bot.wantedReason || '' },
                { label: 'Фракция (government/mvd/fsb/army/hospital/пусто)', type: 'text', key: 'factionId', value: bot.factionId || '' },
                { label: 'Ранг', type: 'number', key: 'rank', value: bot.rank || 0, min: 0, max: 10 },
                { label: 'Отдел', type: 'text', key: 'department', value: bot.department || '' },
                { label: 'Тэг', type: 'text', key: 'tag', value: bot.tag || '' },
                { label: 'Патрулирует (true/false)', type: 'text', key: 'patrol', value: String(bot.patrol || false) },
                { label: 'Цвет волос (hex)', type: 'text', key: 'hairColor', value: (bot.appearance && bot.appearance.hairColor) || '#292524' },
                { label: 'Цвет кожи (hex)', type: 'text', key: 'skinColor', value: (bot.appearance && bot.appearance.skinColor) || '#f1c29b' },
                { label: 'Одежда верх (hoodie/suit/uniform/tshirt/jacket)', type: 'text', key: 'topStyle', value: (bot.appearance && bot.appearance.top && bot.appearance.top.style) || 'hoodie' },
                { label: 'Цвет одежды верх (hex)', type: 'text', key: 'topColor', value: (bot.appearance && bot.appearance.top && bot.appearance.top.color) || '#1e293b' },
                { label: 'Одежда низ (jeans/pants/cargo)', type: 'text', key: 'legStyle', value: (bot.appearance && bot.appearance.leg && bot.appearance.leg.style) || 'jeans' },
                { label: 'Цвет одежды низ (hex)', type: 'text', key: 'legColor', value: (bot.appearance && bot.appearance.leg && bot.appearance.leg.color) || '#111827' },
                { label: 'Обувь (sneakers/boots/dress_shoes)', type: 'text', key: 'shoeStyle', value: (bot.appearance && bot.appearance.shoe && bot.appearance.shoe.style) || 'sneakers' },
                { label: 'Кепка (true/false)', type: 'text', key: 'hasCap', value: String((bot.appearance && bot.appearance.hasCap) || false) },
                { label: 'Очки (true/false)', type: 'text', key: 'hasGlasses', value: String((bot.appearance && bot.appearance.hasGlasses) || false) },
                { label: 'Маска (true/false)', type: 'text', key: 'hasMask', value: String((bot.appearance && bot.appearance.hasMask) || false) },
                { label: 'Рюкзак (true/false)', type: 'text', key: 'hasBackpack', value: String((bot.appearance && bot.appearance.hasBackpack) || false) }
            ];

            sections.forEach((s) => {
                const row = document.createElement('div');
                row.style.cssText = 'margin-bottom:10px;';
                const lbl = document.createElement('div');
                lbl.style.cssText = 'font-size:11px;color:#cbd5e1;margin-bottom:3px;font-weight:600;';
                lbl.textContent = s.label;
                row.appendChild(lbl);
                const inp = document.createElement('input');
                inp.type = s.type;
                inp.value = s.value;
                if (s.min !== undefined) inp.min = s.min;
                if (s.max !== undefined) inp.max = s.max;
                inp.style.cssText = 'width:100%;padding:7px 10px;border-radius:7px;border:1px solid rgba(255,255,255,0.15);background:#0f172a;color:#fff;font-size:13px;outline:none;';
                inp.dataset.key = s.key;
                row.appendChild(inp);
                panel.appendChild(row);
            });

            const btnRow = document.createElement('div');
            btnRow.style.cssText = 'display:flex;gap:10px;margin-top:18px;justify-content:flex-end;';

            const applyBtn = document.createElement('button');
            applyBtn.textContent = 'Применить';
            applyBtn.style.cssText = 'padding:9px 18px;border-radius:8px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:13px;cursor:pointer;';
            applyBtn.onclick = () => {
                this._applyChanges(bot, panel);
                overlay.remove();
                this.mode = 'idle';
                HudManager._addSystemMessage('[BotSet] Настройки бота ' + bot.fullName + ' применены.', '#4ade80');
            };
            btnRow.appendChild(applyBtn);

            const cancelBtn = document.createElement('button');
            cancelBtn.textContent = 'Отмена';
            cancelBtn.style.cssText = 'padding:9px 18px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(30,41,59,0.8);color:#e2e8f0;font-weight:700;font-size:13px;cursor:pointer;';
            cancelBtn.onclick = () => {
                overlay.remove();
                this.mode = 'idle';
            };
            btnRow.appendChild(cancelBtn);

            panel.appendChild(btnRow);
            overlay.appendChild(panel);
            overlay.onclick = (e) => { if (e.target === overlay) { overlay.remove(); this.mode = 'idle'; } };
            document.body.appendChild(overlay);
        },

        _applyChanges(bot, panel) {
            const inputs = panel.querySelectorAll('input');
            const data = {};
            inputs.forEach((inp) => { data[inp.dataset.key] = inp.value; });

            bot.fullName = data.fullName || bot.fullName;
            bot.age = parseInt(data.age) || bot.age;
            bot.hp = parseInt(data.hp) || bot.hp;
            bot.wantedLevel = parseInt(data.wantedLevel) || 0;
            bot.wantedReason = data.wantedReason || '';
            bot.factionId = data.factionId || null;
            bot.rank = parseInt(data.rank) || 0;
            bot.department = data.department || '';
            bot.tag = data.tag || '';
            bot.patrol = data.patrol === 'true';

            if (!bot.appearance) bot.appearance = {};
            bot.appearance.hairColor = data.hairColor || bot.appearance.hairColor || '#292524';
            bot.appearance.skinColor = data.skinColor || bot.appearance.skinColor || '#f1c29b';
            bot.appearance.hasCap = data.hasCap === 'true';
            bot.appearance.hasGlasses = data.hasGlasses === 'true';
            bot.appearance.hasMask = data.hasMask === 'true';
            bot.appearance.hasBackpack = data.hasBackpack === 'true';

            if (!bot.appearance.top) bot.appearance.top = {};
            bot.appearance.top.style = data.topStyle || bot.appearance.top.style || 'hoodie';
            bot.appearance.top.color = data.topColor || bot.appearance.top.color || '#1e293b';

            if (!bot.appearance.leg) bot.appearance.leg = {};
            bot.appearance.leg.style = data.legStyle || bot.appearance.leg.style || 'jeans';
            bot.appearance.leg.color = data.legColor || bot.appearance.leg.color || '#111827';

            if (!bot.appearance.shoe) bot.appearance.shoe = {};
            bot.appearance.shoe.style = data.shoeStyle || bot.appearance.shoe.style || 'sneakers';

            // Пересоздаём visualStyle
            if (typeof PlayerManager !== 'undefined' && PlayerManager.buildFactionUniformEquipment && bot.factionId) {
                bot.visualStyle = PlayerManager.buildFactionUniformEquipment(bot.factionId, 'default');
            } else {
                bot.visualStyle = {
                    head_1: bot.appearance.hasCap ? { color: '#18181b', style: 'cap' } : null,
                    head_2: bot.appearance.hasGlasses ? { style: 'glasses' } : (bot.appearance.hasMask ? { color: '#111827', style: 'mask' } : null),
                    body_1: { color: '#f1f5f9', style: 'tshirt' },
                    body_2: bot.appearance.top,
                    body_3: bot.appearance.hasBackpack ? { color: '#334155', style: 'backpack' } : null,
                    legs: bot.appearance.leg,
                    shoes: bot.appearance.shoe
                };
            }
        },

        update(dt) {
            if (this.bannerTimer > 0) {
                this.bannerTimer -= dt;
                if (this.bannerTimer <= 0) {
                    this.mode = 'idle';
                }
            }
        },

        renderBanner(ctx) {
            if (this.mode !== 'selecting' && this.mode !== 'dragging') return;
            const w = 1366;
            const h = 768;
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
            ctx.fillText('ВЫБЕРИТЕ БОТА ДЛЯ НАСТРОЙКИ', w * 0.5, h - 54);
            ctx.font = '600 14px "Segoe UI", "Inter", Arial, sans-serif';
            ctx.fillStyle = 'rgba(224, 242, 254, 0.92)';
            const msg = this.mode === 'dragging'
                ? 'Зажмите ЛКМ для перемещения | Отпустите для настройки | ESC — отмена'
                : 'Кликните по боту | ESC — отмена';
            ctx.fillText(msg, w * 0.5, h - 28);
        }
    };

    // ===== 3. ХУК РЕНДЕРА: Z-INDEX + АНИМАЦИИ + БОТЫ =====
    const hookRenderer = () => {
        const wait = () => {
            if (typeof Renderer === 'undefined' || !Renderer.render || typeof PlayerManager === 'undefined') {
                setTimeout(wait, 30);
                return;
            }

            const origRender = Renderer.render.bind(Renderer);
            Renderer.render = function(deltaTime) {
                origRender(deltaTime);
                const ctx = this.ctx;
                if (!ctx) return;

                // 1. Рисуем ботов (с формой и наручниками)
                if (typeof BotManager !== 'undefined' && Array.isArray(BotManager.bots)) {
                    const sortedBots = [...BotManager.bots].sort((a, b) => a.y - b.y);
                    sortedBots.forEach(bot => {
                        _drawBotWithUpgrades(ctx, bot);
                    });
                }

                // 2. Рисуем игрока (с анимацией)
                if (typeof PlayerManager !== 'undefined' && PlayerManager.drawPlayer) {
                    _drawPlayerWithAnim(ctx);
                }

                // 3. Рисуем машины
                if (typeof VehicleManager !== 'undefined' && Array.isArray(VehicleManager.spawnedVehicles)) {
                    const sortedCars = [...VehicleManager.spawnedVehicles].sort((a, b) => a.y - b.y);
                    sortedCars.forEach(car => {
                        if (typeof VehicleManager.drawRealisticCar === 'function') {
                            VehicleManager.drawRealisticCar(ctx, car, null);
                        }
                    });
                }

                // 4. Рисуем HUD
                if (typeof HudManager !== 'undefined' && HudManager.render) {
                    HudManager.render(ctx, deltaTime);
                }

                // 5. Рисуем радиальное меню ПОВЕРХ всего
                if (typeof RadialMenu !== 'undefined' && RadialMenu.render) {
                    RadialMenu.render(ctx);
                }

                // 6. Баннер /botset
                if (typeof BotSetManager !== 'undefined') {
                    BotSetManager.renderBanner(ctx);
                }
            };

            // Хук update для анимаций и botset
            const origUpdate = Game.update.bind(Game);
            Game.update = function(deltaTime) {
                origUpdate(deltaTime);
                const dt = Math.max(0.001, Math.min((deltaTime || 16) / 1000, 0.05));
                if (typeof AnimationSystem !== 'undefined') AnimationSystem.update(dt);
                if (typeof BotSetManager !== 'undefined') BotSetManager.update(dt);
            };

            console.log('[Upgrade] Рендер перехвачен: правильный z-order');
        };
        wait();
    };

    // ===== 4. ОТРИСОВКА БОТА С УЛУЧШЕНИЯМИ =====
    const _drawBotWithUpgrades = (ctx, bot) => {
        if (typeof bot.hp !== 'number') bot.hp = 100;
        if (bot.hitFlash > 0) bot.hitFlash = Math.max(0, bot.hitFlash - 0.02);

        const isSelected = (typeof BotManager !== 'undefined' && BotManager.selectedBotId === bot.id);

        // Выделение
        if (isSelected) {
            ctx.save();
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.ellipse(bot.x, bot.y + 3, 28, 11, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Определяем equipment
        let eq = null;
        if (bot.factionId && typeof PlayerManager !== 'undefined' && PlayerManager.buildFactionUniformEquipment) {
            eq = PlayerManager.buildFactionUniformEquipment(bot.factionId, bot.uniformId || 'default');
        } else if (bot.visualStyle) {
            eq = bot.visualStyle;
        } else {
            eq = {
                head_1: null, head_2: null,
                body_1: { color: '#f1f5f9', style: 'tshirt' },
                body_2: { color: '#1e293b', shade: '#0f172a', style: 'hoodie', hood: true },
                body_3: null,
                legs: { color: '#111827', shade: '#030712', style: 'jeans' },
                shoes: { color: '#1f2937', sole: '#e2e8f0', style: 'sneakers' }
            };
        }

        const skinColor = (bot.appearance && bot.appearance.skinColor) || '#f1c29b';
        const skinShadow = (bot.appearance && bot.appearance.skinColor) || '#d49a6a';
        const hairColor = (bot.appearance && bot.appearance.hairColor) || '#292524';

        // Определяем animState для бота
        let animState = null;
        let animProgress = 0;
        if (bot.isCuffed) {
            animState = 'surrender';
        }
        if (bot.isDead) {
            animState = 'lie';
        }

        if (bot.isDead) {
            ctx.save();
            ctx.translate(bot.x, bot.y);
            ctx.rotate(Math.PI * 0.5);
            if (typeof CharacterRenderer !== 'undefined') {
                CharacterRenderer.drawHumanoid(ctx, {
                    x: 0, y: 0, z: 0, dir: 'right', phase: 0, speedNorm: 0, scale: 1.44,
                    equipment: eq,
                    skinColor: skinColor,
                    skinShadow: skinShadow,
                    hairColor: hairColor,
                    animState: 'lie',
                    animProgress: 0
                });
            }
            ctx.restore();
        } else {
            if (typeof CharacterRenderer !== 'undefined') {
                CharacterRenderer.drawHumanoid(ctx, {
                    x: bot.x,
                    y: bot.y,
                    z: 0,
                    dir: bot.dir || 'down',
                    phase: bot.animPhase || 0,
                    speedNorm: bot.state === 'walk' ? 0.85 : 0,
                    scale: 1.44,
                    equipment: eq,
                    skinColor: skinColor,
                    skinShadow: skinShadow,
                    hairColor: hairColor,
                    animState: animState,
                    animProgress: animProgress
                });
            }
        }

        // Наручники (визуально)
        if (bot.isCuffed && !bot.isDead) {
            ctx.save();
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(bot.x, bot.y - 60, 10, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#475569';
            ctx.fillRect(bot.x - 12, bot.y - 64, 24, 7);
            ctx.restore();
        }

        // Имя и статус
        const topY = bot.isDead ? (bot.y - 30) : (bot.y - 128);
        ctx.save();
        ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';

        let label = bot.fullName + ' [' + bot.id + ']';
        if (bot.isDead) label += ' (Без сознания)';
        else if (bot.isCuffed) label += ' (Скован)';
        else if (bot.factionId && typeof FactionData !== 'undefined') {
            const f = FactionData.getFaction(bot.factionId);
            if (f) label = (bot.tag ? '[' + bot.tag + '] ' : '') + label + ' • ' + f.shortName;
        }

        ctx.fillStyle = 'rgba(0,0,0,0.78)';
        ctx.fillText(label, bot.x + 1, topY + 1);
        ctx.fillStyle = bot.isDead ? '#f87171' : (isSelected ? '#38bdf8' : '#e2e8f0');
        ctx.fillText(label, bot.x, topY);

        if (bot.hp < 100 && !bot.isDead) {
            const barW = 54;
            ctx.fillStyle = 'rgba(0,0,0,0.8)';
            ctx.fillRect(bot.x - barW * 0.5, topY - 14, barW, 6);
            ctx.fillStyle = bot.hp > 40 ? '#22c55e' : '#ef4444';
            ctx.fillRect(bot.x - barW * 0.5 + 1, topY - 13, (barW - 2) * (bot.hp / 100), 4);
        }

        if (bot.hitFlash > 0 && bot.lastDmgText) {
            ctx.fillStyle = '#fca5a5';
            ctx.font = '800 13px "Segoe UI", Arial, sans-serif';
            ctx.fillText(bot.lastDmgText, bot.x, topY - 22);
        }

        ctx.restore();
    };

    // ===== 5. ОТРИСОВКА ИГРОКА С АНИМАЦИЕЙ =====
    const _drawPlayerWithAnim = (ctx) => {
        const eq = (typeof PlayerManager !== 'undefined' && PlayerManager.getActiveRenderEquipment)
            ? PlayerManager.getActiveRenderEquipment()
            : PlayerManager.equipment;

        const animState = (typeof AnimationSystem !== 'undefined') ? AnimationSystem.getPlayerAnimState() : null;
        const animProgress = (typeof AnimationSystem !== 'undefined') ? AnimationSystem.getProgress() : 0;

        const punchProgress = (PlayerManager.punchTimer > 0) ? (1 - PlayerManager.punchTimer / 0.28) : 0;

        CharacterRenderer.drawHumanoid(ctx, {
            x: PlayerManager.x,
            y: PlayerManager.y,
            z: PlayerManager.z,
            dir: PlayerManager.dir,
            phase: PlayerManager.phase,
            speedNorm: PlayerManager.speedNorm,
            isCrouch: PlayerManager.isCrouch,
            isRunning: PlayerManager.isRunning,
            punchProgress: punchProgress,
            punchSide: PlayerManager.punchArmSide,
            scale: 1.48,
            equipment: eq,
            skinColor: '#f1c29b',
            skinShadow: '#d49a6a',
            hairColor: '#261a12',
            animState: animState,
            animProgress: animProgress
        });

        // Ник
        if (PlayerManager.showNick && typeof HudManager !== 'undefined') {
            const topY = PlayerManager.y - PlayerManager.z - (PlayerManager.isCrouch ? 114 : 132);
            ctx.save();
            ctx.font = '700 13.5px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'center';
            const nick = HudManager.playerState.name + ' [1]';
            ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
            ctx.fillText(nick, PlayerManager.x + 1, topY + 1);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(nick, PlayerManager.x, topY);
            ctx.restore();
        }
    };

    // ===== 6. ХУК RADIAL MENU: ИНТЕГРАЦИЯ АНИМАЦИЙ =====
    const hookRadialMenu = () => {
        const wait = () => {
            if (typeof RadialMenu === 'undefined' || !RadialMenu._handleSectorSelect) {
                setTimeout(wait, 30);
                return;
            }

            // Перехватываем _getMenuItems чтобы добавить подменю анимаций
            const origGetItems = RadialMenu._getMenuItems.bind(RadialMenu);
            RadialMenu._getMenuItems = function(menuName) {
                if (menuName === 'anims') {
                    return Object.keys(AnimationSystem.catalog).map(key => ({
                        id: 'anim_' + key,
                        label: AnimationSystem.catalog[key].name,
                        icon: 'anim',
                        available: true
                    }));
                }
                return origGetItems(menuName);
            };

            // Перехватываем _handleSectorSelect
            const origHandle = RadialMenu._handleSectorSelect.bind(RadialMenu);
            RadialMenu._handleSectorSelect = function(item) {
                const bot = BotManager.getSelectedBot();

                // Анимации
                if (item.id === 'anims') {
                    this.open('anims');
                    return;
                }
                if (item.id && item.id.startsWith('anim_')) {
                    const animId = item.id.replace('anim_', '');
                    const anim = AnimationSystem.catalog[animId];
                    if (anim.needsTarget) {
                        if (!bot) {
                            HudManager._addSystemMessage('[Анимация] Выберите гражданина через "Взаимодействие".', '#f87171');
                            return;
                        }
                        this.close(true);
                        AnimationSystem.start(animId, bot);
                    } else {
                        this.close(true);
                        AnimationSystem.start(animId);
                    }
                    return;
                }

                // Рукопожатие с анимацией
                if (item.id === 'handshake' && bot) {
                    this.close(true);
                    AnimationSystem.start('handshake', bot);
                    this._sendRpAction('пожал руку ' + bot.fullName);
                    return;
                }

                // Поцелуй с анимацией
                if (item.id === 'kiss' && bot) {
                    this.close(true);
                    AnimationSystem.start('kiss', bot);
                    this._sendRpAction('поцеловал ' + bot.fullName);
                    return;
                }

                // Наручники с анимацией
                if (item.id === 'toggle_cuffs' && bot) {
                    this.close(true);
                    if (!bot.isCuffed) {
                        bot.isCuffed = true;
                        AnimationSystem.start('handcuff', bot);
                        this._sendRpAction('сковал руки наручниками ' + bot.fullName);
                    } else {
                        bot.isCuffed = false;
                        bot.isEscorted = false;
                        this._sendRpAction('снял наручники с ' + bot.fullName);
                    }
                    return;
                }

                // Обыск с анимацией
                if (item.id === 'do_frisk' && bot) {
                    AnimationSystem.start('frisk', bot);
                    // Модалку открываем после анимации
                    setTimeout(() => {
                        origHandle(item);
                    }, 3500);
                    return;
                }

                // Показать документ с анимацией
                if (item.id.startsWith('give_doc_') && bot) {
                    this.close(true);
                    AnimationSystem.start('show_doc');
                    const docLabel = FactionData.getDocumentLabel(item.docId);
                    this._sendDoEvent(docLabel + ' в кармане');
                    this._sendRpAction('достал ' + docLabel.toLowerCase() + ' и показал ' + bot.fullName);
                    return;
                }

                origHandle(item);
            };

            console.log('[Upgrade] RadialMenu интегрирован с анимациями');
        };
        wait();
    };

    // ===== 7. ХУК ПРИЁМА БОТА ВО ФРАКЦИЮ (форма) =====
    const hookFactionAccept = () => {
        const wait = () => {
            if (typeof RadialMenu === 'undefined' || !RadialMenu._handleSectorSelect) {
                setTimeout(wait, 30);
                return;
            }
            // Уже перехвачено выше, но добавим логику формы
            // При приеме бота - применяем форму через buildFactionUniformEquipment
            const origHandle2 = RadialMenu._handleSectorSelect.bind(RadialMenu);
            // Уже перехвачено, добавляем пост-обработку
        };
        wait();

        // Перехватываем hr_invite_fire в radial_menu через хук после инициализации
        setTimeout(() => {
            if (typeof RadialMenu === 'undefined') return;
            const origHandle = RadialMenu._handleSectorSelect.bind(RadialMenu);
            RadialMenu._handleSectorSelect = function(item) {
                origHandle(item);
                // После обработки проверяем, не был ли это прием/увольнение
                if (item.id === 'hr_invite_fire') {
                    const bot = BotManager.getSelectedBot();
                    if (bot && typeof PlayerManager !== 'undefined' && PlayerManager.buildFactionUniformEquipment) {
                        if (bot.factionId) {
                            bot.visualStyle = PlayerManager.buildFactionUniformEquipment(bot.factionId, 'default');
                            HudManager._addSystemMessage('[Кадры] Форма выдана: ' + bot.fullName, '#4ade80');
                        } else {
                            bot.visualStyle = null;
                        }
                    }
                }
            };
        }, 500);
    };

    // ===== ЗАПУСК =====
    window.addEventListener('DOMContentLoaded', () => {
        AnimationSystem.init();
        BotSetManager.init();
        hookRenderer();
        hookRadialMenu();
        hookFactionAccept();
        console.log('[Upgrade All] Все апгрейды загружены');
    });
})();
