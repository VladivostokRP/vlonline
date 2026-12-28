(function () {
  'use strict';

  VL.registerModule('phone_mega_upgrade', function (VL) {
    if (!VL.phone) return;

    // 1. ФИКС РАЗМЫТОСТИ ШРИФТА: убираем остаточный 3D-наклон rotateY(-4deg) после вылета телефона справа
    const sharpStyle = document.createElement('style');
    sharpStyle.textContent = `
      #vl-phone-dock.open .vl-phone-chassis {
        transform: translateX(0px) rotateY(0deg) scale(1) !important;
        -webkit-font-smoothing: antialiased;
        text-rendering: optimizeLegibility;
      }
      .vl-ph-android-navbar {
        height: 28px; background: rgba(5, 8, 15, 0.96);
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        display: flex; align-items: center; justify-content: space-around;
        padding: 0 28px; flex-shrink: 0;
      }
      .vl-ph-nav-btn {
        background: transparent; border: none; color: #cbd5e1;
        font-size: 14px; font-weight: 800; cursor: pointer; padding: 2px 14px;
        border-radius: 6px; transition: background 0.14s, color 0.14s;
      }
      .vl-ph-nav-btn:hover { background: rgba(255, 255, 255, 0.12); color: #fff; }
    `;
    document.head.appendChild(sharpStyle);

    // 2. 10 ХУДОЖЕСТВЕННЫХ ОБОЕВ С КАРТИНКАМИ (Data-URI SVG пейзажи + градиенты)
    const makeArtBg = (svgBody) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://w3.org' viewBox='0 0 320 640'>${svgBody}</svg>`)}") center/cover no-repeat`;

    VL.phoneWallpapers = [
      {
        id: 'wp_art_bridge',
        name: 'Золотой мост (Арт)',
        css: makeArtBg(`<defs><linearGradient id='g1' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#0f172a'/><stop offset='55%' stop-color='#1e3a8a'/><stop offset='100%' stop-color='#f59e0b'/></linearGradient></defs><rect width='320' height='640' fill='url(#g1)'/><circle cx='230' cy='210' r='44' fill='#fde047' opacity='0.85'/><path d='M0 440 Q160 390 320 440 L320 640 L0 640 Z' fill='#090d16'/><path d='M75 440 L95 220 L115 440 M205 440 L225 220 L245 440' stroke='#facc15' stroke-width='5' fill='none'/><path d='M0 370 Q160 340 320 370' stroke='#f8fafc' stroke-width='4' fill='none'/>`)
      },
      {
        id: 'wp_art_lighthouse',
        name: 'Маяк Токаревского',
        css: makeArtBg(`<defs><linearGradient id='g2' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#0284c7'/><stop offset='60%' stop-color='#38bdf8'/><stop offset='100%' stop-color='#0f172a'/></linearGradient></defs><rect width='320' height='640' fill='url(#g2)'/><path d='M0 470 L320 470 L320 640 L0 640 Z' fill='#0c4a6e'/><rect x='145' y='280' width='30' height='160' fill='#f8fafc'/><rect x='145' y='320' width='30' height='30' fill='#dc2626'/><rect x='145' y='380' width='30' height='30' fill='#dc2626'/><polygon points='140,280 180,280 160,255' fill='#dc2626'/><circle cx='160' cy='272' r='8' fill='#fde047'/>`)
      },
      {
        id: 'wp_art_cyber',
        name: 'Кибер-Владивосток',
        css: makeArtBg(`<rect width='320' height='640' fill='#090514'/><circle cx='160' cy='260' r='110' fill='none' stroke='#ec4899' stroke-width='3'/><circle cx='160' cy='260' r='82' fill='none' stroke='#38bdf8' stroke-width='2'/><path d='M0 420 L320 420 M0 460 L320 460 M0 510 L320 510 M0 570 L320 570' stroke='#8b5cf6' stroke-width='1.5' opacity='0.5'/>`)
      },
      {
        id: 'wp_art_mountains',
        name: 'Сопки Приморья',
        css: makeArtBg(`<defs><linearGradient id='g3' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#1e1b4b'/><stop offset='100%' stop-color='#065f46'/></linearGradient></defs><rect width='320' height='640' fill='url(#g3)'/><polygon points='0,460 110,270 230,460' fill='#064e3b'/><polygon points='120,480 240,250 320,480' fill='#022c22'/><circle cx='70' cy='150' r='26' fill='#f8fafc' opacity='0.9'/>`)
      },
      {
        id: 'wp_art_sport',
        name: 'Ночной Дрифт ВЛ',
        css: makeArtBg(`<rect width='320' height='640' fill='#05080f'/><path d='M20 520 L140 240 M300 520 L180 240' stroke='#38bdf8' stroke-width='3'/><path d='M70 520 L150 240 M250 520 L170 240' stroke='#f43f5e' stroke-width='2'/>`)
      },
      { id: 'wp_titan',  name: 'Титан Про (Тёмный)', css: 'linear-gradient(180deg, #18181b 0%, #09090b 100%)' },
      { id: 'wp_ocean',  name: 'Японское море',       css: 'linear-gradient(160deg, #0c4a6e 0%, #0284c7 50%, #0f172a 100%)' },
      { id: 'wp_gold',   name: 'Золотой Рог',         css: 'linear-gradient(155deg, #451a03 0%, #b45309 50%, #0f172a 100%)' }
    ];

    // 4 ПАКА ИКОНОК ПРИЛОЖЕНИЙ (Классика, Неон, Титан, Минимал)
    VL.phoneIconPacks = {
      classic: { name: 'Классика ОС', border: 'none', filter: 'none', radius: '13px' },
      neon:    { name: 'Неон ВЛ',     border: '1.5px solid #38bdf8', filter: 'drop-shadow(0 0 6px rgba(56,189,248,0.65))', radius: '15px' },
      titan:   { name: 'Строгий Титан', border: '1px solid rgba(255,255,255,0.25)', filter: 'saturate(0.35) contrast(1.2)', radius: '10px' },
      round:   { name: 'Круглые (One UI)', border: 'none', filter: 'none', radius: '50%' }
    };

    // История открытых приложений для кнопки «Недавние» на Android
    VL.phone.recentApps = VL.phone.recentApps || [];
    const origOpenApp = VL.phone.openApp.bind(VL.phone);
    VL.phone.openApp = function (appId) {
      if (appId && appId !== 'recents_view') {
        this.recentApps = [appId, ...this.recentApps.filter(x => x !== appId)].slice(0, 6);
      }
      origOpenApp(appId);
    };

    // Переопределяем renderShell: iOS — полоска снизу, Android (Samsung / Tecno) — 3 системные кнопки (Назад, Домой, Недавние)
    VL.phone.renderShell = function () {
      const ph = VL.player.phone;
      const model = VL.phoneModels[ph.modelId] || VL.phoneModels.iphone;
      const innerRadius = `${Math.max(10, parseInt(model.borderRadius, 10) - 8)}px`;
      const isAndroid = model.id !== 'iphone';

      const bottomNavHtml = isAndroid
        ? `<div class="vl-ph-android-navbar">
             <button id="vl-nav-back" class="vl-ph-nav-btn" title="Назад">◁</button>
             <button id="vl-nav-home" class="vl-ph-nav-btn" title="Домой">○</button>
             <button id="vl-nav-recents" class="vl-ph-nav-btn" title="Недавние приложения">▢</button>
           </div>`
        : `<div id="vl-ph-home-bar" class="vl-ph-home-indicator" title="На рабочий стол">
             <div class="vl-ph-home-pill"></div>
           </div>`;

      const phoneDock = document.getElementById('vl-phone-dock');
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
            ${bottomNavHtml}
          </div>
        </div>
      `;

      document.getElementById('vl-ph-power-btn').onclick = () => this.close();

      if (isAndroid) {
        document.getElementById('vl-nav-back').onclick = () => {
          if (this.currentApp) this.goHome();
          else this.close();
        };
        document.getElementById('vl-nav-home').onclick = () => this.goHome();
        document.getElementById('vl-nav-recents').onclick = () => this.openRecentsScreen();
      } else {
        document.getElementById('vl-ph-home-bar').onclick = () => {
          if (this.currentApp) this.goHome();
          else this.close();
        };
      }

      this.renderScreenContent();
    };

    // Экран «Недавние приложения» для Android
    VL.phone.openRecentsScreen = function () {
      const contentEl = document.getElementById('vl-ph-content');
      if (!contentEl) return;
      this.currentApp = 'recents_view';
      const list = this.recentApps.map(id => this.customApps[id]).filter(Boolean);

      contentEl.style.background = '#090d16';
      contentEl.innerHTML = `
        <div style="padding:12px;display:flex;flex-direction:column;gap:8px;flex:1;overflow-y:auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <b style="font-size:13px;color:#38bdf8;">НЕДАВНИЕ ПРИЛОЖЕНИЯ</b>
            ${list.length ? `<button id="vl-rec-clear" style="padding:4px 9px;border-radius:7px;border:none;background:#dc2626;color:#fff;font-size:10px;font-weight:800;cursor:pointer;">Закрыть все</button>` : ''}
          </div>
          ${list.length ? list.map(a => `
            <div data-recopen="${a.id}" style="padding:11px;border-radius:12px;background:#1e293b;border:1px solid rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
              <div style="display:flex;align-items:center;gap:10px;">
                <div style="width:32px;height:32px;border-radius:8px;background:${a.grad};display:flex;align-items:center;justify-content:center;">${a.svg}</div>
                <b style="font-size:12.5px;">${a.name}</b>
              </div>
              <span style="color:#38bdf8;font-size:11px;">Открыть ›</span>
            </div>
          `).join('') : '<div style="text-align:center;color:#64748b;margin-top:40px;font-size:12px;">Нет запущенных приложений</div>'}
        </div>
      `;

      const clr = document.getElementById('vl-rec-clear');
      if (clr) clr.onclick = () => { this.recentApps = []; this.openRecentsScreen(); };
      contentEl.querySelectorAll('[data-recopen]').forEach(el => {
        el.onclick = () => this.openApp(el.dataset.recopen);
      });
    };
    // Применяем выбранный пак иконок к рабочему столу после рендера
    const prevRenderScreen = VL.phone.renderScreenContent.bind(VL.phone);
    VL.phone.renderScreenContent = function () {
      prevRenderScreen();
      const ph = VL.player.phone || {};
      const pack = VL.phoneIconPacks[ph.iconPack || 'classic'] || VL.phoneIconPacks.classic;
      document.querySelectorAll('.vl-ph-app-icon').forEach(ic => {
        ic.style.border = pack.border;
        ic.style.filter = pack.filter;
        ic.style.borderRadius = pack.radius;
      });
    };

    // Обновляем «Настройки»: выбор из 10 обоев-картин и 4 стилей иконок
    VL.phone.registerApp({
      id: 'settings',
      name: 'Настройки',
      grad: 'linear-gradient(135deg, #64748b, #334155)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
      render: (bodyEl) => {
        const ph = VL.player.phone;
        const model = VL.phoneModels[ph.modelId] || VL.phoneModels.iphone;
        const curPack = ph.iconPack || 'classic';

        bodyEl.innerHTML = `
          <div style="padding:10px;border-radius:12px;background:#1e293b;font-size:11px;">
            <div style="font-weight:900;color:#38bdf8;font-size:13px;">${model.name}</div>
            <div style="color:#cbd5e1;margin-top:2px;">Система: <b>${model.os}</b> • Тел: <b>${ph.number}</b></div>
          </div>

          <div style="font-size:10.5px;font-weight:800;color:#94a3b8;">СТИЛЬ ИКОНОК ПРИЛОЖЕНИЙ</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            ${Object.keys(VL.phoneIconPacks).map(pk => `
              <button data-ipack="${pk}" style="padding:7px;border-radius:8px;border:1.5px solid ${curPack === pk ? '#38bdf8' : '#334155'};background:#0f172a;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">
                ${VL.phoneIconPacks[pk].name}
              </button>
            `).join('')}
          </div>

          <div style="font-size:10.5px;font-weight:800;color:#94a3b8;">ОБОИ РАБОЧЕГО СТОЛА</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
            ${VL.phoneWallpapers.map(w => `
              <div data-wp="${w.id}" style="height:64px;border-radius:10px;background:${w.css};border:2px solid ${ph.wallpaperId === w.id ? '#38bdf8' : 'rgba(255,255,255,0.16)'};cursor:pointer;display:flex;align-items:flex-end;padding:5px;font-size:9px;font-weight:800;text-shadow:0 1px 3px #000;">
                ${w.name}
              </div>
            `).join('')}
          </div>
        `;

        bodyEl.querySelectorAll('[data-ipack]').forEach(btn => {
          btn.onclick = () => { ph.iconPack = btn.dataset.ipack; VL.phone.renderScreenContent(); };
        });
        bodyEl.querySelectorAll('[data-wp]').forEach(el => {
          el.onclick = () => { ph.wallpaperId = el.dataset.wp; VL.phone.renderScreenContent(); };
        });
      }
    });

    // ВИРТУАЛЬНЫЕ «ДОКУМЕНТЫ» ПРЯМО ВНУТРИ ЭКРАНА ТЕЛЕФОНА (не открывают большие бумажные бланки на весь экран!)
    VL.phone.registerApp({
      id: 'docs_app',
      name: 'Документы',
      grad: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 18c1.5-2 8.5-2 10 0"/></svg>',
      render: (bodyEl) => {
        const p = VL.player.passport || {};
        const lic = VL.player.licenses || {};
        const mc = VL.player.medCard || {};
        const fr = VL.player.fraction || {};

        const renderMenu = () => {
          bodyEl.innerHTML = `
            <div style="font-size:10.5px;color:#94a3b8;">Цифровые копии в реестре Приморского края:</div>
            <button data-vdoc="pass" style="padding:11px;border-radius:11px;border:1px solid #38bdf8;background:#1e293b;color:#fff;font-size:11.5px;font-weight:800;text-align:left;cursor:pointer;">📘 Цифровой Паспорт РФ</button>
            <button data-vdoc="lic" style="padding:11px;border-radius:11px;border:1px solid #38bdf8;background:#1e293b;color:#fff;font-size:11.5px;font-weight:800;text-align:left;cursor:pointer;">🪪 Водительское и лицензии</button>
            <button data-vdoc="med" style="padding:11px;border-radius:11px;border:1px solid #34d399;background:#1e293b;color:#fff;font-size:11.5px;font-weight:800;text-align:left;cursor:pointer;">🏥 Электронная медкарта</button>
            ${fr.id ? `<button data-vdoc="svc" style="padding:11px;border-radius:11px;border:1px solid #f43f5e;background:#1e293b;color:#fff;font-size:11.5px;font-weight:800;text-align:left;cursor:pointer;">🎖️ Служебный жетон / удостоверение</button>` : ''}
          `;

          bodyEl.querySelectorAll('[data-vdoc]').forEach(btn => {
            btn.onclick = () => {
              const type = btn.dataset.vdoc;
              let cardHtml = '';
              if (type === 'pass') {
                cardHtml = `
                  <div style="padding:12px;border-radius:13px;background:linear-gradient(145deg,#1e3a8a,#0f172a);border:1px solid #38bdf8;font-size:11px;line-height:1.6;">
                    <div style="font-weight:900;color:#38bdf8;font-size:12px;margin-bottom:6px;">ЭЛЕКТРОННЫЙ ПАСПОРТ РФ</div>
                    <div>ФИО: <b>${p.lastName} ${p.firstName}</b></div>
                    <div>Серия и номер: <b>${p.series} ${p.number}</b></div>
                    <div>Пол: <b>${p.gender}</b> • Дата рожд.: <b>${p.birthDate}</b></div>
                    <div>Прописка: <b>${p.registrationAddress}</b></div>
                    <div>Законопослушность: <b>${p.lawfulness}</b> • Судимости: <b>${p.convictions}</b></div>
                  </div>
                `;
              } else if (type === 'lic') {
                cardHtml = `
                  <div style="padding:12px;border-radius:13px;background:#1e293b;border:1px solid #38bdf8;font-size:11px;line-height:1.7;">
                    <div style="font-weight:900;color:#38bdf8;font-size:12px;margin-bottom:6px;">ЦИФРОВЫЕ ЛИЦЕНЗИИ</div>
                    <div>Категория B: <b>${lic.driverB || 'Отсутствует'}</b></div>
                    <div>Категории C/D: <b>${lic.driverCD || 'Отсутствует'}</b></div>
                    <div>Водный т/с: <b>${lic.water || 'Отсутствует'}</b></div>
                    <div>Воздушный т/с: <b>${lic.air || 'Отсутствует'}</b></div>
                    <div>Оружие: <b>${lic.weapon || 'Отсутствует'}</b></div>
                  </div>
                `;
              } else if (type === 'med') {
                cardHtml = `
                  <div style="padding:12px;border-radius:13px;background:#064e3b;border:1px solid #34d399;font-size:11px;line-height:1.6;">
                    <div style="font-weight:900;color:#6ee7b7;font-size:12px;margin-bottom:6px;">ЭЛЕКТРОННАЯ МЕДКАРТА №${mc.series}</div>
                    <div>Пациент: <b>${VL.player.name}</b></div>
                    <div>Статус: <b>${mc.status}</b></div>
                    <div>Дата выдачи: <b>${mc.issueDate}</b></div>
                    <div>Врач: <b>${mc.doctorName}</b></div>
                  </div>
                `;
              } else if (type === 'svc') {
                cardHtml = `
                  <div style="padding:12px;border-radius:13px;background:linear-gradient(145deg,#7f1d1d,#1e1b4b);border:1px solid #f43f5e;font-size:11px;line-height:1.6;">
                    <div style="font-weight:900;color:#fda4af;font-size:12px;margin-bottom:6px;">ЦИФРОВОЕ УДОСТОВЕРЕНИЕ</div>
                    <div>Ведомство: <b>${fr.name}</b></div>
                    <div>Сотрудник: <b>${VL.player.name}</b></div>
                    <div>Должность / Чин: <b>${fr.rankTitle || `Ранг ${fr.rank}`}</b></div>
                    <div>Отдел: <b>${fr.department || 'Основной'}</b></div>
                  </div>
                `;
              }
              bodyEl.innerHTML = `${cardHtml}<button id="vl-vdoc-back" style="padding:8px;border-radius:9px;border:1px solid #475569;background:transparent;color:#cbd5e1;font-size:11px;font-weight:800;cursor:pointer;">‹ К списку документов</button>`;
              document.getElementById('vl-vdoc-back').onclick = renderMenu;
            };
          });
        };
        renderMenu();
      }
    });

    // Повышение бодрости при игре в «Гонки ВЛ»
    VL.on('update', (dt) => {
      if (VL.phone && VL.phone.isOpen && VL.phone.currentApp === 'racing_game') {
        if (typeof VL.player.addVigour === 'function') {
          VL.player.addVigour(0.65 * dt);
        } else {
          VL.player.vigour = Math.min(100, (VL.player.vigour || 100) + 0.65 * dt);
        }
      }
    });
    VL.phoneTripod = VL.phoneTripod || null; // { x, y, yaw, pitch } — поставленный на землю телефон

    // Отрисовка штатива с телефоном в игровом мире, когда включён режим «Поставить телефон»
    VL.registerLayer('entities', (c) => {
      if (!VL.phoneTripod) return;
      const scr = VL.worldToScreen(VL.phoneTripod.x, VL.phoneTripod.y, 0);
      const s = scr.scale * 1.15;
      c.save();
      c.translate(scr.x, scr.y);
      c.scale(s, s);
      // Тренога штатива
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, -34); c.lineTo(-10, 0);
      c.moveTo(0, -34); c.lineTo(10, 0);
      c.moveTo(0, -34); c.lineTo(0, 2);
      c.stroke();
      // Смартфон на штативе + красный индикатор записи
      c.fillStyle = '#0f172a';
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 1.4;
      c.beginPath(); c.roundRect(-7, -46, 14, 12, 2); c.fill(); c.stroke();
      c.fillStyle = '#ef4444';
      c.beginPath(); c.arc(0, -40, 2.5, 0, Math.PI * 2); c.fill();
      c.restore();
    }, 49);

    VL.phone.registerApp({
      id: 'camera',
      name: 'Камера',
      grad: 'linear-gradient(135deg, #334155, #0f172a)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
      render: (bodyEl) => {
        const ph = VL.player.phone;
        const model = VL.phoneModels[ph.modelId] || VL.phoneModels.iphone;
        let camMode = 'rear'; // 'rear' (обычная) | 'selfie' (фронтальная) | 'tripod' (штатив)
        let filterId = 'normal';
        let vlogOverlay = false;
        let yawDeg = 0;   // Ф / В поворот влево-вправо (-180..180)
        let pitchDeg = 0; // Ц / Ы наклон вверх-вниз (-60..60)
        let isRecording = false;
        let recSeconds = 0;
        let recInterval = null;

        // Управление ракурсом обычной камеры клавишами Ф/В и Ц/Ы
        const onCamKey = (e) => {
          if (!document.getElementById('vl-cam2-vf')) {
            window.removeEventListener('keydown', onCamKey);
            return;
          }
          if (camMode !== 'rear') return;
          if (e.code === 'KeyA') yawDeg = (yawDeg - 14 + 360) % 360;
          if (e.code === 'KeyD') yawDeg = (yawDeg + 14) % 360;
          if (e.code === 'KeyW') pitchDeg = Math.max(-55, pitchDeg - 10);
          if (e.code === 'KeyS') pitchDeg = Math.min(55, pitchDeg + 10);
        };
        window.addEventListener('keydown', onCamKey);

        const renderCamUi = () => {
          bodyEl.style.padding = '7px';
          bodyEl.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:9.5px;color:#94a3b8;font-weight:800;">
              <span>${camMode === 'selfie' ? 'СЕЛФИ-КАМЕРА' : (camMode === 'tripod' ? 'ШТАТИВ (В ПОЛНЫЙ РОСТ)' : `ОБЗОР ${yawDeg}° / ${pitchDeg}°`)}</span>
              <button id="vl-cam-tripod-btn" style="padding:3px 7px;border-radius:6px;border:1px solid ${camMode === 'tripod' ? '#ef4444' : '#38bdf8'};background:#0f172a;color:${camMode === 'tripod' ? '#f87171' : '#38bdf8'};font-size:9px;font-weight:800;cursor:pointer;">
                ${camMode === 'tripod' ? 'Забрать телефон' : '📍 Поставить телефон'}
              </button>
            </div>

            <div style="position:relative;width:100%;height:310px;border-radius:13px;overflow:hidden;border:1px solid #334155;background:#000;">
              <canvas id="vl-cam2-vf" width="296" height="310" style="width:100%;height:100%;display:block;"></canvas>
              ${isRecording ? `<div style="position:absolute;top:8px;left:8px;padding:3px 8px;border-radius:6px;background:rgba(220,38,38,0.88);color:#fff;font-size:10px;font-weight:900;">● REC 00:${String(recSeconds).padStart(2, '0')}</div>` : ''}
              ${camMode === 'rear' ? `<div style="position:absolute;bottom:6px;left:0;right:0;text-align:center;font-size:9px;color:rgba(255,255,255,0.8);text-shadow:0 1px 2px #000;">Ф / В — поворот по кругу • Ц / Ы — вверх / вниз</div>` : ''}
            </div>

            <!-- Фильтры и настройки влога -->
            <div style="display:flex;gap:4px;justify-content:space-between;">
              <button data-cflt="normal" style="flex:1;padding:4px;border-radius:6px;border:1px solid ${filterId === 'normal' ? '#38bdf8' : '#334155'};background:#0f172a;color:#fff;font-size:9.5px;font-weight:800;cursor:pointer;">Авто</button>
              <button data-cflt="golden" style="flex:1;padding:4px;border-radius:6px;border:1px solid ${filterId === 'golden' ? '#38bdf8' : '#334155'};background:#0f172a;color:#fbbf24;font-size:9.5px;font-weight:800;cursor:pointer;">Закат</button>
              <button data-cflt="neon"   style="flex:1;padding:4px;border-radius:6px;border:1px solid ${filterId === 'neon' ? '#38bdf8' : '#334155'};background:#0f172a;color:#c084fc;font-size:9.5px;font-weight:800;cursor:pointer;">Неон</button>
              <button id="vl-cam-vlog-frame" style="flex:1;padding:4px;border-radius:6px;border:1px solid ${vlogOverlay ? '#ec4899' : '#334155'};background:#0f172a;color:#f472b6;font-size:9.5px;font-weight:800;cursor:pointer;">Влог-рамка</button>
            </div>

            <!-- Кнопки: Галерея | Фото | Видео REC | Смена камеры -->
            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;padding:0 6px;">
              <button id="vl-c2-gal" style="width:40px;height:40px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#fff;font-size:9.5px;font-weight:800;cursor:pointer;">Фото<br>${ph.photos.length}</button>
              <button id="vl-c2-snap" style="width:52px;height:52px;border-radius:50%;border:3.5px solid #fff;background:rgba(255,255,255,0.22);cursor:pointer;" title="Сделать фото"></button>
              <button id="vl-c2-rec" style="width:52px;height:52px;border-radius:50%;border:3.5px solid #ef4444;background:${isRecording ? '#ef4444' : 'rgba(239,68,68,0.25)'};color:#fff;font-size:10px;font-weight:900;cursor:pointer;" title="Записать видео">${isRecording ? 'СТОП' : 'REC'}</button>
              <button id="vl-c2-flip" style="width:40px;height:40px;border-radius:50%;border:1px solid #475569;background:#1e293b;color:#38bdf8;font-size:15px;font-weight:900;cursor:pointer;" title="Селфи / Основная">⇄</button>
            </div>
          `;

          const vf = document.getElementById('vl-cam2-vf');
          const drawLoop = () => {
            if (!document.getElementById('vl-cam2-vf')) return;
            const ctx = vf.getContext('2d');
            const w = vf.width, h = vf.height;
            ctx.clearRect(0, 0, w, h);

            const mainCv = VL.canvas;
            if (mainCv && typeof VL.worldToScreen === 'function') {
              // Определяем точку фокуса камеры (игрок или поставленный на землю штатив)
              const anchorX = (camMode === 'tripod' && VL.phoneTripod) ? VL.phoneTripod.x : VL.player.x;
              const anchorY = (camMode === 'tripod' && VL.phoneTripod) ? VL.phoneTripod.y : VL.player.y;
              const scr = VL.worldToScreen(anchorX, anchorY, 0);

              const panX = camMode === 'rear' ? Math.sin((yawDeg * Math.PI) / 180) * 190 : 0;
              const panY = camMode === 'rear' ? (pitchDeg * 2.2) : 0;

              const cropW = Math.min(mainCv.width, camMode === 'tripod' ? 420 : 380);
              const cropH = Math.round(cropW * (h / w));
              const sx = Math.max(0, Math.min(mainCv.width - cropW, scr.x + panX - cropW * 0.5));
              const sy = Math.max(0, Math.min(mainCv.height - cropH, scr.y + panY - cropH * 0.65));

              ctx.drawImage(mainCv, sx, sy, cropW, cropH, 0, 0, w, h);
            }

            if (camMode === 'selfie' && typeof VL.renderCharacterModel === 'function') {
              VL.renderCharacterModel(ctx, VL.player, w * 0.52, h + 115, 3.4, { staticPose: true, forceFacing: 'down' });
            }

            if (filterId === 'golden') { ctx.fillStyle = 'rgba(245, 158, 11, 0.18)'; ctx.fillRect(0, 0, w, h); }
            if (filterId === 'neon')   { ctx.fillStyle = 'rgba(139, 92, 246, 0.2)'; ctx.fillRect(0, 0, w, h); }

            if (vlogOverlay) {
              ctx.strokeStyle = 'rgba(255,255,255,0.85)';
              ctx.lineWidth = 2;
              ctx.strokeRect(10, 10, w - 20, h - 20);
              ctx.fillStyle = '#fff';
              ctx.font = '800 10px sans-serif';
              ctx.fillText(`VLOG • ${VL.player.name.toUpperCase()} • ВЛАДИВОСТОК`, 18, h - 18);
            }

            requestAnimationFrame(drawLoop);
          };
          requestAnimationFrame(drawLoop);

          bodyEl.querySelectorAll('[data-cflt]').forEach(b => {
            b.onclick = () => { filterId = b.dataset.cflt; renderCamUi(); };
          });
          document.getElementById('vl-cam-vlog-frame').onclick = () => { vlogOverlay = !vlogOverlay; renderCamUi(); };

          document.getElementById('vl-cam-tripod-btn').onclick = () => {
            if (camMode === 'tripod') {
              camMode = 'rear';
              VL.phoneTripod = null;
              VL.addChatMessage(`${VL.player.name} забрал(а) телефон со штатива.`, '#d8b4fe');
            } else {
              camMode = 'tripod';
              VL.phoneTripod = { x: VL.player.x + 55, y: VL.player.y + 18 };
              VL.addChatMessage(`${VL.player.name} установил(а) телефон на штатив. Теперь вы в кадре в полный рост!`, '#38bdf8');
            }
            renderCamUi();
          };

          document.getElementById('vl-c2-flip').onclick = () => {
            VL.phoneTripod = null;
            camMode = camMode === 'selfie' ? 'rear' : 'selfie';
            renderCamUi();
          };

          document.getElementById('vl-c2-gal').onclick = () => VL.phone.openApp('gallery');

          document.getElementById('vl-c2-snap').onclick = () => {
            const dataUrl = vf.toDataURL('image/jpeg', 0.9);
            const tStr = (VL.time && VL.time.getFormattedTime) ? VL.time.getFormattedTime() : '15:45';
            ph.photos.unshift({ id: `ph_${Date.now()}`, dataUrl, device: model.name, timestamp: `Сегодня, ${tStr}` });
            VL.addChatMessage(`${VL.player.name} сделал(а) снимок на ${model.name}.`, '#d8b4fe');
            renderCamUi();
          };

          document.getElementById('vl-c2-rec').onclick = () => {
            if (!isRecording) {
              isRecording = true;
              recSeconds = 0;
              recInterval = setInterval(() => { recSeconds++; }, 1000);
              VL.addChatMessage(`${VL.player.name} начал(а) видеозапись на телефон...`, '#f43f5e');
              renderCamUi();
            } else {
              isRecording = false;
              clearInterval(recInterval);
              const dataUrl = vf.toDataURL('image/jpeg', 0.9);
              const tStr = (VL.time && VL.time.getFormattedTime) ? VL.time.getFormattedTime() : '15:46';
              ph.photos.unshift({ id: `vid_${Date.now()}`, dataUrl, isVideo: true, duration: recSeconds, device: model.name, timestamp: `ВИДЕО (${recSeconds}с) • ${tStr}` });
              VL.addChatMessage(`${VL.player.name} сохранил(а) видеоролик (${recSeconds} сек.) в Галерею!`, '#4ade80');
              renderCamUi();
            }
          };
        };

        renderCamUi();
      }
    });
    // 4. ЖИВОЙ YOUGRAM ОТ БОТОВ + ПОИСК + ПОЛНЫЙ КАСТОМ ПРОФИЛЯ
    if (VL.yougramData) {
      VL.yougramData.userProfile = VL.yougramData.userProfile || {
        banner: 'linear-gradient(135deg, #0284c7, #1e3a8a, #f59e0b)',
        bio: 'Живу во Владивостоке. Снимаю влоги с набережной и слежу за жизнью города!',
        work: 'Не указано',
        marital: 'Не женат'
      };

      const CITIZEN_POSTS = [
        { tag: 'ВЛАДИВОСТОК', text: 'Вышел прогуляться по набережной — свежий морской воздух и отличный вид на бухту!' },
        { tag: 'АВТО ВЛ', text: 'Кто знает, во сколько сегодня сбор на вечерний проезд по Золотому мосту?' },
        { tag: 'ВЛОГ', text: 'Записал короткое видео с центральной улицы. Город оживает на глазах!' },
        { tag: 'ОБЩЕНИЕ', text: 'Ищу компанию для совместного патруля или поездки по Приморью, пишите в Direct!' }
      ];

      VL.generateCitizenYougramPost = function () {
        const bots = VL.npcs || [];
        const bot = bots.length ? bots[Math.floor(Math.random() * bots.length)] : { name: 'Дмитрий Лебедев', id: 99 };
        const tpl = CITIZEN_POSTS[Math.floor(Math.random() * CITIZEN_POSTS.length)];
        const tStr = (VL.time && VL.time.getFormattedTime) ? VL.time.getFormattedTime() : '16:00';
        const firstLow = (bot.name.split(' ')[0] || 'user').toLowerCase();

        VL.yougramData.posts.unshift({
          id: `yg_cit_${Date.now()}_${Math.floor(Math.random() * 999)}`,
          author: bot.name,
          handle: `@${firstLow}_vl${bot.id}`,
          verified: false,
          tag: tpl.tag,
          text: tpl.text,
          likes: 3 + Math.floor(Math.random() * 45),
          liked: false,
          comments: [],
          time: `Сегодня, ${tStr}`
        });
      };

      if (VL.yougramData.posts.length < 4) {
        VL.generateCitizenYougramPost();
        VL.generateCitizenYougramPost();
      }
    }

    VL.phone.registerApp({
      id: 'yougram',
      name: 'Yougram',
      grad: 'linear-gradient(135deg, #f43f5e, #ec4899, #8b5cf6)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>',
      render: (bodyEl) => {
        let activeTab = VL.phone._pendingYougramPhoto ? 'create' : 'feed';
        let searchQuery = '';
        let editingProfile = false;

        const renderYg = () => {
          const fr = VL.player.fraction || {};
          const prof = VL.yougramData.userProfile;
          const pPass = VL.player.passport || {};
          prof.work = fr.id ? `${fr.name} (${fr.rankTitle || 'Сотрудник'})` : 'Гражданин Владивостока';
          prof.marital = pPass.maritalStatus || prof.marital;

          bodyEl.style.padding = '0';
          bodyEl.innerHTML = `
            <div id="vl-yg2-main" style="flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;"></div>
            <div class="vl-yg-tabs">
              <button class="vl-yg-tab-btn ${activeTab === 'feed' ? 'active' : ''}" data-ygt="feed">Лента</button>
              <button class="vl-yg-tab-btn ${activeTab === 'create' ? 'active' : ''}" data-ygt="create">+ Пост</button>
              <button class="vl-yg-tab-btn ${activeTab === 'direct' ? 'active' : ''}" data-ygt="direct">Чаты</button>
              <button class="vl-yg-tab-btn ${activeTab === 'profile' ? 'active' : ''}" data-ygt="profile">Профиль</button>
            </div>
          `;

          bodyEl.querySelectorAll('[data-ygt]').forEach(b => {
            b.onclick = () => { activeTab = b.dataset.ygt; editingProfile = false; renderYg(); };
          });

          const main = document.getElementById('vl-yg2-main');

          if (activeTab === 'feed') {
            const q = searchQuery.toLowerCase();
            const posts = VL.yougramData.posts.filter(p =>
              !q || p.author.toLowerCase().includes(q) || p.text.toLowerCase().includes(q) || (p.tag || '').toLowerCase().includes(q)
            );

            const postsHtml = posts.map((p, i) => `
              <div class="vl-yg-post">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <b style="color:#fff;">${p.author}</b>${p.verified ? '<span style="color:#38bdf8;margin-left:4px;">☑</span>' : ''}
                    <div style="font-size:9px;color:#94a3b8;">${p.handle} • ${p.time}</div>
                  </div>
                  <span style="font-size:9px;color:#f472b6;font-weight:800;">#${p.tag || 'ВЛ'}</span>
                </div>
                ${p.photoUrl ? `<img src="${p.photoUrl}" style="width:100%;height:155px;object-fit:cover;border-radius:8px;">` : ''}
                <div style="color:#e2e8f0;line-height:1.35;">${p.text}</div>
                <button data-lk="${i}" style="align-self:flex-start;border:none;background:transparent;color:${p.liked ? '#f43f5e' : '#94a3b8'};font-size:11px;font-weight:800;cursor:pointer;">
                  ${p.liked ? '♥' : '♡'} ${p.likes}
                </button>
              </div>
            `).join('');

            main.innerHTML = `
              <div style="display:flex;gap:5px;">
                <input id="vl-yg2-search" placeholder="Поиск постов, людей, #тегов..." value="${searchQuery}" style="flex:1;padding:7px 9px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
                <button id="vl-yg2-refresh" title="Обновить ленту жителей" style="padding:0 10px;border-radius:8px;border:none;background:#ec4899;color:#fff;font-weight:900;cursor:pointer;">↻</button>
              </div>
              ${postsHtml}
            `;

            const sInp = document.getElementById('vl-yg2-search');
            sInp.addEventListener('keydown', e => e.stopPropagation());
            sInp.oninput = () => {
              searchQuery = sInp.value;
              renderYg();
              const ni = document.getElementById('vl-yg2-search');
              if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); }
            };
            document.getElementById('vl-yg2-refresh').onclick = () => { VL.generateCitizenYougramPost(); renderYg(); };
            main.querySelectorAll('[data-lk]').forEach(btn => {
              btn.onclick = () => {
                const p = posts[parseInt(btn.dataset.lk, 10)];
                p.liked = !p.liked;
                p.likes += p.liked ? 1 : -1;
                renderYg();
              };
            });
            return;
          }
          if (activeTab === 'create') {
            const attached = VL.phone._pendingYougramPhoto || null;
            main.innerHTML = `
              <b style="color:#f472b6;font-size:12.5px;">НОВЫЙ ПОСТ / ВЛОГ</b>
              <input id="vl-yg2-tag" value="ВЛОГ" placeholder="Хэштег" style="padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
              <textarea id="vl-yg2-txt" rows="3" placeholder="Напишите текст публикации..." style="padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;resize:none;"></textarea>
              ${attached ? `<img src="${attached}" style="width:100%;height:120px;object-fit:cover;border-radius:8px;">` : ''}
              <button id="vl-yg2-pub" style="padding:9px;border-radius:9px;border:none;background:linear-gradient(135deg,#f43f5e,#8b5cf6);color:#fff;font-weight:900;cursor:pointer;">Опубликовать</button>
            `;
            main.querySelectorAll('input, textarea').forEach(el => el.addEventListener('keydown', e => e.stopPropagation()));
            document.getElementById('vl-yg2-pub').onclick = () => {
              const txt = document.getElementById('vl-yg2-txt').value.trim();
              const tag = document.getElementById('vl-yg2-tag').value.trim() || 'ВЛАДИВОСТОК';
              if (!txt && !attached) return;
              const fLow = (VL.player.passport.firstName || 'user').toLowerCase();
              VL.yougramData.posts.unshift({
                id: `yg_u_${Date.now()}`,
                author: VL.player.name,
                handle: `@${fLow}_vl`,
                verified: !!(fr.id && (fr.rank >= 7 || VL.player.role === 'leader')),
                tag,
                text: txt || 'Новый кадр из Владивостока!',
                photoUrl: attached,
                likes: 1,
                liked: true,
                comments: [],
                time: 'Только что'
              });
              VL.phone._pendingYougramPhoto = null;
              activeTab = 'feed';
              renderYg();
            };
            return;
          }

          if (activeTab === 'direct') {
            const bots = VL.npcs || [];
            main.innerHTML = bots.length
              ? bots.map(b => `<div style="padding:9px;border-radius:10px;background:#1e293b;font-size:11.5px;"><b>${b.name}</b><div style="font-size:9.5px;color:#94a3b8;">В сети • Нажмите в Контактах или СМС для диалога</div></div>`).join('')
              : '<div style="text-align:center;color:#94a3b8;padding:20px;font-size:11px;">Создайте жителей командой /spawnbot, чтобы общаться с ними!</div>';
            return;
          }

          if (activeTab === 'profile') {
            if (editingProfile) {
              const banners = [
                'linear-gradient(135deg, #0284c7, #1e3a8a, #f59e0b)',
                'linear-gradient(135deg, #be185d, #7e22ce, #1e1b4b)',
                'linear-gradient(135deg, #065f46, #0d9488, #0f172a)',
                'linear-gradient(135deg, #7f1d1d, #991b1b, #090d16)'
              ];
              const bnGrid = banners.map((bn, idx) =>
                `<div data-bn="${idx}" style="height:34px;border-radius:8px;background:${bn};border:2px solid ${prof.banner === bn ? '#fff' : 'transparent'};cursor:pointer;"></div>`
              ).join('');

              main.innerHTML = `
                <b style="color:#38bdf8;font-size:12px;">НАСТРОЙКА ЛИЧНОЙ СТРАНИЦЫ</b>
                <div style="font-size:10px;color:#94a3b8;">Выберите баннер шапки:</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">${bnGrid}</div>
                <div style="font-size:10px;color:#94a3b8;">О себе:</div>
                <textarea id="vl-pr-bio" rows="2" style="padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;resize:none;">${prof.bio}</textarea>
                <div style="font-size:10px;color:#94a3b8;">Семейное положение:</div>
                <select id="vl-pr-mar" style="padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
                  <option value="Не женат" ${prof.marital === 'Не женат' ? 'selected' : ''}>Не женат</option>
                  <option value="Женат" ${prof.marital === 'Женат' ? 'selected' : ''}>Женат</option>
                  <option value="В активном поиске" ${prof.marital === 'В активном поиске' ? 'selected' : ''}>В активном поиске</option>
                  <option value="Всё сложно" ${prof.marital === 'Всё сложно' ? 'selected' : ''}>Всё сложно</option>
                </select>
                <button id="vl-pr-save" style="padding:8px;border-radius:8px;border:none;background:#10b981;color:#fff;font-weight:900;cursor:pointer;">Сохранить профиль</button>
              `;
              main.querySelectorAll('textarea').forEach(el => el.addEventListener('keydown', e => e.stopPropagation()));
              main.querySelectorAll('[data-bn]').forEach(el => {
                el.onclick = () => { prof.banner = banners[parseInt(el.dataset.bn, 10)]; renderYg(); };
              });
              document.getElementById('vl-pr-save').onclick = () => {
                prof.bio = document.getElementById('vl-pr-bio').value.trim();
                prof.marital = document.getElementById('vl-pr-mar').value;
                if (VL.player.passport) VL.player.passport.maritalStatus = prof.marital;
                editingProfile = false;
                renderYg();
              };
              return;
            }

            const vBadge = (fr.id && (fr.rank >= 7 || VL.player.role === 'leader')) ? '<span style="color:#38bdf8;margin-left:4px;">☑</span>' : '';
            main.innerHTML = `
              <div style="border-radius:14px;overflow:hidden;background:#1e293b;border:1px solid rgba(255,255,255,0.12);">
                <div style="height:64px;background:${prof.banner};position:relative;">
                  <button id="vl-pr-edit-btn" style="position:absolute;top:8px;right:8px;padding:4px 8px;border-radius:7px;border:none;background:rgba(0,0,0,0.65);color:#fff;font-size:9.5px;font-weight:800;cursor:pointer;">✎ Редактировать</button>
                </div>
                <div style="padding:10px 12px;">
                  <div style="font-size:14px;font-weight:900;">${VL.player.name}${vBadge}</div>
                  <div style="font-size:10.5px;color:#cbd5e1;margin-top:4px;line-height:1.35;">${prof.bio}</div>
                  <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.08);font-size:10px;color:#94a3b8;display:flex;flex-direction:column;gap:3px;">
                    <div>💼 Место работы: <b style="color:#38bdf8;">${prof.work}</b></div>
                    <div>💍 Семейное положение: <b style="color:#f472b6;">${prof.marital}</b></div>
                    <div>📍 Город: <b style="color:#e2e8f0;">Владивосток</b></div>
                  </div>
                </div>
              </div>
            `;
            document.getElementById('vl-pr-edit-btn').onclick = () => { editingProfile = true; renderYg(); };
          }
        };

        renderYg();
      }
    });
    // 5. ПРИЛОЖЕНИЕ «БРАУЗЕР» (единый реестр VL.webSites для телефона, планшетов и ПК)
    VL.webSites = VL.webSites || {
      'vl-portal.ru': {
        title: 'Портал Приморского края',
        url: 'https://vl-portal.ru',
        render: () => `
          <div style="padding:12px;border-radius:12px;background:linear-gradient(135deg,#1e3a8a,#0f172a);border:1px solid #38bdf8;">
            <div style="font-size:10px;font-weight:800;color:#38bdf8;">ОФИЦИАЛЬНЫЙ ПОРТАЛ</div>
            <div style="font-size:15px;font-weight:900;margin:3px 0;">ПРАВИТЕЛЬСТВО ПРИМОРСКОГО КРАЯ</div>
            <div style="font-size:10.5px;color:#cbd5e1;">Добро пожаловать на единый информационный портал города Владивостока!</div>
          </div>
          <div style="padding:10px;border-radius:10px;background:#1e293b;font-size:11px;line-height:1.45;">
            <b>Актуальные сервисы области:</b><br>
            • Трудоустройство в государственные структуры<br>
            • Регистрация транспортных средств (25 RUS)<br>
            • Оформление прописки и лицензий у лицензёров
          </div>
        `
      },
      'drom-vl.ru': {
        title: 'Дром Владивосток • Авторынок',
        url: 'https://drom-vl.ru',
        render: () => `
          <div style="padding:10px;border-radius:11px;background:#7f1d1d;font-weight:900;font-size:13px;">🚗 ДРОМ.РУ — АВТОРЫНОК ВЛАДИВОСТОКА</div>
          <div style="padding:9px;border-radius:10px;background:#1e293b;font-size:11px;">
            <b>Toyota Land Cruiser 300</b> — 8 900 000 ₽<br><span style="color:#94a3b8;font-size:9.5px;">В наличии • Зелёный Угол, Владивосток</span>
          </div>
          <div style="padding:9px;border-radius:10px;background:#1e293b;font-size:11px;">
            <b>Toyota Camry V70</b> — 2 850 000 ₽<br><span style="color:#94a3b8;font-size:9.5px;">Без пробега по РФ • Аукцион 4.5 балла</span>
          </div>
        `
      },
      'primnews.ru': {
        title: 'ПримНовости 25',
        url: 'https://primnews.ru',
        render: () => `
          <div style="padding:10px;border-radius:11px;background:#065f46;font-weight:900;font-size:13px;">📰 ПРИМНОВОСТИ 25 • СВОДКА ДНЯ</div>
          <div style="padding:9px;border-radius:10px;background:#1e293b;font-size:11px;line-height:1.4;">
            Сегодня во Владивостоке ожидается ясная погода. На набережной и центральных магистралях работают экипажи ДПС и службы городского хозяйства.
          </div>
        `
      }
    };

    VL.phone.registerApp({
      id: 'browser',
      name: 'Браузер',
      grad: 'linear-gradient(135deg, #38bdf8, #2563eb)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
      render: (bodyEl) => {
        let currentUrl = 'home';

        const renderBrowser = () => {
          const siteKeys = Object.keys(VL.webSites);
          let pageHtml = '';

          if (currentUrl === 'home') {
            pageHtml = `
              <div style="font-size:11px;font-weight:800;color:#94a3b8;">ЗАКЛАДКИ И САЙТЫ ВЛАДИВОСТОКА</div>
              <div style="display:grid;grid-template-columns:1fr;gap:7px;">
                ${siteKeys.map(k => `
                  <div data-site="${k}" style="padding:11px;border-radius:11px;background:#1e293b;border:1px solid rgba(56,189,248,0.28);cursor:pointer;">
                    <div style="font-size:12px;font-weight:900;color:#38bdf8;">${VL.webSites[k].title}</div>
                    <div style="font-size:9.5px;color:#94a3b8;">${VL.webSites[k].url}</div>
                  </div>
                `).join('')}
              </div>
            `;
          } else {
            const clean = currentUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
            const site = VL.webSites[clean];
            pageHtml = site
              ? site.render()
              : `<div style="text-align:center;padding:24px;color:#94a3b8;font-size:11.5px;">Страница <b>${currentUrl}</b> не найдена в сети Приморья.<br><br><button id="vl-br-home2" style="padding:7px 12px;border-radius:8px;border:none;background:#38bdf8;color:#000;font-weight:800;cursor:pointer;">На главную</button></div>`;
          }

          bodyEl.innerHTML = `
            <div style="display:flex;gap:5px;align-items:center;">
              <button id="vl-br-home" style="padding:6px 9px;border-radius:8px;border:none;background:#1e293b;color:#38bdf8;font-weight:900;cursor:pointer;">⌂</button>
              <input id="vl-br-url" value="${currentUrl === 'home' ? '' : currentUrl}" placeholder="Введите адрес (vl-portal.ru)..." style="flex:1;padding:6px 9px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
              <button id="vl-br-go" style="padding:6px 10px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:800;cursor:pointer;">→</button>
            </div>
            <div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">${pageHtml}</div>
          `;

          const uInp = document.getElementById('vl-br-url');
          uInp.addEventListener('keydown', e => e.stopPropagation());
          document.getElementById('vl-br-home').onclick = () => { currentUrl = 'home'; renderBrowser(); };
          const h2 = document.getElementById('vl-br-home2');
          if (h2) h2.onclick = () => { currentUrl = 'home'; renderBrowser(); };

          document.getElementById('vl-br-go').onclick = () => {
            const val = uInp.value.trim();
            currentUrl = val || 'home';
            renderBrowser();
          };
          bodyEl.querySelectorAll('[data-site]').forEach(el => {
            el.onclick = () => { currentUrl = el.dataset.site; renderBrowser(); };
          });
        };

        renderBrowser();
      }
    });
    // 6. НАСТОЯЩАЯ ИНТЕРАКТИВНАЯ КАРТА «2ГИС ВЛ» С ПОИСКОМ И ЗАКЛАДКАМИ
    VL.player.phoneBookmarks = VL.player.phoneBookmarks || [
      { name: 'Правительство Приморского края', category: 'Гос. учреждение', x: 65, y: 112 },
      { name: 'Набережная Цесаревича', category: 'Отдых и прогулки', x: 145, y: 145 },
      { name: 'Золотой мост (Центр)', category: 'Достопримечательность', x: 185, y: 98 }
    ];

    VL.phone.registerApp({
      id: 'map2gis',
      name: '2ГИС ВЛ',
      grad: 'linear-gradient(135deg, #84cc16, #16a34a)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
      render: (bodyEl) => {
        const CITY_PLACES = [
          { name: 'Правительство Приморского края', category: 'Власть', x: 65, y: 112 },
          { name: 'У-МВД России по г. Владивосток', category: 'Полиция', x: 225, y: 72 },
          { name: 'Городская больница СМП', category: 'Медицина', x: 95, y: 78 },
          { name: 'Набережная Цесаревича', category: 'Набережная', x: 145, y: 145 },
          { name: 'Золотой мост (Опора №1)', category: 'Мост', x: 185, y: 98 },
          { name: 'Салон связи и электроники', category: 'Магазин', x: 120, y: 105 },
          { name: 'Авторынок Зелёный Угол', category: 'Авто', x: 245, y: 125 }
        ];

        let query = '';
        let activePin = VL.player.phoneBookmarks[0];
        let zoom = 1;

        const renderMapApp = () => {
          const q = query.toLowerCase();
          const searchMatches = q
            ? CITY_PLACES.filter(pl => pl.name.toLowerCase().includes(q) || pl.category.toLowerCase().includes(q))
            : [];

          const matchesHtml = searchMatches.length ? `
            <div style="display:flex;flex-direction:column;gap:4px;max-height:95px;overflow-y:auto;">
              ${searchMatches.map((m, idx) => `
                <div data-splace="${idx}" style="padding:6px 8px;border-radius:7px;background:#1e293b;font-size:10.5px;cursor:pointer;display:flex;justify-content:space-between;">
                  <b>${m.name}</b><span style="color:#84cc16;">${m.category}</span>
                </div>
              `).join('')}
            </div>
          ` : '';

          const bookmarksHtml = VL.player.phoneBookmarks.map((bm, i) => `
            <div data-bm="${i}" style="padding:6px 9px;border-radius:8px;background:${activePin && activePin.name === bm.name ? 'rgba(132,204,22,0.2)' : '#1e293b'};border:1px solid ${activePin && activePin.name === bm.name ? '#84cc16' : 'transparent'};display:flex;justify-content:space-between;align-items:center;font-size:10.5px;cursor:pointer;">
              <div><b>${bm.name}</b><div style="font-size:8.5px;color:#94a3b8;">${bm.category}</div></div>
              <span data-bmdel="${i}" style="color:#ef4444;padding:2px 6px;font-weight:900;">✕</span>
            </div>
          `).join('');

          bodyEl.style.padding = '8px';
          bodyEl.innerHTML = `
            <div style="display:flex;gap:5px;">
              <input id="vl-2gis-q" placeholder="Поиск мест в 2ГИС ВЛ..." value="${query}" style="flex:1;padding:7px 9px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
              <button id="vl-2gis-add-bm" title="Сохранить текущую точку в закладки" style="padding:0 10px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:900;cursor:pointer;">★+</button>
            </div>
            ${matchesHtml}
            <div style="position:relative;width:100%;height:215px;border-radius:12px;overflow:hidden;border:1.5px solid #334155;background:#0b1324;">
              <canvas id="vl-2gis-canvas" width="296" height="215" style="width:100%;height:100%;display:block;"></canvas>
              <div style="position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:4px;">
                <button id="vl-2gis-zin" style="width:26px;height:26px;border-radius:7px;border:none;background:rgba(15,23,42,0.9);color:#fff;font-weight:900;cursor:pointer;">+</button>
                <button id="vl-2gis-zout" style="width:26px;height:26px;border-radius:7px;border:none;background:rgba(15,23,42,0.9);color:#fff;font-weight:900;cursor:pointer;">−</button>
              </div>
            </div>
            <div style="font-size:10px;font-weight:800;color:#84cc16;">МОИ ЗАКЛАДКИ (${VL.player.phoneBookmarks.length})</div>
            <div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">${bookmarksHtml}</div>
          `;

          const cv = document.getElementById('vl-2gis-canvas');
          const ctx = cv.getContext('2d');
          ctx.save();
          ctx.translate(cv.width * 0.5, cv.height * 0.5);
          ctx.scale(zoom, zoom);
          ctx.translate(-cv.width * 0.5, -cv.height * 0.5);

          ctx.fillStyle = '#162033';
          ctx.fillRect(0, 0, 296, 215);

          ctx.fillStyle = '#0c4a6e';
          ctx.beginPath();
          ctx.moveTo(0, 158);
          ctx.quadraticCurveTo(150, 145, 296, 165);
          ctx.lineTo(296, 215);
          ctx.lineTo(0, 215);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#1e293b';
          ctx.fillRect(25, 30, 85, 45);
          ctx.fillRect(130, 25, 110, 48);
          ctx.fillRect(30, 95, 95, 42);
          ctx.fillStyle = '#14532d';
          ctx.fillRect(140, 118, 52, 24);

          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(0, 85); ctx.lineTo(296, 85);
          ctx.moveTo(118, 0); ctx.lineTo(118, 155);
          ctx.moveTo(10, 146); ctx.lineTo(285, 152);
          ctx.stroke();

          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(185, 85); ctx.lineTo(195, 215);
          ctx.stroke();

          CITY_PLACES.forEach(pl => {
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.arc(pl.x, pl.y, 3.2, 0, Math.PI * 2); ctx.fill();
          });

          if (activePin) {
            ctx.fillStyle = '#84cc16';
            ctx.beginPath(); ctx.arc(activePin.x, activePin.y, 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = '800 8.5px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(activePin.name, activePin.x, activePin.y - 9);
          }

          const px = Math.max(15, Math.min(280, 148 + (VL.player.x || 0) * 0.04));
          const py = Math.max(15, Math.min(195, 142 + (VL.player.y || 0) * 0.04));
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();

          ctx.restore();

          const qInp = document.getElementById('vl-2gis-q');
          qInp.addEventListener('keydown', e => e.stopPropagation());
          qInp.oninput = () => {
            query = qInp.value;
            renderMapApp();
            const ni = document.getElementById('vl-2gis-q');
            if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); }
          };

          document.getElementById('vl-2gis-zin').onclick = () => { zoom = Math.min(1.8, zoom + 0.25); renderMapApp(); };
          document.getElementById('vl-2gis-zout').onclick = () => { zoom = Math.max(0.8, zoom - 0.25); renderMapApp(); };

          document.getElementById('vl-2gis-add-bm').onclick = () => {
            const name = query.trim() || `Точка на карте #${VL.player.phoneBookmarks.length + 1}`;
            const bm = { name, category: 'Личная закладка', x: Math.round(px), y: Math.round(py) };
            VL.player.phoneBookmarks.unshift(bm);
            activePin = bm;
            query = '';
            renderMapApp();
          };

          bodyEl.querySelectorAll('[data-splace]').forEach(el => {
            el.onclick = () => { activePin = searchMatches[parseInt(el.dataset.splace, 10)]; query = ''; renderMapApp(); };
          });

          bodyEl.querySelectorAll('[data-bm]').forEach(el => {
            el.onclick = (e) => {
              if (e.target.dataset.bmdel !== undefined) {
                VL.player.phoneBookmarks.splice(parseInt(e.target.dataset.bmdel, 10), 1);
                renderMapApp();
                return;
              }
              activePin = VL.player.phoneBookmarks[parseInt(el.dataset.bm, 10)];
              renderMapApp();
            };
          });
        };

        renderMapApp();
      }
    });
  });
})();
