(function () {
  'use strict';

  VL.registerModule('environment_zones', function (VL) {
    // Открытый реестр зон покрытия для будущих площадей, дворов и фундаментов зданий
    VL.surfaceZones = [];
    VL.registerSurfaceZone = function (zone) {
      VL.surfaceZones.push(zone);
    };

    // Границы текущей локации по вертикали (чтобы персонаж не уходил за горизонт и не падал в воду)
    VL.addCollider({ x: -100000, y: -320, w: 200000, h: 100 }); // Верхняя граница у горизонта
    VL.addCollider({ x: -100000, y: 745, w: 200000, h: 200 });  // Гранитный парапет набережной снизу

    // Процедурный паттерн мелкозернистого площадного асфальта для верхней зоны (под будущие здания)
    function createPlazaAsphaltPattern() {
      const off = document.createElement('canvas');
      off.width = 192;
      off.height = 192;
      const octx = off.getContext('2d');
      octx.fillStyle = '#333842';
      octx.fillRect(0, 0, 192, 192);

      for (let i = 0; i < 3200; i++) {
        const x = Math.random() * 192;
        const y = Math.random() * 192;
        const v = 42 + Math.floor(Math.random() * 26);
        octx.fillStyle = `rgb(${v}, ${v + 3}, ${v + 8})`;
        octx.fillRect(x, y, 1.5, 1.5);
      }

      // Лёгкие температурные швы бетонно-асфальтового покрытия
      octx.strokeStyle = 'rgba(15, 20, 28, 0.32)';
      octx.lineWidth = 1;
      octx.strokeRect(0.5, 0.5, 191, 191);
      return VL.ctx.createPattern(off, 'repeat');
    }

    // Процедурный паттерн тротуарной брусчатки для нижнего променада
    function createPromenadePattern() {
      const off = document.createElement('canvas');
      off.width = 96;
      off.height = 64;
      const octx = off.getContext('2d');
      octx.fillStyle = '#484f5a';
      octx.fillRect(0, 0, 96, 64);

      const bw = 32, bh = 16;
      for (let r = 0; r < 4; r++) {
        const shift = (r % 2) * (bw * 0.5);
        for (let col = -1; col < 4; col++) {
          const x = col * bw + shift;
          const y = r * bh;
          const tone = 76 + ((r * 11 + col * 17) % 16);
          octx.fillStyle = `rgb(${tone}, ${tone + 4}, ${tone + 10})`;
          octx.fillRect(x + 1, y + 1, bw - 2, bh - 2);
          octx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
          octx.strokeRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
        }
      }
      return VL.ctx.createPattern(off, 'repeat');
    }

    let plazaPattern = null;
    let promenadePattern = null;
    // Слой земли (priority 15 — перекрывает пустое зелёное поле из core.js, но ниже сезонных эффектов из graphics.js)
    VL.registerLayer('ground', (c, w, h) => {
      if (!plazaPattern) plazaPattern = createPlazaAsphaltPattern();
      if (!promenadePattern) promenadePattern = createPromenadePattern();

      const horizonY = Math.floor(h * VL.camera.horizonRatio);
      const origin = VL.worldToScreen(0, 0);

      const walkTopY = VL.worldToScreen(0, 120).y;
      const roadBotY = VL.worldToScreen(0, 620).y;
      const parapetY = VL.worldToScreen(0, 748).y;

      c.save();
      c.beginPath();
      c.rect(0, horizonY, w, h - horizonY);
      c.clip();

      // 1. Верхняя городская асфальтовая площадка (от горизонта до верхнего тротуара Y = 120)
      if (walkTopY > horizonY) {
        c.save();
        c.translate(origin.x, origin.y);
        c.fillStyle = plazaPattern;
        c.fillRect(-origin.x, horizonY - origin.y, w, walkTopY - horizonY);
        c.restore();

        // Разделительный бордюр между верхней площадью и верхним тротуаром
        c.fillStyle = '#64748b';
        c.fillRect(0, walkTopY - 4, w, 4);

        // Реалистичные канализационные люки вдоль верхней площадки
        const manholeStep = 560;
        const startCol = Math.floor((VL.camera.x - w) / manholeStep);
        const endCol = Math.floor((VL.camera.x + w) / manholeStep);
        for (let col = startCol; col <= endCol; col++) {
          const mx = col * manholeStep + 180;
          const mScr = VL.worldToScreen(mx, 75);
          if (mScr.y < horizonY + 12 || mScr.x < -30 || mScr.x > w + 30) continue;

          c.fillStyle = '#1e242b';
          c.beginPath();
          c.ellipse(mScr.x, mScr.y, 17, 9.5, 0, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = '#475569';
          c.lineWidth = 1.5;
          c.stroke();

          c.strokeStyle = 'rgba(148, 163, 184, 0.25)';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(mScr.x - 10, mScr.y);
          c.lineTo(mScr.x + 10, mScr.y);
          c.stroke();
        }
      }

      // 2. Нижний тротуар из брусчатки (от ближнего бордюра дороги Y = 620 до парапета Y = 748)
      const promStart = roadBotY + 11;
      if (parapetY > promStart) {
        c.save();
        c.translate(origin.x, origin.y);
        c.fillStyle = promenadePattern;
        c.fillRect(-origin.x, promStart - origin.y, w, parapetY - promStart);
        c.restore();

        // Жёлтая тактильная плитка у края набережной
        c.fillStyle = 'rgba(234, 179, 8, 0.38)';
        c.fillRect(0, parapetY - 11, w, 6);
      }

      // 3. Живая вода бухты / залива за парапетом в нижней части экрана
      if (h > parapetY) {
        const seaTop = parapetY;
        const seaGrad = c.createLinearGradient(0, seaTop, 0, h);
        const isDay = VL.env.daylight > 0.45;
        seaGrad.addColorStop(0, isDay ? '#0f3d68' : '#061529');
        seaGrad.addColorStop(0.5, isDay ? '#16558f' : '#091f3a');
        seaGrad.addColorStop(1, isDay ? '#0b2d4f' : '#040e1c');
        c.fillStyle = seaGrad;
        c.fillRect(0, seaTop, w, h - seaTop);

        // Мягкие блики и рябь на воде
        const waveStep = 140;
        const waveStart = Math.floor((VL.camera.x - w) / waveStep);
        const waveEnd = Math.floor((VL.camera.x + w) / waveStep);
        c.strokeStyle = isDay ? 'rgba(186, 230, 253, 0.24)' : 'rgba(148, 163, 184, 0.14)';
        c.lineWidth = 1.5;
        c.beginPath();
        for (let col = waveStart; col <= waveEnd; col++) {
          for (let row = 0; row < 4; row++) {
            const wy = 780 + row * 55;
            const wx = col * waveStep + ((row % 2) * 70) + Math.sin(VL.time.elapsed * 1.4 + row + col) * 14;
            const wScr = VL.worldToScreen(wx, wy);
            if (wScr.y > seaTop + 8 && wScr.y < h) {
              c.moveTo(wScr.x - 18, wScr.y);
              c.quadraticCurveTo(wScr.x, wScr.y - 2, wScr.x + 18, wScr.y);
            }
          }
        }
        c.stroke();
      }

      // 4. Отрисовка пользовательских зон (для будущих площадей, дворов, фундаментов)
      for (let i = 0; i < VL.surfaceZones.length; i++) {
        const z = VL.surfaceZones[i];
        const tl = VL.worldToScreen(z.x, z.y);
        const br = VL.worldToScreen(z.x + z.w, z.y + z.h);
        if (br.x < 0 || tl.x > w || br.y < horizonY || tl.y > h) continue;
        c.fillStyle = z.color || '#3b424c';
        c.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
      }

      // Мягкая воздушная дымка у самого горизонта
      const haze = c.createLinearGradient(0, horizonY, 0, horizonY + 24);
      haze.addColorStop(0, VL.env.daylight > 0.4 ? 'rgba(195, 218, 238, 0.36)' : 'rgba(15, 23, 42, 0.55)');
      haze.addColorStop(1, 'rgba(195, 218, 238, 0)');
      c.fillStyle = haze;
      c.fillRect(0, horizonY, w, 24);

      c.restore();
    }, 15);
    // Отрисовка 2.5D-парапета набережной (в слое entities с приоритетом 80, чтобы перекрывать ноги при подходе вплотную)
    VL.registerLayer('entities', (c, w, h) => {
      const parapetWorldY = 748;
      const pScr = VL.worldToScreen(0, parapetWorldY);
      if (pScr.y > h + 60 || pScr.y < h * VL.camera.horizonRatio) return;

      const py = pScr.y;
      const snowAmount = VL.env.snowDepth || 0;

      c.save();

      // Гранитное основание парапета (цоколь)
      const baseGrad = c.createLinearGradient(0, py - 14, 0, py + 12);
      baseGrad.addColorStop(0, '#94a3b8');
      baseGrad.addColorStop(0.4, '#64748b');
      baseGrad.addColorStop(1, '#334155');
      c.fillStyle = baseGrad;
      c.fillRect(0, py - 10, w, 18);

      // Верхняя полированная гранитная плита цоколя
      c.fillStyle = '#cbd5e1';
      c.fillRect(0, py - 12, w, 3);

      // Шаг гранитных тумб и кованых пролётов вдоль набережной
      const span = 240;
      const startCol = Math.floor((VL.camera.x - w) / span) - 1;
      const endCol = Math.floor((VL.camera.x + w) / span) + 1;

      for (let col = startCol; col <= endCol; col++) {
        const wx = col * span;
        const scr = VL.worldToScreen(wx, parapetWorldY);
        const nextScr = VL.worldToScreen(wx + span, parapetWorldY);
        const x1 = scr.x;
        const x2 = nextScr.x;

        // Кованая чёрная решётка между тумбами
        c.strokeStyle = '#0f172a';
        c.lineWidth = 3;
        c.beginPath();
        // Верхний и нижний поручни
        c.moveTo(x1 + 14, py - 34);
        c.lineTo(x2 - 14, py - 34);
        c.moveTo(x1 + 14, py - 15);
        c.lineTo(x2 - 14, py - 15);
        c.stroke();

        // Вертикальные пики решётки
        c.lineWidth = 1.8;
        c.beginPath();
        for (let rx = x1 + 24; rx <= x2 - 22; rx += 14) {
          c.moveTo(rx, py - 34);
          c.lineTo(rx, py - 12);
        }
        c.stroke();

        // Массивная гранитная тумба
        const tw = 26;
        const th = 38;
        const tx = x1 - tw * 0.5;
        const ty = py - th + 6;

        const pillarGrad = c.createLinearGradient(tx, ty, tx + tw, ty + th);
        pillarGrad.addColorStop(0, '#94a3b8');
        pillarGrad.addColorStop(0.5, '#64748b');
        pillarGrad.addColorStop(1, '#475569');
        c.fillStyle = pillarGrad;
        c.beginPath();
        c.roundRect(tx, ty, tw, th, 2);
        c.fill();
        c.strokeStyle = '#1e293b';
        c.lineWidth = 1;
        c.stroke();

        // Каменный шар на вершине тумбы
        c.fillStyle = '#cbd5e1';
        c.beginPath();
        c.arc(x1, ty - 4, 5.5, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#475569';
        c.lineWidth = 1;
        c.stroke();

        // Снежные шапки на тумбах и поручнях зимой
        if (snowAmount > 0.12) {
          c.fillStyle = `rgba(248, 250, 252, ${Math.min(0.95, snowAmount).toFixed(2)})`;
          c.beginPath();
          c.arc(x1, ty - 5.5, 5.2, Math.PI, Math.PI * 2);
          c.fill();
          c.fillRect(x1 + 14, py - 36, (x2 - x1) - 28, 3 * snowAmount);
        }

        // Классический приморский фонарь на каждой второй тумбе
        if (Math.abs(col) % 2 === 0) {
          const poleTopY = ty - 92;
          // Стойка фонаря
          c.strokeStyle = '#0f172a';
          c.lineWidth = 3.5;
          c.beginPath();
          c.moveTo(x1, ty - 8);
          c.lineTo(x1, poleTopY);
          c.stroke();

          // Плафон фонаря
          const isNight = VL.env.daylight < 0.55;
          c.fillStyle = isNight ? '#fef08a' : '#e2e8f0';
          c.beginPath();
          c.arc(x1, poleTopY - 4, 6.5, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = '#1e293b';
          c.lineWidth = 1.5;
          c.stroke();

          // Тёплый конус света ночью и в сумерках
          if (isNight) {
            const lightAlpha = (0.55 - VL.env.daylight) * 0.65;
            const glow = c.createRadialGradient(x1, poleTopY - 4, 4, x1, poleTopY + 35, 95);
            glow.addColorStop(0, `rgba(254, 240, 138, ${lightAlpha.toFixed(2)})`);
            glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
            c.fillStyle = glow;
            c.beginPath();
            c.arc(x1, poleTopY + 20, 95, 0, Math.PI * 2);
            c.fill();
          }
        }
      }

      c.restore();
    }, 80);
    // Дополнительный слой сезонных листьев и снега для верхней асфальтовой зоны (priority 25)
    VL.registerLayer('ground', (c, w, h) => {
      const horizonY = Math.floor(h * VL.camera.horizonRatio);
      const walkTopY = VL.worldToScreen(0, 120).y;
      if (walkTopY <= horizonY) return;

      c.save();
      c.beginPath();
      c.rect(0, horizonY, w, walkTopY - horizonY);
      c.clip();

      // Тонкий слой снега / наледи на верхней площади зимой
      if (VL.env.snowDepth > 0.1) {
        c.fillStyle = `rgba(235, 244, 252, ${(VL.env.snowDepth * 0.72).toFixed(2)})`;
        c.fillRect(0, horizonY, w, walkTopY - horizonY);
      }

      // Опавшие осенние листья на верхней площади
      if (VL.env.leafAmount > 0.1) {
        const leafColors = ['#d97706', '#b45309', '#dc2626', '#eab308'];
        const cell = 200;
        const startCol = Math.floor((VL.camera.x - w) / cell);
        const endCol = Math.floor((VL.camera.x + w) / cell);
        const count = Math.floor(10 * VL.env.leafAmount);

        for (let col = startCol; col <= endCol; col++) {
          for (let k = 0; k < count; k++) {
            const hash = Math.abs(Math.sin(col * 73.1 + k * 29.7));
            const lx = col * cell + hash * cell;
            const ly = -280 + ((hash * 887) % 390);
            const scr = VL.worldToScreen(lx, ly);
            if (scr.y < horizonY || scr.x < -10 || scr.x > w + 10) continue;
            c.fillStyle = leafColors[(col + k) & 3];
            c.beginPath();
            c.ellipse(scr.x, scr.y, 3, 1.7, hash * Math.PI, 0, Math.PI * 2);
            c.fill();
          }
        }
      }

      c.restore();
    }, 25);
  });
})();
