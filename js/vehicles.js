const VehicleManager = {
    spawnedVehicles: [],
    pendingSpawnSpec: null,
    cursorPos: { x: 683, y: 580 },
    _initialized: false,

    init() {
        if (this._initialized) return;
        this._initialized = true;
        this._bindInputs();
        this._hookRenderer();
    },

    startSpawnPlacement(vehicleSpec) {
        this.pendingSpawnSpec = vehicleSpec;
    },

    cancelSpawnPlacement() {
        this.pendingSpawnSpec = null;
    },

    isPlacing() {
        return Boolean(this.pendingSpawnSpec);
    },

    _bindInputs() {
        window.addEventListener('keydown', (e) => {
            if (this.pendingSpawnSpec && (e.key === 'Escape' || e.code === 'KeyQ' || e.key.toLowerCase() === 'й')) {
                e.preventDefault();
                this.cancelSpawnPlacement();
            }
        });

        const attach = () => {
            if (typeof Renderer === 'undefined' || !Renderer.canvas) {
                setTimeout(attach, 30);
                return;
            }

            Renderer.canvas.addEventListener('mousemove', (e) => {
                const rect = Renderer.canvas.getBoundingClientRect();
                this.cursorPos.x = (e.clientX - rect.left) * (GameConfig.viewport.width / rect.width);
                this.cursorPos.y = (e.clientY - rect.top) * (GameConfig.viewport.height / rect.height);
            });

            Renderer.canvas.addEventListener('mousedown', (e) => {
                if (!this.pendingSpawnSpec) return;

                if (e.button === 2) {
                    e.preventDefault();
                    this.cancelSpawnPlacement();
                    return;
                }

                if (e.button !== 0) return;

                const rect = Renderer.canvas.getBoundingClientRect();
                const mx = (e.clientX - rect.left) * (GameConfig.viewport.width / rect.width);
                const my = (e.clientY - rect.top) * (GameConfig.viewport.height / rect.height);

                if (!this.canPlaceAt(mx, my)) {
                    if (typeof HudManager !== 'undefined') {
                        HudManager._addSystemMessage('[Транспорт] Здесь нельзя припарковать автомобиль — место занято или за пределами площадки.', '#f87171');
                    }
                    return;
                }

                this._confirmSpawnAt(mx, my);
            });
        };
        attach();
    },

    canPlaceAt(x, y) {
        const bounds = GameConfig.world.playableBounds;
        if (x < bounds.minX + 68 || x > bounds.maxX - 68 || y < bounds.minY + 26 || y > bounds.maxY - 12) {
            return false;
        }

        const f = GameConfig.objects.fountain;
        const dx = (x - f.x) / (f.baseRx + 78);
        const dy = (y - f.y) / (f.baseRy + 38);
        if (dx * dx + dy * dy < 1.0) {
            return false;
        }

        for (let i = 0; i < this.spawnedVehicles.length; i++) {
            const v = this.spawnedVehicles[i];
            if (Math.abs(x - v.x) < 138 && Math.abs(y - v.y) < 54) {
                return false;
            }
        }

        if (typeof BotManager !== 'undefined' && BotManager.bots) {
            for (let i = 0; i < BotManager.bots.length; i++) {
                const b = BotManager.bots[i];
                if (Math.abs(x - b.x) < 78 && Math.abs(y - b.y) < 38) {
                    return false;
                }
            }
        }

        return true;
    },

    _confirmSpawnAt(x, y) {
        const spec = this.pendingSpawnSpec;
        this.pendingSpawnSpec = null;

        this.spawnedVehicles = this.spawnedVehicles.filter((v) => v.specId !== spec.id);

        const car = {
            specId: spec.id,
            model: spec.model,
            bodyType: spec.bodyType,
            plate: spec.plate,
            x: x,
            y: y,
            sirenActive: true
        };
        this.spawnedVehicles.push(car);

        if (typeof HudManager !== 'undefined') {
            const nick = HudManager.playerState.name;
            HudManager._addSystemMessage('* ' + nick + ' вызвал служебный транспорт «' + spec.model + '» [' + spec.plate + '] на парковку', '#f0abfc');
        }
    },

    clearAllVehicles() {
        this.spawnedVehicles = [];
    },

    drawRealisticCar(ctx, car, ghostAlpha) {
        const isGhost = typeof ghostAlpha === 'number';
        const t = performance.now() * 0.008;
        const flashBlue = Math.sin(t * 2.4) > 0;
        const flashRed = Math.cos(t * 2.4) > 0;
        const daylight = typeof TimeManager !== 'undefined' ? TimeManager.getDaylightFactor() : 1;

        ctx.save();
        ctx.translate(car.x, car.y);
        if (isGhost) {
            ctx.globalAlpha = ghostAlpha;
        }

        const isSuv = car.bodyType === 'suv_g';
        const isLimousine = car.bodyType === 'aurus' || car.bodyType === 'sedan_lux' || car.bodyType === 'rolls';
        const lenScale = isLimousine ? 1.12 : (isSuv ? 0.96 : 1.02);
        const hScale = isSuv ? 1.24 : 1.0;

        if (!isGhost) {
            const shGrad = ctx.createRadialGradient(0, 2, 12, 0, 2, 86 * lenScale);
            shGrad.addColorStop(0, 'rgba(3, 5, 8, 0.85)');
            shGrad.addColorStop(0.75, 'rgba(3, 5, 8, 0.45)');
            shGrad.addColorStop(1, 'rgba(3, 5, 8, 0)');
            ctx.fillStyle = shGrad;
            ctx.beginPath();
            ctx.ellipse(2, 3, 84 * lenScale, 24, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        const bx = 74 * lenScale;
        const bh = 38 * hScale;

        const bodyGrad = ctx.createLinearGradient(-bx, -bh - 16, bx, 0);
        bodyGrad.addColorStop(0.0, '#14171d');
        bodyGrad.addColorStop(0.32, '#272c36');
        bodyGrad.addColorStop(0.55, '#0c0e12');
        bodyGrad.addColorStop(0.85, '#1d222b');
        bodyGrad.addColorStop(1.0, '#090b0e');

        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        if (isSuv) {
            ctx.moveTo(-bx + 6, -4);
            ctx.lineTo(-bx + 4, -bh + 4);
            ctx.lineTo(-bx * 0.46, -bh + 4);
            ctx.lineTo(-bx * 0.40, -bh - 20);
            ctx.lineTo(bx * 0.72, -bh - 20);
            ctx.lineTo(bx * 0.88, -bh + 2);
            ctx.lineTo(bx, -bh + 4);
            ctx.lineTo(bx, -4);
        } else {
            ctx.moveTo(-bx, -4);
            ctx.quadraticCurveTo(-bx - 3, -bh * 0.72, -bx * 0.56, -bh + 2);
            ctx.lineTo(-bx * 0.30, -bh - 15);
            ctx.quadraticCurveTo(bx * 0.16, -bh - 17, bx * 0.58, -bh + 1);
            ctx.quadraticCurveTo(bx * 0.94, -bh * 0.78, bx, -14);
            ctx.lineTo(bx - 3, -4);
        }
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(203, 213, 225, 0.38)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        const glassGrad = ctx.createLinearGradient(0, -bh - 15, 0, -bh + 3);
        glassGrad.addColorStop(0, '#06080c');
        glassGrad.addColorStop(0.5, '#131923');
        glassGrad.addColorStop(1, '#040508');
        ctx.fillStyle = glassGrad;

        ctx.beginPath();
        if (isSuv) {
            ctx.moveTo(-bx * 0.43, -bh + 2);
            ctx.lineTo(-bx * 0.38, -bh - 17);
            ctx.lineTo(-bx * 0.12, -bh - 17);
            ctx.lineTo(-bx * 0.14, -bh + 2);
        } else {
            ctx.moveTo(-bx * 0.52, -bh + 1);
            ctx.lineTo(-bx * 0.28, -bh - 13);
            ctx.lineTo(-bx * 0.04, -bh - 13);
            ctx.lineTo(-bx * 0.12, -bh + 1);
        }
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        if (isSuv) {
            ctx.moveTo(-bx * 0.10, -bh + 2);
            ctx.lineTo(-bx * 0.08, -bh - 17);
            ctx.lineTo(bx * 0.68, -bh - 17);
            ctx.lineTo(bx * 0.80, -bh + 2);
        } else {
            ctx.moveTo(-bx * 0.08, -bh + 1);
            ctx.lineTo(0, -bh - 13);
            ctx.lineTo(bx * 0.52, -bh - 13);
            ctx.lineTo(bx * 0.66, -bh + 1);
        }
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.fillStyle = '#0b0d11';
        ctx.fillRect(-bx + 2, -24 * hScale, 26, 15 * hScale);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-bx + 2, -24 * hScale, 26, 15 * hScale);

        ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)';
        ctx.lineWidth = 0.9;
        if (car.bodyType === 'rolls' || car.bodyType === 'aurus') {
            for (let gx = -bx + 5; gx <= -bx + 25; gx += 3.2) {
                ctx.beginPath();
                ctx.moveTo(gx, -23 * hScale);
                ctx.lineTo(gx, -10 * hScale);
                ctx.stroke();
            }
        } else {
            for (let gy = -21 * hScale; gy <= -11 * hScale; gy += 3.3) {
                ctx.beginPath();
                ctx.moveTo(-bx + 4, gy);
                ctx.lineTo(-bx + 26, gy);
                ctx.stroke();
            }
        }

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(-bx + 15, -16.5 * hScale, 3.6, 0, Math.PI * 2);
        ctx.stroke();

        const headGrad = ctx.createRadialGradient(-bx + 4, -22 * hScale, 1, -bx + 4, -22 * hScale, 12);
        headGrad.addColorStop(0, '#ffffff');
        headGrad.addColorStop(0.5, '#dbeafe');
        headGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.ellipse(-bx + 4, -22 * hScale, 7, 4.2, -0.15, 0, Math.PI * 2);
        ctx.fill();

        if (!isGhost && daylight < 0.75) {
            const beamGrad = ctx.createLinearGradient(-bx, -20, -bx - 95, -8);
            beamGrad.addColorStop(0, 'rgba(224, 242, 254, 0.34)');
            beamGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(-bx + 2, -24);
            ctx.lineTo(-bx - 95, -26);
            ctx.lineTo(-bx - 95, 8);
            ctx.lineTo(-bx + 2, -16);
            ctx.closePath();
            ctx.fill();
        }

        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-bx + 4, -8, 22, 5.2);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 0.7;
        ctx.strokeRect(-bx + 4, -8, 22, 5.2);

        const wheels = [-bx * 0.42, bx * 0.56];
        const wheelR = isSuv ? 13.5 : 11.5;
        wheels.forEach((wx) => {
            ctx.fillStyle = '#090a0d';
            ctx.beginPath();
            ctx.arc(wx, -wheelR + 2, wheelR, 0, Math.PI * 2);
            ctx.fill();

            const rimGrad = ctx.createRadialGradient(wx - 2, -wheelR, 1, wx, -wheelR + 2, wheelR * 0.68);
            rimGrad.addColorStop(0, '#f1f5f9');
            rimGrad.addColorStop(0.6, '#94a3b8');
            rimGrad.addColorStop(1, '#334155');
            ctx.fillStyle = rimGrad;
            ctx.beginPath();
            ctx.arc(wx, -wheelR + 2, wheelR * 0.65, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(wx, -wheelR + 2, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        const roofY = isSuv ? -bh - 20 : -bh - 15;
        const blueBeaconX = isSuv ? -bx * 0.28 : -bx * 0.20;
        const redBeaconX = isSuv ? bx * 0.55 : bx * 0.35;

        ctx.fillStyle = flashBlue ? '#3b82f6' : '#1e3a8a';
        ctx.beginPath();
        ctx.roundRect(blueBeaconX - 3.5, roofY - 5, 7, 5.5, 2);
        ctx.fill();

        ctx.fillStyle = flashRed ? '#ef4444' : '#7f1d1d';
        ctx.beginPath();
        ctx.roundRect(redBeaconX - 3.5, roofY - 5, 7, 5.5, 2);
        ctx.fill();

        if (!isGhost && car.sirenActive) {
            if (flashBlue) {
                const bGlow = ctx.createRadialGradient(blueBeaconX, roofY - 3, 1, blueBeaconX, roofY - 3, 28);
                bGlow.addColorStop(0, 'rgba(59, 130, 246, 0.85)');
                bGlow.addColorStop(1, 'rgba(59, 130, 246, 0)');
                ctx.fillStyle = bGlow;
                ctx.beginPath();
                ctx.arc(blueBeaconX, roofY - 3, 28, 0, Math.PI * 2);
                ctx.fill();

                const grilleB = ctx.createRadialGradient(-bx + 8, -16 * hScale, 1, -bx + 8, -16 * hScale, 14);
                grilleB.addColorStop(0, 'rgba(96, 165, 250, 0.95)');
                grilleB.addColorStop(1, 'rgba(59, 130, 246, 0)');
                ctx.fillStyle = grilleB;
                ctx.beginPath();
                ctx.arc(-bx + 8, -16 * hScale, 14, 0, Math.PI * 2);
                ctx.fill();
            }
            if (flashRed) {
                const rGlow = ctx.createRadialGradient(redBeaconX, roofY - 3, 1, redBeaconX, roofY - 3, 28);
                rGlow.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
                rGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
                ctx.fillStyle = rGlow;
                ctx.beginPath();
                ctx.arc(redBeaconX, roofY - 3, 28, 0, Math.PI * 2);
                ctx.fill();

                const grilleR = ctx.createRadialGradient(-bx + 21, -16 * hScale, 1, -bx + 21, -16 * hScale, 14);
                grilleR.addColorStop(0, 'rgba(248, 113, 113, 0.95)');
                grilleR.addColorStop(1, 'rgba(239, 68, 68, 0)');
                ctx.fillStyle = grilleR;
                ctx.beginPath();
                ctx.arc(-bx + 21, -16 * hScale, 14, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        if (!isGhost) {
            ctx.font = '600 11px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
            ctx.shadowBlur = 4;
            ctx.fillStyle = '#e2e8f0';
            ctx.fillText(car.model + ' [' + car.plate + ']', 0, roofY - 12);
        }

        ctx.restore();
    },

    renderPlacementOverlay(ctx) {
        if (!this.pendingSpawnSpec) return;

        const mx = this.cursorPos.x;
        const my = this.cursorPos.y;
        const valid = this.canPlaceAt(mx, my);

        ctx.save();
        ctx.strokeStyle = valid ? 'rgba(74, 222, 128, 0.9)' : 'rgba(248, 113, 113, 0.9)';
        ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.16)' : 'rgba(239, 68, 68, 0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(mx - 76, my - 24, 152, 42, 8);
        ctx.fill();
        ctx.stroke();

        this.drawRealisticCar(ctx, {
            model: this.pendingSpawnSpec.model,
            bodyType: this.pendingSpawnSpec.bodyType,
            plate: this.pendingSpawnSpec.plate,
            x: mx,
            y: my,
            sirenActive: false
        }, 0.58);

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
        ctx.fillText('ВЫБЕРИТЕ МЕСТО', w * 0.5, h - 54);

        ctx.font = '600 14px "Segoe UI", "Inter", Arial, sans-serif';
        ctx.fillStyle = 'rgba(224, 242, 254, 0.92)';
        ctx.fillText('ДЛЯ СПАВНА СЛУЖЕБНОГО АВТО (ЛКМ по асфальту | ПКМ или Й — Отмена)', w * 0.5, h - 28);

        ctx.restore();
    },

    _hookRenderer() {
        const tryAttach = () => {
            if (typeof Renderer === 'undefined' || !Renderer.render) {
                setTimeout(tryAttach, 25);
                return;
            }
            const prevRender = Renderer.render.bind(Renderer);
            Renderer.render = (deltaTime) => {
                prevRender(deltaTime);
                const ctx = Renderer.ctx;
                if (!ctx) return;

                const sortedCars = [...this.spawnedVehicles].sort((a, b) => a.y - b.y);
                for (let i = 0; i < sortedCars.length; i++) {
                    this.drawRealisticCar(ctx, sortedCars[i], null);
                }

                this.renderPlacementOverlay(ctx);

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
    VehicleManager.init();
});
