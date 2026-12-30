(function () {
  'use strict';

  VL.registerModule('crmp_part3_universal_bot_ai', function (VL) {
    const FRAC_TITLES = {
      mvd: 'МВД России', fsb: 'ФСБ России', fsin: 'ФСИН России',
      army: 'Армия ВС РФ', ems: 'Минздрав СМП', gov: 'Правительство', trk: 'ТРК Владивосток'
    };

    const NAV_LOCATIONS = {
      'участок': { x: -450, y: 230, label: 'Участок МВД / ППС' },
      'мвд': { x: -450, y: 230, label: 'Участок МВД' },
      'фсб': { x: 650, y: 230, label: 'Управление ФСБ России' },
      'правительств': { x: 1450, y: 230, label: 'Здание Правительства' },
      'больниц': { x: -1350, y: 230, label: 'Городская больница (ЦГБ / СМП)' },
      'цгб': { x: -1350, y: 230, label: 'Городская больница (ЦГБ)' },
      'фсин': { x: 2350, y: 230, label: 'Управление ФСИН / ИК' },
      'военн': { x: -2350, y: 230, label: 'Военная часть (ВС РФ)' },
      'вч': { x: -2350, y: 230, label: 'Военная часть (ВС РФ)' },
      'трк': { x: 950, y: 230, label: 'Телецентр ТРК Владивосток' },
      'набережн': { x: 0, y: 230, label: 'Спортивная набережная' },
      'центр': { x: 350, y: 230, label: 'Центр Владивостока' },
      'порт': { x: -1850, y: 230, label: 'Морской торговый порт' },
      'речк': { x: 1950, y: 230, label: 'Район Вторая Речка' },
      'артем': { x: 3200, y: 230, label: 'г. Артём' }
    };
    VL.NAV_LOCATIONS = NAV_LOCATIONS;

    function getRealRank(npc) {
      if (!npc) return 0;
      return Number(npc.fractionRank || npc.rankLevel || npc.rank || (npc.fraction && npc.fraction.rank) || 0);
    }

    function getRealFrac(npc) {
      if (!npc) return null;
      return npc.fractionId || (npc.fraction && npc.fraction.id) || null;
    }

    VL.getRealRank = getRealRank;
    VL.getRealFrac = getRealFrac;

    // Проверка настраиваемых прав из «Меню лидера» в планшете организации
    function hasLeaderAccess(bot, permKey, fallbackMinRank) {
      const bFrac = getRealFrac(bot);
      const bRank = getRealRank(bot);
      if (!bFrac || bRank <= 0) return false;
      if (bRank >= 10) return true;

      const perms = (VL.fractionPermissions && VL.fractionPermissions[bFrac])
        || (VL.leaderPermissions && VL.leaderPermissions[bFrac])
        || (VL.orgSettings && VL.orgSettings[bFrac] && VL.orgSettings[bFrac].permissions);

      if (perms && perms[permKey] !== undefined) {
        if (typeof perms[permKey] === 'number') return bRank >= perms[permKey];
        if (Array.isArray(perms[permKey])) return perms[permKey].includes(bRank);
        return !!perms[permKey];
      }
      return bRank >= fallbackMinRank;
    }

    function syncBotToTablet(npc, fracId, rankNum, tagStr) {
      const r = Math.max(1, Math.min(10, rankNum));
      if (!fracId || !FRAC_TITLES[fracId]) {
        npc.fractionId = null; npc.fraction = null; npc.rank = 0; npc.fractionRank = 0; npc.rankLevel = 0;
        npc.warns = 0; npc.departmentTag = ''; npc.roleLabel = 'Гражданин'; npc.activeUniform = null;
        if (npc.customStyle) {
          npc.customStyle.topColor = npc.isFemale ? '#e11d48' : '#1d4ed8';
          npc.customStyle.pantsColor = '#0f172a';
          npc.customStyle.hat = 'none';
        }
        return;
      }
      npc.fractionId = fracId;
      npc.fraction = { id: fracId, name: FRAC_TITLES[fracId], rank: r };
      npc.rank = r;
      npc.fractionRank = r;
      npc.rankLevel = r;
      if (tagStr !== undefined) npc.departmentTag = tagStr;
      const tagPart = npc.departmentTag ? ` [${npc.departmentTag}]` : '';
      const warnPart = (npc.warns || 0) > 0 ? ` • Выговоры: ${npc.warns}/3` : '';
      npc.roleLabel = `${FRAC_TITLES[fracId]}${tagPart} [${r} ранг${warnPart}]`;

      const cat = (VL.fractionUniformCatalog && VL.fractionUniformCatalog[fracId]) || [];
      const suitable = cat.filter(u => !!u.isFemale === !!npc.isFemale);
      const list = suitable.length ? suitable : cat;
      let chosen = list[0] || null;
      if (r >= 8 && list.length > 1) {
        chosen = list.find(u => u.id.includes('parade') || u.id.includes('chief') || u.id.includes('office')) || list[list.length - 1];
      }
      if (chosen && typeof VL.applyUniformToEntity === 'function') VL.applyUniformToEntity(npc, chosen);
    }
    VL.syncBotToTablet = syncBotToTablet;

    // 1. 3D-документы на экране с анимацией переворота
    const docStyle = document.createElement('style');
    docStyle.textContent = `
      @keyframes vlDocFlipIn {
        0% { opacity: 0; transform: translate(-50%, -50%) perspective(950px) rotateY(-58deg) scale(0.84); }
        100% { opacity: 1; transform: translate(-50%, -50%) perspective(950px) rotateY(0deg) scale(1); }
      }
      #vl-3d-doc-card {
        position: fixed; left: 50%; top: 45%; z-index: 105; width: 380px; padding: 18px;
        border-radius: 16px; background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #090d16 100%);
        border: 2px solid #facc15; box-shadow: 0 28px 65px rgba(0,0,0,0.92), inset 0 0 25px rgba(250,204,21,0.14);
        color: #f8fafc; font-family: "Segoe UI", Roboto, sans-serif; display: none;
        animation: vlDocFlipIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
    `;
    document.head.appendChild(docStyle);

    const docCard = document.createElement('div');
    docCard.id = 'vl-3d-doc-card';
    document.body.appendChild(docCard);

    VL.show3DDocumentCard = function (npc, docType = 'passport') {
      if (!npc) return;
      npc.showDocTimer = 2.6;
      const fId = getRealFrac(npc);
      const rk = getRealRank(npc);
      const docs = npc.documents || { passport: '25 26 № 482910, г. Владивосток', license: '25 АА 774120 (Кат. B)', sts: '25 ТХ 991024', osago: 'ХХХ 0419283746' };
      const isServiceId = (docType === 'id' || docType === 'badge') && fId;
      const headerTitle = isServiceId ? `СЛУЖЕБНОЕ УДОСТОВЕРЕНИЕ • ${FRAC_TITLES[fId].toUpperCase()}` : 'ПАСПОРТ ГРАЖДАНИНА РОССИЙСКОЙ ФЕДЕРАЦИИ';
      const accent = isServiceId ? '#38bdf8' : '#ef4444';

      docCard.style.borderColor = accent;
      docCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.15);padding-bottom:8px;margin-bottom:12px;">
          <span style="font-size:10px;font-weight:900;letter-spacing:0.8px;color:${accent};">${headerTitle}</span>
          <button id="vl-doc-close" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;gap:14px;align-items:center;">
          <div style="width:68px;height:84px;border-radius:10px;background:linear-gradient(180deg,#334155,#0f172a);border:1px solid rgba(255,255,255,0.25);display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;">
            <span style="font-size:30px;">${npc.isFemale ? '👩' : '👨'}</span>
            <span style="font-size:9px;font-weight:800;color:#94a3b8;margin-top:4px;">ID ${npc.id}</span>
          </div>
          <div style="font-size:11.5px;line-height:1.55;flex:1;">
            <div><span style="color:#94a3b8;">ФИО:</span> <b>${npc.name}</b></div>
            ${isServiceId
              ? `<div><span style="color:#94a3b8;">Ведомство:</span> <b>${FRAC_TITLES[fId]}</b></div>
                 <div><span style="color:#94a3b8;">Звание / Отдел:</span> <b>${rk} ранг (${npc.departmentTag || 'Базовый'})</b></div>
                 <div><span style="color:#94a3b8;">Выговоры:</span> <b>${npc.warns || 0}/3</b></div>`
              : `<div><span style="color:#94a3b8;">Паспорт:</span> <b>${docs.passport}</b></div>
                 <div><span style="color:#94a3b8;">Вод. удостоверение:</span> <b>${docs.license}</b></div>
                 <div><span style="color:#94a3b8;">Полис ОСАГО:</span> <b>${docs.osago}</b></div>`
            }
          </div>
        </div>
        <div style="margin-top:12px;padding-top:8px;border-top:1px dashed rgba(255,255,255,0.16);display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#94a3b8;">
          <span>Приморский край • Владивосток</span>
          <span style="padding:2px 8px;border-radius:99px;border:1px solid ${accent};color:${accent};font-weight:900;">ДЕЙСТВИТЕЛЕН</span>
        </div>
      `;
      docCard.style.display = 'block';
      document.getElementById('vl-doc-close').onclick = () => { docCard.style.display = 'none'; };
    };
    // 2. Поиск ботов и выполнение всех приказов в реальном времени
    const activeBotTasks = [];

    function findBotSmart(query, exclude = null) {
      if (!query) return null;
      const q = String(query).trim().toLowerCase().replace(/[^а-яёa-z0-9\s]/gi, '');
      if (!q || q.length < 2) return null;
      const npcs = VL.npcs || [];
      const numId = parseInt(q, 10);
      if (!isNaN(numId)) {
        const byId = npcs.find(n => n && n !== exclude && n.id === numId);
        if (byId) return byId;
      }
      let best = null, bestScore = 0;
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (!n || n === exclude || !n.name) continue;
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
    }

    function extractSecondPerson(raw, executor) {
      const words = raw.replace(/[,!.?:;"«»]/g, ' ').split(/\s+/);
      for (let i = 1; i < words.length; i++) {
        const cand = findBotSmart(words[i], executor);
        if (cand && cand !== VL.player) return cand;
      }
      return null;
    }

    VL.executeUniversalBotCommand = function (bot, rawOrder, channel = 'ic') {
      if (!bot || !rawOrder) return;
      const low = rawOrder.toLowerCase();
      const p = VL.player;
      const bFrac = getRealFrac(bot);
      const bRank = getRealRank(bot);
      const speaker = bot.hasMask ? `Гражданин [ID ${bot.id}]` : bot.name;

      const reply = (text, color = '#e2e8f0') => {
        if (typeof VL.addChatMessage !== 'function') return;
        if (channel === 'r') VL.addChatMessage(`[R] ${speaker} [${bRank} ранг]: ${text}`, '#4ade80');
        else if (bot.hasMask) VL.addChatMessage(`${speaker} - ${text}`, color);
        else VL.addChatMessage(`${speaker}: ${text}`, color);
      };

      const target = extractSecondPerson(rawOrder, bot);

      // 1. Патрулирование в машине, напарник по жетону/имени и вызовы диспетчера (Модуль 4)
      if (typeof VL.handlePatrolAndDispatchOrder === 'function' && VL.handlePatrolAndDispatchOrder(bot, rawOrder, reply)) {
        return;
      }

      // 2. Документы с 3D-анимацией на экране
      if (low.includes('документ') || low.includes('паспорт') || low.includes('удостоверен') || low.includes('военн') || low.includes('медкарт') || low.includes('аккредитац')) {
        const isId = (low.includes('удостоверен') || low.includes('военн') || low.includes('аккредитац')) && !!bFrac;
        VL.show3DDocumentCard(bot, isId ? 'id' : 'passport');
        reply(isId ? '*протянул(а) руку и предъявил(а) служебное удостоверение*' : '*достал(а) и раскрыл(а) паспорт на первой странице*', '#38bdf8');
        return;
      }

      // 3. Выдача погон / Смена формы / Смена тега (по доступам Меню лидера)
      if (low.includes('погон') || low.includes('значок')) {
        if (!hasLeaderAccess(bot, 'rank', 8)) { reply('У меня нет доступа в Меню лидера для выдачи погон!', '#f59e0b'); return; }
        const subj = target || bot;
        if (getRealFrac(subj) !== bFrac) { reply('Сотрудник не состоит в нашей организации.', '#ef4444'); return; }
        syncBotToTablet(subj, bFrac, getRealRank(subj));
        reply(`*вручил(а) новые наплечные погоны сотруднику ${subj.name}*`, '#4ade80');
        return;
      }

      if (low.includes('форм')) {
        if (!hasLeaderAccess(bot, 'uniform', 7) && target) { reply('У меня нет доступа менять форму другим сотрудникам!', '#f59e0b'); return; }
        const subj = target || bot;
        const sFrac = getRealFrac(subj);
        const cat = (VL.fractionUniformCatalog && VL.fractionUniformCatalog[sFrac]) || [];
        const suitable = cat.filter(u => !!u.isFemale === !!subj.isFemale);
        const list = suitable.length ? suitable : cat;
        if (list.length) {
          const curIdx = list.findIndex(u => subj.activeUniform && u.id === subj.activeUniform.id);
          const nextU = list[(curIdx + 1) % list.length];
          if (typeof VL.applyUniformToEntity === 'function') VL.applyUniformToEntity(subj, nextU);
          reply(`*выдал(а) комплект «${nextU.name}» для ${subj.name}*`, '#4ade80');
        }
        return;
      }

      if (low.includes('тег') || low.includes('тэг') || low.includes('отдел')) {
        if (!hasLeaderAccess(bot, 'tag', 7)) { reply('У меня нет доступа менять теги и отделы!', '#f59e0b'); return; }
        const subj = target || bot;
        const tagMatch = rawOrder.match(/(?:на|тег|тэг|отдел)\s+([а-яёa-z0-9_-]{2,14})$/i);
        const newTag = tagMatch ? tagMatch[1].toUpperCase() : 'ОПЕРАТИВНЫЙ';
        syncBotToTablet(subj, getRealFrac(subj), getRealRank(subj), newTag);
        reply(`*установил(а) тег [${newTag}] для сотрудника ${subj.name}*`, '#4ade80');
        return;
      }

      // 4. Приём / Повышение / Понижение / Выговор / Увольнение (по доступам Меню лидера)
      if (low.includes('прими') || low.includes('принять')) {
        if (!hasLeaderAccess(bot, 'invite', 8)) { reply('У меня нет доступа принимать сотрудников (проверьте Меню лидера)!', '#f59e0b'); return; }
        if (!target) { reply('Назовите имя, фамилию или ID гражданина.', '#94a3b8'); return; }
        syncBotToTablet(target, bFrac, 1, 'Стажёр');
        reply(`*оформил(а) на службу и выдал(а) форму* ${target.name} принят(а) в «${FRAC_TITLES[bFrac]}»!`, '#4ade80');
        return;
      }

      if (low.includes('повыс') || low.includes('пониз')) {
        const isUp = low.includes('повыс');
        if (!hasLeaderAccess(bot, 'rank', 8)) { reply('У меня нет доступа изменять ранги (проверьте Меню лидера)!', '#f59e0b'); return; }
        if (!target || getRealFrac(target) !== bFrac) { reply('Укажите сотрудника нашей организации.', '#ef4444'); return; }
        const tRank = getRealRank(target);
        if (tRank >= bRank) { reply('Нельзя изменить ранг сотруднику равного или старшего звания!', '#ef4444'); return; }
        const numM = rawOrder.match(/\b([1-9]|10)\b/);
        let nextR = numM ? parseInt(numM[1], 10) : (isUp ? tRank + 1 : tRank - 1);
        nextR = Math.max(1, Math.min(bRank - 1, nextR));
        syncBotToTablet(target, bFrac, nextR);
        reply(`*обновил(а) звание в планшете* ${target.name} теперь ${nextR} ранг!`, '#4ade80');
        return;
      }

      if (low.includes('выговор')) {
        if (!hasLeaderAccess(bot, 'warn', 7)) { reply('У меня нет доступа выдавать/снимать выговоры!', '#f59e0b'); return; }
        if (!target || getRealFrac(target) !== bFrac) { reply('Укажите сотрудника нашей фракции.', '#ef4444'); return; }
        if (low.includes('сним') || low.includes('убер')) {
          target.warns = Math.max(0, (target.warns || 0) - 1);
          syncBotToTablet(target, bFrac, getRealRank(target));
          reply(`Снял(а) выговор с ${target.name} (${target.warns}/3).`, '#4ade80');
        } else {
          target.warns = (target.warns || 0) + 1;
          if (target.warns >= 3) {
            syncBotToTablet(target, null, 0);
            reply(`Выдан 3/3 выговор — ${target.name} автоматически уволен(а)!`, '#ef4444');
          } else {
            syncBotToTablet(target, bFrac, getRealRank(target));
            reply(`Выдал(а) выговор ${target.name} (${target.warns}/3).`, '#f59e0b');
          }
        }
        return;
      }

      if (low.includes('увол')) {
        if (!hasLeaderAccess(bot, 'uninvite', 8)) { reply('У меня нет доступа увольнять сотрудников!', '#f59e0b'); return; }
        if (!target || getRealFrac(target) !== bFrac) { reply('Укажите сотрудника нашей организации.', '#ef4444'); return; }
        if (getRealRank(target) >= bRank) { reply('Нельзя уволить старшего или равного по рангу!', '#ef4444'); return; }
        syncBotToTablet(target, null, 0);
        reply(`*изъял(а) удостоверение и форму* ${target.name} уволен(а)!`, '#ef4444');
        return;
      }

      // 5. Маска, поворот, приветствие, строй, пост, кортеж
      if (low.includes('маск') || low.includes('балаклав')) {
        bot.hasMask = !low.includes('сним');
        reply(bot.hasMask ? '*натянул(а) балаклаву на лицо*' : '*снял(а) балаклаву*');
        return;
      }

      if (low.includes('поверн')) {
        if (low.includes('спин') || low.includes('назад')) bot.facing = 'up';
        else if (low.includes('лев')) bot.facing = 'left';
        else if (low.includes('прав')) bot.facing = 'right';
        else if (p) bot.facing = Math.abs(p.x - bot.x) > Math.abs(p.y - bot.y) ? (p.x < bot.x ? 'left' : 'right') : (p.y < bot.y ? 'up' : 'down');
        bot.aiMode = 'hold';
        reply('Так точно!');
        return;
      }

      if (low.includes('честь') || low.includes('смирно')) {
        bot.saluteTimer = 3.0; bot.aiMode = 'hold';
        reply('Здравия желаю!');
        return;
      }

      if (low.includes('строй') || low.includes('шеренг')) {
        const mates = (VL.npcs || []).filter(n => n && getRealFrac(n) === bFrac);
        bot.aiMode = 'formation';
        bot.formationOffset = (Math.max(0, mates.indexOf(bot)) + 1) * 38;
        reply('Так точно! Встаю в строй!');
        return;
      }

      if (low.includes('пост') || low.includes('охраняй')) {
        bot.aiMode = 'guard';
        reply('Вас понял! Заступаю на охрану поста.');
        return;
      }

      if (low.includes('кортеж') || low.includes('сопровожд')) {
        const secondCar = (VL.fractionVehicles || []).find(v => v !== (p && p.inVehicle) && Math.hypot(v.x - bot.x, v.y - bot.y) < 350);
        if (secondCar) {
          bot.inVehicle = secondCar; bot.seatIndex = 0; secondCar.engineOn = true; secondCar.lightbarOn = true; secondCar.convoyFollowPlayer = true;
          reply('Занял место в машине сопровождения! Держу дистанцию в кортеже.');
        } else {
          bot.aiMode = 'follow';
          reply('Принял! Сопровождаю вас пешим порядком.');
        }
        return;
      }

      // 6. Навигатор («Вези в Участок / Правительство / Больницу / ФСБ / ФСИН / ВЧ / ТРК / Набережную...»)
      if (low.includes('вези') || low.includes('за руль')) {
        const veh = (p && p.inVehicle) || (VL.fractionVehicles || []).find(v => Math.hypot(v.x - bot.x, v.y - bot.y) < 280);
        if (!veh) { reply('Рядом нет служебного автомобиля.'); return; }
        let dest = null;
        for (const key in NAV_LOCATIONS) { if (low.includes(key)) { dest = NAV_LOCATIONS[key]; break; } }
        bot.inVehicle = veh; bot.seatIndex = 0; veh.engineOn = true; veh.aiDriver = bot;
        veh.aiNavTarget = dest || { x: veh.x + (low.includes('налев') ? -1200 : 1200), y: 440, label: 'указанному маршруту' };
        reply(`Принял! Везу по навигатору: ${veh.aiNavTarget.label}.`, '#38bdf8');
        return;
      }

      if (low.includes('сядь') || low.includes('садись') || low.includes('в машину')) {
        const veh = (p && p.inVehicle) || (VL.fractionVehicles || []).find(v => Math.hypot(v.x - bot.x, v.y - bot.y) < 260);
        if (veh) { bot.inVehicle = veh; bot.seatIndex = 1; reply('Занял пассажирское место!'); }
        return;
      }

      if (low.includes('выйди') || low.includes('вылезай')) {
        if (bot.inVehicle) { bot.inVehicle.aiDriver = null; bot.y = bot.inVehicle.y + 34; bot.inVehicle = null; reply('Вышел из автомобиля.'); }
        return;
      }

      // 7. Обыск человека/багажника, задержание/КПЗ, снятие наручников и лечение
      if (low.includes('багажник')) {
        if (!['mvd', 'fsb', 'fsin', 'army'].includes(bFrac)) { reply('Нет полномочий на досмотр транспорта!', '#ef4444'); return; }
        const nearCar = (VL.trafficVehicles || []).concat(VL.fractionVehicles || []).find(c => Math.hypot(c.x - bot.x, c.y - bot.y) < 220);
        if (!nearCar) { reply('Рядом нет автомобиля для осмотра багажника.'); return; }
        activeBotTasks.push({
          bot, target: { x: nearCar.x - (nearCar.dir || 1) * 65, y: nearCar.y }, timer: 2.0,
          onDone: () => {
            const bad = nearCar.driverNpc && nearCar.driverNpc.isCriminal;
            reply(bad ? `*осмотрел(а) багажник ${nearCar.name}* Обнаружен ящик с нелегальным грузом!` : `*осмотрел(а) багажник ${nearCar.name}* Внутри только аптечка и огнетушитель — чисто.`, '#38bdf8');
          }
        });
        return;
      }

      if (low.includes('обыщ') || low.includes('арест') || low.includes('задерж') || low.includes('кпз') || low.includes('наручник')) {
        if (!['mvd', 'fsb', 'fsin', 'army'].includes(bFrac)) { reply('Нет полномочий на обыск и арест по уставу!', '#ef4444'); return; }
        const suspect = target || (VL.npcs || []).find(n => n && n !== bot && Math.hypot(n.x - p.x, n.y - p.y) < 190);
        if (!suspect) { reply('Рядом нет подозреваемого.'); return; }
        const isSearch = low.includes('обыщ');
        activeBotTasks.push({
          bot, target: suspect, timer: 2.0,
          onDone: () => {
            if (isSearch) reply(`*провёл(а) досмотр ${suspect.name}* Найдено: ${(suspect.inventory || ['Паспорт', 'Ключи']).join(', ')}.`, '#38bdf8');
            else { suspect.cuffed = true; suspect.aiMode = 'follow'; reply(`*надел(а) наручники на ${suspect.name}* Конвоирую в КПЗ!`, '#ef4444'); }
          }
        });
        return;
      }

      if (low.includes('отпусти') || low.includes('сними наручник')) {
        const suspect = target || (VL.npcs || []).find(n => n && n.cuffed);
        if (suspect) { suspect.cuffed = false; suspect.aiMode = 'hold'; reply(`*снял(а) наручники с ${suspect.name}*`); }
        return;
      }

      if (low.includes('вылеч') || low.includes('реаним') || low.includes('осмотр')) {
        if (bFrac !== 'ems') { reply('Я не врач — вызовите бригаду СМП!', '#ef4444'); return; }
        const patient = target || p;
        activeBotTasks.push({
          bot, target: patient, timer: 1.8,
          onDone: () => { patient.health = 100; patient.hp = 100; reply(`*оказал(а) медпомощь ${patient.name}* Здоровье восстановлено (100 HP)!`, '#4ade80'); }
        });
        return;
      }

      if (low.includes('стой') || low.includes('замри')) { bot.aiMode = 'hold'; reply('Так точно, стою на месте.'); return; }

      // 8. Любой произвольный РП-приказ в реальном времени
      const cleanTask = rawOrder.replace(/^[^,:\s]+[,:\s]+/, '').trim();
      bot.aiMode = 'follow';
      bot.saluteTimer = 1.4;
      reply(`*приступил(а) к выполнению приказа: «${cleanTask}»* Так точно, выполняю!`, '#38bdf8');
    };

    // 3. Перехват чата, /fp, рации /r (на любом расстоянии!) и волны департамента /d
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'Enter') return;
      const inp = Array.from(document.querySelectorAll('input[type="text"], input:not([type])')).find(el => document.activeElement === el);
      if (!inp) return;
      const raw = (inp.value || '').trim();
      if (!raw) return;

      const noSlash = raw.startsWith('/') ? raw.slice(1).trim() : raw;
      const lowCmd = noSlash.toLowerCase();

      // Команда /fp [Имя/ID] [любой приказ]
      if (lowCmd.startsWith('fp ')) {
        e.stopImmediatePropagation();
        const body = noSlash.slice(3).trim();
        const firstW = body.replace(/[,!.?]/g, ' ').split(/\s+/)[0];
        if (firstW.toLowerCase() === 'состав' || firstW.toLowerCase() === 'все') {
          const myF = getRealFrac(VL.player);
          (VL.npcs || []).filter(n => n && getRealFrac(n) === myF).forEach((m, i) => setTimeout(() => VL.executeUniversalBotCommand(m, body, 'ic'), 200 + i * 160));
        } else {
          const bot = findBotSmart(firstW);
          if (bot) VL.executeUniversalBotCommand(bot, body, 'ic');
          else VL.addChatMessage(`[FP] Сотрудник «${firstW}» не найден.`, '#ef4444');
        }
        inp.value = '';
        return;
      }

      // Фракционная рация /r — сотрудники слышат и выполняют приказ на ЛЮБОМ расстоянии!
      if (lowCmd.startsWith('r ')) {
        const body = noSlash.slice(2).trim();
        const myF = getRealFrac(VL.player);
        if (myF && body) {
          const mates = (VL.npcs || []).filter(n => n && getRealFrac(n) === myF);
          const firstW = body.replace(/[,!.?]/g, ' ').split(/\s+/)[0];
          if (firstW.toLowerCase() === 'состав' || firstW.toLowerCase() === 'все') {
            mates.forEach((m, i) => setTimeout(() => VL.executeUniversalBotCommand(m, body, 'r'), 350 + i * 200));
          } else {
            const targetBot = findBotSmart(firstW) || mates[0];
            if (targetBot) setTimeout(() => VL.executeUniversalBotCommand(targetBot, body, 'r'), 400);
          }
        }
        return;
      }
    }, true);

    const prevAddChat = VL.addChatMessage;
    if (typeof prevAddChat === 'function' && !VL._mod3ChatHooked) {
      VL._mod3ChatHooked = true;
      VL.addChatMessage = function (text, color) {
        let out = text;
        if (typeof text === 'string' && VL.player && text.includes(VL.player.name) && text.includes(':') && !text.startsWith('[')) {
          const body = text.split(':').slice(1).join(':').trim();
          const pId = VL.player.id || 1;
          out = VL.player.hasMask ? `Гражданин [ID ${pId}] - ${body}` : `${VL.player.name}: ${body}`;
          const firstW = body.replace(/[,!.?]/g, ' ').split(/\s+/)[0];
          if (firstW && (firstW.toLowerCase() === 'состав' || firstW.toLowerCase() === 'все')) {
            const myF = getRealFrac(VL.player);
            (VL.npcs || []).filter(n => n && getRealFrac(n) === myF && Math.hypot(n.x - VL.player.x, n.y - VL.player.y) < 480)
              .forEach((m, i) => setTimeout(() => VL.executeUniversalBotCommand(m, body, 'ic'), 250 + i * 180));
          } else if (firstW) {
            const bot = findBotSmart(firstW);
            if (bot && Math.hypot(bot.x - VL.player.x, bot.y - VL.player.y) < 550) {
              setTimeout(() => VL.executeUniversalBotCommand(bot, body, 'ic'), 300);
            }
          }
        }
        prevAddChat.call(this, out, color);
      };
    }

    VL.on('update', (dt) => {
      const p = VL.player;
      for (let i = activeBotTasks.length - 1; i >= 0; i--) {
        const t = activeBotTasks[i];
        if (!t.bot || !t.target) { activeBotTasks.splice(i, 1); continue; }
        const dx = (t.target.x - 26) - t.bot.x, dy = t.target.y - t.bot.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 32) {
          t.bot.x += (dx / dist) * 95 * dt; t.bot.y += (dy / dist) * 95 * dt;
          t.bot.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
          t.bot.walkCycle = (t.bot.walkCycle || 0) + dt * 10;
        } else {
          t.timer -= dt;
          if (t.timer <= 0) { if (t.onDone) t.onDone(); activeBotTasks.splice(i, 1); }
        }
      }

      const npcs = VL.npcs || [];
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (!n || n.inVehicle) continue;
        if (n.aiMode === 'formation' && p) {
          const tx = p.x + (n.formationOffset || 40), ty = p.y;
          const dist = Math.hypot(tx - n.x, ty - n.y);
          if (dist > 8) {
            n.x += ((tx - n.x) / dist) * 90 * dt; n.y += ((ty - n.y) / dist) * 90 * dt;
            n.facing = tx < n.x ? 'left' : 'right'; n.walkCycle = (n.walkCycle || 0) + dt * 9;
          } else n.facing = p.facing || 'down';
        }
      }

      const cars = VL.fractionVehicles || [];
      for (let i = 0; i < cars.length; i++) {
        const v = cars[i];
        if (!v) continue;
        if (v.convoyFollowPlayer && p && p.inVehicle && p.inVehicle !== v) {
          const lead = p.inVehicle;
          v.vx = (lead.x - (lead.dir || 1) * 210 - v.x) * 2.2;
          v.vy = (lead.y - v.y) * 2.5;
          v.x += v.vx * dt; v.y += v.vy * dt;
          if (Math.abs(v.vx) > 10) v.dir = v.vx >= 0 ? 1 : -1;
          v.wheelAngle = (v.wheelAngle || 0) + v.vx * dt * 0.08;
        } else if (v.aiDriver && v.aiNavTarget && v.engineOn) {
          const dx = v.aiNavTarget.x - v.x;
          if (Math.abs(dx) > 45) {
            const dir = dx > 0 ? 1 : -1;
            const laneY = dir > 0 ? 530 : 330;
            v.vx += (dir * 210 - (v.vx || 0)) * Math.min(1, dt * 2.5);
            v.vy = (laneY - v.y) * Math.min(1, dt * 2.5);
          } else {
            v.vx *= 0.85; v.vy = (245 - v.y) * Math.min(1, dt * 2.5);
            if (Math.abs(v.vx) < 12) {
              VL.addChatMessage(`[Навигатор] ${v.aiDriver.name}: Прибыли в пункт назначения (${v.aiNavTarget.label})!`, '#4ade80');
              v.aiNavTarget = null;
            }
          }
        }
      }
    });
  });
})();
