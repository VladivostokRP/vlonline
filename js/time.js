const TimeManager = {
    year: 2026,
    month: 1,
    day: 1,
    hour: 12,
    minute: 0,
    second: 0,
    msAccumulator: 0,

    currentWeather: 'sun',
    targetWeather: 'sun',
    weatherTransition: 1,
    weatherElapsedMs: 0,
    weatherDurationMs: 1440000,
    weatherLocked: false,

    cloudDensity: 0.14,
    fogDensity: 0.03,
    precipIntensity: 0,
    wetness: 0,
    windStrength: 0.25,

    _rngSeed: 20260101,
    _daysInMonth: [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
    _monthNames: [
        'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
        'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
    ],

    init() {
        const start = GameConfig.time.startDate;
        this.year = start.year;
        this.month = start.month;
        this.day = start.day;
        this.hour = start.hour;
        this.minute = start.minute;
        this.second = start.second || 0;
        this.msAccumulator = 0;

        this.currentWeather = 'sun';
        this.targetWeather = 'sun';
        this.weatherTransition = 1;
        this.weatherElapsedMs = 0;
        this.weatherDurationMs = 12 * GameConfig.time.msPerGameHour;
        this.weatherLocked = false;

        this._applyWeatherImmediate('sun');
        this._registerConsoleCommands();
    },

    _nextRandom() {
        this._rngSeed = (this._rngSeed * 1664525 + 1013904223) % 4294967296;
        return this._rngSeed / 4294967296;
    },

    _isLeapYear(year) {
        return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
    },

    _getMonthLength(year, month) {
        if (month === 2 && this._isLeapYear(year)) {
            return 29;
        }
        return this._daysInMonth[month - 1];
    },

    _getWeatherProfile(weatherType) {
        switch (weatherType) {
            case 'cloudy':
                return { clouds: 0.78, fog: 0.14, precip: 0.0, wetness: 0.05, wind: 0.45 };
            case 'rain':
                return { clouds: 0.96, fog: 0.28, precip: 0.88, wetness: 1.0, wind: 0.72 };
            case 'snow':
                return { clouds: 0.92, fog: 0.24, precip: 0.82, wetness: 0.35, wind: 0.52 };
            case 'fog':
                return { clouds: 0.62, fog: 0.76, precip: 0.0, wetness: 0.25, wind: 0.15 };
            case 'sun':
            default:
                return { clouds: 0.14, fog: 0.03, precip: 0.0, wetness: 0.0, wind: 0.24 };
        }
    },

    _applyWeatherImmediate(weatherType) {
        const profile = this._getWeatherProfile(weatherType);
        this.currentWeather = weatherType;
        this.targetWeather = weatherType;
        this.weatherTransition = 1;
        this.cloudDensity = profile.clouds;
        this.fogDensity = profile.fog;
        this.precipIntensity = profile.precip;
        this.wetness = profile.wetness;
        this.windStrength = profile.wind;
    },

    _rollSeasonalWeather() {
        const season = this.getCurrentSeason();
        const r = this._nextRandom();
        let chosen = 'sun';

        if (season === 'winter') {
            if (r < 0.52) chosen = 'sun';
            else if (r < 0.78) chosen = 'cloudy';
            else if (r < 0.92) chosen = 'snow';
            else chosen = 'fog';
        } else if (season === 'spring') {
            if (r < 0.44) chosen = 'sun';
            else if (r < 0.72) chosen = 'cloudy';
            else if (r < 0.88) chosen = 'rain';
            else chosen = 'fog';
        } else if (season === 'summer') {
            if (r < 0.54) chosen = 'sun';
            else if (r < 0.75) chosen = 'cloudy';
            else if (r < 0.89) chosen = 'fog';
            else chosen = 'rain';
        } else {
            if (r < 0.46) chosen = 'sun';
            else if (r < 0.75) chosen = 'cloudy';
            else if (r < 0.90) chosen = 'rain';
            else chosen = 'fog';
        }

        this.targetWeather = chosen;
        this.weatherTransition = 0;
        this.weatherElapsedMs = 0;
        const durationHours = 8 + Math.floor(this._nextRandom() * 16);
        this.weatherDurationMs = durationHours * GameConfig.time.msPerGameHour;
    },

    setTime(hour, minute) {
        const h = Math.max(0, Math.min(23, Math.floor(Number(hour) || 0)));
        const m = Math.max(0, Math.min(59, Math.floor(Number(minute) || 0)));
        this.hour = h;
        this.minute = m;
        this.second = 0;
        this.msAccumulator = 0;
        return 'Время установлено: ' + this.getFormattedTime();
    },

    setWeather(weatherName) {
        const normalized = String(weatherName || '').trim().toLowerCase();
        const validMap = {
            sun: 'sun',
            clear: 'sun',
            cloudy: 'cloudy',
            clouds: 'cloudy',
            rain: 'rain',
            snow: 'snow',
            fog: 'fog'
        };
        if (!validMap[normalized]) {
            return 'Доступная погода: sun, cloudy, rain, snow, fog';
        }
        const target = validMap[normalized];
        this.weatherLocked = true;
        this._applyWeatherImmediate(target);
        return 'Погода установлена: ' + target;
    },

    executeCommand(rawCommand) {
        const text = String(rawCommand || '').trim();
        if (!text.startsWith('/')) {
            return 'Команда должна начинаться с / (например: /time 14:00 или /weather rain)';
        }
        const parts = text.split(/\s+/);
        const cmd = parts[0].toLowerCase();
        const arg = parts[1] || '';

        if (cmd === '/time') {
            const match = arg.match(/^(\d{1,2}):(\d{1,2})$/);
            if (!match) {
                return 'Формат: /time ЧЧ:ММ (например: /time 22:30)';
            }
            return this.setTime(parseInt(match[1], 10), parseInt(match[2], 10));
        }

        if (cmd === '/weather') {
            if (arg.toLowerCase() === 'auto') {
                this.weatherLocked = false;
                this._rollSeasonalWeather();
                return 'Включена автоматическая смена погоды по сезонам';
            }
            return this.setWeather(arg);
        }

        return 'Неизвестная команда. Доступны: /time ЧЧ:ММ, /weather sun|cloudy|rain|snow|fog|auto';
    },

    _registerConsoleCommands() {
        window.cmd = (commandString) => {
            const result = this.executeCommand(commandString);
            console.log('[VL Console]', result);
            return result;
        };
        window.time = (timeString) => {
            const result = this.executeCommand('/time ' + String(timeString || ''));
            console.log('[VL Console]', result);
            return result;
        };
        window.weather = (weatherString) => {
            const result = this.executeCommand('/weather ' + String(weatherString || ''));
            console.log('[VL Console]', result);
            return result;
        };
    },

    update(deltaTime) {
        const safeDelta = Math.max(0, Math.min(deltaTime, 1000));
        const msPerGameSecond = GameConfig.time.msPerGameHour / 3600;
        this.msAccumulator += safeDelta;

        while (this.msAccumulator >= msPerGameSecond) {
            this.msAccumulator -= msPerGameSecond;
            this.second += 1;

            if (this.second >= 60) {
                this.second = 0;
                this.minute += 1;
            }
            if (this.minute >= 60) {
                this.minute = 0;
                this.hour += 1;
            }
            if (this.hour >= 24) {
                this.hour = 0;
                this.day += 1;
                const maxDays = this._getMonthLength(this.year, this.month);
                if (this.day > maxDays) {
                    this.day = 1;
                    this.month += 1;
                    if (this.month > 12) {
                        this.month = 1;
                        this.year += 1;
                    }
                }
            }
        }

        if (!this.weatherLocked) {
            this.weatherElapsedMs += safeDelta;
            if (this.weatherElapsedMs >= this.weatherDurationMs) {
                this._rollSeasonalWeather();
            }
        }

        if (this.weatherTransition < 1) {
            const transitionSpeed = safeDelta / (GameConfig.time.msPerGameHour * 0.4);
            this.weatherTransition = Math.min(1, this.weatherTransition + transitionSpeed);
            if (this.weatherTransition >= 1) {
                this.currentWeather = this.targetWeather;
            }
        }

        const fromProfile = this._getWeatherProfile(this.currentWeather);
        const toProfile = this._getWeatherProfile(this.targetWeather);
        const t = this.weatherTransition;

        this.cloudDensity = fromProfile.clouds + (toProfile.clouds - fromProfile.clouds) * t;
        this.fogDensity = fromProfile.fog + (toProfile.fog - fromProfile.fog) * t;
        this.precipIntensity = fromProfile.precip + (toProfile.precip - fromProfile.precip) * t;
        this.windStrength = fromProfile.wind + (toProfile.wind - fromProfile.wind) * t;

        const targetWetness = fromProfile.wetness + (toProfile.wetness - fromProfile.wetness) * t;
        if (this.wetness < targetWetness) {
            this.wetness = Math.min(targetWetness, this.wetness + safeDelta / 45000);
        } else if (this.wetness > targetWetness) {
            this.wetness = Math.max(targetWetness, this.wetness - safeDelta / 90000);
        }
    },

    getHour() {
        return this.hour;
    },

    getMinute() {
        return this.minute;
    },

    getFloatHour() {
        return this.hour + this.minute / 60 + this.second / 3600;
    },

    getCurrentSeason() {
        if (this.month === 12 || this.month === 1 || this.month === 2) {
            return 'winter';
        }
        if (this.month >= 3 && this.month <= 5) {
            return 'spring';
        }
        if (this.month >= 6 && this.month <= 8) {
            return 'summer';
        }
        return 'autumn';
    },

    getCurrentWeather() {
        return this.weatherTransition >= 0.5 ? this.targetWeather : this.currentWeather;
    },

    isNight() {
        const h = this.getFloatHour();
        const start = GameConfig.environment.lightsOnHourStart;
        const end = GameConfig.environment.lightsOnHourEnd;
        return h >= start || h < end;
    },

    getLampIntensity() {
        const h = this.getFloatHour();
        const start = GameConfig.environment.lightsOnHourStart;
        const end = GameConfig.environment.lightsOnHourEnd;

        if (h >= start + 0.4 || h < end - 0.4) {
            return 1;
        }
        if (h >= start - 0.3 && h < start + 0.4) {
            return (h - (start - 0.3)) / 0.7;
        }
        if (h >= end - 0.4 && h < end + 0.3) {
            return 1 - (h - (end - 0.4)) / 0.7;
        }
        return 0;
    },

    getDaylightFactor() {
        const h = this.getFloatHour();
        if (h >= 8.0 && h <= 17.0) {
            return 1.0;
        }
        if (h > 5.0 && h < 8.0) {
            return 0.14 + ((h - 5.0) / 3.0) * 0.86;
        }
        if (h > 17.0 && h < 20.2) {
            return 1.0 - ((h - 17.0) / 3.2) * 0.86;
        }
        return 0.14;
    },

    getFormattedTime() {
        const hh = String(this.hour).padStart(2, '0');
        const mm = String(this.minute).padStart(2, '0');
        return hh + ':' + mm;
    },

    getFormattedDate() {
        const dd = String(this.day).padStart(2, '0');
        const mm = String(this.month).padStart(2, '0');
        return dd + '.' + mm + '.' + this.year + ' (' + this.day + ' ' + this._monthNames[this.month - 1] + ')';
    }
};
