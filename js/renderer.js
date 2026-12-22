// js/renderer.js
// Гиперреалистичный рендерер
// Версия 6.0 - Максимальная детализация через многослойные градиенты и тени

const Renderer = {
    canvas: null,
    ctx: null,
    staticCanvas: null,
    staticCtx: null,
    time: 0,
    particles: [],

    init: function() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        this.staticCanvas = document.createElement('canvas');
        this.staticCanvas.width = this.canvas.width;
        this.staticCanvas.height = this.canvas.height;
        this.staticCtx = this.staticCanvas.getContext('2d');
        
        this._renderStaticLayer();
        this._initParticles();
    },

    _renderStaticLayer: function() {
        const ctx = this.staticCtx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const horizonY = h * 0.4;

        // НЕБО (реалистичный градиент с атмосферной перспективой)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
        skyGrad.addColorStop(0, '#1a2a3a');
        skyGrad.addColorStop(0.3, '#2a3a4a');
        skyGrad.addColorStop(0.7, '#4a5a6a');
        skyGrad.addColorStop(1, '#6a7a8a');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, horizonY);

        // Облака (многослойные, объемные)
        this._drawRealisticCloud(ctx, 150, 80, 180);
        this._drawRealisticCloud(ctx, 500, 60, 220);
        this._drawRealisticCloud(ctx, 900, 100, 200);
        this._drawRealisticCloud(ctx, 1200, 70, 190);

        // АСФАЛЬТ (фотореалистичная текстура)
        const asphaltGrad = ctx.createLinearGradient(0, horizonY, 0, h);
        asphaltGrad.addColorStop(0, '#2a2a2a');
        asphaltGrad.addColorStop(0.2, '#252525');
        asphaltGrad.addColorStop(0.5, '#202020');
        asphaltGrad.addColorStop(0.8, '#1a1a1a');
        asphaltGrad.addColorStop(1, '#151515');
        ctx.fillStyle = asphaltGrad;
        ctx.fillRect(0, horizonY, w, h - horizonY);

        // Микротекстура асфальта (шум)
        for(let i = 0; i < 5000; i++) {
            const x = (i * 137.5) % w;
            const y = horizonY + (i * 97.3) % (h - horizonY);
            const brightness = 20 + (i % 30);
            ctx.fillStyle = `rgba(${brightness}, ${brightness}, ${brightness}, 0.4)`;
            ctx.fillRect(x, y, 1.5, 1.5);
        }

        // Камни и мелкие детали на асфальте
        for(let i = 0; i < 200; i++) {
            const x = (i * 231.7) % w;
            const y = horizonY + 50 + (i * 173.3) % (h - horizonY - 100);
            const size = 1 + (i % 3);
            ctx.fillStyle = `rgba(${40 + (i % 20)}, ${38 + (i % 18)}, ${35 + (i % 15)}, 0.6)`;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }

        // БОРДЮР (реалистичный бетон)
        const curbY = h - 60;
        const curbGrad = ctx.createLinearGradient(0, curbY, 0, curbY + 60);
        curbGrad.addColorStop(0, '#8a8a8a');
        curbGrad.addColorStop(0.1, '#7a7a7a');
        curbGrad.addColorStop(0.3, '#6a6a6a');
        curbGrad.addColorStop(0.7, '#5a5a5a');
        curbGrad.addColorStop(1, '#4a4a4a');
        ctx.fillStyle = curbGrad;
        ctx.fillRect(0, curbY, w, 60);
        
        // Верхняя кромка (светлая)
        ctx.fillStyle = '#9a9a9a';
        ctx.fillRect(0, curbY, w, 5);
        
        // Тень под кромкой
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(0, curbY + 5, w, 3);
        
        // Швы бордюра
        ctx.strokeStyle = '#3a3a3a';
        ctx.lineWidth = 2;
        for(let x = 0; x < w; x += 120) {
            ctx.beginPath();
            ctx.moveTo(x, curbY);
            ctx.lineTo(x, curbY + 60);
            ctx.stroke();
        }
        
        // Текстура бетона
        for(let i = 0; i < 300; i++) {
            const x = (i * 191.3) % w;
            const y = curbY + (i * 131.7) % 60;
            ctx.fillStyle = `rgba(0, 0, 0, ${0.1 + (i % 10) * 0.02})`;
            ctx.fillRect(x, y, 2, 2);
        }

        // ЛЮК (детализированный)
        this._drawRealisticManhole(ctx, w / 2, h / 2 + 120);

        // ТРЕЩИНЫ
        this._drawRealisticCracks(ctx);

        // ФОНАРИ (реалистичные)
        this._drawRealisticLamp(ctx, 250, horizonY + 30);
        this._drawRealisticLamp(ctx, 600, horizonY + 30);
        this._drawRealisticLamp(ctx, 950, horizonY + 30);
        this._drawRealisticLamp(ctx, 1250, horizonY + 30);

        // ФОНТАН (реалистичный мрамор)
        this._drawRealisticFountain(ctx, w / 2, h / 2 + 60);

        // ОГРАЖДЕНИЯ
        for(let i = 0; i < 5; i++) {
            this._drawRealisticCone(ctx, 100, horizonY + 100 + i * 110);
            this._drawRealisticBarrier(ctx, w - 100, horizonY + 100 + i * 110);
        }
    },

    _drawRealisticCloud: function(ctx, x, y, size) {
        // Многослойное облако с объемом
        const layers = 5;
        for(let i = 0; i < layers; i++) {
            const offset = i * 8;
            const alpha = 0.9 - i * 0.15;
            ctx.fillStyle = `rgba(220, 220, 220, ${alpha})`;
            ctx.beginPath();
            ctx.arc(x + offset, y + offset * 0.3, size * 0.5, 0, Math.PI * 2);
            ctx.arc(x + size * 0.4 + offset, y - size * 0.1 + offset * 0.3, size * 0.4, 0, Math.PI * 2);
            ctx.arc(x + size * 0.8 + offset, y + offset * 0.3, size * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Тень под облаком
        ctx.fillStyle = 'rgba(150, 150, 150, 0.4)';
        ctx.beginPath();
        ctx.arc(x, y + size * 0.15, size * 0.45, 0, Math.PI * 2);
        ctx.arc(x + size * 0.4, y + size * 0.25, size * 0.35, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawRealisticManhole: function(ctx, x, y) {
        const radius = 45;
        
        // Внешнее кольцо (бетон с текстурой)
        ctx.fillStyle = '#5a5a5a';
        ctx.beginPath();
        ctx.arc(x, y, radius + 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Металлическое кольцо (градиент)
        const metalGrad = ctx.createRadialGradient(x - 10, y - 10, 0, x, y, radius);
        metalGrad.addColorStop(0, '#6a6a6a');
        metalGrad.addColorStop(0.5, '#4a4a4a');
        metalGrad.addColorStop(1, '#2a2a2a');
        ctx.fillStyle = metalGrad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Внутренняя часть (темная)
        ctx.fillStyle = '#0a0a0a';
        ctx.beginPath();
        ctx.arc(x, y, radius - 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Решетка (детализированная)
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 3;
        for(let i = -30; i <= 30; i += 7) {
            const halfWidth = Math.sqrt((radius - 10) * (radius - 10) - i * i);
            if(halfWidth > 0) {
                ctx.beginPath();
                ctx.moveTo(x - halfWidth, y + i);
                ctx.lineTo(x + halfWidth, y + i);
                ctx.stroke();
            }
        }
        
        // Блик (реалистичный)
        const highlightGrad = ctx.createRadialGradient(x - 15, y - 15, 0, x - 15, y - 15, 20);
        highlightGrad.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        highlightGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = highlightGrad;
        ctx.beginPath();
        ctx.arc(x - 15, y - 15, 20, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawRealisticCracks: function(ctx) {
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        
        const cracks = [
            {x: 350, y: 450, segments: 12},
            {x: 950, y: 520, segments: 10},
            {x: 1150, y: 380, segments: 15}
        ];
        
        cracks.forEach(crack => {
            ctx.beginPath();
            ctx.moveTo(crack.x, crack.y);
            let cx = crack.x;
            let cy = crack.y;
            for(let i = 0; i < crack.segments; i++) {
                cx += 8 + (i % 4);
                cy += (i % 6) - 3;
                ctx.lineTo(cx, cy);
            }
            ctx.stroke();
            
            // Тень трещины
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(crack.x, crack.y + 1);
            cx = crack.x;
            cy = crack.y + 1;
            for(let i = 0; i < crack.segments; i++) {
                cx += 8 + (i % 4);
                cy += (i % 6) - 3;
                ctx.lineTo(cx, cy);
            }
            ctx.stroke();
            ctx.strokeStyle = '#0a0a0a';
            ctx.lineWidth = 2;
        });
    },

    _drawRealisticLamp: function(ctx, x, y) {
        const height = 180;
        
        // Тень (реалистичная, размытая)
        const shadowGrad = ctx.createRadialGradient(x, y + 10, 0, x, y + 10, 40);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.arc(x, y + 10, 40, 0, Math.PI * 2);
        ctx.fill();
        
        // Основание (металл)
        const baseGrad = ctx.createLinearGradient(x - 20, y - 10, x + 20, y + 10);
        baseGrad.addColorStop(0, '#3a3a3a');
        baseGrad.addColorStop(0.5, '#2a2a2a');
        baseGrad.addColorStop(1, '#1a1a1a');
        ctx.fillStyle = baseGrad;
        ctx.fillRect(x - 20, y - 10, 40, 20);
        
        // Столб (металлический градиент)
        const poleGrad = ctx.createLinearGradient(x - 6, 0, x + 6, 0);
        poleGrad.addColorStop(0, '#4a4a4a');
        poleGrad.addColorStop(0.3, '#3a3a3a');
        poleGrad.addColorStop(0.7, '#2a2a2a');
        poleGrad.addColorStop(1, '#1a1a1a');
        ctx.fillStyle = poleGrad;
        ctx.fillRect(x - 6, y - height, 12, height);
        
        // Изгиб сверху
        ctx.strokeStyle = '#3a3a3a';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(x + 25, y - height, 25, Math.PI, 0);
        ctx.stroke();
        
        // Плафон (детализированный)
        const lampGrad = ctx.createRadialGradient(x + 50, y - height - 5, 0, x + 50, y - height - 5, 20);
        lampGrad.addColorStop(0, '#5a5a5a');
        lampGrad.addColorStop(0.7, '#3a3a3a');
        lampGrad.addColorStop(1, '#1a1a1a');
        ctx.fillStyle = lampGrad;
        ctx.beginPath();
        ctx.arc(x + 50, y - height - 5, 20, 0, Math.PI * 2);
        ctx.fill();
        
        // Лампа (выключена)
        ctx.fillStyle = '#2a2a2a';
        ctx.beginPath();
        ctx.arc(x + 50, y - height - 5, 12, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawRealisticFountain: function(ctx, x, y) {
        // Тень под фонтаном (реалистичная)
        const shadowGrad = ctx.createRadialGradient(x, y + 20, 0, x, y + 20, 120);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(x, y + 20, 120, 40, 0, 0, Math.PI * 2);
        ctx.fill();

        // Нижняя чаша (мрамор с градиентом)
        const baseGrad = ctx.createLinearGradient(x - 100, y - 30, x + 100, y + 30);
        baseGrad.addColorStop(0, '#ffffff');
        baseGrad.addColorStop(0.3, '#f0f0f0');
        baseGrad.addColorStop(0.7, '#e0e0e0');
        baseGrad.addColorStop(1, '#d0d0d0');
        ctx.fillStyle = baseGrad;
        ctx.beginPath();
        ctx.ellipse(x, y, 100, 35, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Тень на нижней чаше (объем)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.beginPath();
        ctx.ellipse(x, y + 8, 100, 35, 0, 0, Math.PI);
        ctx.fill();

        // Вода в нижней чаше
        const waterGrad = ctx.createRadialGradient(x, y - 5, 0, x, y - 5, 80);
        waterGrad.addColorStop(0, '#5dade2');
        waterGrad.addColorStop(0.7, '#3498db');
        waterGrad.addColorStop(1, '#2980b9');
        ctx.fillStyle = waterGrad;
        ctx.beginPath();
        ctx.ellipse(x, y - 3, 85, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Блик на воде
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.ellipse(x - 25, y - 8, 35, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Центральная колонна (мрамор)
        const columnGrad = ctx.createLinearGradient(x - 20, y - 100, x + 20, y);
        columnGrad.addColorStop(0, '#ffffff');
        columnGrad.addColorStop(0.5, '#f0f0f0');
        columnGrad.addColorStop(1, '#d0d0d0');
        ctx.fillStyle = columnGrad;
        ctx.fillRect(x - 20, y - 100, 40, 100);
        
        // Тень на колонне
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.fillRect(x, y - 100, 20, 100);

        // Верхняя чаша
        const topGrad = ctx.createLinearGradient(x - 50, y - 110, x + 50, y - 90);
        topGrad.addColorStop(0, '#ffffff');
        topGrad.addColorStop(0.5, '#f0f0f0');
        topGrad.addColorStop(1, '#d0d0d0');
        ctx.fillStyle = topGrad;
        ctx.beginPath();
        ctx.ellipse(x, y - 100, 50, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.beginPath();
        ctx.ellipse(x, y - 95, 50, 18, 0, 0, Math.PI);
        ctx.fill();

        // Вода в верхней чаше
        ctx.fillStyle = '#3498db';
        ctx.beginPath();
        ctx.ellipse(x, y - 102, 45, 15, 0, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawRealisticCone: function(ctx, x, y) {
        // Тень
        const shadowGrad = ctx.createRadialGradient(x, y + 30, 0, x, y + 30, 30);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(x, y + 30, 30, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Основа конуса (градиент для объема)
        const coneGrad = ctx.createLinearGradient(x - 20, y - 40, x + 20, y + 30);
        coneGrad.addColorStop(0, '#ff9500');
        coneGrad.addColorStop(0.5, '#ff8c00');
        coneGrad.addColorStop(1, '#e67e00');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(x, y - 40);
        ctx.lineTo(x - 20, y + 30);
        ctx.lineTo(x + 20, y + 30);
        ctx.closePath();
        ctx.fill();
        
        // Белые полосы (с градиентом)
        const stripeGrad = ctx.createLinearGradient(x - 15, 0, x + 15, 0);
        stripeGrad.addColorStop(0, '#ffffff');
        stripeGrad.addColorStop(0.5, '#f0f0f0');
        stripeGrad.addColorStop(1, '#e0e0e0');
        ctx.fillStyle = stripeGrad;
        ctx.fillRect(x - 15, y - 15, 30, 8);
        ctx.fillRect(x - 18, y + 5, 36, 8);
        
        // Блик на конусе
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.moveTo(x - 8, y - 35);
        ctx.lineTo(x - 15, y + 25);
        ctx.lineTo(x - 8, y + 25);
        ctx.closePath();
        ctx.fill();
    },

    _drawRealisticBarrier: function(ctx, x, y) {
        // Тень
        const shadowGrad = ctx.createRadialGradient(x, y + 30, 0, x, y + 30, 50);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(x, y + 30, 50, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Основа барьера (красный с градиентом)
        const barrierGrad = ctx.createLinearGradient(x - 35, y - 25, x + 35, y + 25);
        barrierGrad.addColorStop(0, '#ff4444');
        barrierGrad.addColorStop(0.5, '#e74c3c');
        barrierGrad.addColorStop(1, '#c0392b');
        ctx.fillStyle = barrierGrad;
        ctx.fillRect(x - 35, y - 25, 70, 50);
        
        // Белая полоса
        const stripeGrad = ctx.createLinearGradient(x - 35, y - 8, x + 35, y + 8);
        stripeGrad.addColorStop(0, '#ffffff');
        stripeGrad.addColorStop(0.5, '#f0f0f0');
        stripeGrad.addColorStop(1, '#e0e0e0');
        ctx.fillStyle = stripeGrad;
        ctx.fillRect(x - 35, y - 8, 70, 16);
        
        // Ножки (металл)
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(x - 25, y + 25, 10, 15);
        ctx.fillRect(x + 15, y + 25, 10, 15);
        
        // Блик
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(x - 30, y - 20, 15, 40);
    },

    _initParticles: function() {
        for(let i = 0; i < 400; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                speed: 1 + Math.random() * 3,
                size: 1 + Math.random() * 3,
                opacity: 0.3 + Math.random() * 0.7
            });
        }
    },

    render: function(deltaTime) {
        const ctx = this.ctx;
        this.time += deltaTime;
        
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.drawImage(this.staticCanvas, 0, 0);
        
        // Анимация воды
        this._animateFountainWater(ctx, this.canvas.width / 2, this.canvas.height / 2 - 40);
        
        // Погода
        this._drawWeatherParticles(deltaTime);
        
        // Ночь
        if(TimeManager.isNight()) {
            ctx.fillStyle = 'rgba(0, 0, 30, 0.4)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    },

    _animateFountainWater: function(ctx, x, y) {
        const t = this.time * 0.004;
        
        for(let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2 + t;
            const distance = 25 + Math.sin(t * 2 + i) * 10;
            
            const waterX = x + Math.cos(angle) * distance;
            const waterY = y - 15 - Math.abs(Math.sin(t * 3 + i)) * 30;
            
            ctx.fillStyle = `rgba(135, 206, 235, ${0.7 + Math.sin(t + i) * 0.3})`;
            ctx.beginPath();
            ctx.arc(waterX, waterY, 3.5, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    _drawWeatherParticles: function(deltaTime) {
        const ctx = this.ctx;
        const weather = TimeManager.getCurrentWeather();
        
        if(weather === 'clear' || weather === 'cloudy') return;
        
        this.particles.forEach(p => {
            if(weather === 'snow') {
                p.y += p.speed * 0.6;
                p.x += Math.sin(p.y * 0.01) * 0.6;
                ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            } else if(weather === 'rain' || weather === 'storm') {
                p.y += p.speed * 4;
                p.x += 3;
                ctx.strokeStyle = `rgba(150, 200, 255, ${p.opacity})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x + 4, p.y + 20);
                ctx.stroke();
            }
            
            if(p.y > this.canvas.height) {
                p.y = 0;
                p.x = Math.random() * this.canvas.width;
            }
            if(p.x > this.canvas.width) p.x = 0;
        });
        
        if(weather === 'fog') {
            ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
};

if(typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
