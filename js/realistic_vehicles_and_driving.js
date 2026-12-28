(function () {
  'use strict';

  VL.registerModule('realistic_vehicles_and_driving', function (VL) {
    // 1. ДВИЖОК ЗВУКА С НУЛЕВОЙ ЗАДЕРЖКОЙ (Web Audio API AudioBuffer + предзагрузка MP3 из sounds/)
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let actx = null;
    const decodedBuffers = {};
    const activeLoops = {};

    function ensureAudioCtx() {
      if (!actx && AudioCtx) actx = new AudioCtx();
      if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
      return actx;
    }

    const SOUND_MANIFEST = {
      horn: 'sounds/horn.mp3',
      sgu1: 'sounds/sgu1.mp3',
      sgu2: 'sounds/sgu2.mp3',
      siren: 'sounds/siren.mp3',
      engine_start: 'sounds/engine_start.mp3'
    };

    function preloadMp3Sounds() {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      Object.keys(SOUND_MANIFEST).forEach(key => {
        fetch(SOUND_MANIFEST[key])
          .then(res => res.ok ? res.arrayBuffer() : null)
          .then(buf => buf ? ctx.decodeAudioData(buf) : null)
          .then(decoded => { if (decoded) decodedBuffers[key] = decoded; })
          .catch(() => {});
      });
    }
    window.addEventListener('pointerdown', preloadMp3Sounds, { once: true });
    window.addEventListener('keydown', preloadMp3Sounds, { once: true });

    function playSynthFallback(key, loop = false) {
      const ctx = ensureAudioCtx();
      if (!ctx) return null;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (key === 'horn') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(340, now);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.36);
        return osc;
      }
      if (key === 'sgu1') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.28);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.31);
        return osc;
      }
      if (key === 'sgu2') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(195, now);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.46);
        return osc;
      }
      if (key === 'engine_start') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(65, now);
        osc.frequency.linearRampToValueAtTime(135, now + 0.35);
        osc.frequency.linearRampToValueAtTime(82, now + 0.65);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.7);
        return osc;
      }
      if (key === 'siren' && loop) {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(680, now);
        gain.gain.setValueAtTime(0.1, now);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now);
        const iv = setInterval(() => {
          if (!actx) return;
          const t = actx.currentTime;
          osc.frequency.cancelScheduledValues(t);
          osc.frequency.setValueAtTime(680, t);
          osc.frequency.linearRampToValueAtTime(1180, t + 0.45);
          osc.frequency.linearRampToValueAtTime(680, t + 0.9);
        }, 900);
        return { stop: () => { clearInterval(iv); try { osc.stop(); } catch (_) {} } };
      }
      return null;
    }

    VL.soundEngine = {
      playOneShot: function (key) {
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        if (decodedBuffers[key]) {
          const src = ctx.createBufferSource();
          src.buffer = decodedBuffers[key];
          src.connect(ctx.destination);
          src.start(0);
        } else {
          playSynthFallback(key, false);
        }
      },
      startLoop: function (key) {
        this.stopLoop(key);
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        if (decodedBuffers[key]) {
          const src = ctx.createBufferSource();
          src.buffer = decodedBuffers[key];
          src.loop = true;
          src.connect(ctx.destination);
          src.start(0);
          activeLoops[key] = src;
        } else {
          activeLoops[key] = playSynthFallback(key, true);
        }
      },
      stopLoop: function (key) {
        if (activeLoops[key]) {
          try { activeLoops[key].stop(); } catch (_) {}
          delete activeLoops[key];
        }
      }
    };

    // 2. ОТКРЫТЫЙ РЕЕСТР 10 РЕАЛИСТИЧНЫХ КУЗОВОВ ПО РЕФЕРЕНСАМ
    VL.vehicleCatalog = VL.vehicleCatalog || {};
    VL.registerVehicleModel = function (id, cfg) {
      VL.vehicleCatalog[id] = Object.assign({
        id,
        name: 'Автомобиль',
        bodyStyle: 'sport_coupe',
        color: '#334155',
        secondaryColor: null,
        maxSpeed: 540,
        accel: 620,
        isService: false,
        hoodText: '',
        plate: `В${100 + Math.floor(Math.random() * 899)}ОР 25`,
        hasLightbar: false,
        hasGrilleStrobes: false
      }, cfg);
    };

    VL.registerVehicleModel('bmw_m8', { name: 'BMW M8 Gran Coupe', bodyStyle: 'sport_coupe', color: '#64748b', maxSpeed: 640, accel: 740, plate: 'М800АА 25' });
    VL.registerVehicleModel('mercedes_wagon', { name: 'Mercedes-Benz E-Class Универсал', bodyStyle: 'wagon', color: '#94a3b8', maxSpeed: 570, accel: 640, plate: 'Е220КХ 25' });
    VL.registerVehicleModel('lada_granta', { name: 'Lada Granta Лифтбек', bodyStyle: 'liftback', color: '#cbd5e1', maxSpeed: 440, accel: 490, plate: 'К412УЕ 25' });
    VL.registerVehicleModel('lc300', { name: 'Toyota Land Cruiser 300', bodyStyle: 'suv_lux', color: '#f8fafc', maxSpeed: 550, accel: 610, plate: 'О300ОО 25' });
    VL.registerVehicleModel('gelik', { name: 'Mercedes-Benz G63 AMG', bodyStyle: 'g_wagon', color: '#52525b', maxSpeed: 580, accel: 680, plate: 'А063МР 25' });
    VL.registerVehicleModel('crossover', { name: 'Кроссовер VGV U75', bodyStyle: 'crossover', color: '#3f3f46', maxSpeed: 510, accel: 560, plate: 'Н715ВМ 25' });
    VL.registerVehicleModel('rolls', { name: 'Rolls-Royce Phantom', bodyStyle: 'luxury_sedan', color: '#64748b', secondaryColor: '#0f172a', maxSpeed: 560, accel: 600, plate: 'А001ВЛ 25' });
    VL.registerVehicleModel('maybach', { name: 'Mercedes-Maybach S680', bodyStyle: 'maybach', color: '#090d16', secondaryColor: '#cbd5e1', maxSpeed: 600, accel: 670, plate: 'А002МР 25' });
    VL.registerVehicleModel('bmw_dps', { name: 'BMW M5 ДПС', bodyStyle: 'dps_sedan', color: '#f8fafc', secondaryColor: '#1d4ed8', maxSpeed: 650, accel: 760, isService: true, hoodText: 'ДПС', plate: 'Р0021 25', hasLightbar: true, hasGrilleStrobes: true });
    VL.registerVehicleModel('kamaz', { name: 'КамАЗ-5350 Армейский', bodyStyle: 'truck_army', color: '#3f4d34', secondaryColor: '#4b5a3e', maxSpeed: 410, accel: 430, isService: true, plate: '2510 ВВО' });

    // 3. ПОСТОЯНСТВО АВТО В МИРЕ
    VL.fractionVehicles = VL.fractionVehicles || [];
    const STORAGE_KEY_VEHS = 'vl_saved_world_vehicles_v1';

    VL.saveWorldVehicles = function () {
      try {
        const dump = VL.fractionVehicles.map(v => ({
          id: v.id, modelKey: v.modelKey, name: v.name, bodyStyle: v.bodyStyle,
          color: v.color, secondaryColor: v.secondaryColor, plate: v.plate, hoodText: v.hoodText,
          isService: v.isService, hasLightbar: v.hasLightbar, hasGrilleStrobes: v.hasGrilleStrobes,
          x: v.x, y: v.y, dir: v.dir || 1,
          fuel: v.fuel !== undefined ? v.fuel : 65,
          health: v.health !== undefined ? v.health : 100,
          odometer: v.odometer || 0, locked: !!v.locked,
          cabinTemp: v.cabinTemp !== undefined ? v.cabinTemp : 21,
          windowsOpen: !!v.windowsOpen, tuning: v.tuning || {},
          glovebox: v.glovebox || new Array(12).fill(null)
        }));
        localStorage.setItem(STORAGE_KEY_VEHS, JSON.stringify(dump));
      } catch (_) {}
    };

    try {
      const rawSaved = JSON.parse(localStorage.getItem(STORAGE_KEY_VEHS));
      if (Array.isArray(rawSaved) && rawSaved.length && VL.fractionVehicles.length === 0) {
        rawSaved.forEach(item => {
          VL.fractionVehicles.push(Object.assign({
            vx: 0, vy: 0, wheelAngle: 0, pitchTilt: 0,
            engineOn: false, lightsMode: 0, hazardOn: false,
            sirenOn: false, lightbarOn: false, grilleStrobesOn: false,
            neonOn: false, subOn: false, airRideLevel: 0
          }, item));
        });
      }
    } catch (_) {}

    if (VL._layers && Array.isArray(VL._layers.entities)) {
      VL._layers.entities = VL._layers.entities.filter(l => l.priority !== 44 && l.priority !== 45);
    }

    VL.spawnVehicleByKey = function (modelKey, atPlayerPos = false) {
      const cfg = VL.vehicleCatalog[modelKey];
      if (!cfg) return null;
      const isFracService = VL.player && VL.player.fraction && ['mvd', 'fsb', 'gov', 'ems', 'fsin'].includes(VL.player.fraction.id);
      const vehObj = {
        uid: `veh_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        id: cfg.id, modelKey: cfg.id, name: cfg.name, bodyStyle: cfg.bodyStyle,
        color: cfg.color, secondaryColor: cfg.secondaryColor, plate: cfg.plate, hoodText: cfg.hoodText,
        maxSpeed: cfg.maxSpeed, accel: cfg.accel,
        isService: cfg.isService || isFracService,
        hasLightbar: cfg.hasLightbar || isFracService,
        hasGrilleStrobes: cfg.hasGrilleStrobes || isFracService,
        x: VL.player ? VL.player.x : 0,
        y: VL.player ? Math.min(700, VL.player.y + 45) : 440,
        dir: 1, vx: 0, vy: 0, wheelAngle: 0, pitchTilt: 0,
        fuel: 65, maxFuel: 70, health: 100, odometer: 0,
        engineOn: false, lightsMode: 0, hazardOn: false, locked: false,
        cabinTemp: 21, windowsOpen: false,
        sirenOn: false, lightbarOn: false, grilleStrobesOn: false,
        neonOn: false, subOn: false, airRideLevel: 0,
        tuning: { nitro: false, subwoofer: false, neon: false, airRide: false, sgu: cfg.isService || isFracService },
        glovebox: new Array(12).fill(null)
      };

      if (atPlayerPos) {
        VL.fractionVehicles.push(vehObj);
        VL.saveWorldVehicles();
        return vehObj;
      }
      if (typeof VL.startVehicleCursorPlacement === 'function') VL.startVehicleCursorPlacement(vehObj);
      else { VL.fractionVehicles.push(vehObj); VL.saveWorldVehicles(); }
      return vehObj;
    };

    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('car', {
        args: ['[модель]'],
        suggestions: () => Object.keys(VL.vehicleCatalog),
        desc: 'Выдать тестовый автомобиль (bmw_m8, bmw_dps, kamaz, lc300, gelik, rolls, maybach...)',
        exec: (args) => {
          const key = (args[0] || '').toLowerCase();
          if (!VL.vehicleCatalog[key]) {
            return VL.addChatMessage(`[Авто] Доступные модели: ${Object.keys(VL.vehicleCatalog).join(', ')}`, '#f87171');
          }
          VL.spawnVehicleByKey(key, false);
        }
      });

      VL.registerChatCommand('tuning', {
        args: ['[all|nitro|sub|neon|pnevma|sgu]'],
        suggestions: () => ['all', 'nitro', 'sub', 'neon', 'pnevma', 'sgu'],
        desc: 'Установить тюнинг на текущий автомобиль (для теста до СТО)',
        exec: (args) => {
          const veh = VL.player && VL.player.inVehicle;
          if (!veh) return VL.addChatMessage('[Тюнинг] Сядьте за руль автомобиля [F]!', '#f87171');
          const mode = (args[0] || 'all').toLowerCase();
          veh.tuning = veh.tuning || {};
          if (mode === 'all' || mode === 'nitro') veh.tuning.nitro = true;
          if (mode === 'all' || mode === 'sub') veh.tuning.subwoofer = true;
          if (mode === 'all' || mode === 'neon') { veh.tuning.neon = true; veh.neonOn = true; }
          if (mode === 'all' || mode === 'pnevma') veh.tuning.airRide = true;
          if (mode === 'all' || mode === 'sgu') { veh.tuning.sgu = true; veh.hasLightbar = true; veh.hasGrilleStrobes = true; }
          VL.saveWorldVehicles();
          VL.addChatMessage(`[Тюнинг] Пакет «${mode.toUpperCase()}» успешно установлен на ${veh.name}!`, '#4ade80');
        }
      });
    }
    // 4. ДЕТАЛИЗИРОВАННЫЙ 2.5D-РЕНДЕР ВСЕХ 10 КУЗОВОВ ПО РЕФЕРЕНСАМ
    function drawRealisticVehicle25D(c, v, isGhost = false) {
      const scr = VL.worldToScreen(v.x, v.y, 0);
      const s = scr.scale * 1.18;
      const dir = v.dir || 1;
      const st = v.bodyStyle || 'sport_coupe';
      const airOffset = (v.airRideLevel || 0) * -4.5;
      const t = VL.time ? VL.time.elapsed : 0;

      const isTruck = st === 'truck_army';
      const isLimo = st === 'luxury_sedan' || st === 'maybach';
      const isSuv = st === 'suv_lux' || st === 'g_wagon' || st === 'crossover';
      const len = isTruck ? 186 : (isLimo ? 172 : (isSuv ? 156 : 150));
      const halfL = len * 0.5;
      const bodyH = isTruck ? 30 : (isSuv ? 28 : 23);
      const roofH = isTruck ? 26 : (isSuv ? 21 : 16);

      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s * dir, s);
      if (isGhost) c.globalAlpha = 0.65;

      // Тень и неон под днищем
      const shGrad = c.createRadialGradient(0, 6, 12, 0, 6, halfL + 18);
      shGrad.addColorStop(0, 'rgba(3, 6, 12, 0.82)');
      shGrad.addColorStop(0.72, 'rgba(3, 6, 12, 0.42)');
      shGrad.addColorStop(1, 'rgba(3, 6, 12, 0)');
      c.fillStyle = shGrad;
      c.beginPath(); c.ellipse(0, 7, halfL + 16, 25, 0, 0, Math.PI * 2); c.fill();

      if (v.neonOn && !isGhost) {
        const neonGrad = c.createRadialGradient(0, 5, 8, 0, 5, halfL + 10);
        neonGrad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
        neonGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        c.fillStyle = neonGrad;
        c.beginPath(); c.ellipse(0, 6, halfL + 10, 18, 0, 0, Math.PI * 2); c.fill();
      }

      // Свет фар на асфальте
      if (!isGhost && v.engineOn && v.lightsMode > 0) {
        const beamLen = v.lightsMode === 2 ? 175 : 105;
        const beamSpread = v.lightsMode === 2 ? 38 : 24;
        const beamGrad = c.createLinearGradient(halfL - 4, 0, halfL + beamLen, 0);
        beamGrad.addColorStop(0, v.lightsMode === 2 ? 'rgba(224, 242, 254, 0.52)' : 'rgba(254, 249, 195, 0.36)');
        beamGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
        c.fillStyle = beamGrad;
        c.beginPath();
        c.moveTo(halfL - 4, -8); c.lineTo(halfL + beamLen, -beamSpread);
        c.lineTo(halfL + beamLen, beamSpread * 0.8); c.lineTo(halfL - 4, 4);
        c.closePath(); c.fill();
      }

      // Блики маячков на асфальте (Фото 9 ДПС)
      if (!isGhost && (v.lightbarOn || v.grilleStrobesOn)) {
        const phase = Math.sin(t * 16) > 0;
        const bGlow = c.createRadialGradient(phase ? -25 : 25, 10, 4, phase ? -25 : 25, 10, 88);
        bGlow.addColorStop(0, phase ? 'rgba(56, 189, 248, 0.42)' : 'rgba(239, 68, 68, 0.42)');
        bGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = bGlow;
        c.beginPath(); c.ellipse(phase ? -25 : 25, 10, 88, 30, 0, 0, Math.PI * 2); c.fill();
      }

      c.save();
      c.translate(0, airOffset);

      const baseCol = v.color || '#334155';
      const bodyGrad = c.createLinearGradient(0, -bodyH - roofH, 0, 4);
      bodyGrad.addColorStop(0, '#cbd5e1');
      bodyGrad.addColorStop(0.28, baseCol);
      bodyGrad.addColorStop(0.78, baseCol);
      bodyGrad.addColorStop(1, '#090d16');
      c.fillStyle = bodyGrad;
      c.strokeStyle = isGhost ? '#38bdf8' : '#090d16';
      c.lineWidth = 1.6;

      if (isTruck) {
        c.fillStyle = '#18181b';
        c.fillRect(-halfL + 6, -7, len - 14, 7);
        c.fillStyle = bodyGrad;
        c.beginPath();
        c.moveTo(halfL - 52, -6); c.lineTo(halfL - 52, -bodyH - roofH);
        c.lineTo(halfL - 12, -bodyH - roofH); c.lineTo(halfL - 2, -bodyH + 4); c.lineTo(halfL, -6);
        c.closePath(); c.fill(); c.stroke();

        c.fillStyle = '#0f172a';
        c.beginPath();
        c.moveTo(halfL - 32, -bodyH - 2); c.lineTo(halfL - 32, -bodyH - roofH + 5);
        c.lineTo(halfL - 13, -bodyH - roofH + 5); c.lineTo(halfL - 6, -bodyH - 2);
        c.closePath(); c.fill();

        c.fillStyle = v.secondaryColor || '#4b5a3e';
        c.beginPath(); c.roundRect(-halfL + 2, -bodyH - roofH - 2, len - 60, bodyH + roofH - 6, [5, 5, 2, 2]);
        c.fill(); c.stroke();
      } else if (st === 'g_wagon') {
        c.beginPath();
        c.moveTo(-halfL + 10, 2); c.lineTo(-halfL + 10, -bodyH - roofH);
        c.lineTo(halfL - 36, -bodyH - roofH); c.lineTo(halfL - 26, -bodyH);
        c.lineTo(halfL - 2, -bodyH); c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        c.fillStyle = '#0f172a';
        c.beginPath(); c.roundRect(-halfL + 2, -bodyH - 14, 9, 24, 3); c.fill(); c.stroke();
        c.fillRect(-halfL + 16, -bodyH - roofH + 4, 24, roofH - 6);
        c.fillRect(-halfL + 44, -bodyH - roofH + 4, 26, roofH - 6);
        c.fillRect(-halfL + 74, -bodyH - roofH + 4, 24, roofH - 6);
        c.fillStyle = '#f59e0b';
        c.fillRect(halfL - 14, -bodyH - 2.5, 5, 2.5);
      } else if (st === 'wagon') {
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 3, -bodyH);
        c.lineTo(-halfL + 16, -bodyH - roofH); c.lineTo(halfL - 44, -bodyH - roofH);
        c.lineTo(halfL - 24, -bodyH); c.lineTo(halfL - 2, -bodyH + 3); c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        c.fillStyle = '#090d16';
        c.beginPath();
        c.moveTo(-halfL + 10, -bodyH - 1); c.lineTo(-halfL + 19, -bodyH - roofH + 3.5);
        c.lineTo(halfL - 46, -bodyH - roofH + 3.5); c.lineTo(halfL - 28, -bodyH - 1);
        c.closePath(); c.fill();
      } else if (st === 'suv_lux' || st === 'crossover') {
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 4, -bodyH - roofH + 3);
        c.lineTo(halfL - 42, -bodyH - roofH + 3); c.lineTo(halfL - 24, -bodyH);
        c.lineTo(halfL - 2, -bodyH + 1); c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        if (st === 'suv_lux') {
          c.fillStyle = '#cbd5e1';
          c.fillRect(-halfL + 36, 0, len - 72, 3);
        }
        c.fillStyle = '#090d16';
        c.beginPath();
        c.moveTo(-halfL + 10, -bodyH - 1); c.lineTo(-halfL + 14, -bodyH - roofH + 6);
        c.lineTo(halfL - 44, -bodyH - roofH + 6); c.lineTo(halfL - 28, -bodyH - 1);
        c.closePath(); c.fill();
      } else {
        const noseDrop = (st === 'luxury_sedan' || st === 'maybach') ? 0 : 3;
        c.beginPath();
        c.moveTo(-halfL, 2); c.lineTo(-halfL + 4, -bodyH + 1);
        c.lineTo(-halfL + 18, -bodyH); c.lineTo(-halfL + 38, -bodyH - roofH);
        c.lineTo(halfL - 46, -bodyH - roofH); c.lineTo(halfL - 26, -bodyH);
        c.lineTo(halfL - 2, -bodyH + noseDrop); c.lineTo(halfL, 2);
        c.closePath(); c.fill(); c.stroke();

        if (st === 'luxury_sedan' && v.secondaryColor) {
          c.fillStyle = v.secondaryColor;
          c.beginPath();
          c.moveTo(-halfL + 38, -bodyH - roofH); c.lineTo(halfL - 46, -bodyH - roofH);
          c.lineTo(halfL - 26, -bodyH); c.lineTo(-halfL + 18, -bodyH);
          c.closePath(); c.fill();
        }
        c.fillStyle = '#090d16';
        c.beginPath();
        c.moveTo(-halfL + 22, -bodyH - 1); c.lineTo(-halfL + 40, -bodyH - roofH + 3.5);
        c.lineTo(halfL - 48, -bodyH - roofH + 3.5); c.lineTo(halfL - 30, -bodyH - 1);
        c.closePath(); c.fill();

        if (st === 'maybach') {
          c.fillStyle = '#e2e8f0';
          c.fillRect(-3, -bodyH - roofH + 3, 5, roofH - 3);
        }
        if (st === 'dps_sedan') {
          c.fillStyle = '#1d4ed8';
          c.fillRect(-halfL + 4, -11, len - 8, 4.5);
          c.save(); c.scale(dir, 1);
          c.fillStyle = '#1e3a8a'; c.font = '900 8px sans-serif'; c.textAlign = 'center';
          c.fillText(v.hoodText || 'ДПС', 0, -14);
          c.restore();
        }
      }

      // Оптика, синие стробоскопы в решётке, аварийка и люстра
      c.fillStyle = (v.engineOn && v.lightsMode > 0) ? '#e0f2fe' : '#94a3b8';
      c.beginPath(); c.roundRect(halfL - 7, -bodyH + 5, 7, 5, 2); c.fill();

      if (v.grilleStrobesOn && !isGhost) {
        const stFlash = Math.sin(t * 24) > 0;
        c.fillStyle = stFlash ? '#38bdf8' : '#1d4ed8';
        c.fillRect(halfL - 3, -bodyH + 11, 3.5, 4);
      }

      c.fillStyle = '#ef4444';
      c.beginPath(); c.roundRect(-halfL, -bodyH + 4, 5.5, 6, 1.5); c.fill();

      if (v.hazardOn && Math.sin(t * 9) > 0 && !isGhost) {
        c.fillStyle = '#f59e0b';
        c.fillRect(halfL - 6, -bodyH + 10, 4, 3);
        c.fillRect(-halfL + 1, -bodyH + 10, 4, 3);
      }

      if (v.hasLightbar && !isTruck) {
        const roofY = -bodyH - roofH;
        const pulse = Math.sin(t * 16) > 0;
        c.fillStyle = '#1e293b';
        c.fillRect(-8, roofY - 3, 16, 3);
        c.fillStyle = (v.lightbarOn && pulse && !isGhost) ? '#38bdf8' : '#0284c7';
        c.beginPath(); c.roundRect(-7, roofY - 6.5, 7, 3.5, 1.5); c.fill();
        c.fillStyle = (v.lightbarOn && !pulse && !isGhost) ? '#ef4444' : '#991b1b';
        c.beginPath(); c.roundRect(0, roofY - 6.5, 7, 3.5, 1.5); c.fill();
      }

      c.restore();

      // Колёса
      const wheelR = isTruck ? 16 : (isSuv ? 14.5 : 13);
      const wheelPositions = isTruck ? [-halfL + 22, -halfL + 58, halfL - 26] : [-halfL + 28, halfL - 28];
      wheelPositions.forEach(wx => {
        c.fillStyle = '#090d16';
        c.beginPath(); c.arc(wx, 5, wheelR, 0, Math.PI * 2); c.fill();
        const rimR = wheelR * (isTruck ? 0.48 : 0.65);
        c.fillStyle = isTruck ? '#3f4d34' : '#cbd5e1';
        c.beginPath(); c.arc(wx, 5, rimR, 0, Math.PI * 2); c.fill();
        const rot = v.wheelAngle || 0;
        c.strokeStyle = isTruck ? '#18181b' : '#f8fafc';
        c.lineWidth = 1.4;
        for (let k = 0; k < 5; k++) {
          const a = rot + (k * Math.PI * 2) / 5;
          c.beginPath(); c.moveTo(wx, 5); c.lineTo(wx + Math.cos(a) * rimR * 0.9, 5 + Math.sin(a) * rimR * 0.9); c.stroke();
        }
      });

      // Госномер 25 RUS
      c.save();
      c.scale(dir, 1);
      const topY = -bodyH - roofH - 14 + airOffset;
      if (isGhost) {
        c.fillStyle = '#38bdf8'; c.font = '900 10.5px sans-serif'; c.textAlign = 'center';
        c.fillText(`ЛКМ: Поставить ${v.name}`, 0, topY);
      } else {
        const isPolicePlate = st === 'dps_sedan';
        c.fillStyle = isPolicePlate ? '#1d4ed8' : '#f8fafc';
        c.strokeStyle = isPolicePlate ? '#ffffff' : '#0f172a';
        c.lineWidth = 1;
        c.beginPath(); c.roundRect(-34, topY - 11, 68, 13, 2.5); c.fill(); c.stroke();
        c.fillStyle = isPolicePlate ? '#ffffff' : '#0f172a';
        c.font = '900 8.5px monospace'; c.textAlign = 'center';
        c.fillText(v.plate || 'В100ОР 25', 0, topY - 2);
      }
      c.restore();
      c.restore();
    }

    VL.registerLayer('entities', (c) => {
      const list = VL.fractionVehicles || [];
      const sorted = [...list].sort((a, b) => a.y - b.y);
      for (let i = 0; i < sorted.length; i++) drawRealisticVehicle25D(c, sorted[i], false);

      if (VL.vehiclePlacement && VL.vehiclePlacement.active && VL.vehiclePlacement.vehConfig) {
        const vp = VL.viewport || { width: window.innerWidth, height: window.innerHeight };
        const mx = VL.vehiclePlacement.mouseX || vp.width * 0.5;
        const my = VL.vehiclePlacement.mouseY || vp.height * 0.65;
        let wx = VL.player ? VL.player.x : 0;
        let wy = 440;
        if (typeof VL.worldToScreen === 'function') {
          for (let it = 0; it < 6; it++) {
            const p0 = VL.worldToScreen(wx, wy, 0);
            const px = VL.worldToScreen(wx + 10, wy, 0);
            const py = VL.worldToScreen(wx, wy + 10, 0);
            wx += (mx - p0.x) / ((px.x - p0.x) / 10 || 1);
            wy += (my - p0.y) / ((py.y - p0.y) / 10 || 1);
          }
        }
        const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: -210, maxY: 725 };
        wx = Math.max(d.minX, Math.min(d.maxX, wx));
        wy = Math.max(d.minY, Math.min(d.maxY, wy));
        drawRealisticVehicle25D(c, Object.assign({}, VL.vehiclePlacement.vehConfig, { x: wx, y: wy, dir: 1 }), true);
      }
    }, 46);
    // 5. СПИДОМЕТР (Фото 2) И ТАНГЕНТА СГУ СПРАВА ОТ МИНИКАРТЫ (Фото 1)
    let seatbeltOn = false;
    let cruiseSpeed = 0;
    let nitroCharge = 100;
    let saveTimer = 0;

    const hudAutoStyle = document.createElement('style');
    hudAutoStyle.textContent = `
      #vl-speedo-hud { position: fixed; right: 22px; bottom: 20px; z-index: 35; width: 215px; height: 185px; display: none; pointer-events: none; user-select: none; }
      #vl-speedo-hud.visible { display: block; }
      #vl-sgu-remote {
        position: fixed; left: 315px; bottom: 18px; z-index: 36; width: 112px; padding: 10px 8px 14px;
        border-radius: 26px 26px 42px 42px;
        background: linear-gradient(155deg, #2563eb 0%, #1d4ed8 45%, #1e3a8a 100%);
        border: 2px solid #60a5fa; box-shadow: 0 12px 28px rgba(0, 0, 0, 0.72), inset 0 2px 8px rgba(255, 255, 255, 0.35);
        display: none; flex-direction: column; align-items: center; gap: 7px; pointer-events: auto; user-select: none;
      }
      body.mobile-mode #vl-sgu-remote { left: 130px; top: 14px; bottom: auto; transform: scale(0.86); transform-origin: top left; }
      #vl-sgu-remote.visible { display: flex; }
      .vl-sgu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; width: 100%; }
      .vl-sgu-btn { padding: 6px 3px; border-radius: 10px; border: 1.5px solid rgba(255, 255, 255, 0.45); font-size: 8.5px; font-weight: 900; text-align: center; cursor: pointer; box-shadow: 0 3px 6px rgba(0, 0, 0, 0.45); }
      .vl-sgu-btn:active { transform: scale(0.93); }
      .vl-sgu-btn.white { background: linear-gradient(180deg, #ffffff, #cbd5e1); color: #0f172a; }
      .vl-sgu-btn.red   { background: linear-gradient(180deg, #ef4444, #991b1b); color: #ffffff; }
      .vl-sgu-btn.active { box-shadow: 0 0 12px #facc15; border-color: #facc15; }
    `;
    document.head.appendChild(hudAutoStyle);

    const speedoEl = document.createElement('div');
    speedoEl.id = 'vl-speedo-hud';
    speedoEl.innerHTML = `<canvas id="vl-speedo-cv" width="215" height="185" style="width:215px;height:185px;"></canvas>`;
    VL.uiLayer.appendChild(speedoEl);

    const sguEl = document.createElement('div');
    sguEl.id = 'vl-sgu-remote';
    sguEl.innerHTML = `
      <div style="font-size:8px;font-weight:900;letter-spacing:1px;color:#dbeafe;">СГУ • ЭЛИНА</div>
      <div class="vl-sgu-grid">
        <button id="vl-sgu-g1" class="vl-sgu-btn white">ГУДОК<br>СГУ 1</button>
        <button id="vl-sgu-sir" class="vl-sgu-btn red">СИРЕНА</button>
        <button id="vl-sgu-g2" class="vl-sgu-btn white">ГУДОК<br>СГУ 2</button>
        <button id="vl-sgu-lbar" class="vl-sgu-btn red">ЛЮСТРА<br>МАЯКИ</button>
      </div>
      <button id="vl-sgu-strobe" style="width:100%;padding:4px 6px;border-radius:8px;border:1px solid #93c5fd;background:#0f172a;color:#38bdf8;font-size:8px;font-weight:900;cursor:pointer;">
        СТРОБОСКОПЫ: ВЫКЛ
      </button>
    `;
    VL.uiLayer.appendChild(sguEl);

    document.getElementById('vl-sgu-g1').onpointerdown = () => VL.soundEngine.playOneShot('sgu1');
    document.getElementById('vl-sgu-g2').onpointerdown = () => VL.soundEngine.playOneShot('sgu2');
    document.getElementById('vl-sgu-sir').onclick = () => {
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      veh.sirenOn = !veh.sirenOn;
      if (veh.sirenOn) VL.soundEngine.startLoop('siren');
      else VL.soundEngine.stopLoop('siren');
      syncSguUi(veh);
    };
    document.getElementById('vl-sgu-lbar').onclick = () => {
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      veh.lightbarOn = !veh.lightbarOn;
      syncSguUi(veh);
    };
    document.getElementById('vl-sgu-strobe').onclick = () => {
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      veh.grilleStrobesOn = !veh.grilleStrobesOn;
      syncSguUi(veh);
    };

    function syncSguUi(veh) {
      const hasSgu = veh && (veh.isService || (veh.tuning && veh.tuning.sgu));
      sguEl.classList.toggle('visible', !!hasSgu);
      if (!hasSgu) return;
      document.getElementById('vl-sgu-sir').classList.toggle('active', !!veh.sirenOn);
      document.getElementById('vl-sgu-lbar').classList.toggle('active', !!veh.lightbarOn);
      const stBtn = document.getElementById('vl-sgu-strobe');
      stBtn.textContent = `СТРОБОСКОПЫ: ${veh.grilleStrobesOn ? 'ВКЛ' : 'ВЫКЛ'}`;
      stBtn.style.background = veh.grilleStrobesOn ? '#1d4ed8' : '#0f172a';
      stBtn.style.color = veh.grilleStrobesOn ? '#fff' : '#38bdf8';
      veh.specialSignalsActive = !!(veh.sirenOn || veh.lightbarOn || veh.grilleStrobesOn);
    }

    if (VL.controlHintsContexts) {
      VL.controlHintsContexts.vehicle = [
        { key: 'ЦФЫВ / WASD', desc: 'Управление авто' },
        { key: 'И (B)', desc: 'Завести / заглушить' },
        { key: 'Д (L)', desc: 'Фары' },
        { key: 'П (G)', desc: 'Ремень безопасности' },
        { key: 'С (C)', desc: 'Круиз-контроль' },
        { key: 'SHIFT', desc: 'Нитро (тюнинг)' },
        { key: 'SPACE', desc: 'Ручной тормоз' },
        { key: 'F', desc: 'Выйти из авто' }
      ];
    }
    // 6. ГОРЯЧИЕ КЛАВИШИ АВТО, ФИЗИКА ЕЗДЫ И РЕНДЕР ДУГОВОГО СПИДОМЕТРА
    VL.on('input:keydown', (e) => {
      if (e.repeat) return;
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;

      if (e.code === 'KeyB') {
        if ((veh.fuel || 0) <= 0 && !veh.engineOn) return VL.addChatMessage('[Авто] В баке закончилось топливо!', '#ef4444');
        veh.engineOn = !veh.engineOn;
        if (veh.engineOn) VL.soundEngine.playOneShot('engine_start');
        else cruiseSpeed = 0;
        VL.addChatMessage(`${VL.player.name} ${veh.engineOn ? 'завёл(а) двигатель' : 'заглушил(а) двигатель'} автомобиля.`, '#d8b4fe');
      } else if (e.code === 'KeyG') {
        seatbeltOn = !seatbeltOn;
        VL.addChatMessage(`${VL.player.name} ${seatbeltOn ? 'пристегнул(а)' : 'отстегнул(а)'} ремень безопасности.`, '#d8b4fe');
      } else if (e.code === 'KeyC') {
        if (!veh.engineOn) return;
        const curSpd = Math.hypot(veh.vx || 0, veh.vy || 0);
        cruiseSpeed = cruiseSpeed > 0 ? 0 : Math.max(120, curSpd);
        VL.addChatMessage(`[Круиз-контроль] ${cruiseSpeed > 0 ? `Зафиксирована скорость ${Math.round(cruiseSpeed * 0.36)} км/ч` : 'Выключен'}.`, '#38bdf8');
      } else if (e.code === 'KeyL') {
        veh.lightsMode = ((veh.lightsMode || 0) + 1) % 3;
        VL.addChatMessage(`[Фары] ${['Выключены', 'Ближний свет', 'Дальний свет'][veh.lightsMode]}.`, '#facc15');
      } else if (e.code === 'KeyH') {
        VL.soundEngine.playOneShot('horn');
      }
    });

    function drawArcSpeedometer(veh) {
      const cv = document.getElementById('vl-speedo-cv');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);

      const cx = 132, cy = 122, r = 68;
      const kmh = Math.round(Math.hypot(veh.vx || 0, veh.vy || 0) * 0.36);
      const speedRatio = Math.min(1, kmh / 260);

      ctx.fillStyle = 'rgba(10, 14, 24, 0.72)';
      ctx.beginPath(); ctx.arc(cx, cy, r + 16, Math.PI * 0.72, Math.PI * 2.15); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill();

      const fuelRatio = Math.max(0, Math.min(1, (veh.fuel || 0) / (veh.maxFuel || 70)));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, r + 15, Math.PI * 0.78, Math.PI * 1.12); ctx.stroke();
      ctx.strokeStyle = fuelRatio > 0.2 ? '#4ade80' : '#ef4444';
      ctx.beginPath(); ctx.arc(cx, cy, r + 15, Math.PI * 0.78, Math.PI * (0.78 + 0.34 * fuelRatio)); ctx.stroke();

      const hpRatio = Math.max(0, Math.min(1, (veh.health || 100) / 100));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath(); ctx.arc(cx, cy, r + 15, Math.PI * 1.62, Math.PI * 1.96); ctx.stroke();
      ctx.strokeStyle = hpRatio > 0.35 ? '#f8fafc' : '#f59e0b';
      ctx.beginPath(); ctx.arc(cx, cy, r + 15, Math.PI * 1.62, Math.PI * (1.62 + 0.34 * hpRatio)); ctx.stroke();

      for (let i = 0; i <= 28; i++) {
        const frac = i / 28;
        const ang = Math.PI * (0.75 + frac * 1.35);
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
        ctx.rotate(ang);
        ctx.fillStyle = frac <= speedRatio ? (frac > 0.8 ? '#ef4444' : '#ffffff') : 'rgba(255, 255, 255, 0.22)';
        ctx.fillRect(-7, -1.8, 7, 3.6);
        ctx.restore();
      }

      const needleAng = Math.PI * (0.75 + speedRatio * 1.35);
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(needleAng) * (r - 6), cy + Math.sin(needleAng) * (r - 6)); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 28px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(kmh), cx + 4, cy + 8);
      ctx.fillStyle = '#cbd5e1'; ctx.font = 'italic 700 10px sans-serif';
      ctx.fillText('km/h', cx + 4, cy + 20);
      ctx.fillStyle = '#f8fafc'; ctx.font = '800 10px monospace';
      ctx.fillText(String(Math.floor(veh.odometer || 0)).padStart(6, '0'), cx + 4, cy + 36);

      ctx.font = '900 11px sans-serif';
      ctx.fillStyle = seatbeltOn ? '#4ade80' : '#ef4444'; ctx.fillText('РЕМ', 34, 128);
      ctx.fillStyle = veh.locked ? '#facc15' : '#94a3b8'; ctx.fillText('ДВР', 38, 102);
      ctx.fillStyle = veh.engineOn ? '#4ade80' : '#64748b'; ctx.fillText('ДВГ', 54, 76);
      ctx.fillStyle = veh.lightsMode > 0 ? '#4ade80' : '#64748b'; ctx.fillText('ФАР', 82, 54);
      ctx.fillStyle = fuelRatio > 0.2 ? '#4ade80' : '#ef4444'; ctx.fillText('⛽', 44, 156);
      ctx.fillStyle = '#f8fafc'; ctx.fillText('🔧', 196, 86);
    }

    VL.on('update', (dt) => {
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) {
        speedoEl.classList.remove('visible');
        sguEl.classList.remove('visible');
        VL.soundEngine.stopLoop('siren');
        seatbeltOn = false;
        cruiseSpeed = 0;
        return;
      }

      speedoEl.classList.add('visible');
      syncSguUi(veh);

      const mx = VL.input ? VL.input.moveX : 0;
      const my = VL.input ? VL.input.moveY : 0;
      const handbrake = !!(VL.input && VL.input.keys && VL.input.keys.Space);
      const nitroKey = !!(VL.input && (VL.input.sprint || (VL.input.keys && (VL.input.keys.ShiftLeft || VL.input.keys.ShiftRight))));
      const hasNitro = !!(veh.tuning && veh.tuning.nitro);

      if (veh.engineOn && (veh.fuel || 0) > 0) {
        let accel = veh.accel || 600;
        let maxSpd = veh.maxSpeed || 540;

        if (nitroKey && hasNitro && nitroCharge > 2 && (Math.abs(mx) > 0.1 || Math.abs(my) > 0.1)) {
          accel *= 1.55; maxSpd *= 1.32; nitroCharge = Math.max(0, nitroCharge - 28 * dt);
        } else {
          nitroCharge = Math.min(100, nitroCharge + 10 * dt);
        }

        if (Math.abs(mx) > 0.05 || Math.abs(my) > 0.05) {
          cruiseSpeed = 0;
          veh.vx = (veh.vx || 0) + mx * accel * dt;
          veh.vy = (veh.vy || 0) + my * accel * dt;
        } else if (cruiseSpeed > 0) {
          veh.vx = (veh.dir || 1) * cruiseSpeed;
        }

        const spd = Math.hypot(veh.vx || 0, veh.vy || 0);
        const drag = handbrake ? 1350 : 210;
        if (spd > 0) {
          const drop = Math.min(spd, drag * dt);
          veh.vx *= (spd - drop) / spd;
          veh.vy *= (spd - drop) / spd;
        }

        const clampedSpd = Math.hypot(veh.vx || 0, veh.vy || 0);
        if (clampedSpd > maxSpd) {
          veh.vx = (veh.vx / clampedSpd) * maxSpd;
          veh.vy = (veh.vy / clampedSpd) * maxSpd;
        }

        veh.fuel = Math.max(0, (veh.fuel || 65) - (0.015 + clampedSpd * 0.00018) * dt);
        veh.odometer = (veh.odometer || 0) + (clampedSpd * dt * 0.0001);
        if (veh.fuel <= 0) veh.engineOn = false;
      } else {
        const spd = Math.hypot(veh.vx || 0, veh.vy || 0);
        if (spd > 0) {
          const drop = Math.min(spd, (handbrake ? 1350 : 320) * dt);
          veh.vx *= (spd - drop) / spd;
          veh.vy *= (spd - drop) / spd;
        }
      }

      veh.x += (veh.vx || 0) * dt;
      veh.y += (veh.vy || 0) * dt;
      if (Math.abs(veh.vx || 0) > 10) veh.dir = veh.vx >= 0 ? 1 : -1;
      veh.wheelAngle = (veh.wheelAngle || 0) + ((veh.vx || 0) * dt) * 0.085;

      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: -210, maxY: 725 };
      if (veh.y < d.minY) { veh.y = d.minY; veh.vy = 0; }
      if (veh.y > d.maxY) { veh.y = d.maxY; veh.vy = 0; }
      if (veh.x < d.minX) { veh.x = d.minX; veh.vx = 0; }
      if (veh.x > d.maxX) { veh.x = d.maxX; veh.vx = 0; }

      VL.player.x = veh.x;
      VL.player.y = veh.y;
      VL.player.z = 0;

      saveTimer += dt;
      if (saveTimer > 3) { saveTimer = 0; VL.saveWorldVehicles(); }

      drawArcSpeedometer(veh);
    });
  });
})();
