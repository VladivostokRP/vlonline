const CharacterRenderer = {
    drawHumanoid(ctx, opts) {
        const x = opts.x;
        const y = opts.y;
        const z = opts.z || 0;
        const dir = opts.dir || 'down';
        const phase = opts.phase || 0;
        const speedNorm = opts.speedNorm || 0;
        const isCrouch = Boolean(opts.isCrouch);
        const isRunning = Boolean(opts.isRunning);
        const isAirborne = z > 0.5;
        const scale = opts.scale || 1.35;
        const eq = opts.equipment || {};

        const skinColor = opts.skinColor || '#f1c29b';
        const skinDark = opts.skinShadow || '#d49a6a';
        const hairColor = opts.hairColor || '#261a12';
        const legsSpec = eq.legs || { color: '#1e2430', shade: '#131720', style: 'jeans' };
        const shoesSpec = eq.shoes || { color: '#111827', sole: '#f8fafc', style: 'sneakers' };
        const body1Spec = eq.body_1 || { color: '#f8fafc', style: 'tshirt' };
        const body2Spec = eq.body_2 || { color: '#181b22', shade: '#0f1116', style: 'hoodie', hood: true };
        const body3Spec = eq.body_3 || null;
        const head1Spec = eq.head_1 || null;
        const head2Spec = eq.head_2 || null;

        const isBack = (dir === 'up' || dir === 'up_left' || dir === 'up_right');
        const isLeft = (dir === 'left' || dir === 'down_left' || dir === 'up_left');
        const isRight = (dir === 'right' || dir === 'down_right' || dir === 'up_right');
        const isSide = isLeft || isRight;
        const sideSign = isLeft ? -1 : (isRight ? 1 : 0);

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const shScale = Math.max(0.55, 1 - z / 95);
        ctx.fillStyle = 'rgba(0, 0, 0, ' + (0.36 * shScale).toFixed(2) + ')';
        ctx.beginPath();
        ctx.ellipse(0, 2, 18 * shScale, 6.5 * shScale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(0, -z);

        const crouchOffset = isCrouch ? 11 : 0;

        // Дыхание / idle покачивание корпуса (живёт даже когда стоит)
        const idleBreath = Math.sin(phase * 0.9) * (1 - speedNorm);
        const bounce = speedNorm > 0.05
            ? Math.abs(Math.sin(phase)) * (isRunning ? 3.5 : 2.0)
            : (0.9 + idleBreath * 1.1);

        // Покачивание головы в стойке
        const headBob = isAirborne ? 0 : Math.sin(phase * 0.7) * 0.6 * (1 - speedNorm);

        const tilt = isSide ? sideSign * (isRunning ? 0.12 : 0.04) : 0;
        ctx.rotate(tilt);

        const hipY = -28 + crouchOffset - bounce;
        const shoulderY = -56 + crouchOffset - bounce;
        const headY = -72 + crouchOffset - bounce + headBob;

        // Ноги: при ходьбе/беге качаются, в воздухе поджимаются, в стойке стоят
        let legAmp = speedNorm * (isRunning ? 12 : 7.5);
        let liftMul = isRunning ? 6 : 3.5;
        if (isAirborne) {
            legAmp = 4;
            liftMul = 9;
        }
        const lLeg = Math.sin(phase) * legAmp;
        const rLeg = Math.sin(phase + Math.PI) * legAmp;
        const lLift = (isAirborne ? 6 : Math.max(0, Math.sin(phase)) * speedNorm) * liftMul;
        const rLift = (isAirborne ? 4 : Math.max(0, Math.sin(phase + Math.PI)) * speedNorm) * liftMul;

        // Руки: при движении качаются, в стойке микро-покачивание (живость), в воздухе вверх
        let armAmp = speedNorm * (isRunning ? 13 : 8);
        const armIdle = (1 - speedNorm) * 2.4;
        if (isAirborne) {
            armAmp = 11;
        } else if (armAmp < armIdle) {
            armAmp = armIdle;
        }
        const lArm = Math.sin(phase + Math.PI) * armAmp;
        const rArm = Math.sin(phase) * armAmp;

        const renderLeg = (lr, swing, lift) => {
            const hx = isSide ? (lr * 2.2) : (lr * 5.8);
            const fx = isSide ? (hx + swing * sideSign) : (hx + lr * 0.5);
            const fy = isSide ? (-2 - lift) : (-2 + swing * 0.45 - lift);
            const kx = (hx + fx) * 0.5 + (isCrouch ? (isSide ? sideSign * 6 : lr * 3) : (isSide ? sideSign * 2.5 : 0));
            const ky = (hipY + fy) * 0.5 + (isCrouch ? 3 : 0);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = legsSpec.color;
            ctx.lineWidth = 8.2;
            ctx.beginPath();
            ctx.moveTo(hx, hipY);
            ctx.lineTo(kx, ky);
            ctx.lineTo(fx, fy - 2);
            ctx.stroke();
            if (legsSpec.stripe) {
                ctx.strokeStyle = legsSpec.stripe;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(hx + lr * 3, hipY);
                ctx.lineTo(kx + lr * 2.6, ky);
                ctx.lineTo(fx + lr * 2.4, fy - 3);
                ctx.stroke();
            }
            const footDir = isSide ? sideSign : lr * 0.3;
            ctx.fillStyle = shoesSpec.color;
            ctx.beginPath();
            ctx.roundRect(fx - 5 + footDir * 2.5, fy - 4.5, 10.5, 5.5, 2.5);
            ctx.fill();
            ctx.fillStyle = shoesSpec.sole || '#ffffff';
            ctx.fillRect(fx - 5 + footDir * 2.5, fy - 0.5, 10.5, 2);
        };

        const renderArm = (lr, swing, isFar) => {
            const sx = isSide ? (isFar ? -2.5 : 2.5) : (lr * 11.5);
            const sy = shoulderY + 3;
            const upPull = isAirborne ? -10 : 0;
            const hx = isSide ? (sx + swing * sideSign) : (sx + lr * 2.2);
            const hy = isSide ? (sy + 23 - Math.abs(swing) * 0.25 + upPull) : (sy + 23 + swing * 0.4 + upPull);
            const ex = (sx + hx) * 0.5 + (isSide ? -sideSign * 2 : lr * 1.8);
            const ey = (sy + hy) * 0.5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = isFar ? (body2Spec.shade || body2Spec.color) : body2Spec.color;
            ctx.lineWidth = 6.5;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.lineTo(hx, hy - 2);
            ctx.stroke();
            ctx.fillStyle = skinColor;
            ctx.beginPath();
            ctx.arc(hx, hy, 3.3, 0, Math.PI * 2);
            ctx.fill();
        };

        if (isSide) {
            renderArm(-sideSign, sideSign === 1 ? lArm : rArm, true);
        }
        if (isSide && sideSign === 1) {
            renderLeg(-1, lLeg, lLift);
            renderLeg(1, rLeg, rLift);
        } else {
            renderLeg(1, rLeg, rLift);
            renderLeg(-1, lLeg, lLift);
        }

        if (body3Spec && body3Spec.style === 'backpack' && !isBack) {
            ctx.fillStyle = body3Spec.color || '#334155';
            ctx.beginPath();
            ctx.roundRect(isSide ? -sideSign * 10 : -9, shoulderY + 3, isSide ? 8 : 18, 22, 4);
            ctx.fill();
        }

        const torsoW = isSide ? 14 : 22;
        const torsoH = (hipY - shoulderY) + 4;
        ctx.fillStyle = body1Spec.color || '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(-torsoW * 0.5, shoulderY, torsoW, torsoH, 6);
        ctx.fill();
        ctx.fillStyle = body2Spec.color;
        ctx.beginPath();
        ctx.roundRect(-torsoW * 0.5, shoulderY, torsoW, torsoH, 6);
        ctx.fill();

        if (!isBack && !isSide) {
            if (body2Spec.style === 'suit' || body2Spec.style === 'uniform' || body2Spec.style === 'hospital') {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.moveTo(-4, shoulderY);
                ctx.lineTo(4, shoulderY);
                ctx.lineTo(0, shoulderY + 13);
                ctx.closePath();
                ctx.fill();
                if (body2Spec.tieColor) {
                    ctx.fillStyle = body2Spec.tieColor;
                    ctx.fillRect(-1.3, shoulderY + 2, 2.6, 12);
                }
            } else if (body2Spec.style === 'hoodie') {
                ctx.fillStyle = 'rgba(0,0,0,0.28)';
                ctx.beginPath();
                ctx.roundRect(-6.5, hipY - 9, 13, 8, 2.5);
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.35)';
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.moveTo(-2.5, shoulderY + 2);
                ctx.lineTo(-2.5, shoulderY + 10);
                ctx.moveTo(2.5, shoulderY + 2);
                ctx.lineTo(2.5, shoulderY + 10);
                ctx.stroke();
            }
        }

        if (body3Spec && body3Spec.style === 'vest') {
            ctx.fillStyle = body3Spec.color || '#0f172a';
            ctx.beginPath();
            ctx.roundRect(-torsoW * 0.46, shoulderY + 2, torsoW * 0.92, 18, 3);
            ctx.fill();
        }

        if (body2Spec.hood) {
            ctx.fillStyle = body2Spec.shade || '#0b0d11';
            if (isBack) {
                ctx.beginPath();
                ctx.ellipse(0, shoulderY + 5, 9.5, 7, 0, 0, Math.PI * 2);
                ctx.fill();
            } else if (isSide) {
                ctx.beginPath();
                ctx.ellipse(-sideSign * 6, shoulderY + 4, 5.5, 6, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        if (body3Spec && body3Spec.style === 'backpack' && (isBack || isSide)) {
            const bx = isBack ? -9.5 : (-sideSign * 11.5);
            const bw = isBack ? 19 : 8.5;
            ctx.fillStyle = body3Spec.color || '#334155';
            ctx.beginPath();
            ctx.roundRect(bx, shoulderY + 2, bw, 23, 4.5);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.2)';
            ctx.lineWidth = 1;
            ctx.strokeRect(bx + 2, shoulderY + 5, bw - 4, 8);
        }

        ctx.fillStyle = skinDark;
        ctx.fillRect(-3, headY + 6, 6, 7);
        const hx = isSide ? sideSign * 1.2 : 0;
        ctx.fillStyle = skinColor;
        ctx.beginPath();
        ctx.arc(hx, headY, 8.8, 0, Math.PI * 2);
        ctx.fill();

        if (!isBack) {
            if (isSide) {
                const ex = hx + sideSign * 4.5;
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(ex, headY - 0.8, 1.4, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = hairColor;
                ctx.fillRect(ex - 2, headY - 3.6, 3.8, 1.3);
                ctx.strokeStyle = skinDark;
                ctx.lineWidth = 1.3;
                ctx.beginPath();
                ctx.moveTo(hx + sideSign * 8.2, headY - 0.5);
                ctx.lineTo(hx + sideSign * 10.2, headY + 1.8);
                ctx.lineTo(hx + sideSign * 8.0, headY + 2.4);
                ctx.stroke();
                ctx.strokeStyle = '#9a5b44';
                ctx.beginPath();
                ctx.moveTo(hx + sideSign * 5.2, headY + 4.4);
                ctx.lineTo(hx + sideSign * 7.8, headY + 4.4);
                ctx.stroke();
            } else {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(hx - 3.2, headY - 0.8, 1.8, 0, Math.PI * 2);
                ctx.arc(hx + 3.2, headY - 0.8, 1.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(hx - 3.2, headY - 0.8, 1.1, 0, Math.PI * 2);
                ctx.arc(hx + 3.2, headY - 0.8, 1.1, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = hairColor;
                ctx.fillRect(hx - 5.2, headY - 3.8, 3.8, 1.2);
                ctx.fillRect(hx + 1.4, headY - 3.8, 3.8, 1.2);
                ctx.strokeStyle = skinDark;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(hx, headY - 0.5);
                ctx.lineTo(hx - 0.8, headY + 2.2);
                ctx.lineTo(hx + 0.9, headY + 2.3);
                ctx.stroke();
                ctx.strokeStyle = '#9a5b44';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(hx - 2.3, headY + 4.6);
                ctx.lineTo(hx + 2.3, headY + 4.6);
                ctx.stroke();
            }
            if (head2Spec && head2Spec.style === 'glasses') {
                ctx.fillStyle = '#090d16';
                if (isSide) {
                    ctx.fillRect(hx + sideSign * 2.5, headY - 2.6, 5.5, 3.2);
                } else {
                    ctx.fillRect(hx - 6.5, headY - 2.6, 5.4, 3.0);
                    ctx.fillRect(hx + 1.1, headY - 2.6, 5.4, 3.0);
                    ctx.fillRect(hx - 1.1, headY - 1.8, 2.2, 1.0);
                }
            } else if (head2Spec && head2Spec.style === 'mask') {
                ctx.fillStyle = head2Spec.color || '#111827';
                ctx.beginPath();
                ctx.arc(hx + (isSide ? sideSign * 2.2 : 0), headY + 2.8, 6.8, 0, Math.PI);
                ctx.fill();
            }
        }

        ctx.fillStyle = hairColor;
        if (isBack) {
            ctx.beginPath();
            ctx.arc(hx, headY - 0.8, 9.1, 0, Math.PI * 2);
            ctx.fill();
        } else if (isSide) {
            ctx.beginPath();
            ctx.arc(hx - sideSign * 1.0, headY - 1.5, 9.0, Math.PI * 0.65, Math.PI * 2.15);
            ctx.closePath();
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(hx, headY - 2.2, 9.0, Math.PI, Math.PI * 2);
            ctx.lineTo(hx + 8.8, headY - 1.5);
            ctx.quadraticCurveTo(hx, headY - 5.2, hx - 8.8, headY - 1.5);
            ctx.closePath();
            ctx.fill();
        }

        if (head1Spec) {
            ctx.fillStyle = head1Spec.color || '#1e3a8a';
            if (head1Spec.style === 'peaked_cap') {
                ctx.beginPath();
                ctx.ellipse(hx, headY - 9.2, 11.2, 4.4, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = head1Spec.bandColor || '#dc2626';
                ctx.fillRect(hx - 8.5, headY - 8.2, 17, 2.4);
                if (!isBack) {
                    ctx.fillStyle = '#090d16';
                    ctx.beginPath();
                    ctx.ellipse(hx + (isSide ? sideSign * 4.5 : 0), headY - 6.0, isSide ? 7 : 8.5, 2.2, 0, 0, Math.PI);
                    ctx.fill();
                }
            } else if (head1Spec.style === 'cap') {
                ctx.beginPath();
                ctx.arc(hx, headY - 5.2, 9.1, Math.PI, Math.PI * 2);
                ctx.fill();
                if (!isBack) {
                    ctx.fillRect(hx + (isSide ? 0 : -7), headY - 6.2, isSide ? sideSign * 12 : 14, 2.2);
                }
            } else if (head1Spec.style === 'beanie') {
                ctx.beginPath();
                ctx.arc(hx, headY - 4.5, 9.3, Math.PI * 0.9, Math.PI * 2.1);
                ctx.fill();
            }
        }

        if (!isSide) {
            renderArm(-1, lArm, false);
            renderArm(1, rArm, false);
        } else {
            renderArm(sideSign, sideSign === 1 ? rArm : lArm, false);
        }

        if (opts.punchProgress && opts.punchProgress > 0) {
            const p = Math.sin(opts.punchProgress * Math.PI);
            let dx = 0;
            let dy = 0;
            if (dir === 'right' || dir === 'down_right' || dir === 'up_right') dx = 1;
            else if (dir === 'left' || dir === 'down_left' || dir === 'up_left') dx = -1;
            if (dir === 'down' || dir === 'down_left' || dir === 'down_right') dy = 0.7;
            else if (dir === 'up' || dir === 'up_left' || dir === 'up_right') dy = -0.7;
            const len = Math.hypot(dx, dy) || 1;
            dx /= len;
            dy /= len;
            const reach = 14 + p * 32;
            const shX = (opts.punchSide || 1) * 9;
            const shY = shoulderY + 5;
            const fx = shX + dx * reach;
            const fy = shY + dy * reach;
            ctx.lineCap = 'round';
            ctx.strokeStyle = body2Spec.color || '#181b22';
            ctx.lineWidth = 7.0;
            ctx.beginPath();
            ctx.moveTo(shX, shY);
            ctx.lineTo(fx, fy);
            ctx.stroke();
            ctx.fillStyle = skinColor;
            ctx.beginPath();
            ctx.arc(fx, fy, 4.4, 0, Math.PI * 2);
            ctx.fill();
            if (p > 0.5) {
                ctx.strokeStyle = 'rgba(255,255,255,0.75)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(fx, fy, 9, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        ctx.restore();
    }
};

const PlayerManager = {
    x: 683,
    y: 635,
    z: 0,
    vz: 0,
    dir: 'down',
    phase: 0,
    speedNorm: 0,
    isCrouch: false,
    isRunning: false,
    showNick: true,
    punchTimer: 0,
    punchArmSide: 1,
    _prevSpace: false,
    _prevCtrl: false,
    _initialized: false,
    equipment: {
        head_1: null,
        head_2: null,
        body_1: { id: 'tshirt_white', name: 'Белая футболка', color: '#f8fafc', style: 'tshirt' },
        body_2: { id: 'hoodie_black', name: 'Чёрное худи с капюшоном', color: '#181b22', shade: '#0f1116', style: 'hoodie', hood: true },
        body_3: null,
        legs: { id: 'jeans_black', name: 'Чёрные зауженные джинсы', color: '#1e2430', shade: '#131720', style: 'jeans' },
        shoes: { id: 'sneakers_dark', name: 'Тёмные кроссовки', color: '#111827', sole: '#f8fafc', style: 'sneakers' }
    },
    init() {
        if (this._initialized) return;
        this._initialized = true;
        this._bindPunch();
        this._hookAll();
    },
    _isInputFocused() {
        const el = document.activeElement;
        if (!el) return false;
        const tag = el.tagName.toLowerCase();
        return (tag === 'input' || tag === 'textarea');
    },
    _isModalBlocking() {
        if (this._isInputFocused()) return true;
        if (typeof RadialMenu !== 'undefined' && (RadialMenu.isOpen || (RadialMenu.isModalOpen && RadialMenu.isModalOpen()))) return true;
        if (typeof GarageManager !== 'undefined' && GarageManager.isOpen) return true;
        if (typeof DocumentsUI !== 'undefined' && DocumentsUI.isOpen) return true;
        if (typeof InventoryManager !== 'undefined' && InventoryManager.isOpen) return true;
        if (typeof ClothingMenu !== 'undefined' && ClothingMenu.isOpen) return true;
        if (typeof PhoneManager !== 'undefined' && PhoneManager.isOpen) return true;
        if (typeof FactionMenu !== 'undefined' && FactionMenu.isOpen) return true;
        return false;
    },
    _bindPunch() {
        window.addEventListener('mousedown', (e) => {
            if (e.button === 0 && e.target && e.target.id === 'gameCanvas' && !this._isModalBlocking()) {
                e.preventDefault();
                e.stopImmediatePropagation();
                this.triggerPunch();
            }
        }, true);
    },
    jump() {
        if (this.z > 0.5) return;
        const st = (typeof HudManager !== 'undefined' && typeof HudManager.playerState.stamina === 'number')
            ? HudManager.playerState.stamina
            : 100;
        if (st < 8) return;
        this.vz = 7.8;
        if (typeof HudManager !== 'undefined' && HudManager.setStamina) {
            HudManager.setStamina(st - 8);
        }
    },
    triggerPunch() {
        if (this.punchTimer > 0) return;
        const st = (typeof HudManager !== 'undefined' && typeof HudManager.playerState.stamina === 'number')
            ? HudManager.playerState.stamina
            : 100;
        if (st < 4) return;
        this.punchTimer = 0.28;
        this.punchArmSide = (this.punchArmSide === 1) ? -1 : 1;
        if (typeof HudManager !== 'undefined' && HudManager.setStamina) {
            HudManager.setStamina(st - 4);
        }
        const dirOffsets = {
            down: { dx: 0, dy: 38 },
            up: { dx: 0, dy: -38 },
            left: { dx: -42, dy: 0 },
            right: { dx: 42, dy: 0 },
            down_left: { dx: -30, dy: 26 },
            down_right: { dx: 30, dy: 26 },
            up_left: { dx: -30, dy: -26 },
            up_right: { dx: 30, dy: -26 }
        };
        const off = dirOffsets[this.dir] || { dx: 0, dy: 38 };
        const hitX = this.x + off.dx;
        const hitY = this.y + off.dy;
        if (typeof BotManager !== 'undefined' && Array.isArray(BotManager.bots)) {
            let targetBot = null;
            let bestDist = 58;
            for (let i = 0; i < BotManager.bots.length; i++) {
                const b = BotManager.bots[i];
                if (b.isDead) continue;
                const d = Math.hypot(b.x - hitX, b.y - hitY);
                if (d < bestDist) {
                    bestDist = d;
                    targetBot = b;
                }
            }
            if (targetBot) {
                if (typeof targetBot.hp !== 'number') targetBot.hp = 100;
                const dmg = 18 + Math.floor(Math.random() * 8);
                targetBot.hp = Math.max(0, targetBot.hp - dmg);
                targetBot.hitFlash = 0.35;
                targetBot.lastDmgText = '-' + dmg + ' HP';
                targetBot.x += off.dx * 0.24;
                targetBot.y += off.dy * 0.24;
                if (targetBot.hp <= 0) {
                    targetBot.isDead = true;
                    if (typeof HudManager !== 'undefined') {
                        HudManager._addSystemMessage('* ' + HudManager.playerState.name + ' нанёс решающий удар гражданину ' + targetBot.fullName + ' (0 HP)', '#f87171');
                    }
                }
            }
        }
    },
    _checkCollision(nx, ny, z) {
        if (nx < 45 || nx > 1320 || ny < 295 || ny > 745) return true;
        const fdx = nx - 683;
        const fdy = (ny - 488) * 1.55;
        if (Math.hypot(fdx, fdy) < 92 && z < 24) return true;
        if (typeof VehicleManager !== 'undefined' && Array.isArray(VehicleManager.spawnedVehicles)) {
            for (let i = 0; i < VehicleManager.spawnedVehicles.length; i++) {
                const v = VehicleManager.spawnedVehicles[i];
                const halfW = (v.width || 135) * 0.42;
                const halfH = (v.height || 54) * 0.34;
                if (Math.abs(nx - v.x) < halfW && Math.abs(ny - v.y) < halfH && z < 28) {
                    return true;
                }
            }
        }
        return false;
    },
    update(dt) {
        if (this.punchTimer > 0) {
            this.punchTimer = Math.max(0, this.punchTimer - dt);
        }
        const k = window.__VL_KEYS || {};
        const blocked = this._isModalBlocking();
        let vx = 0;
        let vy = 0;

        // Edge-trigger прыжка и ускорения (чтобы не срабатывали каждый кадр при зажатии)
        const spaceNow = Boolean(k.Space);
        const ctrlNow = Boolean(k.ControlLeft || k.ControlRight);
        const spaceJustPressed = spaceNow && !this._prevSpace;
        this._prevSpace = spaceNow;
        this._prevCtrl = ctrlNow;

        if (!blocked) {
            if (k.KeyW || k.ArrowUp) vy -= 1;
            if (k.KeyS || k.ArrowDown) vy += 1;
            if (k.KeyA || k.ArrowLeft) vx -= 1;
            if (k.KeyD || k.ArrowRight) vx += 1;
            if (spaceJustPressed) this.jump();
        }

        const moving = (vx !== 0 || vy !== 0);
        if (moving) {
            const len = Math.hypot(vx, vy);
            vx /= len;
            vy /= len;
            if (vy < -0.35 && vx < -0.35) this.dir = 'up_left';
            else if (vy < -0.35 && vx > 0.35) this.dir = 'up_right';
            else if (vy > 0.35 && vx < -0.35) this.dir = 'down_left';
            else if (vy > 0.35 && vx > 0.35) this.dir = 'down_right';
            else if (vy < -0.5) this.dir = 'up';
            else if (vy > 0.5) this.dir = 'down';
            else if (vx < -0.5) this.dir = 'left';
            else if (vx > 0.5) this.dir = 'right';
        }

        const wantCrouch = !blocked && Boolean(k.ShiftLeft || k.ShiftRight);
        const wantSprint = !blocked && ctrlNow;
        this.isCrouch = wantCrouch && this.z <= 0.5;
        const curStamina = (typeof HudManager !== 'undefined' && typeof HudManager.playerState.stamina === 'number')
            ? HudManager.playerState.stamina
            : 100;
        const curHunger = (typeof HudManager !== 'undefined' && typeof HudManager.playerState.hunger === 'number')
            ? HudManager.playerState.hunger
            : 100;
        this.isRunning = moving && wantSprint && !this.isCrouch && curStamina > 2;

        let moveSpeed = 185;
        if (this.isCrouch) moveSpeed = 90;
        else if (this.isRunning) moveSpeed = 305;

        if (moving) {
            const stepX = vx * moveSpeed * dt;
            const stepY = vy * moveSpeed * 0.78 * dt;
            if (!this._checkCollision(this.x + stepX, this.y, this.z)) {
                this.x += stepX;
            }
            if (!this._checkCollision(this.x, this.y + stepY, this.z)) {
                this.y += stepY;
            }
            this.speedNorm = Math.min(1, this.speedNorm + dt * 7);
            const animRate = this.isRunning ? 13.5 : (this.isCrouch ? 6.2 : 8.8);
            this.phase += dt * animRate;
        } else {
            this.speedNorm = Math.max(0, this.speedNorm - dt * 8);
            this.phase += dt * 2.2;
        }

        if (this.z > 0 || this.vz !== 0) {
            this.z += this.vz;
            this.vz -= 24 * dt;
            if (this.z <= 0) {
                this.z = 0;
                this.vz = 0;
            }
        }

        if (typeof HudManager !== 'undefined' && HudManager.setStamina && HudManager.setHunger) {
            if (this.isRunning) {
                HudManager.setStamina(curStamina - 14 * dt);
                HudManager.setHunger(curHunger - 2.4 * dt);
            } else {
                const regenRate = moving ? 6.5 : 13.5;
                HudManager.setStamina(curStamina + regenRate * dt);
                HudManager.setHunger(curHunger - 0.25 * dt);
            }
        }
    },
    getActiveRenderEquipment() {
        const m = (typeof RadialMenu !== 'undefined') ? RadialMenu.playerMembership : null;
        if (m && m.factionId && m.uniformId) {
            return this.buildFactionUniformEquipment(m.factionId, m.uniformId);
        }
        return this.equipment;
    },
    buildFactionUniformEquipment(factionId, uniformId) {
        if (factionId === 'hospital') {
            return {
                head_1: null, head_2: null,
                body_1: { color: '#bae6fd', style: 'tshirt' },
                body_2: { color: '#f8fafc', shade: '#cbd5e1', style: 'hospital', hood: false, tieColor: '#0284c7' },
                body_3: null,
                legs: { color: '#e2e8f0', shade: '#94a3b8', style: 'pants' },
                shoes: { color: '#f8fafc', sole: '#94a3b8', style: 'sneakers' }
            };
        }
        if (factionId === 'mvd') {
            return {
                head_1: { color: '#172554', bandColor: '#dc2626', style: 'peaked_cap' },
                head_2: null,
                body_1: { color: '#e0f2fe', style: 'tshirt' },
                body_2: { color: '#172554', shade: '#0f172a', style: 'uniform', hood: false, tieColor: '#991b1b' },
                body_3: (uniformId && uniformId.includes('omon')) ? { color: '#111827', style: 'vest' } : null,
                legs: { color: '#172554', shade: '#0f172a', stripe: '#dc2626', style: 'pants' },
                shoes: { color: '#090d16', sole: '#1e293b', style: 'boots' }
            };
        }
        if (factionId === 'fsb') {
            return {
                head_1: { color: '#111827', style: 'beanie' },
                head_2: { color: '#090d16', style: 'mask' },
                body_1: { color: '#1f2937', style: 'tshirt' },
                body_2: { color: '#111827', shade: '#030712', style: 'uniform', hood: false },
                body_3: { color: '#090d16', style: 'vest' },
                legs: { color: '#111827', shade: '#030712', style: 'pants' },
                shoes: { color: '#030712', sole: '#1f2937', style: 'boots' }
            };
        }
        if (factionId === 'army' || factionId === 'fsin') {
            return {
                head_1: { color: '#365314', bandColor: '#1a2e05', style: 'peaked_cap' },
                head_2: null,
                body_1: { color: '#4d7c0f', style: 'tshirt' },
                body_2: { color: '#3f6212', shade: '#1a2e05', style: 'uniform', hood: false },
                body_3: null,
                legs: { color: '#365314', shade: '#1a2e05', style: 'pants' },
                shoes: { color: '#1c1917', sole: '#0c0a09', style: 'boots' }
            };
        }
        return {
            head_1: null, head_2: null,
            body_1: { color: '#ffffff', style: 'tshirt' },
            body_2: { color: '#1e293b', shade: '#0f172a', style: 'suit', hood: false, tieColor: '#1d4ed8' },
            body_3: null,
            legs: { color: '#1e293b', shade: '#0f172a', style: 'pants' },
            shoes: { color: '#090d16', sole: '#334155', style: 'shoes' }
        };
    },
    drawPlayer(ctx) {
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
            skinColor: '#f1c29b',
            skinShadow: '#d49a6a',
            hairColor: '#261a12'
        });
        if (this.showNick && typeof HudManager !== 'undefined') {
            const topY = this.y - this.z - (this.isCrouch ? 114 : 132);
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
    },
    _hookAll() {
        const waitReady = () => {
            if (typeof Renderer === 'undefined' || typeof HudManager === 'undefined' || typeof Game === 'undefined') {
                setTimeout(waitReady, 20);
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
            if (typeof BotManager !== 'undefined') {
                const origSpawn = BotManager.spawnBot.bind(BotManager);
                BotManager.spawnBot = function (customName) {
                    const bot = origSpawn(customName);
                    bot.hp = 100;
                    bot.isDead = false;
                    bot.hitFlash = 0;
                    bot.lastDmgText = '';
                    const seed = bot.id || 101;
                    const hairColors = ['#1c1917', '#3f2305', '#292524', '#78350f'];
                    const topPalettes = [
                        { color: '#1e293b', shade: '#0f172a', style: 'hoodie', hood: true },
                        { color: '#374151', shade: '#1f2937', style: 'hoodie', hood: true },
                        { color: '#7f1d1d', shade: '#450a0a', style: 'hoodie', hood: true },
                        { color: '#1e3a8a', shade: '#172554', style: 'suit', hood: false, tieColor: '#dc2626' },
                        { color: '#e2e8f0', shade: '#94a3b8', style: 'tshirt', hood: false }
                    ];
                    const legsPalettes = [
                        { color: '#111827', shade: '#030712', style: 'jeans' },
                        { color: '#1e3a8a', shade: '#172554', style: 'jeans' },
                        { color: '#27272a', shade: '#18181b', style: 'pants' }
                    ];
                    bot.visualStyle = {
                        hair: hairColors[seed % hairColors.length],
                        top: topPalettes[seed % topPalettes.length],
                        legs: legsPalettes[seed % legsPalettes.length],
                        hasCap: (seed % 4 === 0),
                        hasGlasses: (seed % 5 === 0)
                    };
                    return bot;
                };
                BotManager.drawSingleBot = function (ctx, bot) {
                    if (typeof bot.hp !== 'number') bot.hp = 100;
                    if (bot.hitFlash > 0) bot.hitFlash = Math.max(0, bot.hitFlash - 0.02);
                    const isSelected = (bot.id === this.selectedBotId);
                    let eq = null;
                    if (bot.factionId) {
                        eq = PlayerManager.buildFactionUniformEquipment(bot.factionId, bot.uniformId || 'default');
                    } else {
                        const vs = bot.visualStyle || {
                            hair: '#292524',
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
                            x: 0, y: 0, z: 0, dir: 'right', phase: 0, speedNorm: 0, scale: 1.44, equipment: eq
                        });
                        ctx.restore();
                    } else {
                        const hairCol = (bot.visualStyle && bot.visualStyle.hair) ? bot.visualStyle.hair : '#292524';
                        CharacterRenderer.drawHumanoid(ctx, {
                            x: bot.x, y: bot.y, z: 0, dir: bot.dir || 'down',
                            phase: bot.animPhase || 0, speedNorm: bot.state === 'walk' ? 0.85 : 0,
                            scale: 1.44, equipment: eq, hairColor: hairCol
                        });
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
                };
            }
            const origUpdate = Game.update.bind(Game);
            Game.update = function (deltaTime) {
                origUpdate(deltaTime);
                const dt = Math.max(0.001, Math.min((deltaTime || 16) / 1000, 0.05));
                PlayerManager.update(dt);
            };
            const origRender = Renderer.render.bind(Renderer);
            Renderer.render = function (deltaTime) {
                origRender(deltaTime);
                const ctx = this.ctx;
                if (!ctx) return;
                PlayerManager.drawPlayer(ctx);
                const radius = 21;
                const colX = 1198;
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
                drawGaugeWithNum(colX, hungerY, Math.round(HudManager.playerState.hunger), '#f59e0b', 'hunger');
                drawGaugeWithNum(colX, staminaY, Math.round(HudManager.playerState.stamina), '#38bdf8', 'stamina');
            };
            if (HudManager._handleSlashCommand) {
                const prevSlash = HudManager._handleSlashCommand.bind(HudManager);
                HudManager._handleSlashCommand = function (rawCommand) {
                    const parts = rawCommand.trim().split(/\s+/);
                    const cmd = parts[0].toLowerCase();
                    if (cmd === '/hunger') {
                        const val = parseFloat(parts[1]);
                        if (!isNaN(val)) {
                            HudManager.setHunger(val);
                            HudManager._addSystemMessage('[Система] Сытость: ' + Math.round(HudManager.playerState.hunger) + '%', '#86efac');
                        }
                        return;
                    }
                    if (cmd === '/stamina') {
                        const val = parseFloat(parts[1]);
                        if (!isNaN(val)) {
                            HudManager.setStamina(val);
                            HudManager._addSystemMessage('[Система] Бодрость: ' + Math.round(HudManager.playerState.stamina) + '%', '#86efac');
                        }
                        return;
                    }
                    if (cmd === '/revive') {
                        const id = parseInt(parts[1], 10);
                        if (typeof BotManager !== 'undefined') {
                            const bot = BotManager.getBotById(id);
                            if (bot) {
                                bot.hp = 100;
                                bot.isDead = false;
                                HudManager._addSystemMessage('[Медицина] Гражданин ' + bot.fullName + ' [' + bot.id + '] реанимирован.', '#86efac');
                            }
                        }
                        return;
                    }
                    if (cmd === '/nick') {
                        PlayerManager.showNick = !PlayerManager.showNick;
                        return;
                    }
                    prevSlash(rawCommand);
                };
            }
        };
        waitReady();
    }
};
window.addEventListener('DOMContentLoaded', () => {
    PlayerManager.init();
});
