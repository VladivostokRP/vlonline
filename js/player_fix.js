(function () {
    const keys = {
        up: false,
        down: false,
        left: false,
        right: false,
        crouch: false,
        sprint: false
    };

    const isInputFocused = () => {
        const el = document.activeElement;
        if (!el) return false;
        const tag = el.tagName.toLowerCase();
        return (tag === 'input' || tag === 'textarea');
    };

    const isModalBlocking = () => {
        if (isInputFocused()) return true;
        if (typeof RadialMenu !== 'undefined' && (RadialMenu.isOpen || RadialMenu.activeModal)) return true;
        if (typeof GarageManager !== 'undefined' && GarageManager.isOpen) return true;
        if (typeof DocumentsUI !== 'undefined' && DocumentsUI.isOpen) return true;
        if (typeof InventoryManager !== 'undefined' && InventoryManager.isOpen) return true;
        if (typeof ClothingMenu !== 'undefined' && ClothingMenu.isOpen) return true;
        return false;
    };

    const checkCollision = (nx, ny, z) => {
        if (nx < 45 || nx > 1320 || ny < 295 || ny > 745) return true;

        const fdx = nx - 683;
        const fdy = (ny - 488) * 1.55;
        if (Math.hypot(fdx, fdy) < 92 && z < 24) return true;

        if (typeof VehicleManager !== 'undefined' && Array.isArray(VehicleManager.vehicles)) {
            for (let i = 0; i < VehicleManager.vehicles.length; i++) {
                const v = VehicleManager.vehicles[i];
                const halfW = (v.width || 135) * 0.42;
                const halfH = (v.height || 54) * 0.34;
                if (Math.abs(nx - v.x) < halfW && Math.abs(ny - v.y) < halfH && z < 28) {
                    return true;
                }
            }
        }
        return false;
    };

    window.addEventListener('keydown', (e) => {
        if (isModalBlocking()) return;

        const code = e.code;
        const k = (e.key || '').toLowerCase();
        let handled = false;

        if (code === 'KeyW' || k === 'w' || k === 'ц' || e.key === 'ArrowUp') { keys.up = true; handled = true; }
        if (code === 'KeyS' || k === 's' || k === 'ы' || e.key === 'ArrowDown') { keys.down = true; handled = true; }
        if (code === 'KeyA' || k === 'a' || k === 'ф' || e.key === 'ArrowLeft') { keys.left = true; handled = true; }
        if (code === 'KeyD' || k === 'd' || k === 'в' || e.key === 'ArrowRight') { keys.right = true; handled = true; }
        if (e.key === 'Shift') { keys.crouch = true; handled = true; }
        if (e.key === 'Control') { keys.sprint = true; handled = true; }

        if (code === 'Space' && typeof PlayerManager !== 'undefined') {
            handled = true;
            const st = (typeof HudManager !== 'undefined' && typeof HudManager.playerState.stamina === 'number')
                ? HudManager.playerState.stamina
                : 100;
            if (PlayerManager.z <= 0.5 && st >= 8) {
                PlayerManager.vz = 7.6;
                if (typeof HudManager !== 'undefined' && HudManager.setStamina) {
                    HudManager.setStamina(st - 8);
                }
            }
        }

        if (handled) {
            e.preventDefault();
            e.stopImmediatePropagation();
        }
    }, true);

    window.addEventListener('keyup', (e) => {
        const code = e.code;
        const k = (e.key || '').toLowerCase();

        if (code === 'KeyW' || k === 'w' || k === 'ц' || e.key === 'ArrowUp') keys.up = false;
        if (code === 'KeyS' || k === 's' || k === 'ы' || e.key === 'ArrowDown') keys.down = false;
        if (code === 'KeyA' || k === 'a' || k === 'ф' || e.key === 'ArrowLeft') keys.left = false;
        if (code === 'KeyD' || k === 'd' || k === 'в' || e.key === 'ArrowRight') keys.right = false;
        if (e.key === 'Shift') keys.crouch = false;
        if (e.key === 'Control') keys.sprint = false;
    }, true);

    window.addEventListener('blur', () => {
        keys.up = false;
        keys.down = false;
        keys.left = false;
        keys.right = false;
        keys.crouch = false;
        keys.sprint = false;
    });

    window.addEventListener('mousedown', (e) => {
        if (e.button === 0 && e.target && e.target.id === 'gameCanvas' && !isModalBlocking()) {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (typeof PlayerManager !== 'undefined' && PlayerManager.triggerPunch) {
                PlayerManager.triggerPunch();
            }
        }
    }, true);

    const hookGameDirectly = () => {
        if (typeof Game === 'undefined' || typeof PlayerManager === 'undefined' || typeof HudManager === 'undefined') {
            setTimeout(hookGameDirectly, 20);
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

        PlayerManager.x = 683;
        PlayerManager.y = 635;
        PlayerManager.z = 0;
        PlayerManager.vz = 0;

        if (typeof BotManager !== 'undefined') {
            BotManager.render = function () {};
            BotManager.drawAll = function () {};
            BotManager.drawSingleBot = function (ctx, bot) {
                if (typeof bot.hp !== 'number') bot.hp = 100;
                if (bot.hitFlash > 0) bot.hitFlash = Math.max(0, bot.hitFlash - 0.02);

                const isSelected = (bot.id === this.selectedBotId);
                let eq = null;
                if (bot.factionId) {
                    eq = PlayerManager.buildFactionUniformEquipment(bot.factionId, bot.uniformId || 'default');
                } else {
                    const vs = bot.visualStyle || {
                        hair: { main: '#292524', hi: '#57534e' },
                        top: { color: '#1e293b', shade: '#0f172a', style: 'hoodie', hood: true },
                        legs: { color: '#111827', shade: '#030712', style: 'jeans' }
                    };
                    eq = {
                        head_1: vs.hasCap ? { color: '#18181b', style: 'cap' } : null,
                        head_2: vs.hasGlasses ? { style: 'glasses' } : null,
                        body_1: { color: '#f1f5f9', style: 'tshirt' },
                        body_2: vs.top,
                        body_3: null,
                        legs: vs.legs,
                        shoes: { color: '#1f2937', sole: '#e2e8f0', style: 'sneakers' }
                    };
                }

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
                    CharacterRenderer.drawHumanoid(ctx, {
                        x: 0,
                        y: 0,
                        z: 0,
                        dir: 'right',
                        phase: 0,
                        speedNorm: 0,
                        scale: 1.44,
                        equipment: eq
                    });
                    ctx.restore();
                } else {
                    const hair = (bot.visualStyle && bot.visualStyle.hair) ? bot.visualStyle.hair : { main: '#292524', hi: '#57534e' };
                    CharacterRenderer.drawHumanoid(ctx, {
                        x: bot.x,
                        y: bot.y,
                        z: 0,
                        dir: bot.dir || 'down',
                        phase: bot.animPhase || 0,
                        speedNorm: bot.state === 'walk' ? 0.85 : 0,
                        scale: 1.44,
                        equipment: eq,
                        hairColor: hair.main,
                        hairHighlight: hair.hi
                    });
                }

                const topY = bot.isDead ? (bot.y - 30) : (bot.y - 114);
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
            };
        }

        const origDrawHumanoid = CharacterRenderer.drawHumanoid.bind(CharacterRenderer);
        CharacterRenderer.drawHumanoid = function (ctx, opts) {
            origDrawHumanoid(ctx, opts);

            if (opts.punchProgress && opts.punchProgress > 0) {
                const p = Math.sin(opts.punchProgress * Math.PI);
                const dir = opts.dir || 'down';
                const sc = opts.scale || 1.48;
                const crouchDrop = (opts.isCrouch ? 9 : 0) * sc;
                const baseY = opts.y - (opts.z || 0) - 48 * sc + crouchDrop;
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

                const reach = (12 + p * 28) * sc;
                const shX = opts.x + (opts.punchSide || 1) * 8 * sc;
                const shY = baseY;
                const fistX = shX + dx * reach;
                const fistY = shY + dy * reach;

                ctx.save();
                ctx.lineCap = 'round';
                ctx.strokeStyle = sleeveColor;
                ctx.lineWidth = 6.2 * sc;
                ctx.beginPath();
                ctx.moveTo(shX, shY);
                ctx.lineTo(fistX, fistY);
                ctx.stroke();

                ctx.fillStyle = skinColor;
                ctx.beginPath();
                ctx.arc(fistX, fistY, 3.8 * sc, 0, Math.PI * 2);
                ctx.fill();

                if (p > 0.55) {
                    ctx.strokeStyle = 'rgba(255, 255, 255, ' + ((p - 0.55) * 0.85).toFixed(2) + ')';
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    ctx.arc(fistX, fistY, 8 * sc, 0, Math.PI * 2);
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
                scale: 1.48,
                equipment: eq,
                skinColor: '#eab896',
                skinShadow: '#c68d68',
                hairColor: '#2c1e16',
                hairHighlight: '#543b2a'
            });

            if (this.showNick && typeof HudManager !== 'undefined') {
                const topY = this.y - this.z - (this.isCrouch ? 102 : 116);
                ctx.save();
                ctx.font = '700 13.5px "Segoe UI", Arial, sans-serif';
                ctx.textAlign = 'center';
                const nick = HudManager.playerState.name + ' [1]';
                ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
                ctx.fillText(nick, this.x + 1, topY + 1);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(nick, this.x, topY);
                ctx.restore();
            }
        };

        if (typeof VehicleManager !== 'undefined' && VehicleManager.drawSingleVehicle) {
            VehicleManager.drawAll = function () {};
            VehicleManager.render = function () {};
        }

        const origGameUpdate = Game.update.bind(Game);
        Game.update = function (deltaTime) {
            origGameUpdate(deltaTime);

            const dt = Math.min(0.05, Math.max(0.001, (deltaTime || 16) / 1000));

            if (PlayerManager.punchTimer > 0) {
                PlayerManager.punchTimer = Math.max(0, PlayerManager.punchTimer - dt);
            }

            if (isModalBlocking()) {
                keys.up = false;
                keys.down = false;
                keys.left = false;
                keys.right = false;
                keys.crouch = false;
                keys.sprint = false;
            }

            let vx = 0;
            let vy = 0;
            if (keys.up) vy -= 1;
            if (keys.down) vy += 1;
            if (keys.left) vx -= 1;
            if (keys.right) vx += 1;

            const moving = (vx !== 0 || vy !== 0);
            if (moving) {
                const len = Math.hypot(vx, vy);
                vx /= len;
                vy /= len;

                if (vy < -0.35 && vx < -0.35) PlayerManager.dir = 'up_left';
                else if (vy < -0.35 && vx > 0.35) PlayerManager.dir = 'up_right';
                else if (vy > 0.35 && vx < -0.35) PlayerManager.dir = 'down_left';
                else if (vy > 0.35 && vx > 0.35) PlayerManager.dir = 'down_right';
                else if (vy < -0.5) PlayerManager.dir = 'up';
                else if (vy > 0.5) PlayerManager.dir = 'down';
                else if (vx < -0.5) PlayerManager.dir = 'left';
                else if (vx > 0.5) PlayerManager.dir = 'right';
            }

            PlayerManager.isCrouch = keys.crouch && PlayerManager.z <= 0.5;
            const curStamina = HudManager.playerState.stamina;
            const curHunger = HudManager.playerState.hunger;
            PlayerManager.isRunning = moving && keys.sprint && !PlayerManager.isCrouch && curStamina > 2;

            let moveSpeed = 175;
            if (PlayerManager.isCrouch) moveSpeed = 85;
            else if (PlayerManager.isRunning) moveSpeed = 290;

            if (moving) {
                const stepX = vx * moveSpeed * dt;
                const stepY = vy * moveSpeed * 0.78 * dt;

                if (!checkCollision(PlayerManager.x + stepX, PlayerManager.y, PlayerManager.z)) {
                    PlayerManager.x += stepX;
                }
                if (!checkCollision(PlayerManager.x, PlayerManager.y + stepY, PlayerManager.z)) {
                    PlayerManager.y += stepY;
                }

                PlayerManager.speedNorm = Math.min(1, PlayerManager.speedNorm + dt * 7);
                const animRate = PlayerManager.isRunning ? 13.5 : (PlayerManager.isCrouch ? 6.2 : 8.8);
                PlayerManager.phase += dt * animRate;
            } else {
                PlayerManager.speedNorm = Math.max(0, PlayerManager.speedNorm - dt * 8);
                PlayerManager.phase += dt * 2.2;
            }

            if (PlayerManager.z > 0 || PlayerManager.vz !== 0) {
                PlayerManager.z += PlayerManager.vz;
                PlayerManager.vz -= 24 * dt;
                if (PlayerManager.z <= 0) {
                    PlayerManager.z = 0;
                    PlayerManager.vz = 0;
                }
            }

            if (PlayerManager.isRunning) {
                HudManager.setStamina(curStamina - 14 * dt);
                HudManager.setHunger(curHunger - 2.4 * dt);
            } else {
                const regenRate = moving ? 6.5 : 13.5;
                HudManager.setStamina(curStamina + regenRate * dt);
                HudManager.setHunger(curHunger - 0.25 * dt);
            }
        };

        const origGameRender = Game.render.bind(Game);
        Game.render = function (deltaTime) {
            origGameRender(deltaTime);

            const canvasEl = document.getElementById('gameCanvas');
            const c = (typeof Renderer !== 'undefined' && Renderer.ctx) || (canvasEl ? canvasEl.getContext('2d') : null);
            if (!c) return;

            const drawQueue = [];
            drawQueue.push({
                y: PlayerManager.y,
                render: () => PlayerManager.drawPlayer(c)
            });

            if (typeof BotManager !== 'undefined' && Array.isArray(BotManager.bots)) {
                for (let i = 0; i < BotManager.bots.length; i++) {
                    const b = BotManager.bots[i];
                    drawQueue.push({
                        y: b.isDead ? (b.y - 10) : b.y,
                        render: () => BotManager.drawSingleBot(c, b)
                    });
                }
            }

            if (typeof VehicleManager !== 'undefined' && Array.isArray(VehicleManager.vehicles) && VehicleManager.drawSingleVehicle) {
                for (let i = 0; i < VehicleManager.vehicles.length; i++) {
                    const v = VehicleManager.vehicles[i];
                    drawQueue.push({
                        y: v.y,
                        render: () => VehicleManager.drawSingleVehicle(c, v)
                    });
                }
            }

            drawQueue.sort((a, b) => a.y - b.y);
            for (let i = 0; i < drawQueue.length; i++) {
                drawQueue[i].render();
            }

            if (typeof HudManager !== 'undefined') {
                if (typeof HudManager.draw === 'function') HudManager.draw(c);
                else if (typeof HudManager.render === 'function') HudManager.render(c);

                const radius = 21;
                const colX = 1198;
                const hungerY = 126;
                const staminaY = 182;

                const drawGaugeWithNum = (cx, cy, pct, colorHex, kind) => {
                    c.save();

                    c.font = '700 15px "Segoe UI", Arial, sans-serif';
                    c.textAlign = 'right';
                    c.textBaseline = 'middle';
                    c.fillStyle = 'rgba(0, 0, 0, 0.72)';
                    c.fillText(String(pct), cx - radius - 8, cy + 1);
                    c.fillStyle = '#ffffff';
                    c.fillText(String(pct), cx - radius - 9, cy);

                    c.beginPath();
                    c.arc(cx, cy, radius, 0, Math.PI * 2);
                    c.fillStyle = 'rgba(10, 12, 16, 0.86)';
                    c.fill();

                    c.lineWidth = 3.2;
                    c.strokeStyle = 'rgba(255, 255, 255, 0.14)';
                    c.stroke();

                    if (pct > 0) {
                        const startA = -Math.PI / 2;
                        const endA = startA + (Math.PI * 2) * (pct / 100);
                        c.beginPath();
                        c.arc(cx, cy, radius, startA, endA);
                        c.strokeStyle = colorHex;
                        c.lineWidth = 3.4;
                        c.lineCap = 'round';
                        c.stroke();
                    }

                    c.fillStyle = '#ffffff';
                    if (kind === 'hunger') {
                        c.beginPath();
                        c.arc(cx, cy - 1, 7, Math.PI, 0);
                        c.fill();
                        c.fillRect(cx - 7.5, cy + 0.5, 15, 2.2);
                        c.fillRect(cx - 6.5, cy + 4, 13, 2.5);
                    } else {
                        c.beginPath();
                        c.moveTo(cx + 1.5, cy - 8);
                        c.lineTo(cx - 5, cy + 1);
                        c.lineTo(cx - 0.5, cy + 1);
                        c.lineTo(cx - 2, cy + 8.5);
                        c.lineTo(cx + 5.5, cy - 1);
                        c.lineTo(cx + 0.8, cy - 1);
                        c.closePath();
                        c.fill();
                    }
                    c.restore();
                };

                drawGaugeWithNum(colX, hungerY, Math.round(HudManager.playerState.hunger), '#f59e0b', 'hunger');
                drawGaugeWithNum(colX, staminaY, Math.round(HudManager.playerState.stamina), '#38bdf8', 'stamina');
            }
        };

        PlayerManager._hookCommands();
    };

    hookGameDirectly();
})();
