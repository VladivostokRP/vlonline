// js/renderer.js
// Рендерер тестовой локации админов
// Версия 5.0 - Максимальная детализация, clean vector style

const Renderer = {
    canvas: null,
    ctx: null,
    
    // Кэш статики
    staticCanvas: null,
    staticCtx: null,
    
    // Анимация
    time: 0,
    
    // Частицы
    particles: [],
    maxParticles: 300,

    init: function() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.staticCanvas = document.createElement('canvas');
        this.staticCanvas.width = this.canvas.width;
        this.staticCanvas.height = this.canvas.height;
        this.staticCtx = this.staticCanvas.getContext('2d');
        
        this._renderStaticLayer();
        this._initParticles();
        
        console.log('[Renderer v5.0] Тестовая локация инициализирована');
    },

    _renderStaticLayer: function() {
        const ctx = this.staticCtx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const horizonY = h * 0.35; // Линия горизонта (небо/земля)

        // 1. НЕБО (детализированный градиент)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
        skyGrad.addColorStop(0, '#1E3C72');
        skyGrad.addColorStop(0.5, '#2A5298');
        skyGrad.addColorStop(1, '#7E8BA3');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, horizonY);

        // Облака (детализированные, многослойные)
        this._drawClouds(ctx, 100, 80, 120);
        this._drawClouds(ctx, 400, 60, 100);
        this._drawClouds(ctx, 800, 100, 140);
        this._drawClouds(ctx, 1100, 70, 110);

        // 2. АСФАЛЬТ (основная поверхность)
        const asphaltGrad = ctx.createLinearGradient(0, horizonY, 0, h);
        asphaltGrad.addColorStop(0, '#3A3A3A');
        asphaltGrad.addColorStop(0.3, '#2E2E2E');
        asphaltGrad.addColorStop(0.7, '#252525');
        asphaltGrad.addColorStop(1, '#1C1C1C');
        ctx.fillStyle = asphaltGrad;
        ctx.fillRect(0, horizonY, w, h - horizonY);

        // Текстура асфальта (мелкие точки)
        for(let i = 0; i < 2000; i++) {
            const x = (i * 137) % w;
            const y = horizonY + (i * 97) % (h - horizonY);
            const brightness = 30 + (i % 25);
            ctx.fillStyle = `rgba(${brightness}, ${brightness}, ${brightness}, 0.5)`;
            ctx.fillRect(x, y, 1, 1);
        }

        // 3. БОРДЮР (снизу)
        const curbY = h - 50;
        const curbGrad = ctx.createLinearGradient(0, curbY, 0, curbY + 50);
        curbGrad.addColorStop(0, '#6B6B6B');
        curbGrad.addColorStop(0.3, '#5A5A5A');
        curbGrad.addColorStop(0.7, '#4A4A4A');
        curbGrad.addColorStop(1, '#3A3A3A');
        ctx.fillStyle = curbGrad;
        ctx.fillRect(0, curbY, w, 50);
        
        // Верхняя кромка бордюра
        ctx.fillStyle = '#7A7A7A';
        ctx.fillRect(0, curbY, w, 4);
        
        // Швы бордюра
        ctx.strokeStyle = '#2A2A2A';
        ctx.lineWidth = 2;
        for(let x = 0; x < w; x += 100) {
            ctx.beginPath();
            ctx.moveTo(x, curbY);
            ctx.lineTo(x, curbY + 50);
            ctx.stroke();
        }

        // 4. ЛЮК (детализированный)
        this._drawManhole(ctx, w / 2, h / 2 + 100);

        // 5. ТРЕЩИНЫ (мелкие)
        this._drawCracks(ctx);

        // 6. ФОНАРИ (4 штуки, современные)
        this._drawStreetLamp(ctx, 200, horizonY + 20);
        this._drawStreetLamp(ctx, 550, horizonY + 20);
        this._drawStreetLamp(ctx, 900, horizonY + 20);
        this._drawStreetLamp(ctx, 1200, horizonY + 20);

        // 7. ФОНТАН (по центру, детализированный)
        this._drawFountain(ctx, w / 2, h / 2 + 50);

        // 8. ОГРАЖДЕНИЯ (конусы слева, барьеры справа)
        for(let i = 0; i < 5; i++) {
            this._drawCone(ctx, 80, horizonY + 80 + i * 100);
            this._drawBarrier(ctx, w - 80, horizonY + 80 + i * 100);
        }

        // Цепочки между конусами
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 5]);
        ctx.beginPath();
        ctx.moveTo(80, horizonY + 80);
        ctx.lineTo(80, horizonY + 480);
        ctx.stroke();
        ctx.setLineDash([]);
    },

    _drawClouds: function(ctx, x, y, size) {
        // Многослойные облака для объема
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        ctx.arc(x + size * 0.4, y - size * 0.1, size * 0.4, 0, Math.PI * 2);
        ctx.arc(x + size * 0.8, y, size * 0.5, 0, Math.PI * 2);
        ctx.arc(x + size * 0.4, y + size * 0.1, size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Тень под облаком
        ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
        ctx.beginPath();
        ctx.arc(x, y + size * 0.1, size * 0.45, 0, Math.PI * 2);
        ctx.arc(x + size * 0.4, y + size * 0.2, size * 0.35, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawManhole: function(ctx, x, y) {
        const radius = 40;
        
        // Внешнее кольцо (бетон)
        ctx.fillStyle = '#4A4A4A';
        ctx.beginPath();
        ctx.arc(x, y, radius + 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Металлическое кольцо
        const metalGrad = ctx.createRadialGradient(x, y, radius - 5, x, y, radius);
        metalGrad.addColorStop(0, '#5A5A5A');
        metalGrad.addColorStop(1, '#3A3A3A');
        ctx.fillStyle = metalGrad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Внутренняя часть
        ctx.fillStyle = '#1A1A1A';
        ctx.beginPath();
        ctx.arc(x, y, radius - 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Решетка (горизонтальные линии)
        ctx.strokeStyle = '#2A2A2A';
        ctx.lineWidth = 3;
        for(let i = -25; i <= 25; i += 8) {
            const halfWidth = Math.sqrt(radius * radius - i * i) - 10;
            if(halfWidth > 0) {
                ctx.beginPath();
                ctx.moveTo(x - halfWidth, y + i);
                ctx.lineTo(x + halfWidth, y + i);
                ctx.stroke();
            }
        }
        
        // Блик
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.beginPath();
        ctx.arc(x - 15, y - 15, 12, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawCracks: function(ctx) {
        ctx.strokeStyle = '#1A1A1A';
        ctx.lineWidth = 1.5;
        
        const cracks = [
            {x: 300, y: 400, length: 60},
            {x: 900, y: 500, length: 50},
            {x: 1100, y: 350, length: 70}
        ];
        
        cracks.forEach(crack => {
            ctx.beginPath();
            ctx.moveTo(crack.x, crack.y);
            let cx = crack.x;
            let cy = crack.y;
            for(let i = 0; i < crack.length; i += 10) {
                cx += 10 + (i % 3);
                cy += (i % 5) - 2;
                ctx.lineTo(cx, cy);
            }
            ctx.stroke();
        });
    },

    _drawStreetLamp: function(ctx, x, y) {
        const height = 150;
        
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x, y + 5, 25, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Основание
        ctx.fillStyle = '#2C3E50';
        ctx.fillRect(x - 15, y - 10, 30, 10);
        
        // Столб
        const poleGrad = ctx.createLinearGradient(x - 5, 0, x + 5, 0);
        poleGrad.addColorStop(0, '#34495E');
        poleGrad.addColorStop(0.5, '#2C3E50');
        poleGrad.addColorStop(1, '#1A252F');
        ctx.fillStyle = poleGrad;
        ctx.fillRect(x - 5, y - height, 10, height);
        
        // Изгиб сверху
        ctx.strokeStyle = '#2C3E50';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(x + 20, y - height, 20, Math.PI, 0);
        ctx.stroke();
        
        // Плафон
        ctx.fillStyle = '#1A252F';
        ctx.beginPath();
        ctx.arc(x + 40, y - height, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Лампа (выключена днем)
        ctx.fillStyle = '#7F8C8D';
        ctx.beginPath();
        ctx.arc(x + 40, y - height, 10, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawFountain: function(ctx, x, y) {
        // Тень под фонтаном
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        ctx.ellipse(x, y + 15, 100, 30, 0, 0, Math.PI * 2);
        ctx.fill();

        // Нижняя чаша (основание)
        const baseGrad = ctx.createLinearGradient(x - 80, y - 20, x + 80, y + 20);
        baseGrad.addColorStop(0, '#FFFFFF');
        baseGrad.addColorStop(0.5, '#ECF0F1');
        baseGrad.addColorStop(1, '#BDC3C7');
        ctx.fillStyle = baseGrad;
        ctx.beginPath();
        ctx.ellipse(x, y, 80, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Тень на нижней чаше (объем)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.beginPath();
        ctx.ellipse(x, y + 5, 80, 30, 0, 0, Math.PI);
        ctx.fill();

        // Вода в нижней чаше
        ctx.fillStyle = '#3498DB';
        ctx.beginPath();
        ctx.ellipse(x, y - 2, 70, 25, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Блик на воде
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x - 20, y - 5, 30, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Центральная колонна
        const columnGrad = ctx.createLinearGradient(x - 15, y - 80, x + 15, y);
        columnGrad.addColorStop(0, '#FFFFFF');
        columnGrad.addColorStop(0.5, '#ECF0F1');
        columnGrad.addColorStop(1, '#BDC3C7');
        ctx.fillStyle = columnGrad;
        ctx.fillRect(x - 15, y - 80, 30, 80);
        
        // Тень на колонне
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(x, y - 80, 15, 80);

        // Верхняя чаша
        const topGrad = ctx.createLinearGradient(x - 40, y - 90, x + 40, y - 70);
        topGrad.addColorStop(0, '#FFFFFF');
        topGrad.addColorStop(0.5, '#ECF0F1');
        topGrad.addColorStop(1, '#BDC3C7');
        ctx.fillStyle = topGrad;
        ctx.beginPath();
        ctx.ellipse(x, y - 80, 40, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.beginPath();
        ctx.ellipse(x, y - 75, 40, 15, 0, 0, Math.PI);
        ctx.fill();

        // Вода в верхней чаше
        ctx.fillStyle = '#3498DB';
        ctx.beginPath();
        ctx.ellipse(x, y - 82, 35, 12, 0, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawCone: function(ctx, x, y) {
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x, y + 25, 20, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Основа конуса
        const coneGrad = ctx.createLinearGradient(x - 15, y - 30, x + 15, y + 20);
        coneGrad.addColorStop(0, '#FF8C00');
        coneGrad.addColorStop(1, '#E67E22');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(x, y - 30);
        ctx.lineTo(x - 15, y + 20);
        ctx.lineTo(x + 15, y + 20);
        ctx.closePath();
        ctx.fill();
        
        // Белые полосы
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 12, y - 10, 24, 6);
        ctx.fillRect(x - 14, y + 5, 28, 6);
        
        // Блик
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.moveTo(x - 5, y - 25);
        ctx.lineTo(x - 10, y + 15);
        ctx.lineTo(x - 5, y + 15);
        ctx.closePath();
        ctx.fill();
    },

    _drawBarrier: function(ctx, x, y) {
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(x - 30, y + 20, 60, 10);
        
        // Основа барьера
        ctx.fillStyle = '#E74C3C';
        ctx.fillRect(x - 25, y - 20, 50, 40);
        
        // Белые полосы
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 25, y - 5, 50, 10);
        
        // Ножки
        ctx.fillStyle = '#2C3E50';
        ctx.fillRect(x - 20, y + 20, 8, 12);
        ctx.fillRect(x + 12, y + 20, 8, 12);
        
        // Блик
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(x - 20, y - 15, 10, 30);
    },

    _initParticles: function() {
        for(let i = 0; i < this.maxParticles; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                speed: 1 + Math.random() * 2,
                size: 1 + Math.random() * 2,
                opacity: 0.5 + Math.random() * 0.5
            });
        }
    },

    render: function(deltaTime) {
        const ctx = this.ctx;
        this.time += deltaTime;
        
        // Очистка
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Статичный слой
        ctx.drawImage(this.staticCanvas, 0, 0);
        
        // Анимация воды фонтана
        this._animateFountainWater(ctx, this.canvas.width / 2, this.canvas.height / 2 - 30);
        
        // Частицы погоды
        this._drawWeatherParticles(deltaTime);
        
        // Освещение (ночь)
        if(TimeManager.isNight()) {
            ctx.fillStyle = 'rgba(0, 0, 30, 0.3)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    },

    _animateFountainWater: function(ctx, x, y) {
        const t = this.time * 0.003;
        
        // Струи воды
        for(let i = 0; i < 16; i++) {
            const angle = (i / 16) * Math.PI * 2 + t;
            const distance = 20 + Math.sin(t * 2 + i) * 8;
            
            const waterX = x + Math.cos(angle) * distance;
            const waterY = y - 10 - Math.abs(Math.sin(t * 3 + i)) * 25;
            
            ctx.fillStyle = `rgba(135, 206, 235, ${0.8 + Math.sin(t + i) * 0.2})`;
            ctx.beginPath();
            ctx.arc(waterX, waterY, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    _drawWeatherParticles: function(deltaTime) {
        const ctx = this.ctx;
        const weather = TimeManager.getCurrentWeather();
        
        if(weather === 'clear' || weather === 'cloudy') return;
        
        this.particles.forEach(p => {
            if(weather === 'snow') {
                p.y += p.speed * 0.5;
                p.x += Math.sin(p.y * 0.01) * 0.5;
                ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            } else if(weather === 'rain' || weather === 'storm') {
                p.y += p.speed * 3;
                p.x += 2;
                ctx.strokeStyle = `rgba(150, 200, 255, ${p.opacity})`;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x + 3, p.y + 15);
                ctx.stroke();
            }
            
            if(p.y > this.canvas.height) {
                p.y = 0;
                p.x = Math.random() * this.canvas.width;
            }
            if(p.x > this.canvas.width) p.x = 0;
        });
        
        if(weather === 'fog') {
            ctx.fillStyle = 'rgba(200, 200, 200, 0.4)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
};

if(typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
