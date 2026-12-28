(function () {
  'use strict';

  VL.registerModule('chat', function (VL) {
    // Сине-голубой кастомный SVG-курсор в стиле Amazing Online
    const defaultCursorSvg = encodeURIComponent(
      '<svg xmlns="http://w3.org" width="26" height="26" viewBox="0 0 26 26">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs>' +
      '<path d="M3 2 L21 12 L13 14.5 L10.5 22 Z" fill="url(#g)" stroke="#e0f2fe" stroke-width="1.4" stroke-linejoin="round"/>' +
      '</svg>'
    );

    const chatStyle = document.createElement('style');
    chatStyle.textContent = `
      body, canvas, button, input, select { cursor: url("data:image/svg+xml,${defaultCursorSvg}") 3 2, auto; }
      input[type="text"] { cursor: text; }

      .vl-chat-container {
        position: absolute; left: 16px; top: 14px; z-index: 40;
        display: flex; align-items: flex-start; gap: 10px;
        pointer-events: none; transition: opacity 0.35s ease;
      }
      body.mobile-mode .vl-chat-container { left: 124px; top: 14px; }
      .vl-chat-container .interactive { pointer-events: auto; }

      .vl-chat-main {
        width: 440px; max-width: 48vw; display: flex; flex-direction: column; gap: 6px;
        border-radius: 12px; padding: 6px; transition: background 0.2s, border-color 0.2s, backdrop-filter 0.2s;
        border: 1px solid transparent;
      }
      body.mobile-mode .vl-chat-main { width: 310px; }

      .vl-chat-main.active {
        border-color: rgba(56, 189, 248, 0.35);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
      }

      .vl-chat-messages {
        overflow-y: auto; display: flex; flex-direction: column;
        padding: 4px 6px; border-radius: 8px; pointer-events: auto;
      }
      .vl-chat-messages::-webkit-scrollbar { width: 4px; }
      .vl-chat-messages::-webkit-scrollbar-thumb { background: rgba(56, 189, 248, 0.45); border-radius: 4px; }
      .vl-chat-line { word-break: break-word; line-height: 1.35; transition: opacity 0.2s; }

      .vl-chat-input-bar {
        display: none; align-items: center; gap: 6px; padding: 4px 8px;
        border-radius: 9px; background: rgba(10, 15, 26, 0.88);
        border: 1px solid rgba(56, 189, 248, 0.55);
      }
      .vl-chat-main.active .vl-chat-input-bar { display: flex; }

      .vl-chat-field {
        flex: 1; background: transparent; border: none; outline: none;
        color: #f8fafc; font-size: 13px; font-family: inherit;
      }
      .vl-lang-badge {
        padding: 2px 6px; border-radius: 5px; background: rgba(56, 189, 248, 0.2);
        border: 1px solid rgba(56, 189, 248, 0.45); color: #38bdf8;
        font-size: 10px; font-weight: 800; user-select: none;
      }
      .vl-gear-btn {
        width: 26px; height: 26px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.16);
        background: rgba(30, 41, 59, 0.8); color: #cbd5e1; display: flex; align-items: center; justify-content: center;
      }
      .vl-gear-btn:hover { border-color: #38bdf8; color: #38bdf8; }

      /* Пилюли режимов чата и подсказок команд */
      .vl-pills-row { display: none; flex-wrap: wrap; gap: 5px; }
      .vl-chat-main.active .vl-pills-row { display: flex; }

      .vl-mode-pill {
        padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 800;
        border: 1px solid rgba(255,255,255,0.18); background: rgba(15, 23, 42, 0.8);
        transition: transform 0.12s, box-shadow 0.15s;
      }
      .vl-mode-pill:hover { transform: translateY(-1px); }
      .vl-mode-pill.selected { box-shadow: 0 0 10px currentColor; border-color: currentColor; }

      .vl-cmd-pill {
        padding: 3px 8px; border-radius: 7px; font-size: 11px; font-weight: 700;
        background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(74, 222, 128, 0.45);
        color: #86efac; display: flex; align-items: center; gap: 5px;
      }
      .vl-cmd-pill:hover { background: rgba(22, 101, 52, 0.65); color: #ffffff; }
      .vl-cmd-arg-hint { color: #94a3b8; font-size: 10px; font-weight: 500; }

      /* Панель настроек чата (справа от чата по клику на шестерёнку) */
      .vl-chat-settings {
        display: none; width: 310px; max-height: 78vh; overflow-y: auto;
        padding: 12px; border-radius: 12px;
        background: rgba(15, 20, 30, 0.92); border: 1px solid rgba(56, 189, 248, 0.35);
        backdrop-filter: blur(12px); box-shadow: 0 10px 30px rgba(0,0,0,0.6);
        font-size: 11.5px; color: #e2e8f0; flex-direction: column; gap: 10px;
      }
      .vl-chat-settings.open { display: flex; }
      .vl-set-group-title { font-size: 10px; font-weight: 900; color: #38bdf8; letter-spacing: 0.7px; text-transform: uppercase; margin-bottom: 4px; }
      .vl-set-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 3px 0; }
      .vl-set-row input[type="range"] { width: 95px; accent-color: #38bdf8; }
      .vl-set-row select { background: #1e293b; color: #fff; border: 1px solid rgba(255,255,255,0.2); border-radius: 5px; padding: 2px 6px; font-size: 11px; }
    `;
    document.head.appendChild(chatStyle);
    const DEFAULT_SETTINGS = {
      showCmdHints: true,
      showCmdArgs: true,
      autoScroll: true,
      showTimestamps: false,
      saveHistory: true,
      lineCount: 9,
      lineGap: 3,
      fontFamily: 'Segoe UI',
      fontSize: 13,
      fontWeight: 600,
      textShadow: 'always', // always | closed | never
      openBgOpacity: 32,
      closedBgOpacity: 0,
      bgBlur: 8,
      animations: true,
      autoHide: false,
      idleFadeSec: 8
    };

    let settings = Object.assign({}, DEFAULT_SETTINGS);
    try {
      const saved = JSON.parse(localStorage.getItem('vl_chat_settings'));
      if (saved) Object.assign(settings, saved);
    } catch (_) {}

    function saveSettings() {
      try { localStorage.setItem('vl_chat_settings', JSON.stringify(settings)); } catch (_) {}
    }

    // 8 режимов чата с точными цветами и правилами доступа
    const CHAT_MODES = [
      { id: 'rp',     label: 'РП',          color: '#ffffff', prefix: '' },
      { id: 'nrp',    label: 'НРП',         color: '#cbd5e1', prefix: '/b ' },
      { id: 'me',     label: 'Действие',    color: '#d8b4fe', prefix: '/me ' },
      { id: 'do',     label: 'Событие',     color: '#a855f7', prefix: '/do ' },
      { id: 'try',    label: 'Попытка',     color: '#818cf8', prefix: '/try ' },
      { id: 'radio',  label: 'Рация',       color: '#38bdf8', prefix: '/r ', requiresRadio: true },
      { id: 'dep',    label: 'Департамент', color: '#f472b6', prefix: '/d ', requiresDep: true },
      { id: 'cmd',    label: 'Команда',     color: '#4ade80', prefix: '/' }
    ];

    let currentMode = 'rp';
    let lastActivityTime = performance.now();

    // Открытый реестр команд — любой будущий .js файл может регистрировать новые команды и подсказки
    VL.chatCommands = VL.chatCommands || {};
    VL.registerChatCommand = function (name, config) {
      VL.chatCommands[name.toLowerCase()] = config;
    };

    // Встроенные команды управления временем, датой, сезоном, погодой, ХП, бронёй, розыском и фракцией
    VL.registerChatCommand('time', {
      args: ['[час]', '[минута]'],
      suggestions: () => ['08 00', '12 00', '18 30', '23 00'],
      desc: 'Установить время',
      exec: (args) => {
        const h = Math.max(0, Math.min(23, parseInt(args[0], 10) || 12));
        const m = Math.max(0, Math.min(59, parseInt(args[1], 10) || 0));
        VL.env.hour = h;
        VL.env.minute = m;
        VL.addChatMessage(`[Система] Время установлено: ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, '#4ade80');
      }
    });

    VL.registerChatCommand('date', {
      args: ['[день]', '[месяц]', '[год]'],
      suggestions: () => ['15 01 2026', '10 04 2026', '15 07 2026', '20 10 2026'],
      desc: 'Установить дату календаря',
      exec: (args) => {
        if (!VL.calendar) return;
        const d = Math.max(1, Math.min(31, parseInt(args[0], 10) || 15));
        const m = Math.max(1, Math.min(12, parseInt(args[1], 10) || 6));
        const y = parseInt(args[2], 10) || VL.calendar.year;
        VL.calendar.day = d;
        VL.calendar.month = m;
        VL.calendar.year = y;
        VL.addChatMessage(`[Система] Дата изменена на ${VL.calendar.getFormattedDate()} (${VL.calendar.getMonthName()})`, '#4ade80');
      }
    });

    VL.registerChatCommand('season', {
      args: ['[лето|осень|зима|весна]'],
      suggestions: () => ['лето', 'осень', 'зима', 'весна'],
      desc: 'Переключить сезон',
      exec: (args) => {
        const map = { 'лето': 7, 'summer': 7, 'осень': 10, 'autumn': 10, 'зима': 1, 'winter': 1, 'весна': 4, 'spring': 4 };
        const key = (args[0] || '').toLowerCase();
        if (!map[key]) return VL.addChatMessage('[Ошибка] Укажите: лето, осень, зима или весна', '#f87171');
        if (VL.calendar) { VL.calendar.month = map[key]; VL.calendar.day = 15; }
        VL.addChatMessage(`[Система] Сезон переключён на: ${key.toUpperCase()}`, '#4ade80');
      }
    });

    VL.registerChatCommand('weather', {
      args: ['[ясно|дождь|снег|туман]'],
      suggestions: () => ['ясно', 'дождь', 'снег', 'туман'],
      desc: 'Изменить погоду',
      exec: (args) => {
        const map = { 'ясно': 'clear', 'clear': 'clear', 'дождь': 'rain', 'rain': 'rain', 'снег': 'snow', 'snow': 'snow', 'туман': 'fog', 'fog': 'fog' };
        const key = (args[0] || '').toLowerCase();
        if (!map[key]) return VL.addChatMessage('[Ошибка] Укажите: ясно, дождь, снег или туман', '#f87171');
        VL.env.weather = map[key];
        VL.addChatMessage(`[Система] Погода изменена на: ${key.toUpperCase()}`, '#4ade80');
      }
    });

    VL.registerChatCommand('hp', {
      args: ['[0-100]'],
      suggestions: () => ['100', '50', '15'],
      desc: 'Установить здоровье',
      exec: (args) => {
        const val = Math.max(0, Math.min(100, parseInt(args[0], 10) ?? 100));
        VL.player.hp = val;
        VL.addChatMessage(`[Система] Здоровье установлено: ${val} HP`, '#4ade80');
      }
    });

    VL.registerChatCommand('armor', {
      args: ['[0-100]'],
      suggestions: () => ['100', '50', '0'],
      desc: 'Установить броню',
      exec: (args) => {
        const val = Math.max(0, Math.min(100, parseInt(args[0], 10) ?? 100));
        VL.player.armor = val;
        VL.addChatMessage(`[Система] Броня установлена: ${val}`, '#4ade80');
      }
    });

    VL.registerChatCommand('vigour', {
      args: ['[0-100]'],
      suggestions: () => ['100', '50', '10'],
      desc: 'Установить бодрость',
      exec: (args) => {
        const val = Math.max(0, Math.min(100, parseInt(args[0], 10) ?? 100));
        VL.player.vigour = val;
        VL.addChatMessage(`[Система] Бодрость установлена: ${val}%`, '#4ade80');
      }
    });

    VL.registerChatCommand('wanted', {
      args: ['[0-10]'],
      suggestions: () => ['0', '1', '3', '6', '10'],
      desc: 'Уровень розыска',
      exec: (args) => {
        const val = Math.max(0, Math.min(10, parseInt(args[0], 10) || 0));
        VL.player.setWanted(val);
        VL.addChatMessage(`[Система] Уровень розыска: ${val}/10`, '#f87171');
      }
    });

    VL.registerChatCommand('cash', {
      args: ['[сумма]'],
      suggestions: () => ['5000', '50000', '100000'],
      desc: 'Выдать наличные',
      exec: (args) => {
        const val = parseInt(args[0], 10) || 10000;
        VL.player.cash += val;
        VL.addChatMessage(`[Система] Выдано ${val.toLocaleString('ru-RU')} ₽`, '#4ade80');
      }
    });

    VL.registerChatCommand('fraction', {
      args: ['[у-мвд|правительство|мз|гражданин]'],
      suggestions: () => ['у-мвд', 'правительство', 'мз', 'гражданин'],
      desc: 'Тест фракции, рации и департамента',
      exec: (args) => {
        const f = (args[0] || '').toLowerCase();
        if (f === 'гражданин' || f === 'clear') {
          Object.assign(VL.player.fraction, { id: null, name: null, rank: 0, rankTitle: '', department: '', tag: '', canRadio: false, canDepartment: false });
          VL.player.role = 'citizen';
          VL.addChatMessage('[Система] Вы уволены из фракции (Гражданин).', '#94a3b8');
        } else if (f === 'правительство') {
          Object.assign(VL.player.fraction, { id: 'gov', name: 'Правительство', rank: 9, rankTitle: 'Вице-губернатор', department: 'Аппарат', tag: 'Зам. главы', canRadio: true, canDepartment: true });
          VL.player.role = 'leader';
          VL.addChatMessage('[Система] Вы приняты во фракцию: Правительство (доступны /r и /d).', '#38bdf8');
        } else if (f === 'мз') {
          Object.assign(VL.player.fraction, { id: 'ems', name: 'Минздрав', rank: 8, rankTitle: 'Зав. отделением', department: 'СМП', tag: 'Хирург', canRadio: true, canDepartment: true });
          VL.player.role = 'medic';
          VL.addChatMessage('[Система] Вы приняты во фракцию: Минздрав (доступны /r и /d).', '#38bdf8');
        } else {
          Object.assign(VL.player.fraction, { id: 'mvd', name: 'У-МВД', rank: 10, rankTitle: 'Генерал-майор', department: 'ОУР', tag: 'Начальник', canRadio: true, canDepartment: true });
          VL.player.role = 'police';
          VL.addChatMessage('[Система] Вы приняты во фракцию: У-МВД (доступны /r и /d).', '#38bdf8');
        }
        renderModePills();
      }
    });

    VL.registerChatCommand('mask', {
      args: [],
      suggestions: () => [],
      desc: 'Надеть / снять маску (скрыть имя в РП)',
      exec: () => {
        VL.player.inMask = !VL.player.inMask;
        VL.addChatMessage(`[Система] Маска ${VL.player.inMask ? 'надета (Неизвестный)' : 'снята'}.`, '#38bdf8');
      }
    });
    const chatContainer = document.createElement('div');
    chatContainer.className = 'vl-chat-container';
    chatContainer.innerHTML = `
      <div id="vl-chat-main" class="vl-chat-main">
        <div id="vl-chat-messages" class="vl-chat-messages"></div>
        <div class="vl-chat-input-bar interactive">
          <input id="vl-chat-field" class="vl-chat-field" type="text" maxlength="160" placeholder="Напишите сообщение..." autocomplete="off" />
          <span id="vl-lang-badge" class="vl-lang-badge">RU</span>
          <button id="vl-gear-btn" class="vl-gear-btn" title="Настройки чата">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </button>
        </div>
        <div id="vl-mode-pills" class="vl-pills-row interactive"></div>
        <div id="vl-cmd-pills" class="vl-pills-row interactive"></div>
      </div>

      <div id="vl-chat-settings" class="vl-chat-settings interactive">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:900;font-size:13px;color:#fff;">НАСТРОЙКИ ЧАТА</span>
          <button id="vl-close-settings" style="background:none;border:none;color:#94a3b8;font-weight:800;">✕</button>
        </div>

        <div>
          <div class="vl-set-group-title">Основные</div>
          <label class="vl-set-row"><span>Подсказки команд</span><input type="checkbox" data-set="showCmdHints"></label>
          <label class="vl-set-row"><span>Аргументы команд</span><input type="checkbox" data-set="showCmdArgs"></label>
          <label class="vl-set-row"><span>Авто-скролл при открытии</span><input type="checkbox" data-set="autoScroll"></label>
          <label class="vl-set-row"><span>Время сообщений</span><input type="checkbox" data-set="showTimestamps"></label>
          <label class="vl-set-row"><span>Сохранять историю</span><input type="checkbox" data-set="saveHistory"></label>
        </div>

        <div>
          <div class="vl-set-group-title">Внешний вид</div>
          <label class="vl-set-row"><span>Высота чата (строк): <b id="lbl-lineCount"></b></span><input type="range" min="4" max="20" data-set="lineCount"></label>
          <label class="vl-set-row"><span>Отступ строк: <b id="lbl-lineGap"></b>px</span><input type="range" min="0" max="10" data-set="lineGap"></label>
          <label class="vl-set-row"><span>Шрифт</span>
            <select data-set="fontFamily">
              <option value="Segoe UI">Segoe UI</option>
              <option value="Roboto">Roboto</option>
              <option value="Arial">Arial</option>
              <option value="monospace">Monospace</option>
            </select>
          </label>
          <label class="vl-set-row"><span>Размер шрифта: <b id="lbl-fontSize"></b>px</span><input type="range" min="11" max="18" data-set="fontSize"></label>
          <label class="vl-set-row"><span>Жирность: <b id="lbl-fontWeight"></b></span><input type="range" min="400" max="800" step="100" data-set="fontWeight"></label>
          <label class="vl-set-row"><span>Тень текста</span>
            <select data-set="textShadow">
              <option value="always">Всегда</option>
              <option value="closed">При закрытом</option>
              <option value="never">Никогда</option>
            </select>
          </label>
          <label class="vl-set-row"><span>Фон (открыт): <b id="lbl-openBgOpacity"></b>%</span><input type="range" min="0" max="90" data-set="openBgOpacity"></label>
          <label class="vl-set-row"><span>Фон (закрыт): <b id="lbl-closedBgOpacity"></b>%</span><input type="range" min="0" max="70" data-set="closedBgOpacity"></label>
          <label class="vl-set-row"><span>Размытие фона: <b id="lbl-bgBlur"></b>px</span><input type="range" min="0" max="20" data-set="bgBlur"></label>
          <label class="vl-set-row"><span>Анимации чата</span><input type="checkbox" data-set="animations"></label>
        </div>

        <div>
          <div class="vl-set-group-title">Поведение чата</div>
          <label class="vl-set-row"><span>Авто-скрытие чата</span><input type="checkbox" data-set="autoHide"></label>
          <label class="vl-set-row"><span>Затухание через: <b id="lbl-idleFadeSec"></b>с</span><input type="range" min="3" max="30" data-set="idleFadeSec"></label>
        </div>
      </div>
    `;
    VL.uiLayer.appendChild(chatContainer);

    const chatMain = document.getElementById('vl-chat-main');
    const chatMessages = document.getElementById('vl-chat-messages');
    const chatField = document.getElementById('vl-chat-field');
    const modePillsEl = document.getElementById('vl-mode-pills');
    const cmdPillsEl = document.getElementById('vl-cmd-pills');
    const settingsPanel = document.getElementById('vl-chat-settings');
    const langBadge = document.getElementById('vl-lang-badge');
    function applyChatVisuals() {
      const isOpen = VL.state.chatOpen;
      const lineH = Math.round(settings.fontSize * 1.38 + settings.lineGap);
      chatMessages.style.maxHeight = `${settings.lineCount * lineH}px`;
      chatMessages.style.gap = `${settings.lineGap}px`;
      chatMessages.style.fontFamily = `${settings.fontFamily}, sans-serif`;
      chatMessages.style.fontSize = `${settings.fontSize}px`;
      chatMessages.style.fontWeight = settings.fontWeight;

      const bgAlpha = (isOpen ? settings.openBgOpacity : settings.closedBgOpacity) / 100;
      chatMain.style.background = bgAlpha > 0 ? `rgba(10, 14, 24, ${bgAlpha.toFixed(2)})` : 'transparent';
      chatMain.style.backdropFilter = (isOpen && settings.bgBlur > 0) ? `blur(${settings.bgBlur}px)` : 'none';

      const useShadow = settings.textShadow === 'always' || (settings.textShadow === 'closed' && !isOpen);
      chatMessages.style.textShadow = useShadow ? '0 1px 3px rgba(0, 0, 0, 0.95)' : 'none';
    }

    settingsPanel.querySelectorAll('[data-set]').forEach(el => {
      const key = el.dataset.set;
      if (el.type === 'checkbox') el.checked = !!settings[key];
      else el.value = settings[key];
      const lbl = document.getElementById(`lbl-${key}`);
      if (lbl) lbl.textContent = settings[key];

      el.addEventListener('input', () => {
        settings[key] = el.type === 'checkbox' ? el.checked : (el.tagName === 'SELECT' ? el.value : Number(el.value));
        if (lbl) lbl.textContent = settings[key];
        saveSettings();
        applyChatVisuals();
      });
    });

    document.getElementById('vl-gear-btn').onclick = () => settingsPanel.classList.toggle('open');
    document.getElementById('vl-close-settings').onclick = () => settingsPanel.classList.remove('open');

    function renderModePills() {
      modePillsEl.innerHTML = '';
      CHAT_MODES.forEach(m => {
        if (m.requiresRadio && !VL.player.fraction.canRadio) return;
        if (m.requiresDep && !VL.player.fraction.canDepartment) return;

        const btn = document.createElement('button');
        btn.className = 'vl-mode-pill' + (currentMode === m.id ? ' selected' : '');
        btn.style.color = m.color;
        btn.textContent = m.label;
        btn.onclick = () => {
          currentMode = m.id;
          if (m.id === 'cmd') {
            if (!chatField.value.startsWith('/')) chatField.value = '/';
          } else if (chatField.value.startsWith('/')) {
            chatField.value = '';
          }
          renderModePills();
          updateCommandHints();
          chatField.focus();
        };
        modePillsEl.appendChild(btn);
      });
    }

    function updateCommandHints() {
      cmdPillsEl.innerHTML = '';
      if (!settings.showCmdHints) return;
      const val = chatField.value;
      if (!val.startsWith('/')) return;

      const raw = val.slice(1);
      const parts = raw.split(/\s+/);
      const cmdPart = parts[0].toLowerCase();

      if (parts.length === 1) {
        const matches = Object.keys(VL.chatCommands).filter(c => c.startsWith(cmdPart));
        matches.slice(0, 6).forEach(cmdName => {
          const cfg = VL.chatCommands[cmdName];
          const pill = document.createElement('button');
          pill.className = 'vl-cmd-pill';
          const argsStr = (settings.showCmdArgs && cfg.args && cfg.args.length)
            ? `<span class="vl-cmd-arg-hint">${cfg.args.join(' ')}</span>`
            : '';
          pill.innerHTML = `<span>/${cmdName}</span>${argsStr}`;
          pill.onclick = () => {
            chatField.value = `/${cmdName} `;
            updateCommandHints();
            chatField.focus();
          };
          cmdPillsEl.appendChild(pill);
        });
      } else {
        const cfg = VL.chatCommands[cmdPart];
        if (!cfg || typeof cfg.suggestions !== 'function') return;
        const typedArg = parts.slice(1).join(' ').toLowerCase();
        const opts = cfg.suggestions(parts.slice(1)).filter(s => s.toLowerCase().startsWith(typedArg));
        opts.slice(0, 6).forEach(opt => {
          const pill = document.createElement('button');
          pill.className = 'vl-cmd-pill';
          pill.textContent = opt;
          pill.onclick = () => {
            chatField.value = `/${cmdPart} ${opt}`;
            updateCommandHints();
            chatField.focus();
          };
          cmdPillsEl.appendChild(pill);
        });
      }
    }
    VL.addChatMessage = function (text, color = '#ffffff', extraHtml = null) {
      lastActivityTime = performance.now();
      chatContainer.style.opacity = '1';

      const row = document.createElement('div');
      row.className = 'vl-chat-line';
      row.style.color = color;

      const ts = settings.showTimestamps
        ? `<span style="color:#64748b;font-size:0.88em;margin-right:5px;">[${String(Math.floor(VL.env.hour)).padStart(2, '0')}:${String(Math.floor(VL.env.minute)).padStart(2, '0')}]</span>`
        : '';

      if (extraHtml) {
        row.innerHTML = ts + extraHtml;
      } else {
        row.innerHTML = ts;
        row.appendChild(document.createTextNode(text));
      }

      chatMessages.appendChild(row);
      while (chatMessages.children.length > 80) chatMessages.removeChild(chatMessages.firstChild);

      if (settings.autoScroll || !VL.state.chatOpen) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }

      if (settings.saveHistory) {
        try {
          const dump = Array.from(chatMessages.children).slice(-25).map(el => ({ html: el.innerHTML, color: el.style.color }));
          localStorage.setItem('vl_chat_history', JSON.stringify(dump));
        } catch (_) {}
      }
    };

    function escapeHtml(str) {
      return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    }

    function sendChatMessage(rawInput) {
      const text = rawInput.trim();
      if (!text) return;

      const p = VL.player;
      const roleObj = VL.roleStyles ? (VL.roleStyles[p.role] || VL.roleStyles.citizen) : { label: 'Гражданин' };
      const rpIdentity = p.inMask ? `Неизвестный [${p.id}]` : `${roleObj.label} [${p.id}] / ${p.name}`;

      if (text.startsWith('/')) {
        const spaceIdx = text.indexOf(' ');
        const cmd = (spaceIdx === -1 ? text.slice(1) : text.slice(1, spaceIdx)).toLowerCase();
        const body = spaceIdx === -1 ? '' : text.slice(spaceIdx + 1).trim();

        if (cmd === 'b' || cmd === 'n') {
          if (body) VL.addChatMessage(`(( ${p.name} [${p.id}]: ${body} ))`, '#cbd5e1');
          return;
        }
        if (cmd === 'me') {
          if (body) VL.addChatMessage(`${p.name} ${body}`, '#d8b4fe');
          return;
        }
        if (cmd === 'do') {
          if (body) VL.addChatMessage(`${p.name} ${body}`, '#a855f7');
          return;
        }
        if (cmd === 'try') {
          if (body) {
            const ok = Math.random() >= 0.5;
            const badge = ok
              ? '<span style="color:#4ade80;font-weight:800;">Удачно</span>'
              : '<span style="color:#f87171;font-weight:800;">Неудачно</span>';
            VL.addChatMessage('', '#818cf8', `${escapeHtml(p.name)} ${escapeHtml(body)} <span style="color:#94a3b8;">|</span> ${badge}`);
          }
          return;
        }
        if (cmd === 'r') {
          if (!p.fraction.canRadio) return VL.addChatMessage('[Ошибка] У вас нет фракционной рации.', '#f87171');
          if (body) {
            const deptPart = p.fraction.department ? ` | ${p.fraction.department}` : '';
            const tagPart = p.fraction.tag ? ` [${p.fraction.tag}]` : '';
            VL.addChatMessage(`[R] ${p.fraction.rankTitle} ${p.name}${deptPart}${tagPart}: ${body}`, '#38bdf8');
          }
          return;
        }
        if (cmd === 'd') {
          if (!p.fraction.canDepartment) return VL.addChatMessage('[Ошибка] Волна департамента недоступна на вашем ранге.', '#f87171');
          if (body) {
            const fTag = p.fraction.name ? `[${p.fraction.name}] ` : '';
            VL.addChatMessage(`[D] ${p.name}: ${fTag}${body}`, '#f472b6');
          }
          return;
        }

        const handler = VL.chatCommands[cmd];
        if (handler) {
          const args = body ? body.split(/\s+/) : [];
          handler.exec(args, body);
        } else {
          VL.addChatMessage(`[Ошибка] Неизвестная команда /${cmd}. Введите / для списка.`, '#f87171');
        }
        return;
      }

      if (currentMode === 'nrp') {
        VL.addChatMessage(`(( ${p.name} [${p.id}]: ${text} ))`, '#cbd5e1');
      } else if (currentMode === 'me') {
        VL.addChatMessage(`${p.name} ${text}`, '#d8b4fe');
      } else if (currentMode === 'do') {
        VL.addChatMessage(`${p.name} ${text}`, '#a855f7');
      } else if (currentMode === 'try') {
        const ok = Math.random() >= 0.5;
        const badge = ok
          ? '<span style="color:#4ade80;font-weight:800;">Удачно</span>'
          : '<span style="color:#f87171;font-weight:800;">Неудачно</span>';
        VL.addChatMessage('', '#818cf8', `${escapeHtml(p.name)} ${escapeHtml(text)} <span style="color:#94a3b8;">|</span> ${badge}`);
      } else if (currentMode === 'radio') {
        if (!p.fraction.canRadio) return VL.addChatMessage('[Ошибка] Рация недоступна.', '#f87171');
        const deptPart = p.fraction.department ? ` | ${p.fraction.department}` : '';
        const tagPart = p.fraction.tag ? ` [${p.fraction.tag}]` : '';
        VL.addChatMessage(`[R] ${p.fraction.rankTitle} ${p.name}${deptPart}${tagPart}: ${text}`, '#38bdf8');
      } else if (currentMode === 'dep') {
        if (!p.fraction.canDepartment) return VL.addChatMessage('[Ошибка] Департамент недоступен.', '#f87171');
        const fTag = p.fraction.name ? `[${p.fraction.name}] ` : '';
        VL.addChatMessage(`[D] ${p.name}: ${fTag}${text}`, '#f472b6');
      } else {
        VL.addChatMessage(`${rpIdentity}: ${text}`, '#ffffff');
      }
    }
    function openChat(prefill = '') {
      VL.state.chatOpen = true;
      lastActivityTime = performance.now();
      chatContainer.style.opacity = '1';
      chatMain.classList.add('active');
      if (prefill) chatField.value = prefill;
      renderModePills();
      updateCommandHints();
      applyChatVisuals();
      chatField.focus();
      if (settings.autoScroll) chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function closeChat() {
      VL.state.chatOpen = false;
      chatMain.classList.remove('active');
      settingsPanel.classList.remove('open');
      chatField.blur();
      applyChatVisuals();
    }

    chatMessages.addEventListener('click', () => {
      if (!VL.state.chatOpen && !VL.isInputBlocked()) openChat();
    });

    chatField.addEventListener('input', () => {
      lastActivityTime = performance.now();
      const val = chatField.value;
      if (/[а-яё]/i.test(val.slice(-1))) langBadge.textContent = 'RU';
      else if (/[a-z]/i.test(val.slice(-1))) langBadge.textContent = 'EN';
      if (val.startsWith('/') && currentMode !== 'cmd') {
        currentMode = 'cmd';
        renderModePills();
      }
      updateCommandHints();
    });

    chatField.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.code === 'Enter') {
        const msg = chatField.value;
        chatField.value = '';
        closeChat();
        sendChatMessage(msg);
      } else if (e.code === 'Escape') {
        closeChat();
      }
    });

    VL.on('input:keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyT') {
        e.preventDefault();
        openChat();
      }
    });

    const mobChatBtn = document.createElement('button');
    mobChatBtn.className = 'interactive';
    mobChatBtn.textContent = 'ЧАТ';
    mobChatBtn.style.cssText = 'position:absolute;left:16px;top:124px;padding:6px 12px;border-radius:8px;border:1px solid rgba(56,189,248,0.45);background:rgba(15,23,42,0.82);color:#38bdf8;font-size:11px;font-weight:800;display:none;z-index:35;';
    mobChatBtn.onclick = () => openChat();
    VL.uiLayer.appendChild(mobChatBtn);
    const syncMobChat = (p) => { mobChatBtn.style.display = p === 'mobile' ? 'block' : 'none'; };
    syncMobChat(VL.platform);
    VL.on('platform:changed', syncMobChat);

    VL.on('update', () => {
      if (VL.state.chatOpen) return;
      if (settings.autoHide) {
        const idleSec = (performance.now() - lastActivityTime) / 1000;
        if (idleSec > settings.idleFadeSec) {
          chatContainer.style.opacity = '0.12';
        }
      }
    });

    if (settings.saveHistory) {
      try {
        const savedHist = JSON.parse(localStorage.getItem('vl_chat_history'));
        if (Array.isArray(savedHist) && savedHist.length) {
          savedHist.forEach(item => {
            const row = document.createElement('div');
            row.className = 'vl-chat-line';
            row.style.color = item.color || '#fff';
            row.innerHTML = item.html;
            chatMessages.appendChild(row);
          });
        }
      } catch (_) {}
    }

    applyChatVisuals();
    VL.addChatMessage('Добро пожаловать на ВЛАДИВОСТОК ROLE PLAY!', '#38bdf8');
    VL.addChatMessage('Нажмите [Е] или кликните по чату. Для теста фракции введите /fraction у-мвд', '#94a3b8');
  });
})();
