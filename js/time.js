// js/time.js
// Система игрового времени, календаря, сезонов и погоды

const TimeManager = {
    // Внутреннее состояние
    _startTime: Date.now(),
    _gameStartDate: GameConfig.time.startDate,
    _currentWeather: 'clear', // clear, rain, snow, fog, storm
    _weatherChangeTimer: 0,
    _weatherChangeInterval: 0,

    // Инициализация
    init: function() {
        this._scheduleNextWeatherChange();
    },

    // Обновление (вызывается каждый кадр)
    update: function(deltaTime) {
        this._weatherChangeTimer -= deltaTime;
        if (this._weatherChangeTimer <= 0) {
            this._changeWeather();
            this._scheduleNextWeatherChange();
        }
    },

    // Получить текущее игровое время (объект Date)
    getCurrentTime: function() {
        const realElapsed = Date.now() - this._startTime;
        const gameElapsed = realElapsed * (86400000 / GameConfig.time.msPerGameHour / 24);
        return new Date(this._gameStartDate.getTime() + gameElapsed);
    },

    // Получить час (0-23)
    getHour: function() {
        return this.getCurrentTime().getHours();
    },

    // Получить минуту (0-59)
    getMinute: function() {
        return this.getCurrentTime().getMinutes();
    },

    // Получить день месяца (1-31)
    getDay: function() {
        return this.getCurrentTime().getDate();
    },

    // Получить месяц (0-11)
    getMonth: function() {
        return this.getCurrentTime().getMonth();
    },

    // Получить год
    getYear: function() {
        return this.getCurrentTime().getFullYear();
    },

    // Получить текущий сезон (0: Зима, 1: Весна, 2: Лето, 3: Осень)
    getCurrentSeason: function() {
        const month = this.getMonth();
        if (month === 11 || month <= 1) return 0; // Зима: Декабрь, Январь, Февраль
        if (month >= 2 && month <= 4) return 1;   // Весна: Март, Апрель, Май
        if (month >= 5 && month <= 7) return 2;   // Лето: Июнь, Июль, Август
        return 3;                                  // Осень: Сентябрь, Октябрь, Ноябрь
    },

    // Получить название сезона
    getSeasonName: function() {
        const names = ['Зима', 'Весна', 'Лето', 'Осень'];
        return names[this.getCurrentSeason()];
    },

    // Получить текущую погоду
    getCurrentWeather: function() {
        return this._currentWeather;
    },

    // Проверить, нужно ли включить фонари (ночь или раннее утро)
    isNight: function() {
        const hour = this.getHour();
        return hour >= GameConfig.environment.lightsOnHourStart || 
               hour < GameConfig.environment.lightsOnHourEnd;
    },

    // Получить форматированное время (ЧЧ:ММ)
    getFormattedTime: function() {
        const h = this.getHour().toString().padStart(2, '0');
        const m = this.getMinute().toString().padStart(2, '0');
        return `${h}:${m}`;
    },

    // Получить форматированную дату (ДД.ММ.ГГГГ)
    getFormattedDate: function() {
        const d = this.getDay().toString().padStart(2, '0');
        const m = (this.getMonth() + 1).toString().padStart(2, '0');
        const y = this.getYear();
        return `${d}.${m}.${y}`;
    },

    // Запланировать следующую смену погоды
    _scheduleNextWeatherChange: function() {
        // Смена погоды каждые 3-8 игровых часов
        const hoursUntilChange = 3 + Math.random() * 5;
        this._weatherChangeInterval = hoursUntilChange * GameConfig.time.msPerGameHour;
        this._weatherChangeTimer = this._weatherChangeInterval;
    },

    // Сменить погоду (реалистично для текущего сезона)
    _changeWeather: function() {
        const season = this.getCurrentSeason();
        const rand = Math.random();

        // Вероятности погоды по сезонам
        if (season === 0) { // Зима
            if (rand < 0.4) this._currentWeather = 'snow';
            else if (rand < 0.7) this._currentWeather = 'clear';
            else if (rand < 0.9) this._currentWeather = 'cloudy';
            else this._currentWeather = 'fog';
        } 
        else if (season === 1) { // Весна
            if (rand < 0.3) this._currentWeather = 'rain';
            else if (rand < 0.6) this._currentWeather = 'clear';
            else if (rand < 0.8) this._currentWeather = 'cloudy';
            else this._currentWeather = 'fog';
        } 
        else if (season === 2) { // Лето
            if (rand < 0.25) this._currentWeather = 'rain';
            else if (rand < 0.65) this._currentWeather = 'clear';
            else if (rand < 0.85) this._currentWeather = 'cloudy';
            else this._currentWeather = 'storm';
        } 
        else { // Осень
            if (rand < 0.35) this._currentWeather = 'rain';
            else if (rand < 0.55) this._currentWeather = 'clear';
            else if (rand < 0.8) this._currentWeather = 'cloudy';
            else this._currentWeather = 'fog';
        }
    }
};

// Экспорт
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TimeManager;
}
