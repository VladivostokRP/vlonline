const Game = {
    isRunning: false,
    lastFrameTime: 0,
    rafId: null,

    init() {
        TimeManager.init();
        Renderer.init();

        this.isRunning = true;
        this.lastFrameTime = performance.now();

        console.log('[Vladivostok Online Beta v0.1] Локация загружена.');
        console.log('[Консоль] Команды: cmd("/time 23:00"), cmd("/weather rain") или time("23:00"), weather("rain")');

        this.rafId = requestAnimationFrame((now) => this.loop(now));
    },

    loop(currentTime) {
        if (!this.isRunning) {
            return;
        }

        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;

        this.update(deltaTime);
        this.render(deltaTime);

        this.rafId = requestAnimationFrame((now) => this.loop(now));
    },

    update(deltaTime) {
        TimeManager.update(deltaTime);
    },

    render(deltaTime) {
        Renderer.render(deltaTime);
    },

    stop() {
        this.isRunning = false;
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }
};

window.addEventListener('DOMContentLoaded', () => {
    Game.init();
});
