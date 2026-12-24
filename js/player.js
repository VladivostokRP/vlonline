const CharacterRenderer = {
    drawHumanoid(ctx, opts) {
        const x = opts.x, y = opts.y, z = opts.z || 0;
        const dir = opts.dir || 'down';
        const phase = opts.phase || 0;
        const speedNorm = opts.speedNorm || 0;
        const isCrouch = Boolean(opts.isCrouch);
        const isRunning = Boolean(opts.isRunning);
        const scale = opts.scale || 1.35;
        const eq = opts.equipment || {};
        const animState = opts.animState || null;
        const animProgress = opts.animProgress || 0;
        const gender = opts.gender || 'male';
        const hairstyle = opts.hairstyle || (gender === 'female' ? 'long' : 'short');
        const cuffed = Boolean(opts.cuffed);
        const tX = opts.targetX, tY = opts.targetY;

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

        const isF = gender === 'female';
        const isBack = (dir === 'up' || dir === 'up_left' || dir === 'up_right');
        const isLeft = (dir === 'left' || dir === 'down_left' || dir === 'up_left');
        const isRight = (dir === 'right' || dir === 'down_right' || dir === 'up_right');
        const isSide = isLeft || isRight;
        const sideSign = isLeft ? -1 : (isRight ? 1 : 0);

        const torsoW = isSide ? (isF ? 12 : 14) : (isF ? 20 : 22);
        const hipW = isF ? (isSide ? 13 : 23) : (isSide ? 14 : 22);
        const legW = isF ? 7.2 : 8.2;
        const armW = isF ? 5.6 : 6.5;
        const headR = isF ? 8.4 : 8.8;
        const neckW = isF ? 5 : 6;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const shScale = Math.max(0.5, 1 - z / 95);
        ctx.fillStyle = 'rgba(0,0,0,' + (0.34 * shScale).toFixed(2) + ')';
        ctx.beginPath(); ctx.ellipse(0, 2, (isF ? 16 : 18) * shScale, 6.5 * shScale, 0, 0, Math.PI * 2); ctx.fill();
        ctx.translate(0, -z);

        const lying = (animState === 'lie' || animState === 'sleep');
        if (lying) { ctx.translate(0, 38); ctx.rotate(Math.PI * 0.5); }
        const sitting = (animState === 'sit');

        const crouchOffset = (isCrouch || sitting) ? 11 : 0;
        const idleBreath = Math.sin(phase * 0.9) * (1 - speedNorm);
        const bounce = speedNorm > 0.05
            ? Math.abs(Math.sin(phase)) * (isRunning ? 3.5 : 2.0)
            : (0.9 + idleBreath * 1.1);
        const headBob = Math.sin(phase * 0.7) * 0.6 * (1 - speedNorm);

        const hipSway = isF && !lying ? Math.sin(phase) * (speedNorm > 0.05 ? 1.3 : 0.35) : 0;

        let tilt = isSide ? sideSign * (isRunning ? 0.12 : 0.04) : 0;
        if (animState === 'kiss' && tX !== undefined) tilt = (tX >= x ? 1 : -1) * 0.22;
        if (animState === 'frisk' && tX !== undefined) tilt = (tX >= x ? 1 : -1) * 0.30;
        ctx.rotate(tilt);

        const hipY = -28 + crouchOffset - bounce;
        const shoulderY = -56 + crouchOffset - bounce;
        const headY = -72 + crouchOffset - bounce + headBob;

        const legAmp = speedNorm * (isRunning ? 12 : 7.5);
        const lLeg = Math.sin(phase) * legAmp;
        const rLeg = Math.sin(phase + Math.PI) * legAmp;
        const lLift = Math.max(0, Math.sin(phase)) * speedNorm * (isRunning ? 6 : 3.5);
        const rLift = Math.max(0, Math.sin(phase + Math.PI)) * speedNorm * (isRunning ? 6 : 3.5);

        const armAmp = speedNorm * (isRunning ? 13 : 8);
        const armIdle = (1 - speedNorm) * 2.4;
        const finalArmAmp = Math.max(armAmp, armIdle);
        const lArm = Math.sin(phase + Math.PI) * finalArmAmp;
        const rArm = Math.sin(phase) * finalArmAmp;

        let lArmX, lArmY, rArmX, rArmY;
        if (animState === 'surrender' || cuffed) { lArmX = -13; lArmY = headY - 14; rArmX = 13; rArmY = headY - 14; }
        else if (animState === 'salute') { rArmX = sideSign * 9; rArmY = headY - 6; }
        else if (animState === 'kpc' || animState === 'show_doc') { lArmX = -9; lArmY = shoulderY + 14; rArmX = 9; rArmY = shoulderY + 14; }
        else if (animState === 'frisk' && tX !== undefined) {
            const zones = [headY - 12, shoulderY + 8, hipY - 2, hipY + 16];
            const zi = Math.min(zones.length - 1, Math.floor(animProgress * zones.length));
            const zy = zones[zi];
            const dirToT = (tX >= x ? 1 : -1);
            lArmX = dirToT * 16; lArmY = zy; rArmX = dirToT * 22; rArmY = zy;
        }
        else if (animState === 'handshake') { const d = (tX !== undefined ? (tX >= x ? 1 : -1) : sideSign || 1); rArmX = d * 26; rArmY = shoulderY + 14; }
        else if (animState === 'kiss') { lArmX = -14; lArmY = hipY + 4; rArmX = 14; rArmY = hipY + 4; }
        else if (animState === 'wave') { const w = Math.sin(phase * 9) * 9; rArmX = 18 + w; rArmY = shoulderY - 12; }
        else if (animState === 'clap') { const c = Math.abs(Math.sin(phase * 11)) * 9; lArmX = -c; lArmY = shoulderY + 14; rArmX = c; rArmY = shoulderY + 14; }
        else if (animState === 'think') { rArmX = 9; rArmY = headY + 4; }
        else if (animState === 'point') { const d = (tX !== undefined ? (tX >= x ? 1 : -1) : (sideSign || 1)); rArmX = d * 30; rArmY = shoulderY + 8; }
        else if (animState === 'dance') { const d = Math.sin(phase * 7) * 14; lArmX = -18 + d; lArmY = shoulderY - 6; rArmX = 18 - d; rArmY = shoulderY - 6; }
        else if (animState === 'sit') { lArmX = -11; lArmY = hipY + 14; rArmX = 11; rArmY = hipY + 14; }
        else if (lying) { lArmX = -16; lArmY = hipY + 8; rArmX = 16; rArmY = hipY + 8; }

        const renderLeg = (lr, swing, lift) => {
            const hx = isSide ? (lr * 2.2) : (lr * (isF ? 5.2 : 5.8));
            const fx = isSide ? (hx + swing * sideSign) : (hx + lr * 0.5);
            const fy = isSide ? (-2 - lift) : (-2 + swing * 0.45 - lift);
            const kx = (hx + fx) * 0.5 + (isCrouch ? (isSide ? sideSign * 6 : lr * 3) : (isSide ? sideSign * 2.5 : 0));
            const ky = (hipY + fy) * 0.5 + (isCrouch ? 3 : 0);
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.strokeStyle = legsSpec.color; ctx.lineWidth = legW;
            ctx.beginPath(); ctx.moveTo(hx, hipY); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy - 2); ctx.stroke();
            if (legsSpec.stripe) {
                ctx.strokeStyle = legsSpec.stripe; ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.moveTo(hx + lr * 3, hipY); ctx.lineTo(kx + lr * 2.6, ky); ctx.lineTo(fx + lr * 2.4, fy - 3); ctx.stroke();
            }
            const footDir = isSide ? sideSign : lr * 0.3;
            const isHeels = isF && shoesSpec.style === 'heels';
            const shoeW = isHeels ? legW * 1.1 : legW * 0.96;
            const shoeH = isHeels ? 7 : 5.5;
            ctx.fillStyle = shoesSpec.color;
            ctx.beginPath(); ctx.roundRect(fx - shoeW * 0.5 + footDir * 2.5, fy - shoeH, shoeW, shoeH, 2.5); ctx.fill();
            ctx.fillStyle = shoesSpec.sole || '#ffffff';
            ctx.fillRect(fx - shoeW * 0.5 + footDir * 2.5, fy - 1.5, shoeW, 1.5);
            if (isHeels) {
                ctx.fillStyle = shoesSpec.color;
                ctx.fillRect(fx - shoeW * 0.2 + footDir * 2.5, fy - 1, 2.5, 5);
            }
        };

        const renderArm = (lr, swing, isFar, cxp, cyp) => {
            const sx = isSide ? (isFar ? -2.5 : 2.5) : (lr * (isF ? 10.5 : 11.5));
            const sy = shoulderY + 3;
            const hx = cxp !== undefined ? cxp : (isSide ? (sx + swing * sideSign) : (sx + lr * 2.2));
            const hy = cyp !== undefined ? cyp : (isSide ? (sy + 23 - Math.abs(swing) * 0.25) : (sy + 23 + swing * 0.4));
            const ex = (sx + hx) * 0.5 + (isSide ? -sideSign * 2 : lr * 1.8);
            const ey = (sy + hy) * 0.5;
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.strokeStyle = isFar ? (body2Spec.shade || body2Spec.color) : body2Spec.color;
            ctx.lineWidth = armW;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy - 2); ctx.stroke();
            ctx.fillStyle = skinColor; ctx.beginPath(); ctx.arc(hx, hy, isF ? 2.8 : 3.3, 0, Math.PI * 2); ctx.fill();
        };

        if (sitting) { renderLeg(-1, 0, 0); renderLeg(1, 0, 0); }
        else {
            if (isSide && sideSign === 1) { renderLeg(-1, lLeg, lLift); renderLeg(1, rLeg, rLift); }
            else { renderLeg(1, rLeg, rLift); renderLeg(-1, lLeg, lLift); }
        }

        if (body3Spec && body3Spec.style === 'backpack' && !isBack && !lying) {
            ctx.fillStyle = body3Spec.color || '#334155';
            ctx.beginPath(); ctx.roundRect(isSide ? -sideSign * 10 : -9, shoulderY + 3, isSide ? 8 : 18, 22, 4); ctx.fill();
        }

        const torsoH = (hipY - shoulderY) + 4;
        if (isF && !isSide && !lying) {
            // Женский торс: песочные часы, БЕЗ груди
            const waistW = torsoW * 0.72;
            const hipHalf = hipW * 0.5;
            ctx.fillStyle = body2Spec.color;
            ctx.beginPath();
            ctx.moveTo(-torsoW * 0.5, shoulderY);
            ctx.quadraticCurveTo(-waistW * 0.5, (shoulderY + hipY) * 0.5, -hipHalf, hipY);
            ctx.lineTo(hipHalf, hipY);
            ctx.quadraticCurveTo(waistW * 0.5, (shoulderY + hipY) * 0.5, torsoW * 0.5, shoulderY);
            ctx.closePath();
            ctx.fill();
        } else {
            ctx.fillStyle = body1Spec.color || '#f8fafc';
            ctx.beginPath(); ctx.roundRect(-torsoW * 0.5, shoulderY, torsoW, torsoH, 6); ctx.fill();
            ctx.fillStyle = body2Spec.color;
            ctx.beginPath(); ctx.roundRect(-torsoW * 0.5, shoulderY, torsoW, torsoH, 6); ctx.fill();
        }

        if (!isBack && !isSide && !lying) {
            if (body2Spec.style === 'hoodie') {
                ctx.fillStyle = 'rgba(0,0,0,0.28)';
                ctx.beginPath(); ctx.roundRect(-6.5, hipY - 9, 13, 8, 2.5); ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.1;
                ctx.beginPath(); ctx.moveTo(-2.5, shoulderY + 2); ctx.lineTo(-2.5, shoulderY + 10); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(2.5, shoulderY + 2); ctx.lineTo(2.5, shoulderY + 10); ctx.stroke();
            } else if (body2Spec.style === 'suit' || body2Spec.style === 'uniform' || body2Spec.style === 'hospital') {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.moveTo(-4, shoulderY); ctx.lineTo(4, shoulderY); ctx.lineTo(0, shoulderY + 13);
                ctx.closePath(); ctx.fill();
                if (body2Spec.tieColor) {
                    ctx.fillStyle = body2Spec.tieColor;
                    ctx.fillRect(-1.3, shoulderY + 2, 2.6, 12);
                }
            }
        }

        if (body3Spec && body3Spec.style === 'vest') {
            ctx.fillStyle = body3Spec.color || '#0f172a';
            ctx.beginPath(); ctx.roundRect(-torsoW * 0.46, shoulderY + 2, torsoW * 0.92, 18, 3); ctx.fill();
        }

        if (body2Spec.hood && !lying) {
            ctx.fillStyle = body2Spec.shade || '#0b0d11';
            if (isBack) {
                ctx.beginPath(); ctx.ellipse(0, shoulderY + 5, 9.5, 7, 0, 0, Math.PI * 2); ctx.fill();
            } else if (isSide) {
                ctx.beginPath(); ctx.ellipse(-sideSign * 6, shoulderY + 4, 5.5, 6, 0, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.beginPath(); ctx.ellipse(0, shoulderY + 2, 10, 8, 0, Math.PI, 0); ctx.fill();
            }
        }

        ctx.fillStyle = skinDark;
        ctx.fillRect(-neckW * 0.5, headY + 6, neckW, 7);
        const hx = isSide ? sideSign * 1.2 : 0;
        ctx.fillStyle = skinColor;
        ctx.beginPath(); ctx.arc(hx, headY, headR, 0, Math.PI * 2); ctx.fill();

        if (!isBack && !lying) {
            if (isSide) {
                const ex = hx + sideSign * 4.5;
                ctx.fillStyle = '#0f172a';
                ctx.beginPath(); ctx.arc(ex, headY - 0.8, 1.4, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = hairColor;
                ctx.fillRect(ex - 2, headY - 3.6, 3.8, 1.3);
                ctx.strokeStyle = skinDark; ctx.lineWidth = 1.3;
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
                const eyeY = headY - 0.8;
                const eyeR = isF ? 1.9 : 1.8;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(hx - 3.2, eyeY, eyeR, 0, Math.PI * 2);
                ctx.arc(hx + 3.2, eyeY, eyeR, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(hx - 3.2, eyeY, 1.1, 0, Math.PI * 2);
                ctx.arc(hx + 3.2, eyeY, 1.1, 0, Math.PI * 2);
                ctx.fill();
                if (isF) {
                    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 0.8;
                    ctx.beginPath(); ctx.moveTo(hx - 4.5, eyeY - 1.2); ctx.lineTo(hx - 2, eyeY - 1.6); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(hx + 2, eyeY - 1.6); ctx.lineTo(hx + 4.5, eyeY - 1.2); ctx.stroke();
                }
                ctx.fillStyle = hairColor;
                ctx.fillRect(hx - 5.2, headY - 3.8, 3.8, 1.2);
                ctx.fillRect(hx + 1.4, headY - 3.8, 3.8, 1.2);
                ctx.strokeStyle = skinDark; ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(hx, headY - 0.5);
                ctx.lineTo(hx - 0.8, headY + 2.2);
                ctx.lineTo(hx + 0.9, headY + 2.3);
                ctx.stroke();
                ctx.strokeStyle = isF ? '#c2410c' : '#9a5b44';
                ctx.lineWidth = isF ? 1.4 : 1.2;
                ctx.beginPath();
                ctx.moveTo(hx - 2.3, headY + 4.6);
                ctx.lineTo(hx + 2.3, headY + 4.6);
                ctx.stroke();
                if (isF) {
                    ctx.fillStyle = 'rgba(244, 114, 182, 0.22)';
                    ctx.beginPath(); ctx.ellipse(hx - 5.2, headY + 2.8, 2.2, 1.1, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.ellipse(hx + 5.2, headY + 2.8, 2.2, 1.1, 0, 0, Math.PI * 2); ctx.fill();
                }
            }
            if (head2Spec && head2Spec.style === 'glasses') {
                ctx.fillStyle = '#090d16';
                if (isSide) ctx.fillRect(hx + sideSign * 2.5, headY - 2.6, 5.5, 3.2);
                else {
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

        // ВОЛОСЫ — плавные кривые
        ctx.fillStyle = hairColor;
        if (isF) {
            if (hairstyle === 'long') {
                if (isBack) {
                    ctx.beginPath();
                    ctx.moveTo(hx - 10, headY - 2);
                    ctx.bezierCurveTo(hx - 12, headY + 15, hx - 11, headY + 30, hx, headY + 34);
                    ctx.bezierCurveTo(hx + 11, headY + 30, hx + 12, headY + 15, hx + 10, headY - 2);
                    ctx.bezierCurveTo(hx, headY - 12, hx - 10, headY - 2, hx - 10, headY - 2);
                    ctx.fill();
                } else if (isSide) {
                    ctx.beginPath();
                    ctx.moveTo(hx - sideSign * 2, headY - 3);
                    ctx.bezierCurveTo(hx - sideSign * 12, headY + 5, hx - sideSign * 11, headY + 25, hx - sideSign * 4, headY + 20);
                    ctx.bezierCurveTo(hx - sideSign * 5, headY + 5, hx - sideSign * 2, headY - 3, hx - sideSign * 2, headY - 3);
                    ctx.fill();
                } else {
                    ctx.beginPath();
                    ctx.arc(hx, headY - 2.2, 9.2, Math.PI * 0.85, Math.PI * 2.15);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.moveTo(hx - 9, headY - 2);
                    ctx.bezierCurveTo(hx - 11, headY + 12, hx - 9, headY + 22, hx - 5, headY + 18);
                    ctx.bezierCurveTo(hx - 6, headY + 5, hx - 7, headY - 2, hx - 9, headY - 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.moveTo(hx + 9, headY - 2);
                    ctx.bezierCurveTo(hx + 11, headY + 12, hx + 9, headY + 22, hx + 5, headY + 18);
                    ctx.bezierCurveTo(hx + 6, headY + 5, hx + 7, headY - 2, hx + 9, headY - 2);
                    ctx.fill();
                }
            } else if (hairstyle === 'wavy') {
                if (isBack) {
                    ctx.beginPath();
                    ctx.moveTo(hx - 10, headY - 2);
                    for (let i = 0; i <= 8; i++) {
                        const t = i / 8;
                        const wx = hx - 10 + t * 20;
                        const wy = headY + 20 + Math.sin(t * Math.PI * 3) * 3;
                        ctx.lineTo(wx, wy);
                    }
                    ctx.lineTo(hx + 10, headY - 2);
                    ctx.bezierCurveTo(hx, headY - 12, hx - 10, headY - 2, hx - 10, headY - 2);
                    ctx.fill();
                } else {
                    ctx.beginPath();
                    ctx.arc(hx, headY - 2.2, 9.5, Math.PI * 0.8, Math.PI * 2.2);
                    ctx.fill();
                    for (let s = -1; s <= 1; s += 2) {
                        ctx.beginPath();
                        ctx.moveTo(hx + s * 8, headY - 2);
                        ctx.bezierCurveTo(hx + s * 13, headY + 8, hx + s * 10, headY + 18, hx + s * 9, headY + 24);
                        ctx.bezierCurveTo(hx + s * 7, headY + 15, hx + s * 7, headY - 2, hx + s * 8, headY - 2);
                        ctx.fill();
                    }
                }
            } else if (hairstyle === 'bun') {
                ctx.beginPath();
                ctx.arc(hx, headY - 2.2, 9.0, Math.PI, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(hx, headY - 14, 7.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#dc2626';
                ctx.fillRect(hx - 7.5, headY - 11, 15, 2);
            } else if (hairstyle === 'ponytail') {
                ctx.beginPath();
                ctx.arc(hx, headY - 2.2, 9.0, Math.PI, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#dc2626';
                ctx.fillRect(hx - 7, headY - 10, 14, 2);
                ctx.fillStyle = hairColor;
                ctx.beginPath();
                ctx.moveTo(hx - 4, headY - 10);
                ctx.bezierCurveTo(hx + (isBack ? 0 : sideSign * 8), headY + 5, hx + (isBack ? 6 : sideSign * 12), headY + 22, hx + 4, headY - 10);
                ctx.fill();
            } else if (hairstyle === 'braid') {
                ctx.beginPath();
                ctx.arc(hx, headY - 2.2, 9.0, Math.PI, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#dc2626';
                ctx.fillRect(hx - 7, headY - 10, 14, 2);
                ctx.fillStyle = hairColor;
                for (let i = 0; i < 5; i++) {
                    const by = headY - 8 + i * 6;
                    const bw = 5 - i * 0.5;
                    const offset = (i % 2 === 0 ? 1 : -1) * 2;
                    ctx.beginPath();
                    ctx.ellipse(hx + offset, by, bw, 3.5, 0, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.fillStyle = '#dc2626';
                ctx.fillRect(hx - 3, headY + 22, 6, 2);
            } else {
                ctx.beginPath();
                ctx.arc(hx, headY - 2.2, 9.2, Math.PI * 0.85, Math.PI * 2.15);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(hx - 9, headY - 2);
                ctx.bezierCurveTo(hx - 10, headY + 8, hx - 8, headY + 12, hx - 5, headY + 8);
                ctx.bezierCurveTo(hx - 6, headY + 2, hx - 7, headY - 2, hx - 9, headY - 2);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(hx + 9, headY - 2);
                ctx.bezierCurveTo(hx + 10, headY + 8, hx + 8, headY + 12, hx + 5, headY + 8);
                ctx.bezierCurveTo(hx + 6, headY + 2, hx + 7, headY - 2, hx + 9, headY - 2);
                ctx.fill();
            }
        } else {
            if (isBack || lying) { ctx.beginPath(); ctx.arc(hx, headY - 0.8, 9.1, 0, Math.PI * 2); ctx.fill(); }
            else if (isSide) { ctx.beginPath(); ctx.arc(hx - sideSign * 1.0, headY - 1.5, 9.0, Math.PI * 0.65, Math.PI * 2.15); ctx.closePath(); ctx.fill(); }
            else { ctx.beginPath(); ctx.arc(hx, headY - 2.2, 9.0, Math.PI, Math.PI * 2); ctx.lineTo(hx + 8.8, headY - 1.5); ctx.bezierCurveTo(hx, headY - 5.2, hx - 8.8, headY - 1.5, hx, headY - 2.2); ctx.fill(); }
        }

        if (head1Spec && !lying) {
            ctx.fillStyle = head1Spec.color || '#1e3a8a';
            if (head1Spec.style === 'peaked_cap') {
                ctx.beginPath(); ctx.ellipse(hx, headY - 9.2, 11.2, 4.4, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = head1Spec.bandColor || '#dc2626'; ctx.fillRect(hx - 8.5, headY - 8.2, 17, 2.4);
                if (!isBack) { ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.ellipse(hx + (isSide ? sideSign * 4.5 : 0), headY - 6.0, isSide ? 7 : 8.5, 2.2, 0, 0, Math.PI); ctx.fill(); }
            } else if (head1Spec.style === 'cap') {
                ctx.beginPath(); ctx.arc(hx, headY - 5.2, 9.1, Math.PI, Math.PI * 2); ctx.fill();
                if (!isBack) ctx.fillRect(hx + (isSide ? 0 : -7), headY - 6.2, isSide ? sideSign * 12 : 14, 2.2);
            } else if (head1Spec.style === 'beanie') {
                ctx.beginPath(); ctx.arc(hx, headY - 4.5, 9.3, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
            }
        }

        if (isSide) {
            renderArm(-sideSign, sideSign === 1 ? lArm : rArm, true, lArmX, lArmY);
            renderArm(sideSign, sideSign === 1 ? rArm : lArm, false, rArmX, rArmY);
        } else {
            renderArm(-1, lArm, false, lArmX, lArmY);
            renderArm(1, rArm, false, rArmX, rArmY);
        }

        if (cuffed) {
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(-13, headY - 14, 4.5, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(13, headY - 14, 4.5, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(-8, headY - 14); ctx.lineTo(8, headY - 14); ctx.stroke();
        }
        if (animState === 'kpc') {
            ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(-14, shoulderY + 6, 28, 18, 2); ctx.fill();
            ctx.fillStyle = '#38bdf8'; ctx.fillRect(-12, shoulderY + 8, 24, 14);
        }
        if (animState === 'show_doc') {
            ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.roundRect(-11, shoulderY + 4, 22, 26, 2); ctx.fill();
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(-7, shoulderY + 10); ctx.lineTo(7, shoulderY + 10); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-7, shoulderY + 15); ctx.lineTo(5, shoulderY + 15); ctx.stroke();
            ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, shoulderY + 24, 3.5, 0, Math.PI * 2); ctx.fill();
        }
        if (animState === 'kiss') {
            ctx.fillStyle = '#f472b6'; ctx.font = 'bold 14px Arial'; ctx.textAlign = 'center';
            ctx.fillText('♥', 0, headY - 16 - Math.sin(phase * 4) * 3);
        }
        if (animState === 'sleep') {
            ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center';
            ctx.fillText('Z', 14, headY - 12); ctx.fillText('z', 22, headY - 20); ctx.fillText('z', 30, headY - 28);
        }
        if (animState === 'salute') {
            ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center';
            ctx.fillText('🫡', 0, headY - 18);
        }
        if (animState === 'handshake') {
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath(); ctx.arc(20, shoulderY + 18, 4, 0, Math.PI * 2); ctx.fill();
        }

        ctx.restore();
    }
};

const AnimationSystem = {
    active: null,
    catalog: {
        idle: { name: 'Стойка смирно', duration: 0, loop: true },
        dance: { name: 'Танец', duration: 8, loop: false },
        lie: { name: 'Лежать', duration: 0, loop: true },
        sleep: { name: 'Спать', duration: 0, loop: true },
        sit: { name: 'Сидеть', duration: 0, loop: true },
        salute: { name: 'Воинское приветствие', duration: 1.6, loop: false },
        wave: { name: 'Помахать рукой', duration: 1.4, loop: false },
        clap: { name: 'Хлопать', duration: 2.2, loop: false },
        think: { name: 'Задуматься', duration: 2.6, loop: false },
        point: { name: 'Указать', duration: 1.2, loop: false },
        surrender: { name: 'Руки вверх', duration: 0, loop: true },
        handshake: { name: 'Рукопожатие', duration: 1.6, loop: false, needsTarget: true },
        kiss: { name: 'Поцеловать', duration: 2.4, loop: false, needsTarget: true },
        kpc: { name: 'КПК (планшет)', duration: 2.4, loop: false },
        show_doc: { name: 'Показать документ', duration: 1.8, loop: false },
        frisk: { name: 'Обыск', duration: 3.5, loop: false, needsTarget: true },
        handcuff: { name: 'Надеть наручники', duration: 2.0, loop: false, needsTarget: true }
    },
    start(id, target) {
        if (!this.catalog[id]) return;
        if (this.active && this.active.id === id) { this.stop(); return; }
        this.active = { id, config: this.catalog[id], target: target || null, elapsed: 0 };
    },
    stop() { this.active = null; },
    update(dt) {
        if (!this.active) return;
        this.active.elapsed += dt;
        const c = this.active.config;
        if (c.duration > 0 && this.active.elapsed >= c.duration) {
            if (c.loop) this.active.elapsed = 0; else this.active = null;
        }
    },
    getState() { return this.active ? this.active.id : null; },
    getProgress() { return this.active && this.active.config.duration > 0 ? this.active.elapsed / this.active.config.duration : 0; },
    getTarget() { return this.active ? this.active.target : null; }
};

const BotAI = {
    _dirVec(d) {
        const m = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0], down_left: [-0.7, 0.7], down_right: [0.7, 0.7], up_left: [-0.7, -0.7], up_right: [0.7, -0.7] };
        return m[d] || [0, 1];
    },
    _ensureState(b) {
        if (!b.patrolState) b.patrolState = { tx: b.x, ty: b.y, wait: 0, isWait: false, speed: 55 + Math.random() * 35 };
        if (typeof b.animPhase !== 'number') b.animPhase = Math.random() * 6;
    },
    tick(dt) {
        if (typeof BotManager === 'undefined' || !Array.isArray(BotManager.bots)) return;
        const P = PlayerManager;
        for (const b of BotManager.bots) {
            this._ensureState(b);
            if (b.isDead) { b.state = 'idle'; b.speedNorm = 0; continue; }
            let tx = null, ty = null, walk = false;
            if (b.isEscorted) {
                const v = this._dirVec(P.dir);
                tx = P.x - v[0] * 40; ty = P.y - v[1] * 40; walk = true;
            } else if (b.patrol && !b.isCuffed) {
                const ps = b.patrolState;
                if (ps.isWait) { ps.wait -= dt; if (ps.wait <= 0) { ps.isWait = false; ps.tx = 120 + Math.random() * 1126; ps.ty = 330 + Math.random() * 360; } }
                else {
                    const d = Math.hypot(ps.tx - b.x, ps.ty - b.y);
                    if (d < 18) { ps.isWait = true; ps.wait = 2 + Math.random() * 3; }
                    else { tx = ps.tx; ty = ps.ty; walk = true; }
                }
            }
            if (tx !== null && walk) {
                const dx = tx - b.x, dy = ty - b.y, dd = Math.hypot(dx, dy) || 1;
                const sp = b.isEscorted ? 175 : b.patrolState.speed;
                b.x += (dx / dd) * sp * dt; b.y += (dy / dd) * sp * 0.78 * dt;
                b.x = Math.max(60, Math.min(1306, b.x)); b.y = Math.max(310, Math.min(730, b.y));
                if (dy < -0.35 && dx < -0.35) b.dir = 'up_left'; else if (dy < -0.35 && dx > 0.35) b.dir = 'up_right';
                else if (dy > 0.35 && dx < -0.35) b.dir = 'down_left'; else if (dy > 0.35 && dx > 0.35) b.dir = 'down_right';
                else if (dy < -0.5) b.dir = 'up'; else if (dy > 0.5) b.dir = 'down'; else if (dx < -0.5) b.dir = 'left'; else if (dx > 0.5) b.dir = 'right';
                b.state = 'walk'; b.speedNorm = 0.85; b.animPhase += dt * 9;
            } else {
                b.state = 'idle'; b.speedNorm = 0; b.animPhase += dt * 2;
            }
        }
    },
    drawAll(ctx) {
        if (typeof BotManager === 'undefined' || !Array.isArray(BotManager.bots)) return;
        const sorted = [...BotManager.bots].sort((a, b) => a.y - b.y);
        for (const b of sorted) this._drawBot(ctx, b);
    },
    _drawBot(ctx, b) {
        let eq = null;
        if (b.factionId) eq = PlayerManager.buildFactionUniformEquipment(b.factionId, b.uniformId || 'default');
        else if (b.visualStyle) eq = b.visualStyle;
        else eq = { head_1: null, head_2: null, body_1: { color: '#f1f5f9', style: 'tshirt', sleeve: 'short' }, body_2: { color: '#1e293b', shade: '#0f172a', style: 'hoodie', hood: true, sleeve: 'long' }, body_3: null, legs: { color: '#111827', shade: '#030712', style: 'jeans' }, shoes: { color: '#1f2937', sole: '#e2e8f0', style: 'sneakers' } };
        const skin = (b.appearance && b.appearance.skinColor) || '#f1c29b';
        const hair = (b.appearance && b.appearance.hairColor) || '#292524';
        const gender = (b.appearance && b.appearance.gender) || 'male';
        const hairstyle = (b.appearance && b.appearance.hairstyle) || (gender === 'female' ? 'long' : 'short');
        let animState = null;
        if (b.isDead) animState = 'lie';
        else if (b.isCuffed) animState = 'surrender';
        CharacterRenderer.drawHumanoid(ctx, {
            x: b.x, y: b.y, z: 0, dir: b.dir || 'down', phase: b.animPhase || 0, speedNorm: b.state === 'walk' ? 0.85 : 0,
            scale: 1.44, equipment: eq, skinColor: skin, skinShadow: skin, hairColor: hair,
            animState: animState, cuffed: b.isCuffed && !b.isDead,
            gender: gender, hairstyle: hairstyle
        });
        const sel = (typeof BotManager !== 'undefined' && BotManager.selectedBotId === b.id);
        if (sel) { ctx.save(); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(b.x, b.y + 3, 28, 11, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        const topY = b.isDead ? (b.y - 30) : (b.y - 128);
        ctx.save(); ctx.font = '700 13px "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'center';
        let label = b.fullName + ' [' + b.id + ']';
        if (b.isDead) label += ' (Без сознания)';
        else if (b.isCuffed) label += ' (Скован)';
        else if (b.factionId && typeof FactionData !== 'undefined') { const f = FactionData.getFaction(b.factionId); if (f) label = (b.tag ? '[' + b.tag + '] ' : '') + label + ' • ' + f.shortName; }
        ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillText(label, b.x + 1, topY + 1);
        ctx.fillStyle = b.isDead ? '#f87171' : (sel ? '#38bdf8' : '#e2e8f0'); ctx.fillText(label, b.x, topY);
        if (b.hp < 100 && !b.isDead) { const bw = 54; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(b.x - bw * 0.5, topY - 14, bw, 6); ctx.fillStyle = b.hp > 40 ? '#22c55e' : '#ef4444'; ctx.fillRect(b.x - bw * 0.5 + 1, topY - 13, (bw - 2) * (b.hp / 100), 4); }
        ctx.restore();
    }
};

const BotSetManager = {
    mode: 'idle', selectedBot: null, offX: 0, offY: 0, bannerTimer: 0,
    enter() {
        if (typeof BotManager === 'undefined' || BotManager.bots.length === 0) { HudManager._addSystemMessage('[BotSet] Нет ботов. Создайте: /bot Имя Фамилия', '#f87171'); return; }
        this.mode = 'selecting'; this.bannerTimer = 20;
        HudManager._addSystemMessage('[BotSet] Кликните по боту, затем зажмите ЛКМ для перемещения.', '#38bdf8');
    },
    cancel() { this.mode = 'idle'; this.selectedBot = null; },
    update(dt) { if (this.bannerTimer > 0) { this.bannerTimer -= dt; if (this.bannerTimer <= 0 && this.mode === 'selecting') this.mode = 'idle'; } },
    renderBanner(ctx) {
        if (this.mode !== 'selecting' && this.mode !== 'dragging') return;
        const w = 1366, h = 768, gh = 155;
        const gr = ctx.createLinearGradient(0, h - gh, 0, h);
        gr.addColorStop(0, 'rgba(15,65,165,0)'); gr.addColorStop(0.45, 'rgba(22,88,215,0.58)'); gr.addColorStop(1, 'rgba(18,72,195,0.88)');
        ctx.fillStyle = gr; ctx.fillRect(0, h - gh, w, gh);
        ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
        ctx.fillText('ВЫБЕРИТЕ БОТА ДЛЯ НАСТРОЙКИ', w * 0.5, h - 54);
        ctx.font = '600 14px "Segoe UI", Arial, sans-serif'; ctx.fillStyle = 'rgba(224,242,254,0.92)';
        ctx.fillText(this.mode === 'dragging' ? 'Зажмите ЛКМ для перемещения | ESC — отмена' : 'Кликните по боту | ESC — отмена', w * 0.5, h - 28);
    },
    _find(mx, my) { if (typeof BotManager === 'undefined') return null; for (const b of BotManager.bots) if (Math.abs(mx - b.x) < 35 && Math.abs(my - (b.y - 40)) < 70) return b; return null; },
    _bind() {
        const wait = () => {
            if (typeof Renderer === 'undefined' || !Renderer.canvas) { setTimeout(wait, 30); return; }
            const cv = Renderer.canvas;
            const toXY = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (1366 / r.width), y: (e.clientY - r.top) * (768 / r.height) }; };
            cv.addEventListener('mousedown', (e) => {
                if (e.button !== 0 || (this.mode !== 'selecting' && this.mode !== 'dragging')) return;
                const p = toXY(e);
                if (this.mode === 'selecting') { const b = this._find(p.x, p.y); if (b) { this.selectedBot = b; this.mode = 'dragging'; this.offX = p.x - b.x; this.offY = p.y - b.y; HudManager._addSystemMessage('[BotSet] Бот: ' + b.fullName + '. Тащите ЛКМ.', '#38bdf8'); } }
            });
            cv.addEventListener('mousemove', (e) => {
                if (this.mode !== 'dragging' || !this.selectedBot) return;
                const p = toXY(e);
                this.selectedBot.x = Math.max(60, Math.min(1306, p.x - this.offX));
                this.selectedBot.y = Math.max(310, Math.min(730, p.y - this.offY));
            });
            window.addEventListener('mouseup', () => { if (this.mode === 'dragging') { this.mode = 'editing'; this._openModal(); } });
            window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (this.mode === 'selecting' || this.mode === 'dragging')) this.cancel(); });
        };
        wait();
    },
    _openModal() {
        const b = this.selectedBot; if (!b) { this.mode = 'idle'; return; }
        const ov = document.createElement('div');
        ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:9999;display:flex;align-items:center;justify-content:center;font-family:"Segoe UI",Arial,sans-serif;';
        const gender = (b.appearance && b.appearance.gender) || 'male';
        const hairstyle = (b.appearance && b.appearance.hairstyle) || (gender === 'female' ? 'long' : 'short');
        const fields = [
            ['fullName', 'Имя', 'text', b.fullName], ['age', 'Возраст', 'number', b.age], ['hp', 'HP', 'number', b.hp],
            ['gender', 'Пол (male/female)', 'text', gender],
            ['hairstyle', 'Прическа (short/long/wavy/bun/ponytail/braid)', 'text', hairstyle],
            ['wantedLevel', 'Розыск 0-10', 'number', b.wantedLevel || 0], ['wantedReason', 'Причина розыска', 'text', b.wantedReason || ''],
            ['factionId', 'Фракция (government/mvd/fsb/army/hospital/пусто)', 'text', b.factionId || ''],
            ['rank', 'Ранг 0-10', 'number', b.rank || 0], ['tag', 'Тэг', 'text', b.tag || ''], ['department', 'Отдел', 'text', b.department || ''],
            ['patrol', 'Патрулирует (true/false)', 'text', String(!!b.patrol)],
            ['hairColor', 'Цвет волос hex', 'text', (b.appearance && b.appearance.hairColor) || '#292524'],
            ['skinColor', 'Цвет кожи hex', 'text', (b.appearance && b.appearance.skinColor) || '#f1c29b'],
            ['topColor', 'Цвет верха hex', 'text', (b.appearance && b.appearance.top && b.appearance.top.color) || '#1e293b'],
            ['legColor', 'Цвет низа hex', 'text', (b.appearance && b.appearance.leg && b.appearance.leg.color) || '#111827'],
            ['hasCap', 'Кепка true/false', 'text', String(b.appearance && b.appearance.hasCap)],
            ['hasGlasses', 'Очки true/false', 'text', String(b.appearance && b.appearance.hasGlasses)]
        ];
        let rows = fields.map(f => '<div style="margin-bottom:8px;"><div style="font-size:11px;color:#cbd5e1;margin-bottom:2px;">' + f[1] + '</div><input data-k="' + f[0] + '" type="' + f[2] + '" value="' + f[3] + '" style="width:100%;padding:6px 9px;border-radius:6px;border:1px solid rgba(255,255,255,0.18);background:#0f172a;color:#fff;font-size:13px;outline:none;box-sizing:border-box;"></div>').join('');
        const panel = document.createElement('div');
        panel.style.cssText = 'width:520px;max-width:92vw;max-height:90vh;overflow-y:auto;background:linear-gradient(180deg,#1e293b,#0f172a);border:1px solid rgba(255,255,255,0.15);border-radius:14px;padding:20px;color:#f8fafc;';
        panel.innerHTML = '<div style="font-size:19px;font-weight:800;margin-bottom:4px;">Настройка: ' + b.fullName + '</div><div style="font-size:12px;color:#94a3b8;margin-bottom:14px;">ID ' + b.id + ' • ' + Math.round(b.x) + ',' + Math.round(b.y) + '</div>' + rows +
            '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px;"><button id="vl-bs-cancel" style="padding:8px 16px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(30,41,59,0.8);color:#e2e8f0;cursor:pointer;">Отмена</button><button id="vl-bs-apply" style="padding:8px 18px;border-radius:8px;border:none;background:#22c55e;color:#052e16;font-weight:800;cursor:pointer;">Применить</button></div>';
        ov.appendChild(panel); document.body.appendChild(ov);
        ov.onclick = (e) => { if (e.target === ov) { ov.remove(); this.mode = 'idle'; } };
        panel.querySelector('#vl-bs-cancel').onclick = () => { ov.remove(); this.mode = 'idle'; };
        panel.querySelector('#vl-bs-apply').onclick = () => {
            const d = {}; panel.querySelectorAll('input').forEach(i => d[i.dataset.k] = i.value);
            b.fullName = d.fullName || b.fullName; b.age = parseInt(d.age) || b.age; b.hp = parseInt(d.hp) || b.hp;
            b.wantedLevel = Math.max(0, Math.min(10, parseInt(d.wantedLevel) || 0)); b.wantedReason = d.wantedReason || '';
            b.factionId = d.factionId || null; b.rank = parseInt(d.rank) || 0; b.tag = d.tag || ''; b.department = d.department || ''; b.patrol = d.patrol === 'true';
            b.appearance = b.appearance || {}; b.appearance.gender = d.gender || 'male'; b.appearance.hairstyle = d.hairstyle || (b.appearance.gender === 'female' ? 'long' : 'short');
            b.appearance.hairColor = d.hairColor; b.appearance.skinColor = d.skinColor; b.appearance.hasCap = d.hasCap === 'true'; b.appearance.hasGlasses = d.hasGlasses === 'true';
            b.appearance.top = b.appearance.top || {}; b.appearance.top.color = d.topColor; b.appearance.top.style = 'hoodie'; b.appearance.top.shade = d.topColor; b.appearance.top.hood = true; b.appearance.top.sleeve = 'long';
            b.appearance.leg = b.appearance.leg || {}; b.appearance.leg.color = d.legColor; b.appearance.leg.style = 'jeans'; b.appearance.leg.shade = d.legColor;
            if (!b.factionId) b.visualStyle = { head_1: b.appearance.hasCap ? { color: '#18181b', style: 'cap' } : null, head_2: b.appearance.hasGlasses ? { style: 'glasses' } : null, body_1: { color: '#f1f5f9', style: 'tshirt', sleeve: 'short' }, body_2: b.appearance.top, body_3: null, legs: b.appearance.leg, shoes: { color: '#1f2937', sole: '#e2e8f0', style: 'sneakers' } };
            ov.remove(); this.mode = 'idle'; HudManager._addSystemMessage('[BotSet] Настройки ' + b.fullName + ' применены.', '#4ade80');
        };
    }
};
BotSetManager._bind();

const PlayerManager = {
    x: 683, y: 635, z: 0, vz: 0, dir: 'down', phase: 0, speedNorm: 0,
    isCrouch: false, isRunning: false, showNick: true,
    _initialized: false, _prevSpace: false,
    tiredness: 0, mood: 80, sleepDebt: 0, isSleeping: false, lastActiveTime: Date.now(),
    equipment: {
        head_1: null, head_2: null,
        body_1: { color: '#f8fafc', style: 'tshirt', sleeve: 'short' },
        body_2: { color: '#181b22', shade: '#0f1116', style: 'hoodie', hood: true, sleeve: 'long' },
        body_3: null,
        legs: { color: '#1e2430', shade: '#131720', style: 'jeans' },
        shoes: { color: '#111827', sole: '#f8fafc', style: 'sneakers' }
    },
    init() { if (this._initialized) return; this._initialized = true; this._hookAll(); },
    _isInputFocused() {
        const el = document.activeElement;
        if (!el) return false;
        const t = el.tagName;
        return (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || el.isContentEditable);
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
    jump() {
        if (this.z > 0.5) return;
        if (this.tiredness > 92) return;
        this.vz = 7.8; this.lastActiveTime = Date.now(); this.tiredness = Math.min(100, this.tiredness + 6);
    },
    _checkCollision(nx, ny, z) {
        if (nx < 45 || nx > 1320 || ny < 295 || ny > 745) return true;
        const fdx = nx - 683, fdy = (ny - 488) * 1.55;
        if (Math.hypot(fdx, fdy) < 92 && z < 24) return true;
        if (typeof VehicleManager !== 'undefined' && Array.isArray(VehicleManager.spawnedVehicles)) {
            for (const v of VehicleManager.spawnedVehicles) {
                const hw = (v.width || 135) * 0.42, hh = (v.height || 54) * 0.34;
                if (Math.abs(nx - v.x) < hw && Math.abs(ny - v.y) < hh && z < 28) return true;
            }
        }
        return false;
    },
    update(dt) {
        const k = window.__VL_KEYS || {};
        const blocked = this._isModalBlocking();
        let vx = 0, vy = 0;
        const spaceNow = Boolean(k.Space);
        const spaceJust = spaceNow && !this._prevSpace;
        this._prevSpace = spaceNow;
        if (!blocked) {
            if (k.KeyW || k.ArrowUp) vy -= 1;
            if (k.KeyS || k.ArrowDown) vy += 1;
            if (k.KeyA || k.ArrowLeft) vx -= 1;
            if (k.KeyD || k.ArrowRight) vx += 1;
            if (spaceJust) this.jump();
        }
        const moving = (vx !== 0 || vy !== 0);
        if (moving) {
            const len = Math.hypot(vx, vy); vx /= len; vy /= len;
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
        const wantSprint = !blocked && Boolean(k.ControlLeft || k.ControlRight);
        this.isCrouch = wantCrouch && this.z <= 0.5;
        this.isRunning = moving && wantSprint && !this.isCrouch && this.tiredness < 95;
        let moveSpeed = 185;
        if (this.isCrouch) moveSpeed = 90; else if (this.isRunning) moveSpeed = 305;
        if (this.tiredness > 70) moveSpeed *= 0.7; else if (this.tiredness > 50) moveSpeed *= 0.85;
        if (moving) {
            const sx = vx * moveSpeed * dt, sy = vy * moveSpeed * 0.78 * dt;
            if (!this._checkCollision(this.x + sx, this.y, this.z)) this.x += sx;
            if (!this._checkCollision(this.x, this.y + sy, this.z)) this.y += sy;
            this.speedNorm = Math.min(1, this.speedNorm + dt * 7);
            this.phase += dt * (this.isRunning ? 13.5 : (this.isCrouch ? 6.2 : 8.8));
        } else {
            this.speedNorm = Math.max(0, this.speedNorm - dt * 8);
            this.phase += dt * 2.2;
        }
        if (this.z > 0 || this.vz !== 0) { this.z += this.vz; this.vz -= 24 * dt; if (this.z <= 0) { this.z = 0; this.vz = 0; } }
        this._updateTiredness(dt, moving);
        if (typeof HudManager !== 'undefined' && HudManager.setStamina && HudManager.setHunger) {
            HudManager.setStamina(100 - this.tiredness); HudManager.setHunger(this.mood);
        }
    },
    _updateTiredness(dt, moving) {
        if (this.isRunning) this.tiredness += 2.5 * dt;
        else if (moving && this.speedNorm > 0.1) this.tiredness += 0.4 * dt;
        if (this.z > 0.5) this.tiredness += 1.8 * dt;
        this.sleepDebt += dt * 0.02;
        if (this.tiredness > 50) this.mood -= 0.8 * dt; else if (this.tiredness < 20) this.mood += 0.3 * dt;
        if (this.isSleeping) { this.tiredness = Math.max(0, this.tiredness - 8 * dt); this.sleepDebt = Math.max(0, this.sleepDebt - 0.5 * dt); this.mood = Math.min(100, this.mood + 1.5 * dt); }
        else if (!moving && this.z < 0.5) this.tiredness = Math.max(0, this.tiredness - 0.1 * dt);
        this.tiredness = Math.max(0, Math.min(100, this.tiredness));
        this.mood = Math.max(0, Math.min(100, this.mood));
    },
    restoreFromFood(a) { this.tiredness = Math.max(0, this.tiredness - a); this.mood = Math.min(100, this.mood + a * 0.5); },
    restoreFromCaffeine(a) { this.tiredness = Math.max(0, this.tiredness - a); this.mood = Math.min(100, this.mood + a * 0.3); },
    sleep() { this.tiredness = Math.max(0, this.tiredness - 50); this.sleepDebt = Math.max(0, this.sleepDebt - 8); this.mood = Math.min(100, this.mood + 30); if (typeof HudManager !== 'undefined') HudManager._addSystemMessage('* Вы поспали (+50 бодрости)', '#86efac'); },
    getActiveRenderEquipment() {
        const m = (typeof RadialMenu !== 'undefined') ? RadialMenu.playerMembership : null;
        if (m && m.factionId) return this.buildFactionUniformEquipment(m.factionId, m.uniformId);
        return this.equipment;
    },
    buildFactionUniformEquipment(factionId, uniformId) {
        if (factionId === 'hospital') return { head_1: null, head_2: null, body_1: { color: '#bae6fd', style: 'tshirt', sleeve: 'short' }, body_2: { color: '#f8fafc', shade: '#cbd5e1', style: 'hospital', hood: false, tieColor: '#0284c7', sleeve: 'long' }, body_3: null, legs: { color: '#e2e8f0', shade: '#94a3b8', style: 'pants' }, shoes: { color: '#f8fafc', sole: '#94a3b8', style: 'sneakers' } };
        if (factionId === 'mvd') return { head_1: { color: '#172554', bandColor: '#dc2626', style: 'peaked_cap' }, head_2: null, body_1: { color: '#e0f2fe', style: 'tshirt', sleeve: 'short' }, body_2: { color: '#172554', shade: '#0f172a', style: 'uniform', hood: false, tieColor: '#991b1b', sleeve: 'long' }, body_3: (uniformId && uniformId.includes('omon')) ? { color: '#111827', style: 'vest' } : null, legs: { color: '#172554', shade: '#0f172a', stripe: '#dc2626', style: 'pants' }, shoes: { color: '#090d16', sole: '#1e293b', style: 'boots' } };
        if (factionId === 'fsb') return { head_1: { color: '#111827', style: 'beanie' }, head_2: { color: '#090d16', style: 'mask' }, body_1: { color: '#1f2937', style: 'tshirt', sleeve: 'short' }, body_2: { color: '#111827', shade: '#030712', style: 'uniform', hood: false, sleeve: 'long' }, body_3: { color: '#090d16', style: 'vest' }, legs: { color: '#111827', shade: '#030712', style: 'pants' }, shoes: { color: '#030712', sole: '#1f2937', style: 'boots' } };
        if (factionId === 'army' || factionId === 'fsin') return { head_1: { color: '#365314', bandColor: '#1a2e05', style: 'peaked_cap' }, head_2: null, body_1: { color: '#4d7c0f', style: 'tshirt', sleeve: 'short' }, body_2: { color: '#3f6212', shade: '#1a2e05', style: 'uniform', hood: false, sleeve: 'long' }, body_3: null, legs: { color: '#365314', shade: '#1a2e05', style: 'pants' }, shoes: { color: '#1c1917', sole: '#0c0a09', style: 'boots' } };
        return { head_1: null, head_2: null, body_1: { color: '#ffffff', style: 'tshirt', sleeve: 'short' }, body_2: { color: '#1e293b', shade: '#0f172a', style: 'suit', hood: false, tieColor: '#1d4ed8', sleeve: 'long' }, body_3: null, legs: { color: '#1e293b', shade: '#0f172a', style: 'pants' }, shoes: { color: '#090d16', sole: '#334155', style: 'shoes' } };
    },
    drawPlayer(ctx) {
        const eq = this.getActiveRenderEquipment();
        const st = AnimationSystem.getState();
        const tg = AnimationSystem.getTarget();
        CharacterRenderer.drawHumanoid(ctx, {
            x: this.x, y: this.y, z: this.z, dir: this.dir, phase: this.phase, speedNorm: this.speedNorm,
            isCrouch: this.isCrouch, isRunning: this.isRunning, scale: 1.48, equipment: eq,
            skinColor: '#f1c29b', skinShadow: '#d49a6a', hairColor: '#261a12',
            animState: st, animProgress: AnimationSystem.getProgress(),
            targetX: tg ? tg.x : undefined, targetY: tg ? tg.y : undefined
        });
        if (this.showNick && typeof HudManager !== 'undefined') {
            const topY = this.y - this.z - (this.isCrouch ? 114 : 132);
            ctx.save(); ctx.font = '700 13.5px "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'center';
            const nick = HudManager.playerState.name + ' [1]';
            ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillText(nick, this.x + 1, topY + 1);
            ctx.fillStyle = '#ffffff'; ctx.fillText(nick, this.x, topY); ctx.restore();
        }
    },
    _hookAll() {
        const waitReady = () => {
            if (typeof Renderer === 'undefined' || typeof HudManager === 'undefined' || typeof Game === 'undefined') { setTimeout(waitReady, 20); return; }
            if (typeof HudManager.playerState.hunger !== 'number') HudManager.playerState.hunger = 100;
            if (typeof HudManager.playerState.stamina !== 'number') HudManager.playerState.stamina = 100;
            HudManager.setHunger = function (v) { this.playerState.hunger = Math.max(0, Math.min(100, v)); };
            HudManager.setStamina = function (v) { this.playerState.stamina = Math.max(0, Math.min(100, v)); };

            const origUpdate = Game.update.bind(Game);
            Game.update = function (deltaTime) {
                origUpdate(deltaTime);
                const dt = Math.max(0.001, Math.min((deltaTime || 16) / 1000, 0.05));
                PlayerManager.update(dt);
                AnimationSystem.update(dt);
                BotSetManager.update(dt);
                BotAI.tick(dt);
            };

            const origRadialRender = RadialMenu.render.bind(RadialMenu);
            RadialMenu.render = function (ctx) {
                if (window.__vlFrameDrawn) return;
                window.__vlFrameDrawn = true;
                BotAI.drawAll(ctx);
                PlayerManager.drawPlayer(ctx);
                origRadialRender(ctx);
                PlayerManager._drawGauges(ctx);
            };
            const origRender = Renderer.render.bind(Renderer);
            Renderer.render = function (deltaTime) {
                window.__vlFrameDrawn = false;
                origRender(deltaTime);
            };

            // Хук радиального меню для анимаций
            if (typeof RadialMenu !== 'undefined') {
                const origGetItems = RadialMenu._getMenuItems.bind(RadialMenu);
                RadialMenu._getMenuItems = function (menuName) {
                    if (menuName === 'anims') {
                        return Object.keys(AnimationSystem.catalog).map(key => ({
                            id: 'anim_' + key,
                            label: AnimationSystem.catalog[key].name,
                            icon: 'anim',
                            available: true
                        }));
                    }
                    return origGetItems(menuName);
                };
                const origHandle = RadialMenu._handleSectorSelect.bind(RadialMenu);
                RadialMenu._handleSectorSelect = function (item) {
                    const bot = BotManager.getSelectedBot();
                    if (item.id === 'anims') {
                        this.open('anims');
                        return;
                    }
                    if (item.id && item.id.startsWith('anim_')) {
                        const animId = item.id.replace('anim_', '');
                        const anim = AnimationSystem.catalog[animId];
                        if (anim.needsTarget) {
                            if (!bot) {
                                HudManager._addSystemMessage('[Анимация] Выберите гражданина через «Взаимодействие».', '#f87171');
                                return;
                            }
                            this.close(true);
                            AnimationSystem.start(animId, bot);
                        } else {
                            this.close(true);
                            AnimationSystem.start(animId);
                        }
                        return;
                    }
                    origHandle(item);
                };
            }

            if (HudManager._handleSlashCommand) {
                const prevSlash = HudManager._handleSlashCommand.bind(HudManager);
                HudManager._handleSlashCommand = function (raw) {
                    const parts = raw.trim().split(/\s+/);
                    const cmd = parts[0].toLowerCase();
                    if (cmd === '/anim' || cmd === '/animation') {
                        const id = parts[1];
                        if (id && AnimationSystem.catalog[id]) {
                            if (AnimationSystem.catalog[id].needsTarget) {
                                const bot = BotManager.getSelectedBot();
                                if (!bot) { HudManager._addSystemMessage('[Анимация] Выберите гражданина через «Взаимодействие».', '#f87171'); return; }
                                AnimationSystem.start(id, bot);
                            } else AnimationSystem.start(id);
                            HudManager._addSystemMessage('[Анимация] ' + AnimationSystem.catalog[id].name, '#86efac');
                        } else HudManager._addSystemMessage('[Анимация] Доступны: ' + Object.keys(AnimationSystem.catalog).join(', '), '#94a3b8');
                        return;
                    }
                    if (cmd === '/stopanim') { AnimationSystem.stop(); HudManager._addSystemMessage('[Анимация] Остановлена', '#86efac'); return; }
                    if (cmd === '/sleep') { PlayerManager.sleep(); return; }
                    if (cmd === '/coffee') { PlayerManager.restoreFromCaffeine(15); HudManager._addSystemMessage('[Система] Кофе бодрит (+15)', '#86efac'); return; }
                    if (cmd === '/hunger') { const v = parseFloat(parts[1]); if (!isNaN(v)) { PlayerManager.mood = Math.max(0, Math.min(100, v)); HudManager._addSystemMessage('[Система] Настроение: ' + Math.round(PlayerManager.mood) + '%', '#86efac'); } return; }
                    if (cmd === '/stamina') { const v = parseFloat(parts[1]); if (!isNaN(v)) { PlayerManager.tiredness = Math.max(0, Math.min(100, 100 - v)); HudManager._addSystemMessage('[Система] Бодрость: ' + Math.round(100 - PlayerManager.tiredness) + '%', '#86efac'); } return; }
                    if (cmd === '/revive') { const id = parseInt(parts[1], 10); const bot = BotManager.getBotById(id); if (bot) { bot.hp = 100; bot.isDead = false; HudManager._addSystemMessage('[Медицина] ' + bot.fullName + ' реанимирован.', '#86efac'); } return; }
                    if (cmd === '/nick') { PlayerManager.showNick = !PlayerManager.showNick; return; }
                    if (cmd === '/botset') { BotSetManager.enter(); return; }
                    if (cmd === '/botsetcancel') { BotSetManager.cancel(); return; }
                    prevSlash(raw);
                };
            }
        };
        waitReady();
    },
    _drawGauges(ctx) {
        const radius = 21, colX = 1198, hungerY = 126, staminaY = 182;
        const g = (cx, cy, pct, colorHex, kind) => {
            ctx.save(); ctx.font = '700 15px "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
            ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillText(String(pct), cx - radius - 8, cy + 1);
            ctx.fillStyle = '#ffffff'; ctx.fillText(String(pct), cx - radius - 9, cy);
            ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10,12,16,0.86)'; ctx.fill();
            ctx.lineWidth = 3.2; ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.stroke();
            if (pct > 0) { const sa = -Math.PI / 2, ea = sa + Math.PI * 2 * (pct / 100); ctx.beginPath(); ctx.arc(cx, cy, radius, sa, ea); ctx.strokeStyle = colorHex; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke(); }
            ctx.fillStyle = '#ffffff';
            if (kind === 'hunger') { ctx.beginPath(); ctx.arc(cx, cy - 1, 7, Math.PI, 0); ctx.fill(); ctx.fillRect(cx - 7.5, cy + 0.5, 15, 2.2); ctx.fillRect(cx - 6.5, cy + 4, 13, 2.5); }
            else { ctx.beginPath(); ctx.moveTo(cx + 1.5, cy - 8); ctx.lineTo(cx - 5, cy + 1); ctx.lineTo(cx - 0.5, cy + 1); ctx.lineTo(cx - 2, cy + 8.5); ctx.lineTo(cx + 5.5, cy - 1); ctx.lineTo(cx + 0.8, cy - 1); ctx.closePath(); ctx.fill(); }
            ctx.restore();
        };
        g(colX, hungerY, Math.round(PlayerManager.mood), '#f59e0b', 'hunger');
        g(colX, staminaY, Math.round(100 - PlayerManager.tiredness), '#38bdf8', 'stamina');
    }
};

window.addEventListener('DOMContentLoaded', () => { PlayerManager.init(); });
