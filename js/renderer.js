// js/renderer.js
// ФИНАЛЬНАЯ ВЕРСИЯ - Максимальный реализм
// Версия 7.0

const Renderer = {
    canvas: null,
    ctx: null,
    staticCanvas: null,
    staticCtx: null,
    time: 0,
    particles: [],
    
    // Шум Перлина для текстур
    noise: function(x, y) {
        const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        return n - Math.floor(n);
    },

    init: function() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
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
        const horizonY = h * 0.45;

        // НЕБО (реалистичное с атмосферой)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
        skyGrad.addColorStop(0, '#0a1628');
        skyGrad.addColorStop(0.2, '#1a2d4a');
        skyGrad.addColorStop(0.5, '#2d4a6e');
        skyGrad.addColorStop(0.8, '#4a6a8e');
        skyGrad.addColorStop(1, '#6a8aae');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, horizonY);

        // Облака (реалистичные, многослойные)
        for(let i = 0; i < 6; i++) {
            this._drawRealisticCloud(ctx, 100 + i * 220, 50 + (i % 3) * 40, 150 + (i % 2) * 50);
        }

        // АСФАЛЬТ (реалистичная текстура с шумом)
        const asphaltGrad = ctx.createLinearGradient(0, horizonY, 0, h);
        asphaltGrad.addColorStop(0, '#1a1a1a');
        asphaltGrad.addColorStop(0.3, '#151515');
        asphaltGrad.addColorStop(0.7, '#101010');
        asphaltGrad.addColorStop(1, '#0a0a0a');
        ctx.fillStyle = asphaltGrad;
        ctx.fillRect(0, horizonY, w, h - horizonY);

        // Шум асфальта (детализированный)
        const imageData = ctx.getImageData(0, horizonY, w, h - horizonY);
        const data = imageData.data;
        for(let i = 0; i < data.length; i += 4) {
            const noise = this.noise(i * 0.01, i * 0.01) * 20;
            data[i] = Math.max(0, Math.min(255, data[i] + noise - 10));
            data[i+1] = Math.max(0, Math.min(255, data[i+1] + noise - 10));
            data[i+2] = Math.max(0, Math.min(255, data[i+2] + noise - 10));
        }
        ctx.putImageData(imageData, 0, horizonY);

        // БОРДЮР (реалистичный бетон)
        const curbY = h - 70;
        const curbGrad = ctx.createLinearGradient(0, curbY, 0, curbY + 70);
        curbGrad.addColorStop(0, '#9a9a9a');
        curbGrad.addColorStop(0.1, '#8a8a8a');
        curbGrad.addColorStop(0.3, '#7a7a7a');
        curbGrad.addColorStop(0.6, '#6a6a6a');
        curbGrad.addColorStop(1, '#5a5a5a');
        ctx.fillStyle = curbGrad;
        ctx.fillRect(0, curbY, w, 70);
        
        // Верхняя кромка
        ctx.fillStyle = '#aaaaaa';
        ctx.fillRect(0, curbY, w, 6);
        
        // Тень под кромкой
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fillRect(0, curbY + 6, w, 4);
        
        // Швы
        ctx.strokeStyle = '#3a3a3a';
        ctx.lineWidth = 2;
        for(let x = 0; x < w; x += 100) {
            ctx.beginPath();
            ctx.moveTo(x, curbY);
            ctx.lineTo(x, curbY + 70);
            ctx.stroke();
        }

        // ЛЮК (детализированный)
        this._drawManhole(ctx, w / 2, h / 2 + 150);

        // ФОНАРИ (реалистичные)
        this._drawLamp(ctx, 200, horizonY + 40);
        this._drawLamp(ctx, 550, horizonY + 40);
        this._drawLamp(ctx, 900, horizonY + 40);
        this._drawLamp(ctx, 1200, horizonY + 40);

        // ФОНТАН (реалистичный мрамор)
        this._drawFountain(ctx, w / 2, h / 2 + 80);

        // ОГРАЖДЕНИЯ
        for(let i = 0; i < 5; i++) {
            this._drawCone(ctx, 90, horizonY + 120 + i * 100);
            this._drawBarrier(ctx, w - 90, horizonY + 120 + i * 100);
        }
    },

    _drawRealisticCloud: function(ctx, x, y, size) {
        // Многослойное облако
        for(let layer = 0; layer < 4; layer++) {
            const offset = layer * 5;
            const alpha = 0.95 - layer * 0.2;
            ctx.fillStyle = `rgba(240, 240, 240, ${alpha})`;
            ctx.beginPath();
            ctx.arc(x + offset, y + offset * 0.5, size * 0.5, 0, Math.PI * 2);
            ctx.arc(x + size * 0.4 + offset, y - size * 0.15 + offset * 0.5, size * 0.45, 0, Math.PI * 2);
            ctx.arc(x + size * 0.8 + offset, y + offset * 0.5, size * 0.5, 0, Math.PI * 2);
            ctx.arc(x + size * 0.4 + offset, y + size * 0.1 + offset * 0.5, size * 0.4, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    _drawManhole: function(ctx, x, y) {
        const radius = 50;
        
        // Внешнее кольцо
        ctx.fillStyle = '#4a4a4a';
        ctx.beginPath();
        ctx.arc(x, y, radius + 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Металлическое кольцо с градиентом
        const metalGrad = ctx.createRadialGradient(x - 15, y - 15, 0, x, y, radius);
        metalGrad.addColorStop(0, '#6a6a6a');
        metalGrad.addColorStop(0.3, '#5a5a5a');
        metalGrad.addColorStop(0.7, '#3a3a3a');
        metalGrad.addColorStop(1, '#2a2a2a');
        ctx.fillStyle = metalGrad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Внутренняя часть
        ctx.fillStyle = '#0a0a0a';
        ctx.beginPath();
        ctx.arc(x, y, radius - 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Решетка
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 4;
        for(let i = -35; i <= 35; i += 8) {
            const halfWidth = Math.sqrt((radius - 12) * (radius - 12) - i * i);
            if(halfWidth > 0) {
                ctx.beginPath();
                ctx.moveTo(x - halfWidth, y + i);
                ctx.lineTo(x + halfWidth, y + i);
                ctx.stroke();
            }
        }
        
        // Блик
        const highlightGrad = ctx.createRadialGradient(x - 20, y - 20, 0, x - 20, y - 20, 25);
        highlightGrad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        highlightGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = highlightGrad;
        ctx.beginPath();
        ctx.arc(x - 20, y - 20, 25, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawLamp: function(ctx, x, y) {
        const height = 200;
        
        // Тень
        const shadowGrad = ctx.createRadialGradient(x, y + 15, 0, x, y + 15, 50);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.arc(x, y + 15, 50, 0, Math.PI * 2);
        ctx.fill();
        
        // Основание
        const baseGrad = ctx.createLinearGradient(x - 25, y - 15, x + 25, y + 15);
        baseGrad.addColorStop(0, '#4a4a4a');
        baseGrad.addColorStop(0.5, '#3a3a3a');
        baseGrad.addColorStop(1, '#2a2a2a');
        ctx.fillStyle = baseGrad;
        ctx.fillRect(x - 25, y - 15, 50, 30);
        
        // Столб с градиентом
        const poleGrad = ctx.createLinearGradient(x - 8, 0, x + 8, 0);
        poleGrad.addColorStop(0, '#5a5a5a');
        poleGrad.addColorStop(0.3, '#4a4a4a');
        poleGrad.addColorStop(0.7, '#3a3a3a');
        poleGrad.addColorStop(1, '#2a2a2a');
        ctx.fillStyle = poleGrad;
        ctx.fillRect(x - 8, y - height, 16, height);
        
        // Изгиб
        ctx.strokeStyle = '#4a4a4a';
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(x + 30, y - height, 30, Math.PI, 0);
        ctx.stroke();
        
        // Плафон
        const lampGrad = ctx.createRadialGradient(x + 60, y - height - 10, 0, x + 60, y - height - 10, 25);
        lampGrad.addColorStop(0, '#6a6a6a');
        lampGrad.addColorStop(0.7, '#4a4a4a');
        lampGrad.addColorStop(1, '#2a2a2a');
        ctx.fillStyle = lampGrad;
        ctx.beginPath();
        ctx.arc(x + 60, y - height - 10, 25, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawFountain: function(ctx, x, y) {
        // Тень
        const shadowGrad = ctx.createRadialGradient(x, y + 25, 0, x, y + 25, 140);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(x, y + 25, 140, 50, 0, 0, Math.PI * 2);
        ctx.fill();

        // Нижняя чаша (мрамор)
        const baseGrad = ctx.createLinearGradient(x - 120, y - 40, x + 120, y + 40);
        baseGrad.addColorStop(0, '#ffffff');
        baseGrad.addColorStop(0.2, '#f5f5f5');
        baseGrad.addColorStop(0.5, '#e8e8e8');
        baseGrad.addColorStop(0.8, '#d8d8d8');
        baseGrad.addColorStop(1, '#c8c8c8');
        ctx.fillStyle = baseGrad;
        ctx.beginPath();
        ctx.ellipse(x, y, 120, 45, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Тень на чаше
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(x, y + 10, 120, 45, 0, 0, Math.PI);
        ctx.fill();

        // Вода в чаше
        const waterGrad = ctx.createRadialGradient(x, y - 5, 0, x, y - 5, 100);
        waterGrad.addColorStop(0, '#7ec8e3');
        waterGrad.addColorStop(0.5, '#5dade2');
        waterGrad.addColorStop(1, '#3498db');
        ctx.fillStyle = waterGrad;
        ctx.beginPath();
        ctx.ellipse(x, y - 5, 105, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Блик на воде
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.ellipse(x - 30, y - 10, 40, 15, 0, 0, Math.PI * 2);
        ctx.fill();

        // Колонна
        const columnGrad = ctx.createLinearGradient(x - 25, y - 120, x + 25, y);
        columnGrad.addColorStop(0, '#ffffff');
        columnGrad.addColorStop(0.3, '#f0f0f0');
        columnGrad.addColorStop(0.7, '#e0e0e0');
        columnGrad.addColorStop(1, '#d0d0d0');
        ctx.fillStyle = columnGrad;
        ctx.fillRect(x - 25, y - 120, 50, 120);
        
        // Тень на колонне
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(x, y - 120, 25, 120);

        // Верхняя чаша
        const topGrad = ctx.createLinearGradient(x - 60, y - 130, x + 60, y - 110);
        topGrad.addColorStop(0, '#ffffff');
        topGrad.addColorStop(0.5, '#f0f0f0');
        topGrad.addColorStop(1, '#d0d0d0');
        ctx.fillStyle = topGrad;
        ctx.beginPath();
        ctx.ellipse(x, y - 120, 60, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(x, y - 115, 60, 22, 0, 0, Math.PI);
        ctx.fill();

        // Вода в верхней чаше
        ctx.fillStyle = '#3498db';
        ctx.beginPath();
        ctx.ellipse(x, y - 122, 55, 18, 0, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawCone: function(ctx, x, y) {
        // Тень
        const shadowGrad = ctx.createRadialGradient(x, y + 35, 0, x, y + 35, 35);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(x, y + 35, 35, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Конус
        const coneGrad = ctx.createLinearGradient(x - 25, y - 50, x + 25, y + 35);
        coneGrad.addColorStop(0, '#ff9500');
        coneGrad.addColorStop(0.3, '#ff8c00');
        coneGrad.addColorStop(0.7, '#e67e00');
        coneGrad.addColorStop(1, '#cc7000');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(x, y - 50);
        ctx.lineTo(x - 25, y + 35);
        ctx.lineTo(x + 25, y + 35);
        ctx.closePath();
        ctx.fill();
        
        // Белые полосы
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 20, y - 20, 40, 10);
        ctx.fillRect(x - 23, y + 5, 46, 10);
        
        // Блик
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.moveTo(x - 10, y - 45);
        ctx.lineTo(x - 20, y + 30);
        ctx.lineTo(x - 10, y + 30);
        ctx.closePath();
        ctx.fill();
    },

    _drawBarrier: function(ctx, x, y) {
        // Тень
        const shadowGrad = ctx.createRadialGradient(x, y + 35, 0, x, y + 35, 60);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(x, y + 35, 60, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Барьер
        const barrierGrad = ctx.createLinearGradient(x - 40, y - 30, x + 40, y + 30);
        barrierGrad.addColorStop(0, '#ff4444');
        barrierGrad.addColorStop(0.3, '#e74c3c');
        barrierGrad.addColorStop(0.7, '#c0392b');
        barrierGrad.addColorStop(1, '#a93226');
        ctx.fillStyle = barrierGrad;
        ctx.fillRect(x - 40, y - 30, 80, 60);
        
        // Белая полоса
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 40, y - 10, 80, 20);
        
        // Ножки
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(x - 30, y + 30, 12, 18);
        ctx.fillRect(x + 18, y + 30, 12, 18);
        
        // Блик
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(x - 35, y - 25, 18, 50);
    },

    _initParticles: function() {
        for(let i = 0; i < 500; i++) {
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
        
        this._animateFountainWater(ctx, this.canvas.width / 2, this.canvas.height / 2 - 40);
        this._drawWeatherParticles(deltaTime);
        
        if(TimeManager.isNight()) {
            ctx.fillStyle = 'rgba(0, 0, 30, 0.5)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    },

    _animateFountainWater: function(ctx, x, y) {
        const t = this.time * 0.005;
        
        for(let i = 0; i < 24; i++) {
            const angle = (i / 24) * Math.PI * 2 + t;
            const distance = 30 + Math.sin(t * 2 + i) * 12;
            
            const waterX = x + Math.cos(angle) * distance;
            const waterY = y - 20 - Math.abs(Math.sin(t * 3 + i)) * 35;
            
            ctx.fillStyle = `rgba(135, 206, 235, ${0.8 + Math.sin(t + i) * 0.2})`;
            ctx.beginPath();
            ctx.arc(waterX, waterY, 4, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    _drawWeatherParticles: function(deltaTime) {
        const ctx = this.ctx;
        const weather = TimeManager.getCurrentWeather();
        
        if(weather === 'clear' || weather === 'cloudy') return;
        
        this.particles.forEach(p => {
            if(weather === 'snow') {
                p.y += p.speed * 0.7;
                p.x += Math.sin(p.y * 0.01) * 0.7;
                ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            } else if(weather === 'rain' || weather === 'storm') {
                p.y += p.speed * 5;
                p.x += 4;
                ctx.strokeStyle = `rgba(150, 200, 255, ${p.opacity})`;
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x + 5, p.y + 25);
                ctx.stroke();
            }
            
            if(p.y > this.canvas.height) {
                p.y = 0;
                p.x = Math.random() * this.canvas.width;
            }
            if(p.x > this.canvas.width) p.x = 0;
        });
        
        if(weather === 'fog') {
            ctx.fillStyle = 'rgba(200, 200, 200, 0.6)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
};

if(typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
