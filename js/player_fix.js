(function () {
    const bootPlayerFix = () => {
        if (typeof PlayerManager === 'undefined' || typeof Renderer === 'undefined' || typeof HudManager === 'undefined') {
            setTimeout(bootPlayerFix, 20);
            return;
        }

        if (typeof HudManager.playerState.hunger !== 'number') HudManager.playerState.hunger = 100;
        if (typeof HudManager.playerState.stamina !== 'number') HudManager.playerState.stamina = 100;

        HudManager.setHunger = function (val) {
            this.playerState.hunger = Math.max(0, Math.min(100, val));
        };
        HudManager.setStamina = function (val) {
            this.playerState.stamina = Math.max(0, Math.min(100, val));
        };

        const hudMethodName = typeof HudManager.draw === 'function' ? 'draw' : 'render';
        const origHudDraw = HudManager[hudMethodName].bind(HudManager);

        HudManager[hudMethodName] = function (ctx) {
            origHudDraw(ctx);

            const radius = 21;
            const colX = 1236;
            const hungerY = 126;
            const staminaY = 182;

            const drawGaugeWithNum = (cx, cy, pct, colorHex, kind) => {
                ctx.save();

                ctx.font = '700 15px "Segoe UI", Arial, sans-serif';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
                ctx.fillText(String(pct), cx - radius - 8, cy + 1);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(String(pct), cx - radius - 9, cy);

                ctx.beginPath();
                ctx.arc(cx, cy, radius, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(10, 12, 16, 0.86)';
                ctx.fill();

                ctx.lineWidth = 3.2;
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
                ctx.stroke();

                if (pct > 0) {
                    const startA = -Math.PI / 2;
                    const endA = startA + (Math.PI * 2) * (pct / 100);
                    ctx.beginPath();
                    ctx.arc(cx, cy, radius, startA, endA);
                    ctx.strokeStyle = colorHex;
                    ctx.lineWidth = 3.4;
                    ctx.lineCap = 'round';
                    ctx.stroke();
                }

                ctx.fillStyle = '#ffffff';
                if (kind === 'hunger') {
                    ctx.beginPath();
                    ctx.arc(cx, cy - 1, 7, Math.PI, 0);
                    ctx.fill();
                    ctx.fillRect(cx - 7.5, cy + 0.5, 15, 2.2);
                    ctx.fillRect(cx - 6.5, cy + 4, 13, 2.5);
                } else {
                    ctx.beginPath();
                    ctx.moveTo(cx + 1.5, cy - 8);
                    ctx.lineTo(cx - 5, cy + 1);
                    ctx.lineTo(cx - 0.5, cy + 1);
                    ctx.lineTo(cx - 2, cy + 8.5);
                    ctx.lineTo(cx + 5.5, cy - 1);
                    ctx.lineTo(cx + 0.8, cy - 1);
                    ctx.closePath();
                    ctx.fill();
                }
                ctx.restore();
            };

            drawGaugeWithNum(colX, hungerY, Math.round(this.playerState.hunger), '#f59e0b', 'hunger');
            drawGaugeWithNum(colX, staminaY, Math.round(this.playerState.stamina), '#38bdf8', 'stamina');
        };

        PlayerManager._patchBotAndSceneRender();

        const canvas = document.getElementById('gameCanvas');
        if (canvas && !canvas._vlPunchBound) {
            canvas._vlPunchBound = true;
            canvas.addEventListener('mousedown', (e) => {
                if (e.button === 0 && !PlayerManager._isInputBlocked()) {
                    PlayerManager.triggerPunch();
                }
            });
        }

        const origDrawHumanoid = CharacterRenderer.drawHumanoid.bind(CharacterRenderer);
        CharacterRenderer.drawHumanoid = function (ctx, opts) {
            origDrawHumanoid(ctx, opts);

            if (opts.punchProgress && opts.punchProgress > 0) {
                const p = Math.sin(opts.punchProgress * Math.PI);
                const dir = opts.dir || 'down';
                const crouchDrop = opts.isCrouch ? 9 : 0;
                const baseY = opts.y - (opts.z || 0) - 48 + crouchDrop;
                const skinColor = opts.skinColor || '#eab896';
                const sleeveColor = (opts.equipment && opts.equipment.body_2) ? opts.equipment.body_2.color : '#181a20';

                let dx = 0;
                let dy = 0;
                if (dir === 'right' || dir === 'down_right' || dir === 'up_right') dx = 1;
                else if (dir === 'left' || dir === 'down_left' || dir === 'up_left') dx = -1;
                if (dir === 'down' || dir === 'down_left' || dir === 'down_right') dy = 0.7;
                else if (dir === 'up' || dir === 'up_left' || dir === 'up_right') dy = -0.7;

                const len = Math.hypot(dx, dy) || 1;
                dx /= len;
                dy /= len;

                const reach = 10 + p * 22;
                const shX = opts.x + (opts.punchSide || 1) * 7;
                const shY = baseY;
                const fistX = shX + dx * reach;
                const fistY = shY + dy * reach;

                ctx.save();
                ctx.lineCap = 'round';
                ctx.strokeStyle = sleeveColor;
                ctx.lineWidth = 5.8;
                ctx.beginPath();
                ctx.moveTo(shX, shY);
                ctx.lineTo(fistX, fistY);
                ctx.stroke();

                ctx.fillStyle = skinColor;
                ctx.beginPath();
                ctx.arc(fistX, fistY, 3.4, 0, Math.PI * 2);
                ctx.fill();

                if (p > 0.55) {
                    ctx.strokeStyle = 'rgba(255, 255, 255, ' + ((p - 0.55) * 0.85).toFixed(2) + ')';
                    ctx.lineWidth = 1.6;
                    ctx.beginPath();
                    ctx.arc(fistX, fistY, 6.5, 0, Math.PI * 2);
                    ctx.stroke();
                }
                ctx.restore();
            }
        };

        PlayerManager.drawPlayer = function (ctx) {
            const eq = this.getActiveRenderEquipment();
            const punchProgress = this.punchTimer > 0 ? (1 - this.punchTimer / 0.28) : 0;

            CharacterRenderer.drawHumanoid(ctx, {
                x: this.x,
                y: this.y,
                z: this.z,
                dir: this.dir,
                phase: this.phase,
                speedNorm: this.speedNorm,
                isCrouch: this.isCrouch,
                isRunning: this.isRunning,
                punchProgress: punchProgress,
                punchSide: this.punchArmSide,
                scale: 1.04,
                equipment: eq,
                skinColor: '#eab896',
                skinShadow: '#c68d68',
                hairColor: '#2c1e16',
                hairHighlight: '#543b2a'
            });

            if (this.showNick && typeof HudManager !== 'undefined') {
                const topY = this.y - this.z - (this.isCrouch ? 74 : 83);
                ctx.save();
                ctx.font = '700 12.5px "Segoe UI", Arial, sans-serif';
                ctx.textAlign = 'center';
                const nick = HudManager.playerState.name + ' [1]';
                ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
                ctx.fillText(nick, this.x + 1, topY + 1);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(nick, this.x, topY);
                ctx.restore();
            }
        };

        let lastStepTime = performance.now();
        const stepLoop = (now) => {
            const dt = Math.min(0.05, (now - lastStepTime) / 1000);
            lastStepTime = now;
            if (PlayerManager.punchTimer > 0) {
                PlayerManager.punchTimer = Math.max(0, PlayerManager.punchTimer - dt);
            }
            PlayerManager.update(dt);
            requestAnimationFrame(stepLoop);
        };
        requestAnimationFrame(stepLoop);

        const renderMethodName = typeof Renderer.draw === 'function' ? 'draw' : (typeof Renderer.render === 'function' ? 'render' : 'renderFrame');
        if (typeof Renderer[renderMethodName] === 'function') {
            if (typeof VehicleManager !== 'undefined' && VehicleManager.drawSingleVehicle) {
                VehicleManager.drawAll = function () {};
            }
            const origSceneDraw = Renderer[renderMethodName].bind(Renderer);
            Renderer[renderMethodName] = function () {
                origSceneDraw();
                const ctx = this.ctx;
                if (!ctx) return;

                const drawQueue = [];
                drawQueue.push({
                    y: PlayerManager.y,
                    render: () => PlayerManager.drawPlayer(ctx)
                });

                if (typeof BotManager !== 'undefined' && Array.isArray(BotManager.bots)) {
                    for (let i = 0; i < BotManager.bots.length; i++) {
                        const b = BotManager.bots[i];
                        drawQueue.push({
                            y: b.isDead ? (b.y - 10) : b.y,
                            render: () => BotManager.drawSingleBot(ctx, b)
                        });
                    }
                }

                if (typeof VehicleManager !== 'undefined' && Array.isArray(VehicleManager.vehicles) && VehicleManager.drawSingleVehicle) {
                    for (let i = 0; i < VehicleManager.vehicles.length; i++) {
                        const v = VehicleManager.vehicles[i];
                        drawQueue.push({
                            y: v.y,
                            render: () => VehicleManager.drawSingleVehicle(ctx, v)
                        });
                    }
                }

                drawQueue.sort((a, b) => a.y - b.y);
                for (let i = 0; i < drawQueue.length; i++) {
                    drawQueue[i].render();
                }

                if (typeof HudManager !== 'undefined' && typeof HudManager[hudMethodName] === 'function') {
                    HudManager[hudMethodName](ctx);
                }
            };
        }

        PlayerManager._hookCommands();
    };

    bootPlayerFix();
})();
