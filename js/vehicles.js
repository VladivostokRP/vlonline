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

    isVehicleSpawned(specId) {
        return this.spawnedVehicles.some((v) => v.specId === specId);
    },

    despawnVehicleBySpecId(specId) {
        const idx = this.spawnedVehicles.findIndex((v) => v.specId === specId);
        if (idx === -1) return null;
        const removed = this.spawnedVehicles[idx];
        this.spawnedVehicles.splice(idx, 1);
        return removed;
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
        if (x < bounds.minX + 74 || x > bounds.maxX - 74 || y < bounds.minY + 28 || y > bounds.maxY - 12) {
            return false;
        }

        const f = GameConfig.objects.fountain;
        const dx = (x - f.x) / (f.baseRx + 84);
        const dy = (y - f.y) / (f.baseRy + 40);
        if (dx * dx + dy * dy < 1.0) {
            return false;
        }

        for (let i = 0; i < this.spawnedVehicles.length; i++) {
            const v = this.spawnedVehicles[i];
            if (Math.abs(x - v.x) < 148 && Math.abs(y - v.y) < 56) {
                return false;
            }
        }

        if (typeof BotManager !== 'undefined' && BotManager.bots) {
            for (let i = 0; i < BotManager.bots.length; i++) {
                const b = BotManager.bots[i];
                if (Math.abs(x - b.x) < 82 && Math.abs(y - b.y) < 38) {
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
            paintColor: spec.paintColor || '#101318',
            isGov: spec.isGov !== false,
            x: x,
            y: y,
            sirenActive: spec.isGov !== false
        };
        this.spawnedVehicles.push(car);

        if (typeof HudManager !== 'undefined') {
            const nick = HudManager.playerState.name;
            if (car.isGov) {
                HudManager._addSystemMessage('[R] ' + nick + ' вызвал служебный транспорт «' + spec.model + '» [' + spec.plate + ']', '#f87171');
            } else {
                HudManager._addSystemMessage('* ' + nick + ' припарковал личный автомобиль «' + spec.model + '» [' + spec.plate + ']', '#f0abfc');
            }
        }
    },

    _shadeColor(hex, percent) {
        const clean = String(hex || '#141820').replace('#', '');
        const num = parseInt(clean, 16);
        const r = Math.min(255, Math.max(0, (num >> 16) + percent));
        const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + percent));
        const b = Math.min(255, Math.max(0, (num & 0x0000FF) + percent));
        return 'rgb(' + r + ',' + g + ',' + b + ')';
    },

    drawRealisticCar(ctx, car, ghostAlpha) {
        const isGhost = typeof ghostAlpha === 'number';
        const t = performance.now() * 0.008;
        const flashBlue = Math.sin(t * 2.5) > 0;
        const flashRed = Math.cos(t * 2.5) > 0;
        const daylight = typeof TimeManager !== 'undefined' ? TimeManager.getDaylightFactor() : 1;
        const baseColor = car.paintColor || '#11141a';

        ctx.save();
        ctx.translate(car.x, car.y);
        if (isGhost) {
            ctx.globalAlpha = ghostAlpha;
        }

        const bt = car.bodyType || 'sedan_lux';

        if (!isGhost) {
            const shadowW = bt === 'aurus' ? 104 : (bt === 'rolls' || bt === 'sedan_lux' ? 92 : 84);
            const shGrad = ctx.createRadialGradient(0, 2, 12, 0, 2, shadowW);
            shGrad.addColorStop(0, 'rgba(3, 5, 8, 0.88)');
            shGrad.addColorStop(0.76, 'rgba(3, 5, 8, 0.44)');
            shGrad.addColorStop(1, 'rgba(3, 5, 8, 0)');
            ctx.fillStyle = shGrad;
            ctx.beginPath();
            ctx.ellipse(2, 3, shadowW, 24, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        if (bt === 'suv_g') {
            this._drawGClassBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed);
        } else if (bt === 'suv_lc200') {
            this._drawLandCruiserBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed);
        } else if (bt === 'sedan_sport') {
            this._drawClsBananaBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed);
        } else if (bt === 'rolls') {
            this._drawRollsRoyceBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed);
        } else if (bt === 'aurus') {
            this._drawAurusLimousineBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed);
        } else if (bt === 'bmw_m5') {
            this._drawBmwM5Body(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed);
        } else if (bt === 'mark2') {
            this._drawMark2Body(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed);
        } else {
            this._drawMaybachBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed);
        }

        ctx.restore();
    },

    _drawWheel(ctx, wx, wy, radius, spokeStyle) {
        ctx.fillStyle = '#07080a';
        ctx.beginPath();
        ctx.arc(wx, wy, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#1e222b';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(wx, wy, radius - 1.5, 0, Math.PI * 2);
        ctx.stroke();

        const rimR = radius * 0.67;
        const rimGrad = ctx.createRadialGradient(wx - 2, wy - 2, 1, wx, wy, rimR);
        if (spokeStyle === 'monoblock') {
            rimGrad.addColorStop(0, '#ffffff');
            rimGrad.addColorStop(0.55, '#cbd5e1');
            rimGrad.addColorStop(1, '#475569');
        } else {
            rimGrad.addColorStop(0, '#f1f5f9');
            rimGrad.addColorStop(0.65, '#64748b');
            rimGrad.addColorStop(1, '#1e293b');
        }
        ctx.fillStyle = rimGrad;
        ctx.beginPath();
        ctx.arc(wx, wy, rimR, 0, Math.PI * 2);
        ctx.fill();

        if (spokeStyle !== 'monoblock') {
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.2;
            const spokes = spokeStyle === 'multi' ? 7 : 5;
            for (let s = 0; s < spokes; s++) {
                const ang = (s / spokes) * Math.PI * 2;
                ctx.beginPath();
                ctx.moveTo(wx, wy);
                ctx.lineTo(wx + Math.cos(ang) * (rimR - 1), wy + Math.sin(ang) * (rimR - 1));
                ctx.stroke();
            }
        }

        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(wx + rimR * 0.35, wy - rimR * 0.25, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(wx, wy, 2.3, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawSideMirror(ctx, mx, my, bodyColor) {
        ctx.fillStyle = this._shadeColor(bodyColor, 26);
        ctx.beginPath();
        ctx.roundRect(mx - 4, my - 3.5, 7, 5, 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(226,232,240,0.45)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
    },

    _drawPlateAndLights(ctx, frontX, plateY, headX, headY, daylight, isGhost) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(frontX, plateY, 21, 5);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 0.7;
        ctx.strokeRect(frontX, plateY, 21, 5);

        const headGrad = ctx.createRadialGradient(headX, headY, 1, headX, headY, 11);
        headGrad.addColorStop(0, '#ffffff');
        headGrad.addColorStop(0.5, '#dbeafe');
        headGrad.addColorStop(1, 'rgba(147,197,253,0)');
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.ellipse(headX, headY, 6.5, 3.8, -0.15, 0, Math.PI * 2);
        ctx.fill();

        if (!isGhost && daylight < 0.75) {
            const beamGrad = ctx.createLinearGradient(headX, headY, headX - 95, headY + 10);
            beamGrad.addColorStop(0, 'rgba(224,242,254,0.34)');
            beamGrad.addColorStop(1, 'rgba(224,242,254,0)');
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(headX, headY - 4);
            ctx.lineTo(headX - 95, headY - 8);
            ctx.lineTo(headX - 95, headY + 24);
            ctx.lineTo(headX, headY + 4);
            ctx.closePath();
            ctx.fill();
        }
    },

    _drawGovEmergencyLights(ctx, car, isGhost, blueX, redX, roofY, grilleX, grilleY, flashBlue, flashRed, labelY) {
        if (car.isGov) {
            ctx.fillStyle = flashBlue ? '#3b82f6' : '#1e3a8a';
            ctx.beginPath();
            ctx.roundRect(blueX - 3.5, roofY - 5.5, 7, 5.5, 2);
            ctx.fill();

            ctx.fillStyle = flashRed ? '#ef4444' : '#7f1d1d';
            ctx.beginPath();
            ctx.roundRect(redX - 3.5, roofY - 5.5, 7, 5.5, 2);
            ctx.fill();

            if (!isGhost && car.sirenActive) {
                if (flashBlue) {
                    const bGlow = ctx.createRadialGradient(blueX, roofY - 3, 1, blueX, roofY - 3, 28);
                    bGlow.addColorStop(0, 'rgba(59,130,246,0.88)');
                    bGlow.addColorStop(1, 'rgba(59,130,246,0)');
                    ctx.fillStyle = bGlow;
                    ctx.beginPath(); ctx.arc(blueX, roofY - 3, 28, 0, Math.PI * 2); ctx.fill();

                    const gB = ctx.createRadialGradient(grilleX, grilleY, 1, grilleX, grilleY, 14);
                    gB.addColorStop(0, 'rgba(96,165,250,0.95)');
                    gB.addColorStop(1, 'rgba(59,130,246,0)');
                    ctx.fillStyle = gB;
                    ctx.beginPath(); ctx.arc(grilleX, grilleY, 14, 0, Math.PI * 2); ctx.fill();
                }
                if (flashRed) {
                    const rGlow = ctx.createRadialGradient(redX, roofY - 3, 1, redX, roofY - 3, 28);
                    rGlow.addColorStop(0, 'rgba(239,68,68,0.88)');
                    rGlow.addColorStop(1, 'rgba(239,68,68,0)');
                    ctx.fillStyle = rGlow;
                    ctx.beginPath(); ctx.arc(redX, roofY - 3, 28, 0, Math.PI * 2); ctx.fill();

                    const gR = ctx.createRadialGradient(grilleX + 12, grilleY, 1, grilleX + 12, grilleY, 14);
                    gR.addColorStop(0, 'rgba(248,113,113,0.95)');
                    gR.addColorStop(1, 'rgba(239,68,68,0)');
                    ctx.fillStyle = gR;
                    ctx.beginPath(); ctx.arc(grilleX + 12, grilleY, 14, 0, Math.PI * 2); ctx.fill();
                }
            }
        }

        if (!isGhost) {
            ctx.font = '600 11px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0,0,0,0.92)';
            ctx.shadowBlur = 4;
            ctx.fillStyle = car.isGov ? '#e2e8f0' : '#bae6fd';
            ctx.fillText(car.model + ' [' + car.plate + ']', 0, labelY);
        }
    },
    _drawClsBananaBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed) {
        const bx = 78;
        const grad = ctx.createLinearGradient(-bx, -54, bx, 0);
        grad.addColorStop(0, this._shadeColor(baseColor, 12));
        grad.addColorStop(0.35, this._shadeColor(baseColor, 34));
        grad.addColorStop(0.65, baseColor);
        grad.addColorStop(1, this._shadeColor(baseColor, -14));

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-bx, -4);
        ctx.quadraticCurveTo(-bx - 2, -26, -bx + 26, -34);
        ctx.quadraticCurveTo(-4, -57, 36, -48);
        ctx.quadraticCurveTo(66, -40, bx, -18);
        ctx.lineTo(bx - 2, -4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(226,232,240,0.42)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.fillStyle = '#06080c';
        ctx.beginPath();
        ctx.moveTo(-bx + 30, -34);
        ctx.quadraticCurveTo(-6, -53, 28, -46);
        ctx.lineTo(48, -33);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(241,245,249,0.6)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-bx + 24, -22);
        ctx.quadraticCurveTo(10, -27, bx - 10, -18);
        ctx.stroke();

        ctx.fillStyle = '#090b0f';
        ctx.beginPath();
        ctx.roundRect(-bx + 2, -23, 25, 13, 3);
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-bx + 4, -16.5);
        ctx.lineTo(-bx + 25, -16.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-bx + 14.5, -16.5, 3.8, 0, Math.PI * 2);
        ctx.stroke();

        this._drawSideMirror(ctx, -bx + 32, -32, baseColor);
        this._drawPlateAndLights(ctx, -bx + 4, -8, -bx + 4, -21, daylight, isGhost);
        this._drawWheel(ctx, -bx + 32, -10, 11.5, 'multi');
        this._drawWheel(ctx, bx - 26, -10, 11.5, 'multi');
        this._drawGovEmergencyLights(ctx, car, isGhost, -12, 16, -51, -bx + 8, -16, flashBlue, flashRed, -64);
    },

    _drawGClassBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed) {
        const bx = 74;
        const grad = ctx.createLinearGradient(-bx, -68, bx, 0);
        grad.addColorStop(0, this._shadeColor(baseColor, 14));
        grad.addColorStop(0.4, this._shadeColor(baseColor, 32));
        grad.addColorStop(1, this._shadeColor(baseColor, -12));

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-bx + 4, -5);
        ctx.lineTo(-bx + 2, -42);
        ctx.lineTo(-bx + 34, -43);
        ctx.lineTo(-bx + 40, -68);
        ctx.lineTo(bx - 12, -68);
        ctx.lineTo(bx - 8, -42);
        ctx.lineTo(bx - 4, -42);
        ctx.lineTo(bx - 4, -5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(203,213,225,0.4)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#07090d';
        ctx.beginPath();
        ctx.ellipse(bx - 2, -32, 6, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.fillStyle = '#05070a';
        ctx.fillRect(-bx + 36, -64, 20, 19);
        ctx.fillRect(-bx + 60, -64, 24, 19);
        ctx.fillRect(-bx + 88, -64, 22, 19);
        ctx.strokeStyle = 'rgba(226,232,240,0.45)';
        ctx.lineWidth = 1;
        ctx.strokeRect(-bx + 36, -64, 74, 19);

        ctx.fillStyle = '#334155';
        ctx.fillRect(-bx + 24, -6, 96, 3.5);
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(8, -6, 2.3, 0, Math.PI * 2);
        ctx.arc(15, -6, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fb923c';
        ctx.fillRect(-bx + 12, -45, 6, 3);

        ctx.fillStyle = '#080a0e';
        ctx.fillRect(-bx + 2, -31, 27, 17);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-bx + 2, -31, 27, 17);
        ctx.beginPath();
        ctx.arc(-bx + 15.5, -22.5, 4.5, 0, Math.PI * 2);
        ctx.stroke();

        this._drawSideMirror(ctx, -bx + 35, -45, baseColor);
        this._drawPlateAndLights(ctx, -bx + 4, -10, -bx + 5, -23, daylight, isGhost);
        this._drawWheel(ctx, -bx + 26, -12, 14, 'five');
        this._drawWheel(ctx, bx - 24, -12, 14, 'five');
        this._drawGovEmergencyLights(ctx, car, isGhost, -22, 38, -68, -bx + 8, -22, flashBlue, flashRed, -82);
    },

    _drawMaybachBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed) {
        const bx = 86;
        const grad = ctx.createLinearGradient(-bx, -54, bx, 0);
        grad.addColorStop(0, this._shadeColor(baseColor, 14));
        grad.addColorStop(0.38, this._shadeColor(baseColor, 36));
        grad.addColorStop(0.7, baseColor);
        grad.addColorStop(1, this._shadeColor(baseColor, -12));

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-bx, -4);
        ctx.quadraticCurveTo(-bx - 2, -28, -bx + 32, -35);
        ctx.lineTo(-bx + 52, -52);
        ctx.lineTo(bx - 36, -52);
        ctx.lineTo(bx - 16, -34);
        ctx.quadraticCurveTo(bx + 2, -29, bx, -12);
        ctx.lineTo(bx - 3, -4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(241,245,249,0.55)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#06080c';
        ctx.beginPath();
        ctx.moveTo(-bx + 36, -35);
        ctx.lineTo(-bx + 54, -49);
        ctx.lineTo(-4, -49);
        ctx.lineTo(-4, -35);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(4, -35);
        ctx.lineTo(4, -49);
        ctx.lineTo(bx - 38, -49);
        ctx.lineTo(bx - 20, -35);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-4, -50, 8, 16);
        ctx.fillRect(-bx + 36, -12, bx * 1.42, 1.8);

        ctx.fillStyle = '#0a0c10';
        ctx.fillRect(-bx + 2, -25, 26, 15);
        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-bx + 2, -25, 26, 15);
        for (let gx = -bx + 5; gx <= -bx + 25; gx += 3) {
            ctx.beginPath(); ctx.moveTo(gx, -24); ctx.lineTo(gx, -11); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(-bx + 15, -25); ctx.lineTo(-bx + 15, -31); ctx.stroke();
        ctx.beginPath(); ctx.arc(-bx + 15, -33, 2.3, 0, Math.PI * 2); ctx.stroke();

        this._drawSideMirror(ctx, -bx + 38, -34, baseColor);
        this._drawPlateAndLights(ctx, -bx + 4, -8, -bx + 4, -22, daylight, isGhost);
        this._drawWheel(ctx, -bx + 34, -10, 12, 'monoblock');
        this._drawWheel(ctx, bx - 28, -10, 12, 'monoblock');
        this._drawGovEmergencyLights(ctx, car, isGhost, -24, 30, -52, -bx + 8, -18, flashBlue, flashRed, -66);
    },

    _drawRollsRoyceBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed) {
        const bx = 88;
        const grad = ctx.createLinearGradient(-bx, -58, bx, 0);
        grad.addColorStop(0, this._shadeColor(baseColor, 16));
        grad.addColorStop(0.4, this._shadeColor(baseColor, 34));
        grad.addColorStop(1, this._shadeColor(baseColor, -14));

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-bx, -4);
        ctx.lineTo(-bx, -34);
        ctx.lineTo(-bx + 38, -37);
        ctx.lineTo(-bx + 54, -56);
        ctx.lineTo(bx - 16, -56);
        ctx.lineTo(bx - 6, -34);
        ctx.lineTo(bx, -32);
        ctx.lineTo(bx, -4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(241,245,249,0.62)';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.fillStyle = '#05070a';
        ctx.beginPath();
        ctx.moveTo(-bx + 40, -37);
        ctx.lineTo(-bx + 56, -53);
        ctx.lineTo(bx - 36, -53);
        ctx.lineTo(bx - 28, -37);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-bx + 1, -33, 27, 23);
        ctx.fillStyle = '#0f172a';
        for (let gx = -bx + 4; gx <= -bx + 25; gx += 3.2) {
            ctx.fillRect(gx, -31, 1.3, 19);
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-bx + 14, -33);
        ctx.lineTo(-bx + 12, -39);
        ctx.lineTo(-bx + 17, -37);
        ctx.closePath();
        ctx.fill();

        this._drawSideMirror(ctx, -bx + 40, -36, baseColor);
        this._drawPlateAndLights(ctx, -bx + 4, -8, -bx + 4, -26, daylight, isGhost);
        this._drawWheel(ctx, -bx + 36, -11, 12.5, 'monoblock');
        this._drawWheel(ctx, bx - 28, -11, 12.5, 'monoblock');
        this._drawGovEmergencyLights(ctx, car, isGhost, -26, 36, -56, -bx + 8, -20, flashBlue, flashRed, -70);
    },

    _drawAurusLimousineBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed) {
        const bx = 98;
        const grad = ctx.createLinearGradient(-bx, -58, bx, 0);
        grad.addColorStop(0, this._shadeColor(baseColor, 15));
        grad.addColorStop(0.42, this._shadeColor(baseColor, 34));
        grad.addColorStop(1, this._shadeColor(baseColor, -14));

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-bx, -4);
        ctx.lineTo(-bx, -33);
        ctx.lineTo(-bx + 38, -36);
        ctx.lineTo(-bx + 54, -56);
        ctx.lineTo(bx - 24, -56);
        ctx.lineTo(bx - 10, -35);
        ctx.lineTo(bx, -32);
        ctx.lineTo(bx, -4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(241,245,249,0.58)';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.fillStyle = '#05070a';
        ctx.fillRect(-bx + 44, -53, 34, 16);
        ctx.fillRect(-14, -53, 28, 16);
        ctx.fillRect(22, -53, 46, 16);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.1;
        ctx.strokeRect(-bx + 44, -53, 112, 16);

        ctx.fillStyle = '#0a0c10';
        ctx.fillRect(-bx + 1, -31, 28, 21);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-bx + 1, -31, 28, 21);
        for (let gx = -bx + 5; gx <= -bx + 26; gx += 3.5) {
            ctx.beginPath(); ctx.moveTo(gx, -30); ctx.lineTo(gx, -11); ctx.stroke();
        }

        this._drawSideMirror(ctx, -bx + 40, -35, baseColor);
        this._drawPlateAndLights(ctx, -bx + 4, -8, -bx + 4, -25, daylight, isGhost);
        this._drawWheel(ctx, -bx + 36, -11, 12.5, 'multi');
        this._drawWheel(ctx, bx - 28, -11, 12.5, 'multi');
        this._drawGovEmergencyLights(ctx, car, isGhost, -36, 44, -56, -bx + 8, -20, flashBlue, flashRed, -70);
    },

    _drawBmwM5Body(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed) {
        const bx = 76;
        const grad = ctx.createLinearGradient(-bx, -52, bx, 0);
        grad.addColorStop(0, this._shadeColor(baseColor, 18));
        grad.addColorStop(0.4, this._shadeColor(baseColor, 42));
        grad.addColorStop(1, this._shadeColor(baseColor, -15));

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-bx, -4);
        ctx.lineTo(-bx + 2, -28);
        ctx.lineTo(-bx + 30, -34);
        ctx.lineTo(-bx + 48, -51);
        ctx.lineTo(bx - 34, -51);
        ctx.lineTo(bx - 16, -33);
        ctx.lineTo(bx, -29);
        ctx.lineTo(bx - 2, -4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(226,232,240,0.45)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.fillStyle = '#06080c';
        ctx.beginPath();
        ctx.moveTo(-bx + 33, -34);
        ctx.lineTo(-bx + 50, -48);
        ctx.lineTo(bx - 36, -48);
        ctx.lineTo(bx - 20, -34);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#090b0f';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(-bx + 3, -24, 10, 11, 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-bx + 15, -24, 10, 11, 2); ctx.fill(); ctx.stroke();

        this._drawSideMirror(ctx, -bx + 34, -33, baseColor);
        this._drawPlateAndLights(ctx, -bx + 4, -8, -bx + 4, -21, daylight, isGhost);
        this._drawWheel(ctx, -bx + 30, -10, 11.5, 'multi');
        this._drawWheel(ctx, bx - 25, -10, 11.5, 'multi');
        this._drawGovEmergencyLights(ctx, car, isGhost, -15, 18, -51, -bx + 8, -18, flashBlue, flashRed, -64);
    },

    _drawMark2Body(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed) {
        const bx = 76;
        const grad = ctx.createLinearGradient(-bx, -48, bx, 0);
        grad.addColorStop(0, this._shadeColor(baseColor, 18));
        grad.addColorStop(0.4, this._shadeColor(baseColor, 44));
        grad.addColorStop(1, this._shadeColor(baseColor, -14));

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-bx, -4);
        ctx.lineTo(-bx + 1, -25);
        ctx.lineTo(-bx + 32, -31);
        ctx.lineTo(-bx + 48, -47);
        ctx.lineTo(bx - 34, -47);
        ctx.lineTo(bx - 16, -31);
        ctx.lineTo(bx, -28);
        ctx.lineTo(bx - 2, -4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(226,232,240,0.42)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#07090d';
        ctx.beginPath();
        ctx.moveTo(-bx + 35, -31);
        ctx.lineTo(-bx + 50, -44);
        ctx.lineTo(bx - 36, -44);
        ctx.lineTo(bx - 20, -31);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-bx + 3, -22, 23, 9);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.strokeRect(-bx + 3, -22, 23, 9);

        this._drawSideMirror(ctx, -bx + 35, -30, baseColor);
        this._drawPlateAndLights(ctx, -bx + 4, -8, -bx + 4, -19, daylight, isGhost);
        this._drawWheel(ctx, -bx + 29, -10, 11, 'five');
        this._drawWheel(ctx, bx - 24, -10, 11, 'five');
        this._drawGovEmergencyLights(ctx, car, isGhost, -15, 18, -47, -bx + 8, -17, flashBlue, flashRed, -60);
    },

    _drawLandCruiserBody(ctx, baseColor, car, isGhost, daylight, flashBlue, flashRed) {
        const bx = 78;
        const grad = ctx.createLinearGradient(-bx, -64, bx, 0);
        grad.addColorStop(0, this._shadeColor(baseColor, 16));
        grad.addColorStop(0.4, this._shadeColor(baseColor, 36));
        grad.addColorStop(1, this._shadeColor(baseColor, -14));

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-bx + 2, -5);
        ctx.lineTo(-bx + 2, -38);
        ctx.lineTo(-bx + 32, -41);
        ctx.lineTo(-bx + 46, -63);
        ctx.lineTo(bx - 16, -63);
        ctx.lineTo(bx - 6, -40);
        ctx.lineTo(bx, -38);
        ctx.lineTo(bx - 2, -5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(226,232,240,0.42)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.fillStyle = '#06080c';
        ctx.fillRect(-bx + 42, -59, 68, 17);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.strokeRect(-bx + 42, -59, 68, 17);

        ctx.fillStyle = '#0a0c10';
        ctx.fillRect(-bx + 3, -30, 26, 15);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-bx + 3, -30, 26, 15);

        this._drawSideMirror(ctx, -bx + 36, -40, baseColor);
        this._drawPlateAndLights(ctx, -bx + 4, -9, -bx + 4, -23, daylight, isGhost);
        this._drawWheel(ctx, -bx + 28, -12, 13.5, 'five');
        this._drawWheel(ctx, bx - 25, -12, 13.5, 'five');
        this._drawGovEmergencyLights(ctx, car, isGhost, -20, 34, -63, -bx + 8, -22, flashBlue, flashRed, -77);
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
        ctx.roundRect(mx - 86, my - 26, 172, 46, 8);
        ctx.fill();
        ctx.stroke();

        this.drawRealisticCar(ctx, {
            model: this.pendingSpawnSpec.model,
            bodyType: this.pendingSpawnSpec.bodyType,
            plate: this.pendingSpawnSpec.plate,
            paintColor: this.pendingSpawnSpec.paintColor || '#101318',
            isGov: this.pendingSpawnSpec.isGov !== false,
            x: mx,
            y: my,
            sirenActive: false
        }, 0.62);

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
        ctx.fillText('ДЛЯ СПАВНА АВТОМОБИЛЯ (ЛКМ по асфальту | ПКМ или Й — Отмена)', w * 0.5, h - 28);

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
