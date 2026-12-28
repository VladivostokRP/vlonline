(function () {
  'use strict';

  VL.registerModule('fraction_actions', function (VL) {
    // Открытая матрица прав доступа по рангам (лидер сможет менять эти значения в будущем меню лидера)
    VL.fractionPermissions = VL.fractionPermissions || {
      invite: 8,
      dismiss: 8,
      rankUp: 8,
      rankDown: 8,
      warn: 7,
      unwarn: 8,
      changeUniform: 6,
      changeEpaulettes: 7,
      changeTag: 8,
      cuff: 1,
      escort: 1,
      wanted: 2,
      bag: 3,
      carSeat: 1,
      search: 2,
      fine: 2,
      taser: 1,
      heal: 1,
      revive: 2,
      medcard: 3,
      narkoCure: 4,
      changeSex: 6
    };

    function hasPerm(permKey) {
      const fr = VL.player.fraction || {};
      if (!fr.id) return false;
      const req = VL.fractionPermissions[permKey] || 1;
      return (fr.rank || 0) >= req;
    }

    // Стили модальных плашек (розыск 0-10, штраф, обыск инвентаря, кадровый ввод)
    const faStyle = document.createElement('style');
    faStyle.textContent = `
      #vl-fa-modal-overlay {
        position: fixed; inset: 0; z-index: 465;
        display: none; align-items: center; justify-content: center;
        background: rgba(5, 8, 15, 0.72); backdrop-filter: blur(8px);
      }
      #vl-fa-modal-overlay.open { display: flex; }

      .vl-fa-card {
        width: 390px; max-width: 94vw; border-radius: 15px; padding: 18px;
        background: linear-gradient(160deg, rgba(18, 24, 36, 0.98), rgba(11, 15, 23, 0.99));
        border: 1.5px solid rgba(56, 189, 248, 0.4);
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.82);
        display: flex; flex-direction: column; gap: 12px; color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .vl-fa-title { font-size: 15px; font-weight: 900; color: #38bdf8; letter-spacing: 0.4px; }
      .vl-fa-input {
        width: 100%; box-sizing: border-box; padding: 9px 12px; border-radius: 8px;
        background: rgba(15, 23, 42, 0.9); border: 1px solid rgba(255, 255, 255, 0.18);
        color: #fff; font-size: 13px; outline: none;
      }
      .vl-fa-input:focus { border-color: #38bdf8; }
      .vl-fa-btn-row { display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px; }
      .vl-fa-btn {
        padding: 8px 14px; border-radius: 8px; border: none; font-size: 12px;
        font-weight: 800; cursor: pointer; transition: filter 0.15s;
      }
      .vl-fa-btn:hover { filter: brightness(1.12); }
      .vl-fa-btn.primary { background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff; }
      .vl-fa-btn.danger { background: linear-gradient(135deg, #dc2626, #991b1b); color: #fff; }
      .vl-fa-btn.ghost { background: rgba(255, 255, 255, 0.1); color: #cbd5e1; }

      .vl-search-list {
        display: flex; flex-direction: column; gap: 7px; max-height: 270px; overflow-y: auto;
      }
      .vl-search-row {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 8px 10px; border-radius: 9px;
        background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(255, 255, 255, 0.1);
      }
    `;
    document.head.appendChild(faStyle);

    const faOverlay = document.createElement('div');
    faOverlay.id = 'vl-fa-modal-overlay';
    document.body.appendChild(faOverlay);

    function openFaModal(html) {
      VL.state.uiFocusCount++;
      faOverlay.innerHTML = `<div class="vl-fa-card">${html}</div>`;
      faOverlay.classList.add('open');
      faOverlay.querySelectorAll('input').forEach(inp => {
        inp.addEventListener('keydown', (e) => e.stopPropagation());
      });
    }

    function closeFaModal() {
      if (!faOverlay.classList.contains('open')) return;
      faOverlay.classList.remove('open');
      faOverlay.innerHTML = '';
      VL.state.uiFocusCount = Math.max(0, VL.state.uiFocusCount - 1);
    }

    faOverlay.addEventListener('click', (e) => {
      if (e.target === faOverlay) closeFaModal();
    });
    function finishInteraction(target, meText) {
      if (meText && typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`${VL.player.name} ${meText}`, '#d8b4fe');
      }
      if (VL.interaction) VL.interaction.selectedNpc = null;
    }

    VL.interactionMenus.cadresSubmenu = function (target) {
      const fr = VL.player.fraction || {};
      if (!fr.id) {
        if (typeof VL.addChatMessage === 'function') {
          VL.addChatMessage('[Кадры] Вы не состоите в организации.', '#f87171');
        }
        VL.interaction.selectedNpc = null;
        return [];
      }

      const dative = VL.toDativeName ? VL.toDativeName(target.name) : target.name;
      const isSameFrac = target.fraction && target.fraction.id === fr.id;
      const svgUser = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>';
      const svgStar = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15 9 22 9 16.5 14 18.5 21 12 17 5.5 21 7.5 14 2 9 9 9 12 2"/></svg>';
      const svgAlert = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';

      // Если цель — гражданин -> доступна кнопка «Принять»
      if (!target.fraction || !target.fraction.id) {
        return [
          {
            id: 'cadre_invite',
            label: 'Принять во фракцию',
            grad: ['#34d399', '#059669'],
            svg: svgUser,
            action: () => {
              if (!hasPerm('invite')) return VL.addChatMessage('[Кадры] Недостаточно прав ранга.', '#f87171');
              target.fraction = {
                id: fr.id,
                name: fr.name,
                rank: 1,
                rankTitle: 'Стажёр / Рядовой',
                department: 'Базовый отдел',
                tag: '',
                warnings: 0
              };
              target.role = VL.player.role;
              finishInteraction(target, `передал(а) комплект формы и удостоверение ${dative}, приняв в организацию «${fr.name}».`);
            }
          }
        ];
      }

      if (!isSameFrac) {
        VL.addChatMessage(`[Кадры] ${target.name} состоит в другой организации (${target.fraction.name}).`, '#f59e0b');
        VL.interaction.selectedNpc = null;
        return [];
      }

      // Если цель уже в нашей фракции -> полный кадровый круг
      return [
        {
          id: 'cadre_up',
          label: 'Повысить',
          grad: ['#34d399', '#059669'],
          svg: svgStar,
          action: () => {
            if (!hasPerm('rankUp')) return VL.addChatMessage('[Кадры] Недостаточно прав ранга.', '#f87171');
            target.fraction.rank = Math.min(10, (target.fraction.rank || 1) + 1);
            target.fraction.rankTitle = `Ранг ${target.fraction.rank}`;
            finishInteraction(target, `вручил(а) новые погоны (${target.fraction.rank} ранг) ${dative}.`);
          }
        },
        {
          id: 'cadre_down',
          label: 'Понизить',
          grad: ['#fb923c', '#ea580c'],
          svg: svgStar,
          action: () => {
            if (!hasPerm('rankDown')) return VL.addChatMessage('[Кадры] Недостаточно прав ранга.', '#f87171');
            target.fraction.rank = Math.max(1, (target.fraction.rank || 1) - 1);
            target.fraction.rankTitle = `Ранг ${target.fraction.rank}`;
            finishInteraction(target, `понизил(а) в звании до ${target.fraction.rank} ранга ${dative}.`);
          }
        },
        {
          id: 'cadre_warn',
          label: 'Выдать выговор',
          grad: ['#f87171', '#dc2626'],
          svg: svgAlert,
          action: () => {
            if (!hasPerm('warn')) return VL.addChatMessage('[Кадры] Недостаточно прав ранга.', '#f87171');
            target.fraction.warnings = (target.fraction.warnings || 0) + 1;
            finishInteraction(target, `внёс(ла) дисциплинарный выговор (${target.fraction.warnings}/3) в личное дело ${dative}.`);
          }
        },
        {
          id: 'cadre_unwarn',
          label: 'Снять выговор',
          grad: ['#38bdf8', '#0284c7'],
          svg: svgAlert,
          action: () => {
            if (!hasPerm('unwarn')) return VL.addChatMessage('[Кадры] Недостаточно прав ранга.', '#f87171');
            target.fraction.warnings = Math.max(0, (target.fraction.warnings || 0) - 1);
            finishInteraction(target, `снял(а) дисциплинарный выговор (${target.fraction.warnings}/3) с ${dative}.`);
          }
        },
        {
          id: 'cadre_uniform',
          label: 'Сменить форму',
          grad: ['#2dd4bf', '#0d9488'],
          svg: svgUser,
          action: () => {
            if (!hasPerm('changeUniform')) return VL.addChatMessage('[Кадры] Недостаточно прав ранга.', '#f87171');
            target.appearance.topColor = target.appearance.topColor === '#0f172a' ? '#1e3a8a' : '#0f172a';
            finishInteraction(target, `выдал(а) новый комплект служебной формы ${dative}.`);
          }
        },
        {
          id: 'cadre_epaulettes',
          label: 'Сменить погоны',
          grad: ['#fbbf24', '#d97706'],
          svg: svgStar,
          action: () => {
            if (!hasPerm('changeEpaulettes')) return VL.addChatMessage('[Кадры] Недостаточно прав ранга.', '#f87171');
            openFaModal(`
              <div class="vl-fa-title">СМЕНА ПОГОН / ЗВАНИЯ</div>
              <div style="font-size:12px;color:#94a3b8;">Сотрудник: ${target.name}</div>
              <input id="vl-fa-rank-inp" class="vl-fa-input" type="text" placeholder="Введите звание (например: Лейтенант)" value="${target.fraction.rankTitle || ''}">
              <div class="vl-fa-btn-row">
                <button class="vl-fa-btn ghost" id="vl-fa-cancel">Отмена</button>
                <button class="vl-fa-btn primary" id="vl-fa-save">Применить</button>
              </div>
            `);
            document.getElementById('vl-fa-cancel').onclick = closeFaModal;
            document.getElementById('vl-fa-save').onclick = () => {
              const val = document.getElementById('vl-fa-rank-inp').value.trim();
              if (val) target.fraction.rankTitle = val;
              closeFaModal();
              finishInteraction(target, `сменил(а) погоны на «${target.fraction.rankTitle}» для ${dative}.`);
            };
          }
        },
        {
          id: 'cadre_tag',
          label: 'Сменить тэг',
          grad: ['#818cf8', '#4f46e5'],
          svg: svgUser,
          action: () => {
            if (!hasPerm('changeTag')) return VL.addChatMessage('[Кадры] Недостаточно прав ранга.', '#f87171');
            openFaModal(`
              <div class="vl-fa-title">СМЕНА ОТДЕЛА И ТЭГА</div>
              <input id="vl-fa-dept-inp" class="vl-fa-input" type="text" placeholder="Отдел (например: ОУР / ППС)" value="${target.fraction.department || ''}">
              <input id="vl-fa-tag-inp" class="vl-fa-input" type="text" placeholder="Особый тэг (например: Начальник)" value="${target.fraction.tag || ''}">
              <div class="vl-fa-btn-row">
                <button class="vl-fa-btn ghost" id="vl-fa-cancel">Отмена</button>
                <button class="vl-fa-btn primary" id="vl-fa-save">Сохранить</button>
              </div>
            `);
            document.getElementById('vl-fa-cancel').onclick = closeFaModal;
            document.getElementById('vl-fa-save').onclick = () => {
              target.fraction.department = document.getElementById('vl-fa-dept-inp').value.trim();
              target.fraction.tag = document.getElementById('vl-fa-tag-inp').value.trim();
              closeFaModal();
              finishInteraction(target, `обновил(а) служебный тэг и отдел для ${dative}.`);
            };
          }
        },
        {
          id: 'cadre_dismiss',
          label: 'Уволить',
          grad: ['#ef4444', '#991b1b'],
          svg: svgAlert,
          action: () => {
            if (!hasPerm('dismiss')) return VL.addChatMessage('[Кадры] Недостаточно прав ранга.', '#f87171');
            target.fraction = { id: null, name: null, rank: 0, rankTitle: '', department: '', tag: '', warnings: 0 };
            target.role = 'citizen';
            finishInteraction(target, `забрал(а) служебное удостоверение и уволил(а) из организации ${dative}.`);
          }
        }
      ];
    };
    function buildLawEnforcementSubmenu(target) {
      const dative = VL.toDativeName ? VL.toDativeName(target.name) : target.name;
      const svgShield = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>';

      return [
        {
          id: 'le_cuff',
          label: target.cuffed ? 'Снять наручники' : 'Надеть наручники',
          grad: ['#38bdf8', '#2563eb'],
          svg: svgShield,
          action: () => {
            if (!hasPerm('cuff')) return VL.addChatMessage('[Фракция] Недостаточно прав ранга.', '#f87171');
            if (!target.cuffed) {
              // Бот сначала поднимает руки, затем персонаж опускает их вниз и заламывает
              target.rpAnim = 'hands_up';
              target.rpAnimTime = 0;
              VL.addChatMessage(`${VL.player.name} приказал(а) поднять руки, после чего заломил(а) руки за спину и надел(а) наручники на ${dative}.`, '#d8b4fe');
              setTimeout(() => {
                target.rpAnim = null;
                target.cuffed = true;
              }, 1100);
            } else {
              target.cuffed = false;
              target.escortedBy = null;
              VL.addChatMessage(`${VL.player.name} достал(а) ключ и снял(а) наручники с ${dative}.`, '#d8b4fe');
            }
            if (VL.interaction) VL.interaction.selectedNpc = null;
          }
        },
        {
          id: 'le_escort',
          label: target.escortedBy ? 'Остановить конвой' : 'Вести за собой',
          grad: ['#60a5fa', '#1d4ed8'],
          svg: svgShield,
          action: () => {
            if (!hasPerm('escort')) return VL.addChatMessage('[Фракция] Недостаточно прав ранга.', '#f87171');
            if (!target.cuffed && !target.escortedBy) {
              VL.addChatMessage('[Фракция] Сначала наденьте наручники на человека!', '#f59e0b');
              if (VL.interaction) VL.interaction.selectedNpc = null;
              return;
            }
            target.escortedBy = target.escortedBy ? null : VL.player;
            finishInteraction(target, target.escortedBy ? `взял(а) под локоть и повёл(а) за собой ${dative}.` : `остановил(а) конвоирование ${dative}.`);
          }
        },
        {
          id: 'le_wanted',
          label: 'Выдать / снять розыск',
          grad: ['#f43f5e', '#be123c'],
          svg: svgShield,
          action: () => {
            if (!hasPerm('wanted')) return VL.addChatMessage('[Фракция] Недостаточно прав ранга.', '#f87171');
            openFaModal(`
              <div class="vl-fa-title">ФЕДЕРАЛЬНЫЙ РОЗЫСК (0–10)</div>
              <div style="font-size:12px;color:#94a3b8;">Гражданин: ${target.name} (текущий: ${target.wanted || 0}/10)</div>
              <div style="display:flex;align-items:center;gap:10px;">
                <input id="vl-w-range" type="range" min="0" max="10" value="${target.wanted || 1}" style="flex:1;accent-color:#ff2a4b;">
                <b id="vl-w-val" style="color:#ff2a4b;font-size:15px;min-width:36px;">${target.wanted || 1}/10</b>
              </div>
              <input id="vl-w-reason" class="vl-fa-input" type="text" placeholder="Причина объявления / снятия (например: 10.2 УК РФ)">
              <div class="vl-fa-btn-row">
                <button class="vl-fa-btn ghost" id="vl-fa-cancel">Отмена</button>
                <button class="vl-fa-btn danger" id="vl-fa-save">Применить</button>
              </div>
            `);
            const rEl = document.getElementById('vl-w-range');
            rEl.oninput = () => { document.getElementById('vl-w-val').textContent = `${rEl.value}/10`; };
            document.getElementById('vl-fa-cancel').onclick = closeFaModal;
            document.getElementById('vl-fa-save').onclick = () => {
              const lvl = parseInt(rEl.value, 10);
              const reason = document.getElementById('vl-w-reason').value.trim() || 'Не указана';
              target.wanted = lvl;
              closeFaModal();
              if (lvl === 0) {
                finishInteraction(target, `удалил(а) из базы федерального розыска ${dative}. Причина: ${reason}.`);
              } else {
                finishInteraction(target, `объявил(а) в федеральный розыск (${lvl}/10) ${dative}. Причина: ${reason}.`);
              }
            };
          }
        },
        {
          id: 'le_bag',
          label: target.bagOnHead ? 'Снять мешок с головы' : 'Надеть мешок на голову',
          grad: ['#a855f7', '#6b21a8'],
          svg: svgShield,
          action: () => {
            if (!hasPerm('bag')) return VL.addChatMessage('[Фракция] Недостаточно прав ранга.', '#f87171');
            target.bagOnHead = !target.bagOnHead;
            finishInteraction(target, target.bagOnHead ? `натянул(а) плотный тканевый мешок на голову ${dative}.` : `сдёрнул(а) мешок с головы ${dative}.`);
          }
        },
        {
          id: 'le_car',
          label: target.inVehicle ? 'Высадить из авто' : 'Посадить в авто',
          grad: ['#fb923c', '#c2410c'],
          svg: svgShield,
          action: () => {
            if (!hasPerm('carSeat')) return VL.addChatMessage('[Фракция] Недостаточно прав ранга.', '#f87171');
            target.inVehicle = !target.inVehicle;
            if (target.inVehicle) target.escortedBy = null;
            finishInteraction(target, target.inVehicle ? `открыл(а) дверь патрульного авто и усадил(а) внутрь ${dative}.` : `открыл(а) дверь автомобиля и вывел(а) наружу ${dative}.`);
          }
        },
        {
          id: 'le_search',
          label: 'Провести обыск',
          grad: ['#fbbf24', '#b45309'],
          svg: svgShield,
          action: () => {
            if (!hasPerm('search')) return VL.addChatMessage('[Фракция] Недостаточно прав ранга.', '#f87171');
            // Бот поднимает руки, персонаж прохлопывает его, затем открывается инвентарь бота с кнопкой «Изъять»
            target.rpAnim = 'hands_up';
            target.rpAnimTime = 0;
            VL.addChatMessage(`${VL.player.name} приказал(а) поднять руки и начал(а) личный досмотр ${dative}...`, '#d8b4fe');
            if (VL.interaction) VL.interaction.selectedNpc = null;

            setTimeout(() => {
              target.rpAnim = null;
              openSearchInventoryModal(target);
            }, 1400);
          }
        },
        {
          id: 'le_fine',
          label: 'Выписать штраф',
          grad: ['#34d399', '#047857'],
          svg: svgShield,
          action: () => {
            if (!hasPerm('fine')) return VL.addChatMessage('[Фракция] Недостаточно прав ранга.', '#f87171');
            openFaModal(`
              <div class="vl-fa-title">АДМИНИСТРАТИВНЫЙ ШТРАФ</div>
              <div style="font-size:12px;color:#94a3b8;">Нарушитель: ${target.name}</div>
              <input id="vl-fine-reason" class="vl-fa-input" type="text" placeholder="Причина штрафа (например: ст. 12.1 КоАП)">
              <input id="vl-fine-sum" class="vl-fa-input" type="number" min="100" max="500000" value="5000" placeholder="Сумма штрафа (₽)">
              <div class="vl-fa-btn-row">
                <button class="vl-fa-btn ghost" id="vl-fa-cancel">Отмена</button>
                <button class="vl-fa-btn primary" id="vl-fa-save">Выписать штраф</button>
              </div>
            `);
            document.getElementById('vl-fa-cancel').onclick = closeFaModal;
            document.getElementById('vl-fa-save').onclick = () => {
              const reason = document.getElementById('vl-fine-reason').value.trim() || 'Нарушение общественного порядка';
              const sum = Math.max(100, parseInt(document.getElementById('vl-fine-sum').value, 10) || 5000);
              closeFaModal();
              finishInteraction(target, `заполнил(а) протокол и выписал(а) штраф на сумму ${sum.toLocaleString('ru-RU')} ₽ (${reason}) ${dative}.`);
            };
          }
        },
        {
          id: 'le_taser',
          label: 'Тазер / Дубинка (оглушить)',
          grad: ['#ef4444', '#7f1d1d'],
          svg: svgShield,
          action: () => {
            if (!hasPerm('taser')) return VL.addChatMessage('[Фракция] Недостаточно прав ранга.', '#f87171');
            target.rpAnim = 'lie_ground';
            target.rpAnimTime = 0;
            target.stunnedUntil = performance.now() + 12000; // Оглушение на 12 секунд
            finishInteraction(target, `применил(а) электрошокер / дубинку, оглушив на 12 секунд ${dative}.`);
          }
        }
      ];
    }

    // Окно результатов обыска инвентаря бота с кнопками «Изъять» и «Оставить»
    function openSearchInventoryModal(target) {
      const renderSearchList = () => {
        const inv = target.inventory || [];
        const rowsHtml = inv.length
          ? inv.map((it, idx) => `
              <div class="vl-search-row">
                <div>
                  <div style="font-size:12.5px;font-weight:800;color:#f8fafc;">${it.name}${it.qty > 1 ? ` (x${it.qty})` : ''}</div>
                  <div style="font-size:10px;color:#94a3b8;">Категория: ${it.category || 'прочее'}</div>
                </div>
                <div style="display:flex;gap:6px;">
                  <button class="vl-fa-btn danger" data-seize="${idx}" style="padding:5px 10px;font-size:11px;">Изъять</button>
                  <button class="vl-fa-btn ghost" data-leave="${idx}" style="padding:5px 10px;font-size:11px;">Оставить</button>
                </div>
              </div>
            `).join('')
          : '<div style="text-align:center;padding:18px;color:#94a3b8;font-size:12px;">При обыске запрещённых и личных предметов не обнаружено.</div>';

        openFaModal(`
          <div class="vl-fa-title">РЕЗУЛЬТАТЫ ОБЫСКА: ${target.name.toUpperCase()}</div>
          <div class="vl-search-list">${rowsHtml}</div>
          <div class="vl-fa-btn-row">
            <button class="vl-fa-btn primary" id="vl-search-done">Завершить обыск</button>
          </div>
        `);

        faOverlay.querySelectorAll('[data-seize]').forEach(btn => {
          btn.onclick = () => {
            const idx = parseInt(btn.dataset.seize, 10);
            const item = target.inventory[idx];
            if (!item) return;
            if (VL.inventory && typeof VL.inventory.addItem === 'function') {
              const ok = VL.inventory.addItem(item.id, item.qty || 1);
              if (!ok) return;
            }
            target.inventory.splice(idx, 1);
            const dative = VL.toDativeName ? VL.toDativeName(target.name) : target.name;
            VL.addChatMessage(`${VL.player.name} изъял(а) «${item.name}» у ${dative}.`, '#f87171');
            closeFaModal();
            renderSearchList();
          };
        });

        faOverlay.querySelectorAll('[data-leave]').forEach(btn => {
          btn.onclick = () => {
            closeFaModal();
            renderSearchList();
          };
        });

        document.getElementById('vl-search-done').onclick = closeFaModal;
      };

      renderSearchList();
    }
    function buildHospitalSubmenu(target) {
      const dative = VL.toDativeName ? VL.toDativeName(target.name) : target.name;
      const svgMed = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 6v12M6 12h12"/></svg>';

      return [
        {
          id: 'ems_heal',
          label: 'Вылечить игрока (/heal)',
          grad: ['#34d399', '#059669'],
          svg: svgMed,
          action: () => {
            if (!hasPerm('heal')) return VL.addChatMessage('[Минздрав] Недостаточно прав ранга.', '#f87171');
            target.hp = target.maxHp || 100;
            finishInteraction(target, `передал(а) медикаменты и провёл(а) полный курс лечения для ${dative} (+100 HP).`);
          }
        },
        {
          id: 'ems_revive',
          label: 'Реанимировать (СЛР / Дефибриллятор)',
          grad: ['#f43f5e', '#be123c'],
          svg: svgMed,
          action: () => {
            if (!hasPerm('revive')) return VL.addChatMessage('[Минздрав] Недостаточно прав ранга.', '#f87171');
            target.rpAnim = null;
            target.stunnedUntil = 0;
            target.hp = 65;
            finishInteraction(target, `провёл(а) сердечно-лёгочную реанимацию и разряд дефибриллятором, вернув в сознание ${dative}.`);
          }
        },
        {
          id: 'ems_medcard',
          label: 'Выдать / обновить медкарту',
          grad: ['#38bdf8', '#0284c7'],
          svg: svgMed,
          action: () => {
            if (!hasPerm('medcard')) return VL.addChatMessage('[Минздрав] Недостаточно прав ранга.', '#f87171');
            openFaModal(`
              <div class="vl-fa-title">ОФОРМЛЕНИЕ МЕДИЦИНСКОЙ КАРТЫ</div>
              <div style="font-size:12px;color:#94a3b8;">Пациент: ${target.name}</div>
              <select id="vl-mc-status" class="vl-fa-input">
                <option value="Полностью здоровый">Полностью здоровый</option>
                <option value="Психически здоров, годен к службе">Психически здоров, годен к службе</option>
                <option value="Требуется повторное обследование">Требуется повторное обследование</option>
              </select>
              <div class="vl-fa-btn-row">
                <button class="vl-fa-btn ghost" id="vl-fa-cancel">Отмена</button>
                <button class="vl-fa-btn primary" id="vl-fa-save">Выдать карту</button>
              </div>
            `);
            document.getElementById('vl-fa-cancel').onclick = closeFaModal;
            document.getElementById('vl-fa-save').onclick = () => {
              const st = document.getElementById('vl-mc-status').value;
              target.medCard = {
                series: target.medCard ? target.medCard.series : '1216999',
                status: st,
                narkoLevel: target.medCard ? (target.medCard.narkoLevel || 0) : 0,
                issueDate: VL.calendar ? VL.calendar.getFormattedDate() : '15.06.2026',
                doctorName: VL.player.name
              };
              closeFaModal();
              finishInteraction(target, `оформил(а) и передал(а) новую медицинскую карту со статусом «${st}» ${dative}.`);
            };
          }
        },
        {
          id: 'ems_narko',
          label: 'Лечение от наркозависимости',
          grad: ['#a855f7', '#7e22ce'],
          svg: svgMed,
          action: () => {
            if (!hasPerm('narkoCure')) return VL.addChatMessage('[Минздрав] Недостаточно прав ранга.', '#f87171');
            if (!target.medCard) target.medCard = {};
            target.medCard.narkoLevel = Math.max(0, (target.medCard.narkoLevel || 0) - 25);
            target.medCard.status = 'Полностью здоровый';
            finishInteraction(target, `провёл(а) сеанс детоксикации и снизил(а) уровень зависимости у ${dative}.`);
          }
        },
        {
          id: 'ems_changesex',
          label: 'Смена пола (/changesex)',
          grad: ['#fbbf24', '#d97706'],
          svg: svgMed,
          action: () => {
            if (!hasPerm('changeSex')) return VL.addChatMessage('[Минздрав] Недостаточно прав ранга.', '#f87171');
            target.gender = target.gender === 'male' ? 'female' : 'male';
            if (target.passport) {
              target.passport.gender = target.gender === 'male' ? 'МУЖ' : 'ЖЕН';
            }
            finishInteraction(target, `успешно провёл(а) хирургическую операцию по смене пола для ${dative}.`);
          }
        }
      ];
    }

    // Главный роутер подменю «Фракционные взаимодействия» по профилю фракции игрока
    VL.interactionMenus.fractionActionsSubmenu = function (target) {
      const fr = VL.player.fraction || {};
      if (!fr.id) {
        if (typeof VL.addChatMessage === 'function') {
          VL.addChatMessage('[Фракция] Вы не состоите во фракции. Для теста введите /fraction у-мвд или /fraction мз', '#f87171');
        }
        if (VL.interaction) VL.interaction.selectedNpc = null;
        return [];
      }

      if (fr.id === 'ems') {
        return buildHospitalSubmenu(target);
      }

      // Силовые и гос. фракции (У-МВД, У-ФСБ, ФСИН, Армия, Правительство)
      return buildLawEnforcementSubmenu(target);
    };
    // Конвоирование: бот идёт следом за игроком, пока включён режим «Вести за собой»
    VL.on('update', (dt) => {
      if (!VL.npcs) return;
      for (let i = 0; i < VL.npcs.length; i++) {
        const npc = VL.npcs[i];
        if (!npc.escortedBy) continue;
        const leader = npc.escortedBy;
        const targetX = leader.x - (leader.facing === 'left' ? -36 : 36);
        const targetY = leader.y + 4;
        const dx = targetX - npc.x;
        const dy = targetY - npc.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 6) {
          const speed = Math.min(240, dist * 4.5);
          npc.x += (dx / dist) * speed * dt;
          npc.y += (dy / dist) * speed * dt;
          npc.anim = 'walk';
          npc.animTime += dt * 7.5;
          npc.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        } else {
          npc.anim = 'idle';
        }
      }
    });

    // Регистрация медицинских команд в чате (/heal, /medcard, /changesex)
    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('heal', {
        args: ['[id_бота]'],
        suggestions: () => VL.npcs.map(n => String(n.id)),
        desc: 'Вылечить игрока / жителя (Минздрав)',
        exec: (args) => {
          const id = parseInt(args[0], 10);
          const npc = VL.npcs.find(n => n.id === id) || VL.npcs[0];
          if (!npc) return VL.addChatMessage('[Минздрав] Рядом нет пациентов.', '#f87171');
          npc.hp = npc.maxHp || 100;
          VL.addChatMessage(`${VL.player.name} вылечил(а) ${VL.toDativeName(npc.name)} (+100 HP).`, '#d8b4fe');
        }
      });

      VL.registerChatCommand('medcard', {
        args: ['[id_бота]'],
        suggestions: () => VL.npcs.map(n => String(n.id)),
        desc: 'Выдать или обновить медкарту (Минздрав)',
        exec: (args) => {
          const id = parseInt(args[0], 10);
          const npc = VL.npcs.find(n => n.id === id) || VL.npcs[0];
          if (!npc) return VL.addChatMessage('[Минздрав] Рядом нет пациентов.', '#f87171');
          npc.medCard = {
            series: '1216999',
            status: 'Полностью здоровый',
            narkoLevel: 0,
            issueDate: VL.calendar ? VL.calendar.getFormattedDate() : '15.06.2026',
            doctorName: VL.player.name
          };
          VL.addChatMessage(`${VL.player.name} выдал(а) новую медкарту ${VL.toDativeName(npc.name)}.`, '#d8b4fe');
        }
      });

      VL.registerChatCommand('changesex', {
        args: ['[id_бота]'],
        suggestions: () => VL.npcs.map(n => String(n.id)),
        desc: 'Хирургическая смена пола (Минздрав)',
        exec: (args) => {
          const id = parseInt(args[0], 10);
          const npc = VL.npcs.find(n => n.id === id) || VL.npcs[0];
          if (!npc) return VL.addChatMessage('[Минздрав] Рядом нет пациентов.', '#f87171');
          npc.gender = npc.gender === 'male' ? 'female' : 'male';
          if (npc.passport) npc.passport.gender = npc.gender === 'male' ? 'МУЖ' : 'ЖЕН';
          VL.addChatMessage(`${VL.player.name} провёл(а) операцию по смене пола для ${VL.toDativeName(npc.name)}.`, '#d8b4fe');
        }
      });
    }
  });
})();
