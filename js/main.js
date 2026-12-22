// js/main.js
// Главный игровой цикл Vladivostok Online Beta v0.1

const Game = {
    // Состояние игры
    isRunning: false,
    lastFrameTime: 0,
    
    // Инициализация всех систем
    init: function() {
        console.log('[Vladivostok Online] Инициализация...');
        console.log('[Vladivostok Online] Разрешение: ' + GameConfig.viewport.width + 'x' + GameConfig.viewport.height);
        console.log('[Vladivostok Online] Стартовая дата: ' + GameConfig.time.startDate.toLocaleString('ru-RU'));
        
        // Инициализация менеджера времени
        TimeManager.init();
        console.log('[Vladivostok Online] TimeManager запущен. Текущее игровое время: ' + 
                    TimeManager.getFormattedTime() + ' ' + TimeManager.getFormattedDate());
        
        // Инициализация рендерера
        Renderer.init();
        console.log('[Vladivostok Online] Renderer инициализирован');
        
        // Запуск игрового цикла
        this.isRunning = true;
        this.lastFrameTime = performance.now();
        requestAnimationFrame(this.loop.bind(this));
        
        console.log('[Vladivostok Online] Игра запущена!');
        console.log('[Vladivostok Online] Сезон: ' + TimeManager.getSeasonName());
        console.log('[Vladivostok Online] Погода: ' + TimeManager.getCurrentWeather());
    },
    
    // Главный цикл (вызывается каждый кадр ~60 раз в секунду)
    loop: function(currentTime) {
        if (!this.isRunning) return;
        
        // Расчет deltaTime (время между кадрами в миллисекундах)
        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;
        
        // Ограничение deltaTime, чтобы избежать "прыжков" при переключении вкладки
        const safeDeltaTime = Math.min(deltaTime, 100);
        
        // Обновление логики
        this.update(safeDeltaTime);
        
        // Отрисовка кадра
        this.render(safeDeltaTime);
        
        // Запрос следующего кадра
        requestAnimationFrame(this.loop.bind(this));
    },
    
    // Обновление игровой логики
    update: function(deltaTime) {
        // Обновление времени, погоды, сезонов
        TimeManager.update(deltaTime);
        
        // В будущем здесь будут:
        // - обновление персонажа (Player.update)
        // - обновление NPC (NPCManager.update)
        // - обновление транспорта (VehicleManager.update)
        // - обновление камеры (Camera.update)
        // - обработка сетевого взаимодействия (Network.update)
    },
    
    // Отрисовка кадра
    render: function(deltaTime) {
        // Рендер локации (небо, асфальт, фонтан, ограждения, фонари, погода)
        Renderer.render(deltaTime);
        
        // В будущем здесь будут:
        // - отрисовка персонажа (Player.render)
        // - отрисовка NPC (NPCManager.render)
        // - отрисовка транспорта (VehicleManager.render)
        // - отрисовка HUD (HUD.render)
        // - отрисовка интерфейсов (UI.render)
    },
    
    // Остановка игры (на будущее)
    stop: function() {
        this.isRunning = false;
        console.log('[Vladivostok Online] Игра остановлена');
    }
};

// Запуск игры после полной загрузки страницы
window.addEventListener('load', function() {
    Game.init();
});

// Экспорт для отладки в консоли браузера
if (typeof window !== 'undefined') {
    window.Game = Game;
    window.TimeManager = TimeManager;
    window.Renderer = Renderer;
    window.GameConfig = GameConfig;
}
