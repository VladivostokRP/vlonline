// js/upgrade_v2.js
// Комплексный апгрейд: z-index, анимации, боты-форма, /botset с перетаскиванием

(function() {
    'use strict';

    // ===== 1. Z-INDEX: ПЕРСОНАЖ ЗА РАДИАЛЬНЫМ МЕНЮ =====
    // Перехватываем рендер: сначала игрок, потом меню поверх
    const waitZIndex = () => {
        if (typeof Renderer === 'undefined' || !Renderer.render || typeof RadialMenu === 'undefined') {
            setTimeout(waitZIndex, 30);
            return;
        }
        const origRender = Renderer.render.bind(Renderer);
        Renderer.render = function(deltaTime) {
            origRender(deltaTime);
            const ctx = this.ctx;
            if (!ctx) return;
            // Сначала рисуем игрока
            if (typeof PlayerManager !== 'undefined' && PlayerManager.drawPlayer) {
                PlayerManager.drawPlayer(ctx);
            }
            // Потом ботов (они тоже могут быть за меню)
            if (typeof BotManager !== 'undefined' && Array.isArray(BotManager.bots)) {
                const sorted = [...BotManager.bots].sort((a, b) => a.y - b.y);
                sorted.forEach(bot => {
                    if (typeof BotManager.drawSingleBot === 'function') {
                        BotManager.drawSingleBot(ctx, bot);
                    }
                });
            }
            // Потом машины
            if (typeof VehicleManager !== 'undefined' && VehicleManager.renderPlacementOverlay) {
                VehicleManager.renderPlacementOverlay(ctx);
            }
            // Потом HUD
            if (typeof HudManager !== 'undefined' && HudManager.render) {
                HudManager.render(ctx, deltaTime);
            }
            // И только в самом конце — радиальное меню (поверх всего)
            if (typeof RadialMenu !== 'undefined' && RadialMenu.render) {
                RadialMenu.render(ctx);
            }
        };
        console.log('[Upgrade v2] Z-index исправлен: меню поверх игрока');
    };
    waitZIndex();

    // ===== 2. ПОЛНОЦЕННАЯ СИСТЕМА АНИМАЦИЙ =====
    window.AnimationSystem = {
        active: null,
        catalog: {
            idle: { name: 'Стойка смирно', duration: 0, loop: true },
            dance: { name: 'Танец', duration: 8.0, loop: false },
            lie: { name: 'Лежать', duration: 0, loop: true },
            sleep: { name: 'Спать', duration: 0, loop: true },
            sit: { name: 'Сидеть', duration: 0, loop: true },
            salute: { name: 'Воинское приветствие', duration: 1.5, loop: false },
            wave: { name: 'Помахать рукой', duration: 1.2, loop: false },
            clap: { name: 'Хлопать', duration: 2.0, loop: false },
            think: { name: 'Задуматься', duration: 2.5, loop: false },
            point: { name: 'Указать', duration: 1.0, loop: false },
            surrender: { name: 'Руки вверх', duration: 0, loop: true },
            handshake: { name: 'Рукопожатие', duration: 1.6, loop: false, needsTarget: true },
            kiss: { name: 'Поцеловать', duration: 2.4, loop: false, needsTarget: true },
            kpc: { name: 'КПК', duration: 2.2, loop: false },
            show_doc: { name: 'Показать документ', duration: 1.8, loop: false },
            frisk: { name: 'Обыск', duration: 3.5, loop: false, needsTarget: true },
            handcuff: { name: 'Надеть наручники', duration: 2.0, loop: false, needsTarget: true }
        },

        init() {
            this._hookPlayer();
            this._hookRadial();
            this._hookCommands();
            this._hookGameLoop();
            console.log('[AnimationSystem] Инициализирован. Анимаций: ' + Object.keys(this.catalog).length);
        },

        _hookPlayer() {
            const wait = () => {
                if (typeof PlayerManager === 'undefined') { setTimeout(wait, 30); return; }
                PlayerManager.playAnimation = (id, target) => this.start(id, target);
                PlayerManager.stopAnimation = () => this.stop();
            };
            wait();
        },

        _hookRadial() {
            const wait = () => {
                if (typeof RadialMenu === 'undefined' || !RadialMenu._get
