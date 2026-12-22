const BotManager = {
    bots: [],
    nextId: 101,
    selectedBotId: null,
    cursorPos: { x: 683, y: 620 },
    _initialized: false,

    init() {
        if (this._initialized) {
            return;
        }
        this._initialized = true;

        this._bindPointerTracker();
        this._hookRenderer();
    },

    _bindPointerTracker() {
        const attach = () => {
            if (typeof Renderer === 'undefined' || !Renderer.canvas) {
                setTimeout(attach, 30);
                return;
            }
            Renderer.canvas.addEventListener('mousemove', (e) => {
                const rect = Renderer.canvas.getBoundingClientRect();
                const scaleX = GameConfig.viewport.width / rect.width;
                const scaleY = GameConfig.viewport.height / rect.height;
                this.cursorPos.x = (e.clientX - rect.left) * scaleX;
                this.cursorPos.y = (e.clientY - rect.top) * scaleY;
            });
        };
        attach();
    },

    spawnBot(customFullName) {
        let firstName = '';
        let lastName = '';

        if (customFullName && customFullName.trim().length > 0) {
            const parts = customFullName.trim().split(/\s+/);
            firstName = parts[0] || 'Гражданин';
            lastName = parts[1] || 'Неизвестный';
        } else {
            const pool = (typeof FactionData !== 'undefined' && FactionData.namePool)
                ? FactionData.namePool
                : [{ first: 'Иван', last: 'Сидоров' }];
            const pick = pool[Math.floor(Math.random() * pool.length)];
            firstName = pick.first;
            lastName = pick.last;
        }

        const id = this.nextId++;
        const spawnPositions = [
            { x: 430, y: 510 },
            { x: 930, y: 520 },
            { x: 480, y: 635 },
            { x: 880, y: 630 },
            { x: 683, y: 645 }
        ];
        const pos = spawnPositions[(this.bots.length) % spawnPositions.length];

        const bot = {
            id: id,
            firstName: firstName,
            lastName: lastName,
            fullName: firstName + ' ' + lastName,
            age: 20 + Math.floor(Math.random() * 24),
            online: true,
            locationText: 'возле Правительства: на площади',

            x: pos.x + (Math.random() - 0.5) * 24,
            y: pos.y + (Math.random() - 0.5) * 16,
            facing: 1,
            walkPhase: 0,
            isMoving: false,

            isCuffed: false,
            isEscorted: false,

            wantedLevel: 0,
            wantedReason: '',

            factionId: null,
            rank: 0,
            warnings: 0,
            tag: '',
            department: '',
            skinType: 'civilian',

            documents: {
                passport: true,
                medcard: Math.random() > 0.3,
                certificate: false,
                licenses: true,
                military: Math.random() > 0.4,
                workrecord: true,
                pass: false
            },

            licenses: [
                'driver_b',
                'driver_c',
                'weapon'
            ],

            pockets: this._rollInitialPockets()
        };

        this.bots.push(bot);
        return bot;
    },

    _rollInitialPockets() {
        const roll = Math.random();
        if (roll < 0.40 || typeof FactionData === 'undefined') {
            return [];
        }
        const catalog = FactionData.contrabandCatalog || [];
        if (catalog.length === 0) {
            return [];
        }
        const found = [];
        if (roll < 0.75) {
            const one = catalog[Math.floor(Math.random() * catalog.length)];
            found.push({ id: one.id, name: one.name });
        } else {
            const firstIdx = Math.floor(Math.random() * catalog.length);
            let secondIdx = Math.floor(Math.random() * catalog.length);
            if (secondIdx === firstIdx) {
                secondIdx = (firstIdx + 1) % catalog.length;
            }
            found.push({ id: catalog[firstIdx].id, name: catalog[firstIdx].name });
            found.push({ id: catalog[secondIdx].id, name: catalog[secondIdx].name });
        }
        return found;
    },

    clearBots() {
        this.bots = [];
        this.selectedBotId = null;
    },

    clearSelection() {
        this.selectedBotId = null;
    },

    getBotById(id) {
        return this.bots.find((b) => b.id === id) || null;
    },

    getSelectedBot() {
        return this.getBotById(this.selectedBotId);
    },

    getBotAtPoint(px, py) {
        for (let i = this.bots.length - 1; i >= 0; i--) {
            const b = this.bots[i];
            if (px >= b.x - 22 && px <= b.x + 22 && py >= b.y - 76 && py <= b.y + 8) {
                return b;
            }
        }
        return null;
    },

    _resolveCollisions(x, y) {
        const bounds = GameConfig.world.playableBounds;
        let rx = Math.max(bounds.minX, Math.min(bounds.maxX, x));
        let ry = Math.max(bounds.minY, Math.min(bounds.maxY, y));

        const f = GameConfig.objects.fountain;
        const padX = f.baseRx + 14;
        const padY = f.baseRy + 12;
        const dx = rx - f.x;
        const dy = ry - f.y;
        const normDist = Math.sqrt((dx * dx) / (padX * padX) + (dy * dy) / (padY * padY));

        if (normDist < 1.0) {
            if (normDist < 0.0001) {
                ry = f.y + padY;
            } else {
                rx = f.x + (dx / normDist);
                ry = f.y + (dy / normDist);
            }
        }

        const lamps = GameConfig.objects.lamps;
        for (let i = 0; i < lamps.length; i++) {
            const lamp = lamps[i];
            const ldx = rx - lamp.x;
            const ldy = ry - lamp.y;
            const ldist = Math.hypot(ldx, ldy);
            const minR = (lamp.collisionR || 11) + 12;
            if (ldist < minR) {
                if (ldist < 0.0001) {
                    ry = lamp.y + minR;
                } else {
                    rx = lamp.x + (ldx / ldist) * minR;
                    ry = lamp.y + (ldy / ldist) * minR;
                }
            }
        }

        return { x: rx, y: ry };
    },

    update(dt) {
        const stepDt = Math.max(0, Math.min(dt, 0.1));

        for (let i = 0; i < this.bots.length; i++) {
            const b = this.bots[i];
            b.isMoving = false;

            if (b.isEscorted && b.isCuffed) {
                const targetX = this.cursorPos.x;
                const targetY = this.cursorPos.y;
                const vx = targetX - b.x;
                const vy = targetY - b.y;
                const dist = Math.hypot(vx, vy);

                if (dist > 34) {
                    const speed = 135;
                    const dirX = vx / dist;
                    const dirY = vy / dist;
                    const moveStep = Math.min(dist - 30, speed * stepDt);

                    const rawNextX = b.x + dirX * moveStep;
                    const rawNextY = b.y + dirY * moveStep;
                    const resolved = this._resolveCollisions(rawNextX, rawNextY);

                    const movedDist = Math.hypot(resolved.x - b.x, resolved.y - b.y);
                    if (movedDist > 0.15) {
                        b.x = resolved.x;
                        b.y = resolved.y;
                        b.isMoving = true;
                    }

                    if (Math.abs(dirX) > 0.05) {
                        b.facing = dirX >= 0 ? 1 : -1;
                    }
                }
            } else {
                const safePos = this._resolveCollisions(b.x, b.y);
                b.x = safePos.x;
                b.y = safePos.y;
            }

            if (b.isMoving) {
                b.walkPhase += stepDt * 9.5;
            } else {
                b.walkPhase = 0;
            }
        }
    },

    renderSingleBot(ctx, bot) {
        const isSelected = bot.id === this.selectedBotId;
        const swing = bot.isMoving ? Math.sin(bot.walkPhase) * 5 : 0;

        ctx.save();
        ctx.translate(bot.x, bot.y);

        if (isSelected) {
            ctx.save();
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.92)';
            ctx.lineWidth = 2.2;
            ctx.shadowColor = 'rgba(250, 204, 21, 0.75)';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.ellipse(0, 0, 20, 7.5, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        ctx.fillStyle = 'rgba(8, 10, 14, 0.48)';
        ctx.beginPath();
        ctx.ellipse(0, 1, 15, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();

        const isGov = bot.factionId === 'government' || bot.skinType === 'gov_suit' || bot.skinType === 'gov_guard';
        const pantsColor = isGov ? '#1e293b' : '#334155';
        const jacketColor = bot.skinType === 'gov_guard'
            ? '#0f172a'
            : (isGov ? '#1d4ed8' : '#475569');

        ctx.strokeStyle = pantsColor;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-4, -24);
        ctx.lineTo(-5 + swing, -2);
        ctx.moveTo(4, -24);
        ctx.lineTo(5 - swing, -2);
        ctx.stroke();

        ctx.fillStyle = jacketColor;
        ctx.beginPath();
        ctx.roundRect(-10, -52, 20, 30, 5);
        ctx.fill();

        if (isGov) {
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.moveTo(-3, -51);
            ctx.lineTo(3, -51);
            ctx.lineTo(0, -38);
            ctx.closePath();
            ctx.fill();
        }

        if (bot.isCuffed) {
            ctx.strokeStyle = jacketColor;
            ctx.lineWidth = 4.2;
            ctx.beginPath();
            ctx.moveTo(-9, -48);
            ctx.lineTo(-5, -33);
            ctx.moveTo(9, -48);
            ctx.lineTo(5, -33);
            ctx.stroke();

            ctx.fillStyle = '#f1c29b';
            ctx.beginPath();
            ctx.arc(-3.5, -32, 2.6, 0, Math.PI * 2);
            ctx.arc(3.5, -32, 2.6, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(-3.2, -32, 3.2, 0, Math.PI * 2);
            ctx.arc(3.2, -32, 3.2, 0, Math.PI * 2);
            ctx.stroke();
        } else {
            ctx.strokeStyle = jacketColor;
            ctx.lineWidth = 4.2;
            ctx.beginPath();
            ctx.moveTo(-10, -48);
            ctx.lineTo(-12 - swing * 0.6, -29);
            ctx.moveTo(10, -48);
            ctx.lineTo(12 + swing * 0.6, -29);
            ctx.stroke();
        }

        ctx.fillStyle = '#f1c29b';
        ctx.beginPath();
        ctx.arc(0, -61, 8.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, -63.5, 8.0, Math.PI, 0);
        ctx.fill();

        const tagPrefix = bot.tag ? '[' + bot.tag + '] ' : '';
        const nameLabel = tagPrefix + bot.fullName + ' [' + bot.id + ']';
        ctx.font = '600 12px "Segoe UI", "Inter", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = 4;
        ctx.fillStyle = isSelected ? '#fde047' : '#f8fafc';
        ctx.fillText(nameLabel, 0, -75);

        if (bot.wantedLevel > 0) {
            ctx.font = '700 11px "Segoe UI", Arial, sans-serif';
            ctx.fillStyle = '#ff3b47';
            ctx.fillText('Розыск: ' + bot.wantedLevel + '/10', 0, -89);
        }

        ctx.restore();
    },

    _hookRenderer() {
        const tryAttach = () => {
            if (typeof Renderer === 'undefined' || !Renderer.render) {
                setTimeout(tryAttach, 25);
                return;
            }
            let lastTime = performance.now();

            Renderer.render = (deltaTime) => {
                const now = performance.now();
                const dt = Math.max(0, Math.min((deltaTime ? deltaTime / 1000 : (now - lastTime) / 1000), 0.1));
                lastTime = now;

                this.update(dt);
                if (typeof RadialMenu !== 'undefined' && RadialMenu._updateSystems) {
                    RadialMenu._updateSystems(dt);
                }

                const ctx = Renderer.ctx;
                if (!ctx) {
                    return;
                }

                const w = GameConfig.viewport.width;
                const h = GameConfig.viewport.height;

                Renderer.elapsedTime += dt;
                if (Renderer._updateParticles) {
                    Renderer._updateParticles(dt);
                }

                ctx.clearRect(0, 0, w, h);

                if (Renderer._renderSky) {
                    Renderer._renderSky(ctx);
                }

                if (Renderer._staticLayerCanvas) {
                    ctx.drawImage(Renderer._staticLayerCanvas, 0, 0);
                }

                if (Renderer._renderWetAsphaltReflections) {
                    Renderer._renderWetAsphaltReflections(ctx);
                }
                if (Renderer._drawLeftConesAndChains) {
                    Renderer._drawLeftConesAndChains(ctx);
                }

                const renderQueue = [];

                GameConfig.objects.lamps.forEach((lamp) => {
                    renderQueue.push({
                        y: lamp.y,
                        draw: () => Renderer._drawStreetLamp(ctx, lamp)
                    });
                });

                GameConfig.objects.leftCones.forEach((cone) => {
                    renderQueue.push({
                        y: cone.y,
                        draw: () => Renderer._drawSingleCone(ctx, cone)
                    });
                });

                GameConfig.objects.rightBarriers.forEach((bar) => {
                    renderQueue.push({
                        y: bar.y,
                        draw: () => Renderer._drawRightBarrier(ctx, bar)
                    });
                });

                renderQueue.push({
                    y: GameConfig.objects.fountain.y,
                    draw: () => Renderer._drawFountain(ctx)
                });

                this.bots.forEach((bot) => {
                    renderQueue.push({
                        y: bot.y,
                        draw: () => this.renderSingleBot(ctx, bot)
                    });
                });

                renderQueue.sort((a, b) => a.y - b.y);
                renderQueue.forEach((item) => item.draw());

                if (Renderer._renderWeatherOverlay) {
                    Renderer._renderWeatherOverlay(ctx);
                }

                if (typeof HudManager !== 'undefined' && HudManager.render) {
                    HudManager.render(ctx, deltaTime);
                }
                if (typeof RadialMenu !== 'undefined' && RadialMenu.render) {
                    RadialMenu.render(ctx);
                }
            };
        };
        tryAttach();
    }
};

window.addEventListener('DOMContentLoaded', () => {
    BotManager.init();
});
