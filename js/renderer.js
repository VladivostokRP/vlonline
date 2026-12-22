// js/renderer.js
// Главный рендерер локации: небо, асфальт, фонтан, ограждения, фонари, погода

const Renderer = {
    canvas: null,
    ctx: null,
    
    // Частицы погоды
    particles: [],
    maxParticles: 300,
    
    // Позиции объектов для Z-сортировки (будущая механика обхода)
    objects: [],
    
    // Анимация воды фонтана
    fountainTime: 0,
    
    // Инициализация
    init: function() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Инициализация частиц погоды
        this._initParticles();
        
        // Регистрация объектов для Z-сортировки
        this._registerObjects();
    },
    
    // Главный цикл отрисовки (вызывается каждый кадр)
    render: function(deltaTime) {
        // Очистка канваса
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Обновление анимации фонтана
        this.fountainTime += deltaTime;
        
        // Отрисовка слоев (порядок важен для правильного перекрытия)
        this._drawSky();
        this._drawGround();
        this._drawAsphaltDetails();
        this._drawFountain();
        this._drawBarriers();
        this._drawStreetLights();
        this._drawWeatherParticles(deltaTime);
        this._drawLightingOverlay();
    },
    
    // ===== НЕБО =====
    _drawSky: function() {
        const ctx = this.ctx;
        const hour = TimeManager.getHour();
        const minute = TimeManager.getMinute();
        const timeOfDay = hour + minute / 60;
        
        // Градиент неба в зависимости от времени суток
        const gradient = ctx.createLinearGradient(0, 0, 0, 200);
        
        if (timeOfDay >= 5 && timeOfDay < 7) {
            // Рассвет
            gradient.addColorStop(0, '#ff6b6b');
            gradient.addColorStop(0.5, '#ffd93d');
            gradient.addColorStop(1, '#6bcf7f');
        } else if (timeOfDay >= 7 && timeOfDay < 18) {
            // День
            gradient.addColorStop(0, '#4a90e2');
            gradient.addColorStop(1, '#87ceeb');
        } else if (timeOfDay >= 18 && timeOfDay < 20) {
            // Закат
            gradient.addColorStop(0, '#ff6b6b');
            gradient.addColorStop(0.5, '#c06c84');
            gradient.addColorStop(1, '#6c5b7b');
        } else {
            // Ночь
            gradient.addColorStop(0, '#0a0e27');
            gradient.addColorStop(1, '#1a1a2e');
        }
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, 200);
        
        // Звезды ночью
        if (TimeManager.isNight()) {
            this._drawStars();
        }
        
        // Облака (если погода cloudy, rain, fog)
        const weather = TimeManager.getCurrentWeather();
        if (weather === 'cloudy' || weather === 'rain' || weather === 'fog') {
            this._drawClouds();
        }
    },
    
    _drawStars: function() {
        const ctx = this.ctx;
        // Процедурная генерация звезд (детерминированная)
        for (let i = 0; i < 100; i++) {
            const x = (i * 137) % this.canvas.width;
            const y = (i * 97) % 180;
            const size = (i % 3) + 1;
            
            ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + Math.random() * 0.5})`;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    },
    
    _drawClouds: function() {
        const ctx = this.ctx;
        const weather = TimeManager.getCurrentWeather();
        const opacity = weather === 'fog' ? 0.8 : 0.6;
        
        ctx.fillStyle = `rgba(200, 200, 200, ${opacity})`;
        
        // Несколько облаков
        for (let i = 0; i < 5; i++) {
            const x = (i * 300 + this.fountainTime * 0.01) % (this.canvas.width + 200) - 100;
            const y = 50 + i * 30;
            
            ctx.beginPath();
            ctx.arc(x, y, 40, 0, Math.PI * 2);
            ctx.arc(x + 30, y, 50, 0, Math.PI * 2);
            ctx.arc(x + 70, y, 40, 0, Math.PI * 2);
            ctx.fill();
        }
    },
    
    // ===== ЗЕМЛЯ (АСФАЛЬТ) =====
    _drawGround: function() {
        const ctx = this.ctx;
        
        // Основной асфальт (новый, детализированный)
        const asphaltGradient = ctx.createLinearGradient(0, 200, 0, this.canvas.height);
        asphaltGradient.addColorStop(0, '#3a3a3a');
        asphaltGradient.addColorStop(0.5, '#2a2a2a');
        asphaltGradient.addColorStop(1, '#1a1a1a');
        
        ctx.fillStyle = asphaltGradient;
        ctx.fillRect(0, 200, this.canvas.width, this.canvas.height - 200);
        
        // Текстура асфальта (шум)
        this._drawAsphaltTexture();
    },
    
    _drawAsphaltTexture: function() {
        const ctx = this.ctx;
        
        // Мелкие точки для имитации текстуры асфальта
        for (let i = 0; i < 2000; i++) {
            const x = Math.random() * this.canvas.width;
            const y = 200 + Math.random() * (this.canvas.height - 200);
            const size = Math.random() * 2;
            const brightness = 30 + Math.random() * 20;
            
            ctx.fillStyle = `rgb(${brightness}, ${brightness}, ${brightness})`;
            ctx.fillRect(x, y, size, size);
        }
    },
    
    _drawAsphaltDetails: function() {
        const ctx = this.ctx;
        
        // Люк (один, по центру)
        this._drawManhole(this.canvas.width / 2, this.canvas.height / 2 + 50);
        
        // Мелкие трещины
        this._drawCracks();
        
        // Бордюр снизу
        this._drawBottomBorder();
        
        // Сезонные детали (снег зимой, листья осенью)
        this._drawSeasonalDetails();
    },
    
    _drawManhole: function(x, y) {
        const ctx = this.ctx;
        const radius = 30;
        
        // Внешний круг (металл)
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Внутренний круг (отверстие)
        ctx.fillStyle = '#0a0a0a';
        ctx.beginPath();
        ctx.arc(x, y, radius - 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Решетка
        ctx.strokeStyle = '#2a2a2a';
        ctx.lineWidth = 2;
        for (let i = -20; i <= 20; i += 8) {
            ctx.beginPath();
            ctx.moveTo(x + i, y - 20);
            ctx.lineTo(x + i, y + 20);
            ctx.stroke();
        }
        
        // Блик
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.beginPath();
        ctx.arc(x - 10, y - 10, 8, 0, Math.PI * 2);
        ctx.fill();
    },
    
    _drawCracks: function() {
        const ctx = this.ctx;
        
        // Несколько мелких трещин
        const cracks = [
            {x: 300, y: 400, length: 50, angle: 0.3},
            {x: 800, y: 500, length: 40, angle: -0.2},
            {x: 1100, y: 350, length: 60, angle: 0.5}
        ];
        
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 1;
        
        cracks.forEach(crack => {
            ctx.beginPath();
            ctx.moveTo(crack.x, crack.y);
            
            // Зигзагообразная трещина
            let currentX = crack.x;
            let currentY = crack.y;
            for (let i = 0; i < crack.length; i += 5) {
                currentX += Math.cos(crack.angle) * 5;
                currentY += Math.sin(crack.angle) * 5 + (Math.random() - 0.5) * 3;
                ctx.lineTo(currentX, currentY);
            }
            ctx.stroke();
        });
    },
    
    _drawBottomBorder: function() {
        const ctx = this.ctx;
        const y = this.canvas.height - 30;
        
        // Бордюр (бетонный)
        const borderGradient = ctx.createLinearGradient(0, y, 0, y + 30);
        borderGradient.addColorStop(0, '#5a5a5a');
        borderGradient.addColorStop(0.5, '#4a4a4a');
        borderGradient.addColorStop(1, '#3a3a3a');
        
        ctx.fillStyle = borderGradient;
        ctx.fillRect(0, y, this.canvas.width, 30);
        
        // Текстура бордюра
        ctx.strokeStyle = '#2a2a2a';
        ctx.lineWidth = 1;
        for (let x = 0; x < this.canvas.width; x += 50) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + 30);
            ctx.stroke();
        }
    },
    
    _drawSeasonalDetails: function() {
        const ctx = this.ctx;
        const season = TimeManager.getCurrentSeason();
        
        if (season === 0) {
            // Зима: снег на земле
            this._drawSnowOnGround();
        } else if (season === 3) {
            // Осень: листья
            this._drawLeaves();
        }
    },
    
    _drawSnowOnGround: function() {
        const ctx = this.ctx;
        
        // Снежные пятна
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * this.canvas.width;
            const y = 200 + Math.random() * (this.canvas.height - 230);
            const radius = 10 + Math.random() * 20;
            
            ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + Math.random() * 0.3})`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
    },
    
    _drawLeaves: function() {
        const ctx = this.ctx;
        
        // Опавшие листья
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * this.canvas.width;
            const y = 200 + Math.random() * (this.canvas.height - 230);
            const size = 5 + Math.random() * 8;
            const rotation = Math.random() * Math.PI * 2;
            
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rotation);
            
            // Лист (овал)
            ctx.fillStyle = `hsl(${20 + Math.random() * 30}, 70%, ${40 + Math.random() * 20}%)`;
            ctx.beginPath();
            ctx.ellipse(0, 0, size, size / 2, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    },
    
    // ===== ФОНТАН =====
    _drawFountain: function() {
        const ctx = this.ctx;
        const x = this.canvas.width / 2;
        const y = this.canvas.height / 2;
        
        // Основание фонтана (белый мрамор)
        const baseGradient = ctx.createRadialGradient(x, y, 0, x, y, 80);
        baseGradient.addColorStop(0, '#ffffff');
        baseGradient.addColorStop(0.5, '#e8e8e8');
        baseGradient.addColorStop(1, '#d0d0d0');
        
        ctx.fillStyle = baseGradient;
        ctx.beginPath();
        ctx.ellipse(x, y, 80, 40, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Тень под фонтаном
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x, y + 5, 85, 45, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Чаша фонтана (внутренняя)
        ctx.fillStyle = '#b8d4e8';
        ctx.beginPath();
        ctx.ellipse(x, y, 60, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Анимация воды (струи)
        this._drawFountainWater(x, y);
        
        // Верхняя чаша
        ctx.fillStyle = '#f0f0f0';
        ctx.beginPath();
        ctx.ellipse(x, y - 20, 30, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Центральная колонна
        ctx.fillStyle = '#e8e8e8';
        ctx.fillRect(x - 8, y - 40, 16, 40);
    },
    
    _drawFountainWater: function(x, y) {
        const ctx = this.ctx;
        
        // Анимированные струи воды
        const time = this.fountainTime * 0.005;
        
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + time;
            const distance = 20 + Math.sin(time * 2 + i) * 5;
            
            const waterX = x + Math.cos(angle) * distance;
            const waterY = y - 30 + Math.sin(angle) * 10 - Math.abs(Math.sin(time * 3 + i)) * 15;
            
            // Капля воды
            ctx.fillStyle = `rgba(135, 206, 235, ${0.6 + Math.sin(time + i) * 0.3})`;
            ctx.beginPath();
            ctx.arc(waterX, waterY, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Брызги в чаше
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const radius = 50 + Math.sin(time * 2 + i) * 10;
            
            const splashX = x + Math.cos(angle) * radius;
            const splashY = y + Math.sin(angle) * (radius / 2);
            
            ctx.fillStyle = `rgba(135, 206, 235, ${0.3 + Math.random() * 0.3})`;
            ctx.beginPath();
            ctx.arc(splashX, splashY, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    },
    
    // ===== ОГРАЖДЕНИЯ =====
    _drawBarriers: function() {
        const ctx = this.ctx;
        
        // Левая сторона: конусы
        for (let i = 0; i < 5; i++) {
            const y = 250 + i * 100;
            this._drawCone(50, y);
        }
        
        // Правая сторона: барьеры
        for (let i = 0; i < 5; i++) {
            const y = 250 + i * 100;
            this._drawBarrier(this.canvas.width - 50, y);
        }
        
        // Цепочки между конусами слева
        ctx.strokeStyle = '#ffa500';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
            const y1 = 250 + i * 100;
            const y2 = 250 + (i + 1) * 100;
            ctx.beginPath();
            ctx.moveTo(50, y1);
            ctx.lineTo(50, y2);
            ctx.stroke();
        }
    },
    
    _drawCone: function(x, y) {
        const ctx = this.ctx;
        
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x, y + 25, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Конус (оранжевый)
        const coneGradient = ctx.createLinearGradient(x - 15, y - 20, x + 15, y + 20);
        coneGradient.addColorStop(0, '#ff8c00');
        coneGradient.addColorStop(1, '#ff6600');
        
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
    
    _drawBarrier: function(x, y) {
        const ctx = this.ctx;
        
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(x - 25, y + 20, 50, 10);
        
        // Барьер (красно-белый)
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(x - 20, y - 15, 40, 30);
        
        // Белые полосы
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 20, y - 5, 40, 10);
        
        // Ножки
        ctx.fillStyle = '#333333';
        ctx.fillRect(x - 18, y + 15, 5, 10);
        ctx.fillRect(x + 13, y + 15, 5, 10);
    },
    
    // ===== УЛИЧНЫЕ ФОНАРИ =====
    _drawStreetLights: function() {
        const ctx = this.ctx;
        const isNight = TimeManager.isNight();
        
        // 4 фонаря по верхней линии
        const positions = [
            {x: 200, y: 210},
            {x: 500, y: 210},
            {x: 866, y: 210},
            {x: 1166, y: 210}
        ];
        
        positions.forEach(pos => {
            this._drawStreetLight(pos.x, pos.y, isNight);
        });
    },
    
    _drawStreetLight: function(x, y, isLit) {
        const ctx = this.ctx;
        
        // Столб
        ctx.fillStyle = '#4a4a4a';
        ctx.fillRect(x - 3, y, 6, 80);
        
        // Основание
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(x - 8, y + 80, 16, 5);
        
        // Плафон
        ctx.fillStyle = '#5a5a5a';
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Свет (если ночь)
        if (isLit) {
            // Свечение
            const lightGradient = ctx.createRadialGradient(x, y, 0, x, y, 100);
            lightGradient.addColorStop(0, 'rgba(255, 255, 200, 0.8)');
            lightGradient.addColorStop(0.5, 'rgba(255, 255, 150, 0.3)');
            lightGradient.addColorStop(1, 'rgba(255, 255, 100, 0)');
            
            ctx.fillStyle = lightGradient;
            ctx.beginPath();
            ctx.arc(x, y, 100, 0, Math.PI * 2);
            ctx.fill();
            
            // Лампочка
            ctx.fillStyle = '#ffffcc';
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();
        }
    },
    
    // ===== ЧАСТИЦЫ ПОГОДЫ =====
    _initParticles: function() {
        for (let i = 0; i < this.maxParticles; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                speed: 2 + Math.random() * 3,
                size: 1 + Math.random() * 2,
                opacity: 0.3 + Math.random() * 0.7
            });
        }
    },
    
    _drawWeatherParticles: function(deltaTime) {
        const ctx = this.ctx;
        const weather = TimeManager.getCurrentWeather();
        
        if (weather === 'clear' || weather === 'cloudy') return;
        
        this.particles.forEach(particle => {
            // Обновление позиции
            if (weather === 'snow') {
                particle.y += particle.speed * 0.5;
                particle.x += Math.sin(particle.y * 0.01) * 0.5; // Покачивание
            } else if (weather === 'rain' || weather === 'storm') {
                particle.y += particle.speed * 2;
                particle.x += 1; // Наклон дождя
            }
            
            // Сброс позиции при выходе за экран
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
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particle.x, particle.y);
                ctx.lineTo(particle.x + 2, particle.y + 10);
                ctx.stroke();
            }
        });
        
        // Туман (полупрозрачный слой)
        if (weather === 'fog') {
            ctx.fillStyle = 'rgba(200, 200, 200, 0.3)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    },
    
    // ===== ОСВЕЩЕНИЕ =====
    _drawLightingOverlay: function() {
        const ctx = this.ctx;
        const hour = TimeManager.getHour();
        
        // Затемнение ночью
        if (TimeManager.isNight()) {
            ctx.fillStyle = 'rgba(0, 0, 30, 0.4)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        // Легкое затемнение на рассвете/закате
        if ((hour >= 5 && hour < 7) || (hour >= 18 && hour < 20)) {
            ctx.fillStyle = 'rgba(50, 30, 50, 0.2)';
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    },
    
    // ===== РЕГИСТРАЦИЯ ОБЪЕКТОВ (для Z-сортировки) =====
    _registerObjects: function() {
        // Фонтан
        this.objects.push({
            type: 'fountain',
            x: this.canvas.width / 2,
            y: this.canvas.height / 2,
            width: 160,
            height: 80
        });
        
        // В будущем здесь будут персонажи, NPC и другие объекты
    }
};

// Экспорт
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
