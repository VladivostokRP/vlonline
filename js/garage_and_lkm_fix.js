(function () {
  'use strict';

  VL.registerModule('garage_and_lkm_fix', function (VL) {
    // 1. ЖЕЛЕЗОБЕТОННАЯ БЛОКИРОВКА ТЕЛЕПОРТА МАШИН К ОБОЧИНЕ ПО ЛКМ В ЛЮБОЕ ВРЕМЯ
    window.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      // Если сейчас НЕ идёт ручной спавн нового авто курсором — запоминаем позиции всех машин
      const isSpawning = !!(VL.masterPlacement && VL.masterPlacement.active) ||
                         !!(VL.cleanCarPlacement && VL.cleanCarPlacement.active);
      if (isSpawning) return;

      const list = VL.fractionVehicles || [];
      if (!list.length) return;
      const snapshot = list.map(v => ({ v, x: v.x, y: v.y }));

      const restorePositions = () => {
        for (let i = 0; i < snapshot.length; i++) {
          const item = snapshot[i];
          if (item.v) {
            item.v.x = item.x;
            item.v.y = item.y;
          }
        }
      };

      // Перекрываем и синхронные, и отложенные (setTimeout 0) телепорты из старых файлов
      Promise.resolve().then(restorePositions);
      setTimeout(restorePositions, 0);
      setTimeout(restorePositions, 16);
    }, true);

    // 2. ПОЛНОСТЬЮ АВТОНОМНЫЙ «МОЙ ГАРАЖ» (не зависит от других модулей)
    const GARAGE_KEY = 'vl_player_personal_garage_v1';
    VL.player.garage = VL.player.garage || [];
    try {
      const raw = JSON.parse(localStorage.getItem(GARAGE_KEY));
      if (Array.isArray(raw) && raw.length) VL.player.garage = raw;
    } catch (_) {}

    function saveGarage() {
      try { localStorage.setItem(GARAGE_KEY, JSON.stringify(VL.player.garage)); } catch (_) {}
    }

    // Синхронизируем любые заспавненные машины в гараж автоматически
    setInterval(() => {
      const worldList = VL.fractionVehicles || [];
      let changed = false;
      for (let i = 0; i < worldList.length; i++) {
        const w = worldList[i];
        if (!w || !w.uid) continue;
        if (!VL.player.garage.some(g => g.uid === w.uid)) {
          VL.player.garage.unshift(Object.assign({}, w));
          changed = true;
        }
      }
      if (changed) saveGarage();
    }, 1500);

    const style = document.createElement('style');
    style.textContent = `
      #vl-hud-garage-pill {
        position: fixed; top: 14px; right: 175px; z-index: 45;
        padding: 7px 13px; border-radius: 11px;
        background: linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(30, 58, 138, 0.92));
        backdrop-filter: blur(8px);
        border: 1.5px solid #38bdf8;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55);
        color: #fff; font-size: 11.5px; font-weight: 900; letter-spacing: 0.5px;
        cursor: pointer; pointer-events: auto; user-select: none;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      #vl-hud-garage-pill:hover { filter: brightness(1.18); }

      #vl-g2-overlay {
        position: fixed; inset: 0; z-index: 495; display: none;
        align-items: center; justify-content: center;
        background: rgba(5, 8, 15, 0.8); backdrop-filter: blur(8px);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      #vl-g2-overlay.open { display: flex; }
      .vl-g2-box {
        width: 720px; max-width: 95vw; max-height: 84vh;
        border-radius: 18px; padding: 18px 20px;
        background: linear-gradient(155deg, rgba(15, 23, 42, 0.97), rgba(9, 13, 22, 0.99));
        border: 1.5px solid #38bdf8; box-shadow: 0 24px 65px rgba(0, 0, 0, 0.9);
        display: flex; flex-direction: column; gap: 12px; color: #f8fafc;
      }
      .vl-g2-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
      .vl-g2-row {
        padding: 11px 14px; border-radius: 12px;
        background: rgba(30, 41, 59, 0.7); border: 1px solid rgba(255, 255, 255, 0.12);
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      }
      .vl-g2-btn {
        padding: 6px 9px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.16);
        background: #0f172a; color: #e2e8f0; font-size: 10.5px; font-weight: 800; cursor: pointer;
      }
      .vl-g2-btn:hover { border-color: #38bdf8; filter: brightness(1.18); }
      .vl-g2-btn.green { background: #065f46; border-color: #10b981; color: #fff; }
      .vl-g2-btn.blue  { background: #1e3a8a; border-color: #38bdf8; color: #fff; }
      .vl-g2-btn.red   { background: #7f1d1d; border-color: #ef4444; color: #fecaca; }
    `;
    document.head.appendChild(style);

    const gOverlay = document.createElement('div');
    gOverlay.id = 'vl-g2-overlay';
    document.body.appendChild(gOverlay);

    let isGOpen = false;
    let ptsUid = null;

    function closeG() {
      if (!isGOpen) return;
      isGOpen = false;
      ptsUid = null;
      gOverlay.classList.remove('open');
      gOverlay.innerHTML = '';
      VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
    }

    VL.openGarageModal = function () {
      if (!isGOpen) {
        isGOpen = true;
        VL.state.uiFocusCount++;
        gOverlay.classList.add('open');
      }
      renderG();
    };

    function renderG() {
      if (!isGOpen) return;
      const garage = VL.player.garage || [];
      const worldList = VL.fractionVehicles || [];

      if (ptsUid) {
        const car = worldList.find(x => x.uid === ptsUid) || garage.find(x => x.uid === ptsUid);
        if (!car) { ptsUid = null; return renderG(); }
        gOverlay.innerHTML = `
          <div class="vl-g2-box" style="width:450px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:11px;font-weight:900;color:#facc15;">ПАСПОРТ ТРАНСПОРТНОГО СРЕДСТВА (ПТС)</span>
              <button id="vl-g2-ptsback" class="vl-g2-btn">← Назад</button>
            </div>
            <div style="padding:14px;border-radius:12px;background:#1e293b;border:1px solid #facc15;display:flex;flex-direction:column;gap:7px;font-size:12px;">
              <div><span style="color:#94a3b8;">Марка, модель:</span> <b>${car.name}</b></div>
              <div><span style="color:#94a3b8;">Госномер:</span> <b style="color:#38bdf8;">${car.plate || 'В100ОР 25'}</b></div>
              <div><span style="color:#94a3b8;">Владелец:</span> <b>${VL.player.name}</b></div>
              <div><span style="color:#94a3b8;">Состояние:</span> <b style="color:#4ade80;">${Math.round(car.health ?? 100)}%</b></div>
              <div><span style="color:#94a3b8;">Топливо:</span> <b>${Math.round(car.fuel ?? 65)} / ${car.maxFuel || 70} л</b></div>
              <div><span style="color:#94a3b8;">Пробег:</span> <b>${Math.floor(car.odometer || 0)} км</b></div>
            </div>
          </div>
        `;
        document.getElementById('vl-g2-ptsback').onclick = () => { ptsUid = null; renderG(); };
        return;
      }

      const rows = garage.length
        ? garage.map((g, idx) => {
            const wVeh = worldList.find(w => w.uid === g.uid);
            const spawned = !!wVeh;
            const locked = wVeh ? !!wVeh.locked : false;
            const engOn = wVeh ? !!wVeh.engineOn : false;
            return `
              <div class="vl-g2-row">
                <div>
                  <div style="font-size:13px;font-weight:900;color:#fff;">${g.name}</div>
                  <div style="display:flex;align-items:center;gap:8px;margin-top:4px;font-size:10.5px;">
                    <span style="padding:2px 7px;border-radius:5px;background:#f8fafc;color:#0f172a;font-family:monospace;font-weight:900;">${g.plate || 'В100ОР 25'}</span>
                    <span style="color:${spawned ? '#4ade80' : '#94a3b8'};font-weight:800;">● ${spawned ? 'В мире' : 'В гараже'}</span>
                  </div>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;">
                  ${!spawned ? `<button class="vl-g2-btn green" data-ga="spawn" data-gi="${idx}">Спавн</button>` : ''}
                  <button class="vl-g2-btn blue" data-ga="respawn" data-gi="${idx}">Респавн</button>
                  <button class="vl-g2-btn" data-ga="pts" data-gi="${idx}">ПТС</button>
                  <button class="vl-g2-btn" data-ga="lock" data-gi="${idx}">${locked ? 'Открыть' : 'Закрыть'}</button>
                  <button class="vl-g2-btn" data-ga="eng" data-gi="${idx}">${engOn ? 'Заглушить' : 'Завести'}</button>
                  <button class="vl-g2-btn red" data-ga="sell" data-gi="${idx}">Продать</button>
                </div>
              </div>
            `;
          }).join('')
        : `<div style="text-align:center;padding:26px;color:#94a3b8;font-size:12px;">В гараже пока пусто.<br>Выдайте машину командой <b>/car</b> — она сразу появится здесь!</div>`;

      gOverlay.innerHTML = `
        <div class="vl-g2-box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:10px;font-weight:900;color:#38bdf8;letter-spacing:1px;">ЛИЧНЫЙ ТРАНСПОРТ</div>
              <div style="font-size:17px;font-weight:900;">МОЙ ГАРАЖ (${garage.length})</div>
            </div>
            <button id="vl-g2-close" class="vl-g2-btn red">✕ [ESC]</button>
          </div>
          <div class="vl-g2-list">${rows}</div>
        </div>
      `;

      document.getElementById('vl-g2-close').onclick = closeG;
      gOverlay.querySelectorAll('[data-ga]').forEach(btn => {
        btn.onclick = () => {
          const act = btn.dataset.ga;
          const idx = parseInt(btn.dataset.gi, 10);
          const gCar = garage[idx];
          if (!gCar) return;
          const wVeh = worldList.find(w => w.uid === gCar.uid);

          if (act === 'spawn' || act === 'respawn') {
            closeG();
            if (typeof VL.startVehicleCursorPlacement === 'function') {
              VL.startVehicleCursorPlacement(Object.assign({}, wVeh || gCar));
            }
          } else if (act === 'pts') {
            ptsUid = gCar.uid;
            renderG();
          } else if (act === 'lock') {
            if (!wVeh) return VL.addChatMessage('[Гараж] Сначала заспавните авто на улицу!', '#f59e0b');
            wVeh.locked = !wVeh.locked;
            VL.addChatMessage(`${VL.player.name} ${wVeh.locked ? 'закрыл(а)' : 'открыл(а)'} ${wVeh.name}.`, '#d8b4fe');
            renderG();
          } else if (act === 'eng') {
            if (!wVeh) return VL.addChatMessage('[Гараж] Сначала заспавните авто на улицу!', '#f59e0b');
            wVeh.engineOn = !wVeh.engineOn;
            if (wVeh.engineOn && VL.soundEngine) VL.soundEngine.playOneShot('engine_start');
            VL.addChatMessage(`${VL.player.name} ${wVeh.engineOn ? 'завёл(а)' : 'заглушил(а)'} ${wVeh.name}.`, '#d8b4fe');
            renderG();
          } else if (act === 'sell') {
            if (wVeh) {
              if (VL.player.inVehicle === wVeh) VL.player.inVehicle = null;
              const wi = worldList.indexOf(wVeh);
              if (wi !== -1) worldList.splice(wi, 1);
            }
            garage.splice(idx, 1);
            saveGarage();
            if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
            VL.player.cash = (VL.player.cash || 0) + 1500000;
            VL.addChatMessage(`[Гараж] Автомобиль «${gCar.name}» продан за 1 500 000 ₽.`, '#4ade80');
            renderG();
          }
        };
      });
    }

    gOverlay.addEventListener('click', (e) => { if (e.target === gOverlay) closeG(); });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && isGOpen) { e.stopImmediatePropagation(); closeG(); }
    }, true);

    // 3. ВИДИМАЯ КНОПКА «🚗 ГАРАЖ» В ВЕРХНЕМ ПРАВОМ HUD + КОМАНДА /garage
    const pillBtn = document.createElement('button');
    pillBtn.id = 'vl-hud-garage-pill';
    pillBtn.textContent = '🚗 ГАРАЖ';
    pillBtn.onclick = () => VL.openGarageModal();
    document.body.appendChild(pillBtn);

    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('garage', {
        args: [],
        suggestions: () => [],
        desc: 'Открыть личный гараж (спавн, респавн, ПТС, замок, запуск, продажа)',
        exec: () => VL.openGarageModal()
      });
    }
  });
})();
