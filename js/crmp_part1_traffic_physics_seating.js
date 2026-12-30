(function () {
  'use strict';

  VL.registerModule('crmp_part1_traffic_physics_seating', function (VL) {
    if (VL._events && Array.isArray(VL._events.update)) {
      VL._events.update = VL._events.update.filter(fn => {
        const str = fn.toString();
        return !str.includes('resolveVehicleCollisions') && !str.includes('torqueCurve');
      });
    }

    // 1. Точные координаты Владивостока: набережная вверху (Y: -155..55), 2 полосы дороги ниже (Y: 235 и Y: 375)
    VL.districtTrafficProfiles = VL.districtTrafficProfiles || {
      default: {
        laneCount: 2,
        lanes: [
          { y: 235, yieldY: 182, dir: -1, speed: 155, name: 'Верхняя полоса (влево)' },
          { y: 375, yieldY: 428, dir: 1,  speed: 165, name: 'Нижняя полоса (вправо)' }
        ],
        hasSidewalk: true,
        sidewalkZones: [
          { minY: -150, maxY: 50, name: 'Пешеходная брусчатка набережной' }
        ],
        maxCars: 8,
        maxPeds: 14
      }
    };

    VL.getCurrentTrafficProfile = function () {
      const dId = (VL.currentDistrict && VL.currentDistrict.id) || 'default';
      return VL.districtTrafficProfiles[dId] || VL.districtTrafficProfiles.default;
    };

    VL.trafficVehicles = VL.trafficVehicles || [];
    VL.trafficPedestrians = VL.trafficPedestrians || [];
    VL.trafficReactionBubbles = VL.trafficReactionBubbles || [];

    if (typeof VL.registerCommand === 'function') {
      VL.registerCommand('traffic', (args) => {
        const prof = VL.getCurrentTrafficProfile();
        const val = parseInt(args[0], 10);
        if (isNaN(val) || val < 0 || val > 40) {
          VL.addChatMessage(`[Трафик] Текущая плотность: ${prof.maxCars} авто. Использование: /traffic [0..40]`, '#38bdf8');
          return;
        }
        prof.maxCars = val;
        while (VL.trafficVehicles.length > val) VL.trafficVehicles.pop();
        VL.addChatMessage(`[Трафик] Плотность потока установлена на ${val} авто (полос: ${prof.laneCount}).`, '#4ade80');
      });

      VL.registerCommand('peds', (args) => {
        const prof = VL.getCurrentTrafficProfile();
        const val = parseInt(args[0], 10);
        if (isNaN(val) || val < 0 || val > 50) {
          VL.addChatMessage(`[Пешеходы] Текущая плотность: ${prof.maxPeds} чел. Использование: /peds [0..50]`, '#38bdf8');
          return;
        }
        prof.maxPeds = val;
        while (VL.trafficPedestrians.length > val) VL.trafficPedestrians.pop();
        VL.addChatMessage(`[Пешеходы] Плотность пешеходов на набережной установлена на ${val} чел.`, '#4ade80');
      });
    }

    // 2. Монофонический плеер оригинальных файлов из папки sounds/ (без ИИ-генерации)
    let currentVoiceAudio = null;
    let isHornHeld = false;
    let lastSignalPulseTime = 0;
    let lastCivilHornTime = 0;

    function resolveUserSoundUrl(key) {
      if (VL.soundEngine && VL.soundEngine.sounds && VL.soundEngine.sounds[key]) {
        const entry = VL.soundEngine.sounds[key];
        if (typeof entry === 'string') return entry;
        if (entry && entry.src) return entry.src;
      }
      const fallbackMap = {
        sgu1: 'sounds/sgu1.mp3',
        sgu2: 'sounds/sgu2.mp3',
        horn: 'sounds/horn.mp3',
        siren: 'sounds/siren.mp3'
      };
      return fallbackMap[key] || `sounds/${key}.mp3`;
    }

    function stopCurrentVoiceAudio() {
      if (currentVoiceAudio) {
        try {
          currentVoiceAudio.pause();
          currentVoiceAudio.currentTime = 0;
        } catch (_) {}
        currentVoiceAudio = null;
      }
    }

    function playUserSoundMonophonic(key, loopWhileHeld = false) {
      stopCurrentVoiceAudio();
      if (VL.soundEngine && typeof VL.soundEngine.stopAllOneShots === 'function') {
        VL.soundEngine.stopAllOneShots();
      }

      if (key === 'sgu1' || key === 'sgu2') lastSignalPulseTime = performance.now();
      else lastCivilHornTime = performance.now();

      try {
        const src = resolveUserSoundUrl(key);
        const audio = new Audio(src);
        audio.volume = 0.85;
        audio.loop = !!loopWhileHeld;
        currentVoiceAudio = audio;
        audio.play().catch(() => {
          if (VL.soundEngine && typeof VL.soundEngine.playOneShot === 'function') {
            VL.soundEngine.playOneShot(key);
          }
        });
      } catch (_) {}
    }

    function bindUserSguButtons() {
      const g1 = document.getElementById('vl-sgu3-g1');
      const g2 = document.getElementById('vl-sgu3-g2');
      if (g1) {
        g1.onpointerdown = (e) => {
          e.preventDefault();
          isHornHeld = true;
          playUserSoundMonophonic('sgu1', true);
        };
      }
      if (g2) {
        g2.onpointerdown = (e) => {
          e.preventDefault();
          isHornHeld = true;
          playUserSoundMonophonic('sgu2', true);
        };
      }
    }

    window.addEventListener('pointerup', () => {
      if (isHornHeld) {
        isHornHeld = false;
        stopCurrentVoiceAudio();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.code !== 'KeyH' || VL.isInputBlocked()) return;
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      e.stopImmediatePropagation();
      isHornHeld = true;
      playUserSoundMonophonic(veh.isService ? 'sgu1' : 'horn', true);
    }, true);

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyH' && isHornHeld) {
        isHornHeld = false;
        stopCurrentVoiceAudio();
      }
    }, true);

    // 3. Меню выбора места при посадке (F) и плавная анимация посадки/высадки ботов
    const seatMenuStyle = document.createElement('style');
    seatMenuStyle.textContent = `
      #vl-seat-picker {
        position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 95;
        width: 280px; padding: 14px; border-radius: 16px;
        background: rgba(10, 14, 24, 0.95); border: 1px solid rgba(56, 189, 248, 0.5);
        box-shadow: 0 20px 50px rgba(0,0,0,0.85); backdrop-filter: blur(12px);
        display: none; flex-direction: column; gap: 8px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #fff;
      }
      #vl-seat-picker.open { display: flex; }
      .vl-seat-btn {
        padding: 9px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.14);
        background: rgba(30, 41, 59, 0.72); color: #f8fafc; font-size: 12px; font-weight: 800;
        cursor: pointer; display: flex; justify-content: space-between; align-items: center;
      }
      .vl-seat-btn:hover { background: rgba(56, 189, 248, 0.25); border-color: #38bdf8; }
    `;
    document.head.appendChild(seatMenuStyle);

    const seatPicker = document.createElement('div');
    seatPicker.id = 'vl-seat-picker';
    document.body.appendChild(seatPicker);

    let pendingSeatVehicle = null;
    const boardingAnimations = [];

    function enterVehicleSeat(veh, seatIndex) {
      if (!veh || !VL.player) return;
      seatPicker.classList.remove('open');
      pendingSeatVehicle = null;
      VL.player.inVehicle = veh;
      VL.player.seatIndex = seatIndex;
      VL.player.x = veh.x;
      VL.player.y = veh.y;
      veh.doorOpenTimer = 0.65;
      const seatNames = ['водительское место', 'переднее пассажирское сиденье', 'задний ряд (слева)', 'задний ряд (справа)'];
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`[Транспорт] Вы заняли ${seatNames[seatIndex] || 'место'} в «${veh.name}» [F — выйти].`, '#38bdf8');
      }
    }

    function openSeatPicker(veh) {
      if (!veh) return;
      if (veh.locked) {
        if (typeof VL.addChatMessage === 'function') {
          VL.addChatMessage(`[Транспорт] Двери «${veh.name}» заблокированы [K — открыть центральный замок].`, '#ef4444');
        }
        return;
      }
      pendingSeatVehicle = veh;
      const isMoto = (veh.body || veh.bodyStyle) === 'moto';
      seatPicker.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;font-weight:900;color:#38bdf8;">ПОСАДКА В АВТО</span>
          <button id="vl-seat-close" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:11px;color:#cbd5e1;margin-bottom:2px;">${veh.name} [${veh.plate || '25 RUS'}]</div>
        <button class="vl-seat-btn" data-seat="0"><span>🚘 Водитель (за руль)</span><span style="color:#4ade80;font-size:10px;">[1]</span></button>
        <button class="vl-seat-btn" data-seat="1"><span>💺 Передний пассажир</span><span style="color:#38bdf8;font-size:10px;">[2]</span></button>
        ${!isMoto ? `
          <button class="vl-seat-btn" data-seat="2"><span>🚪 Задний левый ряд</span><span style="color:#94a3b8;font-size:10px;">[3]</span></button>
          <button class="vl-seat-btn" data-seat="3"><span>🚪 Задний правый ряд</span><span style="color:#94a3b8;font-size:10px;">[4]</span></button>
        ` : ''}
      `;
      seatPicker.classList.add('open');

      document.getElementById('vl-seat-close').onclick = () => {
        seatPicker.classList.remove('open');
        pendingSeatVehicle = null;
      };
      seatPicker.querySelectorAll('[data-seat]').forEach(btn => {
        btn.onclick = () => enterVehicleSeat(veh, parseInt(btn.dataset.seat, 10));
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.repeat || VL.isInputBlocked()) return;

      if (seatPicker.classList.contains('open') && pendingSeatVehicle) {
        if (e.code === 'Digit1' || e.code === 'Enter') { e.stopImmediatePropagation(); enterVehicleSeat(pendingSeatVehicle, 0); return; }
        if (e.code === 'Digit2') { e.stopImmediatePropagation(); enterVehicleSeat(pendingSeatVehicle, 1); return; }
        if (e.code === 'Digit3') { e.stopImmediatePropagation(); enterVehicleSeat(pendingSeatVehicle, 2); return; }
        if (e.code === 'Digit4') { e.stopImmediatePropagation(); enterVehicleSeat(pendingSeatVehicle, 3); return; }
        if (e.code === 'Escape') { e.stopImmediatePropagation(); seatPicker.classList.remove('open'); pendingSeatVehicle = null; return; }
      }

      if (e.code === 'KeyF') {
        const p = VL.player;
        if (!p) return;
        if (p.inVehicle) {
          e.stopImmediatePropagation();
          const veh = p.inVehicle;
          veh.doorOpenTimer = 0.65;
          p.inVehicle = null;
          p.seatIndex = 0;
          p.y = Math.min(445, veh.y + 32);
          return;
        }
        const list = VL.fractionVehicles || [];
        let nearest = null;
        let minDist = 115;
        for (let i = 0; i < list.length; i++) {
          const dist = Math.hypot(list[i].x - p.x, list[i].y - p.y);
          if (dist < minDist) { minDist = dist; nearest = list[i]; }
        }
        if (nearest) {
          e.stopImmediatePropagation();
          openSeatPicker(nearest);
        }
      }
    }, true);

    VL.animateNpcBoardVehicle = function (npc, veh, seatIdx = 2) {
      if (!npc || !veh) return;
      boardingAnimations.push({
        npc, veh, mode: 'board', seatIdx,
        targetX: veh.x - (veh.dir || 1) * 14,
        targetY: veh.y + 24,
        progress: 0
      });
    };

    VL.animateNpcExitVehicle = function (npc, veh) {
      if (!npc || !veh) return;
      npc.inVehicle = null;
      npc.x = veh.x - (veh.dir || 1) * 14;
      npc.y = veh.y + 16;
      veh.doorOpenTimer = 0.75;
      boardingAnimations.push({
        npc, veh, mode: 'exit',
        targetX: veh.x - (veh.dir || 1) * 24,
        targetY: veh.y + 40,
        progress: 0
      });
    };

    // 4. Спавн трафика по полосам, живой коридор по центру, пешеходы на набережной и быстрый отзывчивый разгон
    const TRAFFIC_CAR_MODELS = [
      { id: 'lada_granta', name: 'Lada Granta', body: 'sedan', color: '#e2e8f0', topKmh: 175 },
      { id: 'toyota_camry', name: 'Toyota Camry', body: 'sedan', color: '#0f172a', topKmh: 210 },
      { id: 'skoda_octavia', name: 'Skoda Octavia', body: 'sedan', color: '#475569', topKmh: 215 },
      { id: 'toyota_lc200', name: 'Toyota Land Cruiser 200', body: 'suv', color: '#18181b', topKmh: 205 },
      { id: 'bmw_m5', name: 'BMW M5 F90', body: 'sedan', color: '#1e3a8a', topKmh: 250 },
      { id: 'audi_a6', name: 'Audi A6', body: 'sedan', color: '#cbd5e1', topKmh: 235 },
      { id: 'gazel_next', name: 'ГАЗель Next', body: 'minibus', color: '#f8fafc', topKmh: 145 }
    ];

    const FEMALE_STYLES = [
      { top: '#e11d48', pants: '#1e293b', hair: '#facc15', hairStyle: 'long', skirt: true, bag: '#090d16' },
      { top: '#7c3aed', pants: '#0f172a', hair: '#3f2314', hairStyle: 'ponytail', skirt: false, bag: '#f8fafc' },
      { top: '#0284c7', pants: '#1e3a8a', hair: '#18181b', hairStyle: 'bob', skirt: true, bag: '#dc2626' },
      { top: '#f8fafc', pants: '#334155', hair: '#b45309', hairStyle: 'long', skirt: false, bag: '#1e293b' },
      { top: '#059669', pants: '#0f172a', hair: '#5c3419', hairStyle: 'ponytail', skirt: true, bag: '#facc15' }
    ];

    const MALE_STYLES = [
      { top: '#1d4ed8', pants: '#0f172a', hair: '#2c1b12', hairStyle: 'short', cap: '#0f172a' },
      { top: '#18181b', pants: '#334155', hair: '#18181b', hairStyle: 'short', cap: null },
      { top: '#15803d', pants: '#1e293b', hair: '#4a3219', hairStyle: 'fade', cap: null },
      { top: '#cbd5e1', pants: '#1e3a8a', hair: '#78350f', hairStyle: 'short', cap: '#1d4ed8' },
      { top: '#b91c1c', pants: '#090d16', hair: '#090d16', hairStyle: 'fade', cap: null }
    ];

    function spawnTrafficCar(prof, px) {
      if (!prof.lanes || !prof.lanes.length) return;
      const laneIdx = Math.floor(Math.random() * prof.lanes.length);
      const lane = prof.lanes[laneIdx];
      const tpl = TRAFFIC_CAR_MODELS[Math.floor(Math.random() * TRAFFIC_CAR_MODELS.length)];
      const spawnOffset = (Math.random() < 0.5 ? -1 : 1) * (880 + Math.random() * 580);
      const x = px + spawnOffset;
      const y = lane.y;

      const allCars = [...VL.trafficVehicles, ...(VL.fractionVehicles || [])];
      if (allCars.some(c => Math.abs(c.x - x) < 230 && Math.abs(c.y - y) < 40)) return;

      const letters = 'АВЕКМНОРСТУХ';
      const rndL = () => letters[Math.floor(Math.random() * letters.length)];
      const plate = `${rndL()}${100 + Math.floor(Math.random() * 899)}${rndL()}${rndL()} 25`;

      VL.trafficVehicles.push({
        isTraffic: true,
        id: tpl.id,
        name: tpl.name,
        body: tpl.body,
        bodyStyle: tpl.body,
        color: tpl.color,
        plate,
        x, y,
        baseLaneY: lane.y,
        yieldLaneY: lane.yieldY,
        dir: lane.dir,
        cruiseSpeed: lane.speed * (0.88 + Math.random() * 0.24),
        vx: lane.dir * lane.speed,
        vy: 0,
        wheelAngle: 0,
        engineOn: true,
        lightsMode: 1,
        hazardOn: false,
        yielding: false,
        health: 100
      });
    }

    function spawnTrafficPedestrian(prof, px) {
      if (!prof.hasSidewalk || !prof.sidewalkZones || !prof.sidewalkZones.length) return;
      const zone = prof.sidewalkZones[Math.floor(Math.random() * prof.sidewalkZones.length)];
      const isFemale = Math.random() < 0.5;
      const bank = isFemale ? FEMALE_STYLES : MALE_STYLES;
      const st = bank[Math.floor(Math.random() * bank.length)];

      const x = px + (Math.random() - 0.5) * 1500;
      const y = zone.minY + Math.random() * (zone.maxY - zone.minY);
      const dir = Math.random() < 0.5 ? 1 : -1;

      VL.trafficPedestrians.push(Object.assign({
        isFemale,
        x, y,
        zoneMinY: zone.minY,
        zoneMaxY: zone.maxY,
        dir,
        speed: 30 + Math.random() * 18,
        walkCycle: Math.random() * 10,
        skinTone: isFemale ? '#f8d2ba' : '#eec3a5'
      }, st));
    }

    function addReactionBubble(car, emoji, text) {
      const existing = VL.trafficReactionBubbles.find(b => b.car === car);
      if (existing) {
        existing.emoji = emoji;
        existing.text = text;
        existing.life = 2.4;
        return;
      }
      VL.trafficReactionBubbles.push({ car, emoji, text, life: 2.4, maxLife: 2.4 });
    }

    let cruiseSpd = 0;
    let nitroFuel = 100;

    VL.on('update', (dt) => {
      bindUserSguButtons();
      const prof = VL.getCurrentTrafficProfile();
      const p = VL.player;
      const px = p ? p.x : 0;
      const inVeh = p && p.inVehicle;
      const isDriver = inVeh && (p.seatIndex === undefined || p.seatIndex === 0);

      for (let i = boardingAnimations.length - 1; i >= 0; i--) {
        const anim = boardingAnimations[i];
        anim.progress += dt * 1.8;
        const t = Math.min(1, anim.progress);
        anim.npc.x += (anim.targetX - anim.npc.x) * Math.min(1, dt * 6);
        anim.npc.y += (anim.targetY - anim.npc.y) * Math.min(1, dt * 6);
        anim.npc.walkCycle = (anim.npc.walkCycle || 0) + dt * 12;
        if (t >= 1) {
          if (anim.mode === 'board') {
            anim.npc.inVehicle = anim.veh;
            anim.npc.seatIndex = anim.seatIdx;
            anim.veh.doorOpenTimer = 0.65;
          }
          boardingAnimations.splice(i, 1);
        }
      }

      const list = VL.fractionVehicles || [];
      const mx = VL.input ? VL.input.moveX : 0;
      const my = VL.input ? VL.input.moveY : 0;
      const brakeKey = !!(VL.input && VL.input.keys && VL.input.keys.Space);
      const nitroKey = !!(VL.input && (VL.input.sprint || (VL.input.keys && (VL.input.keys.ShiftLeft || VL.input.keys.ShiftRight))));
      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: -210, maxY: 725 };

      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v) continue;
        if (v.doorOpenTimer > 0) v.doorOpenTimer = Math.max(0, v.doorOpenTimer - dt);
        const dir = v.dir || 1;
        const isDamaged = !!(v.isDestroyed || v.isBurning || (v.health !== undefined && v.health <= 15));
        if (isDamaged) v.engineOn = false;

        if (v === inVeh && isDriver) {
          const hasGas = Math.abs(mx) > 0.05 || Math.abs(my) > 0.05;
          if (v.engineOn && (v.fuel || 0) > 0 && !isDamaged) {
            const curSpd = Math.hypot(v.vx || 0, v.vy || 0);
            const maxSpd = (v.topKmh || 200) / 0.36;
            const smoothStart = 0.65 + 0.35 * Math.min(1, curSpd / 120);
            let accel = (v.accel || 480) * 0.85 * smoothStart;

            const isNitro = nitroKey && v.tuning && v.tuning.nitro && nitroFuel > 2 && hasGas;
            if (isNitro) {
              accel *= 1.5;
              nitroFuel = Math.max(0, nitroFuel - 22 * dt);
            } else {
              nitroFuel = Math.min(100, nitroFuel + 10 * dt);
            }

            if (hasGas) {
              cruiseSpd = 0;
              const reversing = (mx > 0 && (v.vx || 0) < -15) || (mx < 0 && (v.vx || 0) > 15);
              v.vx = (v.vx || 0) + mx * (reversing ? accel * 1.9 : accel) * dt;
              v.vy = (v.vy || 0) + my * (accel * 0.88) * dt;
            } else if (cruiseSpd > 0) {
              v.vx += (dir * cruiseSpd - (v.vx || 0)) * Math.min(1, dt * 2.5);
            }

            const spd = Math.hypot(v.vx || 0, v.vy || 0);
            const decel = brakeKey ? 520 : (hasGas ? 24 : 58);
            if (spd > 0) {
              const drop = Math.min(spd, decel * dt);
              v.vx *= (spd - drop) / spd;
              v.vy *= (spd - drop) / spd;
            }

            const finalSpd = Math.hypot(v.vx || 0, v.vy || 0);
            const topCap = isNitro ? maxSpd * 1.25 : maxSpd;
            if (finalSpd > topCap) {
              v.vx = (v.vx / finalSpd) * topCap;
              v.vy = (v.vy / finalSpd) * topCap;
            }
          } else {
            const spd = Math.hypot(v.vx || 0, v.vy || 0);
            if (spd > 0) {
              const drop = Math.min(spd, (brakeKey ? 540 : 65) * dt);
              v.vx *= (spd - drop) / spd;
              v.vy *= (spd - drop) / spd;
            }
          }
        }

        v.x += (v.vx || 0) * dt;
        v.y += (v.vy || 0) * dt;
        if (Math.abs(v.vx || 0) > 12) v.dir = v.vx >= 0 ? 1 : -1;
        v.wheelAngle = (v.wheelAngle || 0) + ((v.vx || 0) * dt) * 0.08;

        const hitWallY = v.y < d.minY || v.y > d.maxY;
        const hitWallX = v.x < d.minX || v.x > d.maxX;
        if (hitWallY || hitWallX) {
          const impactSpd = Math.hypot(v.vx || 0, v.vy || 0);
          if (impactSpd > 95) {
            v.health = Math.max(5, (v.health ?? 100) - impactSpd * 0.04);
          }
          if (v.y < d.minY) { v.y = d.minY; v.vy = Math.abs(v.vy || 0) * 0.25; }
          if (v.y > d.maxY) { v.y = d.maxY; v.vy = -Math.abs(v.vy || 0) * 0.25; }
          if (v.x < d.minX) { v.x = d.minX; v.vx = Math.abs(v.vx || 0) * 0.25; }
          if (v.x > d.maxX) { v.x = d.maxX; v.vx = -Math.abs(v.vx || 0) * 0.25; }
        }
      }

      while (VL.trafficVehicles.length < (prof.maxCars || 0)) {
        spawnTrafficCar(prof, px);
        if (VL.trafficVehicles.length < (prof.maxCars || 0)) break;
      }

      const nowMs = performance.now();
      const playerHasEmergency = !!(inVeh && inVeh.isService && (
        inVeh.lightbarOn || inVeh.grilleStrobesOn || inVeh.sirenOn || (nowMs - lastSignalPulseTime < 1500)
      ));
      const playerHonkedCivil = !!(inVeh && !playerHasEmergency && (nowMs - lastCivilHornTime < 900));

      for (let i = VL.trafficVehicles.length - 1; i >= 0; i--) {
        const tc = VL.trafficVehicles[i];
        if (Math.abs(tc.x - px) > 1900) {
          VL.trafficVehicles.splice(i, 1);
          continue;
        }

        let targetSpd = tc.cruiseSpeed;
        let targetY = tc.baseLaneY;
        tc.yielding = false;
        tc.hazardOn = false;

        if (inVeh) {
          const aheadInDir = (tc.x - inVeh.x) * (inVeh.dir || 1);
          const distY = Math.abs(tc.y - inVeh.y);

          if (playerHasEmergency && aheadInDir > -80 && aheadInDir < 520 && distY < 165) {
            tc.yielding = true;
            tc.hazardOn = true;
            targetY = tc.yieldLaneY;
            targetSpd = tc.cruiseSpeed * 0.35;
          } else if (playerHonkedCivil && aheadInDir > 0 && aheadInDir < 260 && distY < 60) {
            addReactionBubble(tc, Math.random() < 0.65 ? '😡' : '❓', 'Куда сигналишь?!');
          }
        }

        const allObstacles = [...VL.trafficVehicles, ...list];
        for (let k = 0; k < allObstacles.length; k++) {
          const other = allObstacles[k];
          if (!other || other === tc) continue;
          const ahead = (other.x - tc.x) * tc.dir;
          const sameY = Math.abs(other.y - tc.y) < 34;
          if (ahead > 0 && ahead < 210 && sameY) {
            targetSpd = Math.min(targetSpd, Math.max(0, Math.abs(other.vx || 0) * 0.85 - 20));
            if (ahead < 165) targetSpd = 0;
          }
        }

        const curVx = Math.abs(tc.vx || 0);
        const nextVx = curVx + (targetSpd - curVx) * Math.min(1, dt * 2.8);
        tc.vx = tc.dir * nextVx;
        tc.vy = (targetY - tc.y) * Math.min(1, dt * 3.4);
        tc.x += tc.vx * dt;
        tc.y += tc.vy * dt;
        tc.wheelAngle = (tc.wheelAngle || 0) + (tc.vx * dt) * 0.08;

        if (inVeh && Math.abs(inVeh.x - tc.x) < 146 && Math.abs(inVeh.y - tc.y) < 34) {
          const relSpd = Math.abs((inVeh.vx || 0) - (tc.vx || 0));
          const pushSign = inVeh.x < tc.x ? -1 : 1;
          inVeh.x += pushSign * 8;
          tc.x -= pushSign * 8;
          if (relSpd > 65) {
            inVeh.health = Math.max(5, (inVeh.health ?? 100) - relSpd * 0.045);
            tc.health = Math.max(5, (tc.health ?? 100) - relSpd * 0.05);
            addReactionBubble(tc, '🤬', 'Ты куда прёшь?!');
          }
          inVeh.vx *= 0.55;
          tc.vx *= 0.4;
        }
      }

      while (VL.trafficPedestrians.length < (prof.maxPeds || 0)) {
        spawnTrafficPedestrian(prof, px);
        if (VL.trafficPedestrians.length < (prof.maxPeds || 0)) break;
      }

      for (let i = VL.trafficPedestrians.length - 1; i >= 0; i--) {
        const ped = VL.trafficPedestrians[i];
        if (Math.abs(ped.x - px) > 1600) {
          VL.trafficPedestrians.splice(i, 1);
          continue;
        }
        ped.x += ped.dir * ped.speed * dt;
        ped.walkCycle += dt * 7.5;
        if (ped.y < ped.zoneMinY) ped.y = ped.zoneMinY;
        if (ped.y > ped.zoneMaxY) ped.y = ped.zoneMaxY;
      }

      for (let i = VL.trafficReactionBubbles.length - 1; i >= 0; i--) {
        VL.trafficReactionBubbles[i].life -= dt;
        if (VL.trafficReactionBubbles[i].life <= 0) VL.trafficReactionBubbles.splice(i, 1);
      }
    });
  });
})();
