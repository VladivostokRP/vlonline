(function () {
  'use strict';

  VL.registerModule('phone_yougram', function (VL) {
    if (!VL.phone) return;

    const BLUE_CHECK = '<span title="Официально подтверждённый аккаунт" style="display:inline-flex;align-items:center;justify-content:center;width:13px;height:13px;border-radius:50%;background:#38bdf8;color:#05080f;font-size:9px;font-weight:900;margin-left:4px;">✓</span>';

    VL.yougramData = VL.yougramData || {
      lastGenHour: -1,
      subscriptions: ['@gov_primorye', '@trk_vladivostok'],
      chats: {}, // { npcId: [ { from: 'me'|'them', text, time } ] }
      stories: [
        { author: 'Правительство ПК', handle: '@gov_primorye', verified: true, color: '#2563eb', text: 'Открыт приём граждан в администрации Приморского края! Оформление паспортов и лицензий без очередей.' },
        { author: 'У-МВД Владивосток', handle: '@mvd_vl', verified: true, color: '#1d4ed8', text: 'Сотрудники ДПС переведены на усиленный режим патрулирования набережной и Золотого моста.' },
        { author: 'ТРК Владивосток', handle: '@trk_vladivostok', verified: true, color: '#9333ea', text: 'Прямой эфир с бухты Золотой Рог: прекрасная погода и свежий морской бриз!' },
        { author: 'СМП Приморье', handle: '@ems_prim', verified: true, color: '#dc2626', text: 'Напоминаем: оформить медицинскую карту можно в приёмном отделении городской больницы.' }
      ],
      posts: [
        {
          id: 'yg_init_1',
          author: 'Правительство Приморского края',
          handle: '@gov_primorye',
          verified: true,
          tag: 'ОФИЦИАЛЬНО',
          text: 'Губернатор Приморского края утвердил программу обновления служебного автопарка и благоустройства набережной Владивостока.',
          likes: 418,
          liked: false,
          comments: [{ user: 'Артём Соколов', text: 'Отличная новость для города!' }],
          time: 'Сегодня, 14:10'
        },
        {
          id: 'yg_init_2',
          author: 'ТРК «Владивосток»',
          handle: '@trk_vladivostok',
          verified: true,
          tag: 'НОВОСТИ ВЛ',
          text: 'На набережной Цесаревича замечен новый правительственный кортеж Aurus Senat. Жители активно делятся селфи с бухты!',
          likes: 274,
          liked: false,
          comments: [],
          time: 'Сегодня, 15:05'
        }
      ]
    };

    const HOURLY_NEWS_POOL = [
      { author: 'ТРК «Владивосток»', handle: '@trk_vladivostok', verified: true, tag: 'СРОЧНО', text: 'В районе Золотого моста наблюдается плотный поток транспорта. Водителей просят соблюдать скоростной режим.' },
      { author: 'У-МВД по г. Владивосток', handle: '@mvd_vl', verified: true, tag: 'СВОДКА', text: 'За прошедший час патрульными экипажами проверено более 15 автомобилей. Нарушений общественного порядка не допущено.' },
      { author: 'Алина Морозова', handle: '@alina_vl25', verified: false, tag: 'ВЛОГ', text: 'Сняла новый влог на закате у моря! Владивосток вечером выглядит просто невероятно 🌊✨' },
      { author: 'Кирилл Волков', handle: '@volkov_drive', verified: false, tag: 'АВТО ВЛ', text: 'Кто сейчас на набережной? Собираемся на вечерний проезд вдоль бухты!' },
      { author: 'Минздрав Приморья', handle: '@ems_prim', verified: true, tag: 'ЗДОРОВЬЕ', text: 'Дежурные бригады СМП готовы к выездам 24/7. Берегите себя и вовремя обновляйте медкарту.' }
    ];

    // Каждый игровой час генерируем свежий пост в ленту рекомендаций
    VL.on('update', () => {
      const curHour = (VL.time && typeof VL.time.hour === 'number') ? VL.time.hour : 12;
      if (VL.yougramData.lastGenHour !== curHour) {
        VL.yougramData.lastGenHour = curHour;
        const tpl = HOURLY_NEWS_POOL[Math.floor(Math.random() * HOURLY_NEWS_POOL.length)];
        const timeStr = (VL.time && typeof VL.time.getFormattedTime === 'function') ? VL.time.getFormattedTime() : `${curHour}:00`;
        VL.yougramData.posts.unshift({
          id: `yg_hr_${Date.now()}`,
          author: tpl.author,
          handle: tpl.handle,
          verified: tpl.verified,
          tag: tpl.tag,
          text: tpl.text,
          likes: 15 + Math.floor(Math.random() * 140),
          liked: false,
          comments: [],
          time: `Сегодня, ${timeStr}`
        });
      }
    });

    function isPlayerVerified() {
      const fr = VL.player.fraction || {};
      return !!(fr.id && ((fr.rank || 0) >= 7 || VL.player.role === 'leader'));
    }
    const ygStyle = document.createElement('style');
    ygStyle.textContent = `
      .vl-yg-tabs {
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px;
        padding: 6px 8px; background: #0f172a; border-top: 1px solid rgba(255,255,255,0.1);
      }
      .vl-yg-tab-btn {
        padding: 6px 2px; border-radius: 8px; border: none; background: transparent;
        color: #94a3b8; font-size: 10px; font-weight: 800; cursor: pointer;
      }
      .vl-yg-tab-btn.active { background: rgba(236, 72, 153, 0.2); color: #f472b6; }

      .vl-yg-stories {
        display: flex; gap: 9px; overflow-x: auto; padding-bottom: 6px;
        border-bottom: 1px solid rgba(255,255,255,0.08); flex-shrink: 0;
      }
      .vl-yg-stories::-webkit-scrollbar { display: none; }
      .vl-yg-story-item {
        display: flex; flex-direction: column; align-items: center; gap: 3px;
        cursor: pointer; flex-shrink: 0; width: 54px;
      }
      .vl-yg-story-ring {
        width: 44px; height: 44px; border-radius: 50%; padding: 2px;
        background: linear-gradient(135deg, #f43f5e, #ec4899, #facc15);
        display: flex; align-items: center; justify-content: center;
      }
      .vl-yg-story-avatar {
        width: 100%; height: 100%; border-radius: 50%; background: #0f172a;
        display: flex; align-items: center; justify-content: center;
        font-size: 13px; font-weight: 900; color: #fff;
      }

      .vl-yg-post {
        padding: 10px; border-radius: 12px;
        background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(255, 255, 255, 0.09);
        display: flex; flex-direction: column; gap: 6px; font-size: 11px;
      }
    `;
    document.head.appendChild(ygStyle);
    VL.phone.registerApp({
      id: 'yougram',
      name: 'Yougram',
      grad: 'linear-gradient(135deg, #f43f5e, #ec4899, #8b5cf6)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>',
      render: (bodyEl) => {
        let activeTab = VL.phone._pendingYougramPhoto ? 'create' : 'feed'; // 'feed' | 'create' | 'direct' | 'profile'
        let postAsFraction = false;
        let activeChatNpcId = null;

        const renderYougram = () => {
          const fr = VL.player.fraction || {};
          const isLeader = !!(fr.id && ((fr.rank || 0) >= 10 || VL.player.role === 'leader'));

          // Контейнер с вкладками снизу
          bodyEl.style.padding = '0';
          bodyEl.innerHTML = `
            <div id="vl-yg-main" style="flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:9px;"></div>
            <div class="vl-yg-tabs">
              <button class="vl-yg-tab-btn ${activeTab === 'feed' ? 'active' : ''}" data-ygtab="feed">Лента</button>
              <button class="vl-yg-tab-btn ${activeTab === 'create' ? 'active' : ''}" data-ygtab="create">+ Влог / Пост</button>
              <button class="vl-yg-tab-btn ${activeTab === 'direct' ? 'active' : ''}" data-ygtab="direct">Чаты</button>
              <button class="vl-yg-tab-btn ${activeTab === 'profile' ? 'active' : ''}" data-ygtab="profile">Профиль</button>
            </div>
          `;

          bodyEl.querySelectorAll('[data-ygtab]').forEach(btn => {
            btn.onclick = () => {
              activeTab = btn.dataset.ygtab;
              activeChatNpcId = null;
              renderYougram();
            };
          });

          const mainEl = document.getElementById('vl-yg-main');

          // 1. ВКЛАДКА «ЛЕНТА И ИСТОРИИ»
          if (activeTab === 'feed') {
            const storiesHtml = VL.yougramData.stories.map((st, idx) => `
              <div class="vl-yg-story-item" data-stidx="${idx}">
                <div class="vl-yg-story-ring">
                  <div class="vl-yg-story-avatar" style="background:${st.color};">${st.author.charAt(0)}</div>
                </div>
                <span style="font-size:8.5px;color:#cbd5e1;max-width:54px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${st.author}</span>
              </div>
            `).join('');

            const postsHtml = VL.yougramData.posts.map((p, idx) => {
              const isSub = VL.yougramData.subscriptions.includes(p.handle);
              return `
                <div class="vl-yg-post">
                  <div style="display:flex;align-items:center;justify-content:space-between;">
                    <div>
                      <div style="font-weight:800;color:#fff;display:flex;align-items:center;">
                        ${p.author}${p.verified ? BLUE_CHECK : ''}
                      </div>
                      <div style="font-size:9px;color:#94a3b8;">${p.handle} • ${p.time}</div>
                    </div>
                    <button data-sub="${p.handle}" style="padding:3px 8px;border-radius:6px;border:1px solid ${isSub ? '#334155' : '#ec4899'};background:${isSub ? 'transparent' : 'rgba(236,72,153,0.18)'};color:${isSub ? '#94a3b8' : '#f472b6'};font-size:9px;font-weight:800;cursor:pointer;">
                      ${isSub ? 'Вы подписаны' : 'Подписаться'}
                    </button>
                  </div>

                  ${p.photoUrl ? `<img src="${p.photoUrl}" style="width:100%;height:165px;object-fit:cover;border-radius:9px;border:1px solid #334155;">` : ''}
                  <div style="color:#e2e8f0;line-height:1.35;">
                    <span style="color:#38bdf8;font-weight:800;">#${p.tag || 'ВЛАДИВОСТОК'}</span> ${p.text}
                  </div>

                  <div style="display:flex;align-items:center;gap:12px;padding-top:4px;border-top:1px solid rgba(255,255,255,0.06);">
                    <button data-like="${idx}" style="border:none;background:transparent;color:${p.liked ? '#f43f5e' : '#94a3b8'};font-size:11px;font-weight:800;cursor:pointer;">
                      ${p.liked ? '♥' : '♡'} ${p.likes}
                    </button>
                    <span style="color:#94a3b8;font-size:10px;">💬 ${p.comments.length}</span>
                  </div>
                </div>
              `;
            }).join('');

            mainEl.innerHTML = `
              <div class="vl-yg-stories">${storiesHtml}</div>
              ${postsHtml}
            `;

            // Открытие истории при клике на кружок сверху
            mainEl.querySelectorAll('[data-stidx]').forEach(el => {
              el.onclick = () => {
                const st = VL.yougramData.stories[parseInt(el.dataset.stidx, 10)];
                if (!st) return;
                mainEl.innerHTML = `
                  <div style="flex:1;border-radius:14px;padding:16px;background:linear-gradient(160deg,${st.color},#090d16);display:flex;flex-direction:column;justify-content:space-between;">
                    <div>
                      <div style="height:3px;background:rgba(255,255,255,0.3);border-radius:2px;overflow:hidden;margin-bottom:10px;">
                        <div style="width:100%;height:100%;background:#fff;"></div>
                      </div>
                      <div style="font-weight:900;font-size:13px;display:flex;align-items:center;">${st.author}${st.verified ? BLUE_CHECK : ''}</div>
                      <div style="font-size:10px;color:rgba(255,255,255,0.75);">${st.handle}</div>
                    </div>
                    <div style="font-size:14px;font-weight:700;line-height:1.4;background:rgba(0,0,0,0.45);padding:12px;border-radius:12px;">
                      ${st.text}
                    </div>
                    <button id="vl-st-close" style="padding:8px;border-radius:9px;border:none;background:rgba(255,255,255,0.2);color:#fff;font-weight:800;cursor:pointer;">Закрыть историю</button>
                  </div>
                `;
                document.getElementById('vl-st-close').onclick = renderYougram;
              };
            });

            mainEl.querySelectorAll('[data-like]').forEach(btn => {
              btn.onclick = () => {
                const p = VL.yougramData.posts[parseInt(btn.dataset.like, 10)];
                p.liked = !p.liked;
                p.likes += p.liked ? 1 : -1;
                renderYougram();
              };
            });

            mainEl.querySelectorAll('[data-sub]').forEach(btn => {
              btn.onclick = () => {
                const h = btn.dataset.sub;
                const idx = VL.yougramData.subscriptions.indexOf(h);
                if (idx === -1) VL.yougramData.subscriptions.push(h);
                else VL.yougramData.subscriptions.splice(idx, 1);
                renderYougram();
              };
            });
            return;
          }

          // 2. ВКЛАДКА «СОЗДАТЬ ПОСТ / ВЛОГ (ОТ СЕБЯ ИЛИ ОТ ЛИЦА ФРАКЦИИ)»
          if (activeTab === 'create') {
            const attachedPhoto = VL.phone._pendingYougramPhoto || null;
            const photos = VL.player.phone.photos || [];

            mainEl.innerHTML = `
              <div style="font-size:13px;font-weight:900;color:#f472b6;">НОВАЯ ПУБЛИКАЦИЯ / ВЛОГ</div>
              ${isLeader ? `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:10px;background:#1e293b;font-size:11px;">
                  <span>Автор: <b>${postAsFraction ? fr.name : VL.player.name}</b></span>
                  <button id="vl-yg-switch-author" style="padding:4px 8px;border-radius:7px;border:none;background:#38bdf8;color:#000;font-weight:800;cursor:pointer;">Сменить</button>
                </div>
              ` : ''}
              <input id="vl-yg-tag" placeholder="Хэштег (например: ВЛОГ, ВЛАДИВОСТОК)" value="ВЛОГ" style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
              <textarea id="vl-yg-text" rows="3" placeholder="О чём расскажете жителям Владивостока?.." style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11.5px;resize:none;"></textarea>

              ${attachedPhoto ? `
                <div style="position:relative;">
                  <img src="${attachedPhoto}" style="width:100%;height:125px;object-fit:cover;border-radius:9px;border:1px solid #ec4899;">
                  <button id="vl-yg-clear-ph" style="position:absolute;top:6px;right:6px;padding:3px 7px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-size:10px;cursor:pointer;">✕</button>
                </div>
              ` : (photos.length ? `
                <button id="vl-yg-attach-last" style="padding:7px;border-radius:8px;border:1px dashed #ec4899;background:transparent;color:#f472b6;font-size:11px;font-weight:800;cursor:pointer;">
                  📷 Прикрепить последнее фото из Галереи
                </button>
              ` : '')}

              <button id="vl-yg-publish" style="padding:10px;border-radius:10px;border:none;background:linear-gradient(135deg,#f43f5e,#8b5cf6);color:#fff;font-weight:900;cursor:pointer;">
                Опубликовать в Yougram
              </button>
            `;

            mainEl.querySelectorAll('input, textarea').forEach(el => el.addEventListener('keydown', e => e.stopPropagation()));
            const swBtn = document.getElementById('vl-yg-switch-author');
            if (swBtn) swBtn.onclick = () => { postAsFraction = !postAsFraction; renderYougram(); };

            const clrBtn = document.getElementById('vl-yg-clear-ph');
            if (clrBtn) clrBtn.onclick = () => { VL.phone._pendingYougramPhoto = null; renderYougram(); };

            const attBtn = document.getElementById('vl-yg-attach-last');
            if (attBtn) attBtn.onclick = () => { VL.phone._pendingYougramPhoto = photos[0].dataUrl; renderYougram(); };

            document.getElementById('vl-yg-publish').onclick = () => {
              const txt = document.getElementById('vl-yg-text').value.trim();
              const tag = document.getElementById('vl-yg-tag').value.trim() || 'ВЛАДИВОСТОК';
              if (!txt && !attachedPhoto) return;

              const timeStr = (VL.time && typeof VL.time.getFormattedTime === 'function') ? VL.time.getFormattedTime() : '15:30';
              const authorName = (isLeader && postAsFraction) ? `${fr.name} (Официально)` : VL.player.name;
              const authorHandle = (isLeader && postAsFraction) ? `@${fr.id}_official` : `@${VL.player.passport.firstName.toLowerCase()}_vl`;
              const verified = (isLeader && postAsFraction) ? true : isPlayerVerified();

              VL.yougramData.posts.unshift({
                id: `yg_user_${Date.now()}`,
                author: authorName,
                handle: authorHandle,
                verified,
                tag,
                text: txt || 'Новый снимок из Владивостока!',
                photoUrl: attachedPhoto,
                likes: 1,
                liked: true,
                comments: [],
                time: `Только что (${timeStr})`
              });

              VL.phone._pendingYougramPhoto = null;
              activeTab = 'feed';
              if (typeof VL.addChatMessage === 'function') {
                VL.addChatMessage(`[Yougram] Новая публикация от «${authorName}» появилась в ленте!`, '#f472b6');
              }
              renderYougram();
            };
            return;
          }
          // 3. ВКЛАДКА «DIRECT — ОБЩЕНИЕ С ЖИВЫМИ БОТАМИ»
          if (activeTab === 'direct') {
            const bots = VL.npcs || [];
            if (!bots.length) {
              mainEl.innerHTML = `<div style="text-align:center;color:#94a3b8;padding:24px;font-size:11.5px;">Рядом пока нет жителей онлайн.<br>Создайте жителей командой <b>/spawnbot</b>, чтобы переписываться с ними в Yougram!</div>`;
              return;
            }

            if (!activeChatNpcId) {
              mainEl.innerHTML = `
                <div style="font-size:12px;font-weight:900;color:#38bdf8;">СООБЩЕНИЯ (DIRECT)</div>
                ${bots.map(b => `
                  <div data-chatnpc="${b.id}" style="padding:9px 11px;border-radius:11px;background:#1e293b;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
                    <div>
                      <div style="font-weight:800;font-size:12px;">${b.name}</div>
                      <div style="font-size:10px;color:#94a3b8;">${b.fraction && b.fraction.id ? b.fraction.name : 'Житель Владивостока'}</div>
                    </div>
                    <span style="color:#f472b6;font-size:11px;font-weight:800;">Открыть ›</span>
                  </div>
                `).join('')}
              `;
              mainEl.querySelectorAll('[data-chatnpc]').forEach(el => {
                el.onclick = () => { activeChatNpcId = parseInt(el.dataset.chatnpc, 10); renderYougram(); };
              });
              return;
            }

            const npc = bots.find(b => b.id === activeChatNpcId) || bots[0];
            const history = VL.yougramData.chats[npc.id] || [
              { from: 'them', text: `Привет! Я ${npc.name}. Как дела во Владивостоке?`, time: '14:00' }
            ];
            VL.yougramData.chats[npc.id] = history;

            mainEl.innerHTML = `
              <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:6px;border-bottom:1px solid #1e293b;">
                <button id="vl-yg-chat-back" style="border:none;background:transparent;color:#38bdf8;font-weight:800;cursor:pointer;">‹ Назад</button>
                <b style="font-size:12px;">${npc.name}</b>
                <span style="width:36px;"></span>
              </div>
              <div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:4px 0;">
                ${history.map(m => `
                  <div style="align-self:${m.from === 'me' ? 'flex-end' : 'flex-start'};max-width:82%;padding:7px 10px;border-radius:11px;background:${m.from === 'me' ? '#db2777' : '#1e293b'};font-size:11px;">
                    <div>${m.text}</div>
                    <div style="font-size:8.5px;opacity:0.7;text-align:right;margin-top:2px;">${m.time}</div>
                  </div>
                `).join('')}
              </div>
              <div style="display:flex;gap:6px;">
                <input id="vl-yg-msg-inp" placeholder="Написать сообщение..." style="flex:1;padding:8px;border-radius:9px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;">
                <button id="vl-yg-msg-send" style="padding:8px 12px;border-radius:9px;border:none;background:#ec4899;color:#fff;font-weight:900;cursor:pointer;">➤</button>
              </div>
            `;

            const inp = document.getElementById('vl-yg-msg-inp');
            inp.addEventListener('keydown', e => e.stopPropagation());
            document.getElementById('vl-yg-chat-back').onclick = () => { activeChatNpcId = null; renderYougram(); };
            document.getElementById('vl-yg-msg-send').onclick = () => {
              const txt = inp.value.trim();
              if (!txt) return;
              const tNow = (VL.time && typeof VL.time.getFormattedTime === 'function') ? VL.time.getFormattedTime() : '15:35';
              history.push({ from: 'me', text: txt, time: tNow });

              // Живой ответ бота в зависимости от контекста
              const replies = [
                'Понял тебя! Я как раз сейчас на набережной недалеко от Золотого моста.',
                'Отличная идея, давай встретимся у здания Правительства!',
                'Видел твой последний пост в ленте Yougram, круто получилось!',
                'Слушай, погодка сегодня во Владивостоке просто супер для прогулки.'
              ];
              history.push({ from: 'them', text: replies[Math.floor(Math.random() * replies.length)], time: tNow });
              renderYougram();
            };
            return;
          }

          // 4. ВКЛАДКА «ПРОФИЛЬ И ВЕРИФИКАЦИЯ»
          if (activeTab === 'profile') {
            const verified = isPlayerVerified();
            const myPosts = VL.yougramData.posts.filter(p => p.author.includes(VL.player.name) || (fr.name && p.author.includes(fr.name)));
            mainEl.innerHTML = `
              <div style="padding:12px;border-radius:14px;background:linear-gradient(145deg,#1e293b,#0f172a);border:1px solid rgba(255,255,255,0.12);">
                <div style="font-size:14px;font-weight:900;display:flex;align-items:center;">
                  ${VL.player.name}${verified ? BLUE_CHECK : ''}
                </div>
                <div style="font-size:10.5px;color:#38bdf8;margin-top:2px;">
                  ${fr.id ? `${fr.name} • ${fr.rankTitle || ''}` : 'Житель Владивостока'}
                </div>
                <div style="display:flex;gap:14px;margin-top:10px;font-size:11px;">
                  <span>Постов: <b>${myPosts.length}</b></span>
                  <span>Подписок: <b>${VL.yougramData.subscriptions.length}</b></span>
                </div>
                ${isLeader ? `<div style="margin-top:8px;padding:6px 8px;border-radius:8px;background:rgba(56,189,248,0.15);color:#38bdf8;font-size:10px;font-weight:700;">✓ Доступно ведение официальной страницы «${fr.name}» во вкладке «+ Влог / Пост»</div>` : ''}
              </div>
              <div style="font-size:11px;font-weight:800;color:#94a3b8;">МОИ ПУБЛИКАЦИИ</div>
              ${myPosts.length ? myPosts.map(p => `<div class="vl-yg-post"><b>${p.author}</b><div>${p.text}</div></div>`).join('') : '<div style="font-size:11px;color:#64748b;">Вы ещё не опубликовали ни одного поста или влога.</div>'}
            `;
          }
        };

        renderYougram();
      }
    });
  });
})();
