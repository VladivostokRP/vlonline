/**
 * CRMP 2.5D - Game Core
 * Lead Dev Architecture v1.0
 * Интеграция с процедурной графикой Google AI
 */

// Глобальное состояние игры (синхронизируется со всеми локациями)
const GameState = {
    time: 12.0,        // 0-24, текущий час
    season: "summer",  // spring, summer, autumn, winter
    speed: 1.0,        // Множитель скорости времени (1.0 = реальное время)
    lastFrameTime: 0,
    
    // Персонаж (заглушка, пока нет спрайтов)
    player: {
        x: 0,
        y: 300,
        z: 0,
        moving: false
    }
};

// Инициализация после загрузки графики Google
window.addEventListener('load', () => {
    console.log("[CORE] Game initialized");
    console.log("[CORE] Graphics module loaded via admin_zone_graphics.js");
    
    // Запускаем игровой цикл
    requestAnimationFrame(gameLoop);
});

function gameLoop(timestamp) {
    const deltaTime = timestamp - GameState.lastFrameTime;
    GameState.lastFrameTime = timestamp;
    
    // Обновляем время суток (1 игровой час = 2 реальные минуты при speed=1.0)
    // 2 мин = 120 сек. 24 часа / 120 сек = 0.2 часа в секунду
    GameState.time += (deltaTime / 1000) * 0.2 * GameState.speed;
    if (GameState.time >= 24) GameState.time -= 24;
    
    // Синхронизируем глобальные переменные с кодом Google AI
    GAME_TIME = GameState.time;
    SEASON = GameState.season;
    
    // Вычисляем tint для времени суток (простая логика, можно усложнить)
    updateSkyTint();
    
    // Рендерим сцену через функцию Google AI
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");
    
    // Очищаем canvas перед рендером (если Google не делает clearRect)
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Вызываем renderScene из модуля Google
    if (typeof renderScene === 'function') {
        renderScene(ctx, canvas.width, canvas.height);
    } else {
        console.error("[CORE] renderScene not found! Check admin_zone_graphics.js");
    }
    
    // Рисуем UI поверх (временно, для отладки)
    drawDebugUI(ctx);
    
    requestAnimationFrame(gameLoop);
}

function updateSkyTint() {
    const t = GameState.time;
    let r = 255, g = 255, b = 255;
    
    if (t >= 6 && t < 8) {       // Утро
        r = 255; g = 220; b = 180;
    } else if (t >= 8 && t < 17) { // День
        r = 255; g = 255; b = 255;
    } else if (t >= 17 && t < 20) { // Вечер
        r = 255; g = 180; b = 120;
    } else {                      // Ночь
        r = 180; g = 190; b = 220;
    }
    
    GLOBAL_SKY_TINT = { r, g, b };
}

function drawDebugUI(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(10, 10, 220, 90);
    ctx.fillStyle = "#fff";
    ctx.font = "14px monospace";
    ctx.fillText(`TIME: ${GameState.time.toFixed(2)}h`, 20, 30);
    ctx.fillText(`SEASON: ${GameState.season}`, 20, 50);
    ctx.fillText(`SPEED: ${GameState.speed}x`, 20, 70);
    ctx.fillText(`[1-4] Season | [Space] Pause`, 20, 90);
    ctx.restore();
}

// Управление сезонами (для тестов)
window.addEventListener('keydown', (e) => {
    switch(e.key) {
        case '1': GameState.season = "spring"; break;
        case '2': GameState.season = "summer"; break;
        case '3': GameState.season = "autumn"; break;
        case '4': GameState.season = "winter"; break;
        case ' ': GameState.speed = GameState.speed > 0 ? 0 : 1.0; break;
    }
});
