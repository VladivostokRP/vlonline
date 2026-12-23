const BotManager = {
    bots: [],
    selectedBotId: null,
    nextBotId: 100,

    init() {
        this._hookRenderer();
    },

    spawnBot(customName) {
        const bot = {
            id: this.nextBotId++,
            fullName: customName || this._generateRandomName(),
            firstName: '',
            lastName: '',
            age: 20 + Math.floor(Math.random() * 40),
            x: 683 + (Math.random() - 0.5) * 400,
            y: 400 + Math.random() * 200,
            dir: 'down',
            phase: 0,
            speedNorm: 0,
            state: 'idle',
            animPhase: 0,
            appearance: this._generateAppearance(),
            hp: 100,
            isDead: false,
            hitFlash: 0,
            lastDmgText: '',
            factionId: null,
            rank: 0,
            tag: '',
            department: '',
            warnings: 0,
            skinType: 'civilian',
            documents: {
                passport: Math.random() > 0.3,
                medcard: Math.random() > 0.5,
                certificate: false,
                licenses: Math.random() > 0.6,
                military: Math.random() > 0.7,
                workrecord: Math.random() > 0.5,
                pass: false
            },
            licenses: [],
            pockets: [],
            wantedLevel: 0,
            wantedReason: '',
            isCuffed: false,
            isEscorted: false,
            visualStyle: null
        };

        const nameParts = bot.fullName.split(' ');
        bot.firstName = nameParts[0] || '';
        bot.lastName = nameParts[1] || '';
        bot.visualStyle = this._createVisualStyle(bot.appearance);

        this.bots.push(bot);
        return bot;
    },

    _generateRandomName() {
        const firstNames = ['Иван', 'Алексей', 'Дмитрий', 'Артём', 'Максим', 'Сергей', 'Кирилл', 'Егор', 'Андрей', 'Николай', 'Владимир', 'Павел'];
        const lastNames = ['Сидоров', 'Морозов', 'Волков', 'Соколов', 'Лебедев', 'Новиков', 'Орлов', 'Козлов', 'Петров', 'Иванов', 'Смирнов', 'Кузнецов'];
        const first = firstNames[Math.floor(Math.random() * firstNames.length)];
        const last = lastNames[Math.floor(Math.random() * lastNames.length)];
        return first + ' ' + last;
    },

    _generateAppearance() {
        const bodyTypes = ['thin', 'average', 'athletic', 'stocky', 'heavy'];
        const bodyType = bodyTypes[Math.floor(Math.random() * bodyTypes.length)];
        const hairColors = ['#1c1917', '#3f2305', '#78350f', '#a16207', '#d97706', '#fbbf24', '#9ca3af', '#ffffff'];
        const hairColor = hairColors[Math.floor(Math.random() * hairColors.length)];
        const hairstyles = ['short', 'medium', 'long', 'buzz', 'mohawk', 'bald', 'curly', 'wavy'];
        const hairstyle = hairstyles[Math.floor(Math.random() * hairstyles.length)];
        const skinColors = ['#f1c29b', '#d49a6a', '#a67c52', '#8b6f47', '#6b5344', '#3d2817'];
        const skinColor = skinColors[Math.floor(Math.random() * skinColors.length)];
        const tops = [
            { color: '#1e293b', shade: '#0f172a', style: 'hoodie', hood: true },
            { color: '#374151', shade: '#1f2937', style: 'hoodie', hood: true },
            { color: '#7f1d1d', shade: '#450a0a', style: 'hoodie', hood: true },
            { color: '#1e3a8a', shade: '#172554', style: 'suit', hood: false, tieColor: '#dc2626' },
            { color: '#e2e8f0', shade: '#94a3b8', style: 'tshirt', hood: false },
            { color: '#065f46', shade: '#064e3b', style: 'jacket', hood: false },
            { color: '#7c2d12', shade: '#7c2d12', style: 'shirt', hood: false }
        ];
        const top = tops[Math.floor(Math.random() * tops.length)];
        const legs = [
            { color: '#111827', shade: '#030712', style: 'jeans' },
            { color: '#1e3a8a', shade: '#172554', style: 'jeans' },
            { color: '#27272a', shade: '#18181b', style: 'pants' },
            { color: '#44403c', shade: '#292524', style: 'cargo' },
            { color: '#1e293b', shade: '#0f172a', style: 'suit_pants' }
        ];
        const leg = legs[Math.floor(Math.random() * legs.length)];
        const shoes = [
            { color: '#111827', sole: '#f8fafc', style: 'sneakers' },
            { color: '#78350f', sole: '#451a03', style: 'boots' },
            { color: '#1e293b', sole: '#0f172a', style: 'dress_shoes' },
            { color: '#991b1b', sole: '#7f1d1d', style: 'sneakers' }
        ];
        const shoe = shoes[Math.floor(Math.random() * shoes.length)];
        const hasCap = Math.random() > 0.7;
        const hasGlasses = Math.random() > 0.8;
        const hasMask = Math.random() > 0.9;
        const hasBackpack = Math.random() > 0.75;

        return {
            bodyType, hairColor, hairstyle, skinColor, top, leg, shoe,
            hasCap, hasGlasses, hasMask, hasBackpack
        };
    },

    _createVisualStyle(appearance) {
        const head_1 = appearance.hasCap ? { color: '#18181b', style: 'cap' } : null;
        const head_2 = appearance.hasGlasses ? { style: 'glasses' } : (appearance.hasMask ? { color: '#111827', style: 'mask' } : null);
        const body_3 = appearance.hasBackpack ? { color: '#334155', style: 'backpack' } : null;
        return {
            head_1, head_2,
            body_1: { color: '#f1f5f9', style: 'tshirt' },
            body_2: appearance.top,
            body_3,
            legs: appearance.leg,
            shoes: appearance.shoe
        };
    },

    drawSingleBot(ctx, bot) {
        if (typeof bot.hp !== 'number') bot.hp = 100;
        if (bot.hitFlash > 0) bot.hitFlash = Math.max(0, bot.hitFlash - 0.02);

        const isSelected = (bot.id === this.selectedBotId);

        if (isSelected) {
            ctx.save();
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.ellipse(bot.x, bot.y + 3, 28, 11, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        if (bot.isDead) {
            ctx.save();
            ctx.translate(bot.x, bot.y);
            ctx.rotate(Math.PI * 0.5);
            if (typeof CharacterRenderer !== 'undefined') {
                CharacterRenderer.drawHumanoid(ctx, {
                    x: 0, y: 0, z: 0, dir: 'right', phase: 0, speedNorm: 0, scale: 1.44,
                    equipment: bot.visualStyle,
                    skinColor: bot.appearance.skinColor,
                    hairColor: bot.appearance.hairColor
                });
            }
            ctx.restore();
        } else {
            if (typeof CharacterRenderer !== 'undefined') {
                CharacterRenderer.drawHumanoid(ctx, {
                    x: bot.x, y: bot.y, z: 0, dir: bot.dir || 'down',
                    phase: bot.animPhase || 0, speedNorm: bot.state === 'walk' ? 0.85 : 0,
                    scale: 1.44, equipment: bot.visualStyle,
                    skinColor: bot.appearance.skinColor,
                    skinShadow: this._shadeColor(bot.appearance.skinColor, -20),
                    hairColor: bot.appearance.hairColor
                });
            }
        }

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
    },

    _shadeColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255))
            .toString(16).slice(1);
    },

    getBotAtPoint(x, y) {
        for (let i = 0; i < this.bots.length; i++) {
            const b = this.bots[i];
            if (Math.abs(x - b.x) < 30 && Math.abs(y - b.y) < 50) {
                return b;
            }
        }
        return null;
    },

    getSelectedBot() {
        return this.bots.find(b => b.id === this.selectedBotId) || null;
    },

    clearSelection() {
        this.selectedBotId = null;
    },

    clearBots() {
        this.bots = [];
        this.selectedBotId = null;
    },

    getBotById(id) {
        return this.bots.find(b => b.id === id) || null;
    },

    update(dt) {
        this.bots.forEach(bot => {
            if (bot.state === 'walk') {
                bot.animPhase += dt * 8;
            } else {
                bot.animPhase += dt * 2;
            }
        });
    },

    _hookRenderer() {
        const wait = () => {
            if (typeof Renderer === 'undefined') {
                setTimeout(wait, 30);
                return;
            }
            const origRender = Renderer.render.bind(Renderer);
            Renderer.render = (deltaTime) => {
                origRender(deltaTime);
                const ctx = Renderer.ctx;
                if (!ctx) return;
                this.update(deltaTime / 1000);
                const sortedBots = [...this.bots].sort((a, b) => a.y - b.y);
                sortedBots.forEach(bot => {
                    this.drawSingleBot(ctx, bot);
                });
            };
        };
        wait();
    }
};

window.addEventListener('DOMContentLoaded', () => {
    BotManager.init();
});
