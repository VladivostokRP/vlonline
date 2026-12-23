const AnimationSystem = {
    activeAnimation: null,
    animationQueue: [],
    catalog: {
        idle: { name: 'Стойка смирно', duration: 0, loop: true },
        dance: { name: 'Танец', duration: 8.0, loop: false },
        lie: { name: 'Лежать', duration: 0, loop: true },
        sleep: { name: 'Спать', duration: 0, loop: true },
        sit: { name: 'Сидеть', duration: 0, loop: true },
        salute: { name: 'Воинское приветствие', duration: 1.5, loop: false },
        wave: { name: 'Помахать рукой', duration: 1.2, loop: false },
        clap: { name: 'Хлопать в ладоши', duration: 2.0, loop: false },
        think: { name: 'Задуматься', duration: 2.5, loop: false },
        point: { name: 'Указать пальцем', duration: 1.0, loop: false },
        surrender: { name: 'Сдаться (руки вверх)', duration: 0, loop: true },
        handshake: { name: 'Рукопожатие', duration: 1.6, loop: false, needsTarget: true },
        kiss: { name: 'Поцеловать', duration: 2.4, loop: false, needsTarget: true },
        kpc: { name: 'КПК (планшет)', duration: 2.2, loop: false },
        show_doc: { name: 'Показать документ', duration: 1.8, loop: false },
        frisk: { name: 'Обыск', duration: 3.5, loop: false, needsTarget: true },
        handcuff: { name: 'Надеть наручники', duration: 2.0, loop: false, needsTarget: true }
    },

    init() {
        this._hookPlayer();
        this._hookRadialMenu();
        this._registerCommands();
        console.log('[AnimationSystem] Инициализирован. Анимаций: ' + Object.keys(this.catalog).length);
    },

    _hookPlayer() {
        const wait = () => {
            if (typeof PlayerManager === 'undefined') {
                setTimeout(wait, 30);
                return;
            }
            PlayerManager.playAnimation = (animId, targetBot) => {
                this.startAnimation(animId, targetBot);
            };
            PlayerManager.stopAnimation = () => {
                this.stopAnimation();
            };
        };
        wait();
    },

    _hookRadialMenu() {
        const wait = () => {
            if (typeof RadialMenu === 'undefined' || !RadialMenu._handleSectorSelect) {
                setTimeout(wait, 30);
                return;
            }
            const origHandle = RadialMenu._handleSectorSelect.bind(RadialMenu);
            RadialMenu._handleSectorSelect = (item) => {
                if (item.id && item.id.startsWith('anim_')) {
                    const animId = item.id.replace('anim_', '');
                    const anim = AnimationSystem.catalog[animId];
                    if (anim.needsTarget) {
                        const bot = BotManager.getSelectedBot();
                        if (!bot) {
                            HudManager._addSystemMessage('[Анимация] Выберите гражданина.', '#f87171');
                            return;
                        }
                        RadialMenu.close(true);
                        AnimationSystem.startAnimation(animId, bot);
                    } else {
                        RadialMenu.close(true);
                        AnimationSystem.startAnimation(animId);
                    }
                    return;
                }
                origHandle(item);
            };
        };
        wait();
    },

    _registerCommands() {
        const wait = () => {
            if (typeof HudManager === 'undefined' || !HudManager._handleSlashCommand) {
                setTimeout(wait, 30);
                return;
            }
            const origSlash = HudManager._handleSlashCommand.bind(HudManager);
            HudManager._handleSlashCommand = (rawCommand) => {
                const parts = rawCommand.trim().split(/\s+/);
                const cmd = parts[0].toLowerCase();
                if (cmd === '/anim' || cmd === '/animation') {
                    const animId = parts[1];
                    if (animId && AnimationSystem.catalog[animId]) {
                        const anim = AnimationSystem.catalog[animId];
                        if (anim.needsTarget) {
                            const bot = BotManager.getSelectedBot();
                            if (!bot) {
                                HudManager._addSystemMessage('[Анимация] Выберите гражданина.', '#f87171');
                                return;
                            }
                            AnimationSystem.startAnimation(animId, bot);
                        } else {
                            AnimationSystem.startAnimation(animId);
                        }
                        HudManager._addSystemMessage('[Анимация] ' + AnimationSystem.catalog[animId].name, '#86efac');
                    } else {
                        HudManager._addSystemMessage('[Анимация] Доступные: ' + Object.keys(AnimationSystem.catalog).join(', '), '#94a3b8');
                    }
                    return;
                }
                if (cmd === '/stopanim') {
                    AnimationSystem.stopAnimation();
                    HudManager._addSystemMessage('[Анимация] Остановлена', '#86efac');
                    return;
                }
                origSlash(rawCommand);
            };
        };
        wait();
    },

    startAnimation(animId, targetBot) {
        if (!this.catalog[animId]) return;
        if (this.activeAnimation && this.activeAnimation.id === animId) {
            this.stopAnimation();
            return;
        }
        this.activeAnimation = {
            id: animId,
            config: this.catalog[animId],
            target: targetBot || null,
            startTime: performance.now(),
            elapsed: 0,
            completed: false
        };
    },

    stopAnimation() {
        this.activeAnimation = null;
    },

    update(dt) {
        if (!this.activeAnimation) return;
        this.activeAnimation.elapsed += dt;
        if (this.activeAnimation.config.duration > 0 && this.activeAnimation.elapsed >= this.activeAnimation.config.duration) {
            if (this.activeAnimation.config.loop) {
                this.activeAnimation.elapsed = 0;
            } else {
                this.activeAnimation.completed = true;
                this.activeAnimation = null;
            }
        }
    },

    render(ctx, deltaTime) {
        if (!this.activeAnimation) return;
        const anim = this.activeAnimation;
        const progress = anim.config.duration > 0 ? anim.elapsed / anim.config.duration : 0;

        if (anim.target) {
            if (anim.id === 'frisk') this._renderFrisk(ctx, anim, progress);
            else if (anim.id === 'handcuff') this._renderHandcuff(ctx, anim, progress);
            else if (anim.id === 'handshake') this._renderHandshake(ctx, anim, progress);
            else if (anim.id === 'kiss') this._renderKiss(ctx, anim, progress);
        } else {
            if (anim.id === 'kpc') this._renderKpc(ctx, anim, progress);
            else if (anim.id === 'show_doc') this._renderShowDoc(ctx, anim, progress);
        }
    },

    _renderHandcuff(ctx, anim, progress) {
        const bot = anim.target;
        if (!bot) return;
        const player = PlayerManager;
        const dx = bot.x - player.x;
        const dy = bot.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 100) return;

        const botOpts = {
            x: bot.x, y: bot.y, z: 0, dir: 'down', phase: 0, speedNorm: 0, scale: 1.44,
            equipment: bot.visualStyle || { body_2: { color: '#1e293b', style: 'hoodie' }, legs: { color: '#111827', style: 'jeans' }, shoes: { color: '#1f2937', sole: '#e2e8f0', style: 'sneakers' } },
            animState: 'surrender', animProgress: 0
        };
        CharacterRenderer.drawHumanoid(ctx, botOpts);

        ctx.save();
        ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        const label = bot.fullName + ' [' + bot.id + ']';
        ctx.fillStyle = 'rgba(0,0,0,0.78)';
        ctx.fillText(label, bot.x + 1, bot.y - 127);
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(label, bot.x, bot.y - 128);
        ctx.restore();

        const leanAngle = Math.sin(progress * Math.PI) * 0.3;
        const playerOpts = {
            x: player.x, y: player.y, z: player.z, dir: player.dir, phase: player.phase, speedNorm: 0,
            isCrouch: false, isRunning: false, scale: 1.48,
            equipment: player.getActiveRenderEquipment(),
            skinColor: '#f1c29b', skinShadow: '#d49a6a', hairColor: '#261a12',
            animState: 'frisk', animProgress: progress
        };
        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(leanAngle);
        ctx.translate(-player.x, -player.y);
        CharacterRenderer.drawHumanoid(ctx, playerOpts);
        ctx.restore();

        if (progress > 0.5 && progress < 0.9) {
            ctx.save();
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(bot.x, bot.y - 50, 12, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#475569';
            ctx.fillRect(bot.x - 15, bot.y - 55, 30, 8);
            ctx.restore();
        }
    },

    _renderFrisk(ctx, anim, progress) {
        const bot = anim.target;
        if (!bot) return;
        const player = PlayerManager;
        const dx = bot.x - player.x;
        const dy = bot.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 100) return;

        const botOpts = {
            x: bot.x, y: bot.y, z: 0, dir: 'down', phase: 0, speedNorm: 0, scale: 1.44,
            equipment: bot.visualStyle || { body_2: { color: '#1e293b', style: 'hoodie' }, legs: { color: '#111827', style: 'jeans' }, shoes: { color: '#1f2937', sole: '#e2e8f0', style: 'sneakers' } },
            animState: 'surrender', animProgress: 0
        };
        CharacterRenderer.drawHumanoid(ctx, botOpts);

        ctx.save();
        ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
        ctx.textAlign: 'center';
        const label = bot.fullName + ' [' + bot.id + ']';
        ctx.fillStyle = 'rgba(0,0,0,0.78)';
        ctx.fillText(label, bot.x + 1, bot.y - 127);
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(label, bot.x, bot.y - 128);
        ctx.restore();

        const leanAngle = Math.sin(progress * Math.PI) * 0.3;
        const playerOpts = {
            x: player.x, y: player.y, z: player.z, dir: player.dir, phase: player.phase, speedNorm: 0,
            isCrouch: false, isRunning: false, scale: 1.48,
            equipment: player.getActiveRenderEquipment(),
            skinColor: '#f1c29b', skinShadow: '#d49a6a', hairColor: '#261a12',
            animState: 'frisk', animProgress: progress
        };
        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(leanAngle);
        ctx.translate(-player.x, -player.y);
        CharacterRenderer.drawHumanoid(ctx, playerOpts);
        ctx.restore();

        if (progress > 0.2 && progress < 0.9) {
            ctx.save();
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
            ctx.lineWidth: 2;
            ctx.setLineDash([4, 4]);
            const zones = [
                { x: bot.x, y: bot.y - 80 },
                { x: bot.x, y: bot.y - 50 },
                { x: bot.x, y: bot.y - 20 },
                { x: bot.x, y: bot.y + 10 }
            ];
            const zoneIdx = Math.floor(progress * zones.length);
            const zone = zones[Math.min(zoneIdx, zones.length - 1)];
            ctx.beginPath();
            ctx.arc(zone.x, zone.y, 15, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
        }
    },

    _renderHandshake(ctx, anim, progress) {
        const bot = anim.target;
        if (!bot) return;
        const player = PlayerManager;
        const midX = (player.x + bot.x) / 2;
        const midY = (player.y + bot.y) / 2 - 40;

        const botOpts = {
            x: bot.x, y: bot.y, z: 0, dir: 'down', phase: 0, speedNorm: 0, scale: 1.44,
            equipment: bot.visualStyle || { body_2: { color: '#1e293b', style: 'hoodie' }, legs: { color: '#111827', style: 'jeans' }, shoes: { color: '#1f2937', sole: '#e2e8f0', style: 'sneakers' } },
            animState: 'handshake', animProgress: progress
        };
        CharacterRenderer.drawHumanoid(ctx, botOpts);

        const playerOpts = {
            x: player.x, y: player.y, z: player.z, dir: player.dir, phase: player.phase, speedNorm: 0,
            scale: 1.48, equipment: player.getActiveRenderEquipment(),
            skinColor: '#f1c29b', skinShadow: '#d49a6a', hairColor: '#261a12',
            animState: 'handshake', animProgress: progress
        };
        CharacterRenderer.drawHumanoid(ctx, playerOpts);

        if (progress > 0.3 && progress < 0.7) {
            ctx.save();
            ctx.fillStyle: '#fbbf24';
            ctx.beginPath();
            ctx.arc(midX, midY, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    },

    _renderKiss(ctx, anim, progress) {
        const bot = anim.target;
        if (!bot) return;
        const player = PlayerManager;
        const midX = (player.x + bot.x) / 2;
        const midY = (player.y + bot.y) / 2 - 70;

        const botOpts = {
            x: bot.x, y: bot.y, z: 0, dir: 'down', phase: 0, speedNorm: 0, scale: 1.44,
            equipment: bot.visualStyle || { body_2: { color: '#1e293b', style: 'hoodie' }, legs: { color: '#111827', style: 'jeans' }, shoes: { color: '#1f2937', sole: '#e2e8f0', style: 'sneakers' } },
            animState: 'kiss', animProgress: progress
        };
        CharacterRenderer.drawHumanoid(ctx, botOpts);

        const playerOpts = {
            x: player.x, y: player.y, z: player.z, dir: player.dir, phase: player.phase, speedNorm: 0,
            scale: 1.48, equipment: player.getActiveRenderEquipment(),
            skinColor: '#f1c29b', skinShadow: '#d49a6a', hairColor: '#261a12',
            animState: 'kiss', animProgress: progress
        };
        CharacterRenderer.drawHumanoid(ctx, playerOpts);

        if (progress > 0.4 && progress < 0.8) {
            ctx.save();
            ctx.fillStyle = '#f472b6';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('💋', midX, midY);
            ctx.restore();
        }
    },

    _renderKpc(ctx, anim, progress) {
        const player = PlayerManager;
        const playerOpts = {
            x: player.x, y: player.y, z: player.z, dir: player.dir, phase: player.phase, speedNorm: 0,
            scale: 1.48, equipment: player.getActiveRenderEquipment(),
            skinColor: '#f1c29b', skinShadow: '#d49a6a', hairColor: '#261a12',
            animState: 'kpc', animProgress: progress
        };
        CharacterRenderer.drawHumanoid(ctx, playerOpts);

        ctx.save();
        ctx.translate(player.x, player.y - 80);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-25, -18, 50, 36);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-22, -15, 44, 30);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-20, -13, 40, 26);
        ctx.restore();
    },

    _renderShowDoc(ctx, anim, progress) {
        const player = PlayerManager;
        const playerOpts = {
            x: player.x, y: player.y, z: player.z, dir: player.dir, phase: player.phase, speedNorm: 0,
            scale: 1.48, equipment: player.getActiveRenderEquipment(),
            skinColor: '#f1c29b', skinShadow: '#d49a6a', hairColor: '#261a12',
            animState: 'show_doc', animProgress: progress
        };
        CharacterRenderer.drawHumanoid(ctx, playerOpts);

        ctx.save();
        ctx.translate(player.x + 15, player.y - 70);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(-20, -25, 40, 50);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-15, -20, 30, 3);
        ctx.fillRect(-15, -14, 25, 3);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(0, 10, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    },

    isAnimating() {
        return this.activeAnimation !== null;
    }
};

window.addEventListener('DOMContentLoaded', () => {
    AnimationSystem.init();
});
