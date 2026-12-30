(function () {
  'use strict';

  VL.registerModule('crmp_ultra_vehicles_and_hud', function (VL) {
    // 1. Зачистка старых слоёв рендера транспорта, чтобы работал только единый ультра-рендер для всех текущих и будущих авто
    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => ![44, 45, 46, 46.5, 46.8, 49.5, 55, 56].includes(l.priority));
    }

    if (VL._events && Array.isArray(VL._events.update)) {
      VL._events.update = VL._events.update.filter(fn => !fn.toString().includes('resolveVehicleCollisions'));
    }

    const fxParticles = [];
    const tireTracks = [];
    let cruiseSpd = 0;
    let nitroFuel = 100;
    let saveTick = 0;

    function getHalfSize(v) {
      const b = (v && (v.body || v.bodyStyle)) || 'sedan';
      if (b === 'moto') return { hw: 36, hh: 12 };
      if (b === 'tank') return { hw: 86, hh: 22 };
      if (b === 'truck' || b === 'truck_2axle' || b === 'truck_army' || b === 'bus') return { hw: 94, hh: 21 };
      if (b === 'minibus' || b === 'buhanka' || b === 'limo') return { hw: 86, hh: 19 };
      return { hw: 76, hh: 18 };
    }

    VL.on('input:keydown', (e) => {
      if (e.repeat) return;
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      if (e.code === 'KeyC') {
        if (!veh.engineOn || veh.isDestroyed) return;
        const cur = Math.hypot(veh.vx || 0, veh.vy || 0);
        cruiseSpd = cruiseSpd > 0 ? 0 : Math.max(110, cur);
      }
    });

    function spawnEffect(kind, x, y, vx, vy, size, life) {
      fxParticles.push({ kind, x, y, vx, vy, size, life, maxLife: life });
      if (fxParticles.length > 340) fxParticles.shift();
    }

    VL.on('update', (dt) => {
      const list = VL.fractionVehicles || [];
      const inVeh = VL.player && VL.player.inVehicle;
      const mx = VL.input ? VL.input.moveX : 0;
      const my = VL.input ? VL.input.moveY : 0;
      const brakeKey = !!(VL.input && VL.input.keys && VL.input.keys.Space);
      const nitroKey = !!(VL.input && (VL.input.sprint || (VL.input.keys && (VL.input.keys.ShiftLeft || VL.input.keys.ShiftRight))));
      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: -210, maxY: 725 };

      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v) continue;
        const dim = getHalfSize(v);
        const dir = v.dir || 1;
        const isDamaged = !!(v.isDestroyed || v.isBurning || (v.health !== undefined && v.health <= 20));
        if (isDamaged) v.engineOn = false;

        if (v === inVeh) {
          const hasGas = Math.abs(mx) > 0.05 || Math.abs(my) > 0.05;
          if (v.engineOn && (v.fuel || 0) > 0 && !isDamaged) {
            const curSpd = Math.hypot(v.vx || 0, v.vy || 0);
            let maxSpd = v.maxSpeed || 540;
            const torqueCurve = 0.56 + 0.44 * Math.min(1, curSpd / 185);
            let accel = (v.accel || 540) * 0.66 * torqueCurve;

            const isNitro = nitroKey && v.tuning && v.tuning.nitro && nitroFuel > 2 && hasGas;
            if (isNitro) {
              accel *= 1.52;
              maxSpd *= 1.28;
              nitroFuel = Math.max(0, nitroFuel - 24 * dt);
              for (let f = 0; f < 2; f++) {
                spawnEffect('nitro_flame', v.x - dir * (dim.hw + 2), v.y - 3, -dir * (165 + Math.random() * 80), (Math.random() - 0.5) * 14, 5 + Math.random() * 3.5, 0.16);
              }
            } else {
              nitroFuel = Math.min(100, nitroFuel + 10 * dt);
            }

            if (hasGas) {
              cruiseSpd = 0;
              const reversingX = (mx > 0 && (v.vx || 0) < -18) || (mx < 0 && (v.vx || 0) > 18);
              const effAccelX = reversingX ? accel * 1.65 : accel;
              v.vx = (v.vx || 0) + mx * effAccelX * dt;
              v.vy = (v.vy || 0) + my * (accel * 0.85) * dt;
            } else if (cruiseSpd > 0) {
              v.vx += (dir * cruiseSpd - (v.vx || 0)) * Math.min(1, dt * 2.2);
            }

            const spd = Math.hypot(v.vx || 0, v.vy || 0);
            const decel = brakeKey ? 310 : (hasGas ? 20 : 40);
            if (spd > 0) {
              const drop = Math.min(spd, decel * dt);
              v.vx *= (spd - drop) / spd;
              v.vy *= (spd - drop) / spd;
            }

            const finalSpd = Math.hypot(v.vx || 0, v.vy || 0);
            if (finalSpd > maxSpd) {
              v.vx = (v.vx / finalSpd) * maxSpd;
              v.vy = (v.vy / finalSpd) * maxSpd;
            }

            v.fuel = Math.max(0, (v.fuel || 65) - (0.004 + finalSpd * 0.00004) * dt);
            v.odometer = (v.odometer || 0) + (finalSpd * dt * 0.00012);
            if (v.fuel <= 0) v.engineOn = false;
          } else {
            const spd = Math.hypot(v.vx || 0, v.vy || 0);
            if (spd > 0) {
              const drop = Math.min(spd, (brakeKey ? 330 : 52) * dt);
              v.vx *= (spd - drop) / spd;
              v.vy *= (spd - drop) / spd;
            }
          }
        } else {
          const spd = Math.hypot(v.vx || 0, v.vy || 0);
          if (spd > 0) {
            const drop = Math.min(spd, 220 * dt);
            v.vx *= (spd - drop) / spd;
            v.vy *= (spd - drop) / spd;
          }
        }

        if (v.engineOn && !isDamaged && (v.body || v.bodyStyle) !== 'cybertruck') {
          const spd = Math.hypot(v.vx || 0, v.vy || 0);
          const rate = spd > 40 ? 0.58 : 0.30;
          if (Math.random() < rate) {
            spawnEffect('exhaust', v.x - dir * (dim.hw + 2), v.y - 3, -dir * (25 + spd * 0.15), -7 - Math.random() * 8, 3.2 + Math.random() * 2.5, 0.65);
          }
        }

        const curSpeed = Math.hypot(v.vx || 0, v.vy || 0);
        if (v === inVeh && brakeKey && curSpeed > 70) {
          const rearWheelX = v.x - dir * (dim.hw - 26);
          tireTracks.push({ x: rearWheelX, y: v.y + 5, alpha: 0.48 });
          if (tireTracks.length > 180) tireTracks.shift();

          if (Math.random() < 0.82) {
            spawnEffect('tire_dust', rearWheelX + (Math.random() - 0.5) * 10, v.y + 3, -dir * 20 + (Math.random() - 0.5) * 18, -10 - Math.random() * 14, 5.5 + Math.random() * 5, 0.72);
          }
          if (curSpeed > 175 && Math.random() < 0.48) {
            spawnEffect('spark', rearWheelX, v.y + 4, -dir * (60 + Math.random() * 60), -18 - Math.random() * 26, 2.2, 0.28);
          }
        }

        if ((v.baseAirRide || 0) < 0 && curSpeed > 210 && Math.random() < 0.45) {
          spawnEffect('spark', v.x + (Math.random() - 0.5) * 45, v.y + 4, -(v.vx || 0) * 0.3, -20 - Math.random() * 30, 2.1, 0.25);
        }

        v.x += (v.vx || 0) * dt;
        v.y += (v.vy || 0) * dt;
        if (Math.abs(v.vx || 0) > 12) v.dir = v.vx >= 0 ? 1 : -1;
        v.wheelAngle = (v.wheelAngle || 0) + ((v.vx || 0) * dt) * 0.08;

        if (v.y < d.minY) { v.y = d.minY; v.vy = 0; }
        if (v.y > d.maxY) { v.y = d.maxY; v.vy = 0; }
        if (v.x < d.minX) { v.x = d.minX; v.vx = 0; }
        if (v.x > d.maxX) { v.x = d.maxX; v.vx = 0; }
      }
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        if (!a) continue;
        const da = getHalfSize(a);
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j];
          if (!b) continue;
          const db = getHalfSize(b);
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const ox = (da.hw + db.hw) - Math.abs(dx);
          const oy = (da.hh + db.hh) - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            if (ox < oy) {
              const push = ox * 0.52;
              const sign = dx >= 0 ? 1 : -1;
              a.x -= sign * push;
              b.x += sign * push;
              const relVx = Math.abs((a.vx || 0) - (b.vx || 0));
              const avgVx = ((a.vx || 0) + (b.vx || 0)) * 0.5;
              a.vx = avgVx - sign * relVx * 0.25;
              b.vx = avgVx + sign * relVx * 0.25;
              if (relVx > 130) {
                a.health = Math.max(10, (a.health ?? 100) - relVx * 0.02);
                b.health = Math.max(10, (b.health ?? 100) - relVx * 0.02);
                for (let s = 0; s < 6; s++) {
                  spawnEffect('spark', (a.x + b.x) * 0.5, (a.y + b.y) * 0.5 - 6, (Math.random() - 0.5) * 120, -30 - Math.random() * 50, 2.4, 0.35);
                }
              }
            } else {
              const push = oy * 0.52;
              const sign = dy >= 0 ? 1 : -1;
              a.y -= sign * push;
              b.y += sign * push;
              const avgVy = ((a.vy || 0) + (b.vy || 0)) * 0.5;
              a.vy = avgVy;
              b.vy = avgVy;
            }
          }
        }
      }

      for (let i = tireTracks.length - 1; i >= 0; i--) {
        tireTracks[i].alpha -= dt * 0.035;
        if (tireTracks[i].alpha <= 0) tireTracks.splice(i, 1);
      }

      for (let i = fxParticles.length - 1; i >= 0; i--) {
        const pt = fxParticles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.kind === 'exhaust' || pt.kind === 'tire_dust') pt.size += dt * 13;
        if (pt.kind === 'spark') pt.vy += 190 * dt;
        pt.life -= dt;
        if (pt.life <= 0) fxParticles.splice(i, 1);
      }

      if (inVeh) {
        VL.player.x = inVeh.x;
        VL.player.y = inVeh.y;
        VL.player.z = 0;
        drawCrmpPhotoSpeedometer(inVeh);
      }

      saveTick += dt;
      if (saveTick > 3) {
        saveTick = 0;
        if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
      }
    });

    // 2. Вращение крутилок кондиционера колёсиком мыши + поворот метки на шайбе + звук щелчка реле
    let relayAudioCtx = null;
    function playRelayClickSound() {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        if (!relayAudioCtx) relayAudioCtx = new Ctor();
        if (relayAudioCtx.state === 'suspended') relayAudioCtx.resume();
        const now = relayAudioCtx.currentTime;
        const osc = relayAudioCtx.createOscillator();
        const gain = relayAudioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1450, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.022);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
        osc.connect(gain);
        gain.connect(relayAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.028);
      } catch (_) {}
    }

    function updateClimateDialsVisual(veh) {
      const tDial = document.getElementById('vl-dial-temp');
      const fDial = document.getElementById('vl-dial-fan');
      const deckInfo = document.querySelector('.vl-climate-deck > div:nth-child(2)');
      if (!tDial || !fDial || !veh) return;

      const tempVal = veh.climateTarget !== undefined ? veh.climateTarget : 21;
      const fanVal = veh.fanLevel !== undefined ? veh.fanLevel : 2;
      const tempAngle = -135 + ((tempVal - 16) / 14) * 270;
      const fanAngle = -135 + (fanVal / 4) * 270;

      const tCap = tDial.querySelector('.vl-dial-cap');
      const fCap = fDial.querySelector('.vl-dial-cap');
      if (tCap) {
        tCap.innerHTML = `<span style="color:#38bdf8;">${tempVal}°C</span><span style="font-size:7px;color:#94a3b8;">КЛИМАТ</span><span style="position:absolute;top:4px;left:50%;width:3px;height:8px;margin-left:-1.5px;border-radius:2px;background:#38bdf8;box-shadow:0 0 6px #38bdf8;transform-origin:1.5px 24px;transform:rotate(${tempAngle}deg);"></span>`;
      }
      if (fCap) {
        fCap.innerHTML = `<span style="color:#facc15;">${fanVal} СК.</span><span style="font-size:7px;color:#94a3b8;">ОБДУВ</span><span style="position:absolute;top:4px;left:50%;width:3px;height:8px;margin-left:-1.5px;border-radius:2px;background:#facc15;box-shadow:0 0 6px #facc15;transform-origin:1.5px 24px;transform:rotate(${fanAngle}deg);"></span>`;
      }
      if (deckInfo) {
        deckInfo.innerHTML = `<div style="font-weight:900;color:#fff;">КЛИМАТ-КОНТРОЛЬ</div><div>Колёсико мыши или ЛКМ</div><div style="color:#38bdf8;">Обдув: ${fanVal} ск. • Окна: ${veh.windowsOpen ? 'Открыты' : 'Закрыты'}</div>`;
      }
    }

    // Делегирование колёсика мыши и щелчка реле на шайбах климат-контроля
    window.addEventListener('wheel', (e) => {
      const dial = e.target && e.target.closest && e.target.closest('#vl-dial-temp, #vl-dial-fan');
      if (!dial) return;
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      e.preventDefault();
      e.stopPropagation();

      const step = e.deltaY < 0 ? 1 : -1;
      if (dial.id === 'vl-dial-temp') {
        const prev = veh.climateTarget ?? 21;
        veh.climateTarget = Math.max(16, Math.min(30, prev + step));
        if (veh.climateTarget !== prev) playRelayClickSound();
      } else {
        const prev = veh.fanLevel ?? 2;
        veh.fanLevel = Math.max(0, Math.min(4, prev + step));
        if (veh.fanLevel !== prev) playRelayClickSound();
      }
      updateClimateDialsVisual(veh);
    }, { passive: false, capture: true });

    window.addEventListener('pointermove', () => {
      const veh = VL.player && VL.player.inVehicle;
      if (veh && document.getElementById('vl-dial-temp')) {
        updateClimateDialsVisual(veh);
      }
    });

    // 3. Новый фотореалистичный спидометр со стрелками бензобака, состояния двигателя (HP) и значком Check Engine
    const spBox = document.getElementById('vl-speedo-hud');
    if (spBox) {
      spBox.style.width = '286px';
      spBox.style.height = '184px';
      spBox.innerHTML = `<canvas id="vl-speedo-cv" width="286" height="184" style="width:286px;height:184px;"></canvas>`;
    }

    function drawMiniArrowGauge(ctx, cx, cy, r, ratio, labelTop, lowLabel, highLabel, accentCol) {
      ctx.save();
      const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r + 4);
      bg.addColorStop(0, 'rgba(15, 23, 42, 0.92)');
      bg.addColorStop(1, 'rgba(6, 9, 17, 0.96)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const startA = Math.PI * 0.82;
      const endA = Math.PI * 2.18;
      for (let i = 0; i <= 10; i++) {
        const f = i / 10;
        const a = startA + f * (endA - startA);
        const isWarn = f <= 0.25;
        ctx.strokeStyle = isWarn ? '#ef4444' : (f <= ratio ? accentCol : 'rgba(255,255,255,0.22)');
        ctx.lineWidth = i % 5 === 0 ? 2 : 1.1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
        ctx.lineTo(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1));
        ctx.stroke();
      }

      ctx.font = '900 7.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ef4444';
      ctx.fillText(lowLabel, cx - r * 0.56, cy + r * 0.55);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(highLabel, cx + r * 0.56, cy + r * 0.55);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 6.5px sans-serif';
      ctx.fillText(labelTop, cx, cy - r * 0.36);

      const clamped = Math.max(0, Math.min(1, ratio));
      const needleA = startA + clamped * (endA - startA);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(needleA) * (r - 5), cy + Math.sin(needleA) * (r - 5));
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    function drawCrmpPhotoSpeedometer(veh) {
      const cv = document.getElementById('vl-speedo-cv');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);

      const cx = 198, cy = 104, r = 68;
      const kmh = Math.round(Math.hypot(veh.vx || 0, veh.vy || 0) * 0.36);
      const maxKmh = veh.topKmh || 260;
      const speedRatio = Math.min(1, kmh / maxKmh);
      const fuelRatio = Math.max(0, Math.min(1, (veh.fuel || 0) / (veh.maxFuel || 70)));
      const hpVal = veh.health !== undefined ? veh.health : 100;
      const hpRatio = Math.max(0, Math.min(1, hpVal / 100));

      const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, r + 16);
      halo.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
      halo.addColorStop(0.75, 'rgba(6, 10, 18, 0.95)');
      halo.addColorStop(1, 'rgba(56, 189, 248, 0.16)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const startA = Math.PI * 0.75;
      const spanA = Math.PI * 1.45;
      for (let i = 0; i <= 32; i++) {
        const frac = i / 32;
        const ang = startA + frac * spanA;
        const active = frac <= speedRatio;
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
        ctx.rotate(ang);
        ctx.fillStyle = active ? (frac > 0.82 ? '#ef4444' : '#38bdf8') : 'rgba(255, 255, 255, 0.2)';
        if (active) { ctx.shadowColor = frac > 0.82 ? '#ef4444' : '#38bdf8'; ctx.shadowBlur = 7; }
        ctx.fillRect(i % 4 === 0 ? -9 : -5, -1.4, i % 4 === 0 ? 9 : 5, 2.8);
        ctx.restore();
      }

      const needleAng = startA + speedRatio * spanA;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(needleAng) * (r - 8), cy + Math.sin(needleAng) * (r - 8)); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 26px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(kmh), cx, cy + 28);
      ctx.fillStyle = '#38bdf8'; ctx.font = '800 9px sans-serif';
      ctx.fillText('KM/H', cx, cy + 39);
      ctx.fillStyle = '#94a3b8'; ctx.font = '800 9.5px monospace';
      ctx.fillText(String(Math.floor(veh.odometer || 0)).padStart(6, '0'), cx, cy + 52);

      drawMiniArrowGauge(ctx, 82, 62, 27, fuelRatio, 'ТОПЛИВО', 'E', 'F', '#4ade80');
      drawMiniArrowGauge(ctx, 82, 134, 27, hpRatio, 'ДВИГАТЕЛЬ', '0%', '100%', '#38bdf8');

      ctx.font = '900 9px sans-serif';
      ctx.fillStyle = veh.locked ? '#facc15' : '#475569'; ctx.fillText('ДВР', 152, 22);
      ctx.fillStyle = veh.engineOn ? '#4ade80' : '#475569'; ctx.fillText('ДВГ', 198, 18);
      ctx.fillStyle = veh.lightsMode > 0 ? '#38bdf8' : '#475569'; ctx.fillText('ФАР', 244, 22);

      if (hpVal <= 50) {
        const blink = hpVal <= 20 ? (Math.sin((VL.time ? VL.time.elapsed : 0) * 12) > 0) : true;
        if (blink) {
          ctx.save();
          ctx.translate(146, 132);
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#facc15';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 10;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.roundRect(-10, -6, 18, 11, 2); ctx.stroke();
          ctx.fillRect(-5, -9, 8, 2.5);
          ctx.fillRect(-13, -3, 3, 5);
          ctx.fillRect(8, -4, 3, 7);
          ctx.font = '900 6.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('CHECK', 0, 13);
          ctx.restore();
        }
      }
    }

    // 4. Универсальная художественная векторная каллиграфия для АБСОЛЮТНО ВСЕХ надписей на машинах (текущих и будущих)
    function drawUniversalArtisticLiveryText(c, v, dir, isDamaged, yPos = -18) {
      const text = (v.sideText || v.hoodText || '').trim();
      if (!text) return;

      c.save();
      c.scale(dir, 1);

      const upper = text.toUpperCase();
      let fillMain = '#ffffff';
      let fillTop = '#f8fafc';
      let strokeCol = '#090d16';
      let wingCol = null;

      if (isDamaged) {
        fillMain = '#64748b';
        fillTop = '#94a3b8';
      } else if (upper.includes('ДПС') || upper.includes('ППС') || upper.includes('ПОЛИЦ') || upper.includes('ОМОН')) {
        fillMain = '#1d4ed8';
        fillTop = '#60a5fa';
        strokeCol = '#ffffff';
        wingCol = '#ef4444';
      } else if (upper.includes('103') || upper.includes('03') || upper.includes('СКОРАЯ') || upper.includes('МЕД') || upper.includes('РЕАНИМ')) {
        fillMain = '#dc2626';
        fillTop = '#f87171';
        strokeCol = '#ffffff';
        wingCol = '#dc2626';
      } else if (upper.includes('РОСГВАРДИЯ')) {
        fillMain = '#881337';
        fillTop = '#f43f5e';
        strokeCol = '#ffffff';
        wingCol = '#facc15';
      } else if (upper.includes('СЛЕДСТВЕННЫЙ') || upper.includes('ПРОКУРАТУРА')) {
        fillMain = '#eab308';
        fillTop = '#fef08a';
        strokeCol = '#7f1d1d';
        wingCol = '#dc2626';
      } else if (upper.includes('ФСБ')) {
        fillMain = '#e0f2fe';
        fillTop = '#ffffff';
        strokeCol = '#1e3a8a';
        wingCol = '#38bdf8';
      } else if (upper.includes('ФСИН')) {
        fillMain = '#059669';
        fillTop = '#34d399';
        strokeCol = '#ffffff';
        wingCol = '#10b981';
      } else if (upper.includes('НОВОСТНАЯ') || upper.includes('ТРК')) {
        fillMain = '#facc15';
        fillTop = '#fef9c3';
        strokeCol = '#1e1b4b';
        wingCol = '#ec4899';
      } else if (upper.includes('ВАИ') || upper.includes('ВОЕННАЯ') || upper.includes('ВВО') || upper.includes('ВС РФ') || upper.includes('ГВАРДИЯ')) {
        fillMain = '#facc15';
        fillTop = '#fef08a';
        strokeCol = '#1b2415';
        wingCol = '#dc2626';
      } else {
        // Для любых будущих кастомных надписей
        fillMain = '#38bdf8';
        fillTop = '#e0f2fe';
        strokeCol = '#090d16';
        wingCol = '#38bdf8';
      }

      // Динамический наклон вперёд в стиле гоночной / ведомственной графики CRMP
      c.transform(1, 0, -0.24, 1, 0, 0);
      const fontSize = text.length > 16 ? 5.8 : (text.length > 10 ? 7.0 : 8.6);
      c.font = `900 ${fontSize}px "Arial Black", "Segoe UI", sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';

      const textW = c.measureText(text).width;

      // Объёмная тень под буквами
      c.fillStyle = 'rgba(0, 0, 0, 0.72)';
      c.fillText(text, -2.0, yPos + 1.0);

      // Чёткий контрастный контур вокруг каждой буквы
      c.lineJoin = 'round';
      c.lineWidth = 2.2;
      c.strokeStyle = strokeCol;
      c.strokeText(text, -3, yPos);

      // Двухцветный металлический градиент внутри букв
      const tGrad = c.createLinearGradient(0, yPos - fontSize * 0.55, 0, yPos + fontSize * 0.55);
      tGrad.addColorStop(0, fillTop);
      tGrad.addColorStop(0.55, fillMain);
      tGrad.addColorStop(1, fillTop);
      c.fillStyle = tGrad;
      c.fillText(text, -3, yPos);

      // Динамические аэродинамические полосы-крылья по бокам любой надписи
      if (!isDamaged && wingCol) {
        const wingStart = textW * 0.5 + 4;
        c.fillStyle = wingCol;
        c.fillRect(-3 - wingStart - 8, yPos - 1.5, 8, 1.3);
        c.fillRect(-3 - wingStart - 5, yPos + 0.8, 5, 1.1);
        c.fillRect(-3 + wingStart, yPos - 1.5, 8, 1.3);
        c.fillRect(-3 + wingStart, yPos + 0.8, 5, 1.1);
      }

      c.restore();
    }
    // 5. Фотореалистичный 2.5D-рендер для ВСЕХ текущих и будущих моделей транспорта
    function hexToRgb(hex) {
      const clean = (hex || '#1e293b').replace('#', '');
      const num = parseInt(clean.length === 3 ? clean.split('').map(x => x + x).join('') : clean, 16);
      return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
    }

    function shadeColor(hex, factor) {
      const { r, g, b } = hexToRgb(hex);
      const clamp = (v) => Math.max(0, Math.min(255, Math.round(v * factor)));
      return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
    }

    function getBrandStyle(v) {
      const s = `${v.id || ''} ${v.name || ''} ${v.body || ''} ${v.bodyStyle || ''}`.toLowerCase();
      if (s.includes('bmw') || s.includes('бмв')) return 'bmw';
      if (s.includes('r8') || s.includes('supercar')) return 'audi_r8';
      if (s.includes('audi') || s.includes('ауди')) return 'audi_sedan';
      if (s.includes('granta') || s.includes('гранта') || s.includes('vesta') || s.includes('веста') || s.includes('octavia') || s.includes('октавия')) return 'liftback_curved';
      if (s.includes('niva') || s.includes('нива') || s.includes('crossover') || s.includes('gle') || s.includes('explorer')) return 'crossover_curved';
      if (s.includes('aurus') || s.includes('maybach') || s.includes('rolls') || s.includes('s-class') || s.includes('w222') || s.includes('limo')) return 'luxury_curved';
      if (s.includes('camry') || s.includes('камри') || s.includes('sedan')) return 'sedan_curved';
      if (s.includes('patriot') || s.includes('уаз') || s.includes('gelik') || s.includes('g63') || s.includes('g_wagon')) return 'g_suv';
      if (s.includes('cruiser') || s.includes('lc200') || s.includes('lc300') || s.includes('suv')) return 'lux_suv';
      if (s.includes('buhanka') || s.includes('буханка')) return 'buhanka';
      if (s.includes('sprinter') || s.includes('transit') || s.includes('gazel') || s.includes('газель') || s.includes('multivan') || s.includes('minibus') || s.includes('minivan')) return 'van_curved';
      if (s.includes('armored') || s.includes('тигр') || s.includes('патруль')) return 'armored';
      if (s.includes('truck') || s.includes('камаз') || s.includes('урал') || s.includes('газ-3309') || s.includes('автозак')) return 'truck';
      if (s.includes('bus') || s.includes('паз')) return 'bus';
      if (s.includes('cybertruck')) return 'cybertruck';
      if (s.includes('tank') || s.includes('т-34')) return 'tank';
      if (s.includes('moto') || s.includes('мото')) return 'moto';
      return 'sedan_curved';
    }

    function drawCabinPeople(c, v, driverX, passX, seatY, isVan) {
      if (v.tint) return;
      const occs = [];
      if (VL.player && VL.player.inVehicle === v) occs.push({ ent: VL.player, x: driverX, drv: true });
      const npcs = VL.npcs || [];
      let pOff = 0;
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (!n) continue;
        if (n.inVehicle === v || (n.inVehicle === true && Math.hypot(n.x - v.x, n.y - v.y) < 95)) {
          occs.push({ ent: n, x: passX - pOff, drv: false });
          pOff += isVan ? 18 : 14;
          if (occs.length >= (isVan ? 4 : 2)) break;
        }
      }

      c.fillStyle = '#1e293b';
      c.beginPath(); c.roundRect(driverX - 5, seatY - 12, 3.5, 7, 1.5); c.roundRect(passX - 5, seatY - 12, 3.5, 7, 1.5); c.fill();
      c.strokeStyle = '#090d16'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(driverX + 8, seatY - 2); c.lineTo(driverX + 5, seatY - 9); c.stroke();

      for (let i = 0; i < occs.length; i++) {
        const { ent, x: ox, drv } = occs[i];
        const topCol = (ent.activeUniform && ent.activeUniform.top) || (ent.customStyle && ent.customStyle.topColor) || '#1d2026';
        const skinCol = (ent.appearance && ent.appearance.skinTone) || '#f1c6a7';
        const hairCol = (ent.appearance && ent.appearance.hairColor) || '#2c1b12';

        c.fillStyle = topCol;
        c.beginPath(); c.roundRect(ox - 4.5, seatY - 7, 9, 8, [3, 3, 0, 0]); c.fill();
        if (drv) {
          c.strokeStyle = topCol; c.lineWidth = 2.6;
          c.beginPath(); c.moveTo(ox + 1, seatY - 5); c.lineTo(ox + 7, seatY - 6); c.stroke();
        }
        c.fillStyle = skinCol;
        c.beginPath(); c.arc(ox + 0.5, seatY - 11.5, 4.2, 0, Math.PI * 2); c.fill();
        if (ent.activeUniform && ent.activeUniform.hat && ent.activeUniform.hat !== 'none') {
          c.fillStyle = '#0f172a';
          c.beginPath(); c.ellipse(ox + 0.8, seatY - 14.8, 6.2, 2.2, 0, 0, Math.PI * 2); c.fill();
        } else {
          c.fillStyle = hairCol;
          c.beginPath(); c.arc(ox, seatY - 12.2, 4.5, Math.PI * 0.75, Math.PI * 2.15); c.fill();
        }
      }
    }

    function drawUltraWheel(c, wx, wy, r, isHeavy, rot, isDamaged) {
      c.save();
      c.translate(wx, wy);
      c.fillStyle = '#030508';
      c.beginPath(); c.arc(0, -1, r + 3.4, Math.PI * 0.94, Math.PI * 2.06); c.fill();

      const tireGrad = c.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.52, 0, 0, r);
      tireGrad.addColorStop(0, isDamaged ? '#18181b' : '#2d323c');
      tireGrad.addColorStop(0.76, '#101319');
      tireGrad.addColorStop(1, '#05070a');
      c.fillStyle = tireGrad;
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();

      const rimR = r * (isHeavy ? 0.54 : 0.67);
      c.fillStyle = '#475569'; c.beginPath(); c.arc(0, 0, rimR * 0.88, 0, Math.PI * 2); c.fill();
      c.fillStyle = isHeavy ? '#1e293b' : '#dc2626';
      c.beginPath(); c.arc(-rimR * 0.42, -rimR * 0.22, rimR * 0.34, Math.PI * 0.65, Math.PI * 1.45); c.lineTo(0, 0); c.closePath(); c.fill();

      const rimGrad = c.createLinearGradient(-rimR, -rimR, rimR, rimR);
      rimGrad.addColorStop(0, isDamaged ? '#64748b' : '#ffffff');
      rimGrad.addColorStop(0.45, '#cbd5e1');
      rimGrad.addColorStop(1, '#1e293b');
      c.strokeStyle = rimGrad; c.lineWidth = isHeavy ? 2.6 : 1.8;
      c.beginPath(); c.arc(0, 0, rimR, 0, Math.PI * 2); c.stroke();

      const spokes = isHeavy ? 6 : 5;
      c.lineWidth = isHeavy ? 2.1 : 1.45;
      for (let k = 0; k < spokes; k++) {
        const baseA = (rot || 0) + (k * Math.PI * 2) / spokes;
        c.beginPath();
        c.moveTo(Math.cos(baseA) * (rimR * 0.24), Math.sin(baseA) * (rimR * 0.24));
        c.lineTo(Math.cos(baseA - 0.14) * (rimR * 0.95), Math.sin(baseA - 0.14) * (rimR * 0.95));
        c.moveTo(Math.cos(baseA) * (rimR * 0.24), Math.sin(baseA) * (rimR * 0.24));
        c.lineTo(Math.cos(baseA + 0.14) * (rimR * 0.95), Math.sin(baseA + 0.14) * (rimR * 0.95));
        c.stroke();
      }
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(0, 0, rimR * 0.28, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    function drawBrandGrilleAndPlate(c, v, style, halfL, bodyH, isDamaged) {
      c.save();
      // Нижний спортивный бампер / сплиттер
      c.fillStyle = isDamaged ? '#09090b' : '#0a0e16';
      c.beginPath(); c.roundRect(halfL - 5.5, -7, 7, 7.5, [1, 3.5, 3.5, 1]); c.fill();

      const gTop = -bodyH + 8.5;
      const gH = (style.includes('suv') || style === 'van_curved' || style === 'truck') ? 11 : 8.5;
      const gW = 4.4;

      // Фирменная решётка радиатора по марке
      c.fillStyle = '#06090f';
      c.strokeStyle = isDamaged ? '#334155' : (style === 'luxury_curved' ? '#facc15' : '#e2e8f0');
      c.lineWidth = style === 'luxury_curved' ? 1.4 : 1.05;
      c.beginPath();
      if (style === 'bmw') {
        // Фирменные двойные «ноздри» BMW
        c.roundRect(halfL - gW + 1, gTop, gW, gH * 0.46, 2);
        c.roundRect(halfL - gW + 1, gTop + gH * 0.52, gW, gH * 0.46, 2);
      } else {
        c.roundRect(halfL - gW + 1, gTop, gW, gH, [1, 3, 3, 1]);
      }
      c.fill(); c.stroke();

      // Ламели решётки
      c.strokeStyle = style === 'luxury_curved' ? '#f8fafc' : '#64748b';
      c.lineWidth = 0.75;
      c.beginPath();
      for (let gy = gTop + 2; gy < gTop + gH - 1.5; gy += 2.2) {
        c.moveTo(halfL - gW + 1.5, gy); c.lineTo(halfL + 0.5, gy);
      }
      c.stroke();

      // Эмблема бренда над решёткой (сине-белый круг BMW / кольца Audi / золотой герб Aurus)
      if (style === 'bmw') {
        c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(halfL - 1.5, gTop - 2.3, 1.6, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 0.6; c.stroke();
      } else if (style.startsWith('audi')) {
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 0.7;
        c.beginPath(); c.arc(halfL - 1.5, gTop - 2.2, 1.3, 0, Math.PI * 2); c.stroke();
      } else {
        c.fillStyle = style === 'luxury_curved' ? '#facc15' : '#e2e8f0';
        c.beginPath(); c.arc(halfL - 1.5, gTop - 2.2, 1.4, 0, Math.PI * 2); c.fill();
      }

      // Передний номер на бампере
      const isPolice = !!v.policePlate;
      c.fillStyle = isPolice ? '#1d4ed8' : '#ffffff';
      c.strokeStyle = '#090d16'; c.lineWidth = 0.7;
      c.beginPath(); c.roundRect(halfL - 1.2, -6.5, 3.3, 5.2, 0.8); c.fill(); c.stroke();
      c.fillStyle = isPolice ? '#ffffff' : '#0f172a';
      c.fillRect(halfL - 0.3, -5.5, 1.4, 2.4);
      c.fillStyle = '#dc2626';
      c.fillRect(halfL - 0.3, -2.5, 1.4, 0.9);
      c.restore();
    }

    function drawSmoothOpticsAndBeacons(c, v, noseX, headY, roofY, halfL, bodyH, isDamaged, t) {
      const lightsOn = !isDamaged && v.engineOn && v.lightsMode > 0;
      const isHigh = v.lightsMode === 2;

      if (lightsOn) {
        const beamLen = isHigh ? 255 : 155;
        const spreadTop = isHigh ? -34 : -18;
        const spreadBot = isHigh ? 44 : 26;

        c.save();
        const aura = c.createRadialGradient(noseX + 25, headY + 6, 4, noseX + beamLen * 0.45, headY + 10, beamLen * 0.65);
        aura.addColorStop(0, isHigh ? 'rgba(224, 242, 254, 0.42)' : 'rgba(254, 249, 195, 0.32)');
        aura.addColorStop(0.55, 'rgba(186, 230, 253, 0.12)');
        aura.addColorStop(1, 'rgba(186, 230, 253, 0)');
        c.fillStyle = aura;
        c.beginPath(); c.ellipse(noseX + beamLen * 0.42, headY + 8, beamLen * 0.55, spreadBot * 1.15, 0.04, 0, Math.PI * 2); c.fill();

        const beam = c.createLinearGradient(noseX, headY, noseX + beamLen, headY + 8);
        beam.addColorStop(0, isHigh ? 'rgba(255, 255, 255, 0.58)' : 'rgba(254, 249, 195, 0.44)');
        beam.addColorStop(0.4, 'rgba(224, 242, 254, 0.2)');
        beam.addColorStop(1, 'rgba(186, 230, 253, 0)');
        c.fillStyle = beam;
        c.beginPath();
        c.moveTo(noseX, headY - 2);
        c.quadraticCurveTo(noseX + beamLen * 0.5, spreadTop * 0.7, noseX + beamLen, spreadTop);
        c.lineTo(noseX + beamLen, spreadBot);
        c.quadraticCurveTo(noseX + beamLen * 0.5, spreadBot * 0.75, noseX, headY + 4);
        c.closePath(); c.fill();
        c.restore();
      }

      // Линзованная фара с «ангельскими глазками» / ДХО
      c.save();
      c.fillStyle = isDamaged ? '#18181b' : '#090d16';
      c.strokeStyle = '#475569'; c.lineWidth = 0.8;
      c.beginPath(); c.roundRect(noseX - 9, headY - 1, 9, 5.5, [2, 3.5, 2, 1]); c.fill(); c.stroke();
      if (!isDamaged) {
        c.fillStyle = lightsOn ? '#ffffff' : '#cbd5e1';
        c.beginPath(); c.arc(noseX - 5.8, headY + 2, 1.6, 0, Math.PI * 2); c.arc(noseX - 2.3, headY + 2, 1.7, 0, Math.PI * 2); c.fill();
        c.strokeStyle = lightsOn ? '#38bdf8' : '#94a3b8'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(noseX - 8.5, headY - 0.2); c.lineTo(noseX - 1, headY + 0.5); c.stroke();
        if (lightsOn) {
          const lg = c.createRadialGradient(noseX - 2, headY + 2, 0.5, noseX - 2, headY + 2, 15);
          lg.addColorStop(0, 'rgba(255, 255, 255, 0.95)'); lg.addColorStop(0.45, 'rgba(186, 230, 253, 0.45)'); lg.addColorStop(1, 'rgba(186, 230, 253, 0)');
          c.fillStyle = lg; c.beginPath(); c.arc(noseX - 2, headY + 2, 15, 0, Math.PI * 2); c.fill();
        }
      }
      c.restore();

      // Плавные проблесковые маячки и стробоскопы
      if (isDamaged) return;
      const pulse = Math.sin(t * 16) > 0;
      const fastFlash = Math.sin(t * 28) > 0;
      const isRB = v.beacon === 'rb_bar';

      if (v.lightbarOn || v.grilleStrobesOn) {
        const isRed = isRB && !pulse;
        const gx = pulse ? -24 : 26;
        const rg = c.createRadialGradient(gx, 8, 4, gx, 8, 125);
        rg.addColorStop(0, isRed ? 'rgba(239, 68, 68, 0.42)' : 'rgba(56, 189, 248, 0.42)');
        rg.addColorStop(0.5, isRed ? 'rgba(220, 38, 38, 0.14)' : 'rgba(2, 132, 199, 0.14)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = rg; c.beginPath(); c.ellipse(gx, 8, 125, 42, 0, 0, Math.PI * 2); c.fill();
      }

      if (v.grilleStrobesOn && v.strobes) {
        const sx = halfL - 2.5, sy = -bodyH + 12.5;
        c.fillStyle = fastFlash ? '#e0f2fe' : '#1d4ed8';
        c.fillRect(sx - 1.5, sy - 2, 3, 4);
        if (fastFlash) {
          const sa = c.createRadialGradient(sx, sy, 1, sx, sy, 18);
          sa.addColorStop(0, 'rgba(186, 230, 253, 0.85)'); sa.addColorStop(1, 'rgba(56, 189, 248, 0)');
          c.fillStyle = sa; c.beginPath(); c.arc(sx, sy, 18, 0, Math.PI * 2); c.fill();
        }
      }

      if (v.beacon === 'single_blue') {
        const act = v.lightbarOn && pulse;
        c.fillStyle = act ? '#bae6fd' : '#1d4ed8';
        c.beginPath(); c.roundRect(4, roofY - 6.8, 7.2, 6.8, 2.5); c.fill();
        if (act) {
          const au = c.createRadialGradient(7.5, roofY - 4, 1, 7.5, roofY - 4, 26);
          au.addColorStop(0, 'rgba(186, 230, 253, 0.9)'); au.addColorStop(1, 'rgba(56, 189, 248, 0)');
          c.fillStyle = au; c.beginPath(); c.arc(7.5, roofY - 4, 26, 0, Math.PI * 2); c.fill();
        }
      } else if (v.beacon === 'rb_bar' || v.beacon === 'blue_bar') {
        c.fillStyle = '#0f172a'; c.fillRect(-11, roofY - 2.4, 22, 2.4);
        const lAct = v.lightbarOn && pulse, rAct = v.lightbarOn && !pulse;
        c.fillStyle = lAct ? '#e0f2fe' : '#0284c7';
        c.beginPath(); c.roundRect(-10, roofY - 6.8, 9.8, 4.4, [2, 0, 0, 0]); c.fill();
        c.fillStyle = rAct ? (isRB ? '#fecaca' : '#e0f2fe') : (isRB ? '#991b1b' : '#1d4ed8');
        c.beginPath(); c.roundRect(0.2, roofY - 6.8, 9.8, 4.4, [0, 2, 0, 0]); c.fill();
        if (lAct || rAct) {
          const bx = lAct ? -5 : 5, isRed = rAct && isRB;
          const au = c.createRadialGradient(bx, roofY - 5, 1, bx, roofY - 5, 28);
          au.addColorStop(0, isRed ? 'rgba(254, 202, 202, 0.95)' : 'rgba(224, 242, 254, 0.95)');
          au.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = au; c.beginPath(); c.arc(bx, roofY - 5, 28, 0, Math.PI * 2); c.fill();
        }
      }
      if (v.rearBeacon) {
        c.fillStyle = (v.lightbarOn && !pulse) ? '#e0f2fe' : '#1d4ed8';
        c.beginPath(); c.roundRect(-halfL + 10, roofY - 5.8, 6.2, 5.8, 2); c.fill();
      }
    }
    function drawCurvedBrandBody(c, v, style, halfL, bodyH, roofH, cGrad, baseCol, daylight, isDamaged) {
      c.fillStyle = cGrad;
      c.strokeStyle = '#060911';
      c.lineWidth = 1.6;

      // 1. BMW (M5 F90 / F10 / M8): агрессивный покатый "акулий" нос, спортивная крыша, изгиб Хофмайстера и спойлер
      if (style === 'bmw') {
        c.beginPath();
        c.moveTo(-halfL, 2);
        c.quadraticCurveTo(-halfL - 1, -bodyH + 4, -halfL + 8, -bodyH + 1);
        c.lineTo(-halfL + 22, -bodyH);
        c.bezierCurveTo(-halfL + 34, -bodyH - roofH, halfL - 52, -bodyH - roofH - 1, halfL - 36, -bodyH);
        c.quadraticCurveTo(halfL - 14, -bodyH + 1, halfL - 1, -bodyH + 6);
        c.quadraticCurveTo(halfL + 2, -bodyH + 12, halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        // Карбоновый сплиттер-спойлер на крышке багажника BMW M
        c.fillStyle = '#090d16';
        c.beginPath(); c.roundRect(-halfL + 3, -bodyH - 2.5, 11, 2.5, 1); c.fill();

        // Остекление с фирменным изгибом Хофмайстера
        c.fillStyle = v.tint ? '#020408' : (daylight > 0.4 ? 'rgba(51, 65, 85, 0.55)' : 'rgba(15, 23, 42, 0.7)');
        c.beginPath();
        c.moveTo(-halfL + 26, -bodyH - 1);
        c.bezierCurveTo(-halfL + 36, -bodyH - roofH + 3.5, halfL - 54, -bodyH - roofH + 3, halfL - 40, -bodyH - 1);
        c.closePath(); c.fill();
        drawCabinPeople(c, v, 10, -14, -bodyH - 1, false);
        c.fillStyle = '#090d16'; c.fillRect(-3, -bodyH - roofH + 3, 4.5, roofH - 3);
        return;
      }

      // 2. AUDI R8 V10 (клиновидный низкий суперкар с карбоновой боковой накладкой и антикрылом)
      if (style === 'audi_r8') {
        c.beginPath();
        c.moveTo(-halfL, 2);
        c.lineTo(-halfL + 3, -bodyH + 2);
        c.bezierCurveTo(-halfL + 26, -bodyH - roofH + 1, halfL - 58, -bodyH - roofH + 1, halfL - 36, -bodyH + 2);
        c.quadraticCurveTo(halfL - 12, -bodyH + 4, halfL, -bodyH + 9);
        c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        // Фирменная боковая карбоновая накладка (Sideblade) + заднее антикрыло
        c.fillStyle = '#18181b';
        c.beginPath(); c.roundRect(-24, -bodyH - roofH + 6, 15, bodyH + roofH - 9, 3); c.fill();
        c.fillRect(-halfL + 2, -bodyH - 6.5, 15, 3);

        c.fillStyle = v.tint ? '#020408' : 'rgba(30, 41, 59, 0.58)';
        c.beginPath();
        c.moveTo(-18, -bodyH - 1);
        c.quadraticCurveTo(2, -bodyH - roofH + 4, halfL - 40, -bodyH + 1);
        c.closePath(); c.fill();
        drawCabinPeople(c, v, 12, -8, -bodyH + 1, false);
        return;
      }

      // 3. LADA GRANTA / SKODA OCTAVIA (плавный округлый лифтбек с покатой пятой дверью и X-выштамповкой)
      if (style === 'liftback_curved') {
        c.beginPath();
        c.moveTo(-halfL, 2);
        c.quadraticCurveTo(-halfL + 2, -bodyH + 2, -halfL + 10, -bodyH + 1);
        c.bezierCurveTo(-halfL + 28, -bodyH - roofH, halfL - 48, -bodyH - roofH, halfL - 30, -bodyH);
        c.quadraticCurveTo(halfL - 10, -bodyH + 1, halfL - 1, -bodyH + 5);
        c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        // Фирменная X-выштамповка Lada на боковине
        c.strokeStyle = 'rgba(0, 0, 0, 0.35)'; c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(-28, -bodyH + 4); c.quadraticCurveTo(-18, -10, -32, -2); c.moveTo(26, -bodyH + 4); c.quadraticCurveTo(16, -10, 30, -2); c.stroke();

        c.fillStyle = v.tint ? '#020408' : 'rgba(51, 65, 85, 0.55)';
        c.beginPath();
        c.moveTo(-halfL + 14, -bodyH - 1);
        c.bezierCurveTo(-halfL + 30, -bodyH - roofH + 3.5, halfL - 50, -bodyH - roofH + 3.5, halfL - 33, -bodyH - 1);
        c.closePath(); c.fill();
        drawCabinPeople(c, v, 8, -14, -bodyH - 1, false);
        c.fillStyle = '#090d16'; c.fillRect(-3, -bodyH - roofH + 3, 4.5, roofH - 3);
        return;
      }

      // 4. ПРЕДСТАВИТЕЛЬСКИЕ И БИЗНЕС-СЕДАНЫ (Aurus, Maybach, S-Class, Camry, Audi A6) — плавные округлые обводы
      if (style === 'luxury_curved' || style === 'sedan_curved' || style === 'audi_sedan') {
        c.beginPath();
        c.moveTo(-halfL, 2);
        c.quadraticCurveTo(-halfL + 1, -bodyH + 2, -halfL + 14, -bodyH);
        c.bezierCurveTo(-halfL + 34, -bodyH - roofH, halfL - 50, -bodyH - roofH, halfL - 32, -bodyH);
        c.quadraticCurveTo(halfL - 12, -bodyH + 1, halfL - 1, -bodyH + 3.5);
        c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        c.fillStyle = v.tint ? '#020408' : 'rgba(51, 65, 85, 0.55)';
        c.beginPath();
        c.moveTo(-halfL + 18, -bodyH - 1);
        c.bezierCurveTo(-halfL + 36, -bodyH - roofH + 3.5, halfL - 52, -bodyH - roofH + 3.5, halfL - 35, -bodyH - 1);
        c.closePath(); c.fill();
        drawCabinPeople(c, v, 10, -16, -bodyH - 1, false);

        // Хромированная центральная стойка для Maybach/Aurus
        c.fillStyle = style === 'luxury_curved' ? '#e2e8f0' : '#090d16';
        c.fillRect(-2, -bodyH - roofH + 3, 5, roofH - 3);
        return;
      }

      // 5. МИКРОАВТОБУСЫ И БУХАНКА (плавная аэродинамическая кабина)
      if (style === 'van_curved' || style === 'buhanka') {
        c.beginPath();
        c.moveTo(-halfL, 2);
        c.lineTo(-halfL + 3, -bodyH - roofH + 6);
        c.quadraticCurveTo(-halfL + 4, -bodyH - roofH, -halfL + 14, -bodyH - roofH);
        c.lineTo(halfL - 38, -bodyH - roofH);
        c.quadraticCurveTo(halfL - 22, -bodyH - roofH + 2, halfL - 16, -bodyH + 2);
        c.quadraticCurveTo(halfL - 4, -bodyH + 4, halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        c.fillStyle = v.tint ? '#020408' : 'rgba(15, 23, 42, 0.62)';
        c.beginPath(); c.moveTo(halfL - 34, -bodyH - roofH + 5); c.lineTo(halfL - 19, -bodyH + 1); c.lineTo(halfL - 34, -bodyH + 1); c.closePath(); c.fill();
        c.fillRect(-halfL + 12, -bodyH - roofH + 5, halfL * 2 - 54, 15.5);
        drawCabinPeople(c, v, halfL - 38, halfL - 56, -bodyH - 1, true);
        c.fillStyle = baseCol; c.fillRect(-22, -bodyH - roofH + 5, 4.5, 15.5); c.fillRect(14, -bodyH - roofH + 5, 4.5, 15.5);
        if (v.hasSatellite) { c.fillStyle = '#f8fafc'; c.beginPath(); c.ellipse(-18, -bodyH - roofH - 4, 14, 4.8, -0.25, 0, Math.PI * 2); c.fill(); }
        return;
      }

      // 6. ВСЕ ВНЕДОРОЖНИКИ И КРОССОВЕРЫ (плавный кроссовер/LC200 или рубленый Patriot/G63)
      const isBoxy = style === 'g_suv' || style === 'armored';
      c.beginPath();
      c.moveTo(-halfL, 2);
      if (isBoxy) {
        c.lineTo(-halfL + 6, -bodyH - roofH + 2);
        c.lineTo(halfL - 40, -bodyH - roofH + 2);
      } else {
        c.quadraticCurveTo(-halfL + 2, -bodyH - roofH + 6, -halfL + 14, -bodyH - roofH + 2);
        c.lineTo(halfL - 44, -bodyH - roofH + 2);
      }
      c.quadraticCurveTo(halfL - 30, -bodyH - roofH + 3, halfL - 24, -bodyH);
      c.quadraticCurveTo(halfL - 6, -bodyH + 1, halfL, 2);
      c.closePath(); c.fill(); c.stroke();

      c.fillStyle = v.tint ? '#020408' : 'rgba(15, 23, 42, 0.62)';
      c.beginPath();
      c.moveTo(-halfL + 14, -bodyH - 1); c.lineTo(-halfL + 18, -bodyH - roofH + 6);
      c.lineTo(halfL - 44, -bodyH - roofH + 6); c.lineTo(halfL - 28, -bodyH - 1);
      c.closePath(); c.fill();
      drawCabinPeople(c, v, 10, -14, -bodyH - 1, false);
      c.fillStyle = '#cbd5e1'; c.fillRect(-halfL + 36, 0, halfL * 2 - 72, 3);
    }

    function drawCrmpMasterVehicle(c, v, isGhost = false) {
      const style = getBrandStyle(v);
      const t = VL.time ? VL.time.elapsed : 0;
      const scr = VL.worldToScreen(v.x, v.y, 0);
      const s = scr.scale * 1.25;
      const dir = v.dir || 1;
      const airOffset = (v.airRideLevel || 0) * -4.5;
      const daylight = (VL.env && VL.env.daylight !== undefined) ? VL.env.daylight : 0.85;
      const isDamaged = !!(v.isBurning || v.isDestroyed || (v.health !== undefined && v.health <= 35));

      const isTruck = style === 'truck';
      const isVan = style === 'van_curved' || style === 'buhanka';
      const isLimo = style === 'luxury_curved';
      const isSuv = style.includes('suv') || style === 'crossover_curved' || style === 'armored';

      const len = isTruck ? 196 : (style === 'bus' ? 188 : (isLimo ? 190 : (isVan ? 172 : (isSuv ? 164 : (style === 'moto' ? 78 : 160)))));
      const halfL = len * 0.5;
      const bodyH = isTruck ? 32 : (style === 'bus' ? 50 : (isVan ? 36 : (isSuv ? 30 : (style === 'moto' ? 20 : 24))));
      const roofH = isTruck ? 27 : (style === 'bus' ? 0 : (isVan ? 15 : (isSuv ? 22 : (style === 'moto' ? 0 : 16.5))));

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s * dir, s);
      if (isGhost) c.globalAlpha = 0.58;

      const outerShadow = c.createRadialGradient(0, 7, 10, 0, 7, halfL + 24);
      outerShadow.addColorStop(0, 'rgba(2, 4, 9, 0.9)'); outerShadow.addColorStop(1, 'rgba(2, 4, 9, 0)');
      c.fillStyle = outerShadow; c.beginPath(); c.ellipse(0, 7, halfL + 22, 27, 0, 0, Math.PI * 2); c.fill();

      c.save();
      c.translate(0, airOffset);

      if (style === 'tank' || style === 'moto' || style === 'truck' || style === 'bus' || style === 'cybertruck') {
        if (style === 'tank') {
          c.fillStyle = '#121518'; c.beginPath(); c.roundRect(-86, -12, 172, 24, 11); c.fill();
          for (let kx = -64; kx <= 64; kx += 32) { c.fillStyle = '#3f4d34'; c.beginPath(); c.arc(kx, 1, 10.5, 0, Math.PI * 2); c.fill(); }
          c.fillStyle = '#3f4d34'; c.beginPath(); c.moveTo(-84, -11); c.lineTo(-70, -30); c.lineTo(58, -30); c.lineTo(88, -11); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(-32, -30); c.lineTo(-22, -50); c.lineTo(28, -50); c.lineTo(40, -30); c.closePath(); c.fill();
          c.fillRect(36, -42, 74, 5.5); c.fillStyle = '#dc2626'; c.beginPath(); c.arc(6, -39, 5, 0, Math.PI * 2); c.fill();
        } else if (style === 'moto') {
          drawUltraWheel(c, -34, 5, 14, false, v.wheelAngle, isDamaged); drawUltraWheel(c, 34, 5, 14, false, v.wheelAngle, isDamaged);
          c.fillStyle = isDamaged ? '#475569' : '#ffffff';
          c.beginPath(); c.moveTo(-38, -12); c.lineTo(-14, -23); c.lineTo(14, -27); c.lineTo(36, -12); c.lineTo(22, -2); c.lineTo(-32, -4); c.closePath(); c.fill();
          c.fillStyle = '#1d4ed8'; c.fillRect(-34, -13, 58, 4.5);
          drawSmoothOpticsAndBeacons(c, v, 35, -14, -40, 36, 20, isDamaged || isGhost, t);
        } else if (style === 'truck') {
          const baseCol = isDamaged ? '#18181b' : (v.color || '#3f4d34');
          c.fillStyle = '#14171c'; c.fillRect(-halfL + 6, -7, len - 14, 7);
          c.fillStyle = baseCol; c.beginPath(); c.moveTo(halfL - 56, -6); c.lineTo(halfL - 56, -bodyH - roofH); c.lineTo(halfL - 14, -bodyH - roofH); c.lineTo(halfL - 2, -bodyH + 5); c.lineTo(halfL, -6); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = 'rgba(15, 23, 42, 0.65)'; c.fillRect(halfL - 34, -bodyH - roofH + 6, 20, 15);
          drawCabinPeople(c, v, halfL - 24, halfL - 32, -bodyH - roofH + 20, false);
          c.fillStyle = isDamaged ? '#18181b' : (v.secondaryColor || baseCol);
          c.beginPath(); c.roundRect(-halfL + 2, -bodyH - roofH - 2, len - 62, bodyH + roofH - 6, 4); c.fill(); c.stroke();
          drawBrandGrilleAndPlate(c, v, style, halfL, bodyH, isDamaged);
          drawSmoothOpticsAndBeacons(c, v, halfL - 1, -bodyH + 5, -bodyH - roofH, halfL, bodyH, isDamaged || isGhost, t);
        } else if (style === 'bus') {
          c.fillStyle = v.color || '#3f4d34'; c.beginPath(); c.roundRect(-halfL, -bodyH, len, bodyH + 2, [8, 12, 3, 3]); c.fill(); c.stroke();
          c.fillStyle = 'rgba(15, 23, 42, 0.65)';
          for (let wx = -halfL + 10; wx <= halfL - 32; wx += 26) { c.beginPath(); c.roundRect(wx, -bodyH + 7, 21, 18, 3); c.fill(); }
          drawCabinPeople(c, v, halfL - 22, halfL - 48, -bodyH + 23, true);
        } else if (style === 'cybertruck') {
          c.fillStyle = '#1e3a8a'; c.beginPath(); c.moveTo(-halfL, 2); c.lineTo(-halfL + 2, -26); c.lineTo(-6, -49); c.lineTo(halfL - 2, -22); c.lineTo(halfL, 2); c.closePath(); c.fill(); c.stroke();
        }
        drawUniversalArtisticLiveryText(c, v, dir, isDamaged, -17);
        c.restore();
        if (style !== 'tank' && style !== 'moto') {
          const wR = isTruck || style === 'bus' ? 16 : 14.5;
          const wP = isTruck ? [-halfL + 23, -halfL + 60, halfL - 27] : [-halfL + 29, halfL - 29];
          wP.forEach(wx => drawUltraWheel(c, wx, 5, wR, true, v.wheelAngle, isDamaged));
        }
        c.restore();
        return;
      }

      const baseCol = isDamaged ? shadeColor(v.color || '#1e293b', 0.42) : (v.color || '#1e293b');
      const cGrad = c.createLinearGradient(0, -bodyH - roofH, 0, 4);
      cGrad.addColorStop(0, shadeColor(baseCol, 1.9));
      cGrad.addColorStop(0.24, shadeColor(baseCol, 1.28));
      cGrad.addColorStop(0.5, baseCol);
      cGrad.addColorStop(0.84, shadeColor(baseCol, 0.9));
      cGrad.addColorStop(1, '#04060a');

      drawCurvedBrandBody(c, v, style, halfL, bodyH, roofH, cGrad, baseCol, daylight, isDamaged);
      drawBrandGrilleAndPlate(c, v, style, halfL, bodyH, isDamaged);

      // Двери, ручки и зеркала
      c.strokeStyle = 'rgba(0,0,0,0.58)'; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(-2, -bodyH + 1); c.lineTo(-2, -1); c.moveTo(32, -bodyH + 2); c.quadraticCurveTo(34, -bodyH * 0.5, 30, -1); c.stroke();
      c.fillStyle = isDamaged ? '#3f3f46' : '#f8fafc';
      c.fillRect(-20, -bodyH + 6.5, 8, 2.3); c.fillRect(14, -bodyH + 6.5, 8, 2.3);
      c.fillStyle = baseCol; c.beginPath(); c.roundRect(halfL - 37, -bodyH - 4.8, 7, 4.8, 2); c.fill();

      // Ведомственная полоса, герб, крест СМП и универсальная каллиграфия надписей
      if (v.stripe && !isDamaged) {
        c.fillStyle = v.stripe; c.fillRect(-halfL + 6, -13.5, len - 12, 4.8);
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(17, -18.5, 3.8, 0, Math.PI * 2); c.fill();
      }
      if (v.isMedical && !isDamaged) {
        c.fillStyle = '#dc2626'; c.fillRect(-halfL + 16, -27, 12, 3.5); c.fillRect(-halfL + 20.2, -31.2, 3.5, 12);
      }
      drawUniversalArtisticLiveryText(c, v, dir, isDamaged, -17);

      // Задний фонарь + передняя оптика + маячки
      c.fillStyle = isDamaged ? '#450a0a' : '#dc2626'; c.beginPath(); c.roundRect(-halfL, -bodyH + 4, 6, 6.2, 1.5); c.fill();
      drawSmoothOpticsAndBeacons(c, v, halfL - 1, -bodyH + 5, -bodyH - roofH, halfL, bodyH, isDamaged || isGhost, t);

      c.restore();
      const wheelR = isSuv ? 15 : 13.5;
      [-halfL + 29, halfL - 29].forEach(wx => drawUltraWheel(c, wx, 5, wheelR, isSuv, v.wheelAngle, isDamaged));
      c.restore();

      // Госномер над машиной
      c.save(); c.translate(scr.x, scr.y); c.scale(s, s);
      const topY = -bodyH - roofH - 14 + airOffset;
      if (isGhost) {
        c.fillStyle = '#38bdf8'; c.font = '900 10.5px sans-serif'; c.textAlign = 'center'; c.fillText(`ЛКМ: Поставить ${v.name}`, 0, topY);
      } else {
        const isPol = !!v.policePlate;
        c.fillStyle = isPol ? '#1d4ed8' : '#f8fafc'; c.strokeStyle = isPol ? '#ffffff' : '#0f172a'; c.lineWidth = 1.1;
        c.beginPath(); c.roundRect(-35, topY - 11.5, 70, 13.5, 2.5); c.fill(); c.stroke();
        c.fillStyle = isPol ? '#ffffff' : '#0f172a'; c.font = '900 8.5px monospace'; c.textAlign = 'center'; c.fillText(v.plate || 'В100ОР 25', 0, topY - 2.2);
      }
      c.restore();
    }

    // Регистрация слоёв следов шин, машин и эффектов (выхлоп, пыль торможения, пламя нитро, искры)
    VL.registerLayer('ground', (c) => {
      if (!tireTracks.length || typeof VL.worldToScreen !== 'function') return;
      c.save();
      for (let i = 0; i < tireTracks.length; i++) {
        const tr = tireTracks[i];
        const scr = VL.worldToScreen(tr.x, tr.y, 0);
        c.fillStyle = `rgba(8, 10, 14, ${tr.alpha.toFixed(2)})`;
        c.fillRect(scr.x - 6 * scr.scale, scr.y - 1.5 * scr.scale, 12 * scr.scale, 3 * scr.scale);
      }
      c.restore();
    }, 35.5);

    VL.registerLayer('entities', (c) => {
      const list = VL.fractionVehicles || [];
      const sorted = [...list].sort((a, b) => a.y - b.y);
      for (let i = 0; i < sorted.length; i++) drawCrmpMasterVehicle(c, sorted[i], false);

      for (let i = 0; i < fxParticles.length; i++) {
        const pt = fxParticles[i];
        const scr = VL.worldToScreen(pt.x, pt.y, 0);
        const ratio = Math.max(0, pt.life / pt.maxLife);
        const r = pt.size * scr.scale;
        c.save();
        if (pt.kind === 'nitro_flame') {
          c.fillStyle = ratio > 0.5 ? `rgba(56, 189, 248, ${ratio})` : `rgba(249, 115, 22, ${ratio})`;
          c.beginPath(); c.arc(scr.x, scr.y, r, 0, Math.PI * 2); c.fill();
        } else if (pt.kind === 'spark') {
          c.fillStyle = `rgba(250, 204, 21, ${ratio})`;
          c.fillRect(scr.x, scr.y, r * 1.8, r);
        } else {
          c.fillStyle = `rgba(226, 232, 240, ${(ratio * 0.34).toFixed(2)})`;
          c.beginPath(); c.arc(scr.x, scr.y, r, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
    }, 55);
  });
})();
