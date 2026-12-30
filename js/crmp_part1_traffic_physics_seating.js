(function () {
  'use strict';

  VL.registerModule('crmp_part1_traffic_physics_seating', function (VL) {
    if (VL._events && Array.isArray(VL._events.update)) {
      VL._events.update = VL._events.update.filter(fn => {
        const str = fn.toString();
        return !str.includes('resolveVehicleCollisions') && !str.includes('torqueCurve');
      });
    }

    // 1. Точные координаты мира: верхний тротуар (Y: 95..205), нижняя 2-полосная дорога (Y: 330 и Y: 530)
    VL.districtTrafficProfiles = VL.districtTrafficProfiles || {
      default: {
        laneCount: 2,
        lanes: [
          { y: 330, yieldY: 265, overtakeY: 385, dir: -1, speed: 155, name: 'Верхняя полоса (влево)' },
          { y: 530, yieldY: 615, overtakeY: 475, dir: 1,  speed: 165, name: 'Нижняя полоса (вправо)' }
        ],
        hasSidewalk: true,
        sidewalkZones: [
          { minY: 95, maxY: 205, name: 'Пешеходный тротуар набережной' }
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

    // 2. Правильный СГУ (0 мс): полный проигрыш по клику, при повторном клике — мгновенное прерывание и перезапуск
    let audioCtx = null;
    const decodedBuffers = {};
    let activeSource = null;
    let activeGain = null;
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

    function playOneShotInterruptible(key) {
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
        src.loop = false;
        gain.gain.setValueAtTime(0.92, ctx.currentTime);
        src.connect(gain);
        gain.connect(ctx.destination);
        src.onended = () => { if (activeSource === src) { activeSource = null; activeGain = null; } };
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

    VL.playSguVoice = playOneShotInterruptible;

    function bindUserSguButtons() {
      const buttons = document.querySelectorAll('button');
      for (let i = 0; i < buttons.length; i++) {
        const btn = buttons[i];
        const txt = (btn.textContent || '').toUpperCase();
        if (!btn._sguHooked && (txt.includes('КРЯК') || txt.includes('СГУ 1'))) {
          btn._sguHooked = true;
          btn.addEventListener('pointerdown', (e) => { e.stopImmediatePropagation(); playOneShotInterruptible('sgu1'); }, true);
        } else if (!btn._sguHooked && (txt.includes('ГОРН') || txt.includes('СГУ 2'))) {
          btn._sguHooked = true;
          btn.addEventListener('pointerdown', (e) => { e.stopImmediatePropagation(); playOneShotInterruptible('sgu2'); }, true);
        } else if (txt.includes('СТРОБОСКОП') && btn.parentElement && !document.getElementById('vl-sgu-stop-1055')) {
          const stopBtn = document.createElement('button');
          stopBtn.id = 'vl-sgu-stop-1055';
          stopBtn.textContent = '📢 10-55 ОСТАНОВКА ПО ID';
          stopBtn.style.cssText = 'width:100%;margin-top:6px;padding:7px 6px;border-radius:8px;border:1px solid rgba(56,189,248,0.65);background:linear-gradient(180deg,#1d4ed8,#172554);color:#fff;font-weight:900;font-size:10px;cursor:pointer;letter-spacing:0.3px;';
          stopBtn.onclick = (e) => {
            e.stopPropagation();
            const fId = VL.player && ((VL.player.fraction && VL.player.fraction.id) || VL.player.fractionId);
            if (fId !== 'mvd' && fId !== 'fsb') {
              VL.addChatMessage('[СГУ] Мегафон 10-55 доступен только сотрудникам МВД и ФСБ!', '#ef4444');
              return;
            }
            openMegaphoneStopModal();
          };
          btn.parentElement.appendChild(stopBtn);
        }
      }
    }

    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.code !== 'KeyH' || VL.isInputBlocked()) return;
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      e.stopImmediatePropagation();
      playOneShotInterruptible(veh.isService ? 'sgu1' : 'horn');
    }, true);

    // 3. Генератор личностей NPC (паспорт, ВУ, СТС, ОСАГО, инвентарь, характер, hp = 100)
    const FRAC_NAMES = {
      mvd: 'МВД России', fsb: 'ФСБ России', fsin: 'ФСИН России',
      army: 'Армия ВС РФ', ems: 'Минздрав СМП', gov: 'Правительство', trk: 'ТРК Владивосток'
    };
    VL.FRAC_NAMES = FRAC_NAMES;

    const CHAR_TRAITS = ['Законопослушный', 'Ворчливый', 'Торопливый', 'Вежливый', 'Подозрительный'];
    const LEGAL_ITEMS = ['Смартфон', 'Кошелёк с наличными', 'Ключи от квартиры', 'Бутылка воды', 'Пачка салфеток', 'Банковская карта'];
    const ILLEGAL_ITEMS = ['Отмычка для замков', 'Поддельный пропуск', 'Незарегистрированный травмат', 'Свёрток с нелегалом'];

    VL.buildCitizenProfile = function (npc, isCriminal = false) {
      const rnd = (n) => Math.floor(Math.random() * n);
      const ser = `${10 + rnd(89)} ${10 + rnd(89)}`;
      const num = `${100000 + rnd(899999)}`;
      const inv = [LEGAL_ITEMS[0], LEGAL_ITEMS[1 + rnd(LEGAL_ITEMS.length - 1)]];
      if (isCriminal) inv.push(ILLEGAL_ITEMS[rnd(ILLEGAL_ITEMS.length)]);

      npc.isCriminal = isCriminal;
      npc.trait = isCriminal ? 'Подозрительный' : CHAR_TRAITS[rnd(CHAR_TRAITS.length - 1)];
      npc.documents = {
        passport: `Серия ${ser} № ${num}, г. Владивосток`,
        license: isCriminal && Math.random() < 0.45 ? 'Просрочено' : `25 АА ${100000 + rnd(899999)} (Кат. B)`,
        sts: `25 ТХ ${100000 + rnd(899999)}`,
        osago: isCriminal && Math.random() < 0.6 ? 'Отсутствует' : `ХХХ 0${100000000 + rnd(899999999)}`
      };
      npc.inventory = inv;
      npc.hp = 100;
      npc.maxHp = 100;
      npc.health = 100;
      npc.maxHealth = 100;
    };

    VL.findNpcByQuery = function (query) {
      if (!query) return null;
      const q = String(query).trim().toLowerCase().replace(/[^а-яёa-z0-9\s]/gi, '');
      if (!q) return null;
      const npcs = VL.npcs || [];
      const numId = parseInt(q, 10);
      if (!isNaN(numId)) {
        const byId = npcs.find(n => n && n.id === numId);
        if (byId) return byId;
      }
      let best = null, bestScore = 0;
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
        if (score > bestScore) { bestScore = score; best = n; }
      }
      return bestScore >= 50 ? best : null;
    };

    // 4. Модальное окно мегафона 10-55 и погони с тараном
    const stopModal = document.createElement('div');
    stopModal.style.cssText = 'position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);z-index:96;width:310px;padding:14px;border-radius:16px;background:rgba(10,14,24,0.97);border:1px solid #38bdf8;box-shadow:0 20px 50px rgba(0,0,0,0.88);display:none;flex-direction:column;gap:8px;color:#fff;font-family:sans-serif;';
    document.body.appendChild(stopModal);

    function triggerMegaphoneStopById(targetId) {
      const idNum = parseInt(targetId, 10);
      const tc = (VL.trafficVehicles || []).find(c => c.driverNpc && c.driverNpc.id === idNum);
      const npc = tc ? tc.driverNpc : (VL.npcs || []).find(n => n && n.id === idNum);
      if (!npc) {
        VL.addChatMessage(`[Мегафон] Гражданин с ID ${targetId} не найден в зоне видимости.`, '#ef4444');
        return;
      }
      const myFrac = (VL.player && VL.player.fraction && VL.player.fraction.name) || 'Полиция';
      const plateStr = tc ? ` (${tc.name} [${tc.plate}])` : '';
      VL.addChatMessage(`[Мегафон ${myFrac}] Гражданин ${npc.name} [ID ${npc.id}]${plateStr}, прижмитесь к обочине и остановитесь!`, '#38bdf8');
      playOneShotInterruptible('sgu1');

      if (tc) {
        if (npc.isCriminal) {
          tc.isFleeing = true;
          tc.hazardOn = false;
          setTimeout(() => VL.addChatMessage(`${npc.name} [ID ${npc.id}]: Хрен вам, не догоните! *вдавил газ в пол*`, '#ef4444'), 750);
        } else {
          tc.pulledOver = true;
          tc.hazardOn = true;
          setTimeout(() => VL.addChatMessage(`${npc.name} [ID ${npc.id}]: *включил поворотник и прижимается к обочине*`, '#4ade80'), 750);
        }
      } else {
        npc.aiMode = 'hold';
      }
    }

    function openMegaphoneStopModal() {
      const nearby = (VL.trafficVehicles || []).filter(c => c.driverNpc && Math.abs(c.x - (VL.player ? VL.player.x : 0)) < 850);
      const hints = nearby.map(c => `<span style="background:rgba(56,189,248,0.2);padding:3px 7px;border-radius:6px;font-size:10px;cursor:pointer;" data-pick="${c.driverNpc.id}">ID ${c.driverNpc.id} (${c.name})</span>`).join(' ');
      stopModal.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;font-weight:900;color:#38bdf8;">📢 МЕГАФОН: ОСТАНОВКА (10-55)</span>
          <button id="vl-stop-x" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:11px;color:#cbd5e1;">Введите ID водителя или выберите авто рядом:</div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;">${hints || '<span style="font-size:10px;color:#64748b;">Рядом нет машин трафика</span>'}</div>
        <input id="vl-stop-id-inp" type="number" placeholder="Введите ID..." style="padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#fff;font-size:13px;" />
        <button id="vl-stop-send" style="padding:9px;border-radius:10px;border:none;background:#2563eb;color:#fff;font-weight:900;font-size:12px;cursor:pointer;">ПОТРЕБОВАТЬ ОСТАНОВКУ</button>
      `;
      stopModal.style.display = 'flex';
      const inp = document.getElementById('vl-stop-id-inp');
      inp.focus();
      stopModal.querySelectorAll('[data-pick]').forEach(el => { el.onclick = () => { inp.value = el.dataset.pick; }; });
      document.getElementById('vl-stop-x').onclick = () => { stopModal.style.display = 'none'; };
      document.getElementById('vl-stop-send').onclick = () => {
        if (inp.value) triggerMegaphoneStopById(inp.value);
        stopModal.style.display = 'none';
      };
    }

    VL.openMegaphoneStopModal = openMegaphoneStopModal;
    VL.triggerMegaphoneStopById = triggerMegaphoneStopById;
    // 5. Меню выбора места при посадке (F)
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
          p.y = Math.min(600, veh.y + 32);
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

    // 6. Спавн интерактивных жителей и водителей трафика (разные стили вождения и обгоны)
    const CITIZEN_FIRST_M = ['Артём', 'Максим', 'Дмитрий', 'Кирилл', 'Егор', 'Никита', 'Илья', 'Роман'];
    const CITIZEN_LAST_M = ['Ковалёв', 'Лебедев', 'Новиков', 'Морозов', 'Соколов', 'Волков', 'Зайцев', 'Орлов'];
    const CITIZEN_FIRST_F = ['Алина', 'Виктория', 'Дарья', 'Екатерина', 'Полина', 'Ксения', 'София', 'Анна'];
    const CITIZEN_LAST_F = ['Морозова', 'Соколова', 'Волкова', 'Лебедева', 'Новикова', 'Орлова', 'Ковалёва', 'Зайцева'];

    function createFullCitizenEntity(px, yPos, inCar = false) {
      VL.npcs = VL.npcs || [];
      const isFemale = Math.random() < 0.5;
      const fn = isFemale ? CITIZEN_FIRST_F[Math.floor(Math.random() * CITIZEN_FIRST_F.length)] : CITIZEN_FIRST_M[Math.floor(Math.random() * CITIZEN_FIRST_M.length)];
      const ln = isFemale ? CITIZEN_LAST_F[Math.floor(Math.random() * CITIZEN_LAST_F.length)] : CITIZEN_LAST_M[Math.floor(Math.random() * CITIZEN_LAST_M.length)];
      const nextId = VL.npcs.reduce((m, n) => Math.max(m, (n && n.id) || 1), 1) + 1;

      const npc = {
        id: nextId,
        isAmbientCitizen: !inCar,
        isTrafficDriver: inCar,
        isFemale,
        name: `${fn} ${ln}`,
        roleLabel: 'Гражданин',
        fractionId: null,
        rank: 0,
        fractionRank: 0,
        x: px,
        y: yPos,
        z: 0,
        dir: Math.random() < 0.5 ? 1 : -1,
        facing: 'down',
        speed: 30 + Math.random() * 14,
        walkCycle: Math.random() * 10,
        appearance: { skinTone: isFemale ? '#f8d2ba' : '#eec3a5', hairColor: isFemale ? '#5c3419' : '#1e1b18' },
        customStyle: { topColor: isFemale ? '#e11d48' : '#1d4ed8', pantsColor: '#0f172a' }
      };
      VL.buildCitizenProfile(npc, Math.random() < 0.16);
      VL.npcs.push(npc);
      return npc;
    }

    const TRAFFIC_MODELS = [
      { id: 'lada_granta', name: 'Lada Granta', body: 'sedan', color: '#e2e8f0', topKmh: 175 },
      { id: 'toyota_camry', name: 'Toyota Camry', body: 'sedan', color: '#0f172a', topKmh: 210 },
      { id: 'skoda_octavia', name: 'Skoda Octavia', body: 'sedan', color: '#475569', topKmh: 215 },
      { id: 'toyota_lc200', name: 'Toyota Land Cruiser 200', body: 'suv', color: '#18181b', topKmh: 205 },
      { id: 'bmw_m5', name: 'BMW M5 F90', body: 'sedan', color: '#1e3a8a', topKmh: 250 },
      { id: 'gazel_next', name: 'ГАЗель Next', body: 'minibus', color: '#f8fafc', topKmh: 145 }
    ];

    function spawnTrafficCar(prof, px) {
      if (!prof.lanes || !prof.lanes.length) return;
      const lane = prof.lanes[Math.floor(Math.random() * prof.lanes.length)];
      const tpl = TRAFFIC_MODELS[Math.floor(Math.random() * TRAFFIC_MODELS.length)];
      const x = px + (Math.random() < 0.5 ? -1 : 1) * (950 + Math.random() * 580);
      const allCars = [...VL.trafficVehicles, ...(VL.fractionVehicles || [])];
      if (allCars.some(c => Math.abs(c.x - x) < 310 && Math.abs(c.y - lane.y) < 60)) return;

      const letters = 'АВЕКМНОРСТУХ';
      const rndL = () => letters[Math.floor(Math.random() * letters.length)];
      const styleRoll = Math.random();
      const driveStyle = styleRoll < 0.3 ? 'slow' : (styleRoll < 0.72 ? 'normal' : 'fast');
      const speedMult = driveStyle === 'slow' ? 0.74 : (driveStyle === 'fast' ? 1.38 : 1.0);
      const drv = createFullCitizenEntity(x, lane.y, true);

      const car = {
        isTraffic: true, id: tpl.id, name: tpl.name, body: tpl.body, bodyStyle: tpl.body, color: tpl.color,
        plate: `${rndL()}${100 + Math.floor(Math.random() * 899)}${rndL()}${rndL()} 25`,
        driverNpc: drv, driveStyle, x, y: lane.y,
        baseLaneY: lane.y, yieldLaneY: lane.yieldY, overtakeLaneY: lane.overtakeY, dir: lane.dir,
        cruiseSpeed: lane.speed * speedMult, vx: lane.dir * lane.speed * speedMult, vy: 0,
        wheelAngle: 0, engineOn: true, lightsMode: 1, hazardOn: false, health: 100
      };
      drv.inVehicle = car;
      VL.trafficVehicles.push(car);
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

      // Физика машин игрока и повышенная прочность (в 4 раза прочнее)
      const list = VL.fractionVehicles || [];
      const mx = VL.input ? VL.input.moveX : 0;
      const my = VL.input ? VL.input.moveY : 0;
      const brakeKey = !!(VL.input && VL.input.keys && VL.input.keys.Space);
      const nitroKey = !!(VL.input && (VL.input.sprint || (VL.input.keys && (VL.input.keys.ShiftLeft || VL.input.keys.ShiftRight))));
      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: 60, maxY: 625 };

      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v) continue;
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
        }

        v.x += (v.vx || 0) * dt;
        v.y += (v.vy || 0) * dt;
        if (Math.abs(v.vx || 0) > 12) v.dir = v.vx >= 0 ? 1 : -1;
        v.wheelAngle = (v.wheelAngle || 0) + ((v.vx || 0) * dt) * 0.08;

        if (v.y < d.minY || v.y > d.maxY) {
          const imp = Math.hypot(v.vx || 0, v.vy || 0);
          if (imp > 220) v.health = Math.max(5, (v.health ?? 100) - imp * 0.008);
          v.y = Math.max(d.minY, Math.min(d.maxY, v.y));
          v.vy *= -0.2;
        }
      }

      // Спавн и движение жителей (гарантия hp = 100, maxHp = 100 против NaN)
      const ambientCount = (VL.npcs || []).filter(n => n && n.isAmbientCitizen).length;
      if (ambientCount < (prof.maxPeds || 0)) createFullCitizenEntity(px + (Math.random() - 0.5) * 1400, 95 + Math.random() * 110, false);

      const npcs = VL.npcs || [];
      for (let i = npcs.length - 1; i >= 0; i--) {
        const n = npcs[i];
        if (!n) continue;
        n.z = 0;
        if (n.hp === undefined || isNaN(n.hp)) n.hp = n.health || 100;
        if (n.maxHp === undefined || isNaN(n.maxHp)) n.maxHp = n.maxHealth || 100;
        if (n.saluteTimer > 0) n.saluteTimer = Math.max(0, n.saluteTimer - dt);
        if (n.inVehicle) { n.x = n.inVehicle.x; n.y = n.inVehicle.y; continue; }

        if (n.aiMode === 'follow' && p) {
          const dx = p.x - n.x, dy = p.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 55) {
            n.x += (dx / dist) * 85 * dt;
            n.y += (dy / dist) * 85 * dt;
            n.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
            n.walkCycle = (n.walkCycle || 0) + dt * 9;
          }
        } else if (n.isAmbientCitizen && (!n.aiMode || n.aiMode === 'walk')) {
          if (Math.abs(n.x - px) > 1650) { npcs.splice(i, 1); continue; }
          n.x += n.dir * n.speed * dt;
          n.facing = n.dir < 0 ? 'left' : 'right';
          n.walkCycle = (n.walkCycle || 0) + dt * 7.5;
          n.y = Math.max(95, Math.min(205, n.y));
        }
      }

      // Трафик машин строго на нижней дороге (Y: 330 и Y: 530) с прижатием к 265 / 615 и обгонами
      while (VL.trafficVehicles.length < (prof.maxCars || 0)) {
        spawnTrafficCar(prof, px);
        if (VL.trafficVehicles.length < (prof.maxCars || 0)) break;
      }

      const nowMs = performance.now();
      const playerHasEmergency = !!(inVeh && inVeh.isService && (inVeh.lightbarOn || inVeh.grilleStrobesOn || inVeh.sirenOn || (nowMs - lastSignalPulseTime < 1500)));
      const playerHonkedCivil = !!(inVeh && !playerHasEmergency && (nowMs - lastCivilHornTime < 900));

      for (let i = VL.trafficVehicles.length - 1; i >= 0; i--) {
        const tc = VL.trafficVehicles[i];
        if (Math.abs(tc.x - px) > 1900) {
          if (tc.driverNpc) VL.npcs = (VL.npcs || []).filter(n => n !== tc.driverNpc);
          VL.trafficVehicles.splice(i, 1);
          continue;
        }

        let targetSpd = tc.isFleeing ? tc.cruiseSpeed * 1.65 : (tc.pulledOver ? 0 : tc.cruiseSpeed);
        let targetY = tc.pulledOver ? tc.yieldLaneY : tc.baseLaneY;
        tc.hazardOn = !!tc.pulledOver;

        if (inVeh && !tc.isFleeing) {
          const ahead = (tc.x - inVeh.x) * (inVeh.dir || 1);
          const distY = Math.abs(tc.y - inVeh.y);
          if (playerHasEmergency && ahead > -80 && ahead < 560 && distY < 210) {
            tc.hazardOn = true;
            targetY = tc.yieldLaneY;
            targetSpd = tc.cruiseSpeed * 0.28;
          } else if (playerHonkedCivil && ahead > 0 && ahead < 260 && distY < 60) {
            addReactionBubble(tc, Math.random() < 0.65 ? '😡' : '❓', 'Куда сигналишь?!');
          }
        }

        const allObstacles = [...VL.trafficVehicles, ...list];
        for (let k = 0; k < allObstacles.length; k++) {
          const other = allObstacles[k];
          if (!other || other === tc) continue;
          const ahead = (other.x - tc.x) * tc.dir;
          const sameY = Math.abs(other.y - tc.y) < 42;
          if (ahead > 0 && ahead < 270 && sameY) {
            if (tc.driveStyle === 'fast' && !tc.pulledOver && !playerHasEmergency && ahead > 90) {
              targetY = tc.overtakeLaneY;
            } else {
              targetSpd = Math.min(targetSpd, Math.max(0, Math.abs(other.vx || 0) * 0.8 - 25));
              if (ahead < 195) targetSpd = 0;
            }
          }
        }

        const nextVx = Math.abs(tc.vx || 0) + (targetSpd - Math.abs(tc.vx || 0)) * Math.min(1, dt * 3);
        tc.vx = tc.dir * nextVx;
        tc.vy = (targetY - tc.y) * Math.min(1, dt * 4.2);
        tc.x += tc.vx * dt;
        tc.y = Math.max(260, Math.min(620, tc.y + tc.vy * dt));
        tc.wheelAngle = (tc.wheelAngle || 0) + (tc.vx * dt) * 0.08;

        if (inVeh && Math.abs(inVeh.x - tc.x) < 146 && Math.abs(inVeh.y - tc.y) < 34) {
          const relSpd = Math.abs((inVeh.vx || 0) - (tc.vx || 0));
          const pushSign = inVeh.x < tc.x ? -1 : 1;
          inVeh.x += pushSign * 8; tc.x -= pushSign * 8;
          if (relSpd > 110) {
            inVeh.health = Math.max(5, (inVeh.health ?? 100) - relSpd * 0.008);
            tc.health = Math.max(0, (tc.health ?? 100) - relSpd * 0.045);
            if (tc.isFleeing && tc.health <= 20) {
              tc.isFleeing = false; tc.pulledOver = true; tc.engineOn = false;
              if (tc.driverNpc) {
                tc.driverNpc.inVehicle = null; tc.driverNpc.y = tc.y + 30;
                VL.addChatMessage(`[Погоня] Машина нарушителя ${tc.driverNpc.name} заглохла после тарана!`, '#4ade80');
              }
            } else {
              addReactionBubble(tc, '🤬', 'Куда прёшь?!');
            }
          }
          inVeh.vx *= 0.72; tc.vx *= 0.55;
        }
      }

      for (let i = VL.trafficReactionBubbles.length - 1; i >= 0; i--) {
        VL.trafficReactionBubbles[i].life -= dt;
        if (VL.trafficReactionBubbles[i].life <= 0) VL.trafficReactionBubbles.splice(i, 1);
      }
    });
  });
})();
