(function () {
  'use strict';

  VL.registerModule('vehicles_polish_and_garage', function (VL) {
    // 1. ЛИЧНЫЙ ГАРАЖ ИГРОКА (куда попадают авто с /car, а в будущем из автосалона и авторынка)
    const GARAGE_STORAGE_KEY = 'vl_player_personal_garage_v1';
    VL.player.garage = VL.player.garage || [];

    function savePersonalGarage() {
      try {
        localStorage.setItem(GARAGE_STORAGE_KEY, JSON.stringify(VL.player.garage));
      } catch (_) {}
    }

    try {
      const savedG = JSON.parse(localStorage.getItem(GARAGE_STORAGE_KEY));
      if (Array.isArray(savedG) && savedG.length) {
        VL.player.garage = savedG;
      }
    } catch (_) {}

    // 2. ЧЕСТНЫЙ СПАВН КУРСОРОМ БЕЗ ТЕЛЕПОРТА К ОБОЧИНЕ И БЕЗ ПОТЕРИ КУЗОВА
    function screenToWorldExact(clientX, clientY) {
      let wx = VL.player ? VL.player.x : 0;
      let wy = VL.player ? VL.player.y : 440;
      if (typeof VL.worldToScreen === 'function') {
        for (let iter = 0; iter < 10; iter++) {
          const p0 = VL.worldToScreen(wx, wy, 0);
          const px = VL.worldToScreen(wx + 10, wy, 0);
          const py = VL.worldToScreen(wx, wy + 10, 0);
          const dSx = (px.x - p0.x) / 10 || 1;
          const dSy = (py.y - p0.y) / 10 || 1;
          const errX = clientX - p0.x;
          const errY = clientY - p0.y;
          wx += errX / dSx;
          wy += errY / dSy;
          if (Math.abs(errX) < 0.3 && Math.abs(errY) < 0.3) break;
        }
      }
      const d = VL.currentDistrict || { minX: -25000, maxX: 25000, minY: -210, maxY: 725 };
      return {
        x: Math.max(d.minX, Math.min(d.maxX, wx)),
        y: Math.max(d.minY, Math.min(d.maxY, wy))
      };
    }

    // Переопределяем startVehicleCursorPlacement, чтобы он сохранял ВСЕ поля модели (кузов, ливрею ДПС, номер)
    VL.startVehicleCursorPlacement = function (vehConfig) {
      if (!vehConfig) return;
      VL.vehiclePlacement = {
        active: true,
        vehConfig: Object.assign({}, vehConfig),
        mouseX: (VL.viewport ? VL.viewport.width : window.innerWidth) * 0.5,
        mouseY: (VL.viewport ? VL.viewport.height : window.innerHeight) * 0.65
      };
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`[Авто] Наведите курсор на любое место дороги/асфальта и нажмите ЛКМ, чтобы поставить «${vehConfig.name}» (ПКМ — отмена).`, '#38bdf8');
      }
    };

    window.addEventListener('pointermove', (e) => {
      if (VL.vehiclePlacement && VL.vehiclePlacement.active) {
        VL.vehiclePlacement.mouseX = e.clientX;
        VL.vehiclePlacement.mouseY = e.clientY;
      }
    }, true);

    window.addEventListener('pointerdown', (e) => {
      if (!VL.vehiclePlacement || !VL.vehiclePlacement.active) return;
      if (e.button === 2) {
        e.preventDefault();
        e.stopImmediatePropagation();
        VL.vehiclePlacement.active = false;
        VL.vehiclePlacement.vehConfig = null;
        VL.addChatMessage('[Авто] Установка транспорта отменена.', '#94a3b8');
        return;
      }
      if (e.button !== 0) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      const pos = screenToWorldExact(e.clientX, e.clientY);
      const cfg = VL.vehiclePlacement.vehConfig;
      VL.vehiclePlacement.active = false;
      VL.vehiclePlacement.vehConfig = null;

      // Если машина уже была в мире (например, респавн из гаража) — просто перемещаем её в точку клика
      let worldVeh = (VL.fractionVehicles || []).find(v => v.uid === cfg.uid);
      if (!worldVeh) {
        worldVeh = Object.assign({
          uid: cfg.uid || `veh_${Date.now()}_${Math.floor(Math.random() * 999)}`,
          dir: 1,
          vx: 0,
          vy: 0,
          wheelAngle: 0,
          fuel: 65,
          maxFuel: 70,
          health: 100,
          odometer: 0,
          engineOn: false,
          lightsMode: 0,
          hazardOn: false,
          locked: false,
          cabinTemp: 21,
          windowsOpen: false,
          sirenOn: false,
          lightbarOn: false,
          grilleStrobesOn: false,
          neonOn: false,
          subOn: false,
          airRideLevel: 0,
          tuning: { nitro: false, subwoofer: false, neon: false, airRide: false, sgu: !!cfg.isService },
          glovebox: new Array(12).fill(null)
        }, cfg);
        VL.fractionVehicles.push(worldVeh);
      }

      worldVeh.x = pos.x;
      worldVeh.y = pos.y;
      worldVeh.vx = 0;
      worldVeh.vy = 0;
      if (!worldVeh.fuel || worldVeh.fuel < 5) worldVeh.fuel = 65;

      // Добавляем/обновляем запись в личном гараже игрока
      if (!VL.player.garage.some(g => g.uid === worldVeh.uid)) {
        VL.player.garage.unshift({
          uid: worldVeh.uid,
          modelKey: worldVeh.modelKey || worldVeh.id,
          name: worldVeh.name,
          bodyStyle: worldVeh.bodyStyle,
          color: worldVeh.color,
          secondaryColor: worldVeh.secondaryColor,
          plate: worldVeh.plate,
          hoodText: worldVeh.hoodText,
          isService: worldVeh.isService,
          hasLightbar: worldVeh.hasLightbar,
          hasGrilleStrobes: worldVeh.hasGrilleStrobes,
          maxSpeed: worldVeh.maxSpeed,
          accel: worldVeh.accel,
          fuel: worldVeh.fuel,
          health: worldVeh.health,
          odometer: worldVeh.odometer || 0,
          tuning: worldVeh.tuning,
          price: worldVeh.price || 2500000
        });
        savePersonalGarage();
      }

      if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
      VL.addChatMessage(`[Авто] «${worldVeh.name}» [${worldVeh.plate}] поставлен в указанную точку и записан в «Мой гараж».`, '#4ade80');
    }, true);

    // 3. НОРМАЛЬНЫЙ РАСХОД ТОПЛИВА, МЯГКИЙ ТОРМОЗ И КОМАНДЫ /fuel И /fixcar
    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('fuel', {
        args: ['[литры]'],
        suggestions: () => ['70', '35'],
        desc: 'Заправить полный бак текущего автомобиля',
        exec: (args) => {
          const veh = (VL.player && VL.player.inVehicle) || (VL.fractionVehicles || [])[0];
          if (!veh) return VL.addChatMessage('[АЗС] Нет доступного автомобиля поблизости.', '#f87171');
          const add = args[0] ? Number(args[0]) : (veh.maxFuel || 70);
          veh.fuel = Math.min(veh.maxFuel || 70, (veh.fuel || 0) + add);
          if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
          VL.addChatMessage(`[АЗС] Автомобиль «${veh.name}» заправлен (${Math.round(veh.fuel)}/${veh.maxFuel || 70} л).`, '#4ade80');
        }
      });

      VL.registerChatCommand('fixcar', {
        args: [],
        suggestions: () => [],
        desc: 'Полностью отремонтировать текущий автомобиль (100%)',
        exec: () => {
          const veh = (VL.player && VL.player.inVehicle) || (VL.fractionVehicles || [])[0];
          if (!veh) return VL.addChatMessage('[СТО] Нет доступного автомобиля поблизости.', '#f87171');
          veh.health = 100;
          if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
          VL.addChatMessage(`[СТО] Автомобиль «${veh.name}» полностью отремонтирован (100%).`, '#4ade80');
        }
      });
    }
    // 4. ЖИВЫЕ СПЕЦЭФФЕКТЫ АВТО (выхлоп, пламя нитро, дым и следы шин, искры) + МЯГКИЙ ТОРМОЗ И ТОПЛИВО
    const skidMarks = [];
    const carParticles = [];

    VL.on('update', (dt) => {
      const list = VL.fractionVehicles || [];
      const inVeh = VL.player && VL.player.inVehicle;
      const handbrake = !!(VL.input && VL.input.keys && VL.input.keys.Space);
      const nitroKey = !!(VL.input && (VL.input.sprint || (VL.input.keys && (VL.input.keys.ShiftLeft || VL.input.keys.ShiftRight))));

      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v) continue;

        // 1. Компенсируем завышенный расход топлива (полного бака хватает надолго)
        if (v.engineOn && v === inVeh) {
          const spd = Math.hypot(v.vx || 0, v.vy || 0);
          v.fuel = Math.min(v.maxFuel || 70, (v.fuel || 65) + (0.012 + spd * 0.00014) * dt);
        }

        // 2. Плавный и реалистичный тормоз (вместо резкого вкапывания на Space)
        if (v === inVeh && handbrake) {
          const spd = Math.hypot(v.vx || 0, v.vy || 0);
          if (spd > 25) {
            // Возвращаем часть скорости, срезанной жёстким тормозом, для плавного скольжения с заносом
            const softRestore = Math.min(spd * 0.45, 760 * dt);
            v.vx += (v.vx / spd) * softRestore;
            v.vy += (v.vy / spd) * softRestore;

            // Следы протектора на асфальте и густой белый дым из-под задних колёс
            const dir = v.dir || 1;
            const rearX = v.x - dir * 48;
            skidMarks.push({ x: rearX, y: v.y + 4, alpha: 0.48 });
            if (skidMarks.length > 160) skidMarks.shift();

            if (Math.random() < 0.75) {
              carParticles.push({
                type: 'smoke',
                x: rearX + (Math.random() - 0.5) * 12,
                y: v.y + 2,
                vx: -dir * 25 + (Math.random() - 0.5) * 20,
                vy: -12 - Math.random() * 14,
                size: 5 + Math.random() * 5,
                life: 0.65,
                maxLife: 0.65
              });
            }
          }
        }

        // 3. Выхлопная труба: лёгкий пар/дым при заведённом двигателе и яркое пламя при Нитро (Shift)
        if (v.engineOn) {
          const dir = v.dir || 1;
          const tailX = v.x - dir * 74;
          const tailY = v.y - 3;
          const isBoosting = (v === inVeh && nitroKey && v.tuning && v.tuning.nitro && Math.hypot(v.vx || 0, v.vy || 0) > 60);

          if (isBoosting) {
            for (let f = 0; f < 2; f++) {
              carParticles.push({
                type: 'flame',
                x: tailX,
                y: tailY + (Math.random() - 0.5) * 4,
                vx: -dir * (140 + Math.random() * 80),
                vy: (Math.random() - 0.5) * 18,
                size: 5.5 + Math.random() * 4,
                life: 0.16,
                maxLife: 0.16
              });
            }
          } else if (Math.random() < 0.25) {
            carParticles.push({
              type: 'exhaust',
              x: tailX,
              y: tailY,
              vx: -dir * (22 + Math.random() * 15),
              vy: -8 - Math.random() * 10,
              size: 3 + Math.random() * 2.5,
              life: 0.55,
              maxLife: 0.55
            });
          }
        }

        // 4. Искры из-под днища на заниженной пневмоподвеске при высокой скорости
        if ((v.baseAirRide || 0) < 0 && Math.hypot(v.vx || 0, v.vy || 0) > 220 && Math.random() < 0.45) {
          carParticles.push({
            type: 'spark',
            x: v.x + (Math.random() - 0.5) * 50,
            y: v.y + 4,
            vx: -(v.vx || 0) * 0.35 + (Math.random() - 0.5) * 40,
            vy: -25 - Math.random() * 35,
            size: 2.2,
            life: 0.25,
            maxLife: 0.25
          });
        }
      }

      // Обновление следов шин и частиц
      for (let i = skidMarks.length - 1; i >= 0; i--) {
        skidMarks[i].alpha -= dt * 0.04;
        if (skidMarks[i].alpha <= 0) skidMarks.splice(i, 1);
      }
      for (let i = carParticles.length - 1; i >= 0; i--) {
        const p = carParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.type === 'smoke' || p.type === 'exhaust') p.size += dt * 14;
        if (p.type === 'spark') p.vy += 180 * dt;
        p.life -= dt;
        if (p.life <= 0) carParticles.splice(i, 1);
      }
    });

    // Отрисовка следов шин на асфальте (ground) и частиц выхлопа/пламени/искр (entities)
    VL.registerLayer('ground', (c) => {
      if (!skidMarks.length || typeof VL.worldToScreen !== 'function') return;
      c.save();
      for (let i = 0; i < skidMarks.length; i++) {
        const sm = skidMarks[i];
        const scr = VL.worldToScreen(sm.x, sm.y, 0);
        c.fillStyle = `rgba(10, 12, 16, ${sm.alpha.toFixed(2)})`;
        c.fillRect(scr.x - 6 * scr.scale, scr.y - 1.5 * scr.scale, 12 * scr.scale, 3 * scr.scale);
      }
      c.restore();
    }, 35);

    VL.registerLayer('entities', (c) => {
      if (!carParticles.length || typeof VL.worldToScreen !== 'function') return;
      c.save();
      for (let i = 0; i < carParticles.length; i++) {
        const p = carParticles[i];
        const scr = VL.worldToScreen(p.x, p.y, 0);
        const ratio = Math.max(0, p.life / p.maxLife);
        const r = p.size * scr.scale;

        if (p.type === 'flame') {
          c.fillStyle = ratio > 0.5 ? `rgba(56, 189, 248, ${ratio})` : `rgba(249, 115, 22, ${ratio})`;
          c.beginPath(); c.arc(scr.x, scr.y, r, 0, Math.PI * 2); c.fill();
        } else if (p.type === 'spark') {
          c.fillStyle = `rgba(250, 204, 21, ${ratio})`;
          c.fillRect(scr.x, scr.y, r * 1.8, r);
        } else {
          c.fillStyle = `rgba(226, 232, 240, ${(ratio * 0.38).toFixed(2)})`;
          c.beginPath(); c.arc(scr.x, scr.y, r, 0, Math.PI * 2); c.fill();
        }
      }
      c.restore();
    }, 48);
    // 5. ОКНО «МОЙ ГАРАЖ» И ПРОСМОТР ПТС (Паспорт Транспортного Средства)
    const gStyle = document.createElement('style');
    gStyle.textContent = `
      #vl-garage-overlay {
        position: fixed; inset: 0; z-index: 485; display: none;
        align-items: center; justify-content: center;
        background: rgba(5, 8, 15, 0.78); backdrop-filter: blur(8px);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      #vl-garage-overlay.open { display: flex; }
      .vl-garage-card {
        width: 720px; max-width: 95vw; max-height: 84vh;
        border-radius: 18px; padding: 18px 20px;
        background: linear-gradient(155deg, rgba(15, 23, 42, 0.96), rgba(9, 13, 22, 0.98));
        border: 1.5px solid rgba(56, 189, 248, 0.45);
        box-shadow: 0 24px 65px rgba(0, 0, 0, 0.88);
        display: flex; flex-direction: column; gap: 12px; color: #f8fafc;
      }
      .vl-garage-list {
        flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding-right: 4px;
      }
      .vl-garage-row {
        padding: 11px 14px; border-radius: 12px;
        background: rgba(30, 41, 59, 0.65); border: 1px solid rgba(255, 255, 255, 0.1);
        display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      }
      .vl-garage-row:hover { border-color: rgba(56, 189, 248, 0.45); }
      .vl-g-btns { display: flex; flex-wrap: wrap; gap: 5px; justify-content: flex-end; }
      .vl-g-btn {
        padding: 6px 9px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.14);
        background: #0f172a; color: #e2e8f0; font-size: 10.5px; font-weight: 800;
        cursor: pointer; transition: filter 0.12s;
      }
      .vl-g-btn:hover { filter: brightness(1.18); border-color: #38bdf8; }
      .vl-g-btn.green { background: #065f46; border-color: #10b981; color: #fff; }
      .vl-g-btn.blue  { background: #1e3a8a; border-color: #38bdf8; color: #fff; }
      .vl-g-btn.red   { background: #7f1d1d; border-color: #ef4444; color: #fecaca; }

      /* Бланк ПТС */
      .vl-pts-sheet {
        padding: 16px; border-radius: 14px;
        background: linear-gradient(145deg, #1e293b, #0f172a);
        border: 1.5px solid #facc15; display: flex; flex-direction: column; gap: 8px; font-size: 12px;
      }
    `;
    document.head.appendChild(gStyle);

    const garageOverlay = document.createElement('div');
    garageOverlay.id = 'vl-garage-overlay';
    document.body.appendChild(garageOverlay);

    let garageOpen = false;
    let inspectingPtsUid = null;

    function closeGarageModal() {
      if (!garageOpen) return;
      garageOpen = false;
      inspectingPtsUid = null;
      garageOverlay.classList.remove('open');
      garageOverlay.innerHTML = '';
      VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
    }

    VL.openGarageModal = function () {
      if (!garageOpen) {
        garageOpen = true;
        VL.state.uiFocusCount++;
        garageOverlay.classList.add('open');
      }
      renderGarageModal();
    };

    function renderGarageModal() {
      if (!garageOpen) return;
      const garage = VL.player.garage || [];
      const worldList = VL.fractionVehicles || [];

      // Режим просмотра ПТС выбранного авто
      if (inspectingPtsUid) {
        const gCar = garage.find(x => x.uid === inspectingPtsUid);
        const wCar = worldList.find(x => x.uid === inspectingPtsUid);
        const car = wCar || gCar;
        if (!car) { inspectingPtsUid = null; return renderGarageModal(); }

        const tun = car.tuning || {};
        const tunList = [
          tun.nitro ? 'Нитро' : null,
          tun.subwoofer ? 'Сабвуфер' : null,
          tun.neon ? 'Неон' : null,
          tun.airRide ? 'Пневмоподвеска' : null,
          tun.sgu ? 'Спецсигналы СГУ' : null
        ].filter(Boolean).join(', ') || 'Заводская комплектация';

        garageOverlay.innerHTML = `
          <div class="vl-garage-card" style="width:460px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:11px;font-weight:900;color:#facc15;letter-spacing:1px;">ПАСПОРТ ТРАНСПОРТНОГО СРЕДСТВА (ПТС)</span>
              <button id="vl-pts-back" class="vl-g-btn">← Назад</button>
            </div>
            <div class="vl-pts-sheet">
              <div><span style="color:#94a3b8;">Марка, модель ТС:</span> <b>${car.name}</b></div>
              <div><span style="color:#94a3b8;">Гос. рег. знак:</span> <b style="color:#38bdf8;">${car.plate || 'В100ОР 25'}</b></div>
              <div><span style="color:#94a3b8;">Собственник:</span> <b>${VL.player.name}</b></div>
              <div><span style="color:#94a3b8;">Состояние кузова:</span> <b style="color:#4ade80;">${Math.round(car.health ?? 100)}%</b></div>
              <div><span style="color:#94a3b8;">Топливо в баке:</span> <b>${Math.round(car.fuel ?? 65)} / ${car.maxFuel || 70} л</b></div>
              <div><span style="color:#94a3b8;">Пробег:</span> <b>${Math.floor(car.odometer || 0)} км</b></div>
              <div><span style="color:#94a3b8;">Установленный тюнинг:</span> <b style="color:#facc15;">${tunList}</b></div>
              <div><span style="color:#94a3b8;">Оценочная гос. стоимость:</span> <b style="color:#4ade80;">${(car.price || 2500000).toLocaleString('ru-RU')} ₽</b></div>
            </div>
          </div>
        `;
        document.getElementById('vl-pts-back').onclick = () => { inspectingPtsUid = null; renderGarageModal(); };
        return;
      }

      const rowsHtml = garage.length
        ? garage.map((g, idx) => {
            const wVeh = worldList.find(w => w.uid === g.uid);
            const isSpawned = !!wVeh;
            const isLocked = wVeh ? !!wVeh.locked : false;
            const isEngineOn = wVeh ? !!wVeh.engineOn : false;

            return `
              <div class="vl-garage-row">
                <div>
                  <div style="font-size:13px;font-weight:900;color:#fff;">${g.name}</div>
                  <div style="display:flex;align-items:center;gap:8px;margin-top:4px;font-size:10.5px;">
                    <span style="padding:2px 7px;border-radius:5px;background:#f8fafc;color:#0f172a;font-family:monospace;font-weight:900;">${g.plate || 'В100ОР 25'}</span>
                    <span style="color:${isSpawned ? '#4ade80' : '#94a3b8'};font-weight:800;">● ${isSpawned ? 'На улице' : 'В гараже'}</span>
                    ${isSpawned ? `<span style="color:#facc15;">${isLocked ? '🔒 Закрыта' : '🔓 Открыта'} • ${isEngineOn ? '🔑 Заведена' : 'Заглушена'}</span>` : ''}
                  </div>
                </div>
                <div class="vl-g-btns">
                  ${!isSpawned ? `<button class="vl-g-btn green" data-gact="spawn" data-gidx="${idx}">Спавн</button>` : ''}
                  <button class="vl-g-btn blue" data-gact="respawn" data-gidx="${idx}">Респавн</button>
                  <button class="vl-g-btn" data-gact="pts" data-gidx="${idx}">ПТС</button>
                  <button class="vl-g-btn" data-gact="lock" data-gidx="${idx}">${isLocked ? 'Открыть' : 'Закрыть'}</button>
                  <button class="vl-g-btn" data-gact="engine" data-gidx="${idx}">${isEngineOn ? 'Заглушить' : 'Завести'}</button>
                  <button class="vl-g-btn red" data-gact="sell" data-gidx="${idx}">Продать</button>
                </div>
              </div>
            `;
          }).join('')
        : `<div style="text-align:center;padding:28px;color:#94a3b8;font-size:12px;">В вашем гараже пока нет автомобилей.<br>Выдайте тестовое авто через <b>/car</b> или купите в автосалоне.</div>`;

      garageOverlay.innerHTML = `
        <div class="vl-garage-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:10px;font-weight:900;color:#38bdf8;letter-spacing:1px;">ЛИЧНЫЙ АВТОПАРК ИГРОКА</div>
              <div style="font-size:17px;font-weight:900;">МОЙ ГАРАЖ (${garage.length})</div>
            </div>
            <button id="vl-garage-close" class="vl-g-btn red">✕ [ESC]</button>
          </div>
          <div class="vl-garage-list">${rowsHtml}</div>
        </div>
      `;

      document.getElementById('vl-garage-close').onclick = closeGarageModal;
      garageOverlay.querySelectorAll('[data-gact]').forEach(btn => {
        btn.onclick = () => {
          const act = btn.dataset.gact;
          const idx = parseInt(btn.dataset.gidx, 10);
          const gCar = garage[idx];
          if (!gCar) return;
          const wVeh = worldList.find(w => w.uid === gCar.uid);

          if (act === 'spawn' || act === 'respawn') {
            closeGarageModal();
            VL.startVehicleCursorPlacement(Object.assign({}, wVeh || gCar));
          } else if (act === 'pts') {
            inspectingPtsUid = gCar.uid;
            renderGarageModal();
          } else if (act === 'lock') {
            if (!wVeh) return VL.addChatMessage('[Гараж] Сначала заспавните автомобиль на улицу!', '#f59e0b');
            wVeh.locked = !wVeh.locked;
            if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
            VL.addChatMessage(`${VL.player.name} ${wVeh.locked ? 'закрыл(а)' : 'открыл(а)'} ${wVeh.name} дистанционно.`, '#d8b4fe');
            renderGarageModal();
          } else if (act === 'engine') {
            if (!wVeh) return VL.addChatMessage('[Гараж] Сначала заспавните автомобиль на улицу!', '#f59e0b');
            wVeh.engineOn = !wVeh.engineOn;
            if (wVeh.engineOn && VL.soundEngine) VL.soundEngine.playOneShot('engine_start');
            VL.addChatMessage(`${VL.player.name} ${wVeh.engineOn ? 'завёл(а)' : 'заглушил(а)'} ${wVeh.name} с брелока.`, '#d8b4fe');
            renderGarageModal();
          } else if (act === 'sell') {
            const sellPrice = Math.round((gCar.price || 2500000) * 0.65);
            if (wVeh) {
              if (VL.player.inVehicle === wVeh) VL.player.inVehicle = null;
              const wIdx = worldList.indexOf(wVeh);
              if (wIdx !== -1) worldList.splice(wIdx, 1);
            }
            garage.splice(idx, 1);
            savePersonalGarage();
            if (typeof VL.saveWorldVehicles === 'function') VL.saveWorldVehicles();
            VL.player.cash = (VL.player.cash || 0) + sellPrice;
            VL.addChatMessage(`[Гараж] Вы продали «${gCar.name}» государству за ${sellPrice.toLocaleString('ru-RU')} ₽.`, '#4ade80');
            renderGarageModal();
          }
        };
      });
    }

    garageOverlay.addEventListener('click', (e) => { if (e.target === garageOverlay) closeGarageModal(); });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && garageOpen) { e.stopImmediatePropagation(); closeGarageModal(); }
    }, true);
    // 6. ИНТЕГРАЦИЯ «МОЙ ГАРАЖ» В РАДИАЛЬНОЕ МЕНЮ (К) И ПРОВЕРКА ЗАМКА ДВЕРЕЙ ПРИ ПОСАДКЕ НА F
    if (VL.radial && Array.isArray(VL.radial.rootSectors)) {
      VL.radial.rootSectors.push({
        id: 'my_garage',
        label: 'Мой гараж',
        grad: ['#0ea5e9', '#1d4ed8'],
        svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7L5 12v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
        action: () => VL.openGarageModal()
      });
    }

    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('garage', {
        args: [],
        suggestions: () => [],
        desc: 'Открыть личный гараж (спавн, респавн, ПТС, замок, запуск, продажа)',
        exec: () => VL.openGarageModal()
      });
    }

    // Проверка центрального замка при попытке сесть в чужой или закрытый автомобиль на F
    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.code !== 'KeyF' || VL.isInputBlocked()) return;
      if (VL.player && !VL.player.inVehicle) {
        const nearVeh = (VL.fractionVehicles || []).find(v => Math.hypot(v.x - VL.player.x, v.y - VL.player.y) < 110);
        if (nearVeh && nearVeh.locked) {
          e.stopImmediatePropagation();
          VL.addChatMessage(`[Авто] Двери автомобиля «${nearVeh.name}» заблокированы! Откройте их в «Мой гараж».`, '#f59e0b');
        }
      }
    }, true);
  });
})();
