(function () {
  'use strict';

  VL.registerModule('crmp_part1_traffic_physics_seating', function (VL) {
    if (VL._events && Array.isArray(VL._events.update)) {
      VL._events.update = VL._events.update.filter(fn => {
        const str = fn.toString();
        return !str.includes('resolveVehicleCollisions') && !str.includes('torqueCurve');
      });
    }

    // 1. Точные координаты мира: верхний серый тротуар (Y: 65..215), нижняя 2-полосная дорога (Y: 345 и Y: 465)
    VL.districtTrafficProfiles = VL.districtTrafficProfiles || {
      default: {
        laneCount: 2,
        lanes: [
          { y: 345, yieldY: 295, dir: -1, speed: 155, name: 'Верхняя полоса (влево)' },
          { y: 465, yieldY: 515, dir: 1,  speed: 165, name: 'Нижняя полоса (вправо)' }
        ],
        hasSidewalk: true,
        sidewalkZones: [
          { minY: 65, maxY: 215, name: 'Верхний пешеходный тротуар' }
        ],
        maxCars: 7,
        maxPeds: 10
      }
    };

    VL.getCurrentTrafficProfile = function () {
      const dId = (VL.currentDistrict && VL.currentDistrict.id) || 'default';
      return VL.districtTrafficProfiles[dId] || VL.districtTrafficProfiles.default;
    };

    VL.trafficVehicles = VL.trafficVehicles || [];
    VL.trafficReactionBubbles = VL.trafficReactionBubbles || [];

    // 2. Мгновенный (0 мс) монофонический плеер ТВОИХ файлов из sounds/ через предзагруженный AudioBuffer
    let audioCtx = null;
    const decodedBuffers = {};
    let activeSource = null;
    let activeGain = null;
    let isHornHeld = false;
    let lastSignalPulseTime = 0;
    let lastCivilHornTime = 0;

    function getAudioCtx() {
      if (!audioCtx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (Ctor) audioCtx = new Ctor();
      }
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }

    function resolveSoundPath(key) {
      if (VL.soundEngine && VL.soundEngine.sounds && VL.soundEngine.sounds[key]) {
        const entry = VL.soundEngine.sounds[key];
        if (typeof entry === 'string') return entry;
        if (entry && entry.src) return entry.src;
      }
      const map = { sgu1: 'sounds/sgu1.mp3', sgu2: 'sounds/sgu2.mp3', horn: 'sounds/horn.mp3', siren: 'sounds/siren.mp3' };
      return map[key] || `sounds/${key}.mp3`;
    }

    function preloadSoundBuffer(key) {
      const ctx = getAudioCtx();
      if (!ctx || decodedBuffers[key]) return;
      decodedBuffers[key] = 'loading';
      fetch(resolveSoundPath(key))
        .then(r => r.arrayBuffer())
        .then(buf => ctx.decodeAudioData(buf))
        .then(decoded => { decodedBuffers[key] = decoded; })
        .catch(() => { delete decodedBuffers[key]; });
    }

    ['sgu1', 'sgu2', 'horn', 'siren'].forEach(preloadSoundBuffer);

    function stopInstantVoice() {
      if (activeSource && activeGain && audioCtx) {
        try {
          const now = audioCtx.currentTime;
          activeGain.gain.cancelScheduledValues(now);
          activeGain.gain.setValueAtTime(Math.max(0.001, activeGain.gain.value), now);
          activeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.005);
          const oldSrc = activeSource;
          setTimeout(() => { try { oldSrc.stop(); oldSrc.disconnect(); } catch (_) {} }, 10);
        } catch (_) {}
      }
      activeSource = null;
      activeGain = null;
    }

    function playInstantBuffer(key, loopWhileHeld = false) {
      const ctx = getAudioCtx();
      stopInstantVoice();
      if (VL.soundEngine && typeof VL.soundEngine.stopAllOneShots === 'function') {
        VL.soundEngine.stopAllOneShots();
      }
      if (key === 'sgu1' || key === 'sgu2') lastSignalPulseTime = performance.now();
      else lastCivilHornTime = performance.now();

      const buf = decodedBuffers[key];
      if (ctx && buf && buf !== 'loading') {
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = buf;
        src.loop = !!loopWhileHeld;
        gain.gain.setValueAtTime(0.9, ctx.currentTime);
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(0);
        activeSource = src;
        activeGain = gain;
      } else {
        preloadSoundBuffer(key);
        if (VL.soundEngine && typeof VL.soundEngine.playOneShot === 'function') {
          VL.soundEngine.playOneShot(key);
        }
      }
    }

    function bindUserSguButtons() {
      const g1 = document.getElementById('vl-sgu3-g1');
      const g2 = document.getElementById('vl-sgu3-g2');
      if (g1) {
        g1.onpointerdown = (e) => { e.preventDefault(); isHornHeld = true; playInstantBuffer('sgu1', true); };
      }
      if (g2) {
        g2.onpointerdown = (e) => { e.preventDefault(); isHornHeld = true; playInstantBuffer('sgu2', true); };
      }
    }

    window.addEventListener('pointerup', () => {
      if (isHornHeld) { isHornHeld = false; stopInstantVoice(); }
    });

    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.code !== 'KeyH' || VL.isInputBlocked()) return;
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      e.stopImmediatePropagation();
      isHornHeld = true;
      playInstantBuffer(veh.isService ? 'sgu1' : 'horn', true);
    }, true);

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyH' && isHornHeld) { isHornHeld = false; stopInstantVoice(); }
    }, true);
    // 3. Изначально пустые фракции: назначение любого бота и ранга через /setfrac [Имя/ID] [фракция] [ранг 1..10]
    const FRAC_NAMES = {
      mvd: 'МВД России',
      fsb: 'ФСБ России',
      fsin: 'ФСИН России',
      army: 'Армия ВС РФ',
      ems: 'Минздрав СМП',
      gov: 'Правительство',
      trk: 'ТРК Владивосток'
    };

    const RANK_TITLES_BY_LEVEL = {
      1: 'Стажёр / Рядовой',
      2: 'Младший сотрудник',
      3: 'Сотрудник / Сержант',
      4: 'Старший сотрудник',
      5: 'Лейтенант / Специалист',
      6: 'Старший лейтенант',
      7: 'Капитан / Инспектор',
      8: 'Майор / Зам. начальника',
      9: 'Подполковник / Заместитель',
      10: 'Полковник / Лидер'
    };

    function findNpcByQuery(query) {
      if (!query) return null;
      const q = query.trim().toLowerCase().replace(/[^а-яёa-z0-9\s]/gi, '');
      if (!q) return null;
      const npcs = VL.npcs || [];
      const numId = parseInt(q, 10);
      if (!isNaN(numId)) {
        const byId = npcs.find(n => n && n.id === numId);
        if (byId) return byId;
      }
      let best = null;
      let bestScore = 0;
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (!n || !n.name) continue;
        const full = n.name.toLowerCase();
        const parts = full.split(/\s+/);
        let score = 0;
        if (full === q) score = 100;
        else if (parts.some(pt => pt === q)) score = 85;
        else if (parts.some(pt => pt.startsWith(q.slice(0, Math.max(3, q.length - 1))))) score = 65;
        else if (full.includes(q)) score = 50;
        if (score > bestScore) {
          bestScore = score;
          best = n;
        }
      }
      return bestScore >= 50 ? best : null;
    }

    function assignNpcToFraction(npc, fracId, rankNum) {
      if (!npc) return;
      const r = Math.max(1, Math.min(10, parseInt(rankNum, 10) || 1));
      if (!fracId || fracId === 'civil' || fracId === 'none' || !FRAC_NAMES[fracId]) {
        npc.fractionId = null;
        npc.fraction = null;
        npc.rank = 0;
        npc.roleLabel = 'Гражданин';
        npc.activeUniform = null;
        return;
      }
      npc.fractionId = fracId;
      npc.fraction = { id: fracId, name: FRAC_NAMES[fracId] };
      npc.rank = r;
      npc.roleLabel = `${FRAC_NAMES[fracId]} [${r} ранг]`;

      const cat = (VL.fractionUniformCatalog && VL.fractionUniformCatalog[fracId]) || [];
      const isFem = !!npc.isFemale;
      const suitable = cat.filter(u => !!u.isFemale === isFem);
      const chosen = (suitable.length ? suitable : cat)[0] || null;
      if (chosen && typeof VL.applyUniformToEntity === 'function') {
        VL.applyUniformToEntity(npc, chosen);
      } else {
        npc.activeUniform = chosen;
      }
    }

    if (typeof VL.registerCommand === 'function') {
      VL.registerCommand('setfrac', (args) => {
        if (args.length < 2) {
          VL.addChatMessage('[Фракции] Использование: /setfrac [Имя или ID] [mvd|fsb|fsin|army|ems|gov|trk|civil] [ранг 1..10]', '#38bdf8');
          return;
        }
        const npc = findNpcByQuery(args[0]);
        if (!npc) {
          VL.addChatMessage(`[Фракции] Житель «${args[0]}» не найден рядом.`, '#ef4444');
          return;
        }
        const frac = (args[1] || '').toLowerCase();
        const rank = parseInt(args[2], 10) || 1;
        assignNpcToFraction(npc, frac, rank);
        if (frac === 'civil' || !FRAC_NAMES[frac]) {
          VL.addChatMessage(`[Фракции] ${npc.name} [ID ${npc.id}] переведён в статус Гражданин.`, '#94a3b8');
        } else {
          VL.addChatMessage(`[Фракции] ${npc.name} [ID ${npc.id}] назначен в «${FRAC_NAMES[frac]}» на ${rank} ранг (${RANK_TITLES_BY_LEVEL[rank]}).`, '#4ade80');
        }
      });

      VL.registerCommand('traffic', (args) => {
        const prof = VL.getCurrentTrafficProfile();
        const val = parseInt(args[0], 10);
        if (isNaN(val) || val < 0 || val > 30) {
          VL.addChatMessage(`[Трафик] Плотность: ${prof.maxCars} авто. Использование: /traffic [0..30]`, '#38bdf8');
          return;
        }
        prof.maxCars = val;
        while (VL.trafficVehicles.length > val) VL.trafficVehicles.pop();
        VL.addChatMessage(`[Трафик] Поток машин установлен на ${val} авто.`, '#4ade80');
      });

      VL.registerCommand('peds', (args) => {
        const prof = VL.getCurrentTrafficProfile();
        const val = parseInt(args[0], 10);
        if (isNaN(val) || val < 0 || val > 40) {
          VL.addChatMessage(`[Жители] Плотность: ${prof.maxPeds} чел. Использование: /peds [0..40]`, '#38bdf8');
          return;
        }
        prof.maxPeds = val;
        while ((VL.npcs || []).filter(n => n && n.isAmbientCitizen).length > val) {
          const idx = VL.npcs.findIndex(n => n && n.isAmbientCitizen);
          if (idx !== -1) VL.npcs.splice(idx, 1);
          else break;
        }
        VL.addChatMessage(`[Жители] Плотность жителей на тротуаре установлена на ${val} чел.`, '#4ade80');
      });
    }
    // 4. Выполнение приказов ботами в IC-чате, рации /r и волне департамента /d (с проверкой рангов и анимациями)
    const activeBotTasks = [];

    function getDeptTagByFrac(fracId) {
      const tags = { mvd: '[МВД]', fsb: '[ФСБ]', fsin: '[ФСИН]', army: '[Армия]', ems: '[СМП]', gov: '[Пра-во]', trk: '[ТРК]' };
      return tags[fracId] || '[Гражд.]';
    }

    function parseDeptTargetFrac(text) {
      const m = text.match(/\[([^\]]+)\]/);
      if (!m) return null;
      const raw = m[1].toLowerCase();
      if (raw.includes('мвд') || raw.includes('дпс') || raw.includes('ппс') || raw.includes('омон')) return 'mvd';
      if (raw.includes('фсб')) return 'fsb';
      if (raw.includes('фсин')) return 'fsin';
      if (raw.includes('арм') || raw.includes('вс')) return 'army';
      if (raw.includes('смп') || raw.includes('мз') || raw.includes('больн') || raw.includes('мед')) return 'ems';
      if (raw.includes('пра-во') || raw.includes('прав') || raw.includes('губер') || raw.includes('прокур')) return 'gov';
      if (raw.includes('трк') || raw.includes('сми')) return 'trk';
      return null;
    }

    function executeBotOrder(bot, orderText, sourceChannel = 'ic') {
      if (!bot) return;
      const low = orderText.toLowerCase();
      const p = VL.player;
      const say = (msg) => {
        if (typeof VL.addChatMessage !== 'function') return;
        if (sourceChannel === 'd') VL.addChatMessage(`[D] ${getDeptTagByFrac(bot.fractionId)} - ${msg} Конец связи.`, '#38bdf8');
        else if (sourceChannel === 'r') VL.addChatMessage(`[R] ${bot.name}: ${msg}`, '#4ade80');
        else VL.addChatMessage(`${bot.name}: ${msg}`, '#e2e8f0');
      };

      if (low.includes('прими') || low.includes('принять')) {
        if (!bot.fractionId || (bot.rank || 0) < 8) {
          say('Виноват, у меня недостаточно полномочий — принимать сотрудников может только 8+ ранг!');
          return;
        }
        const words = orderText.replace(/[,!.?]/g, ' ').split(/\s+/);
        let targetNpc = null;
        for (let i = 0; i < words.length; i++) {
          const cand = findNpcByQuery(words[i]);
          if (cand && cand !== bot) { targetNpc = cand; break; }
        }
        if (!targetNpc) { say('Кого именно оформить на службу? Назовите имя или фамилию.'); return; }
        assignNpcToFraction(targetNpc, bot.fractionId, 1);
        say(`Принял! Оформил ${targetNpc.name} в ${FRAC_NAMES[bot.fractionId]} на 1 ранг и выдал форму.`);
        return;
      }

      if (low.includes('обыщ') || low.includes('арест') || low.includes('задерж') || low.includes('наручник') || low.includes('кпз')) {
        const isForce = ['mvd', 'fsb', 'fsin', 'army'].includes(bot.fractionId);
        if (!isForce) {
          say('У меня нет полномочий на обыск и арест по уставу — обратитесь в МВД или ФСБ!');
          return;
        }
        const words = orderText.replace(/[,!.?]/g, ' ').split(/\s+/);
        let suspect = null;
        for (let i = 0; i < words.length; i++) {
          const cand = findNpcByQuery(words[i]);
          if (cand && cand !== bot) { suspect = cand; break; }
        }
        if (!suspect) suspect = (VL.npcs || []).find(n => n && n !== bot && Math.hypot(n.x - p.x, n.y - p.y) < 180);
        if (!suspect) { say('Не вижу подозреваемого поблизости.'); return; }

        const actionType = low.includes('обыщ') ? 'search' : 'arrest';
        activeBotTasks.push({ bot, target: suspect, type: actionType, timer: 2.2 });
        say(actionType === 'search' ? `Принял, провожу личный досмотр гражданина ${suspect.name}!` : `Так точно! Задерживаю ${suspect.name} и доставляю в КПЗ!`);
        return;
      }

      if (low.includes('вылеч') || low.includes('лечи') || low.includes('реаним') || low.includes('аптечк')) {
        if (bot.fractionId !== 'ems') { say('Я не медработник — вызовите бригаду СМП!'); return; }
        activeBotTasks.push({ bot, target: p, type: 'heal', timer: 2.0 });
        say('Принял, оказываю первую медицинскую помощь!');
        return;
      }

      if (low.includes('честь') || low.includes('смирно')) {
        bot.saluteTimer = 3.0;
        say('Здравия желаю!');
        return;
      }

      if (low.includes('сядь') || low.includes('садись') || low.includes('в машину') || low.includes('за руль') || low.includes('вези')) {
        const veh = (VL.fractionVehicles || []).find(v => Math.hypot(v.x - bot.x, v.y - bot.y) < 260) || (p && p.inVehicle);
        if (!veh) { say('Рядом нет свободного служебного автомобиля.'); return; }
        const asDriver = low.includes('за руль') || low.includes('вези') || (p && p.inVehicle === veh && (p.seatIndex || 0) > 0);
        bot.inVehicle = veh;
        bot.seatIndex = asDriver ? 0 : 1;
        bot.isAiDriver = asDriver;
        veh.engineOn = true;
        if (asDriver) veh.aiDriver = bot;
        say(asDriver ? 'Сел за руль, трогаемся!' : 'Занял пассажирское место!');
        return;
      }

      if (low.includes('выйди') || low.includes('вылезай')) {
        if (bot.inVehicle) {
          bot.inVehicle.aiDriver = null;
          bot.y = bot.inVehicle.y + 34;
          bot.inVehicle = null;
          bot.isAiDriver = false;
          say('Вышел из автомобиля.');
        }
        return;
      }

      if (low.includes('стой') || low.includes('останов') || low.includes('замри')) {
        bot.aiMode = 'hold';
        say('Понял, остаюсь на посту.');
        return;
      }

      bot.aiMode = 'follow';
      say('Так точно! Иду к вам.');
    }

    if (typeof VL.registerCommand === 'function') {
      VL.registerCommand('d', (args) => {
        const fullText = args.join(' ');
        if (!fullText) return;
        const targetFrac = parseDeptTargetFrac(fullText);
        if (!targetFrac) return;
        const staff = (VL.npcs || []).filter(n => n && n.fractionId === targetFrac).sort((a, b) => (b.rank || 0) - (a.rank || 0));
        const responder = staff[0];
        const tag = getDeptTagByFrac(targetFrac);
        const low = fullText.toLowerCase();

        setTimeout(() => {
          if (!responder) {
            VL.addChatMessage(`[D] ${tag} - Дежурный на связи! В штате пока не назначены сотрудники (${FRAC_NAMES[targetFrac]}). Конец связи.`, '#38bdf8');
            return;
          }
          if (low.includes('наряд') || low.includes('пришл') || low.includes('помощ') || low.includes('карет') || low.includes('экипаж') || low.includes('сюда')) {
            VL.addChatMessage(`[D] ${tag} - Пришлём. Конец связи.`, '#38bdf8');
            responder.inVehicle = null;
            responder.x = (VL.player ? VL.player.x : 0) + (Math.random() < 0.5 ? -140 : 140);
            responder.y = 140;
            responder.aiMode = 'follow';
          } else {
            VL.addChatMessage(`[D] ${tag} - На связи! Слушаем вас. Конец связи.`, '#38bdf8');
          }
        }, 700);
      });

      VL.registerCommand('r', (args) => {
        const fullText = args.join(' ');
        const myFrac = VL.player && VL.player.fraction && VL.player.fraction.id;
        if (!myFrac || !fullText) return;
        const myStaff = (VL.npcs || []).filter(n => n && n.fractionId === myFrac);
        if (!myStaff.length) return;
        const targetBot = findNpcByQuery(args[0]) || myStaff[0];
        setTimeout(() => executeBotOrder(targetBot, fullText, 'r'), 450);
      });
    }

    const origAddChat = VL.addChatMessage;
    if (typeof origAddChat === 'function' && !VL._botChatHooked) {
      VL._botChatHooked = true;
      VL.addChatMessage = function (text, color) {
        origAddChat.apply(this, arguments);
        if (typeof text === 'string' && VL.player && text.includes(VL.player.name) && !text.startsWith('[')) {
          const msgBody = text.split(':').slice(1).join(':').trim();
          if (!msgBody) return;
          const words = msgBody.replace(/[,!.?]/g, ' ').split(/\s+/);
          for (let i = 0; i < words.length; i++) {
            const bot = findNpcByQuery(words[i]);
            if (bot) {
              setTimeout(() => executeBotOrder(bot, msgBody, 'ic'), 350);
              break;
            }
          }
        }
      };
    }
    // 5. Меню выбора места при посадке (F) и плавная анимация посадки/высадки ботов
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
      VL.addChatMessage(`[Транспорт] Вы заняли ${seatNames[seatIndex] || 'место'} в «${veh.name}» [F — выйти].`, '#38bdf8');
    }

    function openSeatPicker(veh) {
      if (!veh) return;
      if (veh.locked) {
        VL.addChatMessage(`[Транспорт] Двери «${veh.name}» заблокированы [K — открыть центральный замок].`, '#ef4444');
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

      document.getElementById('vl-seat-close').onclick = () => { seatPicker.classList.remove('open'); pendingSeatVehicle = null; };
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
          p.y = Math.min(515, veh.y + 32);
          return;
        }
        const list = VL.fractionVehicles || [];
        let nearest = null, minDist = 115;
        for (let i = 0; i < list.length; i++) {
          const dist = Math.hypot(list[i].x - p.x, list[i].y - p.y);
          if (dist < minDist) { minDist = dist; nearest = list[i]; }
        }
        if (nearest) { e.stopImmediatePropagation(); openSeatPicker(nearest); }
      }
    }, true);

    VL.animateNpcBoardVehicle = function (npc, veh, seatIdx = 1) {
      if (!npc || !veh) return;
      boardingAnimations.push({ npc, veh, mode: 'board', seatIdx, targetX: veh.x - (veh.dir || 1) * 14, targetY: veh.y + 24, progress: 0 });
    };

    VL.animateNpcExitVehicle = function (npc, veh) {
      if (!npc || !veh) return;
      npc.inVehicle = null;
      npc.x = veh.x - (veh.dir || 1) * 14;
      npc.y = veh.y + 16;
      veh.doorOpenTimer = 0.75;
      boardingAnimations.push({ npc, veh, mode: 'exit', targetX: veh.x - (veh.dir || 1) * 24, targetY: veh.y + 40, progress: 0 });
    };

    // 6. Спавн интерактивных жителей строго на серой набережной (Y: 95..205, z = 0)
    const CITIZEN_FIRST_M = ['Артём', 'Максим', 'Дмитрий', 'Кирилл', 'Егор', 'Никита', 'Илья', 'Роман'];
    const CITIZEN_LAST_M = ['Ковалёв', 'Лебедев', 'Новиков', 'Морозов', 'Соколов', 'Волков', 'Зайцев', 'Орлов'];
    const CITIZEN_FIRST_F = ['Алина', 'Виктория', 'Дарья', 'Екатерина', 'Полина', 'Ксения', 'София', 'Анна'];
    const CITIZEN_LAST_F = ['Морозова', 'Соколова', 'Волкова', 'Лебедева', 'Новикова', 'Орлова', 'Ковалёва', 'Зайцева'];

    function spawnInteractiveCitizen(px) {
      VL.npcs = VL.npcs || [];
      const isFemale = Math.random() < 0.5;
      const fn = isFemale ? CITIZEN_FIRST_F[Math.floor(Math.random() * CITIZEN_FIRST_F.length)] : CITIZEN_FIRST_M[Math.floor(Math.random() * CITIZEN_FIRST_M.length)];
      const ln = isFemale ? CITIZEN_LAST_F[Math.floor(Math.random() * CITIZEN_LAST_F.length)] : CITIZEN_LAST_M[Math.floor(Math.random() * CITIZEN_LAST_M.length)];
      const nextId = VL.npcs.reduce((m, n) => Math.max(m, (n && n.id) || 1), 1) + 1;

      VL.npcs.push({
        id: nextId,
        isAmbientCitizen: true,
        isFemale,
        name: `${fn} ${ln}`,
        roleLabel: 'Гражданин',
        fractionId: null,
        rank: 0,
        x: px + (Math.random() - 0.5) * 1400,
        y: 95 + Math.random() * 110,
        z: 0,
        dir: Math.random() < 0.5 ? 1 : -1,
        speed: 30 + Math.random() * 14,
        walkCycle: Math.random() * 10,
        health: 100,
        maxHealth: 100,
        appearance: {
          skinTone: isFemale ? '#f8d2ba' : '#eec3a5',
          hairColor: isFemale ? '#5c3419' : '#1e1b18'
        },
        customStyle: {
          topColor: isFemale ? '#e11d48' : '#1d4ed8',
          pantsColor: '#0f172a'
        }
      });
    }

    const TRAFFIC_MODELS = [
      { id: 'lada_granta', name: 'Lada Granta', body: 'sedan', color: '#e2e8f0', topKmh: 175 },
      { id: 'toyota_camry', name: 'Toyota Camry', body: 'sedan', color: '#0f172a', topKmh: 210 },
      { id: 'skoda_octavia', name: 'Skoda Octavia', body: 'sedan', color: '#475569', topKmh: 215 },
      { id: 'toyota_lc200', name: 'Toyota Land Cruiser 200', body: 'suv', color: '#18181b', topKmh: 205 },
      { id: 'bmw_m5', name: 'BMW M5 F90', body: 'sedan', color: '#1e3a8a', topKmh: 250 },
      { id: 'audi_a6', name: 'Audi A6', body: 'sedan', color: '#cbd5e1', topKmh: 235 },
      { id: 'gazel_next', name: 'ГАЗель Next', body: 'minibus', color: '#f8fafc', topKmh: 145 }
    ];

    function spawnTrafficCar(prof, px) {
      if (!prof.lanes || !prof.lanes.length) return;
      const lane = prof.lanes[Math.floor(Math.random() * prof.lanes.length)];
      const tpl = TRAFFIC_MODELS[Math.floor(Math.random() * TRAFFIC_MODELS.length)];
      const x = px + (Math.random() < 0.5 ? -1 : 1) * (940 + Math.random() * 580);
      const allCars = [...VL.trafficVehicles, ...(VL.fractionVehicles || [])];
      if (allCars.some(c => Math.abs(c.x - x) < 300 && Math.abs(c.y - lane.y) < 55)) return;

      const letters = 'АВЕКМНОРСТУХ';
      const rndL = () => letters[Math.floor(Math.random() * letters.length)];
      VL.trafficVehicles.push({
        isTraffic: true, id: tpl.id, name: tpl.name, body: tpl.body, bodyStyle: tpl.body, color: tpl.color,
        plate: `${rndL()}${100 + Math.floor(Math.random() * 899)}${rndL()}${rndL()} 25`,
        x, y: lane.y, baseLaneY: lane.y, yieldLaneY: lane.yieldY, dir: lane.dir,
        cruiseSpeed: lane.speed * (0.9 + Math.random() * 0.2), vx: lane.dir * lane.speed, vy: 0,
        wheelAngle: 0, engineOn: true, lightsMode: 1, hazardOn: false, health: 100
      });
    }

    function addReactionBubble(car, emoji, text) {
      const ex = VL.trafficReactionBubbles.find(b => b.car === car);
      if (ex) { ex.emoji = emoji; ex.text = text; ex.life = 2.4; return; }
      VL.trafficReactionBubbles.push({ car, emoji, text, life: 2.4, maxLife: 2.4 });
    }

    let nitroFuel = 100;

    VL.on('update', (dt) => {
      bindUserSguButtons();
      const prof = VL.getCurrentTrafficProfile();
      const p = VL.player;
      const px = p ? p.x : 0;
      const inVeh = p && p.inVehicle;
      const isDriver = inVeh && (p.seatIndex === undefined || p.seatIndex === 0);

      for (let i = activeBotTasks.length - 1; i >= 0; i--) {
        const ord = activeBotTasks[i];
        if (!ord.bot || !ord.target) { activeBotTasks.splice(i, 1); continue; }
        ord.bot.x += (ord.target.x - 28 - ord.bot.x) * Math.min(1, dt * 4);
        ord.bot.y += (ord.target.y - ord.bot.y) * Math.min(1, dt * 4);
        ord.bot.z = 0;
        ord.bot.walkCycle = (ord.bot.walkCycle || 0) + dt * 10;
        ord.timer -= dt;
        if (ord.timer <= 0) {
          if (ord.type === 'search') {
            VL.addChatMessage(`[Обыск] ${ord.bot.name} провёл(а) досмотр ${ord.target.name}: запрещённых предметов не найдено.`, '#38bdf8');
          } else if (ord.type === 'arrest') {
            ord.target.cuffed = true;
            ord.target.aiMode = 'follow';
            VL.addChatMessage(`[Арест] ${ord.bot.name} надел(а) наручники на ${ord.target.name} и конвоирует в КПЗ!`, '#ef4444');
          } else if (ord.type === 'heal' && VL.player) {
            VL.player.health = Math.min(100, (VL.player.health || 50) + 50);
            VL.addChatMessage(`[СМП] ${ord.bot.name} оказал(а) первую медицинскую помощь (+50 HP).`, '#4ade80');
          }
          activeBotTasks.splice(i, 1);
        }
      }

      for (let i = boardingAnimations.length - 1; i >= 0; i--) {
        const anim = boardingAnimations[i];
        anim.progress += dt * 1.8;
        anim.npc.x += (anim.targetX - anim.npc.x) * Math.min(1, dt * 6);
        anim.npc.y += (anim.targetY - anim.npc.y) * Math.min(1, dt * 6);
        anim.npc.walkCycle = (anim.npc.walkCycle || 0) + dt * 12;
        if (anim.progress >= 1) {
          if (anim.mode === 'board') { anim.npc.inVehicle = anim.veh; anim.npc.seatIndex = anim.seatIdx; anim.veh.doorOpenTimer = 0.65; }
          boardingAnimations.splice(i, 1);
        }
      }

      const list = VL.fractionVehicles || [];
      const mx = VL.input ? VL.input.moveX : 0;
      const my = VL.input ? VL.input.moveY : 0;
      const brakeKey = !!(VL.input && VL.input.keys && VL.input.keys.Space);
      const nitroKey = !!(VL.input && (VL.input.sprint || (VL.input.keys && (VL.input.keys.ShiftLeft || VL.input.keys.ShiftRight))));
      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: 60, maxY: 530 };

      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v) continue;
        if (v.doorOpenTimer > 0) v.doorOpenTimer = Math.max(0, v.doorOpenTimer - dt);
        const isBroken = !!(v.isDestroyed || v.isBurning || (v.health !== undefined && v.health <= 10));
        if (isBroken) v.engineOn = false;

        if (v === inVeh && isDriver) {
          const hasGas = Math.abs(mx) > 0.05 || Math.abs(my) > 0.05;
          if (v.engineOn && (v.fuel || 0) > 0 && !isBroken) {
            const curSpd = Math.hypot(v.vx || 0, v.vy || 0);
            const maxSpd = (v.topKmh || 200) / 0.36;
            const smoothStart = 0.68 + 0.32 * Math.min(1, curSpd / 110);
            let accel = (v.accel || 480) * 0.88 * smoothStart;
            const isNitro = nitroKey && v.tuning && v.tuning.nitro && nitroFuel > 2 && hasGas;
            if (isNitro) { accel *= 1.5; nitroFuel = Math.max(0, nitroFuel - 22 * dt); }
            else nitroFuel = Math.min(100, nitroFuel + 10 * dt);

            if (hasGas) {
              const reversing = (mx > 0 && (v.vx || 0) < -15) || (mx < 0 && (v.vx || 0) > 15);
              v.vx = (v.vx || 0) + mx * (reversing ? accel * 1.9 : accel) * dt;
              v.vy = (v.vy || 0) + my * (accel * 0.88) * dt;
            }
            const spd = Math.hypot(v.vx || 0, v.vy || 0);
            const decel = brakeKey ? 520 : (hasGas ? 24 : 58);
            if (spd > 0) { const drop = Math.min(spd, decel * dt); v.vx *= (spd - drop) / spd; v.vy *= (spd - drop) / spd; }
            const finalSpd = Math.hypot(v.vx || 0, v.vy || 0);
            const topCap = isNitro ? maxSpd * 1.25 : maxSpd;
            if (finalSpd > topCap) { v.vx = (v.vx / finalSpd) * topCap; v.vy = (v.vy / finalSpd) * topCap; }
          }
        } else if (v.aiDriver && v.engineOn && !isBroken) {
          const targetVx = (v.aiCruiseDir || 1) * 190;
          v.vx += (targetVx - (v.vx || 0)) * Math.min(1, dt * 2.5);
          v.vy = (405 - v.y) * Math.min(1, dt * 2);
        }

        v.x += (v.vx || 0) * dt;
        v.y += (v.vy || 0) * dt;
        if (Math.abs(v.vx || 0) > 12) v.dir = v.vx >= 0 ? 1 : -1;
        v.wheelAngle = (v.wheelAngle || 0) + ((v.vx || 0) * dt) * 0.08;

        if (v.y < d.minY || v.y > d.maxY) {
          const imp = Math.hypot(v.vx || 0, v.vy || 0);
          if (imp > 210) v.health = Math.max(5, (v.health ?? 100) - imp * 0.009);
          v.y = Math.max(d.minY, Math.min(d.maxY, v.y));
          v.vy *= -0.2;
        }
      }

      const ambientCount = (VL.npcs || []).filter(n => n && n.isAmbientCitizen).length;
      if (ambientCount < (prof.maxPeds || 0)) spawnInteractiveCitizen(px);

      const npcs = VL.npcs || [];
      for (let i = npcs.length - 1; i >= 0; i--) {
        const n = npcs[i];
        if (!n) continue;
        n.z = 0;
        if (n.saluteTimer > 0) n.saluteTimer = Math.max(0, n.saluteTimer - dt);
        if (n.inVehicle) { n.x = n.inVehicle.x; n.y = n.inVehicle.y; continue; }

        if (n.aiMode === 'follow' && p) {
          const dist = Math.hypot(p.x - n.x, p.y - n.y);
          if (dist > 55) {
            n.x += ((p.x - n.x) / dist) * 85 * dt;
            n.y += ((p.y - n.y) / dist) * 85 * dt;
            n.walkCycle = (n.walkCycle || 0) + dt * 9;
          }
        } else if (n.isAmbientCitizen && n.aiMode !== 'hold') {
          if (Math.abs(n.x - px) > 1650) { npcs.splice(i, 1); continue; }
          n.x += n.dir * n.speed * dt;
          n.walkCycle = (n.walkCycle || 0) + dt * 7.5;
          n.y = Math.max(95, Math.min(205, n.y));
        }
      }

      while (VL.trafficVehicles.length < (prof.maxCars || 0)) {
        spawnTrafficCar(prof, px);
        if (VL.trafficVehicles.length < (prof.maxCars || 0)) break;
      }

      const nowMs = performance.now();
      const playerHasEmergency = !!(inVeh && inVeh.isService && (inVeh.lightbarOn || inVeh.grilleStrobesOn || inVeh.sirenOn || (nowMs - lastSignalPulseTime < 1500)));
      const playerHonkedCivil = !!(inVeh && !playerHasEmergency && (nowMs - lastCivilHornTime < 900));

      for (let i = VL.trafficVehicles.length - 1; i >= 0; i--) {
        const tc = VL.trafficVehicles[i];
        if (Math.abs(tc.x - px) > 1900) { VL.trafficVehicles.splice(i, 1); continue; }

        let targetSpd = tc.cruiseSpeed;
        let targetY = tc.baseLaneY;
        tc.hazardOn = false;

        if (inVeh) {
          const ahead = (tc.x - inVeh.x) * (inVeh.dir || 1);
          const distY = Math.abs(tc.y - inVeh.y);
          if (playerHasEmergency && ahead > -80 && ahead < 520 && distY < 165) {
            tc.hazardOn = true;
            targetY = tc.yieldLaneY;
            targetSpd = tc.cruiseSpeed * 0.35;
          } else if (playerHonkedCivil && ahead > 0 && ahead < 260 && distY < 60) {
            addReactionBubble(tc, Math.random() < 0.65 ? '😡' : '❓', 'Куда сигналишь?!');
          }
        }

        const allObstacles = [...VL.trafficVehicles, ...list];
        for (let k = 0; k < allObstacles.length; k++) {
          const other = allObstacles[k];
          if (!other || other === tc) continue;
          const ahead = (other.x - tc.x) * tc.dir;
          const sameY = Math.abs(other.y - tc.y) < 46;
          if (ahead > 0 && ahead < 260 && sameY) {
            targetSpd = Math.min(targetSpd, Math.max(0, Math.abs(other.vx || 0) * 0.8 - 25));
            if (ahead < 200) targetSpd = 0;
          }
        }

        const nextVx = Math.abs(tc.vx || 0) + (targetSpd - Math.abs(tc.vx || 0)) * Math.min(1, dt * 3);
        tc.vx = tc.dir * nextVx;
        tc.vy = (targetY - tc.y) * Math.min(1, dt * 3.5);
        tc.x += tc.vx * dt;
        tc.y = Math.max(290, Math.min(520, tc.y + tc.vy * dt));
        tc.wheelAngle = (tc.wheelAngle || 0) + (tc.vx * dt) * 0.08;

        if (inVeh && Math.abs(inVeh.x - tc.x) < 146 && Math.abs(inVeh.y - tc.y) < 34) {
          const relSpd = Math.abs((inVeh.vx || 0) - (tc.vx || 0));
          const pushSign = inVeh.x < tc.x ? -1 : 1;
          inVeh.x += pushSign * 8; tc.x -= pushSign * 8;
          if (relSpd > 160) {
            inVeh.health = Math.max(5, (inVeh.health ?? 100) - relSpd * 0.01);
            tc.health = Math.max(5, (tc.health ?? 100) - relSpd * 0.012);
            addReactionBubble(tc, '🤬', 'Куда прёшь?!');
          }
          inVeh.vx *= 0.68; tc.vx *= 0.52;
        }
      }

      for (let i = VL.trafficReactionBubbles.length - 1; i >= 0; i--) {
        VL.trafficReactionBubbles[i].life -= dt;
        if (VL.trafficReactionBubbles[i].life <= 0) VL.trafficReactionBubbles.splice(i, 1);
      }
    });
  });
})();
