// js/renderer.js
// Главный рендерер локации: вид сбоку 2.5D
// Версия 3.0 - полная переработка под вид сбоку с максимальной детализацией

const Renderer = {
    canvas: null,
    ctx: null,
    
    // Кэшированные текстуры
    cachedTextures: {},
    
    // Частицы погоды
    particles: [],
    maxParticles: 200,
    
    // Анимация
    animationTime: 0,
    
    // Детерминированный генератор случайных чисел
    seededRandom: function(seed) {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
        return x - Math.floor(x);
    },
    
    // Инициализация
    init: function() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Генерация кэшированных текстур
        this._generateCachedTextures();
        
        // Инициализация частиц
        this._initParticles();
        
        console.log('[Renderer v3.0] Инициализирован (вид сбоку 2.5D)');
    },
    
    // Генерация всех статичных текстур
    _generateCachedTextures: function() {
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // Небо (градиент + облака)
        this.cachedTextures.sky = this._createSkyTexture(width, height * 0.5);
        
        // Здание на заднем плане
        this.cachedTextures.building = this._createBuildingTexture(width, height * 0.4);
        
        // Асфальт и тротуар
        this.cachedTextures.ground = this._createGroundTexture(width, height * 0.3);
    },
    
    // Создание текстуры неба
    _createSkyTexture: function(width, height) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        // Градиент неба (день)
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.5, '#B0E0E6');
        gradient.addColorStop(1, '#E0F6FF');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        // Облака (детализированные)
        for (let i = 0; i < 8; i++) {
            const x = this.seededRandom(i * 10) * width;
            const y = 30 + this.seededRandom(i * 11) * (height * 0.4);
            this._drawCloud(ctx, x, y, 60 + this.seededRandom(i * 12) * 40);
        }
        
        return canvas;
    },
    
    _drawCloud: function(ctx, x, y, size) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        
        // Основное облако (несколько кругов)
        ctx.beginPath();
        ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        ctx.arc(x + size * 0.4, y - size * 0.1, size * 0.4, 0, Math.PI * 2);
        ctx.arc(x + size * 0.8, y, size * 0.5, 0, Math.PI * 2);
        ctx.arc(x + size * 0.4, y + size * 0.1, size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        
        // Тень под облаком
        ctx.fillStyle = 'rgba(200, 200, 200, 0.3)';
        ctx.beginPath();
        ctx.arc(x, y + size * 0.1, size * 0.45, 0, Math.PI * 2);
        ctx.arc(x + size * 0.4, y + size * 0.2, size * 0.35, 0, Math.PI * 2);
        ctx.fill();
    },
    
    // Создание текстуры здания
    _createBuildingTexture: function(width, height) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        // Основная стена (серый бетон)
        const wallGradient = ctx.createLinearGradient(0, 0, 0, height);
        wallGradient.addColorStop(0, '#8a8a8a');
        wallGradient.addColorStop(0.5, '#7a7a7a');
        wallGradient.addColorStop(1, '#6a6a6a');
        ctx.fillStyle = wallGradient;
        ctx.fillRect(0, 0, width, height);
        
        // Текстура бетона (шум)
        for (let i = 0; i < 1000; i++) {
            const x = this.seededRandom(i * 50) * width;
            const y = this.seededRandom(i * 51) * height;
            const brightness = 100 + this.seededRandom(i * 52) * 50;
            ctx.fillStyle = `rgba(${brightness}, ${brightness}, ${brightness}, 0.3)`;
            ctx.fillRect(x, y, 2, 2);
        }
        
        // Окна (детализированные)
        const windowRows = 4;
        const windowCols = Math.floor(width / 80);
        const windowWidth = 50;
        const windowHeight = 60;
        const spacingX = width / windowCols;
        const spacingY = height / windowRows;
        
        for (let row = 0; row < windowRows; row++) {
            for (let col = 0; col < windowCols; col++) {
                const x = col * spacingX + (spacingX - windowWidth) / 2;
                const y = row * spacingY + (spacingY - windowHeight) / 2 + 20;
                this._drawWindow(ctx, x, y, windowWidth, windowHeight);
            }
        }
        
        // Дверь подъезда
        this._drawEntrance(ctx, width * 0.15, height * 0.7, 80, 120);
        
        return canvas;
    },
    
    _drawWindow: function(ctx, x, y, width, height) {
        // Рама
        ctx.fillStyle = '#4a4a4a';
        ctx.fillRect(x - 3, y - 3, width + 6, height + 6);
        
        // Стекло
        const glassGradient = ctx.createLinearGradient(x, y, x + width, y + height);
        glassGradient.addColorStop(0, '#2a3a4a');
        glassGradient.addColorStop(0.5, '#3a4a5a');
        glassGradient.addColorStop(1, '#2a3a4a');
        ctx.fillStyle = glassGradient;
        ctx.fillRect(x, y, width, height);
        
        // Переплеты
        ctx.strokeStyle = '#4a4a4a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + width / 2, y);
        ctx.lineTo(x + width / 2, y + height);
        ctx.moveTo(x, y + height / 2);
        ctx.lineTo(x + width, y + height / 2);
        ctx.stroke();
        
        // Блик
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(x + 5, y + 5, width * 0.3, height * 0.3);
    },
    
    _drawEntrance: function(ctx, x, y, width, height) {
        // Дверной проем
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(x, y, width, height);
        
        // Дверь
        ctx.fillStyle = '#5a3a2a';
        ctx.fillRect(x + 5, y + 5, width - 10, height - 5);
        
        // Ручка
        ctx.fillStyle = '#c0c0c0';
        ctx.fillRect(x + width - 20, y + height / 2, 8, 15);
        
        // Табличка "ПОДЪЕЗД №1"
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 10, y - 25, width - 20, 20);
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('ПОДЪЕЗД №1', x + width / 2, y - 10);
    },
    
    // Создание текстуры земли
    _createGroundTexture: function(width, height) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        // Тротуар (верхняя часть)
        const sidewalkGradient = ctx.createLinearGradient(0, 0, 0, height * 0.3);
        sidewalkGradient.addColorStop(0, '#9a9a9a');
        sidewalkGradient.addColorStop(1, '#8a8a8a');
        ctx.fillStyle = sidewalkGradient;
        ctx.fillRect(0, 0, width, height * 0.3);
        
        // Плитка тротуара
        ctx.strokeStyle = '#7a7a7a';
        ctx.lineWidth = 1;
        const tileSize = 40;
        for (let x = 0; x < width; x += tileSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height * 0.3);
            ctx.stroke();
        }
        for (let y = 0; y < height * 0.3; y += tileSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        
        // Бордюр
        ctx.fillStyle = '#6a6a6a';
        ctx.fillRect(0, height * 0.3, width, 15);
        ctx.fillStyle = '#7a7a7a';
        ctx.fillRect(0, height * 0.3, width, 3);
        
        // Асфальт (дорога)
        const asphaltGradient = ctx.createLinearGradient(0, height * 0.3 + 15, 0, height);
        asphaltGradient.addColorStop(0, '#3a3a3a');
        asphaltGradient.addColorStop(0.5, '#2a2a2a');
        asphaltGradient.addColorStop(1, '#1a1a1a');
        ctx.fillStyle = asphaltGradient;
        ctx.fillRect(0, height * 0.3 + 15, width, height * 0.7 - 15);
        
        // Текстура асфальта
        for (let i = 0; i < 500; i++) {
            const x = this.seededRandom(i * 100) * width;
            const y = height * 0.3 + 15 + this.seededRandom(i * 101) * (height * 0.7 - 15);
            const brightness = 30 + this.seededRandom(i * 102) * 30;
            ctx.fillStyle = `rgb(${brightness}, ${brightness}, ${brightness})`;
            ctx.fillRect(x, y, 2, 2);
        }
        
        // Разметка (желтые пунктирные линии)
        ctx.fillStyle = '#FFD700';
        const lineY = height * 0.65;
        for (let x = 0; x < width; x += 80) {
            ctx.fillRect(x, lineY, 40, 4);
        }
        
        // Снег на земле (зимой)
        if (TimeManager.getCurrentSeason() === 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            // Сугробы
            for (let i = 0; i < 10; i++) {
                const x = this.seededRandom(i * 200) * width;
                const y = height * 0.3 + this.seededRandom(i * 201) * 20;
                const radius = 30 + this.seededRandom(i * 202) * 40;
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        return canvas;
    },
    
    // Инициализация частиц погоды
    _initParticles: function() {
        for (let i = 0; i < this.maxParticles; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                speed: 1 + Math.random() * 2,
                size: 2 + Math.random() * 3,
                opacity: 0.5 + Math.random() * 0.5
            });
        }
    },
    
    // Главный цикл отрисовки
    render: function(deltaTime) {
        const ctx = this.ctx;
        
        // Обновление времени анимации
        this.animationTime += deltaTime;
        
        // Очистка
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Отрисовка слоев (от дальнего к ближнему)
        this._drawSky();
        this._drawBuilding();
        this._drawGround();
        this._drawStreetLights();
        this._drawFountain();
        this._drawBarriers();
        this._drawWeatherParticles(deltaTime);
        this._drawLightingOverlay();
    },
    
    // Отрисовка неба
    _drawSky: function() {
        const ctx = this.ctx;
        const skyHeight = this.canvas.height * 0.5;
        
        // Кэшированная текстура неба
        ctx.drawImage(this.cachedTextures.sky, 0, 0);
        
        // Динамическое изменение цвета в зависимости от времени
        const hour = TimeManager.getHour();
        if (hour >= 18 || hour < 6) {
            // Ночь - затемнение
            ctx.fillStyle = 'rgba(10, 10, 30, 0.7)';
            ctx.fillRect(0, 0, this.canvas.width, skyHeight);
        } else if (hour >= 6 && hour < 8) {
            // Рассвет
            ctx.fillStyle = 'rgba(255, 150, 100, 0.3)';
            ctx.fillRect(0, 0, this.canvas.width, skyHeight);
        } else if (hour >= 17 && hour < 19) {
            // Закат
            ctx.fillStyle = 'rgba(255, 100, 50, 0.3)';
            ctx.fillRect(0, 0, this.canvas.width, skyHeight);
        }
    },
    
    // Отрисовка здания
    _drawBuilding: function() {
        const ctx = this.ctx;
        const buildingHeight = this.canvas.height * 0.4;
        const buildingY = this.canvas.height * 0.5 - buildingHeight;
        
        ctx.drawImage(this.cachedTextures.building, 0, buildingY);
    },
    
    // Отрисовка земли
    _drawGround: function() {
        const ctx = this.ctx;
        const groundHeight = this.canvas.height * 0.3;
        const groundY = this.canvas.height - groundHeight;
        
        ctx.drawImage(this.cachedTextures.ground, 0, groundY);
    },
    
    // Отрисовка фонарей
    _drawStreetLights: function() {
        const ctx = this.ctx;
        const isNight = TimeManager.isNight();
        const groundY = this.canvas.height * 0.7;
        
        const positions = [200, 500, 866, 1166];
        
        positions.forEach((x, idx) => {
            this._drawStreetLight(ctx, x, groundY, isNight, idx);
        });
    },
    
    _drawStreetLight: function(ctx, x, groundY, isLit, idx) {
        const poleHeight = 120;
        const poleY = groundY - poleHeight;
        
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x, groundY + 5, 15, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Столб
        ctx.fillStyle = '#4a4a4a';
        ctx.fillRect(x - 4, poleY, 8, poleHeight);
        
        // Основание
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(x - 10, groundY - 10, 20, 10);
        
        // Плафон
        ctx.fillStyle = '#5a5a5a';
        ctx.beginPath();
        ctx.arc(x, poleY, 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Свет
        if (isLit) {
            // Свечение
            const lightGradient = ctx.createRadialGradient(x, poleY, 0, x, poleY, 80);
            lightGradient.addColorStop(0, 'rgba(255, 255, 200, 0.6)');
            lightGradient.addColorStop(1, 'rgba(255, 255, 200, 0)');
            ctx.fillStyle = lightGradient;
            ctx.beginPath();
            ctx.arc(x, poleY, 80, 0, Math.PI * 2);
            ctx.fill();
            
            // Лампочка
            ctx.fillStyle = '#FFFFCC';
            ctx.beginPath();
            ctx.arc(x, poleY, 8, 0, Math.PI * 2);
            ctx.fill();
        }
    },
    
    // Отрисовка фонтана
    _drawFountain: function() {
        const ctx = this.ctx;
        const x = this.canvas.width / 2;
        const groundY = this.canvas.height * 0.7;
        const fountainY = groundY - 20;
        
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        ctx.ellipse(x, fountainY + 10, 70, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Основание (белый мрамор)
        const baseGradient = ctx.createLinearGradient(x - 60, fountainY - 40, x + 60, fountainY + 10);
        baseGradient.addColorStop(0, '#ffffff');
        baseGradient.addColorStop(0.5, '#e8e8e8');
        baseGradient.addColorStop(1, '#d0d0d0');
        ctx.fillStyle = baseGradient;
        ctx.beginPath();
        ctx.ellipse(x, fountainY, 60, 25, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Чаша (внутренняя)
        ctx.fillStyle = '#b8d4e8';
        ctx.beginPath();
        ctx.ellipse(x, fountainY - 5, 50, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Центральная колонна
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(x - 10, fountainY - 50, 20, 50);
        
        // Верхняя чаша
        ctx.fillStyle = '#e8e8e8';
        ctx.beginPath();
        ctx.ellipse(x, fountainY - 50, 30, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Анимация воды (струи)
        this._drawFountainWater(ctx, x, fountainY - 50);
    },
    
    _drawFountainWater: function(ctx, x, y) {
        const time = this.animationTime * 0.003;
        
        // Струи воды
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2 + time;
            const distance = 15 + Math.sin(time * 2 + i) * 5;
            
            const waterX = x + Math.cos(angle) * distance;
            const waterY = y - 10 - Math.abs(Math.sin(time * 3 + i)) * 20;
            
            // Капля
            ctx.fillStyle = `rgba(135, 206, 235, ${0.7 + Math.sin(time + i) * 0.3})`;
            ctx.beginPath();
            ctx.arc(waterX, waterY, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Брызги
        for (let i = 0; i < 15; i++) {
            const angle = (i / 15) * Math.PI * 2;
            const radius = 40 + Math.sin(time * 2 + i) * 8;
            
            const splashX = x + Math.cos(angle) * radius;
            const splashY = y + 10 + Math.sin(angle) * (radius / 3);
            
            ctx.fillStyle = `rgba(135, 206, 235, ${0.4 + Math.random() * 0.3})`;
            ctx.beginPath();
            ctx.arc(splashX, splashY, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    },
    
    // Отрисовка ограждений
    _drawBarriers: function() {
        const ctx = this.ctx;
        const groundY = this.canvas.height * 0.7;
        
        // Левая сторона: конусы
        for (let i = 0; i < 4; i++) {
            const x = 80;
            const y = groundY - 30 - i * 40;
            this._drawCone(ctx, x, y);
        }
        
        // Правая сторона: барьеры
        for (let i = 0; i < 4; i++) {
            const x = this.canvas.width - 80;
            const y = groundY - 30 - i * 40;
            this._drawBarrier(ctx, x, y);
        }
    },
    
    _drawCone: function(ctx, x, y) {
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x, y + 25, 18, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Конус
        const coneGradient = ctx.createLinearGradient(x - 15, y - 20, x + 15, y + 20);
        coneGradient.addColorStop(0, '#FF8C00');
        coneGradient.addColorStop(1, '#FF6600');
        ctx.fillStyle = coneGradient;
        ctx.beginPath();
        ctx.moveTo(x, y - 20);
        ctx.lineTo(x - 15, y + 20);
        ctx.lineTo(x + 15, y + 20);
        ctx.closePath();
        ctx.fill();
        
        // Белые полосы
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 10, y - 5, 20, 5);
        ctx.fillRect(x - 12, y + 10, 24, 5);
    },
    
    _drawBarrier: function(ctx, x, y) {
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(x - 25, y + 20, 50, 8);
        
        // Барьер
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(x - 20, y - 15, 40, 30);
        
        // Белая полоса
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 20, y - 5, 40, 10);
        
        // Ножки
        ctx.fillStyle = '#333333';
        ctx.fillRect(x - 18, y + 15, 5, 10);
        ctx.fillRect(x + 13, y + 15, 5, 10);
    },
    
    // Отрисовка частиц погоды
    _drawWeatherParticles: function(deltaTime) {
        const ctx = this.ctx;
        const weather = TimeManager.getCurrentWeather();
        
        if (weather === 'clear' || weather === 'cloudy') return;
        
        this.particles.forEach(particle => {
            // Обновление позиции
            if (weather === 'snow') {
                particle.y += particle.speed * 0.5;
                particle.x += Math.sin(particle.y * 0.01) * 0.5;
            } else if (weather === 'rain' || weather === 'storm') {
                particle.y += particle.speed * 3;
                particle.x += 2;
            }
            
            // Сброс
            if (particle.y > this.canvas.height) {
                particle.y = 0;
                particle.x = Math.random() * this.canvas.width;
            }
            if (particle.x > this.canvas.width) {
                particle.x = 0;
            }
            
            // Отрисовка
            if (weather === 'snow') {
                ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fill();
            } else if (weather === 'rain' || weather === 'storm') {
                ctx.strokeStyle = `rgba(150, 200, 255, ${particle.opacity})`;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(particle.x, particle.y);
                ctx.lineTo(particle.x + 3, particle.y + 15);
                ctx.stroke();
            }
        });
        
        // Туман
        if (weather === 'fog') {
            ctx.fillStyle = 'rgba(200, 200, 200, 0.4)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    },
    
    // Освещение
    _drawLightingOverlay: function() {
        const ctx = this.ctx;
        
        if (TimeManager.isNight()) {
            ctx.fillStyle = 'rgba(0, 0, 30, 0.3)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
};

// Экспорт
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
