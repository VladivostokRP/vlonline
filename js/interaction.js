(function () {
  'use strict';

  VL.registerModule('interaction', function (VL) {
    VL.npcs = VL.npcs || [];
    let nextNpcId = 2;

    const MALE_FIRST = ['Артём', 'Максим', 'Александр', 'Дмитрий', 'Кирилл', 'Егор', 'Илья', 'Никита', 'Роман', 'Владислав'];
    const MALE_LAST  = ['Соколов', 'Морозов', 'Волков', 'Лебедев', 'Козлов', 'Новиков', 'Павлов', 'Семёнов', 'Голубев', 'Орлов'];
    const FEM_FIRST  = ['Алина', 'Виктория', 'Дарья', 'Анна', 'Екатерина', 'Полина', 'Ксения', 'Валерия', 'Мария', 'София'];
    const FEM_LAST   = ['Соколова', 'Морозова', 'Волкова', 'Лебедева', 'Козлова', 'Новикова', 'Павлова', 'Семёнова', 'Орлова', 'Белова'];

    const HAIR_COLORS = ['#1c1410', '#2c1b12', '#4a3020', '#7c4d2b', '#b8864b', '#111827', '#8b2635'];
    const SKIN_TONES = [
      { skin: '#f5d0b5', shadow: '#d8a888' },
      { skin: '#f1c6a7', shadow: '#d49e7c' },
      { skin: '#e6b28e', shadow: '#c58c68' },
      { skin: '#fbe0cc', shadow: '#dfb89c' }
    ];

    // Автоматическое склонение имени и фамилии в дательный падеж (кому? Артёму Соколову / Алине Морозовой)
    VL.toDativeName = function (fullName) {
      if (!fullName) return '';
      return fullName.split(/\s+/).map(word => {
        const lower = word.toLowerCase();
        if (lower.endsWith('а')) return word.slice(0, -1) + 'е';
        if (lower.endsWith('я')) return word.slice(0, -1) + 'е';
        if (lower.endsWith('ь') || lower.endsWith('й')) return word.slice(0, -1) + 'ю';
        if (lower.endsWith('ов') || lower.endsWith('ев') || lower.endsWith('ин') || lower.endsWith('ын')) return word + 'у';
        if (lower.endsWith('ова') || lower.endsWith('ева') || lower.endsWith('ина')) return word.slice(0, -1) + 'ой';
        if (lower.endsWith('ский')) return word.slice(0, -2) + 'ому';
        if (lower.endsWith('ская')) return word.slice(0, -2) + 'ой';
        if (/[бвгджзклмнпрстфхцчшщ]$/.test(lower)) return word + 'у';
        return word;
      }).join(' ');
    };

    function pickRand(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    }

    // Спавн живого NPC-бота с полным рандомом пола, внешности, одежды, документов и инвентаря
    VL.spawnRandomBot = function (opts = {}) {
      const gender = opts.gender || (Math.random() < 0.5 ? 'male' : 'female');
      const fName = opts.firstName || pickRand(gender === 'male' ? MALE_FIRST : FEM_FIRST);
      const lName = opts.lastName || pickRand(gender === 'male' ? MALE_LAST : FEM_LAST);
      const skinPair = pickRand(SKIN_TONES);

      // Случайный набор предметов в инвентаре бота (для будущей системы обыска)
      const allItemKeys = VL.itemCatalog ? Object.keys(VL.itemCatalog) : [];
      const botInventory = [];
      const itemCount = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < itemCount && allItemKeys.length > 0; i++) {
        const k = pickRand(allItemKeys);
        const tpl = VL.itemCatalog[k];
        if (tpl) {
          botInventory.push(Object.assign({}, tpl, {
            qty: tpl.stackable ? (1 + Math.floor(Math.random() * 3)) : 1
          }));
        }
      }

      const id = nextNpcId++;
      const npc = {
        id,
        isNpc: true,
        name: `${fName} ${lName}`,
        gender,
        role: 'citizen',
        customRoleLabel: null,
        hp: 100,
        maxHp: 100,
        displayHp: 100,
        armor: 0,
        wanted: Math.random() < 0.2 ? (1 + Math.floor(Math.random() * 4)) : 0,
        x: opts.x !== undefined ? opts.x : (VL.player.x + (Math.random() < 0.5 ? -85 : 85) + (Math.random() * 40 - 20)),
        y: opts.y !== undefined ? opts.y : (VL.player.y + (Math.random() * 50 - 25)),
        z: 0,
        facing: 'down',
        anim: 'idle',
        animTime: Math.random() * 6,
        crouching: false,
        crouchBlend: 0,
        rpAnim: null,
        rpAnimTime: 0,
        cuffed: false,
        bagOnHead: false,
        stunnedUntil: 0,
        appearance: {
          skinTone: skinPair.skin,
          skinShadow: skinPair.shadow,
          hairColor: pickRand(HAIR_COLORS),
          hairHighlight: '#5c3c28',
          topColor: pickRand(['#1d2026', '#1e3a8a', '#7f1d1d', '#065f46', '#581c87', '#334155']),
          bottomColor: pickRand(['#132238', '#1e293b', '#3f3f46', '#172554'])
        },
        outfit: {
          head: Math.random() < 0.35 ? 'cap_black' : null,
          mask: Math.random() < 0.15 ? 'mask_balaclava' : null,
          glasses: Math.random() < 0.3 ? 'glasses_aviator' : null,
          top: 'hoodie_vladivostok_graphite',
          bottom: 'jeans_baggy_navy',
          shoes: 'sneakers_adidas_classic',
          armor: null
        },
        fraction: {
          id: null,
          name: null,
          rank: 0,
          rankTitle: '',
          department: '',
          tag: '',
          warnings: 0
        },
        passport: {
          series: '2526',
          number: String(200000 + id),
          lastName: lName.toUpperCase(),
          firstName: fName.toUpperCase(),
          gender: gender === 'male' ? 'МУЖ' : 'ЖЕН',
          birthDate: `${String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')}.0${1 + Math.floor(Math.random() * 8)}.199${2 + Math.floor(Math.random() * 7)}`,
          birthPlace: pickRand(['г. Владивосток', 'г. Артём', 'г. Уссурийск', 'г. Находка', 'НЕ УКАЗАНО']),
          militaryId: gender === 'male' && Math.random() < 0.6 ? 'Есть' : 'Нет',
          lawfulness: 65 + Math.floor(Math.random() * 36),
          maritalStatus: gender === 'male' ? 'Не женат' : 'Не замужем',
          yearsInRegion: 1 + Math.floor(Math.random() * 15),
          registrationAddress: Math.random() < 0.5 ? `г. Владивосток, д. ${10 + id}` : 'Не зарегистрирован',
          convictions: Math.random() < 0.2 ? 1 : 0
        },
        licenses: {
          driverB: Math.random() < 0.7 ? '2028-09-12' : null,
          driverCD: Math.random() < 0.25 ? '2027-11-01' : null,
          water: Math.random() < 0.2 ? '2027-08-15' : null,
          air: null,
          weapon: Math.random() < 0.15 ? '2027-05-20' : null,
          business: null
        },
        medCard: {
          series: String(1216900 + id),
          status: 'Полностью здоровый',
          narkoLevel: 0,
          issueDate: VL.calendar ? VL.calendar.getFormattedDate() : '15.06.2026',
          doctorName: 'Алексей Орлов'
        },
        inventory: botInventory
      };

      VL.npcs.push(npc);
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage(`[Система] Создан житель: ${npc.name} [ID ${npc.id}] (${gender === 'male' ? 'Мужчина' : 'Женщина'}).`, '#38bdf8');
      }
      return npc;
    };

    // Регистрация команды /spawnbot в чате с подсказками
    if (typeof VL.registerChatCommand === 'function') {
      VL.registerChatCommand('spawnbot', {
        args: ['[муж|жен|имя]', '[фамилия]'],
        suggestions: () => ['муж', 'жен', 'Артём Соколов', 'Алина Морозова'],
        desc: 'Создать живого NPC-бота с рандомной одеждой, документами и инвентарём',
        exec: (args) => {
          const a0 = (args[0] || '').toLowerCase();
          if (a0 === 'муж' || a0 === 'male') return VL.spawnRandomBot({ gender: 'male' });
          if (a0 === 'жен' || a0 === 'female') return VL.spawnRandomBot({ gender: 'female' });
          if (args[0]) {
            return VL.spawnRandomBot({
              firstName: args[0],
              lastName: args[1] || 'Приморский'
            });
          }
          VL.spawnRandomBot();
        }
      });
    }
    VL.interaction = {
      selectingTarget: false,
      hoveredNpc: null,
      selectedNpc: null,
      activePairAnim: null // { type: 'handshake'|'kiss'|'show_doc', target, timer, duration }
    };

    // Запуск режима выбора человека ЛКМ (вызывается из лепестка «Взаимодействие» в радиалке)
    VL.interaction.startTargetSelection = function () {
      if (!VL.npcs.length) {
        if (typeof VL.addChatMessage === 'function') {
          VL.addChatMessage('[Взаимодействие] Рядом никого нет. Введите /spawnbot в чате, чтобы создать жителя.', '#f59e0b');
        }
        return;
      }
      this.selectingTarget = true;
      this.selectedNpc = null;
      if (typeof VL.addChatMessage === 'function') {
        VL.addChatMessage('[Взаимодействие] Нажмите ЛКМ по человеку, с которым хотите взаимодействовать (ПКМ — отмена).', '#38bdf8');
      }
    };

    VL.interaction.clearSelection = function () {
      this.selectingTarget = false;
      this.hoveredNpc = null;
      this.selectedNpc = null;
    };

    // Поиск бота под курсором мыши
    function findNpcAtScreen(sx, sy) {
      let best = null;
      let bestDist = 48;
      for (let i = 0; i < VL.npcs.length; i++) {
        const npc = VL.npcs[i];
        const scr = VL.worldToScreen(npc.x, npc.y, npc.z || 0);
        const dx = sx - scr.x;
        const dy = sy - (scr.y - 42 * scr.scale);
        const d = Math.hypot(dx, dy);
        if (d < bestDist) {
          bestDist = d;
          best = npc;
        }
      }
      return best;
    }

    window.addEventListener('pointermove', (e) => {
      if (!VL.interaction.selectingTarget) return;
      VL.interaction.hoveredNpc = findNpcAtScreen(e.clientX, e.clientY);
    });

    window.addEventListener('pointerdown', (e) => {
      if (!VL.interaction.selectingTarget) return;
      if (e.button === 2) {
        e.preventDefault();
        VL.interaction.clearSelection();
        return;
      }
      if (e.button === 0) {
        const target = findNpcAtScreen(e.clientX, e.clientY);
        if (!target) return;
        e.stopPropagation();
        VL.interaction.selectingTarget = false;
        VL.interaction.hoveredNpc = null;
        VL.interaction.selectedNpc = target; // Под ногами появляется жёлтый кружок
        openInteractionRadial(target);
      }
    }, true);
    function triggerPairAction(type, target, docLabel = '') {
      if (!target) return;
      const p = VL.player;

      // Поворачиваем игрока и бота лицом друг к другу
      if (target.x >= p.x) {
        p.facing = 'right';
        target.facing = 'left';
      } else {
        p.facing = 'left';
        target.facing = 'right';
      }

      // Сближаем дистанцию до комфортного взаимодействия
      const idealDist = 42;
      const curDx = target.x - p.x;
      if (Math.abs(curDx) > idealDist) {
        p.x = target.x - Math.sign(curDx || 1) * idealDist;
      }
      p.y = target.y;

      VL.interaction.activePairAnim = {
        type,
        target,
        timer: 0,
        duration: 2.6
      };

      const dativeName = VL.toDativeName(target.name);
      if (typeof VL.addChatMessage === 'function') {
        if (type === 'handshake') {
          VL.addChatMessage(`${p.name} пожал руку ${dativeName}.`, '#d8b4fe');
        } else if (type === 'kiss') {
          VL.addChatMessage(`${p.name} поцеловал ${dativeName}.`, '#d8b4fe');
        } else if (type === 'show_doc') {
          VL.addChatMessage(`${p.name} показал ${docLabel} ${dativeName}.`, '#d8b4fe');
        }
      }

      // После применения действия жёлтый кружок выделения под ботом пропадает
      VL.interaction.selectedNpc = null;
    }

    VL.on('update', (dt) => {
      // Обновление состояния ботов (таймер оглушения, плавное HP, дыхание)
      for (let i = 0; i < VL.npcs.length; i++) {
        const npc = VL.npcs[i];
        npc.animTime += dt * 2.2;
        npc.displayHp += (npc.hp - npc.displayHp) * Math.min(1, dt * 10);
        if (npc.stunnedUntil && performance.now() > npc.stunnedUntil) {
          npc.stunnedUntil = 0;
          if (npc.rpAnim === 'lie_ground') npc.rpAnim = null;
        }
      }

      // Обновление активной парной анимации
      const pair = VL.interaction.activePairAnim;
      if (pair) {
        pair.timer += dt;
        if (pair.timer >= pair.duration) {
          VL.interaction.activePairAnim = null;
        }
      }
    });
    // Открытые реестры кнопок для следующего модуля (js/fraction_actions.js)
    VL.interactionMenus = VL.interactionMenus || {
      cadresSubmenu: null,
      fractionActionsSubmenu: null
    };

    function openInteractionRadial(target) {
      if (!VL.radial || typeof VL.radial.open !== 'function') return;

      const items = [
        {
          id: 'int_cadres',
          label: 'Фракция: кадры',
          grad: ['#818cf8', '#4f46e5'],
          svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>',
          submenu: () => {
            if (typeof VL.interactionMenus.cadresSubmenu === 'function') {
              return VL.interactionMenus.cadresSubmenu(target);
            }
            return [];
          },
          action: () => {
            if (typeof VL.addChatMessage === 'function') {
              VL.addChatMessage('[Кадры] Подключите модуль фракционных действий для управления кадрами.', '#94a3b8');
            }
            VL.interaction.selectedNpc = null;
          }
        },
        {
          id: 'int_fraction_act',
          label: 'Фракционные взаимодействия',
          grad: ['#38bdf8', '#0284c7'],
          svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
          submenu: () => {
            if (typeof VL.interactionMenus.fractionActionsSubmenu === 'function') {
              return VL.interactionMenus.fractionActionsSubmenu(target);
            }
            return [];
          },
          action: () => {
            if (typeof VL.addChatMessage === 'function') {
              VL.addChatMessage('[Фракция] Подключите модуль фракционных действий.', '#94a3b8');
            }
            VL.interaction.selectedNpc = null;
          }
        },
        {
          id: 'int_handshake',
          label: 'Пожать руку',
          grad: ['#34d399', '#059669'],
          svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>',
          action: () => triggerPairAction('handshake', target)
        },
        {
          id: 'int_kiss',
          label: 'Поцеловать',
          grad: ['#f472b6', '#db2777'],
          svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
          action: () => triggerPairAction('kiss', target)
        },
        {
          id: 'int_show_docs',
          label: 'Показать документы',
          grad: ['#fbbf24', '#d97706'],
          svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
          submenu: () => {
            const sub = [
              {
                id: 'show_pass',
                label: 'Показать паспорт',
                grad: ['#fbbf24', '#d97706'],
                svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="3"/></svg>',
                action: () => triggerPairAction('show_doc', target, 'паспорт')
              },
              {
                id: 'show_lic',
                label: 'Показать лицензии',
                grad: ['#38bdf8', '#0284c7'],
                svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/></svg>',
                action: () => triggerPairAction('show_doc', target, 'лицензии')
              },
              {
                id: 'show_med',
                label: 'Показать медкарту',
                grad: ['#34d399', '#059669'],
                svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 11v6M9 14h6"/></svg>',
                action: () => triggerPairAction('show_doc', target, 'медицинскую карту')
              }
            ];
            if (VL.player.fraction && VL.player.fraction.id) {
              sub.push({
                id: 'show_svc',
                label: 'Показать удостоверение',
                grad: ['#f43f5e', '#be123c'],
                svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
                action: () => triggerPairAction('show_doc', target, 'служебное удостоверение')
              });
            }
            return sub;
          }
        }
      ];

      VL.radial.open(items, target.name.toUpperCase());
    }

    // Привязываем запуск выбора цели к лепестку «Взаимодействие» в главном радиальном меню
    if (VL.radial && typeof VL.radial.onAction === 'function') {
      VL.radial.onAction('interaction', () => VL.interaction.startTargetSelection());
    }
    // Слой отрисовки NPC-ботов, жёлтого кружка выбора и эффектов парных анимаций
    VL.registerLayer('entities', (c) => {
      // Сортируем ботов по Y для правильного перекрытия
      const sorted = [...VL.npcs].sort((a, b) => a.y - b.y);

      for (let i = 0; i < sorted.length; i++) {
        const npc = sorted[i];
        const scr = VL.worldToScreen(npc.x, npc.y, npc.z || 0);
        const s = scr.scale * 1.18;

        // 1. Жёлтый кружок под ногами выбранного бота (или подсветка при наведении в режиме выбора)
        const isSelected = VL.interaction.selectedNpc === npc;
        const isHovered = VL.interaction.selectingTarget && VL.interaction.hoveredNpc === npc;

        if (isSelected || isHovered) {
          c.save();
          c.translate(scr.x, scr.y);
          c.scale(s, s);
          const pulse = 1 + Math.sin(VL.time.elapsed * 6) * 0.08;
          c.strokeStyle = isSelected ? '#facc15' : 'rgba(250, 204, 21, 0.7)';
          c.fillStyle = isSelected ? 'rgba(250, 204, 21, 0.22)' : 'rgba(250, 204, 21, 0.1)';
          c.lineWidth = isSelected ? 2.6 : 1.8;
          c.beginPath();
          c.ellipse(0, 2, 26 * pulse, 10 * pulse, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.restore();
        }

        // 2. Отрисовка самого бота на общем скелете
        if (typeof VL.drawCharacter === 'function') {
          VL.drawCharacter(c, npc);
        }

        // 3. Женские длинные волосы (если бот женского пола и без маски/кепки)
        if (npc.gender === 'female' && !npc.outfit.mask && !npc.rpAnim) {
          c.save();
          c.translate(scr.x, scr.y);
          c.scale(s, s);
          c.fillStyle = npc.appearance.hairColor;
          c.beginPath();
          c.roundRect(-10.5, -82, 5, 22, 2.5);
          c.roundRect(5.5, -82, 5, 22, 2.5);
          c.fill();
          c.restore();
        }

        // 4. Мешок на голове (если надет)
        if (npc.bagOnHead) {
          c.save();
          c.translate(scr.x, scr.y);
          c.scale(s, s);
          c.fillStyle = '#78553a';
          c.strokeStyle = '#3f2a1d';
          c.lineWidth = 1.2;
          c.beginPath();
          c.roundRect(-11, -90, 22, 23, [9, 9, 3, 3]);
          c.fill();
          c.stroke();
          // Верёвка на шее
          c.strokeStyle = '#d97706';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(-10, -68);
          c.lineTo(10, -68);
          c.stroke();
          c.restore();
        }

        // 5. Наручники на запястьях (если надеты)
        if (npc.cuffed) {
          c.save();
          c.translate(scr.x, scr.y);
          c.scale(s, s);
          c.strokeStyle = '#cbd5e1';
          c.lineWidth = 2;
          c.beginPath();
          c.arc(-4, -44, 3, 0, Math.PI * 2);
          c.arc(4, -44, 3, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        }
      }

      // 6. Визуализация активной парной анимации (рукопожатие / поцелуй / протягивание раскрытого документа)
      const pair = VL.interaction.activePairAnim;
      if (pair && pair.target) {
        const pScr = VL.worldToScreen(VL.player.x, VL.player.y, VL.player.z || 0);
        const tScr = VL.worldToScreen(pair.target.x, pair.target.y, pair.target.z || 0);
        const midX = (pScr.x + tScr.x) * 0.5;
        const midY = (pScr.y + tScr.y) * 0.5 - 56 * pScr.scale;
        const dir = pair.target.x >= VL.player.x ? 1 : -1;

        c.save();
        if (pair.type === 'handshake') {
          // Протянутые навстречу друг другу руки и сжатие ладоней
          const shakeY = Math.sin(pair.timer * 14) * 3;
          c.strokeStyle = VL.player.appearance.skinTone;
          c.lineWidth = 5;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(pScr.x + dir * 10, midY - 6);
          c.lineTo(midX, midY + shakeY);
          c.moveTo(tScr.x - dir * 10, midY - 6);
          c.lineTo(midX, midY + shakeY);
          c.stroke();
        } else if (pair.type === 'kiss') {
          // Наклон друг к другу и всплывающие сердечки
          const floatY = (pair.timer / pair.duration) * 26;
          c.fillStyle = '#f43f5e';
          c.font = 'bold 16px sans-serif';
          c.textAlign = 'center';
          c.fillText('♥', midX - 8, midY - 28 - floatY);
          c.fillText('♥', midX + 9, midY - 36 - floatY * 1.2);
        } else if (pair.type === 'show_doc') {
          // Протянутая рука с раскрытым документом перед лицом человека напротив
          const handX = pScr.x + dir * 26 * pScr.scale;
          const handY = midY - 8;
          c.strokeStyle = VL.player.appearance.skinTone;
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(pScr.x + dir * 8, midY - 4);
          c.lineTo(handX, handY);
          c.stroke();

          // Раскрытый бланк документа в руке
          c.fillStyle = '#f8fafc';
          c.strokeStyle = '#9f1239';
          c.lineWidth = 1.5;
          c.beginPath();
          c.roundRect(handX - 7, handY - 10, 14, 11, 2);
          c.fill();
          c.stroke();
        }
        c.restore();
      }
    }, 48);
  });
})();
