// === ADMIN ZONE GRAPHICS MODULE v2.0 (Fixed Perspective) ===
// Исправлен угол камеры (более низкий, как в GTA/Amazing)
// Убрана плиточная сетка, заменена на сплошной асфальт с трещинами

let GAME_TIME = 17.0; // Старт с вечера для теста
let SEASON = "summer";
let GLOBAL_SKY_TINT = {r:255, g:255, b:255};

function renderScene(ctx, canvasWidth, canvasHeight) {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // --- НАСТРОЙКИ КАМЕРЫ (ИСПРАВЛЕНО) ---
    // Уменьшили угол с 35 до 22 градусов. Это дает вид "ближе к земле", как в CRMP
    const ISO_ANGLE = 22 * Math.PI / 180; 
    const COS_A = Math.cos(ISO_ANGLE);
    const SIN_A = Math.sin(ISO_ANGLE);
    
    // Сдвигаем точку обзора чуть ниже, чтобы видеть больше "горизонта"
    const originX = canvasWidth * 0.5;
    const originY = canvasHeight * 0.85; 

    function toScreen(wx, wy, wz = 0) {
        // Стандартная изометрическая проекция
        const sx = originX + (wx - wy) * COS_A;
        const sy = originY - (wx + wy) * SIN_A - wz;
        return { x: sx, y: sy };
    }

    function seededRandom(seed) {
        let s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
        return s - Math.floor(s);
    }

    function hash2D(x, y) {
        let h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        return h - Math.floor(h);
    }

    // Логика времени суток
    const isNight = (GAME_TIME >= 20.5 || GAME_TIME <= 5.5);
    const isTwilight = (!isNight && ((GAME_TIME >= 18.0 && GAME_TIME < 20.5) || (GAME_TIME > 5.5 && GAME_TIME <= 7.5)));
    const lampPower = isNight ? 1.0 : (isTwilight ? 0.6 : 0.0);
    
    // Масштабирование под экран
    const baseScale = Math.min(canvasWidth, canvasHeight) / 900;
    const S = Math.max(0.6, Math.min(1.8, baseScale));
    
    // Размеры зоны
    const GRID_SIZE = 600 * S; // Общий размер площадки в пикселях
    const HALF_W = GRID_SIZE / 2;
    const MAX_Y = GRID_SIZE;
    const MIN_Y = 0;

    ctx.save();

    // 1. ТЕНЬ ПОД ПЛОЩАДКОЙ (для объема)
    const p0 = toScreen(-HALF_W, MIN_Y, 0);
    const p1 = toScreen(HALF_W, MIN_Y, 0);
    const p2 = toScreen(HALF_W, MAX_Y, 0);
    const p3 = toScreen(-HALF_W, MAX_Y, 0);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y + 20 * S);
    ctx.lineTo(p1.x, p1.y + 20 * S);
    ctx.lineTo(p2.x, p2.y + 15 * S);
    ctx.lineTo(p3.x, p3.y + 15 * S);
    ctx.closePath();
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.filter = "blur(15px)";
    ctx.fill();
    ctx.restore();

    // 2. ТОРЦЫ АСФАЛЬТА (толщина покрытия)
    const baseDepth = 25 * S;
    const b0 = toScreen(-HALF_W, MIN_Y, -baseDepth);
    const b1 = toScreen(HALF_W, MIN_Y, -baseDepth);
    const b2 = toScreen(HALF_W, MAX_Y, -baseDepth);

    // Левый торец
    const sideLeftGrad = ctx.createLinearGradient(p0.x, p0.y, b1.x, b1.y);
    sideLeftGrad.addColorStop(0, "#2a2e35");
    sideLeftGrad.addColorStop(1, "#111317");
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(b1.x, b1.y); ctx.lineTo(b0.x, b0.y);
    ctx.closePath(); ctx.fillStyle = sideLeftGrad; ctx.fill();

    // Правый торец
    const sideRightGrad = ctx.createLinearGradient(p1.x, p1.y, b2.x, b2.y);
    sideRightGrad.addColorStop(0, "#1f2329");
    sideRightGrad.addColorStop(1, "#0a0b0d");
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(b2.x, b2.y); ctx.lineTo(b1.x, b1.y);
    ctx.closePath(); ctx.fillStyle = sideRightGrad; ctx.fill();

    // 3. СПЛОШНОЙ АСФАЛЬТ (БЕЗ ПЛИТОК)
    // Рисуем один большой полигон вместо цикла плиток
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    
    // Базовый цвет асфальта (темно-серый)
    ctx.fillStyle = "#22252b"; 
    ctx.fill();

    // Добавляем текстуру шума поверх асфальта (вместо плиток)
    // Это создает эффект зернистости без сетки
    for (let i = 0; i < 400; i++) {
        const rx = -HALF_W + seededRandom(i) * GRID_SIZE;
        const ry = MIN_Y + seededRandom(i + 100) * GRID_SIZE;
        const rp = toScreen(rx, ry, 1 * S);
        
        // Случайные пятна (масло, влага, светлый асфальт)
        const type = seededRandom(i + 200);
        if (type > 0.95) { // Светлые пятна
            ctx.fillStyle = "rgba(255,255,255,0.03)";
            ctx.fillRect(rp.x, rp.y, 4*S, 2*S);
        } else if (type < 0.05) { // Темные пятна (масло)
            ctx.fillStyle = "rgba(0,0,0,0.2)";
            ctx.beginPath(); ctx.arc(rp.x, rp.y, 3*S, 0, Math.PI*2); ctx.fill();
        }
    }

    // 4. ПРОЦЕДУРНЫЕ ТРЕЩИНЫ (Вместо швов плиток)
    function drawCrack(startX, startY, length, angleVar) {
        ctx.save();
        ctx.beginPath();
        let cx = startX;
        let cy = startY;
        const screenStart = toScreen(cx, cy, 1 * S);
        ctx.moveTo(screenStart.x, screenStart.y);
        
        const segments = 5 + Math.floor(seededRandom(startX) * 5);
        for(let j=0; j<segments; j++) {
            cx += (seededRandom(j+startX) - 0.5) * (length/segments);
            cy += (length/segments) + (seededRandom(j+startX+50) - 0.5) * 10;
            const sp = toScreen(cx, cy, 1 * S);
            ctx.lineTo(sp.x, sp.y);
        }
        
        ctx.strokeStyle = "rgba(0,0,0,0.6)";
        ctx.lineWidth = 1.5 * S;
        ctx.stroke();
        
        // Вторая линия для объема трещины
        ctx.beginPath();
        ctx.moveTo(screenStart.x, screenStart.y + 1*S);
        // ... упрощенно повторяем путь со смещением
        ctx.strokeStyle = "rgba(100,100,100,0.3)";
        ctx.lineWidth = 1.0 * S;
        ctx.stroke();
        
        ctx.restore();
    }

    // Генерируем несколько случайных трещин по карте
    for(let k=0; k<8; k++) {
        const tx = -HALF_W * 0.8 + seededRandom(k+500) * (GRID_SIZE * 0.8);
        const ty = MIN_Y + 50*S + seededRandom(k+600) * (GRID_SIZE - 100*S);
        drawCrack(tx, ty, 100*S + seededRandom(k)*100*S, 0);
    }

    // 5. ЛЮК (детализация центра)
    const manholeX = 0;
    const manholeY = MAX_Y * 0.4;
    const mhCenter = toScreen(manholeX, manholeY, 2 * S);
    const mhRx = 35 * S;
    const mhRy = mhRx * Math.tan(ISO_ANGLE) * 0.9;

    ctx.save();
    // Тень люка
    ctx.beginPath();
    ctx.ellipse(mhCenter.x, mhCenter.y + 3*S, mhRx*1.2, mhRy*1.2, 0, 0, Math.PI*2);
    ctx.fillStyle = "rgba(0,0,0,0.7)"; ctx.fill();

    // Основа люка
    const mGrad = ctx.createRadialGradient(mhCenter.x, mhCenter.y, 2, mhCenter.x, mhCenter.y, mhRx);
    mGrad.addColorStop(0, "#555"); mGrad.addColorStop(1, "#222");
    ctx.beginPath();
    ctx.ellipse(mhCenter.x, mhCenter.y, mhRx, mhRy, 0, 0, Math.PI*2);
    ctx.fillStyle = mGrad; ctx.fill();
    ctx.strokeStyle = "#111"; ctx.lineWidth = 2*S; ctx.stroke();
    
    // Решетка внутри
    ctx.beginPath();
    ctx.ellipse(mhCenter.x, mhCenter.y, mhRx*0.7, mhRy*0.7, 0, 0, Math.PI*2);
    ctx.strokeStyle = "#333"; ctx.lineWidth = 1.5*S; ctx.stroke();
    ctx.restore();

    // 6. БОРДЮРЫ (по периметру)
    const curbH = 18 * S;
    const curbW = 20 * S;
    
    // Рисуем бордюр как连续ную линию, а не сегменты
    // Для простоты нарисуем задний бордюр (верхний на экране)
    const backCurbY = MAX_Y - 20*S;
    
    // Функция рисования части бордюра
    function drawCurbPart(x0, y0, x1, y1) {
        const v0 = toScreen(x0, y0, 0);
        const v1 = toScreen(x1, y1, 0);
        const v0t = toScreen(x0, y0, curbH);
        const v1t = toScreen(x1, y1, curbH);
        
        // Лицевая грань
        ctx.beginPath();
        ctx.moveTo(v0.x, v0.y); ctx.lineTo(v1.x, v1.y);
        ctx.lineTo(v1t.x, v1t.y); ctx.lineTo(v0t.x, v0t.y);
        ctx.closePath();
        
        const cGrad = ctx.createLinearGradient(v0.x, v0.y, v0t.x, v0t.y);
        cGrad.addColorStop(0, "#4a5059"); cGrad.addColorStop(1, "#2a2e35");
        ctx.fillStyle = cGrad; ctx.fill();
        
        // Верхняя грань
        ctx.beginPath();
        ctx.moveTo(v0t.x, v0t.y); ctx.lineTo(v1t.x, v1t.y);
        // Смещение для толщины
        const thick = 15*S;
        ctx.lineTo(v1t.x + thick*COS_A, v1t.y - thick*SIN_A);
        ctx.lineTo(v0t.x + thick*COS_A, v0t.y - thick*SIN_A);
        ctx.closePath();
        ctx.fillStyle = "#666d78"; ctx.fill();
    }

    // Задний бордюр
    drawCurbPart(-HALF_W + 20*S, backCurbY, HALF_W - 20*S, backCurbY);
    // Левый бордюр
    drawCurbPart(-HALF_W + 20*S, MIN_Y + 20*S, -HALF_W + 20*S, MAX_Y - 20*S);
    // Правый бордюр
    drawCurbPart(HALF_W - 20*S, MIN_Y + 20*S, HALF_W - 20*S, MAX_Y - 20*S);


    // 7. ОБЪЕКТЫ (Фонари и Конусы)
    // Используем ту же логику очереди рендера, но с новыми координатами
    
    const renderQueue = [];

    // Фонари (расставим их пореже и крупнее)
    const lampPositions = [
        {x: -HALF_W + 60*S, y: MAX_Y - 60*S},
        {x: 0, y: MAX_Y - 60*S},
        {x: HALF_W - 60*S, y: MAX_Y - 60*S}
    ];
    
    lampPositions.forEach(pos => {
        renderQueue.push({type: "lamp", x: pos.x, y: pos.y, depth: pos.x + pos.y});
    });

    // Конусы (линия слева и справа)
    const coneLineY_Start = MIN_Y + 100*S;
    const coneLineY_End = MAX_Y - 100*S;
    const coneSpacing = (coneLineY_End - coneLineY_Start) / 6;
    
    for(let i=0; i<=6; i++) {
        const cy = coneLineY_Start + i * coneSpacing;
        // Левая линия
        renderQueue.push({type: "cone", x: -HALF_W + 80*S, y: cy, depth: (-HALF_W + 80*S) + cy});
        // Правая линия
        renderQueue.push({type: "cone", x: HALF_W - 80*S, y: cy, depth: (HALF_W - 80*S) + cy});
    }

    // Сортировка (Y-sorting)
    renderQueue.sort((a, b) => a.depth - b.depth);

    // --- ФУНКЦИИ ОТРИСОВКИ ОБЪЕКТОВ ---
    
    function drawStreetLamp(wx, wy) {
        const baseZ = curbH;
        const poleH = 220 * S; // Выше
        
        // Свет на земле
        if (lampPower > 0.01) {
            const gp = toScreen(wx, wy, 1*S);
            ctx.save();
            ctx.translate(gp.x, gp.y);
            ctx.scale(1.5, 0.6); // Более вытянутое пятно из-за низкого угла
            const lg = ctx.createRadialGradient(0,0, 5*S, 0,0, 180*S);
            lg.addColorStop(0, `rgba(255, 220, 150, ${0.5*lampPower})`);
            lg.addColorStop(1, "rgba(255, 200, 100, 0)");
            ctx.fillStyle = lg;
            ctx.beginPath(); ctx.arc(0,0, 180*S, 0, Math.PI*2); ctx.fill();
            ctx.restore();
        }

        // Столб
        const bot = toScreen(wx, wy, baseZ);
        const top = toScreen(wx, wy, baseZ + poleH);
        
        ctx.beginPath();
        ctx.moveTo(bot.x - 4*S, bot.y);
        ctx.lineTo(bot.x + 4*S, bot.y);
        ctx.lineTo(top.x + 2*S, top.y);
        ctx.lineTo(top.x - 2*S, top.y);
        ctx.closePath();
        ctx.fillStyle = "#2a2e35"; ctx.fill();

        // Кронштейн
        const armS = toScreen(wx, wy, baseZ + poleH - 20*S);
        const armE = toScreen(wx, wy - 40*S, baseZ + poleH + 10*S);
        ctx.beginPath();
        ctx.moveTo(armS.x, armS.y);
        ctx.quadraticCurveTo(armS.x, armS.y - 20*S, armE.x, armE.y);
        ctx.strokeStyle = "#222"; ctx.lineWidth = 4*S; ctx.stroke();

        // Плафон
        ctx.beginPath();
        ctx.ellipse(armE.x, armE.y, 18*S, 8*S, -0.4, 0, Math.PI*2);
        ctx.fillStyle = lampPower > 0 ? `rgba(255, 240, 200, ${0.8})` : "#333";
        ctx.fill();
        
        // Гало
        if (lampPower > 0) {
            const halo = ctx.createRadialGradient(armE.x, armE.y, 5, armE.x, armE.y, 60*S);
            halo.addColorStop(0, `rgba(255, 240, 200, ${0.6*lampPower})`);
            halo.addColorStop(1, "rgba(255, 240, 200, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath(); ctx.arc(armE.x, armE.y, 60*S, 0, Math.PI*2); ctx.fill();
        }
    }

    function drawTrafficCone(wx, wy) {
        const h = 45 * S; // Крупнее
        const r = 16 * S;
        
        // Тень
        const sh = toScreen(wx + 5*S, wy - 5*S, 1*S);
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.beginPath(); ctx.ellipse(sh.x, sh.y, r*1.2, r*0.6, -0.4, 0, Math.PI*2); ctx.fill();

        // Тело
        const bot = toScreen(wx, wy, 0);
        const top = toScreen(wx, wy, h);
        
        ctx.beginPath();
        ctx.moveTo(bot.x - r, bot.y);
        ctx.lineTo(top.x - r*0.2, top.y);
        ctx.lineTo(top.x + r*0.2, top.y);
        ctx.lineTo(bot.x + r, bot.y);
        ctx.closePath();
        
        const cg = ctx.createLinearGradient(bot.x-r, bot.y, bot.x+r, bot.y);
        cg.addColorStop(0, "#cc3300"); cg.addColorStop(0.5, "#ff5500"); cg.addColorStop(1, "#992200");
        ctx.fillStyle = cg; ctx.fill();

        // Полосы
        const bandY1 = bot.y + (top.y - bot.y) * 0.3;
        const bandY2 = bot.y + (top.y - bot.y) * 0.6;
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.fillRect(bot.x - r*0.8, bandY1 - 3*S, r*1.6, 6*S);
        ctx.fillRect(bot.x - r*0.6, bandY2 - 3*S, r*1.2, 6*S);
    }

    // Отрисовка очереди
    renderQueue.forEach(obj => {
        if (obj.type === "lamp") drawStreetLamp(obj.x, obj.y);
        if (obj.type === "cone") drawTrafficCone(obj.x, obj.y);
    });

    // 8. ГЛОБАЛЬНЫЙ ТИНТ (Время суток)
    if (GLOBAL_SKY_TINT) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        // Делаем тинт мягче
        const r = 255 - (255 - GLOBAL_SKY_TINT.r) * 0.5;
        const g = 255 - (255 - GLOBAL_SKY_TINT.g) * 0.5;
        const b = 255 - (255 - GLOBAL_SKY_TINT.b) * 0.5;
        ctx.fillStyle = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        ctx.restore();
    }

    ctx.restore();
}

// Автоинициализация
if (typeof window !== 'undefined') {
    const autoCanvas = document.getElementById("gameCanvas");
    if (autoCanvas) {
        const autoCtx = autoCanvas.getContext("2d");
        function autoResizeAndRender() {
            autoCanvas.width = window.innerWidth;
            autoCanvas.height = window.innerHeight;
            renderScene(autoCtx, autoCanvas.width, autoCanvas.height);
        }
        window.addEventListener("resize", autoResizeAndRender);
        setTimeout(autoResizeAndRender, 50);
    }
}
