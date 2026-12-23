const BotAI = {
    _initialized: false,

    init() {
        if (this._initialized) return;
        this._initialized = true;
        this._hookBotManager();
        console.log('[BotAI] Инициализирован. Боты теперь патрулируют и анимируются.');
    },

    _hookBotManager() {
        const wait = () => {
            if (typeof BotManager === 'undefined' || !BotManager.drawSingleBot) {
                setTimeout(wait, 30);
                return;
            }

            const origDraw = BotManager.drawSingleBot.bind(BotManager);
            BotManager.drawSingleBot = (ctx, bot) => {
                // Обновляем AI бота
                this._updateBotAI(bot, 0.016);

                // Рисуем бота с анимацией
                this._drawAnimatedBot(ctx, bot);
            };
        };
        wait();
    },

    _updateBotAI(bot, dt) {
        if (!bot.patrol) return;

        // Инициализация patrol state
        if (!bot.patrolState) {
            bot.patrolState = {
                targetX: bot.x + (Math.random() - 0.5) * 200,
                targetY: bot.y + (Math.random() - 0.5) * 100,
                waitTime: 0,
                isWaiting: false,
                speed: 60 + Math.random() * 40
            };
        }

        const ps = bot.patrolState;

        if (ps.isWaiting) {
            ps.waitTime -= dt;
            if (ps.waitTime <= 0) {
                ps.isWaiting = false;
                ps.targetX = bot.x + (Math.random() - 0.5) * 300;
                ps.targetY = bot.y + (Math.random() - 0.5) * 150;
                // Ограничения
                ps.targetX = Math.max(100, Math.min(1266, ps.targetX));
                ps.targetY = Math.max(320, Math.min(720, ps.targetY));
            }
            bot.state = 'idle';
            bot.speedNorm = 0;
            return;
        }

        // Движение к цели
        const dx = ps.targetX - bot.x;
        const dy = ps.targetY - bot.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 15) {
            ps.isWaiting = true;
            ps.waitTime = 2 + Math.random() * 3;
            bot.state = 'idle';
            bot.speedNorm = 0;
            return;
        }

        // Нормализация
        const nx = dx / dist;
        const ny = dy / dist;

        // Обновление направления
        if (ny < -0.35 && nx < -0.35) bot.dir = 'up_left';
        else if (ny < -0.35 && nx > 0.35) bot.dir = 'up_right';
        else if (ny > 0.35 && nx < -0.35) bot.dir = 'down_left';
        else if (ny > 0.35 && nx > 0.35) bot.dir = 'down_right';
        else if (ny < -0.5) bot.dir = 'up';
        else if (ny > 0.5) bot.dir = 'down';
        else if (nx < -0.5) bot.dir = 'left';
        else if (nx > 0.5) bot.dir = 'right';

        // Движение
        const stepX = nx * ps.speed * dt;
        const stepY = ny * ps.speed * 0.78 * dt;
        bot.x += stepX;
        bot.y += stepY;

        // Ограничения
        bot.x = Math.max(100, Math.min(1266, bot.x));
        bot.y = Math.max(320, Math.min(720, bot.y));

        bot.state = 'walk';
        bot.speedNorm = 0.85;
        bot.animPhase += dt * 8;
    },

    _drawAnimatedBot(ctx, bot) {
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

        // Определяем animState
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
            CharacterRenderer.drawHumanoid(ctx, {
                x: 0, y: 0, z: 0, dir: 'right', phase: 0, speedNorm: 0, scale: 1.44,
                equipment: eq,
                skinColor: skinColor,
                skinShadow: skinShadow,
                hairColor: hairColor,
                animState: 'lie',
                animProgress: 0
            });
            ctx.restore();
        } else {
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
    }
};

window.addEventListener('DOMContentLoaded', () => {
    BotAI.init();
});
