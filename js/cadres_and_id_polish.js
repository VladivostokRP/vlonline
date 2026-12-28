(function () {
  'use strict';

  VL.registerModule('cadres_and_id_polish', function (VL) {
    function polar(cx, cy, r, deg) {
      const rad = ((deg - 90) * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }

    // Строит корректный SVG-путь как для 2–8 секторов, так и для 1 полного кольца (360°)
    function buildSafeSectorPath(cx, cy, rIn, rOut, startA, endA) {
      if (endA - startA >= 359.5) {
        const tOut = polar(cx, cy, rOut, 0);
        const bOut = polar(cx, cy, rOut, 180);
        const tIn = polar(cx, cy, rIn, 0);
        const bIn = polar(cx, cy, rIn, 180);
        return [
          `M ${tOut.x.toFixed(2)} ${tOut.y.toFixed(2)}`,
          `A ${rOut} ${rOut} 0 1 1 ${bOut.x.toFixed(2)} ${bOut.y.toFixed(2)}`,
          `A ${rOut} ${rOut} 0 1 1 ${tOut.x.toFixed(2)} ${tOut.y.toFixed(2)}`,
          `M ${tIn.x.toFixed(2)} ${tIn.y.toFixed(2)}`,
          `A ${rIn} ${rIn} 0 1 0 ${bIn.x.toFixed(2)} ${bIn.y.toFixed(2)}`,
          `A ${rIn} ${rIn} 0 1 0 ${tIn.x.toFixed(2)} ${tIn.y.toFixed(2)}`,
          'Z'
        ].join(' ');
      }
      const p1 = polar(cx, cy, rOut, startA);
      const p2 = polar(cx, cy, rOut, endA);
      const p3 = polar(cx, cy, rIn, endA);
      const p4 = polar(cx, cy, rIn, startA);
      const largeArc = endA - startA <= 180 ? '0' : '1';
      return [
        `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
        `A ${rOut} ${rOut} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
        `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
        `A ${rIn} ${rIn} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
        'Z'
      ].join(' ');
    }

    // Обновляем renderCurrentLevel радиального меню для 100% поддержки 1-секторного кольца и всех вложенных уровней
    if (VL.radial) {
      VL.radial.renderCurrentLevel = function () {
        const current = this.menuStack[this.menuStack.length - 1];
        if (!current) return;
        const items = typeof current.items === 'function' ? current.items() : current.items;
        const count = items.length;
        const svgEl = document.getElementById('vl-radial-svg');
        const iconsEl = document.getElementById('vl-radial-icons');
        const titleEl = document.getElementById('vl-rad-title');
        const kickerEl = document.getElementById('vl-rad-kicker');
        const backLabelEl = document.getElementById('vl-rad-back-label');
        if (!svgEl || !iconsEl) return;

        const cx = 230, cy = 230;
        const rIn = 96, rOut = 204;
        const step = 360 / count;
        const gapDeg = count > 1 ? 2.4 : 0;

        kickerEl.textContent = current.title;
        titleEl.textContent = items[0] ? items[0].label : 'Выберите пункт';
        backLabelEl.textContent = this.menuStack.length > 1 ? 'Назад' : 'Закрыть';

        let defsHtml = '<defs>';
        let pathsHtml = '';
        iconsEl.innerHTML = '';

        items.forEach((item, idx) => {
          const midAngle = idx * step;
          const startA = midAngle - step * 0.5 + gapDeg * 0.5;
          const endA = midAngle + step * 0.5 - gapDeg * 0.5;
          const gId = `vl-rad-grad-${idx}`;
          const c1 = (item.grad && item.grad[0]) || '#38bdf8';
          const c2 = (item.grad && item.grad[1]) || '#0284c7';

          defsHtml += `
            <linearGradient id="${gId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${c1}" stop-opacity="0.94"/>
              <stop offset="100%" stop-color="${c2}" stop-opacity="0.96"/>
            </linearGradient>
          `;

          const d = buildSafeSectorPath(cx, cy, rIn, rOut, startA, endA);
          pathsHtml += `
            <path class="vl-rad-slice" data-idx="${idx}" d="${d}" fill-rule="evenodd"
              fill="rgba(18, 22, 31, 0.86)" stroke="rgba(255, 255, 255, 0.14)" stroke-width="1.2" />
          `;

          const iconPos = polar(cx, cy, (rIn + rOut) * 0.5, midAngle);
          const iconDiv = document.createElement('div');
          iconDiv.className = 'vl-rad-icon-wrap';
          iconDiv.dataset.idx = idx;
          iconDiv.style.left = `${iconPos.x}px`;
          iconDiv.style.top = `${iconPos.y}px`;
          iconDiv.innerHTML = item.svg || '';
          iconsEl.appendChild(iconDiv);
        });

        defsHtml += '</defs>';
        svgEl.innerHTML = defsHtml + pathsHtml;

        const slices = svgEl.querySelectorAll('.vl-rad-slice');
        const iconWraps = iconsEl.querySelectorAll('.vl-rad-icon-wrap');

        const highlightSlice = (hoverIdx) => {
          this.activeIndex = hoverIdx;
          slices.forEach((sl, i) => {
            const ic = iconWraps[i];
            const midAngle = i * step;
            const offset = count > 1 ? polar(0, 0, 12, midAngle) : { x: 0, y: 0 };
            if (i === hoverIdx) {
              sl.setAttribute('fill', `url(#vl-rad-grad-${i})`);
              sl.setAttribute('stroke', 'rgba(255, 255, 255, 0.6)');
              sl.style.transform = `translate(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px)`;
              sl.style.filter = 'drop-shadow(0 6px 18px rgba(0, 0, 0, 0.6))';
              if (ic) ic.style.transform = `translate(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px) scale(1.14)`;
              titleEl.textContent = items[i].label;
            } else {
              sl.setAttribute('fill', 'rgba(18, 22, 31, 0.86)');
              sl.setAttribute('stroke', 'rgba(255, 255, 255, 0.14)');
              sl.style.transform = 'translate(0px, 0px)';
              sl.style.filter = 'none';
              if (ic) ic.style.transform = 'translate(0px, 0px) scale(1)';
            }
          });
        };

        slices.forEach((sl, idx) => {
          sl.addEventListener('pointerenter', () => highlightSlice(idx));
          sl.addEventListener('click', (e) => {
            e.stopPropagation();
            const item = items[idx];
            if (!item) return;

            if ((item.id === 'int_cadres' || item.id === 'int_fraction_act' || item.id === 'doc_service_id') &&
                (!VL.player.fraction || !VL.player.fraction.id)) {
              VL.radial.close();
              if (VL.interaction) VL.interaction.selectedNpc = null;
              if (typeof VL.addChatMessage === 'function') {
                VL.addChatMessage('Вы не состоите во фракции', '#ef4444');
              }
              return;
            }

            let nested = null;
            if (typeof item.submenu === 'function') nested = item.submenu();
            else if (Array.isArray(item.submenu)) nested = item.submenu;
            else if (typeof VL.radial.submenus[item.id] === 'function') nested = VL.radial.submenus[item.id]();
            else if (Array.isArray(VL.radial.submenus[item.id])) nested = VL.radial.submenus[item.id];

            if (Array.isArray(nested) && nested.length > 0) {
              VL.radial.pushLevel(nested, item.label.toUpperCase());
              return;
            }

            VL.radial.close();
            if (typeof item.action === 'function') item.action(item);
            const handlers = VL.radial.handlers[item.id];
            if (Array.isArray(handlers)) handlers.forEach(fn => fn(item));
            VL.emit('radial:select', item);
          });
        });

        highlightSlice(0);
      };
    }
    const idStyle = document.createElement('style');
    idStyle.textContent = `
      .vl-real-booklet {
        position: relative; width: 680px; max-width: 96vw; height: 292px;
        perspective: 1500px; transform-style: preserve-3d;
      }
      .vl-real-leather {
        position: relative; width: 100%; height: 100%;
        display: flex; border-radius: 14px; padding: 10px; box-sizing: border-box;
        background:
          radial-gradient(circle at 20% 20%, rgba(255,255,255,0.08), transparent 45%),
          repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.16) 0, rgba(0,0,0,0.16) 1px, transparent 1px, transparent 3px),
          linear-gradient(145deg, #6b0f26 0%, #4c0519 50%, #3b0412 100%);
        border: 2px solid #881337;
        box-shadow: 0 26px 65px rgba(0, 0, 0, 0.85), inset 0 0 0 1.5px rgba(251, 191, 36, 0.35);
        transform-style: preserve-3d;
      }
      .vl-real-page {
        flex: 1; height: 100%; border-radius: 6px; padding: 14px 16px; box-sizing: border-box;
        position: relative; overflow: hidden; color: #0f172a;
        background:
          radial-gradient(circle at 80% 25%, rgba(244, 114, 182, 0.16), transparent 55%),
          radial-gradient(circle at 25% 75%, rgba(56, 189, 248, 0.18), transparent 55%),
          linear-gradient(135deg, #fdfbf7 0%, #f4f6fa 52%, #f9f3f6 100%);
        border: 1px solid #cbd5e1;
        box-shadow: inset 0 0 18px rgba(15, 23, 42, 0.08);
      }
      .vl-real-guilloche {
        position: absolute; inset: 0; pointer-events: none; opacity: 0.16;
        background-image:
          repeating-linear-gradient(30deg, #9f1239 0, #9f1239 0.8px, transparent 0, transparent 7px),
          repeating-linear-gradient(-30deg, #1d4ed8 0, #1d4ed8 0.8px, transparent 0, transparent 7px);
      }
      .vl-real-spine {
        width: 12px; height: 100%;
        background: linear-gradient(90deg, #2a020d, #5e0b20 45%, #1f0109 55%, #4c0519);
        box-shadow: inset 0 0 6px rgba(0,0,0,0.8);
      }
      /* Реалистичная синяя гербовая печать поверх уголка фото */
      .vl-real-stamp {
        position: absolute; right: -14px; bottom: -14px; width: 64px; height: 64px;
        border-radius: 50%; border: 2px solid rgba(29, 78, 216, 0.72);
        box-shadow: inset 0 0 0 2px rgba(29, 78, 216, 0.35);
        display: flex; align-items: center; justify-content: center;
        color: rgba(29, 78, 216, 0.78); font-size: 6.5px; font-weight: 900;
        text-align: center; line-height: 1.15; transform: rotate(-16deg);
        pointer-events: none; background: rgba(29, 78, 216, 0.04);
      }
      /* Защитная голограмма */
      .vl-real-holo {
        position: absolute; top: 10px; right: 10px; width: 26px; height: 26px; border-radius: 50%;
        background: conic-gradient(from 45deg, #38bdf8, #f472b6, #facc15, #34d399, #38bdf8);
        opacity: 0.42; border: 1px solid rgba(255,255,255,0.8); pointer-events: none;
      }
      /* 3D-обложка с золотым тиснением */
      .vl-real-cover {
        position: absolute; top: 0; right: 0; width: 50%; height: 100%;
        background:
          repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.18) 0, rgba(0,0,0,0.18) 1px, transparent 1px, transparent 3px),
          linear-gradient(145deg, #7f1d1d, #4c0519);
        border: 2px solid #9f1239; border-radius: 0 14px 14px 0;
        box-shadow: inset 0 0 0 2px rgba(250, 204, 21, 0.45), inset 0 0 28px rgba(0,0,0,0.6);
        transform-origin: left center;
        transform: rotateY(0deg);
        transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1);
        backface-visibility: hidden; z-index: 12;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        color: #facc15; text-align: center; padding: 18px; box-sizing: border-box;
      }
      .vl-real-booklet.opened .vl-real-cover {
        transform: rotateY(-178deg);
      }
    `;
    document.head.appendChild(idStyle);
    if (VL.documents) {
      VL.documents.openServiceId = function (targetEntity = VL.player) {
        const fr = targetEntity.fraction || {};
        if (!fr.id) {
          if (typeof VL.addChatMessage === 'function') {
            VL.addChatMessage('Вы не состоите во фракции', '#ef4444');
          }
          return;
        }

        const p = targetEntity.passport || VL.player.passport;
        const isCardType = fr.id === 'ems' || fr.id === 'trk';

        if (isCardType) {
          this.openContainer(`
            <div class="vl-pass-card front" style="position:relative;left:0;width:520px;height:305px;background:linear-gradient(135deg,#eef2ff,#f8fafc,#f3e8ff);border:2px solid #cbd5e1;">
              <div class="vl-real-guilloche"></div>
              <div class="vl-real-holo" style="top:16px;right:18px;width:32px;height:32px;"></div>
              <div style="position:relative;z-index:2;border-bottom:2px solid #2563eb;padding-bottom:6px;margin-bottom:12px;">
                <div style="font-size:10px;font-weight:900;color:#1d4ed8;letter-spacing:1px;">ПРИМОРСКИЙ КРАЙ • г. ВЛАДИВОСТОК</div>
                <div style="font-size:17px;font-weight:900;color:#0f172a;">СЛУЖЕБНАЯ КАРТА СОТРУДНИКА</div>
              </div>
              <div style="display:flex;gap:18px;align-items:flex-start;position:relative;z-index:2;">
                <div style="position:relative;width:110px;height:142px;border-radius:8px;border:1.5px solid #94a3b8;box-shadow:0 4px 12px rgba(0,0,0,0.16);flex-shrink:0;">
                  <canvas id="vl-svc-photo" width="110" height="142" style="border-radius:6px;display:block;"></canvas>
                  <div class="vl-real-stamp">МИНЗДРАВ<br>РФ<br>ВЛАДИВОСТОК</div>
                </div>
                <div class="vl-pass-grid" style="grid-template-columns:130px 1fr;gap:7px 10px;">
                  <span class="vl-pass-lbl">Фамилия</span><span class="vl-pass-val">${p.lastName}</span>
                  <span class="vl-pass-lbl">Имя</span><span class="vl-pass-val">${p.firstName}</span>
                  <span class="vl-pass-lbl">Организация</span><span class="vl-pass-val">${fr.name}</span>
                  <span class="vl-pass-lbl">Должность</span><span class="vl-pass-val">${fr.rankTitle || 'Сотрудник'}</span>
                  <span class="vl-pass-lbl">Отдел / Тэг</span><span class="vl-pass-val">${fr.department || 'Основной'}${fr.tag ? ` [${fr.tag}]` : ''}</span>
                  <span class="vl-pass-lbl">Личный номер</span><span class="vl-pass-val">ВЛ-882${targetEntity.id || 1}</span>
                </div>
              </div>
            </div>
            <div class="vl-doc-hint-bar"><span>ПКМ или ESC — закрыть удостоверение</span></div>
          `);

          const cv = document.getElementById('vl-svc-photo');
          if (cv && typeof VL.renderCharacterModel === 'function') {
            const ctx = cv.getContext('2d');
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(0, 0, cv.width, cv.height);
            VL.renderCharacterModel(ctx, targetEntity, cv.width * 0.5, cv.height + 68, 2.35, { staticPose: true, forceFacing: 'down' });
          }
          return;
        }

        const agencyFull = {
          mvd: 'МИНИСТЕРСТВО ВНУТРЕННИХ ДЕЛ РОССИЙСКОЙ ФЕДЕРАЦИИ\nУМВД РОССИИ ПО ГОРОДУ ВЛАДИВОСТОКУ',
          fsb: 'ФЕДЕРАЛЬНАЯ СЛУЖБА БЕЗОПАСНОСТИ РОССИЙСКОЙ ФЕДЕРАЦИИ\nУФСБ РОССИИ ПО ПРИМОРСКОМУ КРАЮ',
          gov: 'АДМИНИСТРАЦИЯ ПРИМОРСКОГО КРАЯ\nПРАВИТЕЛЬСТВО ГОРОДА ВЛАДИВОСТОКА',
          fsin: 'ФЕДЕРАЛЬНАЯ СЛУЖБА ИСПОЛНЕНИЯ НАКАЗАНИЙ\nГУФСИН ПО ПРИМОРСКОМУ КРАЮ',
          army: 'МИНИСТЕРСТВО ОБОРОНЫ РОССИЙСКОЙ ФЕДЕРАЦИИ\nВОИНСКАЯ ЧАСТЬ №25108 • ВВО'
        }[fr.id] || `ГОСУДАРСТВЕННОЕ УПРАВЛЕНИЕ\n${fr.name.toUpperCase()}`;

        const agencyShort = {
          mvd: 'МВД РОССИИ',
          fsb: 'ФСБ РОССИИ',
          gov: 'ПРАВИТЕЛЬСТВО',
          fsin: 'ФСИН РОССИИ',
          army: 'МИНОБОРОНЫ РФ'
        }[fr.id] || fr.name.toUpperCase();

        const [line1, line2] = agencyFull.split('\n');

        this.openContainer(`
          <div id="vl-booklet-stage" class="vl-real-booklet">
            <div class="vl-real-leather">
              <!-- Левый разворот: фото с синей гербовой печатью на уголке, герб, серия и личный номер -->
              <div class="vl-real-page">
                <div class="vl-real-guilloche"></div>
                <div style="position:relative;z-index:2;display:flex;gap:14px;align-items:flex-start;">
                  <div style="position:relative;width:96px;height:126px;border:1.5px solid #94a3b8;border-radius:4px;background:#e2e8f0;flex-shrink:0;box-shadow:0 3px 8px rgba(0,0,0,0.18);">
                    <canvas id="vl-booklet-photo" width="96" height="126" style="display:block;border-radius:3px;"></canvas>
                    <div class="vl-real-stamp">${agencyShort}<br>ВЛАДИВОСТОК<br>ДЛЯ ДОКУМЕНТОВ</div>
                  </div>
                  <div style="flex:1;text-align:center;padding-top:4px;">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="1.5">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                      <path d="M9 12l2 2 4-4"/>
                    </svg>
                    <div style="font-size:12.5px;font-weight:900;color:#881337;letter-spacing:0.8px;margin-top:4px;">${agencyShort}</div>
                    <div style="height:2px;background:linear-gradient(90deg,transparent,#9f1239,transparent);margin:5px 0;"></div>
                    <div style="font-size:11px;font-weight:800;color:#1e293b;">ВЛ № 1476${targetEntity.id || 1}</div>
                  </div>
                </div>
                <div style="position:relative;z-index:2;margin-top:26px;padding-top:8px;border-top:1px dashed #cbd5e1;display:flex;justify-content:space-between;align-items:flex-end;font-size:10.5px;">
                  <div>
                    <span style="color:#64748b;display:block;font-size:9px;">ЛИЧНЫЙ НОМЕР</span>
                    <b style="font-size:12.5px;color:#0f172a;letter-spacing:0.5px;">ВЛ-546${targetEntity.id || 1}</b>
                  </div>
                  <div style="text-align:right;">
                    <span style="color:#64748b;display:block;font-size:9px;">ДЕЙСТВИТЕЛЬНО ДО</span>
                    <b style="color:#881337;">31 декабря 2027 г.</b>
                  </div>
                </div>
              </div>

              <div class="vl-real-spine"></div>

              <!-- Правый разворот: ведомственная шапка, голограмма, звание, ФИО, отдел, тэг и подпись -->
              <div class="vl-real-page" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div class="vl-real-guilloche"></div>
                <div class="vl-real-holo"></div>
                <div style="position:relative;z-index:2;text-align:center;">
                  <div style="font-size:8.5px;font-weight:800;color:#475569;letter-spacing:0.4px;">${line1}</div>
                  <div style="font-size:9.5px;font-weight:900;color:#881337;margin-top:2px;">${line2}</div>
                  <div style="margin:6px 0;padding:3px 0;background:rgba(159,18,57,0.08);border-top:1px solid rgba(159,18,57,0.3);border-bottom:1px solid rgba(159,18,57,0.3);font-size:10.5px;font-weight:900;color:#0f172a;letter-spacing:0.6px;">
                    СЛУЖЕБНОЕ УДОСТОВЕРЕНИЕ № 1476${targetEntity.id || 1}
                  </div>
                  <div style="font-size:13px;font-weight:900;color:#0f172a;margin-top:6px;">${fr.rankTitle || 'Сотрудник'}</div>
                  <div style="font-size:13.5px;font-weight:900;color:#1e293b;text-transform:uppercase;margin-top:1px;">${targetEntity.name}</div>
                  <div style="font-size:10.5px;color:#334155;margin-top:4px;">
                    Подразделение: <b>${fr.department || 'Основной состав'}</b>${fr.tag ? ` • <b>[${fr.tag}]</b>` : ''}
                  </div>
                </div>

                <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:flex-end;font-size:9.5px;color:#475569;border-top:1px solid #cbd5e1;padding-top:6px;">
                  <span>Начальник управления</span>
                  <svg width="76" height="24" viewBox="0 0 90 30"><path d="M5 22 C 18 4, 24 28, 40 12 C 50 4, 56 24, 82 10" fill="none" stroke="#1e3a8a" stroke-width="1.7" stroke-linecap="round"/></svg>
                  <b style="color:#0f172a;">В. Корнеев</b>
                </div>
              </div>

              <!-- 3D-обложка с золотым тиснением -->
              <div class="vl-real-cover">
                <div style="width:100%;height:100%;border:1px solid rgba(250,204,21,0.45);border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;">
                  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#facc15" stroke-width="1.5">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    <path d="M9 12l2 2 4-4"/>
                  </svg>
                  <div style="font-size:15px;font-weight:900;letter-spacing:1.4px;margin-top:10px;text-shadow:0 2px 4px rgba(0,0,0,0.6);">${agencyShort}</div>
                  <div style="font-size:10px;font-weight:800;letter-spacing:1px;margin-top:5px;color:#fde047;">СЛУЖЕБНОЕ УДОСТОВЕРЕНИЕ</div>
                </div>
              </div>
            </div>
          </div>
          <div class="vl-doc-hint-bar"><span>ПКМ или ESC — закрыть удостоверение</span></div>
        `);

        const cv = document.getElementById('vl-booklet-photo');
        if (cv && typeof VL.renderCharacterModel === 'function') {
          const ctx = cv.getContext('2d');
          const bg = ctx.createLinearGradient(0, 0, 0, cv.height);
          bg.addColorStop(0, '#e2e8f0');
          bg.addColorStop(1, '#cbd5e1');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, cv.width, cv.height);
          VL.renderCharacterModel(ctx, targetEntity, cv.width * 0.5, cv.height + 64, 2.25, { staticPose: true, forceFacing: 'down' });
        }

        requestAnimationFrame(() => {
          setTimeout(() => {
            const st = document.getElementById('vl-booklet-stage');
            if (st) st.classList.add('opened');
          }, 80);
        });
      };
    }
  });
})();
