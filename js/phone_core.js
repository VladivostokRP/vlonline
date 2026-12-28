(function () {
  'use strict';

  VL.registerModule('phone_core', function (VL) {
    // По умолчанию телефона у игрока нет (выдаётся командой /givephone или покупается в магазине)
    VL.player.phone = VL.player.phone || null;

    VL.phoneModels = {
      iphone: {
        id: 'iphone',
        name: 'iPhone 17 Pro Max',
        os: 'iOS 19 Pro',
        borderRadius: '44px',
        frameGrad: 'linear-gradient(145deg, #d6d3d1, #78716c, #a8a29e)',
        notchType: 'island', // Dynamic Island
        cameraQuality: 'ultra', // 48 МП ProRAW (идеальная чёткость + портретное боке)
        cameraLabel: '48 МП ProRAW • 4K 120fps',
        uiAccent: '#38bdf8'
      },
      samsung: {
        id: 'samsung',
        name: 'Samsung Galaxy S24 Ultra',
        os: 'One UI 7.1',
        borderRadius: '16px',
        frameGrad: 'linear-gradient(145deg, #52525b, #27272a, #3f3f46)',
        notchType: 'punch', // Маленький вырез-глазок по центру
        cameraQuality: 'high', // 200 МП HDR (высокая контрастность)
        cameraLabel: '200 МП Expert RAW • 8K',
        uiAccent: '#818cf8'
      },
      tecno: {
        id: 'tecno',
        name: 'Tecno Camon 50',
        os: 'HiOS 15',
        borderRadius: '30px',
        frameGrad: 'linear-gradient(145deg, #0284c7, #1e3a8a, #38bdf8)',
        notchType: 'punch',
        cameraQuality: 'standard', // 50 МП (лёгкое зерно и тёплый оттенок)
        cameraLabel: '50 МП Ultra Clear',
        uiAccent: '#34d399'
      }
    };

    VL.phoneWallpapers = [
      { id: 'wp_bridge', name: 'Золотой мост (Закат)', css: 'linear-gradient(160deg, #0f172a 0%, #1e3a8a 45%, #d97706 85%, #fbbf24 100%)' },
      { id: 'wp_russky', name: 'Русский остров (Ночь)', css: 'radial-gradient(circle at 70% 20%, #0284c7, #090d16 65%, #020617 100%)' },
      { id: 'wp_neon',   name: 'Неоновый Владивосток',  css: 'linear-gradient(135deg, #311042 0%, #1e1b4b 50%, #0f766e 100%)' },
      { id: 'wp_titan',  name: 'Титан Про (Строгий)',   css: 'linear-gradient(180deg, #1c1917 0%, #292524 50%, #0c0a09 100%)' },
      { id: 'wp_aurora', name: 'Тихий океан (Бриз)',    css: 'linear-gradient(155deg, #064e3b 0%, #0284c7 55%, #1e293b 100%)' },
      { id: 'wp_sunset', name: 'Бухта Золотой Рог',     css: 'linear-gradient(165deg, #7f1d1d 0%, #9a3412 45%, #1e1b4b 100%)' }
    ];

    // Выдача смартфона игроку
    VL.givePhoneToPlayer = function (modelKey) {
      const m = VL.phoneModels[modelKey];
      if (!m) return false;
      const num = `+7 (914) ${100 + Math.floor(Math.random() * 899)}-${10 + Math.floor(Math.random() * 89)}-${10 + Math.floor(Math.random() * 89)}`;
      VL.player.phone = Object.assign(VL.player.phone || {}, {
        modelId: m.id,
        number: (VL.player.phone && VL.player.phone.number) || num,
        wallpaperId: (VL.player.phone && VL.player.phone.wallpaperId) || 'wp_bridge',
        silentMode: false,
        battery: 94,
        notes: (VL.player.phone && VL.player.phone.notes) || [
          { title: 'Задачи во Владивостоке', text: '1. Оформить прописку в Правительстве\n2. Получить медкарту в СМП\n3. Завести блог в Yougram' }
        ],
        tableRows: (VL.player.phone && VL.player.phone.tableRows) || [
          { item: 'Стартовый капитал', sum: '+15 000 ₽' },
          { item: 'Обед на набережной', sum: '-450 ₽' }
        ],
        photos: (VL.player.phone && VL.player.phone.photos) || []
      });
      return true;
    };

    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('givephone', {
        args: ['[iphone|samsung|tecno]'],
        suggestions: () => ['iphone', 'samsung', 'tecno'],
        desc: 'Выдать смартфон (iPhone 17 Pro Max, Samsung S24 Ultra, Tecno Camon 50)',
        exec: (args) => {
          const k = (args[0] || '').toLowerCase();
          if (!VL.phoneModels[k]) {
            return VL.addChatMessage('[Телефон] Укажите модель: /givephone iphone, /givephone samsung или /givephone tecno', '#f87171');
          }
          VL.givePhoneToPlayer(k);
          const m = VL.phoneModels[k];
          VL.addChatMessage(`[Телефон] Вы получили смартфон ${m.name} (Ваш номер: ${VL.player.phone.number}). Нажмите [P] или К -> Телефон.`, '#4ade80');
        }
      });
    }
    const phStyle = document.createElement('style');
    phStyle.textContent = `
      #vl-phone-dock {
        position: fixed; right: 26px; bottom: 22px; z-index: 455;
        perspective: 1400px; pointer-events: none;
      }
      #vl-phone-dock.open { pointer-events: auto; }

      /* 3D-анимация выпада справа при включении и впада вправо при выключении */
      .vl-phone-chassis {
        width: 334px; height: 670px; max-height: 90vh;
        padding: 10px; box-sizing: border-box;
        box-shadow: -18px 24px 60px rgba(0, 0, 0, 0.85), inset 0 0 2px rgba(255,255,255,0.65);
        transform-origin: right center;
        transform: translateX(420px) rotateY(-38deg) scale(0.88);
        opacity: 0;
        transition:
          transform 0.48s cubic-bezier(0.22, 1, 0.36, 1),
          opacity 0.36s ease;
        position: relative;
      }
      #vl-phone-dock.open .vl-phone-chassis {
        transform: translateX(0px) rotateY(-4deg) scale(1);
        opacity: 1;
      }

      /* Боковая кнопка питания (выключение телефона с 3D-анимацией) */
      .vl-phone-power-btn {
        position: absolute; right: -4px; top: 140px; width: 4px; height: 54px;
        background: #94a3b8; border-radius: 0 3px 3px 0; cursor: pointer;
      }

      .vl-phone-screen {
        width: 100%; height: 100%; overflow: hidden; position: relative;
        display: flex; flex-direction: column;
        background: #05080f; color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: inset 0 0 0 1.5px rgba(0, 0, 0, 0.9);
      }

      /* Оверлей плавного включения / выключения экрана */
      .vl-phone-power-veil {
        position: absolute; inset: 0; z-index: 50; background: #000;
        opacity: 1; pointer-events: none;
        transition: opacity 0.35s ease;
      }
      #vl-phone-dock.screen-on .vl-phone-power-veil { opacity: 0; }

      /* Верхняя строка состояния (5G, время, Dynamic Island / вырез, батарея) */
      .vl-ph-statusbar {
        height: 30px; padding: 6px 18px 0; display: flex; align-items: center; justify-content: space-between;
        font-size: 11px; font-weight: 800; z-index: 20; position: relative;
      }
      .vl-ph-island {
        width: 86px; height: 20px; border-radius: 999px; background: #000;
        display: flex; align-items: center; justify-content: flex-end; padding-right: 7px;
        box-shadow: 0 1px 4px rgba(0,0,0,0.8);
      }
      .vl-ph-punch {
        width: 12px; height: 12px; border-radius: 50%; background: #000;
        border: 1px solid rgba(255,255,255,0.15);
      }

      /* Рабочий стол: виджеты + сетка приложений */
      .vl-ph-home {
        flex: 1; padding: 12px 16px 8px; display: flex; flex-direction: column; justify-content: space-between;
        overflow-y: auto;
      }
      .vl-ph-widget-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .vl-ph-widget {
        border-radius: 18px; padding: 11px 12px;
        background: rgba(15, 23, 42, 0.58); backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 8px 20px rgba(0,0,0,0.3);
      }

      .vl-ph-apps-grid {
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px 8px; margin-top: 12px;
      }
      .vl-ph-app-btn {
        display: flex; flex-direction: column; align-items: center; gap: 4px;
        cursor: pointer; user-select: none; transition: transform 0.14s ease;
      }
      .vl-ph-app-btn:hover { transform: scale(1.07); }
      .vl-ph-app-icon {
        width: 48px; height: 48px; border-radius: 13px;
        display: flex; align-items: center; justify-content: center;
        color: #fff; box-shadow: 0 6px 14px rgba(0, 0, 0, 0.42);
      }
      .vl-ph-app-lbl {
        font-size: 9.5px; font-weight: 700; color: #f8fafc;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
        max-width: 64px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }

      /* Нижний док и полоска «Домой» */
      .vl-ph-dock-bar {
        margin: 6px 12px 6px; padding: 8px 10px; border-radius: 20px;
        background: rgba(15, 23, 42, 0.62); backdrop-filter: blur(14px);
        border: 1px solid rgba(255, 255, 255, 0.15);
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;
      }
      .vl-ph-home-indicator {
        height: 18px; display: flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .vl-ph-home-pill {
        width: 110px; height: 4px; border-radius: 999px; background: rgba(255,255,255,0.75);
      }

      /* Контейнер открытого приложения */
      .vl-ph-app-view {
        flex: 1; display: flex; flex-direction: column; background: #0b0f19;
        overflow: hidden; animation: vlAppZoom 0.2s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes vlAppZoom {
        from { opacity: 0; transform: scale(0.92); }
        to   { opacity: 1; transform: scale(1); }
      }
      .vl-ph-app-head {
        padding: 10px 14px; display: flex; align-items: center; justify-content: space-between;
        background: rgba(15, 23, 42, 0.92); border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        font-size: 14px; font-weight: 800;
      }
      .vl-ph-app-body { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
    `;
    document.head.appendChild(phStyle);

    const phoneDock = document.createElement('div');
    phoneDock.id = 'vl-phone-dock';
    document.body.appendChild(phoneDock);
    VL.phone = {
      isOpen: false,
      currentApp: null, // null = рабочий стол, либо id приложения
      customApps: {},   // Реестр для следующих модулей (Камера, Yougram, ДВБанк, Госуслуги, Звонки и др.)

      registerApp: function (appCfg) {
        this.customApps[appCfg.id] = appCfg;
      },

      open: function () {
        if (!VL.player.phone) {
          if (typeof VL.addChatMessage === 'function') {
            VL.addChatMessage('У вас нет телефона! Приобретите его в салоне связи (тест: /givephone [iphone|samsung|tecno])', '#ef4444');
          }
          return;
        }
        if (this.isOpen) return;
        this.isOpen = true;
        this.currentApp = null;
        VL.state.uiFocusCount++;
        this.renderShell();
        requestAnimationFrame(() => {
          phoneDock.classList.add('open');
          setTimeout(() => phoneDock.classList.add('screen-on'), 180);
        });
      },

      close: function () {
        if (!this.isOpen) return;
        // Плавное выключение экрана и 3D-уход телефона вправо
        phoneDock.classList.remove('screen-on');
        setTimeout(() => {
          phoneDock.classList.remove('open');
          this.isOpen = false;
          this.currentApp = null;
          VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
        }, 160);
      },

      openApp: function (appId) {
        this.currentApp = appId;
        this.renderScreenContent();
      },

      goHome: function () {
        this.currentApp = null;
        this.renderScreenContent();
      }
    };

    // Регистрация системных приложений (Настройки, Калькулятор, Заметки, Таблицы, Документы, Гонки)
    VL.phone.registerApp({
      id: 'settings',
      name: 'Настройки',
      grad: 'linear-gradient(135deg, #64748b, #334155)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
      render: (bodyEl) => {
        const ph = VL.player.phone;
        const model = VL.phoneModels[ph.modelId];
        const wpHtml = VL.phoneWallpapers.map(w => `
          <div data-wp="${w.id}" style="height:54px;border-radius:10px;background:${w.css};border:2px solid ${ph.wallpaperId === w.id ? '#38bdf8' : 'rgba(255,255,255,0.15)'};cursor:pointer;display:flex;align-items:flex-end;padding:5px;font-size:9px;font-weight:800;">
            ${w.name}
          </div>
        `).join('');

        bodyEl.innerHTML = `
          <div style="padding:10px;border-radius:12px;background:rgba(30,41,59,0.7);font-size:11.5px;">
            <div style="font-weight:900;color:#38bdf8;font-size:13px;">${model.name}</div>
            <div style="color:#cbd5e1;margin-top:2px;">ОС: ${model.os} • Номер: <b>${ph.number}</b></div>
            <div style="color:#94a3b8;margin-top:2px;">Камера: ${model.cameraLabel}</div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px;border-radius:12px;background:rgba(30,41,59,0.7);font-size:12px;">
            <span>Беззвучный режим</span>
            <button id="vl-ph-silent-btn" style="padding:5px 12px;border-radius:8px;border:none;background:${ph.silentMode ? '#ef4444' : '#10b981'};color:#fff;font-weight:800;cursor:pointer;">
              ${ph.silentMode ? 'ВКЛ' : 'ВЫКЛ'}
            </button>
          </div>
          <div style="font-size:11px;font-weight:800;color:#94a3b8;">ОБОИ РАБОЧЕГО СТОЛА</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">${wpHtml}</div>
        `;

        document.getElementById('vl-ph-silent-btn').onclick = () => {
          ph.silentMode = !ph.silentMode;
          VL.phone.renderScreenContent();
        };
        bodyEl.querySelectorAll('[data-wp]').forEach(el => {
          el.onclick = () => {
            ph.wallpaperId = el.dataset.wp;
            VL.phone.renderScreenContent();
          };
        });
      }
    });

    VL.phone.registerApp({
      id: 'calculator',
      name: 'Калькулятор',
      grad: 'linear-gradient(135deg, #f59e0b, #d97706)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8.01" y2="11"/><line x1="12" y1="11" x2="12.01" y2="11"/><line x1="16" y1="11" x2="16.01" y2="11"/><line x1="8" y1="15" x2="8.01" y2="15"/><line x1="12" y1="15" x2="12.01" y2="15"/><line x1="16" y1="15" x2="16.01" y2="15"/></svg>',
      render: (bodyEl) => {
        let expr = '';
        const keys = ['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '←', '='];
        bodyEl.innerHTML = `
          <div id="vl-calc-disp" style="height:64px;border-radius:12px;background:#0f172a;padding:10px 14px;display:flex;align-items:flex-end;justify-content:flex-end;font-size:24px;font-weight:900;overflow:hidden;">0</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;flex:1;">
            ${keys.map(k => `<button data-ck="${k}" style="border-radius:12px;border:none;background:${['/', '*', '-', '+', '='].includes(k) ? '#f59e0b' : '#1e293b'};color:#fff;font-size:16px;font-weight:800;cursor:pointer;">${k}</button>`).join('')}
          </div>
        `;
        const disp = document.getElementById('vl-calc-disp');
        bodyEl.querySelectorAll('[data-ck]').forEach(btn => {
          btn.onclick = () => {
            const k = btn.dataset.ck;
            if (k === 'C') expr = '';
            else if (k === '←') expr = expr.slice(0, -1);
            else if (k === '=') {
              try { expr = String(Function('"use strict";return (' + expr + ')')()); } catch (_) { expr = 'Ошибка'; }
            } else {
              if (expr === 'Ошибка') expr = '';
              expr += k;
            }
            disp.textContent = expr || '0';
          };
        });
      }
    });

    VL.phone.registerApp({
      id: 'notes',
      name: 'Заметки',
      grad: 'linear-gradient(135deg, #facc15, #ca8a04)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
      render: (bodyEl) => {
        const notes = VL.player.phone.notes;
        bodyEl.innerHTML = `
          <input id="vl-note-title" placeholder="Заголовок заметки..." style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:12px;">
          <textarea id="vl-note-text" rows="3" placeholder="Текст заметки..." style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:12px;resize:none;"></textarea>
          <button id="vl-note-add" style="padding:8px;border-radius:8px;border:none;background:#eab308;color:#000;font-weight:900;cursor:pointer;">Сохранить заметку</button>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${notes.map((n, i) => `
              <div style="padding:8px 10px;border-radius:10px;background:#1e293b;font-size:11px;">
                <div style="display:flex;justify-content:space-between;font-weight:800;color:#facc15;">
                  <span>${n.title}</span><span data-ndel="${i}" style="color:#ef4444;cursor:pointer;">✕</span>
                </div>
                <div style="white-space:pre-line;color:#cbd5e1;margin-top:3px;">${n.text}</div>
              </div>
            `).join('')}
          </div>
        `;
        bodyEl.querySelectorAll('input, textarea').forEach(el => el.addEventListener('keydown', e => e.stopPropagation()));
        document.getElementById('vl-note-add').onclick = () => {
          const t = document.getElementById('vl-note-title').value.trim() || 'Заметка';
          const b = document.getElementById('vl-note-text').value.trim();
          if (!b) return;
          notes.unshift({ title: t, text: b });
          VL.phone.renderScreenContent();
        };
        bodyEl.querySelectorAll('[data-ndel]').forEach(el => {
          el.onclick = () => { notes.splice(parseInt(el.dataset.ndel, 10), 1); VL.phone.renderScreenContent(); };
        });
      }
    });

    VL.phone.registerApp({
      id: 'sheets',
      name: 'Таблицы',
      grad: 'linear-gradient(135deg, #10b981, #047857)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="12" y1="3" x2="12" y2="21"/></svg>',
      render: (bodyEl) => {
        const rows = VL.player.phone.tableRows;
        bodyEl.innerHTML = `
          <div style="display:flex;gap:6px;">
            <input id="vl-sh-item" placeholder="Статья / дело" style="flex:1;padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
            <input id="vl-sh-sum" placeholder="Сумма ₽" style="width:85px;padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
            <button id="vl-sh-add" style="padding:7px 10px;border-radius:8px;border:none;background:#10b981;color:#fff;font-weight:800;cursor:pointer;">+</button>
          </div>
          <div style="border:1px solid #334155;border-radius:10px;overflow:hidden;">
            ${rows.map((r, i) => `
              <div style="display:flex;justify-content:space-between;padding:7px 10px;border-bottom:1px solid #1e293b;font-size:11px;background:${i % 2 ? '#0f172a' : '#1e293b'};">
                <span>${r.item}</span><b style="color:#34d399;">${r.sum}</b>
              </div>
            `).join('')}
          </div>
        `;
        bodyEl.querySelectorAll('input').forEach(el => el.addEventListener('keydown', e => e.stopPropagation()));
        document.getElementById('vl-sh-add').onclick = () => {
          const item = document.getElementById('vl-sh-item').value.trim();
          const sum = document.getElementById('vl-sh-sum').value.trim();
          if (!item) return;
          rows.push({ item, sum: sum || '0 ₽' });
          VL.phone.renderScreenContent();
        };
      }
    });

    VL.phone.registerApp({
      id: 'docs_app',
      name: 'Документы',
      grad: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 18c1.5-2 8.5-2 10 0"/></svg>',
      render: (bodyEl) => {
        bodyEl.innerHTML = `
          <div style="font-size:11px;color:#94a3b8;">Быстрый электронный доступ к документам:</div>
          <button id="vl-pdoc-pass" style="padding:11px;border-radius:11px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-weight:800;text-align:left;cursor:pointer;">📘 Паспорт гражданина РФ</button>
          <button id="vl-pdoc-lic" style="padding:11px;border-radius:11px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-weight:800;text-align:left;cursor:pointer;">🪪 Лицензии и разрешения</button>
          <button id="vl-pdoc-med" style="padding:11px;border-radius:11px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-weight:800;text-align:left;cursor:pointer;">🏥 Медицинская карта</button>
          ${(VL.player.fraction && VL.player.fraction.id) ? `<button id="vl-pdoc-svc" style="padding:11px;border-radius:11px;border:1px solid #f43f5e;background:#0f172a;color:#fff;font-weight:800;text-align:left;cursor:pointer;">🎖️ Служебное удостоверение</button>` : ''}
        `;
        document.getElementById('vl-pdoc-pass').onclick = () => { if (VL.documents) VL.documents.openPassport(VL.player); };
        document.getElementById('vl-pdoc-lic').onclick = () => { if (VL.documents) VL.documents.openLicenses(VL.player); };
        document.getElementById('vl-pdoc-med').onclick = () => { if (VL.documents) VL.documents.openMedCard(VL.player); };
        const svcBtn = document.getElementById('vl-pdoc-svc');
        if (svcBtn) svcBtn.onclick = () => { if (VL.documents) VL.documents.openServiceId(VL.player); };
      }
    });
    VL.phone.registerApp({
      id: 'racing_game',
      name: 'Гонки ВЛ',
      grad: 'linear-gradient(135deg, #ef4444, #991b1b)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-4H7l-2 4v5z"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/></svg>',
      render: (bodyEl) => {
        bodyEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;">
            <span>Счёт: <b id="vl-rg-score" style="color:#facc15;">0</b></span>
            <span style="color:#94a3b8;">← / → кнопки снизу</span>
          </div>
          <canvas id="vl-rg-canvas" width="286" height="390" style="border-radius:12px;background:#0f172a;border:1px solid #334155;"></canvas>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button id="vl-rg-left" style="padding:10px;border-radius:10px;border:none;background:#1e293b;color:#fff;font-size:16px;font-weight:900;cursor:pointer;">◀ ВЛЕВО</button>
            <button id="vl-rg-right" style="padding:10px;border-radius:10px;border:none;background:#1e293b;color:#fff;font-size:16px;font-weight:900;cursor:pointer;">ВПРАВО ▶</button>
          </div>
        `;
        const cv = document.getElementById('vl-rg-canvas');
        const ctx = cv.getContext('2d');
        let lane = 1; // 0, 1, 2
        let score = 0;
        let obs = [{ lane: 0, y: -40 }, { lane: 2, y: -220 }];
        let alive = true;

        document.getElementById('vl-rg-left').onclick = () => { if (alive) lane = Math.max(0, lane - 1); };
        document.getElementById('vl-rg-right').onclick = () => { if (alive) lane = Math.min(2, lane + 1); };

        const loop = () => {
          if (!document.getElementById('vl-rg-canvas')) return;
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, cv.width, cv.height);

          // Разметка трассы
          ctx.strokeStyle = 'rgba(255,255,255,0.2)';
          ctx.setLineDash([14, 14]);
          ctx.beginPath();
          ctx.moveTo(95, 0); ctx.lineTo(95, 390);
          ctx.moveTo(190, 0); ctx.lineTo(190, 390);
          ctx.stroke();
          ctx.setLineDash([]);

          const px = 48 + lane * 95;
          // Машина игрока
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.roundRect(px - 18, 315, 36, 56, 8); ctx.fill();

          if (alive) {
            obs.forEach(o => {
              o.y += 4.5 + score * 0.05;
              const ox = 48 + o.lane * 95;
              ctx.fillStyle = '#ef4444';
              ctx.beginPath(); ctx.roundRect(ox - 18, o.y, 36, 56, 8); ctx.fill();

              if (o.lane === lane && o.y + 52 > 315 && o.y < 370) alive = false;
              if (o.y > 400) {
                o.y = -60;
                o.lane = Math.floor(Math.random() * 3);
                score++;
                const scEl = document.getElementById('vl-rg-score');
                if (scEl) scEl.textContent = score;
              }
            });
          } else {
            ctx.fillStyle = 'rgba(0,0,0,0.72)';
            ctx.fillRect(0, 150, cv.width, 80);
            ctx.fillStyle = '#facc15';
            ctx.font = '900 18px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`ФИНИШ! СЧЁТ: ${score}`, cv.width * 0.5, 196);
          }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
    });
    VL.phone.renderShell = function () {
      const ph = VL.player.phone;
      const model = VL.phoneModels[ph.modelId] || VL.phoneModels.iphone;
      const innerRadius = `${Math.max(10, parseInt(model.borderRadius, 10) - 8)}px`;

      phoneDock.innerHTML = `
        <div class="vl-phone-chassis" style="border-radius:${model.borderRadius};background:${model.frameGrad};">
          <div id="vl-ph-power-btn" class="vl-phone-power-btn" title="Выключить экран"></div>
          <div id="vl-phone-screen" class="vl-phone-screen" style="border-radius:${innerRadius};">
            <div class="vl-phone-power-veil"></div>
            <div class="vl-ph-statusbar">
              <span id="vl-ph-time">12:00</span>
              ${model.notchType === 'island' ? '<div class="vl-ph-island"><div style="width:8px;height:8px;border-radius:50%;background:#1e3a8a;"></div></div>' : '<div class="vl-ph-punch"></div>'}
              <span>5G • ${ph.battery}%</span>
            </div>
            <div id="vl-ph-content" style="flex:1;display:flex;flex-direction:column;overflow:hidden;"></div>
            <div id="vl-ph-home-bar" class="vl-ph-home-indicator" title="На рабочий стол">
              <div class="vl-ph-home-pill"></div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('vl-ph-power-btn').onclick = () => this.close();
      document.getElementById('vl-ph-home-bar').onclick = () => {
        if (this.currentApp) this.goHome();
        else this.close();
      };

      this.renderScreenContent();
    };

    VL.phone.renderScreenContent = function () {
      const ph = VL.player.phone;
      const contentEl = document.getElementById('vl-ph-content');
      if (!contentEl) return;

      const wp = VL.phoneWallpapers.find(w => w.id === ph.wallpaperId) || VL.phoneWallpapers[0];

      if (this.currentApp && this.customApps[this.currentApp]) {
        const app = this.customApps[this.currentApp];
        contentEl.style.background = '#0b0f19';
        contentEl.innerHTML = `
          <div class="vl-ph-app-view">
            <div class="vl-ph-app-head">
              <button id="vl-ph-back-home" style="border:none;background:transparent;color:#38bdf8;font-weight:800;cursor:pointer;">‹ Домой</button>
              <span>${app.name}</span>
              <span style="width:44px;"></span>
            </div>
            <div id="vl-ph-app-body" class="vl-ph-app-body"></div>
          </div>
        `;
        document.getElementById('vl-ph-back-home').onclick = () => this.goHome();
        app.render(document.getElementById('vl-ph-app-body'));
        return;
      }

      contentEl.style.background = wp.css;
      const timeStr = (VL.time && typeof VL.time.getFormattedTime === 'function') ? VL.time.getFormattedTime() : '15:30';
      const dateStr = (VL.calendar && typeof VL.calendar.getFormattedDate === 'function') ? VL.calendar.getFormattedDate() : '28.12.2026';
      const tempVal = (VL.weather && VL.weather.temperature !== undefined) ? `${VL.weather.temperature > 0 ? '+' : ''}${VL.weather.temperature.toFixed(1)}°C` : '+21.5°C';
      const wDesc = (VL.weather && VL.weather.label) || 'Ясно • Бриз';

      const allApps = Object.values(this.customApps);
      const dockIds = ['calls', 'sms', 'camera', 'yougram'];
      const gridApps = allApps.filter(a => !dockIds.includes(a.id));
      const dockApps = allApps.filter(a => dockIds.includes(a.id));

      const renderIcon = (a) => `
        <div class="vl-ph-app-btn" data-open-app="${a.id}">
          <div class="vl-ph-app-icon" style="background:${a.grad};">${a.svg}</div>
          <span class="vl-ph-app-lbl">${a.name}</span>
        </div>
      `;

      contentEl.innerHTML = `
        <div class="vl-ph-home">
          <div>
            <div class="vl-ph-widget-row">
              <div class="vl-ph-widget">
                <div style="font-size:9px;font-weight:800;color:#38bdf8;">ВЛАДИВОСТОК</div>
                <div style="font-size:21px;font-weight:900;line-height:1.1;margin:2px 0;">${timeStr}</div>
                <div style="font-size:10px;color:#cbd5e1;">${dateStr}</div>
              </div>
              <div class="vl-ph-widget">
                <div style="font-size:9px;font-weight:800;color:#facc15;">ПОГОДА</div>
                <div style="font-size:20px;font-weight:900;line-height:1.1;margin:2px 0;">${tempVal}</div>
                <div style="font-size:10px;color:#cbd5e1;">${wDesc}</div>
              </div>
            </div>

            <div class="vl-ph-apps-grid">
              ${gridApps.map(renderIcon).join('')}
            </div>
          </div>

          <div class="vl-ph-dock-bar">
            ${(dockApps.length ? dockApps : gridApps.slice(0, 4)).map(renderIcon).join('')}
          </div>
        </div>
      `;

      contentEl.querySelectorAll('[data-open-app]').forEach(btn => {
        btn.onclick = () => this.openApp(btn.dataset.openApp);
      });
    };

    VL.on('update', () => {
      if (!VL.phone.isOpen) return;
      const tEl = document.getElementById('vl-ph-time');
      if (tEl && VL.time && typeof VL.time.getFormattedTime === 'function') {
        tEl.textContent = VL.time.getFormattedTime();
      }
    });

    if (VL.radial && typeof VL.radial.onAction === 'function') {
      VL.radial.onAction('phone', () => VL.phone.open());
    }

    VL.on('input:keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyP') {
        e.preventDefault();
        if (VL.phone.isOpen) VL.phone.close();
        else VL.phone.open();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && VL.phone.isOpen) {
        e.stopImmediatePropagation();
        VL.phone.close();
      }
    }, true);
  });
})();
