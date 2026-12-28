(function () {
  'use strict';

  VL.registerModule('admin_tools_and_districts', function (VL) {
    // Открытый реестр вертикальных линий разметки границ районов по координате X
    VL.districtBoundaryLines = VL.districtBoundaryLines || [];

    VL.addDistrictBoundaryLine = function (wx, label = '') {
      const x = Math.round(Number(wx) || 0);
      const existing = VL.districtBoundaryLines.find(l => Math.abs(l.x - x) < 5);
      if (existing) {
        existing.label = label || existing.label;
        return existing;
      }
      const lineObj = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        x,
        label: label || `Граница района #${VL.districtBoundaryLines.length + 1}`
      };
      VL.districtBoundaryLines.push(lineObj);
      VL.districtBoundaryLines.sort((a, b) => a.x - b.x);
      return lineObj;
    };

    VL.removeDistrictBoundaryLine = function (id) {
      VL.districtBoundaryLines = VL.districtBoundaryLines.filter(l => l.id !== id);
    };

    // Стили для окна /ap и панели координат под чатом
    const style = document.createElement('style');
    style.textContent = `
      #vl-ap-overlay {
        position: fixed; inset: 0; z-index: 490;
        display: none; align-items: center; justify-content: center;
        background: rgba(5, 8, 15, 0.78); backdrop-filter: blur(8px);
      }
      #vl-ap-overlay.open { display: flex; }

      .vl-ap-modal {
        width: 560px; max-width: 94vw; max-height: 82vh;
        border-radius: 16px; padding: 16px 18px;
        background: linear-gradient(155deg, rgba(15, 23, 42, 0.96), rgba(9, 13, 22, 0.98));
        border: 1.5px solid rgba(56, 189, 248, 0.42);
        box-shadow: 0 22px 60px rgba(0, 0, 0, 0.85);
        display: flex; flex-direction: column; gap: 11px;
        color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .vl-ap-search {
        width: 100%; box-sizing: border-box; padding: 8px 11px; border-radius: 9px;
        background: rgba(10, 14, 24, 0.92); border: 1px solid rgba(56, 189, 248, 0.35);
        color: #fff; font-size: 12px; outline: none;
      }
      .vl-ap-list {
        flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 4px;
      }
      .vl-ap-list::-webkit-scrollbar { width: 4px; }
      .vl-ap-list::-webkit-scrollbar-thumb { background: rgba(56, 189, 248, 0.45); border-radius: 4px; }

      .vl-ap-row {
        padding: 9px 11px; border-radius: 10px;
        background: rgba(30, 41, 59, 0.62); border: 1px solid rgba(255, 255, 255, 0.08);
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
      }
      .vl-ap-row:hover { border-color: rgba(56, 189, 248, 0.45); background: rgba(30, 41, 59, 0.88); }

      /* Виджет координат строго под чатом */
      #vl-coords-hud {
        position: fixed; left: 16px; top: 230px; z-index: 38;
        width: 310px; max-width: 90vw; border-radius: 12px; padding: 9px 11px;
        background: rgba(15, 23, 42, 0.86); backdrop-filter: blur(10px);
        border: 1px solid rgba(56, 189, 248, 0.38);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
        display: none; flex-direction: column; gap: 6px;
        color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        pointer-events: auto;
      }
      #vl-coords-hud.visible { display: flex; }
      .vl-c-btn {
        padding: 5px 8px; border-radius: 7px; border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(30, 41, 59, 0.9); color: #e2e8f0;
        font-size: 10.5px; font-weight: 800; cursor: pointer; transition: filter 0.14s;
      }
      .vl-c-btn:hover { filter: brightness(1.16); border-color: #38bdf8; }
      .vl-c-btn.gold { background: linear-gradient(135deg, #d97706, #b45309); color: #fff; border-color: #facc15; }
    `;
    document.head.appendChild(style);

    // 1. СПРАВОЧНИК ВСЕХ КОМАНД (/ap) — АВТОМАТИЧЕСКИ ЧИТАЕТ VL.chatCommands
    const apOverlay = document.createElement('div');
    apOverlay.id = 'vl-ap-overlay';
    document.body.appendChild(apOverlay);

    let apOpen = false;
    let apQuery = '';

    function closeApModal() {
      if (!apOpen) return;
      apOpen = false;
      apOverlay.classList.remove('open');
      apOverlay.innerHTML = '';
      VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
    }

    function openApModal() {
      if (!apOpen) {
        apOpen = true;
        VL.state.uiFocusCount++;
        apOverlay.classList.add('open');
      }
      renderApModal();
    }

    function insertCommandToChat(cmdStr) {
      closeApModal();
      const chatMessages = document.getElementById('vl-chat-messages');
      const chatField = document.getElementById('vl-chat-field');
      if (chatMessages && chatField) {
        chatMessages.click();
        setTimeout(() => {
          chatField.value = cmdStr;
          chatField.focus();
          chatField.dispatchEvent(new Event('input', { bubbles: true }));
        }, 20);
      }
    }

    function renderApModal() {
      const cmds = VL.chatCommands || {};
      // Базовые встроенные команды из chat.js + все динамически зарегистрированные через VL.registerChatCommand
      const builtIn = {
        b:   { args: ['[текст]'], desc: 'НРП чат (OOC)' },
        me:  { args: ['[действие]'], desc: 'Отыгровка действия от первого лица' },
        do:  { args: ['[событие]'], desc: 'Описание обстановки или события' },
        try: { args: ['[попытка]'], desc: 'Действие с шансом Удачно / Неудачно' },
        r:   { args: ['[текст]'], desc: 'Рация организации' },
        d:   { args: ['[текст]'], desc: 'Волна департамента гос. структур' }
      };

      const allNames = Array.from(new Set([...Object.keys(builtIn), ...Object.keys(cmds)])).sort();
      const q = apQuery.toLowerCase();

      const filtered = allNames.filter(name => {
        const cfg = cmds[name] || builtIn[name] || {};
        return !q || name.includes(q) || (cfg.desc || '').toLowerCase().includes(q);
      });

      const rowsHtml = filtered.map(name => {
        const cfg = cmds[name] || builtIn[name] || {};
        const argsStr = Array.isArray(cfg.args) && cfg.args.length ? ` <span style="color:#94a3b8;font-weight:600;">${cfg.args.join(' ')}</span>` : '';
        return `
          <div class="vl-ap-row">
            <div>
              <div style="font-size:12.5px;font-weight:900;color:#38bdf8;">/${name}${argsStr}</div>
              <div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;">${cfg.desc || 'Команда сервера'}</div>
            </div>
            <button class="vl-c-btn" data-insert-cmd="/${name} ">В чат</button>
          </div>
        `;
      }).join('');

      apOverlay.innerHTML = `
        <div class="vl-ap-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:10px;font-weight:900;color:#facc15;letter-spacing:1px;">АДМИН-ПАНЕЛЬ / СПРАВОЧНИК</div>
              <div style="font-size:16px;font-weight:900;">ВСЕ КОМАНДЫ ИГРЫ (${allNames.length})</div>
            </div>
            <button id="vl-ap-close" class="vl-c-btn" style="color:#f87171;">✕</button>
          </div>
          <input id="vl-ap-search" class="vl-ap-search" type="text" placeholder="Поиск команды или описания..." value="${apQuery}">
          <div class="vl-ap-list">${rowsHtml || '<div style="text-align:center;color:#94a3b8;padding:16px;">Ничего не найдено</div>'}</div>
        </div>
      `;

      const sInp = document.getElementById('vl-ap-search');
      sInp.addEventListener('keydown', e => e.stopPropagation());
      sInp.oninput = () => {
        apQuery = sInp.value;
        renderApModal();
        const ni = document.getElementById('vl-ap-search');
        if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); }
      };

      document.getElementById('vl-ap-close').onclick = closeApModal;
      apOverlay.querySelectorAll('[data-insert-cmd]').forEach(btn => {
        btn.onclick = () => insertCommandToChat(btn.dataset.insertCmd);
      });
    }

    apOverlay.addEventListener('click', (e) => {
      if (e.target === apOverlay) closeApModal();
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && apOpen) {
        e.stopImmediatePropagation();
        closeApModal();
      }
    }, true);
    // 2. ВИДЖЕТ КООРДИНАТ ПОД ЧАТОМ (/coords) И ВЕРТИКАЛЬНЫЕ ЛИНИИ РАЗМЕТКИ РАЙОНОВ
    const coordsHud = document.createElement('div');
    coordsHud.id = 'vl-coords-hud';
    coordsHud.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:10px;font-weight:900;color:#38bdf8;letter-spacing:0.6px;">📍 КООРДИНАТЫ МИРА</span>
        <button id="vl-coords-close" style="border:none;background:transparent;color:#94a3b8;font-weight:900;cursor:pointer;">✕</button>
      </div>
      <div id="vl-coords-xyz" style="font-size:13px;font-weight:900;font-variant-numeric:tabular-nums;color:#facc15;">
        X: 0 • Y: 440 • Z: 0
      </div>
      <div id="vl-coords-dist" style="font-size:10px;color:#cbd5e1;">
        Район: Набережная и Центральный проспект
      </div>
      <div style="display:flex;gap:5px;margin-top:2px;">
        <button id="vl-coords-copy" class="vl-c-btn" style="flex:1;">Копировать X, Y</button>
        <button id="vl-coords-line" class="vl-c-btn gold" style="flex:1.3;">| Линия района (X)</button>
      </div>
      <div id="vl-coords-lines-list" style="display:flex;flex-direction:column;gap:3px;max-height:84px;overflow-y:auto;"></div>
    `;
    VL.uiLayer.appendChild(coordsHud);

    let coordsVisible = false;

    function syncCoordsHudPosition() {
      if (!coordsVisible) return;
      const chatCont = document.querySelector('.vl-chat-container');
      if (chatCont) {
        const rect = chatCont.getBoundingClientRect();
        coordsHud.style.left = `${Math.max(16, Math.round(rect.left))}px`;
        coordsHud.style.top = `${Math.round(rect.bottom + 8)}px`;
      }
    }

    function renderBoundaryLinesList() {
      const listEl = document.getElementById('vl-coords-lines-list');
      if (!listEl) return;
      if (!VL.districtBoundaryLines.length) {
        listEl.innerHTML = '';
        return;
      }
      listEl.innerHTML = VL.districtBoundaryLines.map(l => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:3px 6px;border-radius:6px;background:rgba(15,23,42,0.85);font-size:10px;">
          <span><b style="color:#facc15;">X = ${l.x}</b> • ${l.label}</span>
          <button data-del-dline="${l.id}" style="border:none;background:transparent;color:#ef4444;font-weight:900;cursor:pointer;">✕</button>
        </div>
      `).join('');

      listEl.querySelectorAll('[data-del-dline]').forEach(btn => {
        btn.onclick = () => {
          VL.removeDistrictBoundaryLine(Number(btn.dataset.delDline));
          renderBoundaryLinesList();
        };
      });
    }

    function toggleCoordsHud(force) {
      coordsVisible = force !== undefined ? force : !coordsVisible;
      coordsHud.classList.toggle('visible', coordsVisible);
      if (coordsVisible) {
        syncCoordsHudPosition();
        renderBoundaryLinesList();
      }
    }

    document.getElementById('vl-coords-close').onclick = () => toggleCoordsHud(false);

    document.getElementById('vl-coords-copy').onclick = () => {
      const p = VL.player || { x: 0, y: 0, z: 0 };
      const text = `X: ${Math.round(p.x)}, Y: ${Math.round(p.y)}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`[Координаты] Скопировано: ${text}`, '#4ade80');
      }
    };

    document.getElementById('vl-coords-line').onclick = () => {
      const p = VL.player || { x: 0 };
      const line = VL.addDistrictBoundaryLine(p.x);
      renderBoundaryLinesList();
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`[Разметка] Вертикальная граница района установлена на X = ${line.x} (${line.label}).`, '#facc15');
      }
    };

    // Обновление координат и позиции панели под чатом каждый кадр
    VL.on('update', () => {
      if (!coordsVisible) return;
      syncCoordsHudPosition();
      const p = VL.player || { x: 0, y: 0, z: 0 };
      const xyzEl = document.getElementById('vl-coords-xyz');
      const distEl = document.getElementById('vl-coords-dist');
      if (xyzEl) {
        xyzEl.textContent = `X: ${Math.round(p.x)}  •  Y: ${Math.round(p.y)}  •  Z: ${Math.round(p.z || 0)}`;
      }
      if (distEl) {
        const dName = (VL.currentDistrict && VL.currentDistrict.name) || 'Набережная и Центральный проспект';
        distEl.textContent = `Район: ${dName}`;
      }
    });

    // 3. ОТРИСОВКА ВЕРТИКАЛЬНОЙ ЛИНИИ ОТ ВЕРШИНЫ (ГОРИЗОНТА) ДО НИЗА ЭКРАНА ПО КООРДИНАТЕ X
    VL.registerLayer('ui', (c, w, h) => {
      if (!VL.districtBoundaryLines.length || typeof VL.worldToScreen !== 'function') return;
      const horizonY = Math.floor(h * (VL.camera.horizonRatio || 0.30));

      c.save();
      for (let i = 0; i < VL.districtBoundaryLines.length; i++) {
        const line = VL.districtBoundaryLines[i];
        const scr = VL.worldToScreen(line.x, 440, 0);
        const sx = scr.x;
        if (sx < -120 || sx > w + 120) continue;

        // Вертикальное неоново-золотое свечение по всей высоте мира (от вершины горизонта до низа)
        const glowGrad = c.createLinearGradient(sx - 10, 0, sx + 10, 0);
        glowGrad.addColorStop(0, 'rgba(250, 204, 21, 0)');
        glowGrad.addColorStop(0.5, 'rgba(250, 204, 21, 0.22)');
        glowGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        c.fillStyle = glowGrad;
        c.fillRect(sx - 10, horizonY, 20, h - horizonY);

        // Чёткая вертикальная пунктирная прямая от вершины до низа
        c.strokeStyle = '#facc15';
        c.lineWidth = 2.5;
        c.setLineDash([12, 8]);
        c.beginPath();
        c.moveTo(sx, horizonY);
        c.lineTo(sx, h);
        c.stroke();
        c.setLineDash([]);

        // Верхняя метка-флажок на линии горизонта
        const labelText = `${line.label} (X: ${line.x})`;
        c.font = '800 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        const tw = c.measureText(labelText).width + 18;
        const boxX = sx - tw * 0.5;
        const boxY = horizonY + 8;

        c.fillStyle = 'rgba(15, 23, 42, 0.92)';
        c.strokeStyle = '#facc15';
        c.lineWidth = 1.5;
        c.beginPath();
        c.roundRect(boxX, boxY, tw, 22, 7);
        c.fill();
        c.stroke();

        c.fillStyle = '#facc15';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(labelText, sx, boxY + 11);
      }
      c.restore();
    }, 30);

    // 4. РЕГИСТРАЦИЯ КОМАНД В ЧАТЕ (/ap, /coords, /districtline, /clearlines)
    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('ap', {
        args: [],
        suggestions: () => [],
        desc: 'Открыть список всех команд игры (обновляется автоматически)',
        exec: () => openApModal()
      });

      VL.registerChatCommand('coords', {
        args: [],
        suggestions: () => [],
        desc: 'Показать / скрыть координаты X, Y, Z под чатом и разметку районов',
        exec: () => {
          toggleCoordsHud();
          VL.addChatMessage(`[Система] Панель координат ${coordsVisible ? 'включена' : 'скрыта'}.`, '#38bdf8');
        }
      });

      VL.registerChatCommand('districtline', {
        args: ['[X]', '[название]'],
        suggestions: () => [`${Math.round((VL.player && VL.player.x) || 0)} Граница района`],
        desc: 'Поставить вертикальную линию от вершины до низа по координате X',
        exec: (args) => {
          const xVal = args[0] !== undefined ? Number(args[0]) : Math.round((VL.player && VL.player.x) || 0);
          const name = args.slice(1).join(' ') || `Граница района`;
          const line = VL.addDistrictBoundaryLine(xVal, name);
          if (coordsVisible) renderBoundaryLinesList();
          VL.addChatMessage(`[Разметка] Вертикальная прямая установлена на X = ${line.x} (${line.label}).`, '#facc15');
        }
      });

      VL.registerChatCommand('clearlines', {
        args: [],
        suggestions: () => [],
        desc: 'Удалить все вертикальные линии границ районов',
        exec: () => {
          VL.districtBoundaryLines = [];
          if (coordsVisible) renderBoundaryLinesList();
          VL.addChatMessage('[Разметка] Все линии границ районов удалены.', '#94a3b8');
        }
      });
    }
  });
})();
