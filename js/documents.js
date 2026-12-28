(function () {
  'use strict';

  VL.registerModule('documents', function (VL) {
    // Структура паспорта (все поля меняются в реальном времени и доступны для регистрации в Правительстве)
    VL.player.passport = Object.assign({
      series: '2526',
      number: '100001',
      lastName: 'ВИШНЕВСКИЙ',
      firstName: 'ДЕНИС',
      gender: 'МУЖ',
      birthDate: 'НЕ УКАЗАНА',
      birthPlace: 'НЕ УКАЗАНО',
      militaryId: 'Нет',
      lawfulness: 100,
      maritalStatus: 'Не женат',
      yearsInRegion: 1,
      registrationAddress: 'Не зарегистрирован',
      convictions: 0
    }, VL.player.passport || {});

    VL.updatePassportData = function (patch) {
      Object.assign(VL.player.passport, patch);
      if (patch.firstName || patch.lastName) {
        const fn = VL.player.passport.firstName;
        const ln = VL.player.passport.lastName;
        VL.player.name = fn.charAt(0) + fn.slice(1).toLowerCase() + ' ' + ln.charAt(0) + ln.slice(1).toLowerCase();
      }
      VL.emit('documents:updated', 'passport');
    };

    // Лицензии и разрешения
    VL.player.licenses = Object.assign({
      driverB: null,      // null = Отсутствует, либо строка даты '2027-06-15'
      driverCD: null,
      water: null,
      air: null,
      weapon: null,
      business: null
    }, VL.player.licenses || {});

    // Медицинская карта
    VL.player.medCard = Object.assign({
      series: '1216826',
      status: 'Полностью здоровый',
      narkoLevel: 0,
      issueDate: VL.calendar ? VL.calendar.getFormattedDate() : '15.06.2026',
      doctorName: 'Алексей Орлов'
    }, VL.player.medCard || {});
    const docStyle = document.createElement('style');
    docStyle.textContent = `
      #vl-docs-overlay {
        position: fixed; inset: 0; z-index: 445;
        display: flex; align-items: center; justify-content: center;
        background: rgba(5, 8, 15, 0.72); backdrop-filter: blur(7px);
        perspective: 1400px;
        opacity: 0; pointer-events: none;
        transition: opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #vl-docs-overlay.open { opacity: 1; pointer-events: auto; }

      .vl-docs-wrap {
        position: relative; display: flex; flex-direction: column; align-items: center; gap: 14px;
        transform-style: preserve-3d;
        transform: translateY(28px) rotateX(12deg) scale(0.9);
        transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #vl-docs-overlay.open .vl-docs-wrap {
        transform: translateY(0px) rotateX(0deg) scale(1);
      }

      /* Сцена 3D-паспорта (2 перелистываемые карточки) */
      .vl-passport-stage {
        position: relative; width: 690px; max-width: 95vw; height: 320px;
        transform-style: preserve-3d;
      }
      .vl-pass-card {
        position: absolute; top: 0; width: 495px; max-width: 82vw; height: 310px;
        border-radius: 16px; padding: 22px 26px; box-sizing: border-box;
        background:
          radial-gradient(circle at 75% 30%, rgba(244, 114, 182, 0.22), transparent 55%),
          radial-gradient(circle at 20% 80%, rgba(96, 165, 250, 0.25), transparent 55%),
          linear-gradient(135deg, #f3e8f0 0%, #e6ecf5 50%, #f1e4ec 100%);
        border: 1.5px solid rgba(255, 255, 255, 0.85);
        color: #1e293b; font-family: "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
        user-select: none; overflow: hidden;
        transition:
          left 0.55s cubic-bezier(0.22, 1, 0.36, 1),
          transform 0.55s cubic-bezier(0.22, 1, 0.36, 1),
          filter 0.45s ease,
          opacity 0.45s ease;
      }
      .vl-pass-card.front {
        left: 0px; z-index: 3;
        transform: translateZ(30px) rotateY(0deg) scale(1);
        filter: brightness(1); cursor: default;
      }
      .vl-pass-card.back {
        left: 195px; z-index: 1;
        transform: translateZ(-40px) rotateY(-12deg) scale(0.94);
        filter: brightness(0.82); cursor: pointer;
      }
      .vl-pass-card.back:hover {
        filter: brightness(0.92);
        transform: translateZ(-25px) rotateY(-8deg) scale(0.96);
      }

      /* Защитная гильошированная сетка и герб Приморского края на фоне */
      .vl-guilloche {
        position: absolute; inset: 0; pointer-events: none; opacity: 0.14;
        background-image: repeating-linear-gradient(45deg, #9d174d 0, #9d174d 1px, transparent 0, transparent 10px),
                          repeating-linear-gradient(-45deg, #1d4ed8 0, #1d4ed8 1px, transparent 0, transparent 10px);
      }
      .vl-doc-watermark {
        position: absolute; right: 20px; bottom: 16px; pointer-events: none; opacity: 0.22;
        display: flex; flex-direction: column; align-items: center; color: #9f1239;
      }

      .vl-pass-title { font-size: 21px; font-weight: 900; letter-spacing: 0.8px; color: #0f172a; margin-bottom: 14px; }
      .vl-pass-grid { display: grid; grid-template-columns: 148px 1fr; gap: 6px 14px; font-size: 12.5px; }
      .vl-pass-lbl { color: #64748b; font-weight: 600; }
      .vl-pass-val { color: #0f172a; font-weight: 800; text-transform: uppercase; }

      /* 3D Раскрывающаяся книжечка удостоверения (У-МВД, У-ФСБ, Правительство, ФСИН, Армия) */
      .vl-booklet-stage {
        position: relative; width: 640px; max-width: 95vw; height: 268px;
        perspective: 1400px; transform-style: preserve-3d;
      }
      .vl-booklet-spread {
        position: relative; width: 100%; height: 100%;
        display: flex; border-radius: 12px;
        background: #881337; padding: 8px; box-sizing: border-box;
        box-shadow: 0 22px 55px rgba(0, 0, 0, 0.78);
        transform-style: preserve-3d;
      }
      .vl-booklet-page {
        flex: 1; height: 100%; background: linear-gradient(145deg, #fffafb, #f8fafc);
        border-radius: 6px; padding: 14px 16px; box-sizing: border-box;
        color: #0f172a; position: relative; overflow: hidden;
      }
      .vl-booklet-spine {
        width: 8px; height: 100%; background: linear-gradient(90deg, #4c0519, #9f1239, #4c0519);
      }
      /* 3D-обложка, которая плавно открывается при появлении и захлопывается при закрытии */
      .vl-booklet-cover {
        position: absolute; top: 0; right: 0; width: 50%; height: 100%;
        background: linear-gradient(145deg, #9f1239, #700a26);
        border: 2px solid #be123c; border-radius: 0 12px 12px 0;
        transform-origin: left center;
        transform: rotateY(0deg);
        transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        backface-visibility: hidden; z-index: 10;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        color: #fde047; text-align: center; padding: 16px; box-sizing: border-box;
        box-shadow: inset 0 0 24px rgba(0,0,0,0.45);
      }
      .vl-booklet-stage.opened .vl-booklet-cover {
        transform: rotateY(-178deg);
      }

      /* Медицинская карта (бумажный бланк) */
      .vl-medcard-sheet {
        width: 460px; max-width: 92vw; min-height: 330px; padding: 24px 28px;
        background: linear-gradient(155deg, #ffffff 0%, #f1f5f9 60%, #e2e8f0 100%);
        color: #0f172a; position: relative; overflow: hidden;
        box-shadow: 0 20px 50px rgba(0,0,0,0.7);
        clip-path: polygon(0 1%, 100% 0%, 99% 99%, 1% 100%);
      }
      .vl-medcard-diag {
        position: absolute; top: -40px; left: -30px; width: 320px; height: 150px;
        background: rgba(186, 230, 253, 0.45); transform: rotate(-18deg); pointer-events: none;
      }

      .vl-doc-hint-bar {
        display: flex; align-items: center; gap: 14px; padding: 6px 14px; border-radius: 999px;
        background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(255, 255, 255, 0.16);
        font-size: 11px; font-weight: 700; color: #cbd5e1;
      }
    `;
    document.head.appendChild(docStyle);
    const docsOverlay = document.createElement('div');
    docsOverlay.id = 'vl-docs-overlay';
    document.body.appendChild(docsOverlay);

    // Отрисовка живого портрета персонажа в рамке документа в реальном времени
    function renderLivePortrait(canvasId, entity) {
      const cv = document.getElementById(canvasId);
      if (!cv) return;
      const pctx = cv.getContext('2d');
      pctx.clearRect(0, 0, cv.width, cv.height);

      // Светлый студийный фон фото на документы
      const bg = pctx.createLinearGradient(0, 0, 0, cv.height);
      bg.addColorStop(0, '#e2e8f0');
      bg.addColorStop(1, '#cbd5e1');
      pctx.fillStyle = bg;
      pctx.fillRect(0, 0, cv.width, cv.height);

      if (typeof VL.renderCharacterModel === 'function') {
        VL.renderCharacterModel(pctx, entity, cv.width * 0.5, cv.height + 68, 2.35, {
          staticPose: true,
          forceFacing: 'down',
          drawFloorShadow: false
        });
      }
    }

    VL.documents = {
      isOpen: false,
      activeType: null,

      openPassport: function (targetEntity = VL.player) {
        const p = targetEntity.passport || VL.player.passport;
        this.openContainer(`
          <div class="vl-passport-stage">
            <!-- Карточка 1: Лицевая страница -->
            <div id="vl-pass-p1" class="vl-pass-card front">
              <div class="vl-guilloche"></div>
              <div class="vl-doc-watermark">
                <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M8 13l4-4 4 4"/></svg>
                <span style="font-size:8px;font-weight:900;letter-spacing:1px;">ПРИМОРСКИЙ КРАЙ</span>
              </div>
              <div class="vl-pass-title">ПАСПОРТ</div>
              <div style="display:flex;gap:20px;align-items:flex-start;position:relative;z-index:2;">
                <div style="width:112px;height:142px;border-radius:10px;overflow:hidden;border:2px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.18);flex-shrink:0;">
                  <canvas id="vl-pass-photo" width="112" height="142"></canvas>
                </div>
                <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;height:185px;">
                  <div class="vl-pass-grid">
                    <span class="vl-pass-lbl">Фамилия</span><span class="vl-pass-val">${p.lastName}</span>
                    <span class="vl-pass-lbl">Имя</span><span class="vl-pass-val">${p.firstName}</span>
                    <span class="vl-pass-lbl">Пол</span><span class="vl-pass-val">${p.gender}</span>
                    <span class="vl-pass-lbl">Дата рождения</span><span class="vl-pass-val">${p.birthDate}</span>
                    <span class="vl-pass-lbl">Место рождения</span><span class="vl-pass-val">${p.birthPlace}</span>
                  </div>
                  <div class="vl-pass-grid" style="margin-top:12px;">
                    <span class="vl-pass-lbl">Серия и номер</span><span class="vl-pass-val" style="font-size:14px;">${p.series} ${p.number}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Карточка 2: Вторая страница (Прописка и статус) -->
            <div id="vl-pass-p2" class="vl-pass-card back" title="Нажмите ЛКМ, чтобы перелистнуть страницу">
              <div class="vl-guilloche"></div>
              <div class="vl-doc-watermark">
                <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <span style="font-size:8px;font-weight:900;letter-spacing:1px;">ВЛАДИВОСТОК</span>
              </div>
              <div class="vl-pass-title">ПАСПОРТ</div>
              <div style="position:relative;z-index:2;display:flex;flex-direction:column;justify-content:space-between;height:195px;">
                <div class="vl-pass-grid" style="grid-template-columns:175px 1fr;">
                  <span class="vl-pass-lbl">Военный билет</span><span class="vl-pass-val">${p.militaryId}</span>
                  <span class="vl-pass-lbl">Законопослушность</span><span class="vl-pass-val">${p.lawfulness}</span>
                  <span class="vl-pass-lbl">Семейное положение</span><span class="vl-pass-val">${p.maritalStatus}</span>
                  <span class="vl-pass-lbl">Проживание в области</span><span class="vl-pass-val">${p.yearsInRegion} лет</span>
                  <span class="vl-pass-lbl">Адрес регистрации</span><span class="vl-pass-val">${p.registrationAddress}</span>
                  <span class="vl-pass-lbl">Количество судимостей</span><span class="vl-pass-val">${p.convictions}</span>
                </div>
                <div class="vl-pass-grid" style="grid-template-columns:175px 1fr;">
                  <span class="vl-pass-lbl">Серия и номер</span><span class="vl-pass-val" style="font-size:14px;">${p.series} ${p.number}</span>
                </div>
              </div>
            </div>
          </div>
          <div class="vl-doc-hint-bar">
            <span>ЛКМ по второй карточке — 3D-перелистывание страниц</span>
            <span>•</span>
            <span>ПКМ или ESC — закрыть</span>
          </div>
        `);

        renderLivePortrait('vl-pass-photo', targetEntity);

        const c1 = document.getElementById('vl-pass-p1');
        const c2 = document.getElementById('vl-pass-p2');
        c1.onclick = (e) => {
          e.stopPropagation();
          if (c1.classList.contains('back')) {
            c1.classList.replace('back', 'front');
            c2.classList.replace('front', 'back');
          }
        };
        c2.onclick = (e) => {
          e.stopPropagation();
          if (c2.classList.contains('back')) {
            c2.classList.replace('back', 'front');
            c1.classList.replace('front', 'back');
          }
        };
      },
      openLicenses: function (targetEntity = VL.player) {
        const lic = targetEntity.licenses || VL.player.licenses;
        const fmt = (val) => val ? `<span style="color:#0f172a;">до ${val}</span>` : '<span style="color:#94a3b8;">Отсутствует</span>';

        this.openContainer(`
          <div class="vl-pass-card front" style="position:relative;left:0;width:520px;height:310px;">
            <div class="vl-guilloche"></div>
            <div class="vl-doc-watermark">
              <svg width="58" height="58" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
              <span style="font-size:8px;font-weight:900;">ГОСАВТОИНСПЕКЦИЯ / РФ</span>
            </div>
            <div class="vl-pass-title">ЛИЦЕНЗИИ И РАЗРЕШЕНИЯ</div>
            <div class="vl-pass-grid" style="grid-template-columns:255px 1fr;gap:9px 14px;position:relative;z-index:2;">
              <span class="vl-pass-lbl">Водительское удостоверение (кат. B)</span><span class="vl-pass-val">${fmt(lic.driverB)}</span>
              <span class="vl-pass-lbl">Грузовой и пассажирский т/с (C/D)</span><span class="vl-pass-val">${fmt(lic.driverCD)}</span>
              <span class="vl-pass-lbl">Управление водным транспортом</span><span class="vl-pass-val">${fmt(lic.water)}</span>
              <span class="vl-pass-lbl">Управление самолётом и вертолётом</span><span class="vl-pass-val">${fmt(lic.air)}</span>
              <span class="vl-pass-lbl">Хранение и ношение оружия</span><span class="vl-pass-val">${fmt(lic.weapon)}</span>
              <span class="vl-pass-lbl">Ведение коммерческой деятельности</span><span class="vl-pass-val">${fmt(lic.business)}</span>
            </div>
          </div>
          <div class="vl-doc-hint-bar"><span>ПКМ или ESC — закрыть документ</span></div>
        `);
      },

      openMedCard: function (targetEntity = VL.player) {
        const mc = targetEntity.medCard || VL.player.medCard;
        const p = targetEntity.passport || VL.player.passport;

        this.openContainer(`
          <div class="vl-medcard-sheet">
            <div class="vl-medcard-diag"></div>
            <div style="position:absolute;top:0;bottom:0;right:42px;width:4px;background:rgba(125,211,252,0.5);"></div>
            <div style="position:absolute;top:0;bottom:0;right:26px;width:10px;background:rgba(186,230,253,0.45);"></div>

            <div style="position:relative;z-index:2;text-align:center;margin-bottom:20px;">
              <div style="font-size:11px;color:#64748b;font-weight:700;">Серия ${mc.series}</div>
              <div style="font-size:21px;font-weight:900;color:#0f172a;margin-top:2px;">Медицинская карта</div>
            </div>

            <div style="position:relative;z-index:2;display:grid;grid-template-columns:1fr 1fr;gap:14px 20px;font-size:13px;">
              <div>
                <div style="font-size:11px;color:#64748b;">Имя</div>
                <div style="font-weight:800;font-size:15px;">${p.firstName}</div>
              </div>
              <div>
                <div style="font-size:11px;color:#64748b;">Фамилия</div>
                <div style="font-weight:800;font-size:15px;">${p.lastName}</div>
              </div>
              <div style="grid-column:1 / -1;">
                <div style="font-size:11px;color:#64748b;">Статус здоровья</div>
                <div style="font-weight:800;font-size:15px;color:#0f172a;">${mc.status}</div>
              </div>
              <div>
                <div style="font-size:11px;color:#64748b;">Дата выдачи</div>
                <div style="font-weight:800;">${mc.issueDate}</div>
              </div>
              <div>
                <div style="font-size:11px;color:#64748b;">Врач</div>
                <div style="font-weight:800;">${mc.doctorName}</div>
              </div>
            </div>

            <!-- Подпись врача и синяя круглая медицинская печать -->
            <div style="position:relative;z-index:2;margin-top:18px;display:flex;justify-content:flex-end;align-items:center;gap:12px;">
              <div style="text-align:right;">
                <div style="font-size:10px;color:#64748b;">Подпись врача</div>
                <svg width="85" height="32" viewBox="0 0 90 35"><path d="M5 25 C 20 5, 25 32, 42 14 C 52 5, 58 28, 84 12" fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/></svg>
              </div>
              <div style="width:68px;height:68px;border-radius:50%;border:2px dashed rgba(37,99,235,0.65);display:flex;align-items:center;justify-content:center;color:rgba(37,99,235,0.75);font-size:7px;font-weight:900;text-align:center;transform:rotate(-12deg);">
                МИНЗДРАВ<br>ВЛАДИВОСТОК<br>ПЕЧАТЬ №1
              </div>
            </div>
          </div>
          <div class="vl-doc-hint-bar"><span>ПКМ или ESC — закрыть медкарту</span></div>
        `);
      },

      openServiceId: function (targetEntity = VL.player) {
        const fr = targetEntity.fraction || {};
        if (!fr.id) {
          if (typeof VL.addChatMessage === 'function') {
            VL.addChatMessage('[Документы] У вас нет служебного удостоверения (вы не состоите во фракции).', '#f87171');
          }
          return;
        }

        const p = targetEntity.passport || VL.player.passport;
        const isCardType = fr.id === 'ems' || fr.id === 'trk'; // Врачи и ТРК -> пластиковая карта (Фото 2)

        if (isCardType) {
          this.openContainer(`
            <div class="vl-pass-card front" style="position:relative;left:0;width:510px;height:300px;background:linear-gradient(135deg,#e0e7ff,#f3e8ff);">
              <div class="vl-guilloche"></div>
              <div class="vl-pass-title" style="font-size:18px;">УДОСТОВЕРЕНИЕ СОТРУДНИКА</div>
              <div style="display:flex;gap:18px;align-items:flex-start;position:relative;z-index:2;">
                <div style="width:110px;height:140px;border-radius:10px;overflow:hidden;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.18);flex-shrink:0;">
                  <canvas id="vl-svc-photo" width="110" height="140"></canvas>
                </div>
                <div class="vl-pass-grid" style="grid-template-columns:135px 1fr;gap:7px 10px;">
                  <span class="vl-pass-lbl">Фамилия</span><span class="vl-pass-val">${p.lastName}</span>
                  <span class="vl-pass-lbl">Имя</span><span class="vl-pass-val">${p.firstName}</span>
                  <span class="vl-pass-lbl">Пол</span><span class="vl-pass-val">${p.gender}</span>
                  <span class="vl-pass-lbl">Организация</span><span class="vl-pass-val">${fr.name}</span>
                  <span class="vl-pass-lbl">Должность</span><span class="vl-pass-val">${fr.rankTitle || 'Сотрудник'}</span>
                  <span class="vl-pass-lbl">Отдел / Тэг</span><span class="vl-pass-val">${fr.department || 'Отсутствует'}${fr.tag ? ` [${fr.tag}]` : ''}</span>
                </div>
              </div>
            </div>
            <div class="vl-doc-hint-bar"><span>ПКМ или ESC — закрыть удостоверение</span></div>
          `);
          renderLivePortrait('vl-svc-photo', targetEntity);
          return;
        }

        // Силовые и гос. структуры (У-МВД, У-ФСБ, Правительство, ФСИН, Армия) -> 3D-раскрывающаяся красная книжечка (Фото 1)
        const agencyFull = {
          mvd: 'УПРАВЛЕНИЕ МВД РОССИИ по г. ВЛАДИВОСТОК',
          fsb: 'УПРАВЛЕНИЕ ФСБ РОССИИ по ПРИМОРСКОМУ КРАЮ',
          gov: 'ПРАВИТЕЛЬСТВО ПРИМОРСКОГО КРАЯ',
          fsin: 'УПРАВЛЕНИЕ ФСИН РОССИИ по ПРИМОРСКОМУ КРАЮ',
          army: 'ВОИНСКАЯ ЧАСТЬ №25108 • ВВО'
        }[fr.id] || `УПРАВЛЕНИЕ ${fr.name.toUpperCase()}`;

        const agencyShort = {
          mvd: 'МВД РОССИИ',
          fsb: 'ФСБ РОССИИ',
          gov: 'ПРАВИТЕЛЬСТВО',
          fsin: 'ФСИН РОССИИ',
          army: 'МИНОБОРОНЫ РФ'
        }[fr.id] || fr.name.toUpperCase();

        this.openContainer(`
          <div id="vl-booklet-stage" class="vl-booklet-stage">
            <div class="vl-booklet-spread">
              <!-- Левый разворот: живое фото в реальном времени, герб, личный № и срок -->
              <div class="vl-booklet-page">
                <div style="display:flex;gap:12px;align-items:center;">
                  <div style="width:94px;height:122px;border:1.5px solid #cbd5e1;border-radius:6px;overflow:hidden;flex-shrink:0;">
                    <canvas id="vl-booklet-photo" width="94" height="122"></canvas>
                  </div>
                  <div style="flex:1;text-align:center;">
                    <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="1.6"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="11" r="3"/></svg>
                    <div style="font-size:13px;font-weight:900;color:#9f1239;letter-spacing:0.6px;margin-top:4px;">${agencyShort}</div>
                    <div style="font-size:11px;font-weight:800;color:#1e293b;margin-top:2px;">№ 1476${targetEntity.id || 1}</div>
                  </div>
                </div>
                <div style="margin-top:22px;display:flex;justify-content:space-between;align-items:flex-end;font-size:11px;">
                  <div><span style="color:#64748b;">Личный №</span> <b style="font-size:12px;">ВЛ-546${targetEntity.id || 1}</b></div>
                  <div style="text-align:right;"><span style="color:#64748b;">Действительно до</span><br><b>31 декабря 2027 г.</b></div>
                </div>
              </div>

              <div class="vl-booklet-spine"></div>

              <!-- Правый разворот: управление, звание, ФИО, отдел и тэг -->
              <div class="vl-booklet-page" style="display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
                <div>
                  <div style="font-size:10.5px;font-weight:900;color:#9f1239;line-height:1.25;">${agencyFull}</div>
                  <div style="font-size:11px;font-weight:800;color:#1e293b;margin-top:5px;">СЛУЖЕБНОЕ УДОСТОВЕРЕНИЕ № 1476${targetEntity.id || 1}</div>
                  <div style="font-size:13px;font-weight:900;color:#0f172a;margin-top:10px;">${fr.rankTitle || 'Сотрудник'}</div>
                  <div style="font-size:13px;font-weight:800;color:#1e293b;">${targetEntity.name}</div>
                  <div style="font-size:11px;color:#475569;margin-top:4px;">Отдел: <b>${fr.department || 'Отсутствует'}</b>${fr.tag ? ` • <b>[${fr.tag}]</b>` : ''}</div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:flex-end;font-size:10px;color:#475569;border-top:1px solid #e2e8f0;padding-top:6px;">
                  <span>Руководитель ведомства</span>
                  <span style="font-family:cursive;font-size:13px;color:#0f172a;">В. Корнеев</span>
                </div>
              </div>

              <!-- 3D-обложка, которая плавно открывается -->
              <div class="vl-booklet-cover">
                <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#fde047" stroke-width="1.6"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <div style="font-size:14px;font-weight:900;letter-spacing:1.2px;margin-top:10px;">${agencyShort}</div>
                <div style="font-size:11px;font-weight:700;margin-top:4px;">СЛУЖЕБНОЕ УДОСТОВЕРЕНИЕ</div>
              </div>
            </div>
          </div>
          <div class="vl-doc-hint-bar"><span>ПКМ или ESC — закрыть книжечку</span></div>
        `);

        renderLivePortrait('vl-booklet-photo', targetEntity);
        // Плавное 3D-раскрытие книжечки после появления
        requestAnimationFrame(() => {
          setTimeout(() => {
            const st = document.getElementById('vl-booklet-stage');
            if (st) st.classList.add('opened');
          }, 80);
        });
      }
    };
    VL.documents.openContainer = function (innerHtml) {
      this.isOpen = true;
      VL.state.uiFocusCount++;
      docsOverlay.innerHTML = `<div class="vl-docs-wrap">${innerHtml}</div>`;
      requestAnimationFrame(() => docsOverlay.classList.add('open'));
    };

    VL.documents.close = function () {
      if (!this.isOpen) return;
      const booklet = document.getElementById('vl-booklet-stage');
      if (booklet) {
        // Сначала плавно захлопываем 3D-книжечку, затем убираем оверлей
        booklet.classList.remove('opened');
        setTimeout(() => {
          docsOverlay.classList.remove('open');
          this.isOpen = false;
          VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
        }, 320);
      } else {
        docsOverlay.classList.remove('open');
        this.isOpen = false;
        VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
      }
    };

    docsOverlay.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      VL.documents.close();
    });

    docsOverlay.addEventListener('click', (e) => {
      if (e.target === docsOverlay) VL.documents.close();
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && VL.documents.isOpen) {
        e.stopImmediatePropagation();
        VL.documents.close();
      }
    }, true);
    // Динамический список подменю «Документы» (Удостоверение появляется автоматически, если игрок во фракции)
    if (VL.radial && typeof VL.radial.registerSubmenu === 'function') {
      VL.radial.registerSubmenu('documents', function () {
        const list = [
          {
            id: 'doc_passport',
            label: 'Паспорт',
            grad: ['#fbbf24', '#d97706'],
            svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 18c1.5-2 8.5-2 10 0"/></svg>',
            action: () => VL.documents.openPassport(VL.player)
          },
          {
            id: 'doc_licenses',
            label: 'Лицензии',
            grad: ['#38bdf8', '#0284c7'],
            svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="6" y1="10" x2="18" y2="10"/><line x1="6" y1="14" x2="13" y2="14"/></svg>',
            action: () => VL.documents.openLicenses(VL.player)
          },
          {
            id: 'doc_medcard',
            label: 'Мед. карта',
            grad: ['#34d399', '#059669'],
            svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M12 11v6M9 14h6"/></svg>',
            action: () => VL.documents.openMedCard(VL.player)
          }
        ];

        if (VL.player.fraction && VL.player.fraction.id) {
          list.push({
            id: 'doc_service_id',
            label: 'Удостоверение',
            grad: ['#f43f5e', '#be123c'],
            svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
            action: () => VL.documents.openServiceId(VL.player)
          });
        }

        return list;
      });
    }
  });
})();
