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
        const scale = opts.scale || 1.0;
        const eq = opts.equipment || {};
        const skinColor = opts.skinColor || '#eab896';
        const skinShadow = opts.skinShadow || '#c68d68';
        const hairColor = opts.hairColor || '#2c1e16';
        const hairHighlight = opts.hairHighlight || '#4a3525';

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const shadowScale = Math.max(0.55, 1 - z / 95);
        ctx.fillStyle = 'rgba(0, 0, 0, ' + (0.34 * shadowScale).toFixed(3) + ')';
        ctx.beginPath();
        ctx.ellipse(0, 2, 16 * shadowScale, 6.2 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(0, -z);

        const crouchDrop = isCrouch ? 9 : 0;
        const bob = speedNorm > 0.05
            ? Math.abs(Math.sin(phase)) * (isRunning ? 3.2 : 1.9)
            : Math.sin(phase * 0.4) * 0.65;
        const leanX = (dir === 'right' || dir === 'down_right' || dir === 'up_right')
            ? (isRunning ? 2.4 : 0.8)
            : ((dir === 'left' || dir === 'down_left' || dir === 'up_left') ? (isRunning ? -2.4 : -0.8) : 0);

        const isBack = (dir === 'up' || dir === 'up_left' || dir === 'up_right');
        const isSideLeft = (dir === 'left' || dir === 'down_left' || dir === 'up_left');
        const isSideRight = (dir === 'right' || dir === 'down_right' || dir === 'up_right');
        const isProfile = isSideLeft || isSideRight;
        const facingSign = isSideLeft ? -1 : (isSideRight ? 1 : 0);

        const strideAmp = speedNorm * (isRunning ? 10.5 : 6.8);
        const leftSwing = Math.sin(phase) * strideAmp;
        const rightSwing = Math.sin(phase + Math.PI) * strideAmp;

        const armAmp = speedNorm * (isRunning ? 11.0 : 6.5);
        const leftArmSwing = Math.sin(phase + Math.PI) * armAmp;
        const rightArmSwing = Math.sin(phase) * armAmp;

        const hipY = -27 + crouchDrop - bob;
        const shoulderY = -53 + crouchDrop - bob;
        const headCenterY = -66 + crouchDrop - bob;

        const legsSpec = eq.legs || { color: '#181a20', shade: '#0f1115', style: 'jeans' };
        const shoesSpec = eq.shoes || { color: '#1f2937', sole: '#e2e8f0', style: 'sneakers' };
        const body1Spec = eq.body_1 || { color: '#e2e8f0', style: 'tshirt' };
        const body2Spec = eq.body_2 || { color: '#181a20', shade: '#0e1014', style: 'hoodie', hood: true };
        const body3Spec = eq.body_3 || null;
        const head1Spec = eq.head_1 || null;
        const head2Spec = eq.head_2 || null;

        const drawLeg = (sideSign, swingOffset, liftAmount) => {
            const hipX = isProfile ? (facingSign * 1.5 + sideSign * 2.2) : (sideSign * 5.2);
            const footX = isProfile
                ? (hipX + swingOffset * facingSign)
                : (hipX + sideSign * 0.6);
            const footY = isProfile
                ? (-2 - Math.max(0, liftAmount) * 4.5)
                : (-2 + swingOffset * 0.48 - Math.max(0, liftAmount) * 3.5);

            const kneeX = (hipX + footX) * 0.5 + (isCrouch ? (isProfile ? facingSign * 5.5 : sideSign * 2.5) : (isProfile ? facingSign * 2.2 : 0));
            const kneeY = (hipY + footY) * 0.5 + (isCrouch ? 2.5 : 0);

            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.strokeStyle = legsSpec.color;
            ctx.lineWidth = isProfile ? 7.6 : 7.0;
            ctx.beginPath();
            ctx.moveTo(hipX, hipY);
            ctx.lineTo(kneeX, kneeY);
            ctx.stroke();

            ctx.strokeStyle = legsSpec.shade || legsSpec.color;
            ctx.lineWidth = isProfile ? 6.4 : 6.0;
            ctx.beginPath();
            ctx.moveTo(kneeX, kneeY);
            ctx.lineTo(footX, footY - 2);
            ctx.stroke();

            if (legsSpec.stripe) {
                ctx.strokeStyle = legsSpec.stripe;
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.moveTo(hipX + sideSign * 2.6, hipY + 1);
                ctx.lineTo(kneeX + sideSign * 2.2, kneeY);
                ctx.lineTo(footX + sideSign * 2.0, footY - 3);
                ctx.stroke();
            }

            const shoeDir = isProfile ? facingSign : (sideSign * 0.35);
            ctx.fillStyle = shoesSpec.color;
            ctx.beginPath();
            ctx.ellipse(footX + shoeDir * 2.4, footY - 1.5, isProfile ? 5.6 : 4.2, 2.8, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = shoesSpec.sole || '#cbd5e1';
            ctx.fillRect(footX + shoeDir * 2.4 - (isProfile ? 5.0 : 3.8), footY, isProfile ? 10.0 : 7.6, 1.8);
        };

        const drawArm = (sideSign, swingVal, isBackLayer) => {
            const shX = isProfile
                ? (leanX + facingSign * 1.2 + (isBackLayer ? -2.2 : 2.2))
                : (leanX + sideSign * 10.2);
            const shY = shoulderY + 2;

            const handX = isProfile
                ? (shX + swingVal * facingSign)
                : (shX + sideSign * 1.8);
            const handY = isProfile
                ? (shY + 21 - Math.abs(swingVal) * 0.25)
                : (shY + 21 + swingVal * 0.42);

            const elbowX = (shX + handX) * 0.5 + (isProfile ? -facingSign * 1.8 : sideSign * 1.5);
            const elbowY = (shY + handY) * 0.5;

            const sleeveCol = isBackLayer ? (body2Spec.shade || body2Spec.color) : body2Spec.color;
            ctx.lineCap = 'round';
            ctx.strokeStyle = sleeveCol;
            ctx.lineWidth = 5.6;
            ctx.beginPath();
            ctx.moveTo(shX, shY);
            ctx.lineTo(elbowX, elbowY);
            ctx.lineTo(handX, handY - 2);
            ctx.stroke();

            ctx.fillStyle = skinColor;
            ctx.beginPath();
            ctx.arc(handX, handY, 2.7, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = skinShadow;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(handX - 1.1, handY + 0.5);
            ctx.lineTo(handX - 1.1, handY + 2.4);
            ctx.moveTo(handX + 0.3, handY + 0.5);
            ctx.lineTo(handX + 0.3, handY + 2.5);
            ctx.stroke();
        };

        if (isProfile && facingSign === 1) {
            drawArm(-1, leftArmSwing, true);
        } else if (isProfile && facingSign === -1) {
            drawArm(1, rightArmSwing, true);
        }

        if (isProfile && facingSign === 1) {
            drawLeg(-1, leftSwing, Math.sin(phase));
            drawLeg(1, rightSwing, Math.sin(phase + Math.PI));
        } else {
            drawLeg(1, rightSwing, Math.sin(phase + Math.PI));
            drawLeg(-1, leftSwing, Math.sin(phase));
        }

        if (body3Spec && body3Spec.style === 'backpack' && !isBack) {
            ctx.fillStyle = body3Spec.color || '#1e293b';
            ctx.beginPath();
            ctx.roundRect(leanX - (isProfile ? facingSign * 9 : 8), shoulderY + 2, isProfile ? 7 : 16, 20, 4);
            ctx.fill();
        }

        const torsoTopW = isProfile ? 12.5 : 19.5;
        const torsoBotW = isProfile ? 11.0 : 15.5;

        ctx.fillStyle = body1Spec.color || '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(leanX - torsoTopW * 0.5, shoulderY);
        ctx.lineTo(leanX + torsoTopW * 0.5, shoulderY);
        ctx.lineTo(leanX + torsoBotW * 0.5, hipY + 3);
        ctx.lineTo(leanX - torsoBotW * 0.5, hipY + 3);
        ctx.closePath();
        ctx.fill();

        const torsoGrad = ctx.createLinearGradient(leanX - 10, shoulderY, leanX + 10, hipY);
        torsoGrad.addColorStop(0, body2Spec.color);
        torsoGrad.addColorStop(1, body2Spec.shade || body2Spec.color);
        ctx.fillStyle = torsoGrad;
        ctx.beginPath();
        ctx.roundRect(leanX - torsoTopW * 0.5, shoulderY - 1, torsoTopW, (hipY - shoulderY) + 3, 5);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(leanX - 3, shoulderY + 7);
        ctx.lineTo(leanX - 2, hipY - 3);
        ctx.moveTo(leanX + 3, shoulderY + 9);
        ctx.lineTo(leanX + 2.5, hipY - 2);
        ctx.stroke();

        if (!isBack && !isProfile && (body2Spec.style === 'suit' || body2Spec.style === 'uniform' || body2Spec.style === 'hospital')) {
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.moveTo(leanX - 3.2, shoulderY);
            ctx.lineTo(leanX + 3.2, shoulderY);
            ctx.lineTo(leanX, shoulderY + 11);
            ctx.closePath();
            ctx.fill();

            if (body2Spec.tieColor) {
                ctx.fillStyle = body2Spec.tieColor;
                ctx.fillRect(leanX - 1.1, shoulderY + 2, 2.2, 11);
            }
        }

        if (!isBack && !isProfile && body2Spec.style === 'hoodie') {
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.beginPath();
            ctx.roundRect(leanX - 5.5, hipY - 8, 11, 7, 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.22)';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(leanX - 2.2, shoulderY + 2);
            ctx.lineTo(leanX - 2.2, shoulderY + 9);
            ctx.moveTo(leanX + 2.2, shoulderY + 2);
            ctx.lineTo(leanX + 2.2, shoulderY + 9);
            ctx.stroke();
        }

        if (body3Spec && body3Spec.style === 'vest') {
            ctx.fillStyle = body3Spec.color || '#111827';
            ctx.beginPath();
            ctx.roundRect(leanX - torsoTopW * 0.46, shoulderY + 2, torsoTopW * 0.92, 17, 3);
            ctx.fill();
        }

        if (body2Spec.hood) {
            ctx.fillStyle = body2Spec.shade || '#0b0d11';
            if (isBack) {
                ctx.beginPath();
                ctx.ellipse(leanX, shoulderY + 4, 8.2, 6.2, 0, 0, Math.PI * 2);
                ctx.fill();
            } else if (isProfile) {
                ctx.beginPath();
                ctx.ellipse(leanX - facingSign * 5.2, shoulderY + 3, 4.8, 5.5, 0, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.beginPath();
                ctx.ellipse(leanX, shoulderY + 0.5, 7.6, 3.4, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        if (body3Spec && body3Spec.style === 'backpack' && (isBack || isProfile)) {
            const bpX = isBack ? (leanX - 8.5) : (leanX - facingSign * 10.5);
            const bpW = isBack ? 17 : 7.5;
            ctx.fillStyle = body3Spec.color || '#1e293b';
            ctx.beginPath();
            ctx.roundRect(bpX, shoulderY + 2, bpW, 21, 4);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.18)';
            ctx.lineWidth = 1;
            ctx.strokeRect(bpX + 1.5, shoulderY + 4, bpW - 3, 8);
        }

        ctx.fillStyle = skinShadow;
        ctx.fillRect(leanX - 2.6, headCenterY + 5, 5.2, 6);

        const headX = leanX + (isProfile ? facingSign * 0.8 : 0);
        ctx.fillStyle = skinColor;
        ctx.beginPath();
        ctx.ellipse(headX, headCenterY, 6.8, 7.8, 0, 0, Math.PI * 2);
        ctx.fill();

        if (!isProfile) {
            ctx.fillStyle = skinShadow;
            ctx.beginPath();
            ctx.ellipse(headX - 6.8, headCenterY + 0.5, 1.3, 2.2, 0, 0, Math.PI * 2);
            ctx.ellipse(headX + 6.8, headCenterY + 0.5, 1.3, 2.2, 0, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = skinShadow;
            ctx.beginPath();
            ctx.ellipse(headX - facingSign * 1.5, headCenterY + 0.5, 1.4, 2.2, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        if (!isBack) {
            const eyeBaseX = isProfile ? (headX + facingSign * 3.6) : headX;
            ctx.fillStyle = '#1e293b';
            if (isProfile) {
                ctx.beginPath();
                ctx.arc(eyeBaseX, headCenterY - 0.5, 1.15, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = hairColor;
                ctx.fillRect(eyeBaseX - 1.5, headCenterY - 2.6, 3.0, 1.0);
                ctx.strokeStyle = skinShadow;
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.moveTo(headX + facingSign * 6.4, headCenterY - 0.5);
                ctx.lineTo(headX + facingSign * 7.8, headCenterY + 1.6);
                ctx.lineTo(headX + facingSign * 6.0, headCenterY + 2.1);
                ctx.stroke();
            } else {
                ctx.beginPath();
                ctx.arc(headX - 2.5, headCenterY - 0.5, 1.1, 0, Math.PI * 2);
                ctx.arc(headX + 2.5, headCenterY - 0.5, 1.1, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = hairColor;
                ctx.fillRect(headX - 4.0, headCenterY - 2.5, 2.8, 0.9);
                ctx.fillRect(headX + 1.2, headCenterY - 2.5, 2.8, 0.9);
                ctx.strokeStyle = skinShadow;
                ctx.lineWidth = 1.0;
                ctx.beginPath();
                ctx.moveTo(headX, headCenterY - 0.2);
                ctx.lineTo(headX - 0.6, headCenterY + 2.0);
                ctx.lineTo(headX + 0.7, headCenterY + 2.1);
                ctx.stroke();
                ctx.strokeStyle = '#9a5b44';
                ctx.lineWidth = 1.0;
                ctx.beginPath();
                ctx.moveTo(headX - 1.8, headCenterY + 4.1);
                ctx.lineTo(headX + 1.8, headCenterY + 4.1);
                ctx.stroke();
            }

            if (head2Spec && head2Spec.style === 'glasses') {
                ctx.fillStyle = '#090d16';
                if (isProfile) {
                    ctx.fillRect(headX + facingSign * 2.0, headCenterY - 2.0, 4.4, 2.6);
                } else {
                    ctx.fillRect(headX - 5.2, headCenterY - 2.0, 4.4, 2.5);
                    ctx.fillRect(headX + 0.8, headCenterY - 2.0, 4.4, 2.5);
                    ctx.fillRect(headX - 0.8, headCenterY - 1.4, 1.6, 0.8);
                }
            } else if (head2Spec && head2Spec.style === 'mask') {
                ctx.fillStyle = head2Spec.color || '#111827';
                ctx.beginPath();
                ctx.ellipse(headX + (isProfile ? facingSign * 2.0 : 0), headCenterY + 2.6, isProfile ? 4.8 : 6.0, 4.4, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const hairGrad = ctx.createLinearGradient(headX, headCenterY - 9, headX, headCenterY + 4);
        hairGrad.addColorStop(0, hairHighlight);
        hairGrad.addColorStop(1, hairColor);
        ctx.fillStyle = hairGrad;

        if (isBack) {
            ctx.beginPath();
            ctx.arc(headX, headCenterY - 0.8, 7.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = skinShadow;
            ctx.fillRect(headX - 3.6, headCenterY + 4.4, 7.2, 2.6);
        } else if (isProfile) {
            ctx.beginPath();
            ctx.arc(headX - facingSign * 0.8, headCenterY - 1.4, 7.0, Math.PI * 0.65, Math.PI * 2.15);
            ctx.lineTo(headX - facingSign * 3.5, headCenterY + 4.5);
            ctx.closePath();
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(headX, headCenterY - 1.8, 7.0, Math.PI, Math.PI * 2);
            ctx.lineTo(headX + 6.9, headCenterY - 0.5);
            ctx.quadraticCurveTo(headX, headCenterY - 4.2, headX - 6.9, headCenterY - 0.5);
            ctx.closePath();
            ctx.fill();
        }

        if (head1Spec) {
            ctx.fillStyle = head1Spec.color || '#1e3a8a';
            if (head1Spec.style === 'peaked_cap') {
                ctx.beginPath();
                ctx.ellipse(headX, headCenterY - 7.5, 8.8, 3.6, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = head1Spec.bandColor || '#dc2626';
                ctx.fillRect(headX - 6.8, headCenterY - 6.8, 13.6, 2.0);
                if (!isBack) {
                    ctx.fillStyle = '#090d16';
                    ctx.beginPath();
                    ctx.ellipse(headX + (isProfile ? facingSign * 3.5 : 0), headCenterY - 4.8, isProfile ? 5.5 : 6.8, 1.8, 0, 0, Math.PI);
                    ctx.fill();
                }
            } else if (head1Spec.style === 'cap') {
                ctx.beginPath();
                ctx.arc(headX, headCenterY - 4.2, 7.1, Math.PI, Math.PI * 2);
                ctx.fill();
                if (!isBack) {
                    ctx.fillRect(headX + (isProfile ? 0 : -5.5), headCenterY - 5.0, isProfile ? facingSign * 9.5 : 11, 1.8);
                }
            } else if (head1Spec.style === 'beanie') {
                ctx.beginPath();
                ctx.arc(headX, headCenterY - 3.6, 7.3, Math.PI * 0.92, Math.PI * 2.08);
                ctx.fill();
            }
        }

        if (!isProfile) {
            drawArm(-1, leftArmSwing, false);
            drawArm(1, rightArmSwing, false);
        } else if (facingSign === 1) {
            drawArm(1, rightArmSwing, false);
        } else {
            drawArm(-1, leftArmSwing, false);
        }

        ctx.restore();
    }
};
const PlayerManager = {
    x: 683,
    y: 590,
    z: 0,
    vz: 0,
    dir: 'down',
    phase: 0,
    speedNorm: 0,
    isCrouch: false,
    isRunning: false,
    showNick: true,
    _initialized: false,

    keys: {
        up: false,
        down: false,
        left: false,
        right: false,
        crouch: false,
        sprint: false
    },

    equipment: {
        head_1: null,
        head_2: null,
        body_1: { id: 'tshirt_white', name: 'Белая футболка', color: '#e2e8f0', style: 'tshirt' },
        body_2: { id: 'hoodie_black', name: 'Чёрное худи с капюшоном', color: '#181a20', shade: '#0d0f13', style: 'hoodie', hood: true },
        body_3: null,
        legs: { id: 'jeans_black', name: 'Чёрные зауженные джинсы', color: '#14161b', shade: '#0b0c0f', style: 'jeans' },
        shoes: { id: 'sneakers_dark', name: 'Тёмные кроссовки', color: '#1f2937', sole: '#e2e8f0', style: 'sneakers' }
    },

    init() {
        if (this._initialized) return;
        this._initialized = true;
        this._bindControls();
        this._patchHudVitals();
        this._patchBotAndSceneRender();
    },

    _isInputBlocked() {
        if (typeof HudManager !== 'undefined' && HudManager.isChatOpen) return true;
        if (typeof RadialMenu !== 'undefined' && (RadialMenu.isOpen || RadialMenu.activeModal)) return true;
        if (typeof GarageManager !== 'undefined' && GarageManager.isOpen) return true;
        if (typeof DocumentsUI !== 'undefined' && DocumentsUI.isOpen) return true;
        if (typeof InventoryManager !== 'undefined' && InventoryManager.isOpen) return true;
        if (typeof ClothingMenu !== 'undefined' && ClothingMenu.isOpen) return true;
        if (typeof PhoneManager !== 'undefined' && PhoneManager.isOpen && PhoneManager.activeApp === 'gd') return true;
        return false;
    },

    _bindControls() {
        window.addEventListener('keydown', (e) => {
            if (this._isInputBlocked()) return;

            if (e.code === 'KeyW' || e.key === 'ArrowUp') this.keys.up = true;
            if (e.code === 'KeyS' || e.key === 'ArrowDown') this.keys.down = true;
            if (e.code === 'KeyA' || e.key === 'ArrowLeft') this.keys.left = true;
            if (e.code === 'KeyD' || e.key === 'ArrowRight') this.keys.right = true;
            if (e.key === 'Shift') this.keys.crouch = true;
            if (e.key === 'Control') this.keys.sprint = true;

            if (e.code === 'Space') {
                e.preventDefault();
                this.jump();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'KeyW' || e.key === 'ArrowUp') this.keys.up = false;
            if (e.code === 'KeyS' || e.key === 'ArrowDown') this.keys.down = false;
            if (e.code === 'KeyA' || e.key === 'ArrowLeft') this.keys.left = false;
            if (e.code === 'KeyD' || e.key === 'ArrowRight') this.keys.right = false;
            if (e.key === 'Shift') this.keys.crouch = false;
            if (e.key === 'Control') this.keys.sprint = false;
        });

        window.addEventListener('blur', () => {
            this.keys.up = false;
            this.keys.down = false;
            this.keys.left = false;
            this.keys.right = false;
            this.keys.crouch = false;
            this.keys.sprint = false;
        });
    },

    jump() {
        if (this.z > 0.5) return;
        const stamina = (typeof HudManager !== 'undefined' && typeof HudManager.playerState.stamina === 'number')
            ? HudManager.playerState.stamina
            : 100;
        if (stamina < 8) return;

        this.vz = 7.4;
        if (typeof HudManager !== 'undefined' && HudManager.setStamina) {
            HudManager.setStamina(stamina - 8);
        }
    },

    _checkCollision(nx, ny, currentZ) {
        if (nx < 36 || nx > 1330 || ny < 292 || ny > 742) return true;

        const fdx = nx - 683;
        const fdy = (ny - 472) * 1.48;
        const distFountain = Math.hypot(fdx, fdy);
        if (distFountain < 138 && currentZ < 24) {
            return true;
        }

        if (typeof VehicleManager !== 'undefined' && Array.isArray(VehicleManager.vehicles)) {
            for (let i = 0; i < VehicleManager.vehicles.length; i++) {
                const v = VehicleManager.vehicles[i];
                const halfW = (v.width || 135) * 0.42;
                const halfH = (v.height || 54) * 0.34;
                if (Math.abs(nx - v.x) < halfW && Math.abs(ny - v.y) < halfH && currentZ < 28) {
                    return true;
                }
            }
        }

        return false;
    },

    update(dt) {
        const blocked = this._isInputBlocked();
        if (blocked) {
            this.keys.up = false;
            this.keys.down = false;
            this.keys.left = false;
            this.keys.right = false;
            this.keys.crouch = false;
            this.keys.sprint = false;
        }

        let vx = 0;
        let vy = 0;
        if (this.keys.up) vy -= 1;
        if (this.keys.down) vy += 1;
        if (this.keys.left) vx -= 1;
        if (this.keys.right) vx += 1;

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

        this.isCrouch = this.keys.crouch && this.z <= 0.5;
        const curStamina = (typeof HudManager !== 'undefined' && typeof HudManager.playerState.stamina === 'number')
            ? HudManager.playerState.stamina
            : 100;
        const curHunger = (typeof HudManager !== 'undefined' && typeof HudManager.playerState.hunger === 'number')
            ? HudManager.playerState.hunger
            : 100;

        this.isRunning = moving && this.keys.sprint && !this.isCrouch && curStamina > 2;

        let moveSpeed = 128;
        if (this.isCrouch) moveSpeed = 62;
        else if (this.isRunning) moveSpeed = 225;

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
                head_1: null,
                head_2: null,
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
            head_1: null,
            head_2: null,
            body_1: { color: '#ffffff', style: 'tshirt' },
            body_2: { color: '#1e293b', shade: '#0f172a', style: 'suit', hood: false, tieColor: '#1d4ed8' },
            body_3: null,
            legs: { color: '#1e293b', shade: '#0f172a', style: 'pants' },
            shoes: { color: '#090d16', sole: '#334155', style: 'shoes' }
        };
    },

    drawPlayer(ctx) {
        const eq = this.getActiveRenderEquipment();
        CharacterRenderer.drawHumanoid(ctx, {
            x: this.x,
            y: this.y,
            z: this.z,
            dir: this.dir,
            phase: this.phase,
            speedNorm: this.speedNorm,
            isCrouch: this.isCrouch,
            isRunning: this.isRunning,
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
    },
    punchTimer: 0,
    punchArmSide: 1,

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
            down: { dx: 0, dy: 28 },
            up: { dx: 0, dy: -28 },
            left: { dx: -32, dy: 0 },
            right: { dx: 32, dy: 0 },
            down_left: { dx: -24, dy: 20 },
            down_right: { dx: 24, dy: 20 },
            up_left: { dx: -24, dy: -20 },
            up_right: { dx: 24, dy: -20 }
        };
        const off = dirOffsets[this.dir] || { dx: 0, dy: 28 };
        const hitX = this.x + off.dx;
        const hitY = this.y + off.dy;

        if (typeof BotManager !== 'undefined' && Array.isArray(BotManager.bots)) {
            let targetBot = null;
            let bestDist = 46;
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
                targetBot.x += off.dx * 0.22;
                targetBot.y += off.dy * 0.22;

                if (targetBot.hp <= 0) {
                    targetBot.isDead = true;
                    if (typeof HudManager !== 'undefined') {
                        HudManager._addSystemMessage('* ' + HudManager.playerState.name + ' нанёс решающий удар гражданину ' + targetBot.fullName + ' (0 HP)', '#f87171');
                    }
                }
            }
        }
    },

    _patchHudVitals() {
        const attachHud = () => {
            if (typeof HudManager === 'undefined' || !HudManager.playerState) {
                setTimeout(attachHud, 30);
                return;
            }

            if (typeof HudManager.playerState.hunger !== 'number') {
                HudManager.playerState.hunger = 100;
            }
            if (typeof HudManager.playerState.stamina !== 'number') {
                HudManager.playerState.stamina = 100;
            }

            HudManager.setHunger = function (val) {
                this.playerState.hunger = Math.max(0, Math.min(100, val));
            };
            HudManager.setStamina = function (val) {
                this.playerState.stamina = Math.max(0, Math.min(100, val));
            };

            const origDrawVitals = HudManager._drawTopRightVitals.bind(HudManager);
            HudManager._drawTopRightVitals = function (ctx) {
                origDrawVitals(ctx);

                const radius = 21;
                const baseY = 58;
                const hungerX = 1136;
                const staminaX = 1084;

                const drawGauge = (cx, cy, pct, colorHex, kind) => {
                    ctx.save();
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
                    ctx.strokeStyle = '#ffffff';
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

                drawGauge(hungerX, baseY, Math.round(this.playerState.hunger), '#f59e0b', 'hunger');
                drawGauge(staminaX, baseY, Math.round(this.playerState.stamina), '#38bdf8', 'stamina');
            };
        };
        attachHud();
    },

    _patchBotAndSceneRender() {
        const attachRender = () => {
            if (typeof BotManager === 'undefined' || typeof Renderer === 'undefined') {
                setTimeout(attachRender, 30);
                return;
            }

            const origSpawn = BotManager.spawnBot.bind(BotManager);
            BotManager.spawnBot = function (customName) {
                const bot = origSpawn(customName);
                bot.hp = 100;
                bot.isDead = false;
                bot.hitFlash = 0;
                bot.lastDmgText = '';
                const seed = bot.id || 101;
                const hairPalettes = [
                    { main: '#1c1917', hi: '#44403c' },
                    { main: '#3f2305', hi: '#713f12' },
                    { main: '#292524', hi: '#57534e' },
                    { main: '#78350f', hi: '#b45309' }
                ];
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
                    hair: hairPalettes[seed % hairPalettes.length],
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
                    ctx.lineWidth = 2.2;
                    ctx.beginPath();
                    ctx.ellipse(bot.x, bot.y + 2, 22, 8.5, 0, 0, Math.PI * 2);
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
                        scale: 1.0,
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
                        scale: 1.0,
                        equipment: eq,
                        hairColor: hair.main,
                        hairHighlight: hair.hi
                    });
                }

                const topY = bot.isDead ? (bot.y - 24) : (bot.y - 83);
                ctx.save();
                ctx.font = '700 12px "Segoe UI", Arial, sans-serif';
                ctx.textAlign = 'center';

                let label = bot.fullName + ' [' + bot.id + ']';
                if (bot.isDead) label += ' (Без сознания)';
                else if (bot.factionId && typeof FactionData !== 'undefined') {
                    const f = FactionData.getFaction(bot.factionId);
                    if (f) label = (bot.tag ? '[' + bot.tag + '] ' : '') + label + ' • ' + f.shortName;
                }

                ctx.fillStyle = 'rgba(0,0,0,0.75)';
                ctx.fillText(label, bot.x + 1, topY + 1);
                ctx.fillStyle = bot.isDead ? '#f87171' : (isSelected ? '#38bdf8' : '#e2e8f0');
                ctx.fillText(label, bot.x, topY);

                if (bot.hp < 100 && !bot.isDead) {
                    const barW = 46;
                    ctx.fillStyle = 'rgba(0,0,0,0.75)';
                    ctx.fillRect(bot.x - barW * 0.5, topY - 12, barW, 5);
                    ctx.fillStyle = bot.hp > 40 ? '#22c55e' : '#ef4444';
                    ctx.fillRect(bot.x - barW * 0.5 + 1, topY - 11, (barW - 2) * (bot.hp / 100), 3);
                }

                if (bot.hitFlash > 0 && bot.lastDmgText) {
                    ctx.fillStyle = '#fca5a5';
                    ctx.font = '800 12px "Segoe UI", Arial, sans-serif';
                    ctx.fillText(bot.lastDmgText, bot.x, topY - 18);
                }

                ctx.restore();
            };

            BotManager.drawAll = function () {};
        };
        attachRender();
    },
    _hookMainLoopAndCanvas() {
        const attachLoop = () => {
            if (typeof Renderer === 'undefined' || !Renderer.ctx || typeof Game === 'undefined') {
                setTimeout(attachLoop, 30);
                return;
            }

            const canvas = document.getElementById('gameCanvas');
            if (canvas) {
                canvas.addEventListener('mousedown', (e) => {
                    if (e.button === 0 && !this._isInputBlocked()) {
                        this.triggerPunch();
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

            const origDrawPlayer = this.drawPlayer.bind(this);
            this.drawPlayer = function (ctx) {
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

            if (typeof VehicleManager !== 'undefined') {
                VehicleManager.drawAll = function () {};
            }

            const origRenderFrame = Renderer.renderFrame.bind(Renderer);
            Renderer.renderFrame = function () {
                origRenderFrame();

                const ctx = this.ctx;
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

                if (typeof HudManager !== 'undefined' && HudManager.draw) {
                    HudManager.draw(ctx);
                }
            };

            const origUpdate = Game.update.bind(Game);
            Game.update = function (dt) {
                origUpdate(dt);
                if (PlayerManager.punchTimer > 0) {
                    PlayerManager.punchTimer = Math.max(0, PlayerManager.punchTimer - dt);
                }
                PlayerManager.update(dt);
            };
        };
        attachLoop();
    },

    _hookCommands() {
        const attachCmd = () => {
            if (typeof HudManager === 'undefined' || !HudManager._handleSlashCommand) {
                setTimeout(attachCmd, 30);
                return;
            }

            const prevSlash = HudManager._handleSlashCommand.bind(HudManager);
            HudManager._handleSlashCommand = function (rawCommand) {
                const parts = rawCommand.trim().split(/\s+/);
                const cmd = parts[0].toLowerCase();

                if (cmd === '/hunger') {
                    const val = parseFloat(parts[1]);
                    if (!isNaN(val)) {
                        HudManager.setHunger(val);
                        HudManager._addSystemMessage('[Система] Сытость установлена: ' + Math.round(HudManager.playerState.hunger) + '%', '#86efac');
                    }
                    return;
                }

                if (cmd === '/stamina') {
                    const val = parseFloat(parts[1]);
                    if (!isNaN(val)) {
                        HudManager.setStamina(val);
                        HudManager._addSystemMessage('[Система] Бодрость установлена: ' + Math.round(HudManager.playerState.stamina) + '%', '#86efac');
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
                            HudManager._addSystemMessage('[Медицина] Гражданин ' + bot.fullName + ' [' + bot.id + '] реанимирован (100 HP).', '#86efac');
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
        };
        attachCmd();
    }
};

const origPlayerInit = PlayerManager.init.bind(PlayerManager);
PlayerManager.init = function () {
    origPlayerInit();
    this._hookMainLoopAndCanvas();
    this._hookCommands();
};

window.addEventListener('DOMContentLoaded', () => {
    PlayerManager.init();
});
