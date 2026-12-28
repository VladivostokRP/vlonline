(function () {
  'use strict';

  VL.registerModule('vehicle_console_and_glovebox', function (VL) {
    // 1. УМНЫЙ ЗВУК ГУДКА И СГУ 1/2 (короткое нажатие -> полный MP3; зажатие -> повтор до отпускания)
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let actx = null;
    const buffers = {};
    const holdStates = {};

    function getCtx() {
      if (!actx && AudioCtx) actx = new AudioCtx();
      if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
      return actx;
    }

    const ALL_AUDIO_FILES = {
      horn: 'sounds/horn.mp3',
      sgu1: 'sounds/sgu1.mp3',
      sgu2: 'sounds/sgu2.mp3',
      siren: 'sounds/siren.mp3',
      track1: 'sounds/track1.mp3',
      track2: 'sounds/track2.mp3',
      track3: 'sounds/track3.mp3'
    };

    function loadAllBuffers() {
      const ctx = getCtx();
      if (!ctx) return;
      Object.keys(ALL_AUDIO_FILES).forEach(k => {
        if (buffers[k]) return;
        fetch(ALL_AUDIO_FILES[k])
          .then(r => r.ok ? r.arrayBuffer() : null)
          .then(b => b ? ctx.decodeAudioData(b) : null)
          .then(dec => { if (dec) buffers[k] = dec; })
          .catch(() => {});
      });
    }
    window.addEventListener('pointerdown', loadAllBuffers, { once: true });
    window.addEventListener('keydown', loadAllBuffers, { once: true });

    function createFallbackSynthNode(key, ctx) {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = key === 'sgu1' ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(key === 'sgu1' ? 620 : (key === 'sgu2' ? 195 : 340), now);
      gain.gain.setValueAtTime(0.12, now);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      return {
        isSynth: true,
        stop: () => {
          try {
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
            osc.stop(ctx.currentTime + 0.05);
          } catch (_) {}
        }
      };
    }

    // Старт удержания (для H, СГУ 1 и СГУ 2)
    function startHoldOrShot(key) {
      if (holdStates[key] && holdStates[key].pressed) return;
      const ctx = getCtx();
      if (!ctx) return;

      // Останавливаем предыдущий экземпляр этой же кнопки, если он ещё играл
      if (holdStates[key] && holdStates[key].node) {
        try { holdStates[key].node.stop(); } catch (_) {}
      }

      let node = null;
      if (buffers[key]) {
        const src = ctx.createBufferSource();
        src.buffer = buffers[key];
        src.loop = false; // Сначала играет полный MP3 файл
        src.connect(ctx.destination);
        src.start(0);
        node = src;
      } else {
        node = createFallbackSynthNode(key, ctx);
      }

      const state = { pressed: true, downAt: performance.now(), node, timer: null };
      // Если клавиша/кнопка удерживается дольше 220 мс — переводим в бесконечный цикл!
      state.timer = setTimeout(() => {
        if (state.pressed && state.node && !state.node.isSynth) {
          state.node.loop = true;
        }
      }, 220);

      holdStates[key] = state;
    }

    // Отпускание кнопки (если держали < 220 мс — полный MP3 доигрывает до конца; если дольше — сразу стоп)
    function releaseHoldOrShot(key) {
      const state = holdStates[key];
      if (!state || !state.pressed) return;
      state.pressed = false;
      clearTimeout(state.timer);
      const heldMs = performance.now() - state.downAt;

      if (state.node) {
        if (state.node.isSynth || heldMs >= 220) {
          try { state.node.stop(); } catch (_) {}
          state.node = null;
        }
      }
    }

    // Переключаем кнопки СГУ 1, СГУ 2 и клавишу H на умный режим
    const btnG1 = document.getElementById('vl-sgu-g1');
    const btnG2 = document.getElementById('vl-sgu-g2');
    if (btnG1) {
      btnG1.onpointerdown = (e) => { e.preventDefault(); startHoldOrShot('sgu1'); };
      btnG1.onpointerup = () => releaseHoldOrShot('sgu1');
      btnG1.onpointerleave = () => releaseHoldOrShot('sgu1');
    }
    if (btnG2) {
      btnG2.onpointerdown = (e) => { e.preventDefault(); startHoldOrShot('sgu2'); };
      btnG2.onpointerup = () => releaseHoldOrShot('sgu2');
      btnG2.onpointerleave = () => releaseHoldOrShot('sgu2');
    }

    window.addEventListener('keydown', (e) => {
      if (e.repeat || VL.isInputBlocked()) return;
      if (e.code === 'KeyH' && VL.player && VL.player.inVehicle) {
        e.stopImmediatePropagation();
        startHoldOrShot('horn');
      }
    }, true);

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyH') releaseHoldOrShot('horn');
    }, true);

    // 2. ВИЗУАЛЬНЫЕ ВОЛНЫ САБВУФЕРА, ВИБРАЦИЯ КУЗОВА И ТЕМПЕРАТУРА В САЛОНЕ
    VL.on('update', (dt) => {
      const list = VL.fractionVehicles || [];
      const outdoorTemp = (VL.env && VL.env.temperature !== undefined) ? VL.env.temperature : 20;

      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v) continue;

        // Расчёт температуры в салоне (климат-контроль + открытые/закрытые окна)
        if (v.cabinTemp === undefined) v.cabinTemp = outdoorTemp;
        const targetClimate = v.climateTarget !== undefined ? v.climateTarget : 21;
        const fanSpeed = (v.engineOn && v.fanLevel) ? v.fanLevel : 0;

        if (v.windowsOpen) {
          // Открытые окна быстро выравнивают температуру салона с уличной (летом прохладнее, зимой холоднее)
          v.cabinTemp += (outdoorTemp - v.cabinTemp) * Math.min(1, dt * 0.25);
        } else if (fanSpeed > 0) {
          // Работающий климат-контроль греет или охлаждает салон
          v.cabinTemp += (targetClimate - v.cabinTemp) * Math.min(1, dt * (0.06 * fanSpeed));
        } else {
          // Медленное остывание/нагрев при выключенной печке/кондиционере
          v.cabinTemp += (outdoorTemp - v.cabinTemp) * Math.min(1, dt * 0.02);
        }

        // Вибрация подвески при включённом сабвуфере
        if (v.subOn && v.tuning && v.tuning.subwoofer) {
          const beat = Math.sin((VL.time ? VL.time.elapsed : 0) * 28);
          v.airRideLevel = (v.baseAirRide || 0) + beat * 0.22;
        }
      }
    });

    // Слой звуковых волн от машины при включённом сабвуфере
    VL.registerLayer('entities', (c) => {
      const list = VL.fractionVehicles || [];
      const t = VL.time ? VL.time.elapsed : 0;
      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v || !v.subOn || !v.tuning || !v.tuning.subwoofer) continue;
        const scr = VL.worldToScreen(v.x, v.y, 0);
        const s = scr.scale;

        c.save();
        for (let w = 0; w < 3; w++) {
          const prog = ((t * 1.6 + w * 0.33) % 1);
          const rx = (55 + prog * 95) * s;
          const ry = (20 + prog * 34) * s;
          const alpha = (1 - prog) * 0.45;
          c.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
          c.lineWidth = 2.2 * s;
          c.beginPath();
          c.ellipse(scr.x, scr.y - 10 * s, rx, ry, 0, 0, Math.PI * 2);
          c.stroke();
        }
        c.restore();
      }
    }, 47);
    // 3. СТИЛИ ЦЕНТРАЛЬНОЙ КОНСОЛИ В СЕРОЙ РАМКЕ И БАРДАЧКА СЛЕВА
    const conStyle = document.createElement('style');
    conStyle.textContent = `
      #vl-car-console-wrap {
        position: fixed; left: 50%; bottom: 14px; transform: translateX(-50%);
        z-index: 415; display: none; align-items: flex-end; gap: 10px;
        user-select: none; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      #vl-car-console-wrap.open { display: flex; }

      /* Бардачок слева от центральной консоли */
      .vl-glovebox-unit {
        width: 225px; height: 215px; border-radius: 16px; padding: 12px;
        background: linear-gradient(160deg, #334155 0%, #1e293b 55%, #0f172a 100%);
        border: 2px solid #94a3b8; box-shadow: 0 18px 45px rgba(0, 0, 0, 0.85), inset 0 1px 4px rgba(255,255,255,0.25);
        display: flex; flex-direction: column; justify-content: space-between;
        position: relative; overflow: hidden;
      }
      .vl-glovebox-lid {
        position: absolute; inset: 8px; border-radius: 12px;
        background: linear-gradient(155deg, #475569, #1e293b);
        border: 1.5px solid #cbd5e1;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
        cursor: pointer; z-index: 5;
        transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
      }
      .vl-glovebox-unit.opened .vl-glovebox-lid {
        transform: translateY(185px) rotateX(-65deg);
        opacity: 0; pointer-events: none;
      }
      .vl-glovebox-handle {
        width: 74px; height: 14px; border-radius: 5px;
        background: linear-gradient(180deg, #e2e8f0, #64748b);
        border: 1px solid #0f172a; box-shadow: 0 2px 5px rgba(0,0,0,0.6);
      }
      .vl-gb-grid {
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin-top: 4px;
      }
      .vl-gb-slot {
        aspect-ratio: 1 / 1; border-radius: 8px; background: rgba(9, 13, 22, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.14);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        font-size: 8px; font-weight: 800; color: #cbd5e1; text-align: center; cursor: pointer; padding: 2px;
      }
      .vl-gb-slot:hover { border-color: #38bdf8; }

      /* Центральная консоль в серой металлической рамке (по фото-референсу) */
      .vl-console-frame {
        width: 520px; max-width: 94vw; border-radius: 18px; padding: 11px 14px;
        background: linear-gradient(180deg, #cbd5e1 0%, #94a3b8 14%, #334155 18%, #1e293b 100%);
        border: 2.5px solid #cbd5e1;
        box-shadow: 0 22px 55px rgba(0, 0, 0, 0.88), inset 0 1px 6px rgba(255,255,255,0.45);
        display: flex; flex-direction: column; gap: 9px; color: #f8fafc;
      }

      /* Верхний широкоформатный экран мультимедиа и плеера */
      .vl-media-screen {
        border-radius: 12px; padding: 10px 12px;
        background: radial-gradient(circle at 20% 20%, #1e293b, #090d16 80%);
        border: 2px solid #0f172a; box-shadow: inset 0 0 16px rgba(0, 0, 0, 0.85);
        display: flex; flex-direction: column; gap: 6px;
      }

      /* Дефлекторы и центральная кнопка аварийки */
      .vl-vents-row {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 3px 6px; background: rgba(9, 13, 22, 0.65); border-radius: 8px;
      }
      .vl-vent-grille {
        flex: 1; height: 22px; border-radius: 5px;
        background: repeating-linear-gradient(0deg, #090d16 0, #090d16 3px, #334155 3px, #334155 5px);
        border: 1px solid #475569;
      }
      .vl-hazard-btn {
        width: 38px; height: 26px; border-radius: 6px; border: 1.5px solid #f87171;
        background: #450a0a; color: #ef4444; font-weight: 900; font-size: 13px; cursor: pointer;
      }
      .vl-hazard-btn.active { background: #dc2626; color: #fff; box-shadow: 0 0 12px #ef4444; }

      /* Блок климат-контроля с двумя вращаемыми шайбами (по фото-референсу) */
      .vl-climate-deck {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 8px 14px; border-radius: 12px;
        background: linear-gradient(180deg, #090d16, #111827);
        border: 1.5px solid rgba(56, 189, 248, 0.35);
      }
      .vl-dial-wrap { display: flex; flex-direction: column; align-items: center; gap: 3px; }
      .vl-rotary-dial {
        width: 64px; height: 64px; border-radius: 50%; position: relative;
        background: conic-gradient(from 210deg, #38bdf8, #4ade80, #facc15, #ef4444, #334155 300deg);
        padding: 4px; cursor: grab; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.75);
      }
      .vl-rotary-dial:active { cursor: grabbing; }
      .vl-dial-cap {
        width: 100%; height: 100%; border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #334155, #090d16);
        border: 1.5px solid #94a3b8;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        font-size: 11px; font-weight: 900; color: #fff;
      }

      /* Сетка кнопок функций авто с иконками и горящими лампочками */
      .vl-car-switches {
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;
      }
      .vl-sw-btn {
        padding: 6px 5px; border-radius: 9px; border: 1px solid rgba(255, 255, 255, 0.14);
        background: #0f172a; color: #cbd5e1; font-size: 9.5px; font-weight: 800;
        display: flex; flex-direction: column; align-items: center; gap: 3px; cursor: pointer;
      }
      .vl-sw-btn:hover { border-color: #38bdf8; }
      .vl-sw-led {
        width: 18px; height: 3px; border-radius: 99px; background: #334155;
      }
      .vl-sw-btn.on { color: #fff; border-color: #38bdf8; background: rgba(56, 189, 248, 0.14); }
      .vl-sw-btn.on .vl-sw-led { background: #4ade80; box-shadow: 0 0 8px #4ade80; }
    `;
    document.head.appendChild(conStyle);
    // 4. АУДИОПЛЕЕР МУЛЬТИМЕДИА (MP3 треки из sounds/ с ползунком перемотки)
    const CAR_PLAYLIST = [
      { title: 'Трек 1 • Владивосток Ночь', src: 'sounds/track1.mp3' },
      { title: 'Трек 2 • Золотой Рог Bass', src: 'sounds/track2.mp3' },
      { title: 'Трек 3 • Приморский Дрифт', src: 'sounds/track3.mp3' }
    ];

    const mediaAudio = new Audio();
    mediaAudio.volume = 0.55;
    let curSongIdx = 0;
    let isMediaPlaying = false;

    function loadMediaTrack(idx, autoPlay = true) {
      curSongIdx = (idx + CAR_PLAYLIST.length) % CAR_PLAYLIST.length;
      mediaAudio.src = CAR_PLAYLIST[curSongIdx].src;
      if (autoPlay) {
        mediaAudio.play().then(() => { isMediaPlaying = true; }).catch(() => { isMediaPlaying = false; });
      }
    }
    mediaAudio.addEventListener('ended', () => loadMediaTrack(curSongIdx + 1, true));

    // DOM-контейнер консоли и бардачка
    const consoleWrap = document.createElement('div');
    consoleWrap.id = 'vl-car-console-wrap';
    document.body.appendChild(consoleWrap);

    let consoleOpen = false;
    let gloveboxOpen = false;

    function closeCarConsole() {
      if (!consoleOpen) return;
      consoleOpen = false;
      consoleWrap.classList.remove('open');
      consoleWrap.innerHTML = '';
      VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
    }

    function openCarConsole() {
      const veh = VL.player && VL.player.inVehicle;
      if (!veh) return;
      if (!consoleOpen) {
        consoleOpen = true;
        VL.state.uiFocusCount++;
        consoleWrap.classList.add('open');
      }
      renderCarConsole(veh);
    }

    function formatSec(sec) {
      if (!isFinite(sec) || sec < 0) return '00:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function renderCarConsole(veh) {
      if (!consoleOpen || !veh) return;
      veh.climateTarget = veh.climateTarget !== undefined ? veh.climateTarget : 21;
      veh.fanLevel = veh.fanLevel !== undefined ? veh.fanLevel : 2;
      veh.glovebox = veh.glovebox || new Array(12).fill(null);

      const hasSub = !!(veh.tuning && veh.tuning.subwoofer);
      const hasNeon = !!(veh.tuning && veh.tuning.neon);
      const hasAir = !!(veh.tuning && veh.tuning.airRide);
      const outTemp = (VL.env && VL.env.temperature !== undefined) ? VL.env.temperature.toFixed(1) : '20.0';
      const inTemp = (veh.cabinTemp !== undefined ? veh.cabinTemp : 21).toFixed(1);

      const gbSlotsHtml = veh.glovebox.map((it, idx) => `
        <div class="vl-gb-slot" data-gbslot="${idx}" title="${it ? `${it.name} (ЛКМ — забрать)` : 'Пусто (ЛКМ — положить из инвентаря)'}">
          ${it ? `<div style="width:20px;height:20px;">${it.svg || ''}</div><span>${it.name.slice(0, 9)}</span>` : '<span style="opacity:0.35;">+</span>'}
        </div>
      `).join('');

      consoleWrap.innerHTML = `
        <!-- СЛЕВА: ПОЛНОЦЕННЫЙ БАРДАЧОК -->
        <div class="vl-glovebox-unit ${gloveboxOpen ? 'opened' : ''}" id="vl-gb-unit">
          <div class="vl-glovebox-lid" id="vl-gb-lid" title="Нажмите ЛКМ, чтобы открыть бардачок">
            <div style="font-size:10px;font-weight:900;color:#cbd5e1;letter-spacing:1px;">БАРДАЧОК</div>
            <div class="vl-glovebox-handle"></div>
            <div style="font-size:9px;color:#94a3b8;">ЛКМ — открыть отсек</div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;font-weight:900;color:#38bdf8;">ОТСЕК ХРАНЕНИЯ (12)</span>
            <button id="vl-gb-close-lid" style="border:none;background:#334155;color:#fff;border-radius:5px;padding:2px 6px;font-size:9px;cursor:pointer;">Закрыть</button>
          </div>
          <div class="vl-gb-grid">${gbSlotsHtml}</div>
        </div>

        <!-- ПО ЦЕНТРУ: КОНСОЛЬ В СЕРОЙ МЕТАЛЛИЧЕСКОЙ РАМКЕ -->
        <div class="vl-console-frame">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;font-weight:900;color:#0f172a;letter-spacing:0.6px;">БОРТОВОЙ КОМПЬЮТЕР • ${veh.name.toUpperCase()}</span>
            <button id="vl-con-close" style="border:none;background:#0f172a;color:#f87171;border-radius:7px;padding:3px 9px;font-size:10px;font-weight:900;cursor:pointer;">✕ [ESC]</button>
          </div>

          <!-- Широкоформатный экран плеера с ползунком перемотки -->
          <div class="vl-media-screen">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;">
              <b style="color:#38bdf8;">🎵 ${CAR_PLAYLIST[curSongIdx].title}</b>
              <span style="color:#94a3b8;font-size:9.5px;">Улица: ${outTemp}°C • Салон: <b style="color:#facc15;">${inTemp}°C</b></span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span id="vl-mp-cur" style="font-size:9.5px;color:#cbd5e1;font-family:monospace;">${formatSec(mediaAudio.currentTime)}</span>
              <input id="vl-mp-seek" type="range" min="0" max="100" value="0" style="flex:1;accent-color:#38bdf8;cursor:pointer;">
              <span id="vl-mp-dur" style="font-size:9.5px;color:#cbd5e1;font-family:monospace;">${formatSec(mediaAudio.duration)}</span>
            </div>
            <div style="display:flex;justify-content:center;align-items:center;gap:12px;">
              <button id="vl-cm-prev" style="padding:4px 10px;border-radius:7px;border:none;background:#1e293b;color:#fff;font-weight:900;cursor:pointer;">⏮</button>
              <button id="vl-cm-play" style="padding:5px 16px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:900;cursor:pointer;">${isMediaPlaying ? '⏸ Пауза' : '▶ Играть MP3'}</button>
              <button id="vl-cm-next" style="padding:4px 10px;border-radius:7px;border:none;background:#1e293b;color:#fff;font-weight:900;cursor:pointer;">⏭</button>
            </div>
          </div>

          <!-- Дефлекторы и центральная кнопка аварийки -->
          <div class="vl-vents-row">
            <div class="vl-vent-grille"></div>
            <button id="vl-cm-hazard" class="vl-hazard-btn ${veh.hazardOn ? 'active' : ''}" title="Аварийная сигнализация">⚠</button>
            <div class="vl-vent-grille"></div>
          </div>

          <!-- Климат-контроль с двумя вращаемыми шайбами (зажать ЛКМ и крутить) -->
          <div class="vl-climate-deck">
            <div class="vl-dial-wrap">
              <div id="vl-dial-temp" class="vl-rotary-dial" title="Зажмите ЛКМ и вращайте для изменения температуры">
                <div class="vl-dial-cap">
                  <span style="color:#38bdf8;">${veh.climateTarget}°C</span>
                  <span style="font-size:7px;color:#94a3b8;">КЛИМАТ</span>
                </div>
              </div>
            </div>

            <div style="text-align:center;font-size:10px;color:#cbd5e1;line-height:1.4;">
              <div style="font-weight:900;color:#fff;">КЛИМАТ-КОНТРОЛЬ</div>
              <div>Зажмите ЛКМ на шайбах</div>
              <div style="color:#38bdf8;">Обдув: ${veh.fanLevel} ск. • Окна: ${veh.windowsOpen ? 'Открыты' : 'Закрыты'}</div>
            </div>

            <div class="vl-dial-wrap">
              <div id="vl-dial-fan" class="vl-rotary-dial" title="Зажмите ЛКМ и вращайте для скорости вентилятора">
                <div class="vl-dial-cap">
                  <span style="color:#facc15;">${veh.fanLevel} СК.</span>
                  <span style="font-size:7px;color:#94a3b8;">ОБДУВ</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Кнопки управления системами авто с лампочками -->
          <div class="vl-car-switches">
            <button id="vl-sw-lock" class="vl-sw-btn ${veh.locked ? 'on' : ''}">
              <span>${veh.locked ? '🔒 Двери закр.' : '🔓 Двери откр.'}</span><div class="vl-sw-led"></div>
            </button>
            <button id="vl-sw-win" class="vl-sw-btn ${veh.windowsOpen ? 'on' : ''}">
              <span>🪟 Окна (${veh.windowsOpen ? 'Откр' : 'Закр'})</span><div class="vl-sw-led"></div>
            </button>
            <button id="vl-sw-neon" class="vl-sw-btn ${veh.neonOn ? 'on' : ''}">
              <span>💡 Неон днища</span><div class="vl-sw-led"></div>
            </button>
            <button id="vl-sw-sub" class="vl-sw-btn ${veh.subOn ? 'on' : ''}">
              <span>🔊 Сабвуфер ${hasSub ? '' : '(Нет)'}</span><div class="vl-sw-led"></div>
            </button>
            <button id="vl-sw-air-down" class="vl-sw-btn ${(veh.baseAirRide || 0) < 0 ? 'on' : ''}">
              <span>⬇ Пневма вниз</span><div class="vl-sw-led"></div>
            </button>
            <button id="vl-sw-air-up" class="vl-sw-btn ${(veh.baseAirRide || 0) > 0 ? 'on' : ''}">
              <span>⬆ Пневма вверх</span><div class="vl-sw-led"></div>
            </button>
            <button id="vl-sw-lights" class="vl-sw-btn ${veh.lightsMode > 0 ? 'on' : ''}">
              <span>🔦 Свет (${veh.lightsMode})</span><div class="vl-sw-led"></div>
            </button>
            <button id="vl-sw-eng" class="vl-sw-btn ${veh.engineOn ? 'on' : ''}">
              <span>🔑 Двигатель</span><div class="vl-sw-led"></div>
            </button>
          </div>
        </div>
      `;

      bindConsoleEvents(veh);
    }
    // 5. ПРИВЯЗКА СОБЫТИЙ КОНСОЛИ, КРУТИЛОК КЛИМАТА, БАРДАЧКА И КЛАВИШИ К ЗА РУЛЁМ
    function bindConsoleEvents(veh) {
      document.getElementById('vl-con-close').onclick = closeCarConsole;

      // Бардачок: открыть / закрыть крышку и переложить / забрать предмет
      document.getElementById('vl-gb-lid').onclick = () => { gloveboxOpen = true; renderCarConsole(veh); };
      document.getElementById('vl-gb-close-lid').onclick = () => { gloveboxOpen = false; renderCarConsole(veh); };

      consoleWrap.querySelectorAll('[data-gbslot]').forEach(slotEl => {
        slotEl.onclick = () => {
          const idx = parseInt(slotEl.dataset.gbslot, 10);
          const curItem = veh.glovebox[idx];
          if (curItem) {
            // Забираем предмет из бардачка обратно в инвентарь игрока
            if (VL.inventory && typeof VL.inventory.addItem === 'function') {
              if (VL.inventory.addItem(curItem.id, curItem.qty || 1)) {
                veh.glovebox[idx] = null;
                VL.saveWorldVehicles();
                VL.addChatMessage(`${VL.player.name} достал(а) «${curItem.name}» из бардачка.`, '#d8b4fe');
                renderCarConsole(veh);
              }
            }
          } else if (VL.inventory && Array.isArray(VL.inventory.slots)) {
            // Кладём первый доступный предмет из инвентаря в бардачок
            const invIdx = VL.inventory.slots.findIndex(x => x !== null);
            if (invIdx === -1) {
              return VL.addChatMessage('[Бардачок] В вашем инвентаре нет предметов для укладки.', '#94a3b8');
            }
            const taken = VL.inventory.slots[invIdx];
            veh.glovebox[idx] = Object.assign({}, taken, { qty: 1 });
            VL.inventory.removeSlot(invIdx, 1);
            VL.saveWorldVehicles();
            VL.addChatMessage(`${VL.player.name} положил(а) «${taken.name}» в бардачок автомобиля.`, '#d8b4fe');
            renderCarConsole(veh);
          }
        };
      });

      // Плеер: старт/пауза, переключение треков и ползунок перемотки
      const seekEl = document.getElementById('vl-mp-seek');
      document.getElementById('vl-cm-play').onclick = () => {
        if (!mediaAudio.src) loadMediaTrack(curSongIdx, true);
        else if (isMediaPlaying) { mediaAudio.pause(); isMediaPlaying = false; }
        else { mediaAudio.play().then(() => { isMediaPlaying = true; }).catch(() => {}); }
        renderCarConsole(veh);
      };
      document.getElementById('vl-cm-prev').onclick = () => { loadMediaTrack(curSongIdx - 1, true); renderCarConsole(veh); };
      document.getElementById('vl-cm-next').onclick = () => { loadMediaTrack(curSongIdx + 1, true); renderCarConsole(veh); };

      seekEl.oninput = () => {
        if (isFinite(mediaAudio.duration) && mediaAudio.duration > 0) {
          mediaAudio.currentTime = (Number(seekEl.value) / 100) * mediaAudio.duration;
        }
      };

      // Вращение шайб климат-контроля зажатием ЛКМ
      function makeRotaryDraggable(elId, onStep) {
        const el = document.getElementById(elId);
        if (!el) return;
        let dragging = false;
        let lastX = 0;
        el.onpointerdown = (e) => {
          dragging = true;
          lastX = e.clientX;
          el.setPointerCapture(e.pointerId);
        };
        el.onpointermove = (e) => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          if (Math.abs(dx) >= 8) {
            onStep(dx > 0 ? 1 : -1);
            lastX = e.clientX;
          }
        };
        el.onpointerup = () => { dragging = false; };
      }

      makeRotaryDraggable('vl-dial-temp', (step) => {
        veh.climateTarget = Math.max(16, Math.min(30, (veh.climateTarget || 21) + step));
        renderCarConsole(veh);
      });
      makeRotaryDraggable('vl-dial-fan', (step) => {
        veh.fanLevel = Math.max(0, Math.min(4, (veh.fanLevel || 2) + step));
        renderCarConsole(veh);
      });

      // Тумблеры и кнопки систем автомобиля
      document.getElementById('vl-cm-hazard').onclick = () => { veh.hazardOn = !veh.hazardOn; renderCarConsole(veh); };
      document.getElementById('vl-sw-lock').onclick = () => {
        veh.locked = !veh.locked;
        VL.saveWorldVehicles();
        VL.addChatMessage(`${VL.player.name} ${veh.locked ? 'заблокировал(а)' : 'разблокировал(а)'} двери автомобиля.`, '#d8b4fe');
        renderCarConsole(veh);
      };
      document.getElementById('vl-sw-win').onclick = () => {
        veh.windowsOpen = !veh.windowsOpen;
        VL.addChatMessage(`${VL.player.name} ${veh.windowsOpen ? 'опустил(а)' : 'поднял(а)'} стёкла автомобиля.`, '#d8b4fe');
        renderCarConsole(veh);
      };
      document.getElementById('vl-sw-neon').onclick = () => {
        if (!veh.tuning || !veh.tuning.neon) return VL.addChatMessage('[Тюнинг] Неон не установлен (введите /tuning neon).', '#f59e0b');
        veh.neonOn = !veh.neonOn;
        renderCarConsole(veh);
      };
      document.getElementById('vl-sw-sub').onclick = () => {
        if (!veh.tuning || !veh.tuning.subwoofer) return VL.addChatMessage('[Тюнинг] Сабвуфер не установлен (введите /tuning sub).', '#f59e0b');
        veh.subOn = !veh.subOn;
        if (!veh.subOn) veh.airRideLevel = veh.baseAirRide || 0;
        renderCarConsole(veh);
      };
      document.getElementById('vl-sw-air-down').onclick = () => {
        if (!veh.tuning || !veh.tuning.airRide) return VL.addChatMessage('[Тюнинг] Пневмоподвеска не установлена (введите /tuning pnevma).', '#f59e0b');
        veh.baseAirRide = (veh.baseAirRide || 0) === -1 ? 0 : -1;
        veh.airRideLevel = veh.baseAirRide;
        renderCarConsole(veh);
      };
      document.getElementById('vl-sw-air-up').onclick = () => {
        if (!veh.tuning || !veh.tuning.airRide) return VL.addChatMessage('[Тюнинг] Пневмоподвеска не установлена (введите /tuning pnevma).', '#f59e0b');
        veh.baseAirRide = (veh.baseAirRide || 0) === 1 ? 0 : 1;
        veh.airRideLevel = veh.baseAirRide;
        renderCarConsole(veh);
      };
      document.getElementById('vl-sw-lights').onclick = () => {
        veh.lightsMode = ((veh.lightsMode || 0) + 1) % 3;
        renderCarConsole(veh);
      };
      document.getElementById('vl-sw-eng').onclick = () => {
        veh.engineOn = !veh.engineOn;
        if (veh.engineOn && VL.soundEngine) VL.soundEngine.playOneShot('engine_start');
        renderCarConsole(veh);
      };
    }

    // Обновление ползунка плеера в реальном времени, пока консоль открыта
    VL.on('update', () => {
      if (!consoleOpen) return;
      const seekEl = document.getElementById('vl-mp-seek');
      const curEl = document.getElementById('vl-mp-cur');
      const durEl = document.getElementById('vl-mp-dur');
      if (seekEl && isFinite(mediaAudio.duration) && mediaAudio.duration > 0) {
        seekEl.value = Math.round((mediaAudio.currentTime / mediaAudio.duration) * 100);
        if (curEl) curEl.textContent = formatSec(mediaAudio.currentTime);
        if (durEl) durEl.textContent = formatSec(mediaAudio.duration);
      }
    });

    // Открытие консоли авто по клавише К (KeyR) когда сидишь за рулём (перехватываем раньше радиалки)
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'Escape' && consoleOpen) {
        e.stopImmediatePropagation();
        closeCarConsole();
        return;
      }
      if (e.code === 'KeyR' && !VL.isInputBlocked() && VL.player && VL.player.inVehicle) {
        e.stopImmediatePropagation();
        if (consoleOpen) closeCarConsole();
        else openCarConsole();
      }
    }, true);
  });
      // Автоматическая активация СГУ, люстры и стробоскопов на всех фракционных машинах (У-МВД, ФСБ, Правительство, СМП, ФСИН)
    VL.on('update', () => {
      const list = VL.fractionVehicles || [];
      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v || v._serviceSguApplied) continue;
        if (['mvd', 'fsb', 'gov', 'ems', 'fsin'].includes(v.fractionId)) {
          v.isService = true;
          v.hasLightbar = true;
          v.hasGrilleStrobes = true;
          v.tuning = Object.assign({ sgu: true }, v.tuning || {});
          if (v.fractionId === 'mvd' && !v.bodyStyle) {
            v.bodyStyle = 'dps_sedan';
            v.hoodText = 'ДПС';
          }
          v._serviceSguApplied = true;
        }
      }
    });
})();
