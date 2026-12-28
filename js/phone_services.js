(function () {
  'use strict';

  VL.registerModule('phone_services', function (VL) {
    if (!VL.phone) return;

    VL.player.bankCard = VL.player.bankCard !== undefined ? VL.player.bankCard : 50000;
    VL.player.fines = VL.player.fines !== undefined ? VL.player.fines : 0;

    VL.phoneServices = VL.phoneServices || {
      callHistory: [
        { name: 'ДВБанк Инфо', number: '900', type: 'in', time: 'Сегодня, 12:05' }
      ],
      customContacts: [
        { name: 'Дежурная часть У-МВД', number: '102', role: 'Полиция Владивостока' },
        { name: 'Скорая помощь (СМП)', number: '103', role: 'Минздрав Приморья' },
        { name: 'Единая служба спасения', number: '112', role: 'Экстренный вызов' }
      ],
      smsThreads: {
        '900': [
          { from: 'them', text: 'Добро пожаловать в ДВБанк! Ваша карта МИР Приморье активирована.', time: '12:05' }
        ]
      },
      bankHistory: [
        { title: 'Открытие счёта ДВБанк', amount: '+50 000 ₽', color: '#4ade80' }
      ],
      ads: [
        { author: 'Кирилл Волков', phone: '+7 (914) 412-88-10', title: 'Куплю Toyota Camry V70', price: '2 800 000 ₽' },
        { author: 'Алина Морозова', phone: '+7 (914) 705-19-44', title: 'Услуги частного адвоката', price: '15 000 ₽' }
      ]
    };

    function getAllContacts() {
      const list = [...VL.phoneServices.customContacts];
      if (Array.isArray(VL.npcs)) {
        VL.npcs.forEach(npc => {
          const num = npc.phoneNumber || `+7 (914) ${200 + (npc.id % 700)}-${10 + (npc.id % 89)}-${20 + (npc.id % 79)}`;
          npc.phoneNumber = num;
          list.push({
            name: npc.name,
            number: num,
            role: (npc.fraction && npc.fraction.id) ? npc.fraction.name : 'Житель Владивостока',
            npc
          });
        });
      }
      return list;
    }

    function nowTime() {
      return (VL.time && typeof VL.time.getFormattedTime === 'function') ? VL.time.getFormattedTime() : '15:40';
    }
    // 1. ПРИЛОЖЕНИЕ «ЗВОНКИ»
    VL.phone.registerApp({
      id: 'calls',
      name: 'Звонки',
      grad: 'linear-gradient(135deg, #22c55e, #15803d)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
      render: (bodyEl) => {
        let dialNum = VL.phone._pendingDialNumber || '';
        VL.phone._pendingDialNumber = '';

        const renderDialer = () => {
          const histHtml = VL.phoneServices.callHistory.slice(0, 6).map(h => `
            <div style="display:flex;justify-content:space-between;padding:6px 8px;border-radius:8px;background:#1e293b;font-size:10.5px;">
              <div><b>${h.name}</b><div style="font-size:9px;color:#94a3b8;">${h.number}</div></div>
              <span style="color:#94a3b8;font-size:9px;">${h.time}</span>
            </div>
          `).join('');

          bodyEl.innerHTML = `
            <div style="padding:10px;border-radius:11px;background:#0f172a;text-align:center;font-size:17px;font-weight:900;letter-spacing:1px;min-height:24px;border:1px solid #334155;">
              ${dialNum || '<span style="color:#64748b;font-size:12px;">Введите номер...</span>'}
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
              ${['1','2','3','4','5','6','7','8','9','*','0','⌫'].map(k => `
                <button data-dk="${k}" style="padding:9px;border-radius:10px;border:none;background:#1e293b;color:#fff;font-size:15px;font-weight:800;cursor:pointer;">${k}</button>
              `).join('')}
            </div>
            <button id="vl-call-start" style="padding:10px;border-radius:11px;border:none;background:#22c55e;color:#fff;font-weight:900;cursor:pointer;">📞 Позвонить</button>
            <div style="font-size:10px;font-weight:800;color:#94a3b8;margin-top:2px;">ИСТОРИЯ ВЫЗОВОВ</div>
            <div style="display:flex;flex-direction:column;gap:4px;">${histHtml}</div>
          `;

          bodyEl.querySelectorAll('[data-dk]').forEach(b => {
            b.onclick = () => {
              const k = b.dataset.dk;
              if (k === '⌫') dialNum = dialNum.slice(0, -1);
              else if (dialNum.length < 18) dialNum += k;
              renderDialer();
            };
          });

          document.getElementById('vl-call-start').onclick = () => {
            if (!dialNum) return;
            const contacts = getAllContacts();
            const found = contacts.find(c => c.number.replace(/\D/g, '').endsWith(dialNum.replace(/\D/g, '')));
            const title = found ? found.name : dialNum;

            VL.phoneServices.callHistory.unshift({ name: title, number: dialNum, type: 'out', time: `Сегодня, ${nowTime()}` });
            if (typeof VL.addChatMessage === 'function') {
              VL.addChatMessage(`${VL.player.name} набрал(а) номер ${title} (${dialNum})...`, '#d8b4fe');
            }

            // Экран активного звонка
            bodyEl.innerHTML = `
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;">
                <div style="width:68px;height:68px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#0284c7);display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;">
                  ${title.charAt(0)}
                </div>
                <div style="font-size:16px;font-weight:900;">${title}</div>
                <div id="vl-call-status" style="font-size:12px;color:#4ade80;font-weight:700;">Соединение...</div>
                <div id="vl-call-reply" style="padding:10px;border-radius:10px;background:#1e293b;font-size:11px;color:#e2e8f0;max-width:250px;display:none;"></div>
                <button id="vl-call-end" style="margin-top:16px;padding:11px 24px;border-radius:999px;border:none;background:#ef4444;color:#fff;font-weight:900;cursor:pointer;">Завершить вызов</button>
              </div>
            `;

            setTimeout(() => {
              const st = document.getElementById('vl-call-status');
              const rep = document.getElementById('vl-call-reply');
              if (!st || !rep) return;
              st.textContent = 'Разговор • 00:03';
              rep.style.display = 'block';
              if (dialNum === '102') rep.textContent = '«Дежурная часть У-МВД Владивостока слушает. Наряд уже ориентирован!»';
              else if (dialNum === '103') rep.textContent = '«Скорая помощь Приморья. Бригада готова к выезду, назовите адрес.»';
              else if (dialNum === '112') rep.textContent = '«Служба 112 Владивосток. Ваш вызов зафиксирован.»';
              else rep.textContent = `«Алло, ${VL.player.name.split(' ')[0]}! На связи, слушаю тебя!»`;
            }, 900);

            document.getElementById('vl-call-end').onclick = () => {
              dialNum = '';
              renderDialer();
            };
          };
        };

        renderDialer();
      }
    });

    // 2. ПРИЛОЖЕНИЕ «КОНТАКТЫ»
    VL.phone.registerApp({
      id: 'contacts',
      name: 'Контакты',
      grad: 'linear-gradient(135deg, #0ea5e9, #0369a1)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      render: (bodyEl) => {
        const contacts = getAllContacts();
        bodyEl.innerHTML = `
          <div style="font-size:11px;color:#94a3b8;font-weight:800;">ТЕЛЕФОННАЯ КНИГА (${contacts.length})</div>
          ${contacts.map((c, idx) => `
            <div style="padding:9px 10px;border-radius:11px;background:#1e293b;display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <div>
                <div style="font-size:12px;font-weight:800;">${c.name}</div>
                <div style="font-size:10px;color:#38bdf8;">${c.number}</div>
                <div style="font-size:9px;color:#94a3b8;">${c.role}</div>
              </div>
              <div style="display:flex;gap:5px;">
                <button data-ccall="${idx}" style="padding:6px 9px;border-radius:8px;border:none;background:#22c55e;color:#fff;font-size:11px;cursor:pointer;">📞</button>
                <button data-csms="${idx}" style="padding:6px 9px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-size:11px;cursor:pointer;">💬</button>
              </div>
            </div>
          `).join('')}
        `;
        bodyEl.querySelectorAll('[data-ccall]').forEach(b => {
          b.onclick = () => {
            const c = contacts[parseInt(b.dataset.ccall, 10)];
            VL.phone._pendingDialNumber = c.number;
            VL.phone.openApp('calls');
          };
        });
        bodyEl.querySelectorAll('[data-csms]').forEach(b => {
          b.onclick = () => {
            const c = contacts[parseInt(b.dataset.csms, 10)];
            VL.phone._pendingSmsTarget = c;
            VL.phone.openApp('sms');
          };
        });
      }
    });

    // 3. ПРИЛОЖЕНИЕ «СМС»
    VL.phone.registerApp({
      id: 'sms',
      name: 'СМС',
      grad: 'linear-gradient(135deg, #34d399, #059669)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      render: (bodyEl) => {
        const contacts = getAllContacts();
        let target = VL.phone._pendingSmsTarget || contacts[0];
        VL.phone._pendingSmsTarget = null;

        const renderSms = () => {
          const msgs = VL.phoneServices.smsThreads[target.number] || [];
          bodyEl.innerHTML = `
            <select id="vl-sms-sel" style="padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
              ${contacts.map((c, i) => `<option value="${i}" ${c.number === target.number ? 'selected' : ''}>${c.name} (${c.number})</option>`).join('')}
            </select>
            <div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:6px;background:#0f172a;border-radius:10px;">
              ${msgs.length ? msgs.map(m => `
                <div style="align-self:${m.from === 'me' ? 'flex-end' : 'flex-start'};max-width:82%;padding:7px 9px;border-radius:10px;background:${m.from === 'me' ? '#059669' : '#1e293b'};font-size:11px;">
                  <div>${m.text}</div>
                  <div style="font-size:8.5px;opacity:0.7;text-align:right;">${m.time}</div>
                </div>
              `).join('') : '<div style="color:#64748b;font-size:11px;text-align:center;margin-top:20px;">Сообщений пока нет</div>'}
            </div>
            <div style="display:flex;gap:6px;">
              <input id="vl-sms-inp" placeholder="Текст СМС..." style="flex:1;padding:8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
              <button id="vl-sms-send" style="padding:8px 12px;border-radius:8px;border:none;background:#10b981;color:#fff;font-weight:900;cursor:pointer;">➤</button>
            </div>
          `;
          const inp = document.getElementById('vl-sms-inp');
          inp.addEventListener('keydown', e => e.stopPropagation());
          document.getElementById('vl-sms-sel').onchange = (e) => {
            target = contacts[parseInt(e.target.value, 10)];
            renderSms();
          };
          document.getElementById('vl-sms-send').onclick = () => {
            const txt = inp.value.trim();
            if (!txt) return;
            VL.phoneServices.smsThreads[target.number] = VL.phoneServices.smsThreads[target.number] || [];
            VL.phoneServices.smsThreads[target.number].push({ from: 'me', text: txt, time: nowTime() });
            VL.phoneServices.smsThreads[target.number].push({ from: 'them', text: 'СМС получено! Скоро отвечу.', time: nowTime() });
            renderSms();
          };
        };
        renderSms();
      }
    });
    // 4. ПРИЛОЖЕНИЕ «ДВБАНК»
    VL.phone.registerApp({
      id: 'dvbank',
      name: 'ДВБанк',
      grad: 'linear-gradient(135deg, #10b981, #065f46)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
      render: (bodyEl) => {
        const renderBank = () => {
          bodyEl.innerHTML = `
            <div style="padding:14px;border-radius:14px;background:linear-gradient(135deg,#065f46,#0284c7);box-shadow:0 8px 20px rgba(0,0,0,0.4);">
              <div style="font-size:10px;font-weight:800;opacity:0.85;">ДВБАНК • КАРТА ПРИМОРЬЕ</div>
              <div style="font-size:22px;font-weight:900;margin:4px 0;">${VL.player.bankCard.toLocaleString('ru-RU')} ₽</div>
              <div style="font-size:10px;opacity:0.9;">Наличные: <b>${(VL.player.cash || 0).toLocaleString('ru-RU')} ₽</b></div>
            </div>

            <div style="padding:10px;border-radius:12px;background:#1e293b;display:flex;flex-direction:column;gap:6px;">
              <div style="font-size:11px;font-weight:800;color:#38bdf8;">ПЕРЕВОД ЖИТЕЛЮ (ПО ID ИЛИ НОМЕРУ)</div>
              <input id="vl-bk-to" placeholder="ID игрока (например: 2) или номер" style="padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
              <input id="vl-bk-sum" type="number" placeholder="Сумма перевода ₽" style="padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
              <button id="vl-bk-send" style="padding:8px;border-radius:8px;border:none;background:#10b981;color:#fff;font-weight:900;cursor:pointer;">Перевести средства</button>
            </div>

            <div style="font-size:10px;font-weight:800;color:#94a3b8;">ИСТОРИЯ ОПЕРАЦИЙ</div>
            <div style="display:flex;flex-direction:column;gap:5px;">
              ${VL.phoneServices.bankHistory.slice(0, 6).map(h => `
                <div style="display:flex;justify-content:space-between;padding:7px 9px;border-radius:8px;background:#0f172a;font-size:10.5px;">
                  <span>${h.title}</span><b style="color:${h.color};">${h.amount}</b>
                </div>
              `).join('')}
            </div>
          `;

          bodyEl.querySelectorAll('input').forEach(el => el.addEventListener('keydown', e => e.stopPropagation()));
          document.getElementById('vl-bk-send').onclick = () => {
            const toVal = document.getElementById('vl-bk-to').value.trim();
            const sum = parseInt(document.getElementById('vl-bk-sum').value, 10);
            if (!toVal || !sum || sum <= 0) return;
            if (VL.player.bankCard < sum) {
              return VL.addChatMessage('[ДВБанк] Недостаточно средств на карте!', '#ef4444');
            }
            VL.player.bankCard -= sum;
            const npc = (VL.npcs || []).find(n => String(n.id) === toVal || n.phoneNumber === toVal);
            const targetName = npc ? npc.name : `Счёт ${toVal}`;
            VL.phoneServices.bankHistory.unshift({
              title: `Перевод: ${targetName}`,
              amount: `-${sum.toLocaleString('ru-RU')} ₽`,
              color: '#f87171'
            });
            VL.addChatMessage(`[ДВБанк] Перевод ${sum.toLocaleString('ru-RU')} ₽ на имя «${targetName}» выполнен!`, '#4ade80');
            renderBank();
          };
        };
        renderBank();
      }
    });

    // 5. ПРИЛОЖЕНИЕ «ГОСУСЛУГИ ПРИМОРСКОГО КРАЯ»
    VL.phone.registerApp({
      id: 'gosuslugi',
      name: 'Госуслуги',
      grad: 'linear-gradient(135deg, #2563eb, #ef4444)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      render: (bodyEl) => {
        const p = VL.player.passport || {};
        bodyEl.innerHTML = `
          <div style="padding:11px;border-radius:12px;background:linear-gradient(135deg,#1e3a8a,#1d4ed8);">
            <div style="font-size:10px;font-weight:800;color:#93c5fd;">ГОСУСЛУГИ • ПРИМОРСКИЙ КРАЙ</div>
            <div style="font-size:14px;font-weight:900;margin-top:2px;">${VL.player.name}</div>
            <div style="font-size:10px;color:#dbeafe;margin-top:2px;">Паспорт: ${p.series} ${p.number} • Розыск: ${VL.player.wanted || 0}/10</div>
          </div>
          <button id="vl-gu-gov" style="padding:10px;border-radius:10px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-size:11px;font-weight:800;text-align:left;cursor:pointer;">🏛️ Записаться в Правительство (прописка / лицензии)</button>
          <button id="vl-gu-ems" style="padding:10px;border-radius:10px;border:1px solid #34d399;background:#0f172a;color:#fff;font-size:11px;font-weight:800;text-align:left;cursor:pointer;">🏥 Записаться к врачу СМП (медкарта)</button>
          <button id="vl-gu-fines" style="padding:10px;border-radius:10px;border:1px solid #f59e0b;background:#0f172a;color:#fff;font-size:11px;font-weight:800;text-align:left;cursor:pointer;">🧾 Проверить и оплатить штрафы (${VL.player.fines || 0} ₽)</button>
        `;
        document.getElementById('vl-gu-gov').onclick = () => {
          VL.addChatMessage('[Госуслуги] Вы записаны на приём в Правительство Приморского края. Ожидайте в холле!', '#38bdf8');
        };
        document.getElementById('vl-gu-ems').onclick = () => {
          VL.addChatMessage('[Госуслуги] Талон к дежурному врачу Городской больницы СМП оформлен!', '#34d399');
        };
        document.getElementById('vl-gu-fines').onclick = () => {
          if (!VL.player.fines) return VL.addChatMessage('[Госуслуги] Неоплаченных штрафов не найдено!', '#4ade80');
          if (VL.player.bankCard >= VL.player.fines) {
            VL.player.bankCard -= VL.player.fines;
            VL.player.fines = 0;
            VL.addChatMessage('[Госуслуги] Все штрафы успешно оплачены через ДВБанк!', '#4ade80');
            VL.phone.renderScreenContent();
          }
        };
      }
    });
    // 6. ПРИЛОЖЕНИЕ «ДВ-ТАКСИ»
    VL.phone.registerApp({
      id: 'taxi',
      name: 'ДВ-Такси',
      grad: 'linear-gradient(135deg, #facc15, #eab308)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2"><rect x="3" y="10" width="18" height="8" rx="2"/><path d="M5 10l2-5h10l2 5"/><circle cx="7.5" cy="18" r="2"/><circle cx="16.5" cy="18" r="2"/></svg>',
      render: (bodyEl) => {
        bodyEl.innerHTML = `
          <div style="padding:11px;border-radius:12px;background:#1e293b;">
            <div style="font-size:11px;color:#facc15;font-weight:900;">ДВ-ТАКСИ ВЛАДИВОСТОК</div>
            <div style="font-size:11px;color:#cbd5e1;margin-top:3px;">Ваша точка подачи: <b>Набережная / Центральный район</b></div>
          </div>
          <select id="vl-tx-tariff" style="padding:9px;border-radius:9px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:12px;">
            <option value="Эконом • 350 ₽">Тариф «Эконом» — 350 ₽</option>
            <option value="Комфорт+ • 650 ₽">Тариф «Комфорт+» — 650 ₽</option>
            <option value="Бизнес • 1 200 ₽">Тариф «Бизнес» — 1 200 ₽</option>
          </select>
          <button id="vl-tx-order" style="padding:11px;border-radius:10px;border:none;background:#facc15;color:#000;font-weight:900;cursor:pointer;">Вызвать машину</button>
        `;
        document.getElementById('vl-tx-order').onclick = () => {
          const t = document.getElementById('vl-tx-tariff').value;
          VL.addChatMessage(`[ДВ-Такси] Заказ принят (${t}). Водитель уже направляется к вашей геопозиции!`, '#facc15');
        };
      }
    });

    // 7. ПРИЛОЖЕНИЕ «ОБЪЯВЛЕНИЯ ВЛ»
    VL.phone.registerApp({
      id: 'ads',
      name: 'Объявления',
      grad: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
      render: (bodyEl) => {
        const renderAds = () => {
          bodyEl.innerHTML = `
            <input id="vl-ad-title" placeholder="Что продаёте / ищете?" style="padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
            <div style="display:flex;gap:6px;">
              <input id="vl-ad-price" placeholder="Цена ₽" style="flex:1;padding:7px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
              <button id="vl-ad-post" style="padding:7px 12px;border-radius:8px;border:none;background:#8b5cf6;color:#fff;font-weight:800;cursor:pointer;">Подать</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${VL.phoneServices.ads.map(a => `
                <div style="padding:9px;border-radius:10px;background:#1e293b;font-size:11px;">
                  <div style="font-weight:800;color:#fff;">${a.title}</div>
                  <div style="color:#4ade80;font-weight:900;margin:2px 0;">${a.price}</div>
                  <div style="font-size:9.5px;color:#94a3b8;">${a.author} • ${a.phone}</div>
                </div>
              `).join('')}
            </div>
          `;
          bodyEl.querySelectorAll('input').forEach(el => el.addEventListener('keydown', e => e.stopPropagation()));
          document.getElementById('vl-ad-post').onclick = () => {
            const title = document.getElementById('vl-ad-title').value.trim();
            const price = document.getElementById('vl-ad-price').value.trim() || 'Договорная';
            if (!title) return;
            VL.phoneServices.ads.unshift({ author: VL.player.name, phone: VL.player.phone.number, title, price });
            VL.addChatMessage(`[Объявления ВЛ] ${VL.player.name}: ${title} (${price}) | Тел: ${VL.player.phone.number}`, '#c084fc');
            renderAds();
          };
        };
        renderAds();
      }
    });

    // 8. ПРИЛОЖЕНИЕ «2ГИС ВЛАДИВОСТОК (НАВИГАТОР)»
    VL.phone.registerApp({
      id: 'map2gis',
      name: '2ГИС ВЛ',
      grad: 'linear-gradient(135deg, #84cc16, #16a34a)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
      render: (bodyEl) => {
        const places = [
          { name: 'Правительство Приморского края', addr: 'ул. Светланская, 22' },
          { name: 'У-МВД России по г. Владивосток', addr: 'ул. Военное Шоссе, 24' },
          { name: 'Городская больница СМП', addr: 'ул. Первая Морская, 2' },
          { name: 'Набережная Цесаревича', addr: 'Бухта Золотой Рог' },
          { name: 'Салон связи и электроники', addr: 'Океанский пр-т, 17' }
        ];
        bodyEl.innerHTML = `
          <div style="font-size:11px;font-weight:800;color:#84cc16;">СПРАВОЧНИК ЛОКАЦИЙ ВЛАДИВОСТОКА</div>
          ${places.map(pl => `
            <div style="padding:9px 10px;border-radius:10px;background:#1e293b;display:flex;align-items:center;justify-content:space-between;">
              <div>
                <div style="font-size:11.5px;font-weight:800;">${pl.name}</div>
                <div style="font-size:9.5px;color:#94a3b8;">${pl.addr}</div>
              </div>
              <button data-nav="${pl.name}" style="padding:5px 9px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-size:10px;font-weight:800;cursor:pointer;">Маршрут</button>
            </div>
          `).join('')}
        `;
        bodyEl.querySelectorAll('[data-nav]').forEach(btn => {
          btn.onclick = () => {
            VL.addChatMessage(`[2ГИС Навигатор] Метка установлена: «${btn.dataset.nav}».`, '#4ade80');
          };
        });
      }
    });
  });
})();
