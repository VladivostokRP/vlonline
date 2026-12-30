(function () {
  'use strict';

  VL.registerModule('crmp_part4_patrol_dispatch_and_rp_library', function (VL) {
    const PATROL_ZONES = {
      'центр': { minX: -200, maxX: 900, label: 'Центральный район' },
      'набережн': { minX: -650, maxX: 650, label: 'Спортивная набережная' },
      'речк': { minX: 1400, maxX: 2500, label: 'Район Вторая Речка' },
      'порт': { minX: -2400, maxX: -1200, label: 'Морской порт' },
      'артем': { minX: 2700, maxX: 3900, label: 'г. Артём' }
    };

    const activeDispatchCalls = [
      { id: 101, type: 'mvd', title: 'Нарушение общественного порядка на Набережной', x: 180, y: 245 },
      { id: 102, type: 'ems', title: 'Гражданину стало плохо у причала (103)', x: -320, y: 245 },
      { id: 103, type: 'fsb', title: 'Подозрительный автомобиль без номеров в Центре', x: 540, y: 245 }
    ];
    let nextCallNum = 104;

    function getFracId(npc) {
      return npc ? (npc.fractionId || (npc.fraction && npc.fraction.id) || null) : null;
    }

    function getRankNum(npc) {
      return npc ? Number(npc.fractionRank || npc.rankLevel || npc.rank || 0) : 0;
    }

    // 1. Обработчик автопатрулирования, парного патруля по жетону/имени и вызовов диспетчера
    VL.handlePatrolAndDispatchOrder = function (bot, rawOrder, reply) {
      const low = rawOrder.toLowerCase();
      const bFrac = getFracId(bot);

      // А. Завершить патруль
      if (low.includes('закончить патрул') || low.includes('окончить патрул') || low.includes('вернись на базу')) {
        if (bot.inVehicle) {
          bot.inVehicle.aiPatrolZone = null;
          bot.inVehicle.aiDriver = null;
          bot.y = bot.inVehicle.y + 32;
          bot.inVehicle = null;
        }
        bot.aiMode = 'hold';
        reply('Принял! Завершаем патрулирование, возвращаемся в расположение.', '#4ade80');
        return true;
      }

      // Б. Направляйся на вызов номер [№]
      if (low.includes('вызов')) {
        const numMatch = rawOrder.match(/\b(\d{2,4})\b/);
        const callId = numMatch ? parseInt(numMatch[1], 10) : (activeDispatchCalls[0] && activeDispatchCalls[0].id);
        const callObj = activeDispatchCalls.find(c => c.id === callId) || activeDispatchCalls[0];
        if (!callObj) {
          reply('Активных вызовов от диспетчера сейчас нет.', '#94a3b8');
          return true;
        }
        const veh = bot.inVehicle || (VL.fractionVehicles || []).find(v => !v.aiDriver && Math.hypot(v.x - bot.x, v.y - bot.y) < 420);
        if (veh) {
          bot.inVehicle = veh;
          bot.seatIndex = 0;
          veh.engineOn = true;
          veh.lightbarOn = true;
          veh.aiDriver = bot;
          veh.aiNavTarget = { x: callObj.x, y: callObj.y, label: `Вызов №${callObj.id}: ${callObj.title}` };
          reply(`Принял вызов №${callObj.id}! Включаю спецсигналы, выдвигаемся на точку!`, '#38bdf8');
        } else {
          bot.aiMode = 'goto_point';
          bot.targetPoint = { x: callObj.x, y: 150, label: `Вызов №${callObj.id}` };
          reply(`Выдвигаюсь пешим порядком на вызов №${callObj.id} (${callObj.title})!`, '#38bdf8');
        }
        return true;
      }

      // В. Начинай патрулирование (в машине по району / с напарником по жетону ID или имени)
      if (low.includes('патрул')) {
        if (!bFrac) { reply('Я гражданский, у меня нет допуска к патрулированию!', '#ef4444'); return true; }

        let zone = PATROL_ZONES['набережн'];
        for (const k in PATROL_ZONES) { if (low.includes(k)) { zone = PATROL_ZONES[k]; break; } }

        // Поиск напарника по жетону (ID) или имени/фамилии
        let partner = null;
        const badgeM = rawOrder.match(/(?:жетон\w*|id)\s*(\d+)/i);
        if (badgeM && typeof VL.findNpcByQuery === 'function') {
          partner = VL.findNpcByQuery(badgeM[1]);
        } else if (low.includes(' с ')) {
          const afterWith = rawOrder.split(/\s+с\s+/i)[1] || '';
          const w1 = afterWith.replace(/[,!.?]/g, ' ').split(/\s+/)[0];
          if (w1 && typeof VL.findNpcByQuery === 'function') partner = VL.findNpcByQuery(w1);
        }

        const inCar = low.includes('машин') || low.includes('карет') || low.includes('автозак') || low.includes('фургон') || !!partner || !low.includes('пеш');
        if (inCar) {
          const veh = bot.inVehicle || (VL.fractionVehicles || []).find(v => !v.aiDriver && Math.hypot(v.x - bot.x, v.y - bot.y) < 450);
          if (!veh) {
            bot.aiMode = 'patrol';
            bot.patrolDir = 1;
            reply(`Свободной служебной машины рядом нет — заступаю в пеший патруль (${zone.label})!`, '#f59e0b');
            return true;
          }
          bot.inVehicle = veh;
          bot.seatIndex = 0;
          veh.engineOn = true;
          veh.lightsMode = 1;
          veh.aiDriver = bot;
          veh.aiPatrolZone = { minX: zone.minX, maxX: zone.maxX, dir: 1, label: zone.label, reportTimer: 18 };

          if (partner && partner !== bot && partner !== VL.player) {
            partner.inVehicle = veh;
            partner.seatIndex = 1;
            reply(`Выезжаем в парный автопатруль (${zone.label}) с напарником ${partner.name} [Жетон №${partner.id}]!`, '#4ade80');
          } else {
            reply(`Заступил(а) в автомобильный патруль по сектору: ${zone.label}!`, '#4ade80');
          }
        } else {
          bot.aiMode = 'patrol';
          bot.patrolDir = 1;
          reply(`Заступаю в пеший патруль по сектору: ${zone.label}.`, '#4ade80');
        }
        return true;
      }

      return false;
    };

    // 2. Генератор вызовов диспетчера + движение патрульных машин по районам
    let callSpawnTimer = 28;

    VL.on('update', (dt) => {
      callSpawnTimer -= dt;
      if (callSpawnTimer <= 0) {
        callSpawnTimer = 45 + Math.random() * 25;
        const templates = [
          { type: 'mvd', title: 'Драка на Спортивной набережной', x: (VL.player ? VL.player.x : 0) + (Math.random() - 0.5) * 900 },
          { type: 'ems', title: 'ДТП с пострадавшим на проспекте (103)', x: (VL.player ? VL.player.x : 0) + (Math.random() - 0.5) * 900 },
          { type: 'fsb', title: 'Сигнал о перевозке нелегального груза в Порту', x: -1650 }
        ];
        const tpl = templates[Math.floor(Math.random() * templates.length)];
        const cId = nextCallNum++;
        activeDispatchCalls.push({ id: cId, type: tpl.type, title: tpl.title, x: tpl.x, y: 245 });
        if (activeDispatchCalls.length > 5) activeDispatchCalls.shift();
        if (typeof VL.addChatMessage === 'function' && getFracId(VL.player)) {
          VL.addChatMessage(`[Диспетчер] Поступил вызов №${cId}: ${tpl.title}. (Приказ: «[Имя], направляйся на вызов номер ${cId}»)`, '#38bdf8');
        }
      }

      const cars = VL.fractionVehicles || [];
      for (let i = 0; i < cars.length; i++) {
        const v = cars[i];
        if (!v || !v.aiDriver || !v.aiPatrolZone || !v.engineOn) continue;
        const z = v.aiPatrolZone;
        if (v.x >= z.maxX) z.dir = -1;
        else if (v.x <= z.minX) z.dir = 1;

        const targetLaneY = z.dir > 0 ? 530 : 330;
        v.vx += (z.dir * 165 - (v.vx || 0)) * Math.min(1, dt * 2.5);
        v.vy = (targetLaneY - v.y) * Math.min(1, dt * 3);
        v.dir = z.dir;

        z.reportTimer -= dt;
        if (z.reportTimer <= 0) {
          z.reportTimer = 32;
          if (typeof VL.addChatMessage === 'function') {
            VL.addChatMessage(`[R] ${v.aiDriver.name}: Докладываю — патрулирую ${z.label}, обстановка спокойная.`, '#4ade80');
          }
        }
      }

      const npcs = VL.npcs || [];
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (!n || n.inVehicle) continue;
        if (n.aiMode === 'patrol') {
          n.x += (n.patrolDir || 1) * 52 * dt;
          n.facing = (n.patrolDir || 1) < 0 ? 'left' : 'right';
          n.walkCycle = (n.walkCycle || 0) + dt * 7;
          if (VL.player && Math.abs(n.x - VL.player.x) > 700) n.patrolDir = n.x > VL.player.x ? -1 : 1;
        } else if (n.aiMode === 'goto_point' && n.targetPoint) {
          const dx = n.targetPoint.x - n.x, dy = n.targetPoint.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 25) {
            n.x += (dx / dist) * 90 * dt; n.y += (dy / dist) * 90 * dt;
            n.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
            n.walkCycle = (n.walkCycle || 0) + dt * 9;
          } else {
            n.aiMode = 'hold';
            VL.addChatMessage(`[R] ${n.name}: Прибыл на место (${n.targetPoint.label}), приступаю к работе!`, '#4ade80');
            n.targetPoint = null;
          }
        }
      }
    });
    // 3. Биндер на русскую клавишу «С» (KeyC) с сохранением в localStorage и горячими клавишами Alt+1..9
    const BINDER_KEY = 'vl_crmp_user_binds_v1';
    let savedBinds = [];
    try {
      savedBinds = JSON.parse(localStorage.getItem(BINDER_KEY) || 'null') || [
        { label: 'Построение состава', cmd: '/r Состав, в строй!' },
        { label: 'Автопатруль Центра', cmd: '/fp Морозов, начинай патрулирование в машине по Центру' },
        { label: 'Вызов МВД в Пра-во', cmd: '/d [МВД] Пришлите наряд в здание Правительства на первый этаж' },
        { label: 'Показать удостоверение', cmd: '/fp Морозов, покажи удостоверение' }
      ];
    } catch (_) { savedBinds = []; }

    function saveBindsToDisk() {
      try { localStorage.setItem(BINDER_KEY, JSON.stringify(savedBinds)); } catch (_) {}
    }

    function executeBindCommand(cmdText) {
      if (!cmdText) return;
      const trimmed = cmdText.trim();
      const noSlash = trimmed.startsWith('/') ? trimmed.slice(1).trim() : trimmed;
      const low = noSlash.toLowerCase();

      if (low.startsWith('fp ')) {
        const body = noSlash.slice(3).trim();
        const w1 = body.replace(/[,!.?]/g, ' ').split(/\s+/)[0];
        const bot = typeof VL.findNpcByQuery === 'function' ? VL.findNpcByQuery(w1) : null;
        if (bot && typeof VL.executeUniversalBotCommand === 'function') VL.executeUniversalBotCommand(bot, body, 'ic');
        return;
      }
      if (low.startsWith('r ')) {
        const body = noSlash.slice(2).trim();
        VL.addChatMessage(`[R] ${VL.player ? VL.player.name : 'Лидер'}: ${body}`, '#4ade80');
        const myF = getFracId(VL.player);
        const mates = (VL.npcs || []).filter(n => n && getFracId(n) === myF);
        const w1 = body.replace(/[,!.?]/g, ' ').split(/\s+/)[0];
        if (w1.toLowerCase() === 'состав' || w1.toLowerCase() === 'все') {
          mates.forEach(m => VL.executeUniversalBotCommand(m, body, 'r'));
        } else {
          const target = (typeof VL.findNpcByQuery === 'function' && VL.findNpcByQuery(w1)) || mates[0];
          if (target && typeof VL.executeUniversalBotCommand === 'function') VL.executeUniversalBotCommand(target, body, 'r');
        }
        return;
      }
      if (low.startsWith('d ')) {
        const body = noSlash.slice(2).trim();
        VL.addChatMessage(`[D] ${VL.player ? VL.player.name : 'Лидер'}: ${body}`, '#38bdf8');
        const tagM = body.match(/\[([^\]]+)\]/);
        if (tagM) {
          setTimeout(() => VL.addChatMessage(`[D] [${tagM[1]}] - Пришлём / На связи! Конец связи.`, '#38bdf8'), 600);
        }
        return;
      }
      if (typeof VL.runSyncedCommand === 'function' && VL.runSyncedCommand(noSlash)) return;
      VL.addChatMessage(`${VL.player ? VL.player.name : 'Игрок'}: ${trimmed}`, '#e2e8f0');
    }

    const binderBox = document.createElement('div');
    binderBox.style.cssText = 'position:fixed;right:18px;top:50%;transform:translateY(-50%);z-index:106;width:330px;max-height:78vh;overflow-y:auto;padding:14px;border-radius:16px;background:rgba(10,14,24,0.97);border:1px solid #38bdf8;box-shadow:0 20px 55px rgba(0,0,0,0.9);color:#f8fafc;font-family:sans-serif;display:none;flex-direction:column;gap:8px;';
    document.body.appendChild(binderBox);

    function renderBinderUI() {
      const itemsHtml = savedBinds.map((b, idx) => `
        <div style="display:flex;align-items:center;gap:6px;background:rgba(30,41,59,0.75);padding:7px 9px;border-radius:10px;border:1px solid rgba(255,255,255,0.1);">
          <button data-run="${idx}" style="flex:1;text-align:left;background:none;border:none;color:#f8fafc;cursor:pointer;font-size:11px;">
            <div style="font-weight:900;color:#38bdf8;">[Alt+${idx + 1}] ${b.label}</div>
            <div style="font-size:10px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:210px;">${b.cmd}</div>
          </button>
          <button data-del="${idx}" style="background:none;border:none;color:#ef4444;font-weight:900;cursor:pointer;font-size:13px;">✕</button>
        </div>
      `).join('');

      binderBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;font-weight:900;color:#38bdf8;">⌨️ БИНДЕР РП-КОМАНД [Клавиша С]</span>
          <button id="vl-bind-close" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">${itemsHtml || '<div style="font-size:11px;color:#64748b;">Список биндов пуст</div>'}</div>
        <div style="border-top:1px solid rgba(255,255,255,0.12);padding-top:8px;display:flex;flex-direction:column;gap:6px;">
          <input id="vl-bind-name" type="text" placeholder="Название кнопки (напр. Вызов наряда)" style="padding:7px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#fff;font-size:11px;" />
          <input id="vl-bind-cmd" type="text" placeholder="Команда или фраза (/fp, /r, /d...)" style="padding:7px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#fff;font-size:11px;" />
          <button id="vl-bind-add" style="padding:8px;border-radius:9px;border:none;background:#2563eb;color:#fff;font-weight:900;font-size:11px;cursor:pointer;">+ ДОБАВИТЬ В БИНДЕР</button>
        </div>
      `;

      document.getElementById('vl-bind-close').onclick = () => { binderBox.style.display = 'none'; };
      binderBox.querySelectorAll('[data-run]').forEach(btn => {
        btn.onclick = () => { executeBindCommand(savedBinds[parseInt(btn.dataset.run, 10)].cmd); };
      });
      binderBox.querySelectorAll('[data-del]').forEach(btn => {
        btn.onclick = () => { savedBinds.splice(parseInt(btn.dataset.del, 10), 1); saveBindsToDisk(); renderBinderUI(); };
      });
      document.getElementById('vl-bind-add').onclick = () => {
        const lbl = document.getElementById('vl-bind-name').value.trim();
        const cm = document.getElementById('vl-bind-cmd').value.trim();
        if (lbl && cm) { savedBinds.push({ label: lbl, cmd: cm }); saveBindsToDisk(); renderBinderUI(); }
      };
    }

    VL.toggleBinderWindow = function () {
      if (binderBox.style.display === 'flex') binderBox.style.display = 'none';
      else { renderBinderUI(); binderBox.style.display = 'flex'; }
    };

    window.addEventListener('keydown', (e) => {
      if (VL.isInputBlocked()) return;
      if (!e.repeat && e.code === 'KeyC' && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        VL.toggleBinderWindow();
      } else if (e.altKey && e.code.startsWith('Digit')) {
        const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
        if (savedBinds[idx]) { e.preventDefault(); executeBindCommand(savedBinds[idx].cmd); }
      }
    });

    // 4. Гарантированные команды чата (работают и со слэшем /, и в режиме кнопки «Команда» без слэша)
    VL.runSyncedCommand = function (rawNoSlash) {
      const parts = rawNoSlash.trim().split(/\s+/);
      const cmd = (parts[0] || '').toLowerCase();
      const args = parts.slice(1);

      if (cmd === 'setfrac') {
        const npc = typeof VL.findNpcByQuery === 'function' ? VL.findNpcByQuery(args[0]) : null;
        if (!npc) { VL.addChatMessage('[Команды] Использование: setfrac [Имя/ID] [mvd|fsb|fsin|army|ems|gov|trk|civil] [ранг 1..10]', '#38bdf8'); return true; }
        const fId = (args[1] || '').toLowerCase();
        const rk = parseInt(args[2], 10) || 1;
        if (typeof VL.syncBotToTablet === 'function') VL.syncBotToTablet(npc, fId, rk);
        VL.addChatMessage(`[Фракции] ${npc.name} [ID ${npc.id}] назначен в «${fId.toUpperCase()}» на ${rk} ранг.`, '#4ade80');
        return true;
      }

      if (cmd === 'setrank') {
        const npc = typeof VL.findNpcByQuery === 'function' ? VL.findNpcByQuery(args[0]) : null;
        const rk = Math.max(1, Math.min(10, parseInt(args[1], 10) || 1));
        if (!npc || !getFracId(npc)) { VL.addChatMessage('[Команды] Использование: setrank [Имя/ID] [ранг 1..10]', '#38bdf8'); return true; }
        if (typeof VL.syncBotToTablet === 'function') VL.syncBotToTablet(npc, getFracId(npc), rk);
        VL.addChatMessage(`[Фракции] Сотруднику ${npc.name} установлен ${rk} ранг.`, '#4ade80');
        return true;
      }

      if (cmd === 'traffic' || cmd === 'трафик') {
        const prof = VL.getCurrentTrafficProfile();
        const val = parseInt(args[0], 10);
        if (isNaN(val) || val < 0 || val > 30) { VL.addChatMessage(`[Трафик] Текущая плотность: ${prof.maxCars}. Введите: traffic [0..30]`, '#38bdf8'); return true; }
        prof.maxCars = val;
        while (VL.trafficVehicles.length > val) VL.trafficVehicles.pop();
        VL.addChatMessage(`[Трафик] Плотность машин установлена на ${val} авто.`, '#4ade80');
        return true;
      }

      if (cmd === 'peds' || cmd === 'пешеходы') {
        const prof = VL.getCurrentTrafficProfile();
        const val = parseInt(args[0], 10);
        if (isNaN(val) || val < 0 || val > 40) { VL.addChatMessage(`[Жители] Текущая плотность: ${prof.maxPeds}. Введите: peds [0..40]`, '#38bdf8'); return true; }
        prof.maxPeds = val;
        VL.addChatMessage(`[Жители] Плотность пешеходов установлена на ${val} чел.`, '#4ade80');
        return true;
      }

      if (cmd === 'mask' || cmd === 'маска') {
        if (VL.player) {
          VL.player.hasMask = !VL.player.hasMask;
          VL.addChatMessage(VL.player.hasMask ? `[РП] Вы надели маску (Гражданин [ID ${VL.player.id || 1}]).` : '[РП] Вы сняли маску.', '#38bdf8');
        }
        return true;
      }

      if (cmd === 'stopcar') {
        if (args[0] && typeof VL.triggerMegaphoneStopById === 'function') VL.triggerMegaphoneStopById(args[0]);
        else if (typeof VL.openMegaphoneStopModal === 'function') VL.openMegaphoneStopModal();
        return true;
      }

      if (cmd === 'rphelp') {
        VL.openRpHelpWindow(args[0]);
        return true;
      }

      return false;
    };

    // 5. Интерактивный справочник /rphelp по всем 7 фракциям (вставка любой команды в 1 клик)
    const helpModal = document.createElement('div');
    helpModal.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:107;width:460px;max-height:80vh;overflow-y:auto;padding:16px;border-radius:16px;background:rgba(10,14,24,0.98);border:1px solid #facc15;box-shadow:0 24px 60px rgba(0,0,0,0.92);color:#fff;font-family:sans-serif;display:none;flex-direction:column;gap:8px;';
    document.body.appendChild(helpModal);

    VL.openRpHelpWindow = function (fracArg) {
      const f = (fracArg || getFracId(VL.player) || 'mvd').toLowerCase();
      const samples = [
        '/fp [Имя/ID], прими [Имя/ID] во фракцию',
        '/fp [Имя/ID], повысь [Имя/ID] на 5 ранг',
        '/fp [Имя/ID], выдай погоны [Имя/ID]',
        '/fp [Имя/ID], смени форму [Имя/ID]',
        '/fp [Имя/ID], смени тег [Имя/ID] на ОМОН',
        '/fp [Имя/ID], выдай выговор [Имя/ID] за нарушение устава',
        '/fp [Имя/ID], покажи удостоверение (3D-бланк на экране)',
        '/fp [Имя/ID], начинай патрулирование в машине по Центру',
        '/fp [Имя/ID], начинай патрулирование с жетоном [ID]',
        '/fp [Имя/ID], направляйся на вызов номер 101',
        '/fp [Имя/ID], вези в Правительство / Участок МВД / Больницу / ФСБ',
        '/fp [Имя/ID], обыщи гражданина [Имя/ID] / осмотри багажник',
        '/fp [Имя/ID], арестуй [Имя/ID] в КПЗ / вылечи [Имя/ID]',
        '/r Состав, в строй! (работает через рацию на любом расстоянии)',
        '/d [МВД] Пришлите наряд в здание Правительства на первый этаж'
      ];
      helpModal.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:13px;font-weight:900;color:#facc15;">📖 СПРАВОЧНИК РП-КОМАНД (${f.toUpperCase()})</span>
          <button id="vl-help-x" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:11px;color:#cbd5e1;">Все приказы работают через <b>/fp</b>, обычный чат и рацию <b>/r</b>. Клавиша <b>С</b> открывает Биндер.</div>
        ${samples.map(s => `<div style="padding:6px 8px;border-radius:8px;background:rgba(30,41,59,0.7);font-size:11px;color:#e2e8f0;">${s}</div>`).join('')}
      `;
      helpModal.style.display = 'flex';
      document.getElementById('vl-help-x').onclick = () => { helpModal.style.display = 'none'; };
    };
  });
})();
