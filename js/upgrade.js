// js/upgrade.js
// Единый файл апгрейдов: анимации, бодрость, боты, z-index
// Подключается ПОСЛЕ player.js в index.html

(function() {
    'use strict';

    // ===== 1. ИСПРАВЛЕНИЕ БАГА БЛОКИРОВКИ ВВОДА =====
    // Проблема: RadialMenu.activeModal — это DOM-элемент, всегда truthy
    // Решение: проверяем через isModalOpen() или display === 'flex'
    const waitAndFixPlayer = () => {
        if (typeof PlayerManager === 'undefined') {
            setTimeout(waitAndFixPlayer, 30);
            return;
        }

        const origIsModalBlocking = PlayerManager._isModalBlocking.bind(PlayerManager);
        PlayerManager._isModalBlocking = function() {
            if (this._isInputFocused()) return true;
            if (typeof RadialMenu !== 'undefined') {
                if (RadialMenu.isOpen) return true;
                if (RadialMenu.isModalOpen && RadialMenu.isModalOpen()) return true;
                if (RadialMenu.activeModal && RadialMenu.activeModal.style.display === 'flex') return true;
            }
            if (typeof GarageManager !== 'undefined' && GarageManager.isOpen) return true;
            if (typeof DocumentsUI !== 'undefined' && DocumentsUI.isOpen) return true;
            if (typeof InventoryManager !== 'undefined' && InventoryManager.isOpen) return true;
            if (typeof ClothingMenu !== 'undefined' && ClothingMenu.isOpen) return true;
            if (typeof PhoneManager !== 'undefined' && PhoneManager.isOpen) return true;
            if (typeof FactionMenu !== 'undefined' && FactionMenu.isOpen) return true;
            return false;
        };

        console.log('[Upgrade] Исправлена блокировка ввода (RadialMenu.activeModal)');
    };
    waitAndFixPlayer();

    // ===== 2. НОВАЯ СИСТЕМА БОДРОСТИ (усталость/настроение) =====
    const waitAndUpgradeStamina = () => {
        if (typeof PlayerManager === 'undefined' || typeof HudManager === 'undefined') {
            setTimeout(waitAndUpgradeStamina, 30);
            return;
        }

        // Добавляем поля в PlayerManager
        PlayerManager.mood = 80; // Настроение (0-100)
        PlayerManager.tiredness = 0; // Усталость (0-100)
        PlayerManager.sleepDebt = 0; // Недосып (часы)
        PlayerManager.lastActiveTime = Date.now();
        PlayerManager._prevSpace = false;
        PlayerManager._prevCtrl = false;

        // Переопределяем метод update, добавляя новую логику бодрости
        const origUpdate = PlayerManager.update.bind(PlayerManager);
        PlayerManager.update = function(dt) {
            origUpdate(dt);
            this._updateNewStamina(dt);
        };

        PlayerManager._updateNewStamina = function(dt) {
            const now = Date.now();
            const timeSinceActive = (now - this.lastActiveTime) / 1000;

            // Усталость растёт от активных действий
            if (this.isRunning) {
                this.tiredness += 2.5 * dt;
            } else if (this.speedNorm > 0.1) {
                this.tiredness += 0.4 * dt;
            }

            // Прыжки сильно утомляют
            if (this.z > 0.5) {
                this.tiredness += 1.8 * dt;
            }

            // Удары
            if (this.punchTimer > 0) {
                this.tiredness += 1.2 * dt;
            }

            // Недосып накапливается со временем (1 час реального времени = 0.5 часа недосыпа)
            this.sleepDebt += dt * 0.05;

            // Усталость влияет на настроение
            if (this.tiredness > 50) {
                this.mood -= 0.8 * dt;
            } else if (this.tiredness < 20) {
                this.mood += 0.3 * dt;
            }

            // Восстановление в покое
            if (this.speedNorm < 0.1 && this.z < 0.5 && this.punchTimer <= 0) {
                const restRate = this.sleepDebt > 2 ? 0.3 : 1.2;
                this.tiredness = Math.max(0, this.tiredness - restRate * dt);
                this.mood = Math.min(100, this.mood + 0.5 * dt);
            }

            // Ограничения
            this.tiredness = Math.max(0, Math.min(100, this.tiredness));
            this.mood = Math.max(0, Math.min(100, this.mood));

            // Влияние на скорость
            if (this.tiredness > 70) {
                this.speedNorm = Math.min(this.speedNorm, 0.6);
            }

            // Синхронизация с HUD (stamina теперь = 100 - tiredness)
            if (HudManager.setStamina) {
                HudManager.setStamina(100 - this.tiredness);
            }
            if (HudManager.setHunger) {
                // hunger теперь = mood
                HudManager.setHunger(this.mood);
            }
        };

        // Edge-trigger для прыжка (чтобы не прыгал бесконечно при зажатии)
        const origJump = PlayerManager.jump.bind(PlayerManager);
        PlayerManager.jump = function() {
            const k = window.__VL_KEYS || {};
            const spaceNow = Boolean(k.Space);
            if (!spaceNow || this._prevSpace) return;
            this._prevSpace = true;
            this.lastActiveTime = Date.now();
            origJump();
        };

        // Сброс флага Space при отпускании
        const origUpdate2 = PlayerManager.update.bind(PlayerManager);
        PlayerManager.update = function(dt) {
            const k = window.__VL_KEYS || {};
            if (!k.Space) this._prevSpace = false;
            origUpdate2(dt);
        };

        console.log('[Upgrade] Новая система бодрости активна (усталость/настроение)');
    };
    waitAndUpgradeStamina();

    // ===== 3. СИСТЕМА АНИМАЦИЙ =====
    window.AnimationSystem = {
        activeAnimation: null,
        animationQueue: [],

        init() {
            this._hookPlayer();
        },

        _hookPlayer() {
            const wait = () => {
                if (typeof PlayerManager === 'undefined') {
                    setTimeout(wait, 30);
                    return;
                }
                PlayerManager.playAnimation = (type, targetBot) => {
                    this.startAnimation(type, targetBot);
                };
            };
            wait();
        },

        startAnimation(type, targetBot) {
            if (this.activeAnimation) {
                this.animationQueue.push({ type, targetBot });
                return;
            }
            this.activeAnimation = {
                type,
                target: targetBot,
                progress: 0,
                duration: this._getDuration(type),
                completed: false
            };
        },

        _getDuration(type) {
            const durations = {
                'arrest': 2.8,
                'handcuff': 2.0,
                'kpc': 2.2,
                'handshake': 1.6,
                'kiss': 2.4,
                'show_doc': 1.8,
                'frisk': 3.2,
                'escort': 1.4,
                'salute': 1.2,
                'point': 1.0
            };
            return durations[type] || 1.5;
        },

        update(dt) {
            if (!this.activeAnimation) {
                if (this.animationQueue.length > 0) {
                    const next = this.animationQueue.shift();
                    this.startAnimation(next.type, next.target);
                }
                return;
            }
            this.activeAnimation.progress += dt / this.activeAnimation.duration;
            if (this.activeAnimation.progress >= 1) {
                this.activeAnimation.completed = true;
                this.activeAnimation = null;
            }
        },

        render(ctx, playerX, playerY, playerDir) {
            if (!this.activeAnimation) return;
            const anim = this.activeAnimation;
            const t = anim.progress;

            switch (anim.type) {
                case 'arrest':
                case 'handcuff':
                    this._renderArrest(ctx, anim, playerX, playerY, playerDir, t);
                    break;
                case 'kpc':
                    this._renderKpc(ctx, anim, playerX, playerY, t);
                    break;
                case 'handshake':
                    this._renderHandshake(ctx, anim, playerX, playerY, t);
                    break;
                case 'kiss':
                    this._renderKiss(ctx, anim, playerX, playerY, t);
                    break;
                case 'show_doc':
                    this._renderShowDoc(ctx, anim, playerX, playerY, t);
                    break;
                case 'frisk':
                    this._renderFrisk(ctx, anim, playerX, playerY, t);
                    break;
                case 'escort':
                    this._renderEscort(ctx, anim, playerX, playerY, playerDir, t);
                    break;
                case 'salute':
                    this._renderSalute(ctx, anim, playerX, playerY, t);
                    break;
                case 'point':
                    this._renderPoint(ctx, anim, playerX, playerY, playerDir, t);
                    break;
            }
        },

        _getDirAngle(dir) {
            const angles = {
                'up': -Math.PI / 2,
                'down': Math.PI / 2,
                'left': Math.PI,
                'right': 0,
                'up_left': -Math.PI * 0.75,
                'up_right': -Math.PI * 0.25,
                'down_left': Math.PI * 0.75,
                'down_right': Math.PI * 0.25
            };
            return angles[dir] || 0;
        },

        _renderArrest(ctx, anim, px, py, dir, t) {
            const bot = anim.target;
            if (!bot) return;

            // Фаза 1: подход (0-0.3)
            if (t < 0.3) {
                const approachT = t / 0.3;
                const angle = this._getDirAngle(dir);
                const dist = 70 * (1 - approachT);
                const targetX = bot.x - Math.cos(angle) * dist;
                const targetY = bot.y - Math.sin(angle) * dist;

                ctx.save();
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = '#fbbf24';
                ctx.beginPath();
                ctx.arc(targetX, targetY - 80, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // Фаза 2: захват рук (0.3-0.6)
            if (t >= 0.3 && t < 0.6) {
                const grabT = (t - 0.3) / 0.3;
                ctx.save();
                ctx.strokeStyle = '#fbbf24';
                ctx.lineWidth = 3;
                ctx.setLineDash([6, 4]);
                ctx.beginPath();
                ctx.moveTo(px, py - 40);
                ctx.lineTo(bot.x, bot.y - 40);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.restore();

                // Руки бота поднимаются
                ctx.save();
                ctx.globalAlpha = grabT;
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(bot.x - 12, bot.y - 50);
                ctx.lineTo(bot.x, bot.y - 70);
                ctx.moveTo(bot.x + 12, bot.y - 50);
                ctx.lineTo(bot.x, bot.y - 70);
                ctx.stroke();
                ctx.restore();
            }

            // Фаза 3: надевание наручников (0.6-0.85)
            if (t >= 0.6 && t < 0.85) {
                const cuffT = (t - 0.6) / 0.25;
                ctx.save();
                ctx.strokeStyle = '#64748b';
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.arc(bot.x, bot.y - 70, 14 * cuffT, 0, Math.PI * 2);
                ctx.stroke();

                if (cuffT > 0.7) {
                    ctx.fillStyle = '#475569';
                    ctx.fillRect(bot.x - 18, bot.y - 75, 36, 10);
                    ctx.fillStyle = '#94a3b8';
                    ctx.fillRect(bot.x - 16, bot.y - 73, 32, 6);
                }
                ctx.restore();
            }

            // Фаза 4: завершение (0.85-1.0)
            if (t >= 0.85) {
                const finT = (t - 0.85) / 0.15;
                ctx.save();
                ctx.globalAlpha = 1 - finT;
                ctx.fillStyle = '#4ade80';
                ctx.font = 'bold 15px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('✓ Арестован', bot.x, bot.y - 100);
                ctx.restore();
            }
        },

        _renderKpc(ctx, anim, px, py, t) {
            const phase = t < 0.2 ? 'pull' : t < 0.8 ? 'hold' : 'put';

            ctx.save();
            if (phase === 'pull') {
                const pullT = t / 0.2;
                const kpcY = py - 60 + (1 - pullT) * 50;
                this._drawKpcDevice(ctx, px, kpcY, pullT);
            }
            if (phase === 'hold') {
                this._drawKpcDevice(ctx, px, py - 85, 1);
                ctx.fillStyle = 'rgba(56, 189, 248, 0.3)';
                ctx.beginPath();
                ctx.arc(px, py - 85, 40, 0, Math.PI * 2);
                ctx.fill();
            }
            if (phase === 'put') {
                const putT = (t - 0.8) / 0.2;
                const kpcY = py - 85 + putT * 65;
                ctx.globalAlpha = 1 - putT;
                this._drawKpcDevice(ctx, px, kpcY, 1);
            }
            ctx.restore();
        },

        _drawKpcDevice(ctx, x, y, scale) {
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(scale, scale);

            // Корпус планшета
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.roundRect(-28, -20, 56, 40, 4);
            ctx.fill();

            // Экран
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-24, -16, 48, 32);

            // Содержимое экрана (иконки)
            ctx.fillStyle = '#38bdf8';
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 2; j++) {
                    ctx.fillRect(-20 + i * 15, -13 + j * 13, 11, 9);
                }
            }

            // Руки держащие
            ctx.fillStyle = '#f1c29b';
            ctx.beginPath();
            ctx.arc(-30, 0, 7, 0, Math.PI * 2);
            ctx.arc(30, 0, 7, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        },

        _renderHandshake(ctx, anim, px, py, t) {
            const bot = anim.target;
            if (!bot) return;

            const phase = t < 0.3 ? 'extend' : t < 0.7 ? 'shake' : 'release';

            ctx.save();
            if (phase === 'extend') {
                const extT = t / 0.3;
                const handX = px + (bot.x - px) * extT;
                ctx.strokeStyle = '#f1c29b';
                ctx.lineWidth = 7;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(px, py - 50);
                ctx.lineTo(handX, py - 40);
                ctx.stroke();
            }
            if (phase === 'shake') {
                const shakeT = (t - 0.3) / 0.4;
                const shakeOffset = Math.sin(shakeT * Math.PI * 5) * 6;
                const midX = (px + bot.x) / 2;
                const midY = py - 40 + shakeOffset;

                ctx.strokeStyle = '#f1c29b';
                ctx.lineWidth = 7;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(px, py - 50);
                ctx.lineTo(midX, midY);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(bot.x, bot.y - 50);
                ctx.lineTo(midX, midY);
                ctx.stroke();

                // Рукопожатие (круг в центре)
                ctx.fillStyle = '#fbbf24';
                ctx.beginPath();
                ctx.arc(midX, midY, 8, 0, Math.PI * 2);
                ctx.fill();
            }
            if (phase === 'release') {
                const relT = (t - 0.7) / 0.3;
                ctx.globalAlpha = 1 - relT;
                ctx.fillStyle = '#4ade80';
                ctx.font = 'bold 20px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('🤝', (px + bot.x) / 2, py - 70);
            }
            ctx.restore();
        },

        _renderKiss(ctx, anim, px, py, t) {
            const bot = anim.target;
            if (!bot) return;

            const phase = t < 0.4 ? 'lean' : t < 0.7 ? 'kiss' : 'pull';

            ctx.save();
            if (phase === 'lean') {
                const leanT = t / 0.4;
                const dist = 50 * (1 - leanT);
                const angle = this._getDirAngle(PlayerManager.dir);
                const leanX = px + Math.cos(angle) * dist;
                ctx.globalAlpha = 0.6;
                ctx.fillStyle = '#f472b6';
                ctx.beginPath();
                ctx.arc(leanX, py - 75, 18, 0, Math.PI * 2);
                ctx.fill();
            }
            if (phase === 'kiss') {
                const kissT = (t - 0.4) / 0.3;
                const pulse = Math.sin(kissT * Math.PI) * 12;
                const midX = (px + bot.x) / 2;

                ctx.fillStyle = '#f472b6';
                ctx.beginPath();
                ctx.arc(midX, py - 75, 22 + pulse, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 28px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('💋', midX, py - 68);
            }
            if (phase === 'pull') {
                const pullT = (t - 0.7) / 0.3;
                ctx.globalAlpha = 1 - pullT;
                ctx.fillStyle = '#f472b6';
                ctx.font = 'bold 18px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('♥', (px + bot.x) / 2, py - 95);
            }
            ctx.restore();
        },

        _renderShowDoc(ctx, anim, px, py, t) {
            const phase = t < 0.3 ? 'pull' : t < 0.7 ? 'show' : 'put';

            ctx.save();
            if (phase === 'pull') {
                const pullT = t / 0.3;
                const docY = py - 60 + (1 - pullT) * 55;
                this._drawDocument(ctx, px, docY, pullT);
            }
            if (phase === 'show') {
                this._drawDocument(ctx, px, py - 85, 1);
                ctx.fillStyle = 'rgba(251, 191, 36, 0.3)';
                ctx.beginPath();
                ctx.arc(px, py - 85, 35, 0, Math.PI * 2);
                ctx.fill();
            }
            if (phase === 'put') {
                const putT = (t - 0.7) / 0.3;
                const docY = py - 85 + putT * 65;
                ctx.globalAlpha = 1 - putT;
                this._drawDocument(ctx, px, docY, 1);
            }
            ctx.restore();
        },

        _drawDocument(ctx, x, y, scale) {
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(scale, scale);

            // Документ
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath();
            ctx.roundRect(-22, -28, 44, 56, 3);
            ctx.fill();

            // Текст
            ctx.fillStyle = '#92400e';
            ctx.fillRect(-17, -22, 34, 3);
            ctx.fillRect(-17, -15, 28, 3);
            ctx.fillRect(-17, -8, 30, 3);

            // Печать
            ctx.fillStyle = '#dc2626';
            ctx.beginPath();
            ctx.arc(0, 12, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('ПЕЧАТЬ', 0, 15);

            // Рука
            ctx.fillStyle = '#f1c29b';
            ctx.beginPath();
            ctx.arc(0, 32, 8, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        },

        _renderFrisk(ctx, anim, px, py, t) {
            const bot = anim.target;
            if (!bot) return;

            const phase = t < 0.2 ? 'approach' : t < 0.7 ? 'search' : 'finish';

            ctx.save();
            if (phase === 'approach') {
                const appT = t / 0.2;
                ctx.globalAlpha = appT;
                ctx.fillStyle = '#fbbf24';
                ctx.font = 'bold 13px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('🔍 Обыск...', bot.x, bot.y - 95);
            }
            if (phase === 'search') {
                const searchT = (t - 0.2) / 0.5;
                const scanY = bot.y - 85 + searchT * 70;

                // Сканирующая линия
                ctx.strokeStyle = '#fbbf24';
                ctx.lineWidth = 2.5;
                ctx.shadowColor = '#fbbf24';
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.moveTo(bot.x - 28, scanY);
                ctx.lineTo(bot.x + 28, scanY);
                ctx.stroke();
                ctx.shadowBlur = 0;

                // Найденные предметы
                if (searchT > 0.6 && bot.pockets && bot.pockets.length > 0) {
                    ctx.fillStyle = '#ef4444';
                    ctx.font = 'bold 12px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText('Найдено: ' + bot.pockets.length, bot.x, bot.y - 105);
                }
            }
            if (phase === 'finish') {
                const finT = (t - 0.7) / 0.3;
                ctx.globalAlpha = 1 - finT;
                ctx.fillStyle = '#4ade80';
                ctx.font = 'bold 15px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('✓ Обыск завершён', bot.x, bot.y - 95);
            }
            ctx.restore();
        },

        _renderEscort(ctx, anim, px, py, dir, t) {
            const bot = anim.target;
            if (!bot) return;

            const angle = this._getDirAngle(dir);
            const dist = 35;
            const botX = px + Math.cos(angle) * dist;
            const botY = py + Math.sin(angle) * dist;

            ctx.save();
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 2.5;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(px, py - 40);
            ctx.lineTo(botX, botY - 40);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
        },

        _renderSalute(ctx, anim, px, py, t) {
            ctx.save();
            const saluteT = t < 0.5 ? t / 0.5 : (1 - t) / 0.5;
            const handY = py - 70 - saluteT * 20;

            ctx.strokeStyle = '#f1c29b';
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(px + 10, py - 50);
            ctx.lineTo(px + 15, handY);
            ctx.stroke();

            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🫡', px + 15, handY - 10);
            ctx.restore();
        },

        _renderPoint(ctx, anim, px, py, dir, t) {
            const angle = this._getDirAngle(dir);
            const pointDist = 60;
            const pointX = px + Math.cos(angle) * pointDist;
            const pointY = py + Math.sin(angle) * pointDist;

            ctx.save();
            ctx.strokeStyle = '#f1c29b';
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(px, py - 50);
            ctx.lineTo(pointX, pointY);
            ctx.stroke();

            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(pointX, pointY, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        },

        isAnimating() {
            return this.activeAnimation !== null;
        }
    };

    // ===== 4. ОБНОВЛЕНИЕ БОТОВ С РАЗНООБРАЗНОЙ ВНЕШНОСТЬЮ =====
    const waitAndUpgradeBots = () => {
        if (typeof BotManager === 'undefined' || typeof CharacterRenderer === 'undefined') {
            setTimeout(waitAndUpgradeBots, 30);
            return;
        }

        // Расширяем каталог внешности
        BotManager._appearanceCatalog = {
            bodyTypes: ['thin', 'average', 'athletic', 'stocky', 'heavy'],
            hairColors: ['#1c1917', '#3f2305', '#78350f', '#a16207', '#d97706', '#fbbf24', '#9ca3af', '#ffffff', '#dc2626', '#7c2d12'],
            hairstyles: ['short', 'medium', 'long', 'buzz', 'mohawk', 'bald', 'curly', 'wavy', 'undercut', 'pompadour'],
            skinColors: ['#f1c29b', '#d49a6a', '#a67c52', '#8b6f47', '#6b5344', '#3d2817', '#f5d0b0', '#c68e5b'],
            tops: [
                { color: '#1e293b', shade: '#0f172a', style: 'hoodie', hood: true },
                { color: '#374151', shade: '#1f2937', style: 'hoodie', hood: true },
                { color: '#7f1d1d', shade: '#450a0a', style: 'hoodie', hood: true },
                { color: '#1e3a8a', shade: '#172554', style: 'suit', hood: false, tieColor: '#dc2626' },
                { color: '#e2e8f0', shade: '#94a3b8', style: 'tshirt', hood: false },
                { color: '#065f46', shade: '#064e3b', style: 'jacket', hood: false },
                { color: '#7c2d12', shade: '#7c2d12', style: 'shirt', hood: false },
                { color: '#4c1d95', shade: '#2e1065', style: 'hoodie', hood: true },
                { color: '#be185d', shade: '#831843', style: 'jacket', hood: false },
                { color: '#0c4a6e', shade: '#075985', style: 'shirt', hood: false }
            ],
            legs: [
                { color: '#111827', shade: '#030712', style: 'jeans' },
                { color: '#1e3a8a', shade: '#172554', style: 'jeans' },
                { color: '#27272a', shade: '#18181b', style: 'pants' },
                { color: '#44403c', shade: '#292524', style: 'cargo' },
                { color: '#1e293b', shade: '#0f172a', style: 'suit_pants' },
                { color: '#78350f', shade: '#451a03', style: 'cargo' }
            ],
            shoes: [
                { color: '#111827', sole: '#f8fafc', style: 'sneakers' },
                { color: '#78350f', sole: '#451a03', style: 'boots' },
                { color: '#1e293b', sole: '#0f172a', style: 'dress_shoes' },
                { color: '#991b1b', sole: '#7f1d1d', style: 'sneakers' },
                { color: '#3f3f46', sole: '#e4e4e7', style: 'sneakers' }
            ]
        };

        // Переопределяем spawnBot для генерации разнообразной внешности
        const origSpawnBot = BotManager.spawnBot.bind(BotManager);
        BotManager.spawnBot = function(customName) {
            const bot = origSpawnBot(customName);

            // Генерируем уникальную внешность
            const cat = BotManager._appearanceCatalog;
            const seed = bot.id || Math.floor(Math.random() * 1000);

            bot.appearance = {
                bodyType: cat.bodyTypes[seed % cat.bodyTypes.length],
                hairColor: cat.hairColors[seed % cat.hairColors.length],
                hairstyle: cat.hairstyles[seed % cat.hairstyles.length],
                skinColor: cat.skinColors[seed % cat.skinColors.length],
                top: cat.tops[seed % cat.tops.length],
                leg: cat.legs[seed % cat.legs.length],
                shoe: cat.shoes[seed % cat.shoes.length],
                hasCap: (seed % 3 === 0),
                hasGlasses: (seed % 4 === 0),
                hasMask: (seed % 7 === 0),
                hasBackpack: (seed % 5 === 0)
            };

            // Создаём визуальный стиль для CharacterRenderer
            bot.visualStyle = {
                head_1: bot.appearance.hasCap ? { color: '#18181b', style: 'cap' } : null,
                head_2: bot.appearance.hasGlasses ? { style: 'glasses' } : (bot.appearance.hasMask ? { color: '#111827', style: 'mask' } : null),
                body_1: { color: '#f1f5f9', style: 'tshirt' },
                body_2: bot.appearance.top,
                body_3: bot.appearance.hasBackpack ? { color: '#334155', style: 'backpack' } : null,
                legs: bot.appearance.leg,
                shoes: bot.appearance.shoe
            };

            return bot;
        };

        // Переопределяем drawSingleBot для использования новой внешности
        const origDrawSingleBot = BotManager.drawSingleBot.bind(BotManager);
        BotManager.drawSingleBot = function(ctx, bot) {
            if (typeof bot.hp !== 'number') bot.hp = 100;
            if (bot.hitFlash > 0) bot.hitFlash = Math.max(0, bot.hitFlash - 0.02);

            const isSelected = (bot.id === this.selectedBotId);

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

            // Мёртвый бот
            if (bot.isDead) {
                ctx.save();
                ctx.translate(bot.x, bot.y);
                ctx.rotate(Math.PI * 0.5);
                CharacterRenderer.drawHumanoid(ctx, {
                    x: 0, y: 0, z: 0, dir: 'right', phase: 0, speedNorm: 0, scale: 1.44,
                    equipment: bot.visualStyle,
                    skinColor: bot.appearance ? bot.appearance.skinColor : '#f1c29b',
                    hairColor: bot.appearance ? bot.appearance.hairColor : '#292524'
                });
                ctx.restore();
            } else {
                // Живой бот с анимацией
                CharacterRenderer.drawHumanoid(ctx, {
                    x: bot.x,
                    y: bot.y,
                    z: 0,
                    dir: bot.dir || 'down',
                    phase: bot.animPhase || 0,
                    speedNorm: bot.state === 'walk' ? 0.85 : 0,
                    scale: 1.44,
                    equipment: bot.visualStyle,
                    skinColor: bot.appearance ? bot.appearance.skinColor : '#f1c29b',
                    skinShadow: bot.appearance ? bot.appearance.skinColor : '#d49a6a',
                    hairColor: bot.appearance ? bot.appearance.hairColor : '#292524'
                });
            }

            // Имя и статус
            const topY = bot.isDead ? (bot.y - 30) : (bot.y - 128);
            ctx.save();
            ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'center';

            let label = bot.fullName + ' [' + bot.id + ']';
            if (bot.isDead) label += ' (Без сознания)';
            else if (bot.factionId && typeof FactionData !== 'undefined') {
                const f = FactionData.getFaction(bot.factionId);
                if (f) label = (bot.tag ? '[' + bot.tag + '] ' : '') + label + ' • ' + f.shortName;
            }

            ctx.fillStyle = 'rgba(0,0,0,0.78)';
            ctx.fillText(label, bot.x + 1, topY + 1);
            ctx.fillStyle = bot.isDead ? '#f87171' : (isSelected ? '#38bdf8' : '#e2e8f0');
            ctx.fillText(label, bot.x, topY);

            // HP бар
            if (bot.hp < 100 && !bot.isDead) {
                const barW = 54;
                ctx.fillStyle = 'rgba(0,0,0,0.8)';
                ctx.fillRect(bot.x - barW * 0.5, topY - 14, barW, 6);
                ctx.fillStyle = bot.hp > 40 ? '#22c55e' : '#ef4444';
                ctx.fillRect(bot.x - barW * 0.5 + 1, topY - 13, (barW - 2) * (bot.hp / 100), 4);
            }

            // Урон
            if (bot.hitFlash > 0 && bot.lastDmgText) {
                ctx.fillStyle = '#fca5a5';
                ctx.font = '800 13px "Segoe UI", Arial, sans-serif';
                ctx.fillText(bot.lastDmgText, bot.x, topY - 22);
            }

            ctx.restore();
        };

        console.log('[Upgrade] Боты теперь имеют разнообразную внешность');
    };
    waitAndUpgradeBots();

    // ===== 5. Z-INDEX: ПЕРСОНАЖ ЗА РАДИАЛЬНЫМ МЕНЮ =====
    const waitAndFixZIndex = () => {
        if (typeof RadialMenu === 'undefined' || typeof Renderer === 'undefined') {
            setTimeout(waitAndFixZIndex, 30);
            return;
        }

        // Переопределяем _hookRenderAndTime чтобы меню рисовалось ПЕРЕД персонажем
        const origHook = RadialMenu._hookRenderAndTime.bind(RadialMenu);
        RadialMenu._hookRenderAndTime = function() {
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
                        // Сначала рисуем меню (чтобы персонаж был за ним)
                        this.render(Renderer.ctx);
                        // Потом анимации
                        if (typeof AnimationSystem !== 'undefined' && typeof PlayerManager !== 'undefined') {
                            AnimationSystem.render(Renderer.ctx, PlayerManager.x, PlayerManager.y, PlayerManager.dir);
                        }
                    }
                };
            };
            tryAttach();
        };
        RadialMenu._hookRenderAndTime();

        console.log('[Upgrade] Z-index исправлен: персонаж за радиальным меню');
    };
    waitAndFixZIndex();

    // ===== 6. ИНТЕГРАЦИЯ АНИМАЦИЙ В RADIAL MENU =====
    const waitAndHookAnimations = () => {
        if (typeof RadialMenu === 'undefined' || typeof AnimationSystem === 'undefined') {
            setTimeout(waitAndHookAnimations, 30);
            return;
        }

        const origHandleSector = RadialMenu._handleSectorSelect.bind(RadialMenu);
        RadialMenu._handleSectorSelect = function(item) {
            const bot = BotManager.getSelectedBot();

            // Анимация рукопожатия
            if (item.id === 'handshake' && bot) {
                this.close(true);
                if (typeof PlayerManager !== 'undefined' && PlayerManager.playAnimation) {
                    PlayerManager.playAnimation('handshake', bot);
                }
                this._sendRpAction('пожал руку ' + bot.fullName);
                return;
            }

            // Анимация поцелуя
            if (item.id === 'kiss' && bot) {
                this.close(true);
                if (typeof PlayerManager !== 'undefined' && PlayerManager.playAnimation) {
                    PlayerManager.playAnimation('kiss', bot);
                }
                this._sendRpAction('поцеловал ' + bot.fullName);
                return;
            }

            // Анимация наручников
            if (item.id === 'toggle_cuffs' && bot) {
                this.close(true);
                if (!bot.isCuffed) {
                    bot.isCuffed = true;
                    if (typeof PlayerManager !== 'undefined' && PlayerManager.playAnimation) {
                        PlayerManager.playAnimation('handcuff', bot);
                    }
                    this._sendRpAction('сковал руки наручниками ' + bot.fullName);
                } else {
                    bot.isCuffed = false;
                    bot.isEscorted = false;
                    this._sendRpAction('снял наручники с ' + bot.fullName);
                }
                return;
            }

            // Анимация обыска
            if (item.id === 'do_frisk' && bot) {
                this.close(false);
                if (typeof PlayerManager !== 'undefined' && PlayerManager.playAnimation) {
                    PlayerManager.playAnimation('frisk', bot);
                }
                this._openFriskModal(bot);
                return;
            }

            // Анимация КПК (показать документы)
            if (item.id.startsWith('give_doc_') && bot) {
                this.close(true);
                if (typeof PlayerManager !== 'undefined' && PlayerManager.playAnimation) {
                    PlayerManager.playAnimation('show_doc', bot);
                }
                const docLabel = FactionData.getDocumentLabel(item.docId);
                this._sendDoEvent(docLabel + ' в кармане');
                this._sendRpAction('достал ' + docLabel.toLowerCase() + ' и показал ' + bot.fullName);
                return;
            }

            origHandleSector(item);
        };

        console.log('[Upgrade] Анимации интегрированы в радиальное меню');
    };
    waitAndHookAnimations();

    // ===== 7. ОБНОВЛЕНИЕ ЦИКЛА ИГРЫ ДЛЯ АНИМАЦИЙ =====
    const waitAndHookGameLoop = () => {
        if (typeof Game === 'undefined' || typeof AnimationSystem === 'undefined') {
            setTimeout(waitAndHookGameLoop, 30);
            return;
        }

        const origUpdate = Game.update.bind(Game);
        Game.update = function(deltaTime) {
            origUpdate(deltaTime);
            const dt = Math.max(0.001, Math.min((deltaTime || 16) / 1000, 0.05));
            AnimationSystem.update(dt);
        };

        console.log('[Upgrade] Игровой цикл обновлён для анимаций');
    };
    waitAndHookGameLoop();

    console.log('[Upgrade] Все апгрейды загружены успешно');
})();
