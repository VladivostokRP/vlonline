// === ADMIN ZONE GRAPHICS MODULE (Google AI Generated) ===
// Интегрирован Lead Dev: убраны HTML/CSS обертки, сохранена логика рендера

let GAME_TIME = 0; // 0-24 float representing hour of day
let SEASON = "summer"; // "spring", "summer", "autumn", "winter"
let GLOBAL_SKY_TINT = {r:255, g:255, b:255}; // RGB overlay color for time-of-day sync

function renderScene(ctx, canvasWidth, canvasHeight) {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    const ISO_ANGLE = 35 * Math.PI / 180;
    const COS_A = Math.cos(ISO_ANGLE);
    const SIN_A = Math.sin(ISO_ANGLE);
    const originX = canvasWidth * 0.5;
    const originY = canvasHeight * 0.96;

    function toScreen(wx, wy, wz = 0) {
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

    const isNight = (GAME_TIME >= 20.5 || GAME_TIME <= 5.5);
    const isTwilight = (!isNight && ((GAME_TIME >= 18.5 && GAME_TIME < 20.5) || (GAME_TIME > 5.5 && GAME_TIME <= 7.5)));
    const lampPower = isNight ? 1.0 : (isTwilight ? 0.55 : 0.0);
    
    const baseScale = Math.min(canvasWidth, canvasHeight) / 850;
    const S = Math.max(0.55, Math.min(1.65, baseScale));
    const TILE_SIZE = 56 * S;
    const GRID_X = 11;
    const GRID_Y = 11;
    const HALF_W = (GRID_X * TILE_SIZE) * 0.5;
    const MAX_Y = GRID_Y * TILE_SIZE;
    const MIN_Y = 0;

    ctx.save();

    // Тень под платформой
    const p0 = toScreen(-HALF_W, MIN_Y, 0);
    const p1 = toScreen(HALF_W, MIN_Y, 0);
    const p2 = toScreen(HALF_W, MAX_Y, 0);
    const p3 = toScreen(-HALF_W, MAX_Y, 0);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y + 14 * S);
    ctx.lineTo(p1.x, p1.y + 14 * S);
    ctx.lineTo(p2.x, p2.y + 10 * S);
    ctx.lineTo(p3.x, p3.y + 10 * S);
    ctx.closePath();
    ctx.fillStyle = "rgba(8, 10, 14, 0.55)";
    ctx.filter = "blur(8px)";
    ctx.fill();
    ctx.restore();

    // Боковые грани платформы (толщина асфальта)
    const baseDepth = 18 * S;
    const b0 = toScreen(-HALF_W, MIN_Y, -baseDepth);
    const b1 = toScreen(HALF_W, MIN_Y, -baseDepth);
    const b2 = toScreen(HALF_W, MAX_Y, -baseDepth);

    const sideLeftGrad = ctx.createLinearGradient(p0.x, p0.y, b1.x, b1.y);
    sideLeftGrad.addColorStop(0, "#23272e");
    sideLeftGrad.addColorStop(1, "#14171c");
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(b1.x, b1.y);
    ctx.lineTo(b0.x, b0.y);
    ctx.closePath();
    ctx.fillStyle = sideLeftGrad;
    ctx.fill();

    const sideRightGrad = ctx.createLinearGradient(p1.x, p1.y, b2.x, b2.y);
    sideRightGrad.addColorStop(0, "#191c22");
    sideRightGrad.addColorStop(1, "#0d0f13");
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.lineTo(b1.x, b1.y);
    ctx.closePath();
    ctx.fillStyle = sideRightGrad;
    ctx.fill();

    // Верхняя поверхность асфальта
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.fillStyle = "#1c1f24";
    ctx.fill();

    // Рендер плиток асфальта с процедурной текстурой
    for (let gx = 0; gx < GRID_X; gx++) {
        for (let gy = 0; gy < GRID_Y; gy++) {
            const wx0 = -HALF_W + gx * TILE_SIZE;
            const wy0 = MIN_Y + gy * TILE_SIZE;
            const gap = 1.6 * S;
            
            const xA = wx0 + gap * 0.5;
            const yA = wy0 + gap * 0.5;
            const xB = wx0 + TILE_SIZE - gap * 0.5;
            const yB = wy0 + TILE_SIZE - gap * 0.5;

            const c0 = toScreen(xA, yA, 0);
            const c1 = toScreen(xB, yA, 0);
            const c2 = toScreen(xB, yB, 0);
            const c3 = toScreen(xA, yB, 0);

            const hVal = hash2D(gx, gy);
            const isBorderPattern = (gx === 0 || gx === GRID_X - 1 || gy === 0 || gy === GRID_Y - 1);
            const isInnerFrame = (gx === 1 || gx === GRID_X - 2 || gy === 1 || gy === GRID_Y - 2) && !isBorderPattern;
            const isCheckerAccent = ((gx + gy) % 2 === 0);

            let baseR, baseG, baseB;
            if (isBorderPattern) {
                baseR = 56 + hVal * 10; baseG = 60 + hVal * 10; baseB = 67 + hVal * 12;
            } else if (isInnerFrame) {
                baseR = 92 + hVal * 12; baseG = 86 + hVal * 10; baseB = 82 + hVal * 10;
            } else if (isCheckerAccent) {
                baseR = 78 + hVal * 14; baseG = 82 + hVal * 14; baseB = 89 + hVal * 15;
            } else {
                baseR = 67 + hVal * 12; baseG = 71 + hVal * 12; baseB = 78 + hVal * 13;
            }

            // Модификация цвета для сезона Весна (влажный асфальт)
            if (SEASON === "spring") {
                const wetFactor = hash2D(gx * 3.1, gy * 2.7);
                if (wetFactor > 0.42) {
                    baseR *= 0.76; baseG *= 0.78; baseB *= 0.83;
                }
            }

            const tileGrad = ctx.createLinearGradient(c3.x, c3.y, c1.x, c1.y);
            tileGrad.addColorStop(0, `rgb(${Math.round(baseR + 10)}, ${Math.round(baseG + 10)}, ${Math.round(baseB + 12)})`);
            tileGrad.addColorStop(0.5, `rgb(${Math.round(baseR)}, ${Math.round(baseG)}, ${Math.round(baseB)})`);
            tileGrad.addColorStop(1, `rgb(${Math.round(baseR - 11)}, ${Math.round(baseG - 11)}, ${Math.round(baseB - 10)})`);

            ctx.beginPath();
            ctx.moveTo(c0.x, c0.y);
            ctx.lineTo(c1.x, c1.y);
            ctx.lineTo(c2.x, c2.y);
            ctx.lineTo(c3.x, c3.y);
            ctx.closePath();
            ctx.fillStyle = tileGrad;
            ctx.fill();

            // Фаска плитки (объем)
            const bevel = 2.6 * S;
            const ib0 = toScreen(xA + bevel, yA + bevel, 0.6 * S);
            const ib1 = toScreen(xB - bevel, yA + bevel, 0.6 * S);
            const ib2 = toScreen(xB - bevel, yB - bevel, 0.6 * S);
            const ib3 = toScreen(xA + bevel, yB - bevel, 0.6 * S);

            ctx.beginPath();
            ctx.moveTo(ib3.x, ib3.y);
            ctx.lineTo(ib2.x, ib2.y);
            ctx.lineTo(ib1.x, ib1.y);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
            ctx.lineWidth = 1.0 * S;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(ib3.x, ib3.y);
            ctx.lineTo(ib0.x, ib0.y);
            ctx.lineTo(ib1.x, ib1.y);
            ctx.strokeStyle = "rgba(0, 0, 0, 0.28)";
            ctx.lineWidth = 1.0 * S;
            ctx.stroke();

            // Зернистость асфальта
            const grainCount = 14;
            for (let g = 0; g < grainCount; g++) {
                const rx = xA + bevel + hash2D(gx * 19 + g, gy * 31) * (TILE_SIZE - gap - bevel * 2);
                const ry = yA + bevel + hash2D(gx * 47, gy * 13 + g) * (TILE_SIZE - gap - bevel * 2);
                const gp = toScreen(rx, ry, 0.4 * S);
                const isLightSpeck = hash2D(g, gx + gy) > 0.5;
                ctx.fillStyle = isLightSpeck ? "rgba(255,255,255,0.08)" : "rgba(10,12,15,0.14)";
                ctx.fillRect(gp.x, gp.y, 1.3 * S, 1.0 * S);
            }

            // Микротрещины на плитках
            if (hVal > 0.86 && !isBorderPattern) {
                const sub1 = toScreen((xA + xB) * 0.5, yA + bevel, 0.5 * S);
                const sub2 = toScreen((xA + xB) * 0.5, yB - bevel, 0.5 * S);
                ctx.beginPath();
                ctx.moveTo(sub1.x, sub1.y);
                ctx.lineTo(sub2.x, sub2.y);
                ctx.strokeStyle = "rgba(20, 22, 26, 0.45)";
                ctx.lineWidth = 1.1 * S;
                ctx.stroke();
            }
        }
    }

    // Крупные реалистичные трещины
    function drawRealisticCrack(points) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        
        ctx.beginPath();
        points.forEach((pt, idx) => {
            const sp = toScreen(pt.x, pt.y, 0.4 * S);
            if (idx === 0) ctx.moveTo(sp.x, sp.y + 0.8 * S);
            else ctx.lineTo(sp.x, sp.y + 0.8 * S);
        });
        ctx.strokeStyle = "rgba(210, 218, 228, 0.16)";
        ctx.lineWidth = 2.4 * S;
        ctx.stroke();

        ctx.beginPath();
        points.forEach((pt, idx) => {
            const sp = toScreen(pt.x, pt.y, 0.4 * S);
            if (idx === 0) ctx.moveTo(sp.x, sp.y);
            else ctx.lineTo(sp.x, sp.y);
        });
        ctx.strokeStyle = "rgba(14, 16, 20, 0.82)";
        ctx.lineWidth = 1.5 * S;
        ctx.stroke();
        ctx.restore();
    }

    drawRealisticCrack([
        { x: -135 * S, y: 165 * S }, { x: -118 * S, y: 182 * S }, 
        { x: -102 * S, y: 178 * S }, { x: -84 * S, y: 196 * S }, { x: -72 * S, y: 192 * S }
    ]);
    drawRealisticCrack([
        { x: -102 * S, y: 178 * S }, { x: -95 * S, y: 164 * S }, { x: -86 * S, y: 158 * S }
    ]);
    drawRealisticCrack([
        { x: 112 * S, y: 365 * S }, { x: 128 * S, y: 380 * S }, 
        { x: 148 * S, y: 374 * S }, { x: 166 * S, y: 392 * S }
    ]);
    drawRealisticCrack([
        { x: 75 * S, y: 110 * S }, { x: 92 * S, y: 122 * S }, { x: 105 * S, y: 118 * S }
    ]);

    // Сезон: Весна (Лужи)
    if (SEASON === "spring") {
        const puddles = [
            { x: -85 * S, y: 245 * S, rx: 46 * S, ry: 28 * S },
            { x: 95 * S, y: 195 * S, rx: 38 * S, ry: 22 * S },
            { x: 20 * S, y: 420 * S, rx: 52 * S, ry: 30 * S }
        ];
        puddles.forEach(pd => {
            const pc = toScreen(pd.x, pd.y, 0.5 * S);
            ctx.save();
            ctx.translate(pc.x, pc.y);
            ctx.scale(1, 0.58);
            const pGrad = ctx.createRadialGradient(-pd.rx * 0.2, -pd.ry * 0.2, 2, 0, 0, pd.rx);
            pGrad.addColorStop(0, "rgba(130, 155, 180, 0.28)");
            pGrad.addColorStop(0.7, "rgba(65, 82, 100, 0.34)");
            pGrad.addColorStop(1, "rgba(25, 32, 40, 0)");
            ctx.beginPath();
            ctx.arc(0, 0, pd.rx, 0, Math.PI * 2);
            ctx.fillStyle = pGrad;
            ctx.fill();
            ctx.restore();
        });
    }

    // Люк канализации
    const manholeX = 0;
    const manholeY = MAX_Y * 0.5;
    const mhCenter = toScreen(manholeX, manholeY, 0.8 * S);
    const mhRadiusX = 31 * S;
    const mhRadiusY = mhRadiusX * Math.tan(ISO_ANGLE) * 0.88;

    ctx.save();
    // Тень люка
    ctx.beginPath();
    ctx.ellipse(mhCenter.x, mhCenter.y + 2.2 * S, mhRadiusX * 1.18, mhRadiusY * 1.18, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(8, 10, 12, 0.65)";
    ctx.fill();

    // Обод люка
    const collarGrad = ctx.createLinearGradient(mhCenter.x - mhRadiusX, mhCenter.y - mhRadiusY, mhCenter.x + mhRadiusX, mhCenter.y + mhRadiusY);
    collarGrad.addColorStop(0, "#7c828b");
    collarGrad.addColorStop(0.5, "#555a62");
    collarGrad.addColorStop(1, "#34383e");
    ctx.beginPath();
    ctx.ellipse(mhCenter.x, mhCenter.y, mhRadiusX * 1.14, mhRadiusY * 1.14, 0, 0, Math.PI * 2);
    ctx.fillStyle = collarGrad;
    ctx.fill();
    ctx.strokeStyle = "#22252a";
    ctx.lineWidth = 1.4 * S;
    ctx.stroke();

    // Крышка люка
    ctx.beginPath();
    ctx.ellipse(mhCenter.x, mhCenter.y, mhRadiusX * 1.01, mhRadiusY * 1.01, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#16181c";
    ctx.fill();

    const lidGrad = ctx.createLinearGradient(mhCenter.x - mhRadiusX, mhCenter.y - mhRadiusY, mhCenter.x + mhRadiusX, mhCenter.y + mhRadiusY);
    lidGrad.addColorStop(0, "#4b515a");
    lidGrad.addColorStop(0.45, "#373c43");
    lidGrad.addColorStop(1, "#25292f");
    ctx.beginPath();
    ctx.ellipse(mhCenter.x, mhCenter.y - 0.5 * S, mhRadiusX * 0.96, mhRadiusY * 0.96, 0, 0, Math.PI * 2);
    ctx.fillStyle = lidGrad;
    ctx.fill();

    // Детали крышки (ребра)
    ctx.beginPath();
    ctx.ellipse(mhCenter.x, mhCenter.y - 0.5 * S, mhRadiusX * 0.84, mhRadiusY * 0.84, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.1 * S;
    ctx.stroke();

    for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const r1 = 0.36; const r2 = 0.80;
        const x1 = mhCenter.x + Math.cos(ang) * mhRadiusX * r1;
        const y1 = mhCenter.y - 0.5 * S + Math.sin(ang) * mhRadiusY * r1;
        const x2 = mhCenter.x + Math.cos(ang) * mhRadiusX * r2;
        const y2 = mhCenter.y - 0.5 * S + Math.sin(ang) * mhRadiusY * r2;
        
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = "rgba(15, 17, 20, 0.7)";
        ctx.lineWidth = 1.8 * S;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x1 + 0.8 * S, y1 + 0.6 * S);
        ctx.lineTo(x2 + 0.8 * S, y2 + 0.6 * S);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
        ctx.lineWidth = 0.9 * S;
        ctx.stroke();
    }

    // Центральная часть крышки
    ctx.beginPath();
    ctx.ellipse(mhCenter.x, mhCenter.y - 0.5 * S, mhRadiusX * 0.34, mhRadiusY * 0.34, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#31363d";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1.0 * S;
    ctx.stroke();

    // Ушки для открывания
    [-0.65, 0.65].forEach(side => {
        const kx = mhCenter.x + side * mhRadiusX * 0.88;
        const ky = mhCenter.y - 0.5 * S;
        ctx.beginPath();
        ctx.ellipse(kx, ky, 3.2 * S, 2.0 * S, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#111317";
        ctx.fill();
    });
    ctx.restore();

    // Сезон: Зима (Снег)
    if (SEASON === "winter") {
        for (let gx = 0; gx < GRID_X; gx++) {
            for (let gy = 0; gy < GRID_Y; gy++) {
                const wx0 = -HALF_W + gx * TILE_SIZE;
                const wy0 = MIN_Y + gy * TILE_SIZE;
                const n1 = hash2D(gx * 1.7, gy * 2.3);
                const n2 = hash2D(gx * 4.1, gy * 1.9);
                
                const c0 = toScreen(wx0 + 1 * S, wy0 + 1 * S, 1.2 * S);
                const c1 = toScreen(wx0 + TILE_SIZE - 1 * S, wy0 + 1 * S, 1.2 * S);
                const c2 = toScreen(wx0 + TILE_SIZE - 1 * S, wy0 + TILE_SIZE - 1 * S, 1.2 * S);
                const c3 = toScreen(wx0 + 1 * S, wy0 + TILE_SIZE - 1 * S, 1.2 * S);

                const snowAlpha = (gx === 0 || gx === GRID_X - 1 || gy === 0 || gy === GRID_Y - 1)
                  ? 0.92 : (0.68 + n1 * 0.24);

                const sGrad = ctx.createLinearGradient(c3.x, c3.y, c1.x, c1.y);
                sGrad.addColorStop(0, `rgba(244, 248, 255, ${snowAlpha})`);
                sGrad.addColorStop(0.5, `rgba(226, 235, 246, ${snowAlpha})`);
                sGrad.addColorStop(1, `rgba(202, 214, 232, ${snowAlpha})`);

                ctx.beginPath();
                ctx.moveTo(c0.x, c0.y);
                ctx.lineTo(c1.x, c1.y);
                ctx.lineTo(c2.x, c2.y);
                ctx.lineTo(c3.x, c3.y);
                ctx.closePath();
                ctx.fillStyle = sGrad;
                ctx.fill();

                if (n2 > 0.55) {
                  const driftP = toScreen(wx0 + TILE_SIZE * 0.5, wy0 + TILE_SIZE * 0.5, 1.6 * S);
                  ctx.beginPath();
                  ctx.ellipse(driftP.x, driftP.y, TILE_SIZE * 0.34, TILE_SIZE * 0.18, 0.2, 0, Math.PI * 2);
                  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
                  ctx.fill();
                }
            }
        }
    } 
    // Сезон: Осень (Листва)
    else if (SEASON === "autumn") {
        const leafColors = ["#c84b1f", "#d9721e", "#e3a024", "#a83219", "#8c3b19", "#c98a22"];
        for (let i = 0; i < 135; i++) {
            const r1 = seededRandom(i * 31 + 5);
            const r2 = seededRandom(i * 43 + 9);
            const r3 = seededRandom(i * 59 + 2);
            const r4 = seededRandom(i * 71 + 17);
            
            const lx = -HALF_W * 0.94 + r1 * (HALF_W * 1.88);
            const ly = MIN_Y + 12 * S + r2 * (MAX_Y - 24 * S);
            const lp = toScreen(lx, ly, 0.8 * S);
            const leafSize = (3.2 + r3 * 3.4) * S;
            const color = leafColors[Math.floor(r4 * leafColors.length)];

            ctx.save();
            ctx.translate(lp.x, lp.y);
            ctx.rotate(r3 * Math.PI * 2);
            
            // Тень листа
            ctx.beginPath();
            ctx.ellipse(0.6 * S, 1.0 * S, leafSize, leafSize * 0.52, 0, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(10, 10, 12, 0.35)";
            ctx.fill();
            
            // Сам лист
            ctx.beginPath();
            ctx.moveTo(-leafSize, 0);
            ctx.quadraticCurveTo(0, -leafSize * 0.72, leafSize, 0);
            ctx.quadraticCurveTo(0, leafSize * 0.72, -leafSize, 0);
            ctx.fillStyle = color;
            ctx.fill();
            
            // Прожилка
            ctx.beginPath();
            ctx.moveTo(-leafSize * 0.8, 0);
            ctx.lineTo(leafSize * 0.8, 0);
            ctx.strokeStyle = "rgba(60, 20, 8, 0.45)";
            ctx.lineWidth = 0.6 * S;
            ctx.stroke();
            ctx.restore();
        }
    }

    // Функция рисования изометрического куба (бордюры, основания)
    function drawIsoBox(x0, y0, z0, x1, y1, z1, colors, addVeins = false) {
        const v000 = toScreen(x0, y0, z0);
        const v100 = toScreen(x1, y0, z0);
        const v110 = toScreen(x1, y1, z0);
        const v010 = toScreen(x0, y1, z0);
        const v001 = toScreen(x0, y0, z1);
        const v101 = toScreen(x1, y0, z1);
        const v111 = toScreen(x1, y1, z1);
        const v011 = toScreen(x0, y1, z1);

        // Передняя левая грань
        ctx.beginPath();
        ctx.moveTo(v000.x, v000.y);
        ctx.lineTo(v100.x, v100.y);
        ctx.lineTo(v101.x, v101.y);
        ctx.lineTo(v001.x, v001.y);
        ctx.closePath();
        ctx.fillStyle = colors.frontLeft;
        ctx.fill();

        // Передняя правая грань
        ctx.beginPath();
        ctx.moveTo(v100.x, v100.y);
        ctx.lineTo(v110.x, v110.y);
        ctx.lineTo(v111.x, v111.y);
        ctx.lineTo(v101.x, v101.y);
        ctx.closePath();
        ctx.fillStyle = colors.frontRight;
        ctx.fill();

        // Верхняя грань
        ctx.beginPath();
        ctx.moveTo(v001.x, v001.y);
        ctx.lineTo(v101.x, v101.y);
        ctx.lineTo(v111.x, v111.y);
        ctx.lineTo(v011.x, v011.y);
        ctx.closePath();
        ctx.fillStyle = colors.top;
        ctx.fill();

        // Текстура прожилок (для бетона)
        if (addVeins) {
            ctx.save();
            ctx.clip();
            ctx.beginPath();
            ctx.moveTo(v001.x + (v111.x - v001.x) * 0.2, v001.y + (v111.y - v001.y) * 0.25);
            ctx.quadraticCurveTo(
                (v001.x + v111.x) * 0.5,
                (v001.y + v111.y) * 0.5 - 3 * S,
                v101.x - (v101.x - v011.x) * 0.25,
                v101.y - (v101.y - v011.y) * 0.25
            );
            ctx.strokeStyle = "rgba(215, 228, 224, 0.14)";
            ctx.lineWidth = 1.1 * S;
            ctx.stroke();
            ctx.restore();
        }

        // Подсветка верхней грани
        ctx.beginPath();
        ctx.moveTo(v011.x, v011.y);
        ctx.lineTo(v001.x, v001.y);
        ctx.lineTo(v101.x, v101.y);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 0.9 * S;
        ctx.stroke();

        // Снег на бордюрах зимой
        if (SEASON === "winter") {
            ctx.beginPath();
            ctx.moveTo(v001.x, v001.y);
            ctx.lineTo(v101.x, v101.y);
            ctx.lineTo(v111.x, v111.y);
            ctx.lineTo(v011.x, v011.y);
            ctx.closePath();
            ctx.fillStyle = "rgba(238, 245, 255, 0.88)";
            ctx.fill();
        }
    }

    // Бордюры по периметру
    const curbHeight = 14 * S;
    const curbDepth = 18 * S;
    const curbSegments = 12;
    const segLen = (HALF_W * 2) / curbSegments;

    // Тень под бордюром
    const sh0 = toScreen(-HALF_W, MAX_Y - curbDepth - 6 * S, 0);
    const sh1 = toScreen(HALF_W, MAX_Y - curbDepth - 6 * S, 0);
    const sh2 = toScreen(HALF_W, MAX_Y - curbDepth, 0);
    const sh3 = toScreen(-HALF_W, MAX_Y - curbDepth, 0);
    ctx.beginPath();
    ctx.moveTo(sh0.x, sh0.y);
    ctx.lineTo(sh1.x, sh1.y);
    ctx.lineTo(sh2.x, sh2.y);
    ctx.lineTo(sh3.x, sh3.y);
    ctx.closePath();
    ctx.fillStyle = "rgba(5, 8, 12, 0.45)";
    ctx.fill();

    // Отрисовка сегментов бордюра
    for (let i = 0; i < curbSegments; i++) {
        const cx0 = -HALF_W + i * segLen + 0.8 * S;
        const cx1 = -HALF_W + (i + 1) * segLen - 0.8 * S;
        const cy0 = MAX_Y - curbDepth;
        const cy1 = MAX_Y;
        const shade = (i % 2 === 0) ? 1.0 : 0.93;
        
        drawIsoBox(cx0, cy0, 0, cx1, cy1, curbHeight, {
            top: `rgb(${Math.round(52 * shade)}, ${Math.round(64 * shade)}, ${Math.round(62 * shade)})`,
            frontLeft: `rgb(${Math.round(36 * shade)}, ${Math.round(46 * shade)}, ${Math.round(45 * shade)})`,
            frontRight: `rgb(${Math.round(24 * shade)}, ${Math.round(31 * shade)}, ${Math.round(30 * shade)})`
        }, true);
    }

    // Фонарный столб
    function drawStreetLamp(wx, wy) {
        const baseZ = curbHeight;
        const poleHeight = 152 * S;

        // Световое пятно на земле ночью
        if (lampPower > 0.01) {
            const groundPool = toScreen(wx, wy - 55 * S, 1 * S);
            ctx.save();
            ctx.translate(groundPool.x, groundPool.y);
            ctx.scale(1.15, 0.62);
            const poolGrad = ctx.createRadialGradient(0, 0, 2 * S, 0, 0, 125 * S);
            poolGrad.addColorStop(0, `rgba(255, 214, 138, ${0.42 * lampPower})`);
            poolGrad.addColorStop(0.45, `rgba(255, 190, 105, ${0.18 * lampPower})`);
            poolGrad.addColorStop(1, "rgba(255, 180, 90, 0)");
            ctx.beginPath();
            ctx.arc(0, 0, 125 * S, 0, Math.PI * 2);
            ctx.fillStyle = poolGrad;
            ctx.fill();
            ctx.restore();
        }

        // Основание столба
        drawIsoBox(
            wx - 9 * S, wy - 9 * S, baseZ,
            wx + 9 * S, wy + 9 * S, baseZ + 8 * S,
            { top: "#383e46", frontLeft: "#262b31", frontRight: "#191c21" }
        );
        drawIsoBox(
            wx - 6 * S, wy - 6 * S, baseZ + 8 * S,
            wx + 6 * S, wy + 6 * S, baseZ + 22 * S,
            { top: "#32373f", frontLeft: "#22262c", frontRight: "#15181c" }
        );

        // Стойка
        const pBot = toScreen(wx, wy, baseZ + 22 * S);
        const pTop = toScreen(wx, wy, baseZ + poleHeight);
        const poleGrad = ctx.createLinearGradient(pBot.x - 4 * S, pBot.y, pBot.x + 4 * S, pBot.y);
        poleGrad.addColorStop(0, "#434a54");
        poleGrad.addColorStop(0.35, "#2b3037");
        poleGrad.addColorStop(1, "#16191d");
        
        ctx.beginPath();
        ctx.moveTo(pBot.x - 3.6 * S, pBot.y);
        ctx.lineTo(pBot.x + 3.6 * S, pBot.y);
        ctx.lineTo(pTop.x + 2.3 * S, pTop.y);
        ctx.lineTo(pTop.x - 2.3 * S, pTop.y);
        ctx.closePath();
        ctx.fillStyle = poleGrad;
        ctx.fill();

        // Кронштейн
        const armStart = toScreen(wx, wy, baseZ + poleHeight - 6 * S);
        const armMid = toScreen(wx, wy - 14 * S, baseZ + poleHeight + 8 * S);
        const armEnd = toScreen(wx, wy - 32 * S, baseZ + poleHeight + 6 * S);
        
        ctx.beginPath();
        ctx.moveTo(armStart.x, armStart.y);
        ctx.quadraticCurveTo(armMid.x, armMid.y, armEnd.x, armEnd.y);
        ctx.strokeStyle = "#252930";
        ctx.lineWidth = 3.2 * S;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(armStart.x, armStart.y - 1 * S);
        ctx.quadraticCurveTo(armMid.x, armMid.y - 1 * S, armEnd.x, armEnd.y - 1 * S);
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 1.0 * S;
        ctx.stroke();

        // Плафон фонаря
        const headCenter = armEnd;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(headCenter.x, headCenter.y, 13 * S, 6.5 * S, -0.45, 0, Math.PI * 2);
        ctx.fillStyle = "#2c313a";
        ctx.fill();
        ctx.strokeStyle = "#4d5563";
        ctx.lineWidth = 1.0 * S;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(headCenter.x + 0.5 * S, headCenter.y + 1.8 * S, 10 * S, 4.8 * S, -0.45, 0, Math.PI * 2);
        if (lampPower > 0.01) {
            ctx.fillStyle = `rgba(255, 232, 175, ${0.55 + 0.45 * lampPower})`;
        } else {
            ctx.fillStyle = "#b8c7d9";
        }
        ctx.fill();

        // Конус света и гало ночью
        if (lampPower > 0.01) {
            const coneGrad = ctx.createLinearGradient(headCenter.x, headCenter.y, headCenter.x + 12 * S, headCenter.y + 135 * S);
            coneGrad.addColorStop(0, `rgba(255, 224, 155, ${0.32 * lampPower})`);
            coneGrad.addColorStop(1, "rgba(255, 200, 110, 0)");
            
            ctx.beginPath();
            ctx.moveTo(headCenter.x - 8 * S, headCenter.y + 2 * S);
            ctx.lineTo(headCenter.x + 8 * S, headCenter.y + 2 * S);
            ctx.lineTo(headCenter.x + 56 * S, headCenter.y + 135 * S);
            ctx.lineTo(headCenter.x - 36 * S, headCenter.y + 135 * S);
            ctx.closePath();
            ctx.fillStyle = coneGrad;
            ctx.fill();

            const halo = ctx.createRadialGradient(headCenter.x, headCenter.y + 2 * S, 1, headCenter.x, headCenter.y + 2 * S, 28 * S);
            halo.addColorStop(0, `rgba(255, 245, 210, ${0.85 * lampPower})`);
            halo.addColorStop(0.4, `rgba(255, 205, 120, ${0.35 * lampPower})`);
            halo.addColorStop(1, "rgba(255, 190, 90, 0)");
            
            ctx.beginPath();
            ctx.arc(headCenter.x, headCenter.y + 2 * S, 28 * S, 0, Math.PI * 2);
            ctx.fillStyle = halo;
            ctx.fill();
        }
        ctx.restore();
    }

    // Дорожный конус
    function drawTrafficCone(wx, wy) {
        const baseHalf = 13.5 * S;
        const baseH = 3.2 * S;
        const coneH = 34 * S;
        const rBottom = 10.2 * S;
        const rTop = 2.6 * S;

        // Тень конуса
        const shCenter = toScreen(wx + 4 * S, wy - 3 * S, 0.5 * S);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(shCenter.x, shCenter.y, 17 * S, 9.5 * S, -0.35, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(5, 7, 10, 0.48)";
        ctx.fill();
        ctx.restore();

        // Основание конуса
        drawIsoBox(
            wx - baseHalf, wy - baseHalf, 0,
            wx + baseHalf, wy + baseHalf, baseH,
            { top: "#272a30", frontLeft: "#1b1d22", frontRight: "#101216" }
        );

        // Тело конуса
        const cBot = toScreen(wx, wy, baseH);
        const cTop = toScreen(wx, wy, baseH + coneH);
        const botRy = rBottom * 0.58;
        const topRy = rTop * 0.58;

        ctx.save();
        const coneGrad = ctx.createLinearGradient(cBot.x - rBottom, cBot.y, cBot.x + rBottom, cBot.y);
        coneGrad.addColorStop(0, "#ff6b1a");
        coneGrad.addColorStop(0.35, "#f25207");
        coneGrad.addColorStop(0.75, "#c93b02");
        coneGrad.addColorStop(1, "#8f2700");

        ctx.beginPath();
        ctx.moveTo(cBot.x - rBottom, cBot.y);
        ctx.ellipse(cBot.x, cBot.y, rBottom, botRy, 0, Math.PI, 0, true);
        ctx.lineTo(cTop.x + rTop, cTop.y);
        ctx.ellipse(cTop.x, cTop.y, rTop, topRy, 0, 0, Math.PI, false);
        ctx.closePath();
        ctx.fillStyle = coneGrad;
        ctx.fill();

        // Светоотражающие полосы
        function drawReflectiveBand(t0, t1) {
            const y0 = cBot.y + (cTop.y - cBot.y) * t0;
            const y1 = cBot.y + (cTop.y - cBot.y) * t1;
            const rx0 = rBottom + (rTop - rBottom) * t0;
            const rx1 = rBottom + (rTop - rBottom) * t1;
            const ry0 = rx0 * 0.58;
            const ry1 = rx1 * 0.58;

            const bandGrad = ctx.createLinearGradient(cBot.x - rx0, y0, cBot.x + rx0, y0);
            bandGrad.addColorStop(0, "#ffffff");
            bandGrad.addColorStop(0.45, "#e6ecf5");
            bandGrad.addColorStop(0.85, "#b8c4d4");
            bandGrad.addColorStop(1, "#94a2b8");

            ctx.beginPath();
            ctx.moveTo(cBot.x - rx0, y0);
            ctx.ellipse(cBot.x, y0, rx0, ry0, 0, Math.PI, 0, true);
            ctx.lineTo(cTop.x + rx1, y1);
            ctx.ellipse(cTop.x, y1, rx1, ry1, 0, 0, Math.PI, false);
            ctx.closePath();
            ctx.fillStyle = bandGrad;
            ctx.fill();
        }

        drawReflectiveBand(0.26, 0.44);
        drawReflectiveBand(0.56, 0.72);

        // Верхушка конуса
        ctx.beginPath();
        ctx.ellipse(cTop.x, cTop.y, rTop, topRy, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#181a1f";
        ctx.fill();
        ctx.strokeStyle = "#ff7d33";
        ctx.lineWidth = 0.8 * S;
        ctx.stroke();

        // Снежная шапка зимой
        if (SEASON === "winter") {
            ctx.beginPath();
            ctx.ellipse(cTop.x, cTop.y - 0.5 * S, rTop * 1.15, topRy * 1.15, 0, 0, Math.PI * 2);
            ctx.fillStyle = "#f4f8ff";
            ctx.fill();
        }
        ctx.restore();
    }

    // Очередь рендера объектов (сортировка по глубине для правильного перекрытия)
    const renderQueue = [];
    
    const lampXPositions = [
        -HALF_W + TILE_SIZE * 1.5,
        0,
        HALF_W - TILE_SIZE * 1.5
    ];
    lampXPositions.forEach(lx => {
        renderQueue.push({
            type: "lamp",
            x: lx,
            y: MAX_Y - curbDepth * 0.5,
            depth: lx + (MAX_Y - curbDepth * 0.5)
        });
    });

    const coneCount = 8;
    const coneStartY = MIN_Y + TILE_SIZE * 0.75;
    const coneEndY = MAX_Y - TILE_SIZE * 1.15;
    const leftConeX = -HALF_W + TILE_SIZE * 0.65;
    const rightConeX = HALF_W - TILE_SIZE * 0.65;
    
    for (let i = 0; i < coneCount; i++) {
        const t = i / (coneCount - 1);
        const cy = coneStartY + (coneEndY - coneStartY) * t;
        renderQueue.push({
            type: "cone",
            x: leftConeX,
            y: cy,
            depth: leftConeX + cy
        });
        renderQueue.push({
            type: "cone",
            x: rightConeX,
            y: cy,
            depth: rightConeX + cy
        });
    }

    // Сортировка и отрисовка
    renderQueue.sort((a, b) => b.depth - a.depth);
    renderQueue.forEach(item => {
        if (item.type === "lamp") {
            drawStreetLamp(item.x, item.y);
        } else if (item.type === "cone") {
            drawTrafficCone(item.x, item.y);
        }
    });

    // Глобальный тинт времени суток (умножение цветов)
    if (GLOBAL_SKY_TINT && (GLOBAL_SKY_TINT.r !== 255 || GLOBAL_SKY_TINT.g !== 255 || GLOBAL_SKY_TINT.b !== 255)) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = `rgb(${GLOBAL_SKY_TINT.r}, ${GLOBAL_SKY_TINT.g}, ${GLOBAL_SKY_TINT.b})`;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        ctx.restore();
    }

    ctx.restore();
}

// Автоинициализация при загрузке страницы (если нет внешнего gameLoop)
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
        // Небольшая задержка чтобы стили успели примениться
        setTimeout(autoResizeAndRender, 50);
    }
}
