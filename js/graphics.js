(function () {
  'use strict';

  VL.registerModule('graphics', function (VL) {
    const MONTHS = [
      { name: 'Январь', days: 31, baseTemp: -12 },
      { name: 'Февраль', days: 28, baseTemp: -9 },
      { name: 'Март', days: 31, baseTemp: -1 },
      { name: 'Апрель', days: 30, baseTemp: 7 },
      { name: 'Май', days: 31, baseTemp: 13 },
      { name: 'Июнь', days: 30, baseTemp: 17 },
      { name: 'Июль', days: 31, baseTemp: 21 },
      { name: 'Август', days: 31, baseTemp: 22 },
      { name: 'Сентябрь', days: 30, baseTemp: 17 },
      { name: 'Октябрь', days: 31, baseTemp: 9 },
      { name: 'Ноябрь', days: 30, baseTemp: -1 },
      { name: 'Декабрь', days: 31, baseTemp: -9 }
    ];

    VL.calendar = {
      year: 2026,
      month: 6, // 1..12 (старт: июнь, плавный переход каждый день)
      day: 15,
      months: MONTHS,
      getDayOfYear: function () {
        let total = this.day;
        for (let i = 0; i < this.month - 1; i++) total += MONTHS[i].days;
        return total;
      },
      getMonthName: function () {
        return MONTHS[this.month - 1].name;
      },
      getFormattedDate: function () {
        const dd = String(this.day).padStart(2, '0');
        const mm = String(this.month).padStart(2, '0');
        return `${dd}.${mm}.${this.year}`;
      }
    };

    // Расширяем глобальное окружение параметрами поверхности и горизонта
    Object.assign(VL.env, {
      timeScale: 30,          // 1 игровой час = 2 реальные минуты (30 игровых сек за 1 реальную сек)
      horizonTheme: 'hills',  // 'hills' | 'golden_bridge' | 'city' (выбирается для каждой локации)
      wetness: 0.0,           // 0..1 лужи и мокрый асфальт от дождя/таяния
      snowDepth: 0.0,         // 0..1 слой снега и сугробы
      mudAmount: 0.0,         // 0..1 весенняя/осенняя грязь и слякоть
      leafAmount: 0.0,        // 0..1 опавшие осенние листья
      sunElevation: 0.7,
      daylight: 1.0
    });

    // Открытый реестр тем горизонта для будущих локаций
    VL.horizonThemes = {};
    VL.registerHorizonTheme = function (key, drawFn) {
      VL.horizonThemes[key] = drawFn;
    };

    // Генерируем облака для живого неба
    const clouds = [];
    for (let i = 0; i < 14; i++) {
      clouds.push({
        x: (i * 340) - 1000,
        yRatio: 0.12 + (i % 5) * 0.13,
        scale: 0.65 + (i % 4) * 0.28,
        speed: 6 + (i % 3) * 4,
        alpha: 0.35 + (i % 3) * 0.16
      });
    }

    // Генерируем частицы осадков (дождь / снег)
    const particles = [];
    for (let i = 0; i < 180; i++) {
      particles.push({
        x: Math.random() * 2000,
        y: Math.random() * 1000,
        len: 8 + Math.random() * 12,
        speed: 320 + Math.random() * 280,
        size: 1.5 + Math.random() * 2.2,
        drift: -25 + Math.random() * 50
      });
    }

    // Расчёт плавных сезонных коэффициентов день за днём
    function updateSeasonalState(dt) {
      const mIdx = VL.calendar.month - 1;
      const curM = MONTHS[mIdx];
      const nextM = MONTHS[(mIdx + 1) % 12];
      const monthProgress = (VL.calendar.day - 1) / curM.days;

      // Плавная базовая температура между текущим и следующим месяцем
      const seasonalBaseTemp = curM.baseTemp + (nextM.baseTemp - curM.baseTemp) * monthProgress;
      const timeFloat = VL.env.hour + VL.env.minute / 60;
      const diurnalCurve = Math.sin(((timeFloat - 8) / 24) * Math.PI * 2); // Пик тепла в 14:00, холод в 02:00
      const weatherCool = (VL.env.weather === 'rain' || VL.env.weather === 'snow') ? -3.5 : 0;

      VL.env.temperature = Math.round((seasonalBaseTemp + diurnalCurve * 4.5 + weatherCool) * 10) / 10;

      // Определение сезона по календарю
      const m = VL.calendar.month;
      if (m === 12 || m <= 2) VL.env.season = 'winter';
      else if (m >= 3 && m <= 5) VL.env.season = 'spring';
      else if (m >= 6 && m <= 8) VL.env.season = 'summer';
      else VL.env.season = 'autumn';

      // Целевые параметры покрытия в зависимости от температуры, даты и осадков
      let targetSnow = 0;
      let targetMud = 0;
      let targetLeaves = 0;

      if (VL.env.temperature <= -2) {
        targetSnow = Math.min(1, (-VL.env.temperature) / 10);
      } else if (VL.env.temperature > -2 && VL.env.temperature < 6 && (m === 3 || m === 4 || m === 11)) {
        // Переходный период: тающий снег, слякоть и весенняя/позднеосенняя грязь
        targetSnow = Math.max(0, (2 - VL.env.temperature) / 5) * 0.45;
        targetMud = 0.65;
      }

      // Осень (сентябрь - ноябрь): плавное появление и опадение оранжевой листвы
      if (m === 9) targetLeaves = monthProgress * 0.45;
      else if (m === 10) targetLeaves = 0.45 + monthProgress * 0.55;
      else if (m === 11) targetLeaves = Math.max(0, 1 - monthProgress * 1.3);

      // Влияние текущей погоды на снег и лужи
      if (VL.env.weather === 'snow') {
        targetSnow = Math.min(1, targetSnow + 0.5);
      }
      if (VL.env.weather === 'rain') {
        VL.env.wetness = Math.min(1, VL.env.wetness + dt * 0.04);
        if (VL.env.temperature > 0) targetSnow = 0;
      } else {
        // Лужи высыхают, но при таянии снега остаются влажные следы
        const meltWetness = VL.env.snowDepth > 0.05 && VL.env.temperature > 0 ? 0.45 : 0;
        VL.env.wetness += (meltWetness - VL.env.wetness) * Math.min(1, dt * 0.015);
      }

      VL.env.snowDepth += (targetSnow - VL.env.snowDepth) * Math.min(1, dt * 0.05);
      VL.env.mudAmount += (targetMud - VL.env.mudAmount) * Math.min(1, dt * 0.05);
      VL.env.leafAmount += (targetLeaves - VL.env.leafAmount) * Math.min(1, dt * 0.05);
    }
    VL.on('update', (dt) => {
      // Движение игрового времени (1 час = 2 реальные минуты)
      VL.env.minute += (dt * VL.env.timeScale) / 60;
      while (VL.env.minute >= 60) {
        VL.env.minute -= 60;
        VL.env.hour += 1;
        if (VL.env.hour >= 24) {
          VL.env.hour = 0;
          VL.calendar.day += 1;
          const maxDays = MONTHS[VL.calendar.month - 1].days;
          if (VL.calendar.day > maxDays) {
            VL.calendar.day = 1;
            VL.calendar.month += 1;
            if (VL.calendar.month > 12) {
              VL.calendar.month = 1;
              VL.calendar.year += 1;
            }
          }
          VL.emit('calendar:newDay', VL.calendar);
        }
      }

      const timeFloat = VL.env.hour + VL.env.minute / 60;
      const sunAngle = ((timeFloat - 6) / 12) * Math.PI;
      VL.env.sunElevation = Math.sin(sunAngle);
      VL.env.daylight = Math.max(0.14, Math.min(1, (VL.env.sunElevation + 0.32) * 1.15));

      updateSeasonalState(dt);

      // Движение облаков
      for (let i = 0; i < clouds.length; i++) {
        clouds[i].x += clouds[i].speed * dt;
        if (clouds[i].x > 2600) clouds[i].x = -1200;
      }

      // Движение частиц осадков
      if (VL.env.weather === 'rain' || VL.env.weather === 'snow') {
        const isSnow = VL.env.weather === 'snow';
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          pt.y += (isSnow ? pt.speed * 0.22 : pt.speed * 1.6) * dt;
          pt.x += (isSnow ? Math.sin(VL.time.elapsed * 2 + i) * 28 : -95) * dt;
          if (pt.y > window.innerHeight) { pt.y = -20; pt.x = Math.random() * window.innerWidth; }
          if (pt.x < 0) pt.x += window.innerWidth;
          if (pt.x > window.innerWidth) pt.x -= window.innerWidth;
        }
      }
    });

    // Вспомогательная функция цвета неба по времени суток
    function getSkyPalette() {
      const t = VL.env.hour + VL.env.minute / 60;
      if (t >= 5 && t < 8) {
        return { top: '#1e3a5f', mid: '#c06c84', bot: '#f8b195', sunColor: '#ffd166' }; // Рассвет
      }
      if (t >= 8 && t < 17.5) {
        return { top: '#17488a', mid: '#4786c8', bot: '#b2d4ee', sunColor: '#fffbe6' }; // День
      }
      if (t >= 17.5 && t < 20.5) {
        return { top: '#1c2541', mid: '#8b4566', bot: '#f48c42', sunColor: '#ff7b00' }; // Золотой закат
      }
      return { top: '#050811', mid: '#0c162c', bot: '#182848', sunColor: '#e2e8f0' };     // Ночь
    }

    // Тема горизонта 1: Приморские сопки Владивостока
    VL.registerHorizonTheme('hills', (c, w, horizonY, daylight) => {
      const snowMix = Math.min(1, VL.env.snowDepth * 1.2);
      const autumnMix = Math.min(1, VL.env.leafAmount * 1.1);

      // Дальний хребет сопок
      c.fillStyle = daylight > 0.4
        ? (snowMix > 0.4 ? '#64748b' : '#35516e')
        : '#0f1b2d';
      c.beginPath();
      c.moveTo(0, horizonY);
      for (let sx = -80; sx <= w + 80; sx += 35) {
        const wp = sx + VL.camera.x * 0.05;
        const h1 = Math.sin(wp * 0.0035) * 24 + Math.cos(wp * 0.009) * 11 + 36;
        c.lineTo(sx, horizonY - h1);
      }
      c.lineTo(w, horizonY);
      c.closePath();
      c.fill();

      // Ближний лесистый склон сопок с сезонной перекраской
      let nearColor = '#284436';
      if (snowMix > 0.45) nearColor = '#cbd5e1';
      else if (autumnMix > 0.35) nearColor = '#854d1e';
      if (daylight <= 0.4) nearColor = '#0a1220';

      c.fillStyle = nearColor;
      c.beginPath();
      c.moveTo(0, horizonY);
      for (let sx = -80; sx <= w + 80; sx += 30) {
        const wp = sx + VL.camera.x * 0.09;
        const h2 = Math.cos(wp * 0.0052) * 16 + Math.sin(wp * 0.014) * 7 + 20;
        c.lineTo(sx, horizonY - h2);
      }
      c.lineTo(w, horizonY);
      c.closePath();
      c.fill();
    });

    // Тема горизонта 2: Золотой мост и бухта Золотой Рог
    VL.registerHorizonTheme('golden_bridge', (c, w, horizonY, daylight) => {
      // Водная гладь бухты
      c.fillStyle = daylight > 0.4 ? '#1e4976' : '#09182b';
      c.fillRect(0, horizonY - 14, w, 14);

      const bridgeCenter = w * 0.5 - (VL.camera.x * 0.06) % (w * 0.6);
      const pLeft = bridgeCenter - 150;
      const pRight = bridgeCenter + 150;
      const deckY = horizonY - 22;
      const topY = horizonY - 78;

      c.strokeStyle = daylight > 0.4 ? '#e2e8f0' : '#64748b';
      c.lineWidth = 2.6;
      c.beginPath();
      // V-пилоны
      c.moveTo(pLeft - 8, horizonY); c.lineTo(pLeft, topY); c.lineTo(pLeft + 8, horizonY);
      c.moveTo(pRight - 8, horizonY); c.lineTo(pRight, topY); c.lineTo(pRight + 8, horizonY);
      // Полотно моста
      c.moveTo(0, deckY); c.lineTo(w, deckY);
      c.stroke();

      // Ванты
      c.strokeStyle = daylight > 0.4 ? 'rgba(248,250,252,0.55)' : 'rgba(148,163,184,0.35)';
      c.lineWidth = 0.8;
      c.beginPath();
      for (let k = -4; k <= 4; k++) {
        c.moveTo(pLeft, topY); c.lineTo(pLeft + k * 28, deckY);
        c.moveTo(pRight, topY); c.lineTo(pRight + k * 28, deckY);
      }
      c.stroke();
    });

    // Тема горизонта 3: Современный городской силуэт Владивостока
    VL.registerHorizonTheme('city', (c, w, horizonY, daylight) => {
      const step = 46;
      const offset = ((-VL.camera.x * 0.08) % step + step) % step;
      for (let x = -step + offset, idx = 0; x < w + step; x += step, idx++) {
        const seed = Math.abs(Math.sin((x + VL.camera.x * 0.08) * 0.03));
        const bh = 18 + Math.floor(seed * 46);
        const bw = 32 + (idx % 3) * 6;
        c.fillStyle = daylight > 0.4 ? '#334155' : '#0f172a';
        c.fillRect(x, horizonY - bh, bw, bh);
        if (daylight <= 0.55) {
          c.fillStyle = 'rgba(253, 224, 71, 0.55)';
          for (let wy = horizonY - bh + 5; wy < horizonY - 5; wy += 7) {
            if ((idx + wy) % 3 === 0) c.fillRect(x + 5, wy, 4, 3);
            if ((idx + wy) % 2 === 0) c.fillRect(x + 15, wy, 4, 3);
          }
        }
      }
    });
    // Перехватываем рендер неба ядра нашим фотореалистичным небом с календарным освещением
    VL.env.customSkyDraw = function (c, w, horizonY) {
      const pal = getSkyPalette();
      const grad = c.createLinearGradient(0, 0, 0, horizonY);
      grad.addColorStop(0, pal.top);
      grad.addColorStop(0.58, pal.mid);
      grad.addColorStop(1, pal.bot);
      c.fillStyle = grad;
      c.fillRect(0, 0, w, horizonY + 2);

      // Звёзды ночью
      if (VL.env.daylight < 0.35) {
        const starAlpha = (0.35 - VL.env.daylight) * 2.4;
        c.fillStyle = `rgba(255, 255, 255, ${starAlpha.toFixed(2)})`;
        for (let i = 0; i < 45; i++) {
          const sx = ((i * 197 + VL.camera.x * 0.01) % w + w) % w;
          const sy = (i * 53) % (horizonY * 0.72);
          c.fillRect(sx, sy, (i % 3 === 0) ? 2 : 1.2, (i % 3 === 0) ? 2 : 1.2);
        }
      }

      // Солнце или Луна
      const timeFloat = VL.env.hour + VL.env.minute / 60;
      const isNight = timeFloat < 5.5 || timeFloat > 20.5;
      const cyclePos = isNight
        ? ((timeFloat > 20.5 ? timeFloat - 20.5 : timeFloat + 3.5) / 9)
        : ((timeFloat - 5.5) / 15);
      const orbX = w * (0.15 + cyclePos * 0.7);
      const orbY = horizonY * (0.78 - Math.sin(cyclePos * Math.PI) * 0.56);

      const glowR = isNight ? 55 : 130;
      const orbGlow = c.createRadialGradient(orbX, orbY, 5, orbX, orbY, glowR);
      orbGlow.addColorStop(0, pal.sunColor);
      orbGlow.addColorStop(0.22, isNight ? 'rgba(226,232,240,0.28)' : 'rgba(255,214,102,0.34)');
      orbGlow.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = orbGlow;
      c.beginPath();
      c.arc(orbX, orbY, glowR, 0, Math.PI * 2);
      c.fill();

      // Объёмные плывущие облака
      for (let i = 0; i < clouds.length; i++) {
        const cl = clouds[i];
        const cx = ((cl.x - VL.camera.x * 0.03) % (w + 400) + (w + 400)) % (w + 400) - 200;
        const cy = horizonY * cl.yRatio;
        const cw = 130 * cl.scale;
        const ch = 26 * cl.scale;

        const cGrad = c.createLinearGradient(cx, cy - ch, cx, cy + ch);
        if (VL.env.daylight > 0.45) {
          cGrad.addColorStop(0, `rgba(255, 255, 255, ${cl.alpha})`);
          cGrad.addColorStop(1, `rgba(203, 213, 225, ${cl.alpha * 0.5})`);
        } else {
          cGrad.addColorStop(0, `rgba(71, 85, 105, ${cl.alpha * 0.65})`);
          cGrad.addColorStop(1, `rgba(30, 41, 59, ${cl.alpha * 0.35})`);
        }
        c.fillStyle = cGrad;
        c.beginPath();
        c.ellipse(cx, cy, cw * 0.5, ch * 0.55, 0, 0, Math.PI * 2);
        c.ellipse(cx - cw * 0.24, cy + 3, cw * 0.32, ch * 0.42, 0, 0, Math.PI * 2);
        c.ellipse(cx + cw * 0.26, cy + 2, cw * 0.35, ch * 0.45, 0, 0, Math.PI * 2);
        c.fill();
      }

      // Отрисовка выбранной темы горизонта для текущей локации
      const themeDraw = VL.horizonThemes[VL.env.horizonTheme] || VL.horizonThemes.hills;
      if (themeDraw) themeDraw(c, w, horizonY, VL.env.daylight);

      // Лёгкая дымка у линии горизонта
      const haze = c.createLinearGradient(0, horizonY - 22, 0, horizonY + 2);
      haze.addColorStop(0, 'rgba(186, 214, 238, 0)');
      haze.addColorStop(1, VL.env.daylight > 0.4 ? 'rgba(203, 222, 238, 0.55)' : 'rgba(15, 23, 42, 0.65)');
      c.fillStyle = haze;
      c.fillRect(0, horizonY - 22, w, 24);
    };
    // Процедурный паттерн тротуарной плитки (брусчатки)
    function createCobblePattern() {
      const off = document.createElement('canvas');
      off.width = 96; off.height = 64;
      const octx = off.getContext('2d');
      octx.fillStyle = '#474d57';
      octx.fillRect(0, 0, 96, 64);

      const brickW = 32, brickH = 16;
      for (let row = 0; row < 4; row++) {
        const shift = (row % 2) * (brickW * 0.5);
        for (let col = -1; col < 4; col++) {
          const bx = col * brickW + shift;
          const by = row * brickH;
          const shade = 78 + ((row * 7 + col * 13) % 16);
          octx.fillStyle = `rgb(${shade}, ${shade + 3}, ${shade + 8})`;
          octx.fillRect(bx + 1, by + 1, brickW - 2, brickH - 2);
          octx.strokeStyle = 'rgba(255,255,255,0.08)';
          octx.strokeRect(bx + 1.5, by + 1.5, brickW - 3, brickH - 3);
        }
      }
      return VL.ctx.createPattern(off, 'repeat');
    }

    let cobblePattern = null;

    // Слой поверх базовой земли (priority 20 — перекрывает однотонный тротуар фотореалистичными деталями)
    VL.registerLayer('ground', (c, w, h) => {
      if (!cobblePattern) cobblePattern = createCobblePattern();
      const horizonY = Math.floor(h * VL.camera.horizonRatio);
      const origin = VL.worldToScreen(0, 0);

      const walkTop = VL.worldToScreen(0, 120).y;
      const roadTop = VL.worldToScreen(0, 260).y;
      const roadBot = VL.worldToScreen(0, 620).y;

      c.save();
      c.beginPath();
      c.rect(0, horizonY, w, h - horizonY);
      c.clip();

      // 1. Детализированная тротуарная брусчатка с привязкой к миру
      c.save();
      c.translate(origin.x, origin.y);
      c.fillStyle = cobblePattern;
      c.fillRect(-origin.x, walkTop - origin.y, w, roadTop - walkTop);
      c.restore();

      // 2. Сезонная перекраска земли/газона (лето -> осень -> зима -> весенняя грязь)
      if (VL.env.leafAmount > 0.05) {
        c.fillStyle = `rgba(146, 64, 14, ${(VL.env.leafAmount * 0.42).toFixed(2)})`;
        c.fillRect(0, horizonY, w, walkTop - horizonY);
        c.fillRect(0, roadBot + 11, w, h - roadBot);
      }

      if (VL.env.mudAmount > 0.05) {
        c.fillStyle = `rgba(69, 48, 32, ${(VL.env.mudAmount * 0.58).toFixed(2)})`;
        c.fillRect(0, horizonY, w, walkTop - horizonY);
        c.fillRect(0, roadBot + 11, w, h - roadBot);
        // Следы грязи на краях дороги
        c.fillStyle = `rgba(58, 42, 28, ${(VL.env.mudAmount * 0.35).toFixed(2)})`;
        c.fillRect(0, roadTop, w, 24);
        c.fillRect(0, roadBot - 24, w, 24);
      }

      if (VL.env.snowDepth > 0.05) {
        const sAlpha = Math.min(0.92, VL.env.snowDepth * 0.95);
        c.fillStyle = `rgba(235, 244, 252, ${sAlpha.toFixed(2)})`;
        c.fillRect(0, horizonY, w, walkTop - horizonY);
        c.fillRect(0, roadBot + 11, w, h - roadBot);

        // Снежная каша и сугробы вдоль бордюров
        c.fillStyle = `rgba(226, 236, 245, ${(sAlpha * 0.85).toFixed(2)})`;
        c.fillRect(0, roadTop - 5, w, 14 * VL.env.snowDepth);
        c.fillRect(0, roadBot - 12 * VL.env.snowDepth, w, 15 * VL.env.snowDepth);
      }

      // 3. Опавшие осенние листья на тротуаре и обочине
      if (VL.env.leafAmount > 0.08) {
        const leafColors = ['#d97706', '#b45309', '#dc2626', '#eab308'];
        const cell = 180;
        const startCol = Math.floor((VL.camera.x - w) / cell);
        const endCol = Math.floor((VL.camera.x + w) / cell);
        const countPerCell = Math.floor(14 * VL.env.leafAmount);

        for (let col = startCol; col <= endCol; col++) {
          for (let k = 0; k < countPerCell; k++) {
            const hash = Math.abs(Math.sin(col * 91.7 + k * 37.3));
            const lx = col * cell + hash * cell;
            const ly = 130 + ((hash * 997) % 125);
            const scr = VL.worldToScreen(lx, ly);
            if (scr.x < -10 || scr.x > w + 10) continue;
            c.fillStyle = leafColors[(col + k) & 3];
            c.beginPath();
            c.ellipse(scr.x, scr.y, 3.2, 1.8, hash * Math.PI, 0, Math.PI * 2);
            c.fill();
          }
        }
      }

      // 4. Реалистичные лужи от дождя и таяния снега (с отражением неба)
      if (VL.env.wetness > 0.08) {
        const wetAlpha = Math.min(0.55, VL.env.wetness * 0.58);
        const cell = 320;
        const startCol = Math.floor((VL.camera.x - w) / cell);
        const endCol = Math.floor((VL.camera.x + w) / cell);

        for (let col = startCol; col <= endCol; col++) {
          const hash = Math.abs(Math.cos(col * 43.13));
          if (hash < 0.35) continue;
          const px = col * cell + hash * 160;
          const py = 285 + (hash * 270);
          const scr = VL.worldToScreen(px, py);
          const pw = (45 + hash * 65) * VL.env.wetness;
          const ph = (14 + hash * 18) * VL.env.wetness;

          const puddleGrad = c.createRadialGradient(scr.x, scr.y, 2, scr.x, scr.y, pw);
          puddleGrad.addColorStop(0, `rgba(148, 188, 224, ${wetAlpha.toFixed(2)})`);
          puddleGrad.addColorStop(0.7, `rgba(71, 105, 138, ${(wetAlpha * 0.7).toFixed(2)})`);
          puddleGrad.addColorStop(1, 'rgba(30, 41, 59, 0)');
          c.fillStyle = puddleGrad;
          c.beginPath();
          c.ellipse(scr.x, scr.y, pw, ph, 0, 0, Math.PI * 2);
          c.fill();
        }
      }

      c.restore();
    }, 20);
    VL.registerLayer('weather', (c, w, h) => {
      // 1. Ночное затемнение и атмосферный цветовой фильтр времени суток
      if (VL.env.daylight < 0.95) {
        const nightAlpha = (1 - VL.env.daylight) * 0.56;
        c.fillStyle = `rgba(6, 12, 26, ${nightAlpha.toFixed(2)})`;
        c.fillRect(0, 0, w, h);
      }

      // 2. Осадки (дождь / снег / туман)
      if (VL.env.weather === 'rain') {
        c.strokeStyle = 'rgba(186, 220, 245, 0.42)';
        c.lineWidth = 1.2;
        c.beginPath();
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          c.moveTo(pt.x, pt.y);
          c.lineTo(pt.x - 3, pt.y + pt.len);
        }
        c.stroke();
      } else if (VL.env.weather === 'snow') {
        c.fillStyle = 'rgba(248, 250, 252, 0.85)';
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          c.beginPath();
          c.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          c.fill();
        }
      } else if (VL.env.weather === 'fog') {
        c.fillStyle = 'rgba(203, 213, 225, 0.28)';
        c.fillRect(0, 0, w, h);
      }
    }, 50);
  });
})();
