// js/patch_v17.js — единый патч: CharacterRenderer с плавными волосами + анимации + рандом + guard инпутов + botset + бодрость
(function() {
    'use strict';

    // ===== 1. НОВЫЙ CharacterRenderer (плавные волосы, без груди, с анимациями) =====
    const CharacterRenderer = {
        _shade(hex, amt) {
            let c = (hex || '#cccccc').replace('#', '');
            if (c.length === 3) c = c.split('').map(x => x + x).join('');
            const num = parseInt(c, 16);
            const r = Math.min(255, Math.max(0, (num >> 16) + amt));
            const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amt));
            const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amt));
            return '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
        },
        _getMetrics(gender) {
            const isF = gender === 'female';
            return {
                isFemale: isF,
                shoulderW: isF ? 22 : 28,
                chestW: isF ? 20 : 25,
                waistW: isF ? 14 : 21,
                hipW: isF ? 23 : 21,
                torsoH: isF ? 31 : 33,
                legW: isF ? 7.6 : 8.8,
                legH: isF ? 31 : 30,
                armW: isF ? 5.6 : 7.0,
                armH: isF ? 26 : 28,
                headRx: isF ? 9.4 : 10.2,
                headRy: isF ? 10.6 : 11.2,
                neckW: isF ? 6.2 : 8.2
            };
        },
        _getAnim(phase, speedNorm, z, isFemale, animState, animProgress, targetX, selfX) {
            const spd = Math.min(1.5, Math.max(0, speedNorm || 0));
            const air = z > 1 ? Math.min(1, z / 35) : 0;
            const s = Math.sin(phase || 0);
            const c = Math.cos(phase || 0);
            if (animState === 'surrender' || animState === 'cuffed') {
                return { swingL: -0.9, swingR: 0.9, armL: -0.95, armR: -0.95, bobY: 0, hipSway: 0, hairWave: 0, customArmL: null, customArmR: null };
            }
            if (animState === 'salute') {
                return { swingL: s * 0.3, swingR: -0.85, armL: s * 0.3, armR: -0.85, bobY: Math.abs(c) * 0.5, hipSway: isFemale ? s * 0.3 : s * 0.1, hairWave: s * 1.5, customArmL: null, customArmR: null };
            }
            if (animState === 'kpc' || animState === 'show_doc') {
                return { swingL: -0.4, swingR: 0.4, armL: -0.5, armR: 0.5, bobY: 0, hipSway: 0, hairWave: 0, customArmL: null, customArmR: null };
            }
            if (animState === 'frisk' && targetX !== undefined) {
                const zones = [-30, 0, 20, 40];
                const zi = Math.min(zones.length - 1, Math.floor(animProgress * zones.length));
                const dirToT = (targetX >= selfX ? 1 : -1);
                return { swingL: 0, swingR: 0, armL: 0, armR: 0, bobY: Math.abs(Math.sin(phase * 2)) * 2, hipSway: 0, hairWave: 0, customArmL: { x: dirToT * 16, y: zones[zi] }, customArmR: { x: dirToT * 22, y: zones[zi] } };
            }
            if (animState === 'handshake' && targetX !== undefined) {
                const dirToT = (targetX >= selfX ? 1 : -1);
                return { swingL: s * 0.3, swingR: 0.6, armL: s * 0.3, armR: 0.6, bobY: Math.abs(c) * 0.8, hipSway: isFemale ? s * 0.4 : s * 0.15, hairWave: s * 1.8, customArmL: null, customArmR: { x: dirToT * 26, y: 20 } };
            }
            if (animState === 'kiss') {
                return { swingL: -0.3, swingR: 0.3, armL: -0.3, armR: 0.3, bobY: 0, hipSway: 0, hairWave: 0, customArmL: null, customArmR: null };
            }
            if (animState === 'wave') {
                return { swingL: s * 0.3, swingR: -0.9 + Math.sin(phase * 6) * 0.3, armL: s * 0.3, armR: -0.9 + Math.sin(phase * 6) * 0.3, bobY: Math.abs(c) * 1.2, hipSway: isFemale ? s * 0.5 : s * 0.2, hairWave: s * 2.0, customArmL: null, customArmR: null };
            }
            if (animState === 'clap') {
                const clap = Math.abs(Math.sin(phase * 8)) * 0.7;
                return { swingL: -clap, swingR: clap, armL: -clap, armR: clap, bobY: Math.abs(Math.sin(phase * 4)) * 1.5, hipSway: 0, hairWave: 0, customArmL: null, customArmR: null };
            }
            if (animState === 'think') {
                return { swingL: s * 0.2, swingR: -0.7, armL: s * 0.2, armR: -0.7, bobY: 0, hipSway: 0, hairWave: 0, customArmL: null, customArmR: null };
            }
            if (animState === 'point' && targetX !== undefined) {
                const dirToT = (targetX >= selfX ? 1 : -1);
                return { swingL: s * 0.2, swingR: 0.8, armL: s * 0.2, armR: 0.8, bobY: 0, hipSway: 0, hairWave: 0, customArmL: null, customArmR: { x: dirToT * 30, y: 10 } };
            }
            if (animState === 'dance') {
                return { swingL: Math.sin(phase * 3) * 0.8, swingR: Math.cos(phase * 3) * 0.8, armL: Math.sin(phase * 3 + 1) * 0.9, armR: Math.cos(phase * 3 + 1) * 0.9, bobY: Math.abs(Math.sin(phase * 2)) * 3, hipSway: isFemale ? Math.sin(phase * 2) * 1.5 : Math.sin(phase * 2) * 0.6, hairWave: Math.sin(phase * 2) * 3, customArmL: null, customArmR: null };
            }
            if (animState === 'sit') {
                return { swingL: 0, swingR: 0, armL: 0, armR: 0, bobY: 0, hipSway: 0, hairWave: 0, customArmL: null, customArmR: null };
            }
            if (animState === 'lie' || animState === 'sleep') {
                return { swingL: 0, swingR: 0, armL: 0, armR: 0, bobY: 0, hipSway: 0, hairWave: 0, customArmL: null, customArmR: null };
            }
            return {
                swingL: air ? -0.45 : s * (0.42 + spd * 0.22),
                swingR: air ? 0.38 : -s * (0.42 + spd * 0.22),
                armL: air ? -0.65 : -s * (0.36 + spd * 0.2),
                armR: air ? -0.55 : s * (0.36 + spd * 0.2),
                bobY: air ? -2 : Math.abs(c) * (1.8 + spd * 1.4),
                hipSway: isFemale && !air ? s * (1.3 + spd * 0.6) : s * 0.35,
                hairWave: s * (2.2 + spd * 2.5) + (air ? 3.5 : 0),
                customArmL: null, customArmR: null
            };
        },
        drawHumanoid(ctx, opts) {
            if (!ctx || !opts) return;
            const {
                x = 0, y = 0, z = 0, dir = 'down', phase = 0, speedNorm = 0,
                scale = 1, equipment = {}, gender = 'male', hairstyle = 'short',
                skinColor = '#f1c29b', hairColor = '#261a12',
                animState = null, animProgress = 0, cuffed = false,
                targetX = undefined, targetY = undefined,
                isCrouch = false, isRunning = false, punchProgress = 0, punchSide = 1
            } = opts;
            const m = this._getMetrics(gender);
            const anim = this._getAnim(phase, speedNorm, z, m.isFemale, animState, animProgress, targetX, x);
            const dirMode = (dir === 'left' || dir === 'right') ? 'side' : dir;
            const flipX = dir === 'left' ? -1 : 1;
            ctx.save();
            ctx.translate(x, y);
            this._drawShadow(ctx, scale, z, m.hipW, animState);
            const lying = (animState === 'lie' || animState === 'sleep');
            if (lying) { ctx.translate(0, 38); ctx.rotate(Math.PI * 0.5); }
            ctx.translate(0, -z);
            ctx.scale(scale * flipX, scale);
            let extraTilt = 0;
            if (animState === 'kiss' && targetX !== undefined) extraTilt = (targetX >= x ? 1 : -1) * 0.22;
            if (animState === 'frisk' && targetX !== undefined) extraTilt = (targetX >= x ? 1 : -1) * 0.30;
            if (extraTilt !== 0) ctx.rotate(extraTilt);
            const crouchOffset = (isCrouch || animState === 'sit') ? 11 : 0;
            if (crouchOffset > 0) ctx.translate(0, crouchOffset * 0.5);
            if (dirMode === 'up') {
                this._drawLegsAndShoes(ctx, m, anim, equipment, skinColor, dirMode, animState);
                this._drawTorso(ctx, m, anim, equipment, skinColor, dirMode, gender, animState);
                this._drawArms(ctx, m, anim, equipment, skinColor, dirMode, animState, animProgress, targetX, x);
                this._drawHeadAndFace(ctx, m, anim, equipment, skinColor, hairColor, hairstyle, dirMode, gender, animState);
                this._drawBackHair(ctx, m, anim, hairColor, hairstyle, dirMode, gender);
            } else if (dirMode === 'down') {
                this._drawBackHair(ctx, m, anim, hairColor, hairstyle, dirMode, gender);
                this._drawLegsAndShoes(ctx, m, anim, equipment, skinColor, dirMode, animState);
                this._drawTorso(ctx, m, anim, equipment, skinColor, dirMode, gender, animState);
                this._drawArms(ctx, m, anim, equipment, skinColor, dirMode, animState, animProgress, targetX, x);
                this._drawHeadAndFace(ctx, m, anim, equipment, skinColor, hairColor, hairstyle, dirMode, gender, animState);
            } else {
                this._drawBackHair(ctx, m, anim, hairColor, hairstyle, dirMode, gender);
                this._drawSideLimb(ctx, m, anim, equipment, skinColor, false, true, animState);
                this._drawSideLimb(ctx, m, anim, equipment, skinColor, false, false, animState);
                this._drawTorso(ctx, m, anim, equipment, skinColor, dirMode, gender, animState);
                this._drawSideLimb(ctx, m, anim, equipment, skinColor, true, false, animState);
                this._drawHeadAndFace(ctx, m, anim, equipment, skinColor, hairColor, hairstyle, dirMode, gender, animState);
                this._drawSideLimb(ctx, m, anim, equipment, skinColor, true, true, animState);
            }
            this._drawOverlays(ctx, m, anim, equipment, skinColor, hairColor, animState, animProgress, cuffed, phase, gender);
            if (punchProgress > 0) this._drawPunch(ctx, m, anim, equipment, skinColor, dir, punchProgress, punchSide);
            ctx.restore();
        },
        _drawShadow(ctx, scale, z, hipW, animState) {
            const shrink = Math.max(0.45, 1 - z / 110);
            ctx.save();
            ctx.fillStyle = 'rgba(10, 14, 22, ' + (0.34 * shrink).toFixed(2) + ')';
            const shadowW = (hipW * 0.65) * scale * shrink;
            const shadowH = 5.2 * scale * shrink;
            if (animState === 'lie' || animState === 'sleep') {
                ctx.beginPath(); ctx.ellipse(0, 0, shadowW * 1.8, shadowH * 0.6, 0, 0, Math.PI * 2);
            } else {
                ctx.beginPath(); ctx.ellipse(0, 0, shadowW, shadowH, 0, 0, Math.PI * 2);
            }
            ctx.fill();
            ctx.restore();
        },
        _drawLegsAndShoes(ctx, m, anim, eq, skin, dirMode, animState) {
            const pantsColor = eq.legs?.color || '#2b3544';
            const shoeColor = eq.shoes?.color || '#1c1f26';
            const soleColor = eq.shoes?.sole || eq.shoes?.soleColor || '#e2e8f0';
            const isHeels = eq.shoes?.style === 'heels';
            const isSkirt = eq.legs?.style === 'skirt';
            const hipBaseY = -m.legH - anim.bobY;
            const spread = m.isFemale ? m.hipW * 0.24 : m.hipW * 0.27;
            if (animState === 'sit') {
                [-1, 1].forEach((side) => {
                    const hipX = side * spread;
                    ctx.save();
                    ctx.fillStyle = this._shade(pantsColor, side === -1 ? -8 : 4);
                    ctx.beginPath();
                    ctx.moveTo(hipX - m.legW * 0.5, hipBaseY);
                    ctx.lineTo(hipX + m.legW * 0.5, hipBaseY);
                    ctx.lineTo(hipX + m.legW * 0.4, hipBaseY + m.legH * 0.5);
                    ctx.lineTo(hipX + m.legW * 0.8, hipBaseY + m.legH * 0.5);
                    ctx.lineTo(hipX + m.legW * 0.8, hipBaseY + m.legH * 0.5 + 8);
                    ctx.lineTo(hipX - m.legW * 0.3, hipBaseY + m.legH * 0.5 + 8);
                    ctx.lineTo(hipX - m.legW * 0.4, hipBaseY + m.legH * 0.5);
                    ctx.lineTo(hipX - m.legW * 0.5, hipBaseY);
                    ctx.closePath();
                    ctx.fill();
                    ctx.fillStyle = shoeColor;
                    ctx.beginPath(); ctx.roundRect(hipX + m.legW * 0.3, hipBaseY + m.legH * 0.5 + 4, m.legW * 1.2, isHeels ? 7 : 5, [2, 2, 1, 1]); ctx.fill();
                    ctx.fillStyle = soleColor;
                    ctx.fillRect(hipX + m.legW * 0.3, hipBaseY + m.legH * 0.5 + (isHeels ? 9 : 8), m.legW * 1.2, 1.5);
                    if (isHeels) { ctx.fillStyle = shoeColor; ctx.fillRect(hipX + m.legW * 0.5, hipBaseY + m.legH * 0.5 + 6, 2, 5); }
                    ctx.restore();
                });
                return;
            }
            [-1, 1].forEach((side) => {
                const sw = side === -1 ? anim.swingL : anim.swingR;
                const lift = Math.max(0, -sw * 5.5);
                const footY = -lift;
                const hipX = side * spread + anim.hipSway * 0.5;
                const kneeX = side * (m.isFemale ? spread * 0.82 : spread * 0.96);
                ctx.save();
                if (isSkirt && m.isFemale) {
                    ctx.fillStyle = this._shade(pantsColor, side === -1 ? -8 : 4);
                    ctx.beginPath();
                    ctx.moveTo(hipX - m.legW * 0.8, hipBaseY);
                    ctx.lineTo(hipX + m.legW * 0.8, hipBaseY);
                    ctx.lineTo(hipX + m.legW * 1.2, hipBaseY + m.legH * 0.6);
                    ctx.lineTo(hipX - m.legW * 1.2, hipBaseY + m.legH * 0.6);
                    ctx.closePath();
                    ctx.fill();
                } else {
                    ctx.fillStyle = this._shade(pantsColor, side === -1 ? -8 : 4);
                    ctx.beginPath();
                    ctx.moveTo(hipX - m.legW * 0.58, hipBaseY);
                    ctx.quadraticCurveTo(kneeX - m.legW * 0.5, hipBaseY + m.legH * 0.5, kneeX - m.legW * 0.42, footY - 4);
                    ctx.lineTo(kneeX + m.legW * 0.42, footY - 4);
                    ctx.quadraticCurveTo(kneeX + m.legW * 0.5, hipBaseY + m.legH * 0.5, hipX + m.legW * 0.58, hipBaseY);
                    ctx.closePath();
                    ctx.fill();
                }
                ctx.fillStyle = shoeColor;
                const shoeW = isHeels ? m.legW * 1.1 : m.legW * 0.96;
                const shoeH = isHeels ? 7 : 5.5;
                ctx.beginPath(); ctx.roundRect(kneeX - shoeW * 0.5, footY - shoeH, shoeW, shoeH, [2, 2, 1, 1]); ctx.fill();
                ctx.fillStyle = soleColor;
                ctx.fillRect(kneeX - shoeW * 0.5, footY - 1.5, shoeW, 1.5);
                if (isHeels) { ctx.fillStyle = shoeColor; ctx.fillRect(kneeX - shoeW * 0.2, footY - 1, 2.5, 5); }
                ctx.restore();
            });
        },
        _drawSideLimb(ctx, m, anim, eq, skin, isFront, isArm, animState) {
            const sw = isFront ? (isArm ? anim.armR : anim.swingR) : (isArm ? anim.armL : anim.swingL);
            const pivotY = isArm ? (-m.legH - m.torsoH + 4 - anim.bobY) : (-m.legH - anim.bobY);
            const len = isArm ? m.armH : m.legH;
            const w = isArm ? m.armW : m.legW * 1.05;
            const baseCol = isArm
                ? (eq.body_2?.sleeve === 'long' ? eq.body_2.color : (eq.body_1?.sleeve === 'long' ? eq.body_1.color : skin))
                : (eq.legs?.color || '#2b3544');
            ctx.save();
            ctx.translate(0, pivotY);
            ctx.rotate(sw);
            ctx.fillStyle = this._shade(baseCol, isFront ? 6 : -14);
            ctx.beginPath(); ctx.roundRect(-w * 0.5, 0, w, len - (isArm ? 3 : 4), w * 0.45); ctx.fill();
            if (isArm) {
                ctx.fillStyle = this._shade(skin, isFront ? 4 : -12);
                ctx.beginPath(); ctx.arc(0, len - 2, w * 0.42, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.fillStyle = this._shade(eq.shoes?.color || '#1c1f26', isFront ? 5 : -12);
                ctx.beginPath(); ctx.roundRect(-w * 0.5, len - 5.5, w * 1.45, 5.5, [2, 4, 1, 1]); ctx.fill();
                ctx.fillStyle = eq.shoes?.sole || eq.shoes?.soleColor || '#e2e8f0';
                ctx.fillRect(-w * 0.5, len - 1.5, w * 1.45, 1.5);
            }
            ctx.restore();
        },
        _drawTorso(ctx, m, anim, eq, skin, dirMode, gender, animState) {
            const hipY = -m.legH - anim.bobY;
            const topY = hipY - m.torsoH;
            const waistY = hipY - m.torsoH * 0.42;
            const topColor = eq.body_2?.color || eq.body_1?.color || (m.isFemale ? '#d946ef' : '#3b82f6');
            const sway = anim.hipSway;
            ctx.save();
            ctx.fillStyle = skin;
            ctx.fillRect(-m.neckW * 0.5, topY - 4.5, m.neckW, 6);
            if (dirMode === 'side') this._drawSideTorso(ctx, m, topY, waistY, hipY, topColor, eq, gender);
            else this._drawFrontBackTorso(ctx, m, topY, waistY, hipY, sway, topColor, eq, dirMode, gender);
            if (dirMode !== 'side' && !m.isFemale) {
                if (eq.body_2?.style === 'suit' || eq.body_2?.style === 'uniform' || eq.body_2?.style === 'hospital') {
                    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-4, topY + 4); ctx.lineTo(4, topY + 4); ctx.lineTo(0, topY + 17); ctx.closePath(); ctx.fill();
                    if (eq.body_2?.tieColor) { ctx.fillStyle = eq.body_2.tieColor; ctx.fillRect(-1.3, topY + 6, 2.6, 12); }
                } else if (eq.body_2?.style === 'hoodie') {
                    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.roundRect(-6.5, hipY - 9, 13, 8, 2.5); ctx.fill();
                    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.1;
                    ctx.beginPath(); ctx.moveTo(-2.5, topY + 6); ctx.lineTo(-2.5, topY + 14); ctx.moveTo(2.5, topY + 6); ctx.lineTo(2.5, topY + 14); ctx.stroke();
                }
            }
            if (eq.body_3?.style === 'vest') {
                ctx.fillStyle = eq.body_3.color || '#0f172a';
                ctx.beginPath(); ctx.roundRect(-m.shoulderW * 0.23, topY + 6, m.shoulderW * 0.46, 18, 3); ctx.fill();
            }
            if (eq.body_2?.hood && dirMode !== 'up') {
                ctx.fillStyle = eq.body_2?.shade || '#0b0d11';
                if (dirMode === 'side') { ctx.beginPath(); ctx.ellipse(-6, topY + 9, 5.5, 6, 0, 0, Math.PI * 2); ctx.fill(); }
                else { ctx.beginPath(); ctx.ellipse(0, topY + 9, 9.5, 7, 0, 0, Math.PI * 2); ctx.fill(); }
            }
            ctx.restore();
        },
        _drawFrontBackTorso(ctx, m, topY, waistY, hipY, sway, topColor, eq, dirMode, gender) {
            const sh = m.shoulderW * 0.5;
            const wa = m.waistW * 0.5;
            const hi = m.hipW * 0.5;
            const grad = ctx.createLinearGradient(-sh, topY, sh, hipY);
            grad.addColorStop(0, this._shade(topColor, 12));
            grad.addColorStop(0.5, topColor);
            grad.addColorStop(1, this._shade(topColor, -18));
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(-sh, topY + 2);
            ctx.quadraticCurveTo(0, topY - 1, sh, topY + 2);
            ctx.bezierCurveTo(sh + 1, topY + 10, wa + sway, waistY - 4, wa + sway, waistY);
            ctx.bezierCurveTo(wa + sway, waistY + 5, hi + sway, hipY - 5, hi + sway, hipY + 2);
            ctx.quadraticCurveTo(sway, hipY + 4.5, -hi + sway, hipY + 2);
            ctx.bezierCurveTo(-hi + sway, hipY - 5, -wa + sway, waistY + 5, -wa + sway, waistY);
            ctx.bezierCurveTo(-wa + sway, waistY - 4, -sh - 1, topY + 10, -sh, topY + 2);
            ctx.closePath();
            ctx.fill();
            // БЕЗ ГРУДИ — просто центральная линия одежды
            if (eq.body_2) {
                ctx.strokeStyle = this._shade(topColor, -34);
                ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.moveTo(0, topY + 4); ctx.lineTo(sway * 0.8, hipY + 2); ctx.stroke();
            }
        },
        _drawSideTorso(ctx, m, topY, waistY, hipY, topColor, eq, gender) {
            const backX = -6.5;
            const chestX = m.isFemale ? 9.8 : 7.5;
            const waistFrontX = m.isFemale ? 4.4 : 5.8;
            const hipFrontX = m.isFemale ? 7.6 : 6.4;
            const hipBackX = m.isFemale ? -8.4 : -6.5;
            ctx.fillStyle = topColor;
            ctx.beginPath();
            ctx.moveTo(backX + 1, topY + 1);
            ctx.quadraticCurveTo(2, topY - 1, chestX - 2, topY + 3);
            if (m.isFemale) ctx.bezierCurveTo(chestX + 2.5, topY + 8, chestX + 2.2, topY + 14, waistFrontX, waistY);
            else ctx.lineTo(waistFrontX, waistY);
            ctx.quadraticCurveTo(hipFrontX, hipY - 4, hipFrontX - 0.5, hipY + 2);
            ctx.lineTo(hipBackX, hipY + 2);
            ctx.quadraticCurveTo(hipBackX - 1.2, hipY - 5, backX, waistY);
            ctx.lineTo(backX + 1, topY + 1);
            ctx.closePath();
            ctx.fill();
        },
        _drawArms(ctx, m, anim, eq, skin, dirMode, animState, animProgress, targetX, selfX) {
            const shY = -m.legH - m.torsoH + 3.5 - anim.bobY;
            const sleeveCol = eq.body_2?.sleeve === 'long' ? eq.body_2.color : (eq.body_1?.sleeve === 'long' ? eq.body_1.color : skin);
            [-1, 1].forEach((side) => {
                const shX = side * (m.shoulderW * 0.5 + m.armW * 0.36);
                const customPos = side === -1 ? anim.customArmL : anim.customArmR;
                ctx.save();
                ctx.translate(shX, shY);
                if (customPos) {
                    const dx = customPos.x - shX;
                    const dy = customPos.y - shY;
                    ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
                    const len = Math.hypot(dx, dy);
                    ctx.fillStyle = this._shade(sleeveCol, side === -1 ? -6 : 6);
                    ctx.beginPath(); ctx.roundRect(-m.armW * 0.5, 0, m.armW, Math.min(len, m.armH), m.armW * 0.46); ctx.fill();
                    ctx.fillStyle = skin;
                    ctx.beginPath(); ctx.arc(0, Math.min(len, m.armH) - 1.5, m.armW * 0.44, 0, Math.PI * 2); ctx.fill();
                } else {
                    const sw = side === -1 ? anim.armL : anim.armR;
                    ctx.rotate(sw * 0.25);
                    ctx.fillStyle = this._shade(sleeveCol, side === -1 ? -6 : 6);
                    ctx.beginPath(); ctx.roundRect(-m.armW * 0.5, 0, m.armW, m.armH - 3, m.armW * 0.46); ctx.fill();
                    ctx.fillStyle = skin;
                    ctx.beginPath(); ctx.arc(0, m.armH - 1.5, m.armW * 0.44, 0, Math.PI * 2); ctx.fill();
                }
                ctx.restore();
            });
        },
        _drawHeadAndFace(ctx, m, anim, eq, skin, hairColor, hairstyle, dirMode, gender, animState) {
            const headY = -m.legH - m.torsoH - m.headRy - 2.5 - anim.bobY;
            ctx.save();
            ctx.translate(0, headY);
            ctx.fillStyle = skin;
            ctx.beginPath();
            if (m.isFemale) {
                ctx.moveTo(-m.headRx, -2);
                ctx.quadraticCurveTo(-m.headRx, -m.headRy, 0, -m.headRy);
                ctx.quadraticCurveTo(m.headRx, -m.headRy, m.headRx, -2);
                ctx.quadraticCurveTo(m.headRx * 0.85, m.headRy * 0.85, 0, m.headRy);
                ctx.quadraticCurveTo(-m.headRx * 0.85, m.headRy * 0.85, -m.headRx, -2);
            } else {
                ctx.ellipse(0, 0, m.headRx, m.headRy, 0, 0, Math.PI * 2);
            }
            ctx.fill();
            if (dirMode === 'down') {
                const eyeX = m.isFemale ? 3.5 : 3.8;
                ctx.fillStyle = '#1e293b';
                ctx.beginPath();
                ctx.ellipse(-eyeX, 0.5, 1.35, m.isFemale ? 1.55 : 1.35, 0, 0, Math.PI * 2);
                ctx.ellipse(eyeX, 0.5, 1.35, m.isFemale ? 1.55 : 1.35, 0, 0, Math.PI * 2);
                ctx.fill();
                if (m.isFemale) {
                    ctx.fillStyle = 'rgba(244, 114, 182, 0.25)';
                    ctx.beginPath();
                    ctx.ellipse(-5.2, 3.2, 2.1, 1.1, 0, 0, Math.PI * 2);
                    ctx.ellipse(5.2, 3.2, 2.1, 1.1, 0, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.strokeStyle = m.isFemale ? '#be185d' : '#9a5b47';
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.arc(0, 4.6, 2.1, 0.15 * Math.PI, 0.85 * Math.PI);
                ctx.stroke();
            } else if (dirMode === 'side') {
                ctx.fillStyle = '#1e293b';
                ctx.beginPath(); ctx.arc(m.headRx * 0.55, 0.4, 1.35, 0, Math.PI * 2); ctx.fill();
            }
            this._drawFrontHair(ctx, m, anim, hairColor, hairstyle, dirMode);
            ctx.restore();
        },
        _drawBackHair(ctx, m, anim, hairColor, style, dirMode, gender) {
            const headY = -m.legH - m.torsoH - m.headRy - 2.5 - anim.bobY;
            const darkHair = this._shade(hairColor, -22);
            const wave = anim.hairWave;
            ctx.save();
            ctx.translate(0, headY);
            ctx.fillStyle = dirMode === 'up' ? hairColor : darkHair;
            if (gender === 'female') {
                if (style === 'long' || style === 'wavy') {
                    const len = style === 'long' ? 34 : 30;
                    const amp = style === 'wavy' ? 3.2 : 1.0;
                    ctx.beginPath();
                    ctx.moveTo(-m.headRx - 1.5, -2);
                    ctx.bezierCurveTo(-m.headRx - 4, len * 0.4, -m.headRx - 2 + wave * 0.5, len * 0.8, -7 + wave, len);
                    ctx.quadraticCurveTo(wave, len + 3, 7 + wave, len);
                    ctx.bezierCurveTo(m.headRx + 2 + wave * 0.5, len * 0.8, m.headRx + 4, len * 0.4, m.headRx + 1.5, -2);
                    ctx.closePath();
                    ctx.fill();
                    if (amp > 1) {
                        ctx.strokeStyle = this._shade(hairColor, 14);
                        ctx.lineWidth = 1.2;
                        ctx.beginPath();
                        ctx.moveTo(-4, 4);
                        ctx.quadraticCurveTo(-6 + wave * 0.5, len * 0.5, -3 + wave, len - 2);
                        ctx.stroke();
                    }
                } else if (style === 'bun') {
                    const bx = dirMode === 'side' ? -m.headRx - 2 : 0;
                    const by = dirMode === 'side' ? -5 : -m.headRy - 3.5;
                    ctx.beginPath(); ctx.arc(bx, by, 5.4, 0, Math.PI * 2); ctx.fill();
                } else if (style === 'ponytail' || style === 'braid') {
                    const px = dirMode === 'side' ? -m.headRx - 1 : 0;
                    const tailLen = style === 'braid' ? 28 : 24;
                    ctx.beginPath();
                    ctx.moveTo(px - 2.5, -4);
                    ctx.quadraticCurveTo(px - 5 + wave * 0.5, tailLen * 0.5, px + wave, tailLen);
                    ctx.quadraticCurveTo(px + 5 + wave * 0.5, tailLen * 0.5, px + 2.5, -4);
                    ctx.closePath();
                    ctx.fill();
                }
            }
            ctx.restore();
        },
        _drawFrontHair(ctx, m, anim, hairColor, style, dirMode) {
            const hiLight = this._shade(hairColor, 20);
            const rx = m.headRx + 0.8;
            const ry = m.headRy + 0.8;
            ctx.fillStyle = hairColor;
            ctx.beginPath();
            if (dirMode === 'up') { ctx.ellipse(0, -1, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); return; }
            if (m.isFemale) {
                ctx.moveTo(-rx, 1);
                ctx.bezierCurveTo(-rx - 1, -ry * 1.15, rx + 1, -ry * 1.15, rx, 1);
                if (style === 'short') {
                    ctx.quadraticCurveTo(rx + 1.5, 8, rx * 0.65, 9);
                    ctx.lineTo(rx * 0.72, -3);
                    ctx.quadraticCurveTo(0, -6.5, -rx * 0.72, -3);
                    ctx.lineTo(-rx * 0.65, 9);
                    ctx.quadraticCurveTo(-rx - 1.5, 8, -rx, 1);
                } else {
                    ctx.quadraticCurveTo(rx * 0.7, -5.5, 0, -4.5);
                    ctx.quadraticCurveTo(-rx * 0.7, -5.5, -rx, 1);
                }
                ctx.closePath();
                ctx.fill();
            } else {
                ctx.moveTo(-rx, -1);
                if (style === 'quiff' || style === 'pompadour') ctx.bezierCurveTo(-rx, -ry * 1.35, rx * 0.6, -ry * 1.45, rx, -2);
                else if (style === 'fade' || style === 'buzz') ctx.arc(0, -1.5, rx * 0.98, Math.PI, 0);
                else ctx.bezierCurveTo(-rx - 0.5, -ry * 1.15, rx + 0.5, -ry * 1.15, rx, -1);
                ctx.quadraticCurveTo(rx * 0.5, -5.5, 0, -5);
                ctx.quadraticCurveTo(-rx * 0.5, -5.5, -rx, -1);
                ctx.closePath();
                ctx.fill();
            }
            ctx.strokeStyle = hiLight;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(0, -ry * 0.45, rx * 0.55, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();
        },
        _drawOverlays(ctx, m, anim, eq, skin, hairColor, animState, animProgress, cuffed, phase, gender) {
            const headY = -m.legH - m.torsoH - m.headRy - 2.5 - anim.bobY;
            const shY = -m.legH - m.torsoH + 3.5 - anim.bobY;
            if (cuffed) {
                ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.4;
                ctx.beginPath(); ctx.arc(-13, headY - 14, 4.5, 0, Math.PI * 2); ctx.stroke();
                ctx.beginPath(); ctx.arc(13, headY - 14, 4.5, 0, Math.PI * 2); ctx.stroke();
                ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.2;
                ctx.beginPath(); ctx.moveTo(-8, headY - 14); ctx.lineTo(8, headY - 14); ctx.stroke();
            }
            if (animState === 'kpc') {
                ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(-14, shY + 8, 28, 18, 2); ctx.fill();
                ctx.fillStyle = '#38bdf8'; ctx.fillRect(-12, shY + 10, 24, 14);
            }
            if (animState === 'show_doc') {
                ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.roundRect(-11, shY + 6, 22, 26, 2); ctx.fill();
                ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(-7, shY + 12); ctx.lineTo(7, shY + 12); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(-7, shY + 17); ctx.lineTo(5, shY + 17); ctx.stroke();
                ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, shY + 26, 3.5, 0, Math.PI * 2); ctx.fill();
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
                ctx.beginPath(); ctx.arc(20, shY + 18, 4, 0, Math.PI * 2); ctx.fill();
            }
        },
        _drawPunch(ctx, m, anim, eq, skin, dir, punchProgress, punchSide) {
            const p = Math.sin(punchProgress * Math.PI);
            let dx = 0, dy = 0;
            if (dir === 'right' || dir === 'down_right' || dir === 'up_right') dx = 1;
            else if (dir === 'left' || dir === 'down_left' || dir === 'up_left') dx = -1;
            if (dir === 'down' || dir === 'down_left' || dir === 'down_right') dy = 0.7;
            else if (dir === 'up' || dir === 'up_left' || dir === 'up_right') dy = -0.7;
            const len = Math.hypot(dx, dy) || 1;
            dx /= len; dy /= len;
            const reach = 14 + p * 32;
            const shY = -m.legH - m.torsoH + 3.5 - anim.bobY;
            const shX = punchSide * 9;
            const fx = shX + dx * reach;
            const fy = shY + dy * reach;
            ctx.lineCap = 'round';
            ctx.strokeStyle = eq.body_2?.color || '#181b22';
            ctx.lineWidth = 7.0;
            ctx.beginPath(); ctx.moveTo(shX, shY); ctx.lineTo(fx, fy); ctx.stroke();
            ctx.fillStyle = skin;
            ctx.beginPath(); ctx.arc(fx, fy, 4.4, 0, Math.PI * 2); ctx.fill();
            if (p > 0.5) {
                ctx.strokeStyle = 'rgba(255,255,255,0.75)';
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(fx, fy, 9, 0, Math.PI * 2); ctx.stroke();
            }
        }
    };
    window.CharacterRenderer = CharacterRenderer;

    // ===== 2. AnimationSystem =====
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
    window.AnimationSystem = AnimationSystem;

    // ===== 3. BotAI (патруль + конвой) =====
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
            if (b.factionId && typeof PlayerManager !== 'undefined' && PlayerManager.buildFactionUniformEquipment) eq = PlayerManager.buildFactionUniformEquipment(b.factionId, b.uniformId || 'default');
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
    window.BotAI = BotAI;

    // ===== 4. BotSetManager =====
    const BotSetManager = {
        mode: 'idle', selectedBot: null, offX: 0, offY: 0, bannerTimer: 0,
        enter() {
            if (typeof BotManager === 'undefined' || BotManager.bots.length === 0) { if (typeof HudManager !== 'undefined') HudManager._addSystemMessage('[BotSet] Нет ботов. Создайте: /bot Имя Фамилия', '#f87171'); return; }
            this.mode = 'selecting'; this.bannerTimer = 20;
            if (typeof HudManager !== 'undefined') HudManager._addSystemMessage('[BotSet] Кликните по боту, затем зажмите ЛКМ для перемещения.', '#38bdf8');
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
                    if (this.mode === 'selecting') { const b = this._find(p.x, p.y); if (b) { this.selectedBot = b; this.mode = 'dragging'; this.offX = p.x - b.x; this.offY = p.y - b.y; if (typeof HudManager !== 'undefined') HudManager._addSystemMessage('[BotSet] Бот: ' + b.fullName + '. Тащите ЛКМ.', '#38bdf8'); } }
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
            let rows = fields.map(f => '<div style="margin-bottom:8px;"><div style="font-size:11px;color:#cbd5e1;margin-bottom:2px;">' + f[1] + '</div><input data-k="' + f[0] + '" type="' + f[2] + '" value="' + String(f[3]).replace(/"/g, '&quot;') + '" style="width:100%;padding:6px 9px;border-radius:6px;border:1px solid rgba(255,255,255,0.18);background:#0f172a;color:#fff;font-size:13px;outline:none;box-sizing:border-box;"></div>').join('');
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
                ov.remove(); this.mode = 'idle'; if (typeof HudManager !== 'undefined') HudManager._addSystemMessage('[BotSet] Настройки ' + b.fullName + ' применены.', '#4ade80');
            };
        }
    };
    window.BotSetManager = BotSetManager;

    // ===== 5. PlayerManager (бодрость + рандом спавна ботов) =====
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

                // Хук радиального меню для анимаций (исправляет баг "будет добавлен в следующем обновлении")
                if (typeof RadialMenu !== 'undefined') {
                    const origHandle = RadialMenu._handleSectorSelect.bind(RadialMenu);
                    RadialMenu._handleSectorSelect = function (item) {
                        const bot = BotManager.getSelectedBot();
                        // Анимации через меню
                        if (item.id === 'anims') {
                            this.open('anims');
                            return;
                        }
                        if (item.id && item.id.startsWith('anim_')) {
                            const animId = item.id.replace('anim_', '');
                            const anim = AnimationSystem.catalog[animId];
                            if (anim.needsTarget) {
                                if (!bot) { if (typeof HudManager !== 'undefined') HudManager._addSystemMessage('[Анимация] Выберите гражданина через «Взаимодействие».', '#f87171'); return; }
                                this.close(true);
                                AnimationSystem.start(animId, bot);
                            } else {
                                this.close(true);
                                AnimationSystem.start(animId);
                            }
                            return;
                        }
                        // Рукопожатие с анимацией
                        if (item.id === 'handshake' && bot) {
                            this.close(true);
                            AnimationSystem.start('handshake', bot);
                            this._sendRpAction('пожал руку ' + bot.fullName);
                            return;
                        }
                        // Поцелуй с анимацией
                        if (item.id === 'kiss' && bot) {
                            this.close(true);
                            AnimationSystem.start('kiss', bot);
                            this._sendRpAction('поцеловал ' + bot.fullName);
                            return;
                        }
                        // Наручники с анимацией
                        if (item.id === 'toggle_cuffs' && bot) {
                            this.close(true);
                            if (!bot.isCuffed) {
                                bot.isCuffed = true;
                                AnimationSystem.start('handcuff', bot);
                                this._sendRpAction('сковал руки наручниками ' + bot.fullName);
                            } else {
                                bot.isCuffed = false;
                                bot.isEscorted = false;
                                this._sendRpAction('снял наручники с ' + bot.fullName);
                            }
                            return;
                        }
                        // Конвой
                        if (item.id === 'toggle_escort' && bot) {
                            this.close(true);
                            if (!bot.isCuffed) { if (typeof HudManager !== 'undefined') HudManager._addSystemMessage('[Фракция] Сначала оденьте наручники.', '#f87171'); return; }
                            if (!bot.isEscorted) { bot.isEscorted = true; this._sendRpAction('повёл за собой ' + bot.fullName); }
                            else { bot.isEscorted = false; this._sendRpAction('перестал вести за собой ' + bot.fullName); }
                            return;
                        }
                        // Обыск с анимацией
                        if (item.id === 'do_frisk' && bot) {
                            AnimationSystem.start('frisk', bot);
                            setTimeout(() => { origHandle(item); }, 3500);
                            return;
                        }
                        // Показать документ с анимацией
                        if (item.id && item.id.startsWith('give_doc_') && bot) {
                            this.close(true);
                            AnimationSystem.start('show_doc');
                            const dl = FactionData.getDocumentLabel(item.docId);
                            this._sendDoEvent(dl + ' в кармане');
                            this._sendRpAction('достал ' + dl.toLowerCase() + ' и показал ' + bot.fullName);
                            return;
                        }
                        origHandle(item);
                    };
                    // Добавляем подменю анимаций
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
                }

                // Рандом спавна ботов (пол/имена/одежда/инвентарь/документы)
                if (typeof BotManager !== 'undefined') {
                    const origSpawn = BotManager.spawnBot.bind(BotManager);
                    BotManager.spawnBot = function (customName) {
                        const bot = origSpawn(customName);
                        const isFemale = Math.random() < 0.5;
                        bot.appearance = bot.appearance || {};
                        bot.appearance.gender = isFemale ? 'female' : 'male';
                        const maleFirstNames = ['Иван', 'Алексей', 'Дмитрий', 'Артём', 'Максим', 'Сергей', 'Кирилл', 'Егор', 'Андрей', 'Николай', 'Владимир', 'Павел', 'Александр', 'Михаил', 'Денис', 'Роман', 'Олег', 'Виктор', 'Антон', 'Илья'];
                        const femaleFirstNames = ['Анна', 'Мария', 'Елена', 'Ольга', 'Наталья', 'Ирина', 'Татьяна', 'Светлана', 'Екатерина', 'Юлия', 'Дарья', 'Анастасия', 'Виктория', 'Полина', 'Софья', 'Алина', 'Ксения', 'Валерия', 'Вероника', 'Марина'];
                        const lastNames = ['Сидоров', 'Морозов', 'Волков', 'Соколов', 'Лебедев', 'Новиков', 'Орлов', 'Козлов', 'Петров', 'Иванов', 'Смирнов', 'Кузнецов', 'Попов', 'Васильев', 'Зайцев', 'Павлов', 'Семёнов', 'Голубев', 'Виноградов', 'Богданов'];
                        const firstPool = isFemale ? femaleFirstNames : maleFirstNames;
                        const firstName = firstPool[Math.floor(Math.random() * firstPool.length)];
                        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
                        const finalLastName = isFemale && !lastName.endsWith('а') && !lastName.endsWith('я') ? lastName + 'а' : lastName;
                        if (!customName) { bot.fullName = firstName + ' ' + finalLastName; }
                        bot.firstName = firstName; bot.lastName = finalLastName;
                        const hairColors = ['#1c1917', '#3f2305', '#78350f', '#a16207', '#d97706', '#fbbf24', '#9ca3af', '#ffffff', '#7c2d12', '#292524'];
                        const skinColors = ['#f1c29b', '#d49a6a', '#a67c52', '#8b6f47', '#6b5344', '#3d2817', '#f5d0b0', '#c68e5b'];
                        const maleHairstyles = ['short', 'fade', 'quiff'];
                        const femaleHairstyles = ['long', 'wavy', 'bun', 'ponytail', 'braid', 'short'];
                        bot.appearance.hairColor = hairColors[Math.floor(Math.random() * hairColors.length)];
                        bot.appearance.skinColor = skinColors[Math.floor(Math.random() * skinColors.length)];
                        bot.appearance.hairstyle = (isFemale ? femaleHairstyles : maleHairstyles)[Math.floor(Math.random() * (isFemale ? femaleHairstyles : maleHairstyles).length)];
                        bot.appearance.hasCap = Math.random() < 0.2;
                        bot.appearance.hasGlasses = Math.random() < 0.25;
                        const tops = [
                            { color: '#1e293b', shade: '#0f172a', style: 'hoodie', hood: true, sleeve: 'long' },
                            { color: '#374151', shade: '#1f2937', style: 'hoodie', hood: true, sleeve: 'long' },
                            { color: '#7f1d1d', shade: '#450a0a', style: 'hoodie', hood: true, sleeve: 'long' },
                            { color: '#1e3a8a', shade: '#172554', style: 'suit', hood: false, tieColor: '#dc2626', sleeve: 'long' },
                            { color: '#e2e8f0', shade: '#94a3b8', style: 'tshirt', hood: false, sleeve: 'short' },
                            { color: '#065f46', shade: '#064e3b', style: 'jacket', hood: false, sleeve: 'long' },
                            { color: '#7c2d12', shade: '#7c2d12', style: 'shirt', hood: false, sleeve: 'long' }
                        ];
                        const maleLegs = [
                            { color: '#111827', shade: '#030712', style: 'jeans' },
                            { color: '#1e3a8a', shade: '#172554', style: 'jeans' },
                            { color: '#27272a', shade: '#18181b', style: 'pants' },
                            { color: '#44403c', shade: '#292524', style: 'cargo' }
                        ];
                        const femaleLegs = [
                            { color: '#111827', shade: '#030712', style: 'jeans' },
                            { color: '#1e3a8a', shade: '#172554', style: 'jeans' },
                            { color: '#27272a', shade: '#18181b', style: 'pants' },
                            { color: '#1e293b', shade: '#0f172a', style: 'skirt' },
                            { color: '#0f172a', shade: '#020617', style: 'skirt' }
                        ];
                        const maleShoes = [
                            { color: '#111827', sole: '#f8fafc', style: 'sneakers' },
                            { color: '#78350f', sole: '#451a03', style: 'boots' },
                            { color: '#1e293b', sole: '#0f172a', style: 'dress_shoes' }
                        ];
                        const femaleShoes = [
                            { color: '#111827', sole: '#f8fafc', style: 'sneakers' },
                            { color: '#78350f', sole: '#451a03', style: 'boots' },
                            { color: '#1e293b', sole: '#0f172a', style: 'dress_shoes' },
                            { color: '#0f172a', sole: '#1e293b', style: 'heels' },
                            { color: '#7f1d1d', sole: '#450a0a', style: 'heels' }
                        ];
                        const top = tops[Math.floor(Math.random() * tops.length)];
                        const legsPool = isFemale ? femaleLegs : maleLegs;
                        const leg = legsPool[Math.floor(Math.random() * legsPool.length)];
                        const shoesPool = isFemale ? femaleShoes : maleShoes;
                        const shoe = shoesPool[Math.floor(Math.random() * shoesPool.length)];
                        bot.appearance.top = { ...top }; bot.appearance.leg = { ...leg }; bot.appearance.shoe = { ...shoe };
                        bot.visualStyle = {
                            head_1: bot.appearance.hasCap ? { color: '#18181b', style: 'cap' } : null,
                            head_2: bot.appearance.hasGlasses ? { style: 'glasses' } : null,
                            body_1: { color: '#f1f5f9', style: 'tshirt', sleeve: 'short' },
                            body_2: bot.appearance.top, body_3: null,
                            legs: bot.appearance.leg, shoes: bot.appearance.shoe
                        };
                        bot.pockets = [];
                        const inventoryItems = [
                            { id: 'medkit', chance: 0.25, min: 1, max: 2 },
                            { id: 'bandage', chance: 0.35, min: 1, max: 3 },
                            { id: 'coffee', chance: 0.2, min: 1, max: 2 },
                            { id: 'phone', chance: 0.6, min: 1, max: 1 },
                            { id: 'wallet', chance: 0.7, min: 1, max: 1 },
                            { id: 'keys', chance: 0.5, min: 1, max: 1 }
                        ];
                        inventoryItems.forEach((item) => {
                            if (Math.random() < item.chance) {
                                const count = item.min + Math.floor(Math.random() * (item.max - item.min + 1));
                                bot.pockets.push({ id: item.id, name: item.id, count: count });
                            }
                        });
                        bot.cash = Math.floor(Math.random() * 15000);
                        bot.documents = {
                            passport: Math.random() < 0.95,
                            medcard: Math.random() < 0.55,
                            driver_license: Math.random() < 0.45,
                            weapon_license: Math.random() < 0.08,
                            military_id: Math.random() < 0.35
                        };
                        if (!bot.documents.passport) bot.documents.passport = true;
                        bot.licenses = [];
                        if (bot.documents.driver_license) bot.licenses.push('driver_b');
                        if (bot.documents.weapon_license) bot.licenses.push('weapon');
                        return bot;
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
    window.PlayerManager = PlayerManager;

    // ===== 6. GLOBAL INPUT GUARD (блокирует хоткеи в полях ввода) =====
    const HOTKEY_CODES = new Set([
        'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP',
        'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL',
        'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM',
        'Space', 'Escape', 'Tab', 'Enter', 'Backspace', 'Delete',
        'Slash', 'NumpadDivide', 'Backquote',
        'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
        'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'
    ]);
    window.addEventListener('keydown', (e) => {
        const el = document.activeElement;
        if (!el) return;
        const tag = el.tagName;
        const isInput = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable);
        if (!isInput) return;
        if (HOTKEY_CODES.has(e.code) || e.key.length === 1) {
            e.stopImmediatePropagation();
            e.preventDefault();
        }
    }, true);
    window.addEventListener('keyup', (e) => {
        const el = document.activeElement;
        if (!el) return;
        const tag = el.tagName;
        const isInput = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable);
        if (!isInput) return;
        if (HOTKEY_CODES.has(e.code)) {
            e.stopImmediatePropagation();
            e.preventDefault();
        }
    }, true);

    // ===== ЗАПУСК =====
    window.addEventListener('DOMContentLoaded', () => {
        PlayerManager.init();
        BotSetManager._bind();
        console.log('[Patch v17] Все системы загружены.');
    });
})();
