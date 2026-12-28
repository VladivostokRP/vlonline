(function () {
  'use strict';

  VL.registerModule('radial_systems_fix', function (VL) {
    // 1. ФИКС ВЛОЖЕННЫХ ПОДМЕНЮ РАДИАЛЬНОГО МЕНЮ
    if (VL.radial && typeof VL.radial.renderCurrentLevel === 'function') {
      const origRender = VL.radial.renderCurrentLevel.bind(VL.radial);

      VL.radial.renderCurrentLevel = function () {
        origRender();
        const current = this.menuStack[this.menuStack.length - 1];
        if (!current) return;
        const items = typeof current.items === 'function' ? current.items() : current.items;
        const svgEl = document.getElementById('vl-radial-svg');
        if (!svgEl) return;

        // Переназначаем клик на каждый лепесток так, чтобы вложенные submenu (массив или функция) открывались 100%
        svgEl.querySelectorAll('.vl-rad-slice').forEach((sl) => {
          const idx = parseInt(sl.dataset.idx, 10);
          const item = items[idx];
          if (!item) return;

          const clone = sl.cloneNode(true);
          sl.parentNode.replaceChild(clone, sl);

          clone.addEventListener('pointerenter', () => {
            const slices = svgEl.querySelectorAll('.vl-rad-slice');
            const iconWraps = document.getElementById('vl-radial-icons').querySelectorAll('.vl-rad-icon-wrap');
            const titleEl = document.getElementById('vl-rad-title');
            const step = 360 / items.length;

            slices.forEach((sNode, i) => {
              const ic = iconWraps[i];
              const rad = (((i * step) - 90) * Math.PI) / 180;
              const ox = Math.cos(rad) * 12;
              const oy = Math.sin(rad) * 12;
              if (i === idx) {
                sNode.setAttribute('fill', `url(#vl-rad-grad-${i})`);
                sNode.setAttribute('stroke', 'rgba(255, 255, 255, 0.55)');
                sNode.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
                sNode.style.filter = 'drop-shadow(0 6px 18px rgba(0, 0, 0, 0.55))';
                if (ic) ic.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) scale(1.12)`;
                if (titleEl) titleEl.textContent = items[i].label;
              } else {
                sNode.setAttribute('fill', 'rgba(18, 22, 31, 0.84)');
                sNode.setAttribute('stroke', 'rgba(255, 255, 255, 0.12)');
                sNode.style.transform = 'translate(0px, 0px)';
                sNode.style.filter = 'none';
                if (ic) ic.style.transform = 'translate(0px, 0px) scale(1)';
              }
            });
          });

          clone.addEventListener('click', (e) => {
            e.stopPropagation();

            // Проверка на фракционные разделы, если игрок не во фракции
            if ((item.id === 'int_cadres' || item.id === 'int_fraction_act' || item.id === 'doc_service_id') &&
                (!VL.player.fraction || !VL.player.fraction.id)) {
              VL.radial.close();
              if (VL.interaction) VL.interaction.selectedNpc = null;
              if (typeof VL.addChatMessage === 'function') {
                VL.addChatMessage('Вы не состоите во фракции', '#ef4444');
              }
              return;
            }

            // Проверяем вложенное подменю (сначала внутри самого item, затем в глобальном реестре)
            let nested = null;
            if (typeof item.submenu === 'function') nested = item.submenu();
            else if (Array.isArray(item.submenu)) nested = item.submenu;
            else if (typeof VL.radial.submenus[item.id] === 'function') nested = VL.radial.submenus[item.id]();
            else if (Array.isArray(VL.radial.submenus[item.id])) nested = VL.radial.submenus[item.id];

            if (Array.isArray(nested) && nested.length > 0) {
              VL.radial.pushLevel(nested, item.label.toUpperCase());
              return;
            }

            // Иначе выполняем действие
            VL.radial.close();
            if (typeof item.action === 'function') {
              item.action(item);
            }
            const handlers = VL.radial.handlers[item.id];
            if (Array.isArray(handlers)) {
              handlers.forEach(fn => fn(item));
            }
            VL.emit('radial:select', item);
          });
        });
      };
    }
    // 2. ОБНОВЛЁННЫЙ РЕНДЕР МОДЕЛИ ПЕРСОНАЖА: разная одежда, женский силуэт и лица
    const baseRenderModel = VL.renderCharacterModel;
    VL.renderCharacterModel = function (c, p, screenX, screenY, scaleVal, options = {}) {
      // Если это основной игрок без кастомного стиля одежды — используем базовый рендер
      if (!p || !p.customStyle) {
        if (typeof baseRenderModel === 'function') {
          baseRenderModel(c, p, screenX, screenY, scaleVal, options);
        }
        return;
      }

      const cs = p.customStyle;
      const outfit = p.outfit || {};
      const isFemale = p.gender === 'female';
      const isAir = !options.staticPose && p.z > 0.5;
      const t = options.staticPose ? 0.5 : (p.animTime || 0);
      const facing = options.forceFacing || p.facing || 'down';
      const isSide = facing === 'left' || facing === 'right';
      const dirSign = facing === 'left' ? -1 : 1;
      const isMoving = !options.staticPose && !isAir && (p.anim === 'walk' || p.anim === 'run');

      let phaseL = 0, phaseR = 0, liftL = 0, liftR = 0;
      if (isMoving) {
        phaseL = Math.sin(t);
        phaseR = Math.sin(t + Math.PI);
        liftL = Math.max(0, -Math.cos(t));
        liftR = Math.max(0, -Math.cos(t + Math.PI));
      }
      const stride = 8.5;
      const bob = isMoving ? Math.abs(Math.sin(t)) * 2 : Math.sin(t) * 0.7;

      c.save();
      c.translate(screenX, screenY);
      c.scale(scaleVal, scaleVal);

      if (options.drawFloorShadow) {
        const sg = c.createRadialGradient(0, 2, 2, 0, 2, 24);
        sg.addColorStop(0, 'rgba(5, 8, 14, 0.45)');
        sg.addColorStop(1, 'rgba(5, 8, 14, 0)');
        c.fillStyle = sg;
        c.beginPath();
        c.ellipse(0, 2, 24, 8, 0, 0, Math.PI * 2);
        c.fill();
      }

      const hipY = -36 + bob;
      const shoulderY = (isFemale ? -64 : -66) + bob;

      let footLX = isSide ? phaseL * stride * dirSign : -6.8;
      let footLY = isSide ? -liftL * 4.5 : (phaseL * 3.5 - liftL * 4);
      let footRX = isSide ? phaseR * stride * dirSign : 6.8;
      let footRY = isSide ? -liftR * 4.5 : (phaseR * 3.5 - liftR * 4);

      // Обувь разного цвета и стиля
      const drawCustomShoe = (fx, fy) => {
        c.fillStyle = cs.soleColor || '#f8fafc';
        c.beginPath(); c.roundRect(fx - 5.5, fy - 2, 11, 6.5, 2.5); c.fill();
        c.fillStyle = cs.shoeColor || '#1e293b';
        c.beginPath(); c.roundRect(fx - 5.2, fy - 4.2, 10.4, 5, 3); c.fill();
      };
      drawCustomShoe(footLX, footLY);
      drawCustomShoe(footRX, footRY);

      // Ноги / Штаны / Юбка
      if (cs.bottomType === 'skirt' && isFemale) {
        // Стройные ноги + стильная юбка
        c.strokeStyle = p.appearance.skinTone;
        c.lineWidth = 6.5; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-5.5, hipY + 8); c.lineTo(footLX, footLY - 2);
        c.moveTo(5.5, hipY + 8); c.lineTo(footRX, footRY - 2);
        c.stroke();

        c.fillStyle = cs.bottomColor;
        c.strokeStyle = '#0f172a'; c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-11, hipY);
        c.lineTo(11, hipY);
        c.lineTo(14.5, hipY + 17);
        c.lineTo(-14.5, hipY + 17);
        c.closePath();
        c.fill(); c.stroke();
      } else {
        // Штаны / джинсы / спортивки (у девушек более приталенный крой)
        const legW = isFemale ? 10.5 : 13;
        const drawPants = (hx, fx, fy) => {
          c.fillStyle = cs.bottomColor;
          c.strokeStyle = '#090d16'; c.lineWidth = 1;
          c.beginPath();
          c.moveTo(hx - legW * 0.45, hipY);
          c.lineTo(hx + legW * 0.45, hipY);
          c.lineTo(fx + legW * 0.52, fy - 2);
          c.lineTo(fx - legW * 0.52, fy - 2);
          c.closePath();
          c.fill(); c.stroke();
        };
        drawPants(-6, footLX, footLY);
        drawPants(6, footRX, footRY);
      }

      // Торс (у девушек выраженная талия, разные куртки, свитеры, топы, платья)
      const torsoW = isFemale ? (isSide ? 18 : 25) : (isSide ? 21 : 30);
      const torsoH = (hipY - shoulderY) + 5;
      c.fillStyle = cs.topColor;
      c.strokeStyle = '#090d16';
      c.lineWidth = 1.1;

      if (isFemale && !isSide) {
        c.beginPath();
        c.moveTo(-torsoW * 0.48, shoulderY + 2);
        c.quadraticCurveTo(0, shoulderY - 2, torsoW * 0.48, shoulderY + 2);
        c.lineTo(torsoW * 0.38, shoulderY + torsoH * 0.55);
        c.lineTo(torsoW * 0.48, hipY + 3);
        c.lineTo(-torsoW * 0.48, hipY + 3);
        c.lineTo(-torsoW * 0.38, shoulderY + torsoH * 0.55);
        c.closePath();
        c.fill(); c.stroke();
      } else {
        c.beginPath();
        c.roundRect(-torsoW * 0.5, shoulderY, torsoW, torsoH, [8, 8, 4, 4]);
        c.fill(); c.stroke();
      }

      // Детали одежды (молния куртки / вырез топа / полоска)
      if (!isSide && facing === 'down') {
        if (cs.topType === 'jacket') {
          c.strokeStyle = 'rgba(255,255,255,0.35)';
          c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(0, shoulderY + 3); c.lineTo(0, hipY + 2); c.stroke();
        } else if (cs.topType === 'tshirt' || isFemale) {
          c.fillStyle = p.appearance.skinTone;
          c.beginPath(); c.arc(0, shoulderY + 1, 5.2, 0, Math.PI); c.fill();
        }
      }

      // Руки (у футболок/топов открытые предплечья, у курток/свитеров длинные рукава)
      const sleeveColor = cs.shortSleeve ? p.appearance.skinTone : cs.topColor;
      const armW = isFemale ? 6.2 : 8;
      if (!isSide) {
        const armL = phaseR * 3.5;
        const armR = phaseL * 3.5;
        c.strokeStyle = sleeveColor;
        c.lineWidth = armW; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-torsoW * 0.48, shoulderY + 4); c.lineTo(-torsoW * 0.52 - 2, shoulderY + 20 + armL);
        c.moveTo(torsoW * 0.48, shoulderY + 4); c.lineTo(torsoW * 0.52 + 2, shoulderY + 20 + armR);
        c.stroke();

        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.arc(-torsoW * 0.52 - 2, shoulderY + 21 + armL, 2.9, 0, Math.PI * 2);
        c.arc(torsoW * 0.52 + 2, shoulderY + 21 + armR, 2.9, 0, Math.PI * 2);
        c.fill();
      } else {
        const swing = phaseR * 8;
        c.strokeStyle = sleeveColor;
        c.lineWidth = armW; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(0, shoulderY + 4); c.lineTo(swing * dirSign, shoulderY + 20);
        c.stroke();
      }

      // Голова и лицо
      const headX = isSide ? dirSign * 1.2 : 0;
      const headY = shoulderY - 10.5;
      c.fillStyle = p.appearance.skinTone;
      c.beginPath(); c.arc(headX, headY, isFemale ? 8.8 : 9.4, 0, Math.PI * 2); c.fill();

      // Женские задние длинные волосы (до плеч / ниже плеч)
      if (isFemale && !outfit.mask) {
        c.fillStyle = p.appearance.hairColor;
        if (cs.hairStyle === 'long') {
          c.beginPath();
          c.roundRect(headX - 10.5, headY - 3, 21, 24, [8, 8, 5, 5]);
          c.fill();
        } else if (cs.hairStyle === 'bob') {
          c.beginPath();
          c.roundRect(headX - 10.2, headY - 3, 20.4, 15, [8, 8, 4, 4]);
          c.fill();
        } else if (cs.hairStyle === 'ponytail') {
          c.beginPath();
          c.arc(headX + (isSide ? -dirSign * 9 : 7), headY - 4, 5.5, 0, Math.PI * 2);
          c.fill();
        }
        // Перерисовываем лицо поверх задних локонов
        c.fillStyle = p.appearance.skinTone;
        c.beginPath(); c.arc(headX, headY, 8.8, 0, Math.PI * 2); c.fill();
      }

      // Балаклава / маска
      if (outfit.mask) {
        c.fillStyle = '#0f172a';
        c.beginPath(); c.arc(headX, headY, 9.6, 0, Math.PI * 2); c.fill();
      }

      // Глаза, ресницы, губы / борода
      if (facing === 'down') {
        c.fillStyle = outfit.mask ? '#f8fafc' : '#1e293b';
        c.beginPath();
        c.arc(headX - 3, headY + 0.3, 1.15, 0, Math.PI * 2);
        c.arc(headX + 3, headY + 0.3, 1.15, 0, Math.PI * 2);
        c.fill();
        if (isFemale && !outfit.mask) {
          // Аккуратные губы
          c.fillStyle = '#e11d48';
          c.beginPath(); c.ellipse(headX, headY + 4.3, 2.1, 1, 0, 0, Math.PI * 2); c.fill();
        } else if (!isFemale && cs.hasBeard && !outfit.mask) {
          // Борода / щетина у мужчин
          c.fillStyle = p.appearance.hairColor;
          c.beginPath(); c.arc(headX, headY + 2.5, 6.8, 0.15 * Math.PI, 0.85 * Math.PI); c.fill();
        }
      } else if (isSide) {
        c.fillStyle = outfit.mask ? '#f8fafc' : '#1e293b';
        c.beginPath(); c.arc(headX + dirSign * 4.8, headY + 0.2, 1.15, 0, Math.PI * 2); c.fill();
      }

      // Очки
      if (outfit.glasses && facing === 'down') {
        c.fillStyle = 'rgba(15, 23, 42, 0.85)';
        c.strokeStyle = '#fbbf24'; c.lineWidth = 0.9;
        c.beginPath();
        c.roundRect(headX - 6.2, headY - 1.5, 5.2, 3.3, 1.4);
        c.roundRect(headX + 1, headY - 1.5, 5.2, 3.3, 1.4);
        c.fill(); c.stroke();
      }

      // Верхняя часть причёски
      if (!outfit.mask) {
        c.fillStyle = p.appearance.hairColor;
        c.beginPath();
        if (isFemale) {
          c.arc(headX, headY - 2, 9.6, Math.PI * 0.88, Math.PI * 2.12);
          c.quadraticCurveTo(headX + 2, headY - 4, headX - 9, headY + 2);
        } else {
          c.arc(headX, headY - 2.2, 10, Math.PI * 0.92, Math.PI * 2.08);
        }
        c.fill();
      }

      // Головной убор
      if (outfit.head) {
        c.fillStyle = cs.hatColor || '#1e293b';
        c.beginPath(); c.arc(headX, headY - 3.5, 10.1, Math.PI, Math.PI * 2); c.fill();
        if (facing === 'down') c.fillRect(headX - 6.5, headY - 4.5, 13, 2.3);
      }

      c.restore();
    };
    // 3. АБСОЛЮТНЫЙ РАНДОМ ПРИ СПАВНЕ БОТОВ (/spawnbot)
    const origSpawnBot = VL.spawnRandomBot;
    if (typeof origSpawnBot === 'function') {
      const MALE_STYLES = [
        { topType: 'jacket', topColor: '#1e3a8a', bottomColor: '#0f172a', shoeColor: '#f8fafc', soleColor: '#94a3b8', shortSleeve: false, hasBeard: true, hatColor: '#0f172a' },
        { topType: 'tshirt', topColor: '#dc2626', bottomColor: '#1e293b', shoeColor: '#111827', soleColor: '#e2e8f0', shortSleeve: true, hasBeard: false, hatColor: '#334155' },
        { topType: 'hoodie', topColor: '#065f46', bottomColor: '#27272a', shoeColor: '#0284c7', soleColor: '#f8fafc', shortSleeve: false, hasBeard: true, hatColor: '#1e293b' },
        { topType: 'jacket', topColor: '#78350f', bottomColor: '#172554', shoeColor: '#451a03', soleColor: '#d6d3d1', shortSleeve: false, hasBeard: false, hatColor: '#78350f' },
        { topType: 'tshirt', topColor: '#f8fafc', bottomColor: '#334155', shoeColor: '#dc2626', soleColor: '#ffffff', shortSleeve: true, hasBeard: true, hatColor: '#111827' },
        { topType: 'hoodie', topColor: '#581c87', bottomColor: '#09090b', shoeColor: '#a855f7', soleColor: '#f8fafc', shortSleeve: false, hasBeard: false, hatColor: '#1e293b' }
      ];

      const FEMALE_STYLES = [
        { topType: 'top', bottomType: 'skirt', topColor: '#ec4899', bottomColor: '#1e293b', shoeColor: '#f8fafc', soleColor: '#cbd5e1', shortSleeve: true, hairStyle: 'long', hatColor: '#be185d' },
        { topType: 'jacket', bottomType: 'pants', topColor: '#0ea5e9', bottomColor: '#1e3a8a', shoeColor: '#ffffff', soleColor: '#94a3b8', shortSleeve: false, hairStyle: 'ponytail', hatColor: '#0284c7' },
        { topType: 'top', bottomType: 'pants', topColor: '#f43f5e', bottomColor: '#0f172a', shoeColor: '#111827', soleColor: '#f43f5e', shortSleeve: true, hairStyle: 'bob', hatColor: '#881337' },
        { topType: 'jacket', bottomType: 'skirt', topColor: '#8b5cf6', bottomColor: '#f8fafc', shoeColor: '#7e22ce', soleColor: '#f8fafc', shortSleeve: false, hairStyle: 'long', hatColor: '#581c87' },
        { topType: 'top', bottomType: 'pants', topColor: '#10b981', bottomColor: '#27272a', shoeColor: '#f8fafc', soleColor: '#10b981', shortSleeve: true, hairStyle: 'bob', hatColor: '#065f46' }
      ];

      const PLACES = ['г. Владивосток', 'г. Артём', 'г. Находка', 'г. Уссурийск', 'г. Хабаровск', 'НЕ УКАЗАНО'];
      const STREETS = ['ул. Светланская', 'Океанский пр-т', 'ул. Алеутская', 'ул. Русская', 'пр-т 100-летия Владивостока', 'Не зарегистрирован'];
      const MED_STATUSES = ['Полностью здоровый', 'Полностью здоровый', 'Годен с незначительными ограничениями', 'Требуется обследование'];

      VL.spawnRandomBot = function (opts = {}) {
        const npc = origSpawnBot(opts);
        const isFem = npc.gender === 'female';
        const pool = isFem ? FEMALE_STYLES : MALE_STYLES;
        npc.customStyle = Object.assign({}, pool[Math.floor(Math.random() * pool.length)]);

        // Случайные аксессуары
        npc.outfit = {
          head: Math.random() < 0.28 ? 'cap_black' : null,
          mask: Math.random() < 0.12 ? 'mask_balaclava' : null,
          glasses: Math.random() < 0.35 ? 'glasses_aviator' : null,
          top: 'custom',
          bottom: 'custom',
          shoes: 'custom'
        };

        // Уникальный рандом документов
        const rndDay = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0');
        const rndMon = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
        const rndYear = 1985 + Math.floor(Math.random() * 22);
        const addr = STREETS[Math.floor(Math.random() * STREETS.length)];

        npc.passport = {
          series: String(2510 + Math.floor(Math.random() * 16)),
          number: String(100000 + Math.floor(Math.random() * 899999)),
          lastName: npc.name.split(' ')[1].toUpperCase(),
          firstName: npc.name.split(' ')[0].toUpperCase(),
          gender: isFem ? 'ЖЕН' : 'МУЖ',
          birthDate: Math.random() < 0.15 ? 'НЕ УКАЗАНА' : `${rndDay}.${rndMon}.${rndYear}`,
          birthPlace: PLACES[Math.floor(Math.random() * PLACES.length)],
          militaryId: !isFem && Math.random() < 0.65 ? 'Есть' : 'Нет',
          lawfulness: 40 + Math.floor(Math.random() * 61),
          maritalStatus: Math.random() < 0.3 ? (isFem ? 'Замужем' : 'Женат') : (isFem ? 'Не замужем' : 'Не женат'),
          yearsInRegion: 1 + Math.floor(Math.random() * 25),
          registrationAddress: addr === 'Не зарегистрирован' ? addr : `г. Владивосток, ${addr}, д. ${1 + Math.floor(Math.random() * 90)}`,
          convictions: Math.random() < 0.25 ? (1 + Math.floor(Math.random() * 3)) : 0
        };

        npc.licenses = {
          driverB: Math.random() < 0.72 ? '18.11.2028' : null,
          driverCD: Math.random() < 0.32 ? '04.05.2027' : null,
          water: Math.random() < 0.25 ? '22.08.2027' : null,
          air: Math.random() < 0.15 ? '10.12.2027' : null,
          weapon: Math.random() < 0.28 ? '30.09.2027' : null,
          business: Math.random() < 0.18 ? '01.01.2028' : null
        };

        npc.medCard = {
          series: String(1100000 + Math.floor(Math.random() * 8999999)),
          status: MED_STATUSES[Math.floor(Math.random() * MED_STATUSES.length)],
          narkoLevel: Math.random() < 0.2 ? 30 : 0,
          issueDate: VL.calendar ? VL.calendar.getFormattedDate() : '15.06.2026',
          doctorName: ['Алексей Орлов', 'Марина Белова', 'Игорь Соколов'][Math.floor(Math.random() * 3)]
        };

        // Уникальный рандом предметов в инвентаре (от 1 до 5 разных предметов)
        const allKeys = VL.itemCatalog ? Object.keys(VL.itemCatalog) : [];
        npc.inventory = [];
        const shuffled = [...allKeys].sort(() => Math.random() - 0.5);
        const take = 1 + Math.floor(Math.random() * 4);
        for (let i = 0; i < take && i < shuffled.length; i++) {
          const tpl = VL.itemCatalog[shuffled[i]];
          if (tpl) {
            npc.inventory.push(Object.assign({}, tpl, {
              qty: tpl.stackable ? (1 + Math.floor(Math.random() * 4)) : 1
            }));
          }
        }

        return npc;
      };
    }
    // 4. ПРОСМОТР ДОКУМЕНТОВ ГРАЖДАНИНА И ИЗЪЯТИЕ ЛИЦЕНЗИЙ В ФРАКЦИОННЫХ ВЗАИМОДЕЙСТВИЯХ
    function openCitizenLicensesWithSeize(target) {
      const lic = target.licenses || {};
      const dative = VL.toDativeName ? VL.toDativeName(target.name) : target.name;

      const LIC_ROWS = [
        { key: 'driverB',  label: 'Водительское удостоверение (кат. B)' },
        { key: 'driverCD', label: 'Грузовой и пассажирский т/с (C/D)' },
        { key: 'water',    label: 'Управление водным транспортом' },
        { key: 'air',      label: 'Управление самолётом и вертолётом' },
        { key: 'weapon',   label: 'Хранение и ношение оружия' },
        { key: 'business', label: 'Ведение коммерческой деятельности' }
      ];

      const renderLicCard = () => {
        const rowsHtml = LIC_ROWS.map(r => {
          const val = lic[r.key];
          const statusHtml = val
            ? `<span style="color:#0f172a;font-weight:800;">до ${val}</span>
               <button data-seize-lic="${r.key}" style="margin-left:8px;padding:2px 8px;border-radius:5px;border:none;background:#dc2626;color:#fff;font-size:10px;font-weight:800;cursor:pointer;">Изъять</button>`
            : `<span style="color:#94a3b8;font-weight:700;">Отсутствует</span>`;
          return `
            <span class="vl-pass-lbl">${r.label}</span>
            <span class="vl-pass-val" style="display:flex;align-items:center;justify-content:space-between;">${statusHtml}</span>
          `;
        }).join('');

        VL.documents.openContainer(`
          <div class="vl-pass-card front" style="position:relative;left:0;width:580px;height:330px;">
            <div class="vl-guilloche"></div>
            <div class="vl-pass-title" style="font-size:18px;">ЛИЦЕНЗИИ ГРАЖДАНИНА: ${target.name.toUpperCase()}</div>
            <div class="vl-pass-grid" style="grid-template-columns:255px 1fr;gap:9px 12px;position:relative;z-index:2;">
              ${rowsHtml}
            </div>
          </div>
          <div class="vl-doc-hint-bar"><span>Нажмите «Изъять» для аннулирования лицензии • ПКМ или ESC — закрыть</span></div>
        `);

        document.querySelectorAll('[data-seize-lic]').forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const k = btn.dataset.seizeLic;
            const info = LIC_ROWS.find(x => x.key === k);
            lic[k] = null;
            if (typeof VL.addChatMessage === 'function') {
              VL.addChatMessage(`${VL.player.name} изъял(а) лицензию «${info ? info.label : k}» у ${dative}.`, '#f87171');
            }
            VL.documents.close();
            setTimeout(renderLicCard, 60);
          };
        });
      };

      renderLicCard();
    }
    // 5. ДОБАВЛЯЕМ «ПРОВЕРИТЬ ДОКУМЕНТЫ» В ФРАКЦИОННЫЕ ВЗАИМОДЕЙСТВИЯ
    if (VL.interactionMenus && typeof VL.interactionMenus.fractionActionsSubmenu === 'function') {
      const origFracSub = VL.interactionMenus.fractionActionsSubmenu;

      VL.interactionMenus.fractionActionsSubmenu = function (target) {
        const list = origFracSub(target);
        if (!Array.isArray(list) || list.length === 0) return list;

        const dative = VL.toDativeName ? VL.toDativeName(target.name) : target.name;
        const svgDoc = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';

        list.unshift({
          id: 'frac_check_docs',
          label: 'Проверить документы',
          grad: ['#fbbf24', '#d97706'],
          svg: svgDoc,
          submenu: [
            {
              id: 'chk_citizen_pass',
              label: 'Паспорт гражданина',
              grad: ['#fbbf24', '#d97706'],
              svg: svgDoc,
              action: () => {
                if (typeof VL.addChatMessage === 'function') {
                  VL.addChatMessage(`${VL.player.name} проверил(а) паспорт ${dative}.`, '#d8b4fe');
                }
                if (VL.interaction) VL.interaction.selectedNpc = null;
                if (VL.documents) VL.documents.openPassport(target);
              }
            },
            {
              id: 'chk_citizen_lic',
              label: 'Лицензии (изъятие)',
              grad: ['#38bdf8', '#0284c7'],
              svg: svgDoc,
              action: () => {
                if (typeof VL.addChatMessage === 'function') {
                  VL.addChatMessage(`${VL.player.name} проверил(а) лицензии ${dative}.`, '#d8b4fe');
                }
                if (VL.interaction) VL.interaction.selectedNpc = null;
                openCitizenLicensesWithSeize(target);
              }
            },
            {
              id: 'chk_citizen_med',
              label: 'Медкарта гражданина',
              grad: ['#34d399', '#059669'],
              svg: svgDoc,
              action: () => {
                if (typeof VL.addChatMessage === 'function') {
                  VL.addChatMessage(`${VL.player.name} проверил(а) медицинскую карту ${dative}.`, '#d8b4fe');
                }
                if (VL.interaction) VL.interaction.selectedNpc = null;
                if (VL.documents) VL.documents.openMedCard(target);
              }
            }
          ]
        });

        return list;
      };
    }
  });
})();
