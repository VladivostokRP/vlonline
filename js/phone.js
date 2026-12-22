const WorldLocations = {
    places: [
        { id: 'plaza_center', name: 'Площадь Борцов Революции (Центр)', district: 'Владивосток • Центр', busRoutes: ['№ 15', '№ 23', '№ 102 (Артём)'], x: 683, y: 580 },
        { id: 'gov_building', name: 'Здание Правительства Приморского края', district: 'Владивосток • Светланская, 22', busRoutes: ['№ 15', '№ 31', '№ 54'], x: 683, y: 310 },
        { id: 'umvd_hq', name: 'Управление МВД по г. Владивостоку', district: 'Владивосток • Карбышева, 4', busRoutes: ['№ 23', '№ 68'], x: 1120, y: 420 },
        { id: 'hospital_vkb1', name: 'ГБУЗ «Владивостокская КБ №1»', district: 'Владивосток • Садовая, 22', busRoutes: ['№ 17', '№ 40', '№ 102 (Артём)'], x: 240, y: 460 },
        { id: 'army_base', name: 'Воинская часть № 30926 / Военкомат', district: 'Пригород • Снеговая Падь', busRoutes: ['№ 68', '№ 95'], x: 1210, y: 610 },
        { id: 'artyom_center', name: 'Автовокзал и Центр г. Артёма', district: 'г. Артём • ул. Кирова', busRoutes: ['№ 102 (Артём)', '№ 106'], x: 160, y: 630 }
    ],

    registerLocation(locObj) {
        if (!locObj || !locObj.id) return;
        if (!this.places.some((p) => p.id === locObj.id)) {
            this.places.push({
                id: locObj.id,
                name: locObj.name || locObj.id,
                district: locObj.district || 'Приморский край',
                busRoutes: locObj.busRoutes || ['№ 15', '№ 102 (Артём)'],
                x: locObj.x || 683,
                y: locObj.y || 550
            });
        }
    },

    getAll() {
        return this.places;
    }
};

const PhoneManager = {
    isOpen: false,
    isScreenOn: false,
    activeApp: 'home',
    homePage: 0,
    wallpaperIdx: 0,
    silentMode: false,
    airplaneMode: false,
    activeGpsId: null,
    phoneNumber: '+7 (914) 705-24-18',
    bankBalance: 145000,

    audioPlayer: null,
    ringtoneAudio: null,
    notifyAudio: null,
    playlist: [
        { title: 'Трек 01 (track1.mp3)', artist: 'Папка mp3pl', url: 'mp3pl/track1.mp3' },
        { title: 'Трек 02 (track2.mp3)', artist: 'Папка mp3pl', url: 'mp3pl/track2.mp3' },
        { title: 'Трек 03 (track3.mp3)', artist: 'Папка mp3pl', url: 'mp3pl/track3.mp3' }
    ],
    currentTrackIdx: 0,
    isPlayingMusic: false,

    contacts: [
        { id: 102, name: 'Дежурная часть УМВД', number: '102', role: 'Экстренная служба' },
        { id: 103, name: 'Скорая помощь ВКБ №1', number: '103', role: 'Экстренная служба' },
        { id: 112, name: 'Единая служба спасения', number: '112', role: 'МЧС России' }
    ],
    chats: {
        102: [
            { from: 'them', text: 'Дежурная часть УМВД по г. Владивостоку на связи. Сообщите о происшествии.', time: '02:10' }
        ]
    },
    activeChatId: null,
    dialBuffer: '',
    callState: null,

    business: {
        owned: false,
        name: 'Автомойка «Золотой Рог»',
        type: 'Автосервис и детейлинг',
        premises: 'Павильон №4 (Океанский пр-т)',
        cashbox: 48500,
        rentPaidDays: 7,
        rentDailyCost: 5000,
        supplies: 65,
        employees: []
    },

    cryptoAssets: [
        { id: 'vlc', name: 'Vladivostok Coin (VLC)', price: 4200, owned: 2 },
        { id: 'pgs', name: 'ПриморскГаз Акции', price: 1850, owned: 5 },
        { id: 'dvg', name: 'Дальневосточное Золото', price: 7600, owned: 0 }
    ],

    bankLogs: [
        { title: 'Зачисление зарплаты (Правительство)', amount: '+85 000 ₽', positive: true },
        { title: 'Оплата связи МТС Приморье', amount: '-650 ₽', positive: false }
    ],
    fines: [
        { id: 401, reason: 'Превышение скорости (Золотой мост)', amount: 1500 }
    ],
    jkhBills: [
        { id: 701, title: 'Электроэнергия и отопление (ДЭК)', amount: 3400, paid: false },
        { id: 702, title: 'Транспортный налог Приморского края', amount: 4800, paid: false }
    ],
    voiceMemos: [
        { id: 1, title: 'Запись совещания №1', duration: '00:42', date: 'Сегодня' }
    ],
    notes: [
        { id: 1, title: 'План рабочей смены', text: 'Провести построение личного состава на площади и проверить посты.' }
    ],

    wallpapers: [
        'linear-gradient(165deg,#0f172a 0%,#1e1b4b 48%,#090d16 100%)',
        'linear-gradient(165deg,#042f2e 0%,#0f172a 52%,#020617 100%)',
        'linear-gradient(165deg,#3b0764 0%,#1e1b4b 50%,#09090b 100%)',
        'linear-gradient(165deg,#1c1917 0%,#292524 50%,#0c0a09 100%)'
    ],
    communityPosts: [
        { org: 'Правительство Приморского края', time: 'Сегодня, 02:15', text: 'Губернатор Приморского края провёл рабочее совещание на центральной площади Владивостока. Все ведомства переведены в штатный режим.' },
        { org: 'УМВД России по Приморскому краю', time: 'Вчера, 22:15', text: 'Напоминаем гражданам о необходимости иметь при себе паспорт и водительское удостоверение при управлении транспортным средством.' }
    ],
    farpostAds: [
        { id: 1, title: 'Продам квартиру в центре Владивостока (ул. Светланская)', price: 14500000, author: 'Алексей Морозов', phone: '+7 (914) 332-11-09', isPlayer: false },
        { id: 2, title: 'Услуги личного водителя-охранника со стажем', price: 25000, author: 'Сергей Новиков', phone: '+7 (914) 612-77-54', isPlayer: false }
    ],
    realtyList: [
        { id: 'flat_svetl', title: 'Квартира-студия, ул. Светланская, 44', price: 4200000, address: 'г. Владивосток, ул. Светланская, д. 44, кв. 12' },
        { id: 'flat_okean', title: '2-комн. квартира, Океанский пр-т, 19', price: 8500000, address: 'г. Владивосток, Океанский пр-т, д. 19, кв. 85' },
        { id: 'house_artyom', title: 'Частный коттедж, г. Артём, ул. Кирова, 28', price: 11200000, address: 'г. Артём, ул. Кирова, д. 28' }
    ],
    dromCars: [
        { key: 'mark2', model: 'Toyota Mark II (JZX100)', bodyType: 'mark2', plate: 'Х100АМ 125', paintColor: '#f8fafc', price: 1850000, specs: '2.5 л (280 л.с.) • Задний привод • Tourer V' },
        { key: 'lc200', model: 'Toyota Land Cruiser 200', bodyType: 'suv_lc200', plate: 'К200ВР 125', paintColor: '#11141a', price: 8900000, specs: '4.5 л Дизель • Полный привод • Люкс' },
        { key: 'm5', model: 'BMW M5 Competition (F90)', bodyType: 'bmw_m5', plate: 'М555ММ 125', paintColor: '#1e3a8a', price: 12500000, specs: '4.4 л (625 л.с.) • Полный привод • Competition' },
        { key: 'g63_civ', model: 'Mercedes-Benz G 63 AMG', bodyType: 'suv_g', plate: 'О063ОО 125', paintColor: '#0f1115', price: 19500000, specs: '4.0 л V8 Biturbo (585 л.с.) • Полный привод' }
    ],
    playerDromListings: [],
    wbSelectedPvz: 'г. Владивосток, ул. Светланская, 33 (ПВЗ №1)',
    wbCatalogSlots: [],
    foodMenu: [
        { name: 'Дальневосточный пян-се (2 шт.)', price: 380, hpGain: 15, tempGain: 0.4 },
        { name: 'Горячий рамен с морепродуктами', price: 690, hpGain: 28, tempGain: 0.8 },
        { name: 'Кофе Американо + круассан', price: 320, hpGain: 10, tempGain: 0.5 }
    ],

    calcDisplay: '0',
    radioStationIdx: 0,
    radioPlaying: false,
    radioStations: ['Владивосток FM (106.4)', 'Дорожное радио (104.2)', 'Русское Радио (105.7)', 'Ретро FM Приморье (88.3)'],
    photosCount: 0,
    gameGrid: [2, 0, 0, 2, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    gameScore: 0,
    gdState: { running: false, playerY: 0, velY: 0, spikeX: 260, score: 0, best: 0, crashed: false, timer: null },
    npcMarketTimer: null,

    container: null,
    _initialized: false,
    init() {
        if (this._initialized) return;
        this._initialized = true;
        this._initAudioSystem();
        this._injectStyles();
        this._createContainer();
        this._startNpcMarketLoop();
        this._hookRadialAndCommands();
        this._bindInputs();
    },

    _initAudioSystem() {
        this.audioPlayer = new Audio();
        this.audioPlayer.volume = 0.65;
        this.audioPlayer.addEventListener('ended', () => {
            this.nextTrack();
        });

        this.ringtoneAudio = new Audio('mp3pl/system/ringtone.mp3');
        this.ringtoneAudio.loop = true;
        this.ringtoneAudio.volume = 0.75;

        this.notifyAudio = new Audio('mp3pl/system/notify.mp3');
        this.notifyAudio.volume = 0.8;
    },

    playNotifySound() {
        if (this.silentMode || this.airplaneMode) return;
        if (this.notifyAudio) {
            this.notifyAudio.currentTime = 0;
            this.notifyAudio.play().catch(() => {});
        }
    },

    startRingtone() {
        if (this.silentMode || this.airplaneMode) return;
        if (this.ringtoneAudio) {
            this.ringtoneAudio.currentTime = 0;
            this.ringtoneAudio.play().catch(() => {});
        }
    },

    stopRingtone() {
        if (this.ringtoneAudio) {
            this.ringtoneAudio.pause();
            this.ringtoneAudio.currentTime = 0;
        }
    },

    nextTrack() {
        if (this.playlist.length === 0) return;
        this.currentTrackIdx = (this.currentTrackIdx + 1) % this.playlist.length;
        this.playCurrentTrack();
    },

    prevTrack() {
        if (this.playlist.length === 0) return;
        this.currentTrackIdx = (this.currentTrackIdx - 1 + this.playlist.length) % this.playlist.length;
        this.playCurrentTrack();
    },

    playCurrentTrack() {
        const track = this.playlist[this.currentTrackIdx];
        if (!track || !this.audioPlayer) return;
        this.audioPlayer.src = track.url;
        this.audioPlayer.play().then(() => {
            this.isPlayingMusic = true;
            if (this.isOpen && this.activeApp === 'player') this.renderPhoneDom();
        }).catch(() => {
            this.isPlayingMusic = false;
            if (typeof HudManager !== 'undefined') {
                HudManager._addSystemMessage('[Плеер] Файл ' + track.url + ' не найден в папке mp3pl/ или загрузите MP3 с диска.', '#f87171');
            }
        });
    },

    togglePlayMusic() {
        if (!this.audioPlayer) return;
        if (this.isPlayingMusic) {
            this.audioPlayer.pause();
            this.isPlayingMusic = false;
            if (this.isOpen && this.activeApp === 'player') this.renderPhoneDom();
        } else {
            this.playCurrentTrack();
        }
    },

    _startNpcMarketLoop() {
        this.npcMarketTimer = setInterval(() => {
            this.processNpcMarketTick(false);
        }, 28000);
    },

    processNpcMarketTick(forceInstant) {
        const npcNames = ['Алексей Соколов', 'Дмитрий Ковалёв', 'Максим Волков', 'Артём Морозов', 'Илья Лебедев'];
        const buyer = npcNames[Math.floor(Math.random() * npcNames.length)];

        if (this.playerDromListings.length > 0 && (forceInstant || Math.random() < 0.45)) {
            const listing = this.playerDromListings.shift();
            this.bankBalance += listing.price;
            this.bankLogs.unshift({
                title: 'Дром: продажа ' + listing.model,
                amount: '+' + HudManager._formatNumber(listing.price) + ' ₽',
                positive: true
            });

            if (typeof GarageManager !== 'undefined') {
                if (typeof VehicleManager !== 'undefined') {
                    VehicleManager.despawnVehicleBySpecId(listing.carId);
                }
                GarageManager.ownedCars = GarageManager.ownedCars.filter((c) => c.id !== listing.carId);
            }

            this.playNotifySound();
            if (typeof HudManager !== 'undefined') {
                HudManager._addSystemMessage('[Дром 125 • СМС] Покупатель ' + buyer + ' выкупил ваш «' + listing.model + '» [' + listing.plate + '] за ' + HudManager._formatNumber(listing.price) + ' ₽!', '#4ade80');
            }
            if (this.isOpen) this.renderPhoneDom();
            return true;
        }

        const playerAdIdx = this.farpostAds.findIndex((a) => a.isPlayer);
        if (playerAdIdx !== -1 && (forceInstant || Math.random() < 0.5)) {
            const ad = this.farpostAds.splice(playerAdIdx, 1)[0];
            this.bankBalance += ad.price;
            this.bankLogs.unshift({
                title: 'Фарпост: продажа по объявлению',
                amount: '+' + HudManager._formatNumber(ad.price) + ' ₽',
                positive: true
            });
            this.playNotifySound();
            if (typeof HudManager !== 'undefined') {
                HudManager._addSystemMessage('[Фарпост • СМС] Гражданин ' + buyer + ' откликнулся и оплатил «' + ad.title + '» (+' + HudManager._formatNumber(ad.price) + ' ₽)!', '#4ade80');
            }
            if (this.isOpen) this.renderPhoneDom();
            return true;
        }

        return false;
    },

    _injectStyles() {
        const st = document.createElement('style');
        st.textContent = '' +
            '#vl-phone-wrap { position:absolute; right:46px; bottom:24px; width:344px; height:692px; z-index:75; perspective:1700px; display:none; flex-direction:column; align-items:center; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Inter",sans-serif; }' +
            '.vl-phone-chassis { width:336px; height:654px; border-radius:50px; background:linear-gradient(145deg,#52525b 0%,#18181b 38%,#27272a 75%,#3f3f46 100%); padding:11px; box-shadow:0 34px 85px rgba(0,0,0,0.94), inset 0 0 0 2px #71717a, inset 0 0 10px rgba(255,255,255,0.28); transform-style:preserve-3d; transition:transform 0.55s cubic-bezier(0.22,1,0.36,1), opacity 0.4s ease; transform:translateX(130px) translateY(60px) rotateY(-28deg) scale(0.86); opacity:0; position:relative; }' +
            '.vl-phone-chassis.vl-ph-raised { transform:translateX(0px) translateY(0px) rotateY(-4deg) scale(1); opacity:1; }' +
            '.vl-phone-chassis.vl-ph-active { transform:translateX(0px) translateY(0px) rotateY(0deg) scale(1); opacity:1; }' +
            '.vl-phone-chassis.vl-ph-exit { transform:translateX(145px) translateY(80px) rotateY(-30deg) scale(0.82); opacity:0; }' +
            '.vl-phone-screen { width:100%; height:100%; border-radius:40px; overflow:hidden; position:relative; background:#050608; display:flex; flex-direction:column; color:#ffffff; box-shadow:inset 0 0 0 1px rgba(255,255,255,0.08); }' +
            '.vl-phone-off-layer { position:absolute; inset:0; background:radial-gradient(circle at 26% 18%,rgba(255,255,255,0.09) 0%,rgba(8,10,15,0.97) 52%,#020305 100%); z-index:30; display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer; transition:opacity 0.42s ease, transform 0.42s ease; }' +
            '.vl-phone-off-layer.vl-screen-awake { opacity:0; transform:scale(1.06); pointer-events:none; }' +
            '.vl-phone-hint-bar { margin-top:10px; display:flex; align-items:center; gap:8px; color:#f8fafc; font-size:13px; font-weight:600; text-shadow:0 2px 6px rgba(0,0,0,0.95); }' +
            '.vl-esc-badge { background:rgba(15,20,30,0.88); border:1px solid rgba(255,255,255,0.28); border-radius:6px; padding:2px 8px; font-size:11px; font-weight:800; letter-spacing:0.6px; }' +
            '.vl-app-icon-btn { display:flex; flex-direction:column; align-items:center; gap:4px; cursor:pointer; transition:transform 0.14s ease; }' +
            '.vl-app-icon-btn:hover { transform:scale(1.07); }' +
            '.vl-app-tile { width:52px; height:52px; border-radius:14px; display:flex; align-items:center; justify-content:center; box-shadow:0 6px 16px rgba(0,0,0,0.48), inset 0 1px 1px rgba(255,255,255,0.28); }' +
            '.vl-ph-scroll::-webkit-scrollbar { width:3px; }' +
            '.vl-ph-scroll::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.24); border-radius:3px; }';
        document.head.appendChild(st);
    },

    _createContainer() {
        const frame = document.getElementById('viewport-frame') || document.body;
        const wrap = document.createElement('div');
        wrap.id = 'vl-phone-wrap';
        frame.appendChild(wrap);
        this.container = wrap;
    },

    _bindInputs() {
        window.addEventListener('keydown', (e) => {
            if (!this.isOpen) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                this.closeAnimated();
            }
            if (this.activeApp === 'gd' && (e.code === 'Space' || e.key === 'ArrowUp')) {
                e.preventDefault();
                this._gdJump();
            }
        });
    },

    openPhone() {
        if (this.isOpen) return;
        this.isOpen = true;
        this.isScreenOn = false;
        this.activeApp = 'home';

        this.container.style.display = 'flex';
        this.renderPhoneDom();

        const chassis = document.getElementById('vl-phone-chassis');
        if (chassis) {
            requestAnimationFrame(() => {
                chassis.classList.add('vl-ph-raised');
            });
        }
    },

    wakeScreen() {
        if (this.isScreenOn) return;
        this.isScreenOn = true;
        const offLayer = document.getElementById('vl-phone-off-layer');
        const chassis = document.getElementById('vl-phone-chassis');
        if (offLayer) offLayer.classList.add('vl-screen-awake');
        if (chassis) {
            chassis.classList.remove('vl-ph-raised');
            chassis.classList.add('vl-ph-active');
        }
    },

    closeAnimated() {
        if (!this.isOpen) return;
        this.isOpen = false;
        this.stopRingtone();
        if (this.gdState.timer) {
            clearInterval(this.gdState.timer);
            this.gdState.timer = null;
        }
        const offLayer = document.getElementById('vl-phone-off-layer');
        const chassis = document.getElementById('vl-phone-chassis');

        if (offLayer) offLayer.classList.remove('vl-screen-awake');
        setTimeout(() => {
            if (chassis) {
                chassis.classList.remove('vl-ph-raised', 'vl-ph-active');
                chassis.classList.add('vl-ph-exit');
            }
            setTimeout(() => {
                this.container.style.display = 'none';
                this.container.innerHTML = '';
            }, 380);
        }, 200);
    },
    _getStatusBarHtml() {
        const timeStr = (typeof TimeManager !== 'undefined') ? TimeManager.getFormattedTime() : '14:32';
        const netText = this.airplaneMode ? '✈' : '5G';
        return '' +
            '<div style="height:36px;padding:8px 22px 0;display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:700;color:#ffffff;flex-shrink:0;position:relative;z-index:10;">' +
            '  <span>' + timeStr + '</span>' +
            '  <div style="width:94px;height:22px;background:#000000;border-radius:14px;display:flex;align-items:center;justify-content:flex-end;padding-right:8px;">' +
            '    <div style="width:7px;height:7px;border-radius:50%;background:#1e293b;border:1px solid #334155;"></div>' +
            '  </div>' +
            '  <div style="display:flex;align-items:center;gap:5px;font-size:11px;">' +
            '    <span>' + netText + '</span>' +
            '    <div style="width:20px;height:10px;border:1.2px solid rgba(255,255,255,0.75);border-radius:3px;padding:1px;"><div style="width:82%;height:100%;background:#4ade80;border-radius:1.5px;"></div></div>' +
            '  </div>' +
            '</div>';
    },

    _getAppIconSvg(id) {
        const map = {
            soroka: '<path d="M8,12 C8,9 11,7 15,7 H25 C29,7 32,9 32,12 V23 C32,26 29,28 25,28 H17 L10,33 V28 C9,27 8,25 8,23 Z" fill="#fff"/>',
            bank: '<polygon points="20,7 33,14 7,14" fill="#fff"/><rect x="10" y="16" width="3.5" height="12" fill="#fff"/><rect x="18.2" y="16" width="3.5" height="12" fill="#fff"/><rect x="26.5" y="16" width="3.5" height="12" fill="#fff"/><rect x="7" y="30" width="26" height="3" fill="#fff"/>',
            business: '<rect x="9" y="10" width="22" height="22" rx="3" fill="#fff"/><rect x="13" y="14" width="5" height="5" fill="#1e3a8a"/><rect x="22" y="14" width="5" height="5" fill="#1e3a8a"/><rect x="17" y="23" width="6" height="9" fill="#1e3a8a"/>',
            drom: '<path d="M8,24 L11,15 H29 L32,24 H34 V29 H30 V27 H10 V29 H6 V24 Z" fill="#fff"/>',
            wb: '<text x="20" y="25" text-anchor="middle" fill="#fff" font-size="15" font-weight="900" font-family="Arial">WB</text>',
            farpost: '<rect x="9" y="10" width="22" height="20" rx="4" fill="#fff"/><line x1="13" y1="16" x2="27" y2="16" stroke="#ea580c" stroke-width="2.5"/><line x1="13" y1="21" x2="23" y2="21" stroke="#ea580c" stroke-width="2.5"/>',
            gosuslugi: '<circle cx="20" cy="20" r="11" fill="none" stroke="#fff" stroke-width="3"/><path d="M15,20 L19,24 L26,16" stroke="#fff" stroke-width="3" fill="none"/>',
            gis: '<path d="M20,8 C14,8 10,12 10,18 C10,25 20,33 20,33 C20,33 30,25 30,18 C30,12 26,8 20,8 Z" fill="#fff"/>',
            taxi: '<rect x="9" y="15" width="9" height="5" fill="#18181b"/><rect x="22" y="15" width="9" height="5" fill="#18181b"/><rect x="15" y="21" width="10" height="5" fill="#18181b"/>',
            bus: '<rect x="10" y="9" width="20" height="21" rx="4" fill="#fff"/><rect x="13" y="12" width="14" height="8" fill="#0284c7"/><circle cx="14" cy="25" r="2" fill="#0284c7"/><circle cx="26" cy="25" r="2" fill="#0284c7"/>',
            player: '<circle cx="20" cy="20" r="12" fill="none" stroke="#fff" stroke-width="2.5"/><polygon points="17,14 27,20 17,26" fill="#fff"/>',
            gd: '<rect x="10" y="10" width="20" height="20" rx="3" fill="#fde047" stroke="#0f172a" stroke-width="2"/><rect x="14" y="15" width="4" height="4" fill="#0f172a"/><rect x="22" y="15" width="4" height="4" fill="#0f172a"/>',
            game2048: '<text x="20" y="25" text-anchor="middle" fill="#fff" font-size="13" font-weight="900" font-family="Arial">2048</text>',
            jobs: '<rect x="8" y="14" width="24" height="17" rx="3" fill="#fff"/><path d="M15,14 V10 H25 V14" fill="none" stroke="#fff" stroke-width="2.5"/>',
            freelance: '<rect x="8" y="10" width="24" height="16" rx="2" fill="#fff"/><rect x="5" y="28" width="30" height="3" rx="1.5" fill="#fff"/>',
            realty: '<polygon points="20,8 33,19 29,19 29,31 11,31 11,19 7,19" fill="#fff"/>',
            food: '<circle cx="20" cy="21" r="11" fill="#fff"/><path d="M13,15 Q20,8 27,15" stroke="#fff" stroke-width="2.5" fill="none"/>',
            crypto: '<polyline points="9,26 16,19 22,23 31,12" fill="none" stroke="#fff" stroke-width="3"/>',
            garage_app: '<rect x="8" y="15" width="24" height="16" rx="2" fill="#fff"/><line x1="12" y1="21" x2="28" y2="21" stroke="#1e293b" stroke-width="2"/><line x1="12" y1="26" x2="28" y2="26" stroke="#1e293b" stroke-width="2"/>',
            jkh: '<rect x="11" y="8" width="18" height="24" rx="2" fill="#fff"/><line x1="15" y1="14" x2="25" y2="14" stroke="#0284c7" stroke-width="2"/><line x1="15" y1="20" x2="25" y2="20" stroke="#0284c7" stroke-width="2"/>',
            news: '<rect x="9" y="9" width="22" height="22" rx="3" fill="#fff"/><rect x="12" y="13" width="16" height="5" fill="#0284c7"/>',
            radio: '<rect x="9" y="14" width="22" height="16" rx="3" fill="#fff"/><line x1="13" y1="14" x2="26" y2="8" stroke="#fff" stroke-width="2.5"/>',
            camera: '<rect x="8" y="13" width="24" height="17" rx="4" fill="#fff"/><circle cx="20" cy="21.5" r="5" fill="#18181b"/>',
            voice: '<rect x="17" y="9" width="6" height="14" rx="3" fill="#fff"/><path d="M12,20 C12,26 28,26 28,20" fill="none" stroke="#fff" stroke-width="2.5"/>',
            notes: '<rect x="10" y="8" width="20" height="24" rx="3" fill="#fff"/><rect x="10" y="8" width="20" height="6" rx="2" fill="#f59e0b"/>',
            phone: '<path d="M12,9 L16,9 L18,15 L15,17 C16.5,20.5 19.5,23.5 23,25 L25,22 L31,24 L31,28 C31,30 29,31 27,31 C16,30 9,23 9,13 C9,11 10,9 12,9 Z" fill="#fff"/>',
            contacts: '<circle cx="20" cy="15" r="6" fill="#fff"/><path d="M10,31 C10,25 30,25 30,31 Z" fill="#fff"/>',
            calc: '<rect x="11" y="8" width="18" height="24" rx="3" fill="#fff"/><rect x="14" y="11" width="12" height="5" fill="#18181b"/>',
            settings: '<circle cx="20" cy="20" r="6" fill="none" stroke="#fff" stroke-width="3.5"/><circle cx="20" cy="20" r="11" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>'
        };
        return '<svg viewBox="0 0 40 40" style="width:26px;height:26px;">' + (map[id] || map.settings) + '</svg>';
    },

    renderPhoneDom() {
        const wp = this.wallpapers[this.wallpaperIdx % this.wallpapers.length];
        const screenContent = this.activeApp === 'home'
            ? this._renderHomeScreenHtml()
            : this._renderAppWrapperHtml(this.activeApp);

        const offLayerHtml = !this.isScreenOn
            ? '<div class="vl-phone-off-layer" id="vl-phone-off-layer" title="Нажмите ЛКМ, чтобы включить экран">' +
              '  <div style="width:54px;height:54px;border-radius:50%;border:1.5px solid rgba(255,255,255,0.22);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.7);font-size:21px;">⏻</div>' +
              '  <div style="margin-top:12px;font-size:12px;color:rgba(255,255,255,0.55);font-weight:600;">Нажмите ЛКМ для включения</div>' +
              '</div>'
            : '';

        this.container.innerHTML = '' +
            '<div class="vl-phone-chassis ' + (this.isScreenOn ? 'vl-ph-active' : 'vl-ph-raised') + '" id="vl-phone-chassis">' +
            '  <div class="vl-phone-screen" style="background:' + wp + ';">' +
            offLayerHtml +
            this._getStatusBarHtml() +
            '    <div style="flex:1;display:flex;flex-direction:column;overflow:hidden;">' + screenContent + '</div>' +
            '    <div style="height:22px;display:flex;align-items:center;justify-content:center;flex-shrink:0;cursor:pointer;" id="vl-phone-home-bar" title="На главный экран">' +
            '      <div style="width:118px;height:4.5px;border-radius:3px;background:rgba(255,255,255,0.82);"></div>' +
            '    </div>' +
            '  </div>' +
            '</div>' +
            '<div class="vl-phone-hint-bar"><span class="vl-esc-badge">ESC</span><span>Убрать телефон</span></div>';

        this._bindScreenEvents();
    },

    _renderHomeScreenHtml() {
        const pages = [
            [
                { id: 'soroka', name: 'Сорока', bg: 'linear-gradient(135deg,#2563eb,#1d4ed8)' },
                { id: 'bank', name: 'Банк 125', bg: 'linear-gradient(135deg,#16a34a,#15803d)' },
                { id: 'business', name: 'Бизнес', bg: 'linear-gradient(135deg,#1e40af,#172554)' },
                { id: 'drom', name: 'Дром 125', bg: 'linear-gradient(135deg,#dc2626,#991b1b)' },
                { id: 'wb', name: 'WB Маркет', bg: 'linear-gradient(135deg,#9333ea,#6b21a8)' },
                { id: 'farpost', name: 'Фарпост', bg: 'linear-gradient(135deg,#ea580c,#c2410c)' },
                { id: 'gosuslugi', name: 'Госуслуги', bg: 'linear-gradient(135deg,#0284c7,#1d4ed8)' },
                { id: 'gis', name: '2ГИС', bg: 'linear-gradient(135deg,#22c55e,#16a34a)' },
                { id: 'taxi', name: 'Такси 25', bg: 'linear-gradient(135deg,#eab308,#ca8a04)' },
                { id: 'bus', name: 'Автобусы', bg: 'linear-gradient(135deg,#0284c7,#0369a1)' },
                { id: 'player', name: 'Музыка', bg: 'linear-gradient(135deg,#e11d48,#9f1239)' },
                { id: 'gd', name: 'Geom. Dash', bg: 'linear-gradient(135deg,#0ea5e9,#2563eb)' }
            ],
            [
                { id: 'jobs', name: 'Работа', bg: 'linear-gradient(135deg,#0d9488,#0f766e)' },
                { id: 'freelance', name: 'Фриланс', bg: 'linear-gradient(135deg,#4f46e5,#3730a3)' },
                { id: 'realty', name: 'ДомКлик', bg: 'linear-gradient(135deg,#059669,#065f46)' },
                { id: 'food', name: 'Еда 25', bg: 'linear-gradient(135deg,#f59e0b,#b45309)' },
                { id: 'crypto', name: 'Биржа', bg: 'linear-gradient(135deg,#7c3aed,#4c1d95)' },
                { id: 'garage_app', name: 'Мой Гараж', bg: 'linear-gradient(135deg,#334155,#0f172a)' },
                { id: 'jkh', name: 'ЖКХ/Налог', bg: 'linear-gradient(135deg,#0369a1,#1e3a8a)' },
                { id: 'news', name: 'VL News', bg: 'linear-gradient(135deg,#0284c7,#0c4a6e)' },
                { id: 'radio', name: 'Радио', bg: 'linear-gradient(135deg,#db2777,#831843)' },
                { id: 'camera', name: 'Камера', bg: 'linear-gradient(135deg,#475569,#1e293b)' },
                { id: 'voice', name: 'Диктофон', bg: 'linear-gradient(135deg,#dc2626,#7f1d1d)' },
                { id: 'notes', name: 'Заметки', bg: 'linear-gradient(135deg,#eab308,#a16207)' }
            ],
            [
                { id: 'game2048', name: 'Игра 2048', bg: 'linear-gradient(135deg,#d97706,#92400e)' }
            ]
        ];

        const dockApps = [
            { id: 'phone', name: 'Звонки', bg: 'linear-gradient(135deg,#22c55e,#15803d)' },
            { id: 'contacts', name: 'Контакты', bg: 'linear-gradient(135deg,#64748b,#334155)' },
            { id: 'calc', name: 'Калькул.', bg: 'linear-gradient(135deg,#f97316,#c2410c)' },
            { id: 'settings', name: 'Настройки', bg: 'linear-gradient(135deg,#52525b,#27272a)' }
        ];

        const currentList = pages[this.homePage] || pages[0];
        let gridHtml = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:13px 6px;padding:14px 14px 0;">';
        currentList.forEach((a) => {
            gridHtml += '' +
                '<div class="vl-app-icon-btn" data-app="' + a.id + '">' +
                '  <div class="vl-app-tile" style="background:' + a.bg + ';">' + this._getAppIconSvg(a.id) + '</div>' +
                '  <div style="font-size:10px;font-weight:600;color:#f8fafc;text-shadow:0 1px 3px rgba(0,0,0,0.85);text-align:center;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + a.name + '</div>' +
                '</div>';
        });
        gridHtml += '</div>';

        let dotsHtml = '<div style="display:flex;justify-content:center;gap:7px;margin-top:auto;padding-bottom:8px;">';
        for (let p = 0; p < pages.length; p++) {
            const active = p === this.homePage;
            dotsHtml += '<div class="vl-page-dot" data-page="' + p + '" style="width:' + (active ? '16px' : '7px') + ';height:7px;border-radius:4px;background:' + (active ? '#ffffff' : 'rgba(255,255,255,0.35)') + ';cursor:pointer;transition:0.2s;"></div>';
        }
        dotsHtml += '</div>';

        const weatherTemp = (typeof HudManager !== 'undefined') ? HudManager.playerState.airTemp : -15;

        let dockHtml = '<div style="margin:0 14px 6px;padding:9px 10px;border-radius:24px;background:rgba(255,255,255,0.14);backdrop-filter:blur(12px);display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">';
        dockApps.forEach((a) => {
            dockHtml += '' +
                '<div class="vl-app-icon-btn" data-app="' + a.id + '">' +
                '  <div class="vl-app-tile" style="width:50px;height:50px;background:' + a.bg + ';">' + this._getAppIconSvg(a.id) + '</div>' +
                '</div>';
        });
        dockHtml += '</div>';

        return '' +
            '<div style="margin:10px 14px 0;padding:11px 14px;border-radius:18px;background:rgba(15,23,42,0.58);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.12);display:flex;justify-content:space-between;align-items:center;">' +
            '  <div>' +
            '    <div style="font-size:10.5px;color:#93c5fd;font-weight:700;">ВЛАДИВОСТОК / АРТЁМ</div>' +
            '    <div style="font-size:21px;font-weight:800;">' + (weatherTemp > 0 ? '+' + weatherTemp : weatherTemp) + '°</div>' +
            '  </div>' +
            '  <div style="text-align:right;">' +
            '    <div style="font-size:10.5px;color:#cbd5e1;">Карта Приморье</div>' +
            '    <div style="font-size:14.5px;font-weight:800;color:#4ade80;">' + HudManager._formatNumber(this.bankBalance) + ' ₽</div>' +
            '  </div>' +
            '</div>' +
            gridHtml +
            dotsHtml +
            dockHtml;
    },
    _renderAppWrapperHtml(appId) {
        const titles = {
            soroka: 'Сорока Мессенджер',
            bank: 'Банк Приморье 125',
            business: 'Бизнес Про',
            drom: 'Дром 125 • Авторынок',
            wb: 'WB Маркет (ПВЗ)',
            farpost: 'Фарпост / Авито',
            gosuslugi: 'Госуслуги 125',
            gis: '2ГИС Навигатор',
            taxi: 'Такси Приморье',
            bus: 'Автобусы 125',
            player: 'Музыка (MP3 Плеер)',
            gd: 'Geometry Dash',
            jobs: 'Работа Приморье',
            freelance: 'Фриланс 25',
            realty: 'ДомКлик • Жильё',
            food: 'Яндекс Еда 25',
            crypto: 'Биржа Приморья',
            garage_app: 'Мой Гараж',
            jkh: 'ЖКХ и Налоги',
            news: 'VL News Приморье',
            radio: 'Радио Владивосток',
            camera: 'Камера',
            voice: 'Диктофон',
            notes: 'Заметки',
            game2048: 'Игра 2048',
            phone: 'Телефон и 112',
            contacts: 'Контакты',
            calc: 'Калькулятор',
            settings: 'Настройки'
        };

        return '' +
            '<div style="height:40px;padding:0 14px;display:flex;align-items:center;justify-content:space-between;background:rgba(10,13,20,0.85);border-bottom:1px solid rgba(255,255,255,0.08);flex-shrink:0;">' +
            '  <button id="vl-app-back" style="background:none;border:none;color:#38bdf8;font-size:13px;font-weight:700;cursor:pointer;">‹ Домой</button>' +
            '  <div style="font-size:13px;font-weight:800;color:#ffffff;">' + (titles[appId] || appId) + '</div>' +
            '  <div style="width:44px;"></div>' +
            '</div>' +
            '<div class="vl-ph-scroll" style="flex:1;overflow-y:auto;padding:12px 14px;background:rgba(8,10,16,0.92);">' +
            this._renderAppBodyHtml(appId) +
            '</div>';
    },

    _renderAppBodyHtml(id) {
        const cash = (typeof HudManager !== 'undefined') ? HudManager.playerState.money : 0;

        if (id === 'soroka') {
            const m = (typeof RadialMenu !== 'undefined') ? RadialMenu.playerMembership : null;
            const canPost = m && m.factionId && m.rank >= 8;
            let html = '';
            if (canPost) {
                html += '<div style="margin-bottom:10px;display:flex;gap:6px;"><input id="vl-srk-post-inp" type="text" placeholder="Пост от имени фракции..." style="flex:1;padding:7px 9px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11.5px;outline:none;"><button id="vl-srk-post-btn" style="padding:7px 10px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:700;font-size:11px;cursor:pointer;">Пост</button></div>';
            }
            html += '<div style="font-size:11px;font-weight:800;color:#60a5fa;margin-bottom:6px;">ОФИЦИАЛЬНЫЕ СООБЩЕСТВА</div>';
            this.communityPosts.forEach((p) => {
                html += '<div style="padding:9px 10px;border-radius:10px;background:#111827;border:1px solid #1f2937;margin-bottom:7px;"><div style="font-size:11.5px;font-weight:800;color:#93c5fd;">' + p.org + '</div><div style="font-size:9.5px;color:#64748b;margin-bottom:4px;">' + p.time + '</div><div style="font-size:11.5px;color:#e2e8f0;line-height:1.35;">' + p.text + '</div></div>';
            });
            html += '<div style="font-size:11px;font-weight:800;color:#4ade80;margin:10px 0 6px;">ЛИЧНЫЕ СООБЩЕНИЯ</div>';
            this.contacts.forEach((c) => {
                const msgs = this.chats[c.id] || [];
                const last = msgs.length > 0 ? msgs[msgs.length - 1].text : 'Нажмите, чтобы написать';
                html += '<div class="vl-srk-chat-open" data-cid="' + c.id + '" style="padding:8px 10px;border-radius:10px;background:#1e293b;margin-bottom:6px;cursor:pointer;"><div style="font-size:12px;font-weight:700;">' + c.name + '</div><div style="font-size:10.5px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + last + '</div></div>';
            });
            if (this.activeChatId) {
                const cObj = this.contacts.find((c) => c.id === this.activeChatId);
                const msgs = this.chats[this.activeChatId] || [];
                html += '<div style="margin-top:8px;padding:9px;border-radius:10px;background:#0f172a;border:1px solid #334155;"><div style="font-size:11.5px;font-weight:800;color:#38bdf8;margin-bottom:6px;">Чат: ' + (cObj ? cObj.name : '') + '</div>';
                msgs.forEach((msg) => {
                    html += '<div style="font-size:11px;margin-bottom:4px;color:' + (msg.from === 'me' ? '#86efac' : '#e2e8f0') + ';"><strong>' + (msg.from === 'me' ? 'Вы: ' : 'Собеседник: ') + '</strong>' + msg.text + '</div>';
                });
                html += '<div style="display:flex;gap:5px;margin-top:6px;"><input id="vl-srk-msg-inp" type="text" placeholder="Сообщение..." style="flex:1;padding:6px 8px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:11px;"><button id="vl-srk-msg-send" style="padding:6px 9px;border-radius:6px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:11px;cursor:pointer;">➤</button></div></div>';
            }
            return html;
        }

        if (id === 'bank') {
            let logsHtml = '';
            this.bankLogs.slice(0, 5).forEach((l) => {
                logsHtml += '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #1e293b;font-size:11px;"><span style="color:#cbd5e1;">' + l.title + '</span><strong style="color:' + (l.positive ? '#4ade80' : '#f87171') + ';">' + l.amount + '</strong></div>';
            });
            return '' +
                '<div style="padding:14px;border-radius:14px;background:linear-gradient(135deg,#166534,#14532d);margin-bottom:10px;">' +
                '  <div style="font-size:10.5px;color:#bbf7d0;">Счёт Приморье Банк</div>' +
                '  <div style="font-size:22px;font-weight:900;margin:3px 0;">' + HudManager._formatNumber(this.bankBalance) + ' ₽</div>' +
                '  <div style="font-size:11px;color:#dcfce7;">Наличные: ' + HudManager._formatNumber(cash) + ' ₽</div>' +
                '</div>' +
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:10px;">' +
                '  <button id="vl-bank-dep" style="padding:8px;border-radius:8px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:11.5px;cursor:pointer;">Пополнить 10 000 ₽</button>' +
                '  <button id="vl-bank-wdr" style="padding:8px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:700;font-size:11.5px;cursor:pointer;">Снять 10 000 ₽</button>' +
                '</div>' +
                '<div style="padding:9px;border-radius:10px;background:#111827;margin-bottom:10px;">' +
                '  <div style="font-size:11px;font-weight:700;margin-bottom:5px;">Перевод по ID гражданина</div>' +
                '  <div style="display:flex;gap:5px;"><input id="vl-tr-id" type="number" placeholder="ID" style="width:52px;padding:6px;border-radius:6px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;"><input id="vl-tr-sum" type="number" placeholder="Сумма" style="flex:1;padding:6px;border-radius:6px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:11px;"><button id="vl-tr-btn" style="padding:6px 10px;border-radius:6px;border:none;background:#16a34a;color:#fff;font-weight:700;font-size:11px;cursor:pointer;">Ок</button></div>' +
                '</div>' +
                '<div style="font-size:11px;font-weight:800;color:#94a3b8;margin-bottom:4px;">ИСТОРИЯ ОПЕРАЦИЙ</div>' + logsHtml;
        }

        if (id === 'business') {
            const b = this.business;
            if (!b.owned) {
                return '' +
                    '<div style="padding:14px;border-radius:12px;background:#111827;border:1px solid #1e293b;text-align:center;">' +
                    '  <div style="font-size:14px;font-weight:800;margin-bottom:6px;">Регистрация ИП / ООО</div>' +
                    '  <div style="font-size:11.5px;color:#94a3b8;margin-bottom:12px;">Приобретите коммерческое помещение и откройте собственный бизнес в Приморском крае.</div>' +
                    '  <div style="font-size:15px;font-weight:900;color:#4ade80;margin-bottom:10px;">Стоимость лицензии и помещения: 250 000 ₽</div>' +
                    '  <button id="vl-biz-buy" style="width:100%;padding:10px;border-radius:9px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:12.5px;cursor:pointer;">Открыть бизнес</button>' +
                    '</div>';
            }
            let empHtml = b.employees.length === 0
                ? '<div style="font-size:11px;color:#64748b;">Штат пуст. Наймите сотрудников.</div>'
                : b.employees.map((e, idx) => '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid #1e293b;font-size:11px;"><span>' + e + '</span><button class="vl-biz-fire" data-idx="' + idx + '" style="padding:3px 7px;border-radius:5px;border:none;background:#dc2626;color:#fff;font-size:10px;cursor:pointer;">Уволить</button></div>').join('');

            return '' +
                '<div style="padding:11px;border-radius:11px;background:#1e293b;margin-bottom:8px;">' +
                '  <div style="font-size:14px;font-weight:900;color:#38bdf8;">' + b.name + '</div>' +
                '  <div style="font-size:10.5px;color:#cbd5e1;">Помещение: ' + b.premises + '</div>' +
                '  <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:11.5px;"><span>Касса: <strong style="color:#4ade80;">' + HudManager._formatNumber(b.cashbox) + ' ₽</strong></span><span>Аренда: <strong>' + b.rentPaidDays + ' дн.</strong></span></div>' +
                '  <div style="font-size:11px;margin-top:3px;">Закупка расходников: <strong>' + b.supplies + '%</strong></div>' +
                '</div>' +
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:9px;">' +
                '  <button id="vl-biz-rename" style="padding:7px;border-radius:7px;border:none;background:#334155;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">Сменить название</button>' +
                '  <button id="vl-biz-collect" style="padding:7px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">Снять кассу</button>' +
                '  <button id="vl-biz-rent" style="padding:7px;border-radius:7px;border:none;background:#2563eb;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">Оплатить взнос (5к)</button>' +
                '  <button id="vl-biz-supply" style="padding:7px;border-radius:7px;border:none;background:#d97706;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">Закупить товар (3к)</button>' +
                '</div>' +
                '<div style="padding:9px;border-radius:10px;background:#111827;">' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span style="font-size:11.5px;font-weight:800;">Сотрудники (' + b.employees.length + ')</span><button id="vl-biz-hire" style="padding:4px 8px;border-radius:6px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:10.5px;cursor:pointer;">+ Нанять</button></div>' +
                empHtml +
                '</div>';
        }

        if (id === 'drom') {
            let html = '<div style="font-size:11px;font-weight:800;color:#f87171;margin-bottom:6px;">АВТОСАЛОН ДРОМ 125 (ПОКУПКА)</div>';
            this.dromCars.forEach((c) => {
                html += '' +
                    '<div style="padding:9px 10px;border-radius:10px;background:#111827;border:1px solid #1f2937;margin-bottom:7px;">' +
                    '  <div style="font-size:12.5px;font-weight:800;">' + c.model + '</div>' +
                    '  <div style="font-size:10px;color:#94a3b8;margin:2px 0;">' + c.specs + '</div>' +
                    '  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">' +
                    '    <strong style="color:#4ade80;font-size:12px;">' + HudManager._formatNumber(c.price) + ' ₽</strong>' +
                    '    <button class="vl-drom-buy" data-key="' + c.key + '" style="padding:5px 10px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-weight:700;font-size:11px;cursor:pointer;">Купить в гараж</button>' +
                    '  </div>' +
                    '</div>';
            });

            html += '<div style="font-size:11px;font-weight:800;color:#38bdf8;margin:10px 0 6px;">ПРОДАЖА СВОЕГО АВТО НПС</div>';
            const myCars = (typeof GarageManager !== 'undefined') ? GarageManager.ownedCars : [];
            if (myCars.length === 0) {
                html += '<div style="font-size:11px;color:#64748b;">В личном гараже нет авто для продажи.</div>';
            } else {
                myCars.forEach((mc) => {
                    const alreadyListed = this.playerDromListings.some((l) => l.carId === mc.id);
                    html += '<div style="padding:8px 10px;border-radius:9px;background:#1e293b;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;"><div><div style="font-size:11.5px;font-weight:700;">' + mc.model + '</div><div style="font-size:10px;color:#94a3b8;">' + mc.plate + '</div></div>' + (alreadyListed ? '<span style="font-size:10.5px;color:#fde047;font-weight:700;">В продаже...</span>' : '<button class="vl-drom-sell-btn" data-cid="' + mc.id + '" style="padding:5px 9px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-weight:700;font-size:10.5px;cursor:pointer;">Создать карточку</button>') + '</div>';
                });
            }
            return html;
        }

        if (id === 'wb') {
            let itemsHtml = '';
            this.wbProducts.forEach((p) => {
                itemsHtml += '<div style="padding:8px 10px;border-radius:9px;background:#1e1b4b;border:1px solid #312e81;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;"><div><div style="font-size:12px;font-weight:700;">' + p.name + '</div><div style="font-size:10px;color:#c4b5fd;">' + p.badge + ' • ' + HudManager._formatNumber(p.price) + ' ₽</div></div><button class="vl-wb-buy" data-iid="' + p.itemId + '" data-price="' + p.price + '" style="padding:5px 10px;border-radius:6px;border:none;background:#a855f7;color:#fff;font-weight:700;font-size:11px;cursor:pointer;">Заказать</button></div>';
            });
            return '' +
                '<div style="padding:9px 10px;border-radius:9px;background:#2e1065;margin-bottom:9px;font-size:11px;">' +
                '  <div style="color:#d8b4fe;font-weight:700;">Пункт выдачи (ПВЗ):</div>' +
                '  <div style="color:#fff;font-weight:600;margin-top:2px;">' + this.wbSelectedPvz + '</div>' +
                '</div>' +
                itemsHtml +
                '<div style="margin-top:8px;padding:10px;border-radius:9px;border:1px dashed #6b21a8;text-align:center;font-size:10.5px;color:#a855f7;">[Резерв под расширенный каталог WB и здание ПВЗ]</div>';
        }

        if (id === 'farpost') {
            let html = '<button id="vl-fp-add" style="width:100%;padding:8px;border-radius:8px;border:none;background:#ea580c;color:#fff;font-weight:800;font-size:11.5px;margin-bottom:9px;cursor:pointer;">+ Подать своё объявление (НПС купят)</button>';
            this.farpostAds.forEach((a) => {
                html += '<div style="padding:9px;border-radius:9px;background:#111827;border:1px solid ' + (a.isPlayer ? '#ea580c' : '#1f2937') + ';margin-bottom:7px;"><div style="font-size:12px;font-weight:700;">' + a.title + '</div><div style="font-size:12px;font-weight:800;color:#fb923c;margin:3px 0;">' + HudManager._formatNumber(a.price) + ' ₽</div><div style="font-size:10px;color:#94a3b8;">' + a.author + ' • ' + a.phone + '</div></div>';
            });
            return html;
        }

        if (id === 'gosuslugi') {
            let finesHtml = this.fines.length === 0
                ? '<div style="font-size:11.5px;color:#4ade80;">Неоплаченных штрафов нет.</div>'
                : this.fines.map((f) => '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px;border-radius:8px;background:#1e293b;margin-bottom:6px;font-size:11px;"><div><div>' + f.reason + '</div><strong style="color:#f87171;">' + f.amount + ' ₽</strong></div><button class="vl-pay-fine" data-fid="' + f.id + '" style="padding:5px 9px;border-radius:6px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:10.5px;cursor:pointer;">Оплатить</button></div>').join('');
            return '<div style="font-size:11.5px;font-weight:800;color:#38bdf8;margin-bottom:6px;">ШТРАФЫ ГИБДД / МВД</div>' + finesHtml;
        }

        if (id === 'gis' || id === 'taxi' || id === 'bus') {
            const locs = WorldLocations.getAll();
            let html = '';
            locs.forEach((loc) => {
                const isMarked = this.activeGpsId === loc.id;
                let actionBtn = '';
                if (id === 'gis') {
                    actionBtn = '<button class="vl-gps-set" data-lid="' + loc.id + '" style="padding:5px 9px;border-radius:6px;border:none;background:' + (isMarked ? '#22c55e' : '#0284c7') + ';color:#fff;font-weight:700;font-size:10.5px;cursor:pointer;">' + (isMarked ? 'Маршрут ✓' : 'GPS') + '</button>';
                } else if (id === 'taxi') {
                    actionBtn = '<button class="vl-taxi-call" data-lid="' + loc.id + '" style="padding:5px 9px;border-radius:6px;border:none;background:#eab308;color:#18181b;font-weight:800;font-size:10.5px;cursor:pointer;">Вызвать (450 ₽)</button>';
                } else {
                    actionBtn = '<span style="font-size:10px;color:#38bdf8;font-weight:700;">' + loc.busRoutes.join(', ') + '</span>';
                }
                html += '<div style="padding:8px 10px;border-radius:9px;background:#111827;border:1px solid #1f2937;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:6px;"><div><div style="font-size:11.5px;font-weight:700;">' + loc.name + '</div><div style="font-size:10px;color:#94a3b8;">' + loc.district + '</div></div><div>' + actionBtn + '</div></div>';
            });
            return html;
        }

        if (id === 'player') {
            const tr = this.playlist[this.currentTrackIdx] || { title: 'Нет треков', artist: 'Папка mp3pl' };
            return '' +
                '<div style="padding:14px;border-radius:14px;background:linear-gradient(145deg,#881337,#4c0519);text-align:center;margin-bottom:10px;">' +
                '  <div style="font-size:13px;font-weight:800;">' + tr.title + '</div>' +
                '  <div style="font-size:10.5px;color:#fda4af;margin-top:2px;">' + tr.artist + '</div>' +
                '  <div style="display:flex;justify-content:center;gap:14px;margin-top:12px;">' +
                '    <button id="vl-mp3-prev" style="padding:7px 12px;border-radius:8px;border:none;background:rgba(255,255,255,0.18);color:#fff;font-weight:800;cursor:pointer;">⏮</button>' +
                '    <button id="vl-mp3-play" style="padding:7px 18px;border-radius:8px;border:none;background:#ffffff;color:#881337;font-weight:900;cursor:pointer;">' + (this.isPlayingMusic ? '⏸ Пауза' : '▶ Играть') + '</button>' +
                '    <button id="vl-mp3-next" style="padding:7px 12px;border-radius:8px;border:none;background:rgba(255,255,255,0.18);color:#fff;font-weight:800;cursor:pointer;">⏭</button>' +
                '  </div>' +
                '</div>' +
                '<label style="display:block;padding:8px;border-radius:8px;background:#1e293b;text-align:center;font-size:11.5px;font-weight:700;color:#38bdf8;cursor:pointer;margin-bottom:8px;">+ Загрузить MP3 файлы с диска<input id="vl-mp3-upload" type="file" accept="audio/mp3,audio/*" multiple style="display:none;"></label>' +
                this.playlist.map((t, i) => '<div class="vl-mp3-pick" data-idx="' + i + '" style="padding:7px 9px;border-radius:7px;background:' + (i === this.currentTrackIdx ? '#334155' : '#111827') + ';margin-bottom:5px;font-size:11px;cursor:pointer;">' + (i + 1) + '. ' + t.title + '</div>').join('');
        }

        return this._renderExtraAppsHtml(id);
    },
    _renderExtraAppsHtml(id) {
        if (id === 'gd') {
            return '' +
                '<div style="text-align:center;margin-bottom:8px;font-size:12px;">Счёт: <strong id="vl-gd-score">' + this.gdState.score + '</strong> • Рекорд: <strong id="vl-gd-best">' + this.gdState.best + '</strong></div>' +
                '<div id="vl-gd-box" style="position:relative;width:100%;height:185px;border-radius:12px;background:linear-gradient(180deg,#0284c7,#1e3a8a);overflow:hidden;border:2px solid #38bdf8;cursor:pointer;">' +
                '  <div id="vl-gd-player" style="position:absolute;left:36px;bottom:26px;width:24px;height:24px;background:#fde047;border:2px solid #0f172a;border-radius:4px;"></div>' +
                '  <div id="vl-gd-spike" style="position:absolute;left:260px;bottom:26px;width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-bottom:22px solid #ef4444;"></div>' +
                '  <div style="position:absolute;left:0;right:0;bottom:0;height:26px;background:#0f172a;border-top:2px solid #7dd3fc;"></div>' +
                '</div>' +
                '<button id="vl-gd-start" style="width:100%;margin-top:10px;padding:9px;border-radius:9px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:12px;cursor:pointer;">Старт / Прыжок (ЛКМ или Пробел)</button>';
        }

        if (id === 'game2048') {
            let cells = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;background:#1e293b;padding:8px;border-radius:10px;">';
            this.gameGrid.forEach((v) => {
                cells += '<div style="height:56px;border-radius:7px;background:' + (v ? '#d97706' : '#0f172a') + ';display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;">' + (v || '') + '</div>';
            });
            cells += '</div>';
            return '<div style="text-align:center;font-size:12px;margin-bottom:8px;">Очки: <strong>' + this.gameScore + '</strong></div>' + cells +
                '<div style="display:flex;justify-content:center;gap:8px;margin-top:10px;"><button class="vl-2048-mv" data-dir="left" style="padding:7px 14px;border-radius:7px;border:none;background:#334155;color:#fff;cursor:pointer;">←</button><button class="vl-2048-mv" data-dir="up" style="padding:7px 14px;border-radius:7px;border:none;background:#334155;color:#fff;cursor:pointer;">↑</button><button class="vl-2048-mv" data-dir="down" style="padding:7px 14px;border-radius:7px;border:none;background:#334155;color:#fff;cursor:pointer;">↓</button><button class="vl-2048-mv" data-dir="right" style="padding:7px 14px;border-radius:7px;border:none;background:#334155;color:#fff;cursor:pointer;">→</button></div>';
        }

        if (id === 'notes') {
            let html = '<button id="vl-note-add" style="width:100%;padding:8px;border-radius:8px;border:none;background:#eab308;color:#18181b;font-weight:800;font-size:11.5px;margin-bottom:8px;cursor:pointer;">+ Новая заметка</button>';
            this.notes.forEach((n, idx) => {
                html += '<div style="padding:9px;border-radius:9px;background:#111827;border:1px solid #334155;margin-bottom:6px;"><div style="display:flex;justify-content:space-between;"><strong style="font-size:12px;color:#fde047;">' + n.title + '</strong><button class="vl-note-del" data-idx="' + idx + '" style="background:none;border:none;color:#f87171;cursor:pointer;font-size:11px;">✕</button></div><div style="font-size:11px;color:#cbd5e1;margin-top:3px;">' + n.text + '</div></div>';
            });
            return html;
        }

        if (id === 'realty') {
            return this.realtyList.map((r) => '' +
                '<div style="padding:9px;border-radius:9px;background:#111827;border:1px solid #1f2937;margin-bottom:7px;">' +
                '  <div style="font-size:12px;font-weight:700;">' + r.title + '</div>' +
                '  <div style="font-size:10px;color:#94a3b8;margin:2px 0;">Прописка: ' + r.address + '</div>' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;"><strong style="color:#4ade80;font-size:12px;">' + HudManager._formatNumber(r.price) + ' ₽</strong><button class="vl-buy-realty" data-rid="' + r.id + '" style="padding:5px 10px;border-radius:6px;border:none;background:#059669;color:#fff;font-weight:700;font-size:10.5px;cursor:pointer;">Купить</button></div>' +
                '</div>').join('');
        }

        if (id === 'jobs' || id === 'freelance') {
            const tasks = id === 'jobs'
                ? [{ name: 'Доставка документов в Правительство', pay: 3500 }, { name: 'Уборка территории площади', pay: 2200 }, { name: 'Проверка дорожных знаков', pay: 4100 }]
                : [{ name: 'Настройка защищённой сети МВД', pay: 8500 }, { name: 'Аудит финансовой отчётности', pay: 6200 }, { name: 'Верстка портала Госуслуг 125', pay: 9400 }];
            return tasks.map((t, i) => '<div style="padding:9px;border-radius:9px;background:#111827;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;"><div><div style="font-size:11.5px;font-weight:700;">' + t.name + '</div><div style="font-size:11px;color:#4ade80;font-weight:800;">+' + HudManager._formatNumber(t.pay) + ' ₽</div></div><button class="vl-do-gig" data-pay="' + t.pay + '" data-title="' + t.name + '" style="padding:6px 10px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-weight:700;font-size:10.5px;cursor:pointer;">Выполнить</button></div>').join('');
        }

        if (id === 'food') {
            return this.foodMenu.map((f, i) => '<div style="padding:9px;border-radius:9px;background:#111827;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;"><div><div style="font-size:11.5px;font-weight:700;">' + f.name + '</div><div style="font-size:10px;color:#fbbf24;">+' + f.hpGain + ' HP • ' + f.price + ' ₽</div></div><button class="vl-order-food" data-idx="' + i + '" style="padding:6px 10px;border-radius:6px;border:none;background:#f59e0b;color:#18181b;font-weight:800;font-size:10.5px;cursor:pointer;">Заказать</button></div>').join('');
        }

        if (id === 'crypto') {
            return this.cryptoAssets.map((c, idx) => '<div style="padding:9px;border-radius:9px;background:#111827;margin-bottom:7px;"><div style="display:flex;justify-content:space-between;font-size:12px;"><strong>' + c.name + '</strong><span style="color:#a78bfa;">' + HudManager._formatNumber(c.price) + ' ₽</span></div><div style="font-size:10.5px;color:#94a3b8;margin:4px 0;">В портфеле: <strong>' + c.owned + ' шт.</strong></div><div style="display:flex;gap:6px;"><button class="vl-cry-buy" data-idx="' + idx + '" style="flex:1;padding:5px;border-radius:6px;border:none;background:#16a34a;color:#fff;font-size:10.5px;font-weight:700;cursor:pointer;">Купить 1</button><button class="vl-cry-sell" data-idx="' + idx + '" style="flex:1;padding:5px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-size:10.5px;font-weight:700;cursor:pointer;">Продать 1</button></div></div>').join('');
        }

        if (id === 'garage_app') {
            const cars = (typeof GarageManager !== 'undefined') ? GarageManager.ownedCars : [];
            if (cars.length === 0) return '<div style="font-size:11.5px;color:#94a3b8;text-align:center;padding:20px;">Личный гараж пуст.</div>';
            return cars.map((c) => '<div style="padding:9px;border-radius:9px;background:#111827;margin-bottom:7px;"><div style="font-size:12px;font-weight:800;">' + c.model + ' [' + c.plate + ']</div><div style="font-size:10.5px;color:#94a3b8;margin:3px 0;">Топливо: ' + c.fuel + '/' + c.maxFuel + ' л • Сост: ' + c.condition + '%</div><button class="vl-app-lock-car" data-cid="' + c.id + '" style="width:100%;padding:6px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">' + (c.locked ? 'Открыть замки 🔓' : 'Закрыть замки 🔒') + '</button></div>').join('');
        }

        if (id === 'jkh') {
            return this.jkhBills.map((b) => '<div style="padding:9px;border-radius:9px;background:#111827;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;"><div><div style="font-size:11px;font-weight:700;">' + b.title + '</div><strong style="font-size:11.5px;color:' + (b.paid ? '#4ade80' : '#f87171') + ';">' + (b.paid ? 'Оплачено' : b.amount + ' ₽') + '</strong></div>' + (!b.paid ? '<button class="vl-pay-jkh" data-bid="' + b.id + '" style="padding:5px 9px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-size:10.5px;font-weight:700;cursor:pointer;">Оплатить</button>' : '') + '</div>').join('');
        }

        if (id === 'news') {
            return '<div style="padding:10px;border-radius:10px;background:#111827;margin-bottom:8px;"><div style="font-size:12px;font-weight:800;color:#38bdf8;">Сводка Приморского края</div><div style="font-size:11px;color:#cbd5e1;margin-top:4px;">Курс ЦБ: USD 91.40 ₽ • EUR 99.15 ₽ • CNY 12.65 ₽. На трассе Владивосток — Артём движение свободное.</div></div>' +
                this.communityPosts.map((p) => '<div style="padding:9px;border-radius:9px;background:#1e293b;margin-bottom:6px;font-size:11px;"><strong>' + p.org + ':</strong> ' + p.text + '</div>').join('');
        }

        if (id === 'radio') {
            return '<div style="padding:14px;border-radius:12px;background:#831843;text-align:center;margin-bottom:8px;"><div style="font-size:13px;font-weight:800;">' + this.radioStations[this.radioStationIdx] + '</div><button id="vl-rad-tgl" style="margin-top:10px;padding:7px 16px;border-radius:8px;border:none;background:#fff;color:#831843;font-weight:800;cursor:pointer;">' + (this.radioPlaying ? 'Выключить эфир' : 'Включить радио') + '</button></div>';
        }

        if (id === 'camera') {
            return '<div style="height:220px;border-radius:12px;background:radial-gradient(circle,#1e293b,#020617);border:1px solid #475569;display:flex;flex-direction:column;align-items:center;justify-content:center;margin-bottom:10px;"><div style="font-size:12px;color:#94a3b8;">Объектив 24mm • Снимков: ' + this.photosCount + '</div></div><button id="vl-cam-snap" style="width:100%;padding:9px;border-radius:9px;border:none;background:#fff;color:#0f172a;font-weight:800;cursor:pointer;">Сделать снимок 📸</button>';
        }

        if (id === 'voice') {
            return '<button id="vl-rec-tgl" style="width:100%;padding:9px;border-radius:9px;border:none;background:#dc2626;color:#fff;font-weight:800;margin-bottom:8px;cursor:pointer;">' + (this.isRecordingVoice ? '⏹ Остановить запись' : '⏺ Начать запись диктофона') + '</button>' +
                this.voiceMemos.map((v) => '<div style="padding:8px;border-radius:8px;background:#111827;margin-bottom:5px;font-size:11px;"><strong>' + v.title + '</strong> • ' + v.duration + '</div>').join('');
        }

        if (id === 'phone') {
            if (this.callState) {
                return '<div style="padding:22px 12px;text-align:center;"><div style="font-size:11px;color:#4ade80;font-weight:700;">' + this.callState.status + '</div><div style="font-size:17px;font-weight:900;margin:8px 0;">' + this.callState.name + '</div><div style="font-size:12px;color:#94a3b8;margin-bottom:24px;">' + this.callState.number + '</div><div style="display:flex;justify-content:center;gap:14px;">' + (this.callState.incoming ? '<button id="vl-call-ans" style="padding:10px 16px;border-radius:20px;border:none;background:#22c55e;color:#052e16;font-weight:800;cursor:pointer;">Ответить</button>' : '') + '<button id="vl-call-end" style="padding:10px 18px;border-radius:20px;border:none;background:#dc2626;color:#fff;font-weight:800;cursor:pointer;">Сбросить</button></div></div>';
            }
            const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
            return '<div style="text-align:center;font-size:18px;font-weight:800;padding:8px;background:#111827;border-radius:8px;margin-bottom:8px;min-height:36px;">' + (this.dialBuffer || 'Введите номер') + '</div>' +
                '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">' + keys.map((k) => '<button class="vl-dial-key" data-k="' + k + '" style="padding:10px;border-radius:8px;border:none;background:#1e293b;color:#fff;font-size:14px;font-weight:800;cursor:pointer;">' + k + '</button>').join('') + '</div>' +
                '<div style="display:flex;gap:6px;"><button id="vl-dial-call" style="flex:1;padding:9px;border-radius:8px;border:none;background:#22c55e;color:#052e16;font-weight:800;cursor:pointer;">Позвонить</button><button id="vl-dial-clr" style="padding:9px 12px;border-radius:8px;border:none;background:#334155;color:#fff;cursor:pointer;">⌫</button></div>';
        }

        if (id === 'contacts') {
            return this.contacts.map((c) => '<div style="padding:8px 10px;border-radius:9px;background:#111827;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;"><div><div style="font-size:12px;font-weight:700;">' + c.name + '</div><div style="font-size:10.5px;color:#94a3b8;">' + c.number + '</div></div><button class="vl-cnt-call" data-num="' + c.number + '" data-name="' + c.name + '" style="padding:5px 10px;border-radius:6px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:10.5px;cursor:pointer;">Звонок</button></div>').join('');
        }

        if (id === 'calc') {
            const btns = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '=', '+'];
            return '<div style="padding:12px;border-radius:9px;background:#111827;text-align:right;font-size:20px;font-weight:800;margin-bottom:8px;overflow:hidden;">' + this.calcDisplay + '</div>' +
                '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">' + btns.map((b) => '<button class="vl-calc-btn" data-v="' + b + '" style="padding:11px;border-radius:8px;border:none;background:#1e293b;color:#fff;font-weight:800;cursor:pointer;">' + b + '</button>').join('') + '</div>';
        }

        if (id === 'settings') {
            return '' +
                '<div style="padding:10px;border-radius:10px;background:#111827;margin-bottom:8px;font-size:11.5px;">Ваш номер: <strong style="color:#38bdf8;">' + this.phoneNumber + '</strong></div>' +
                '<button id="vl-set-wp" style="width:100%;padding:9px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:700;font-size:11.5px;margin-bottom:7px;cursor:pointer;">Сменить обои рабочего стола</button>' +
                '<button id="vl-set-silent" style="width:100%;padding:9px;border-radius:8px;border:none;background:#334155;color:#fff;font-weight:700;font-size:11.5px;margin-bottom:7px;cursor:pointer;">Беззвучный режим: ' + (this.silentMode ? 'ВКЛ' : 'ВЫКЛ') + '</button>' +
                '<button id="vl-set-test-snd" style="width:100%;padding:9px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:700;font-size:11.5px;cursor:pointer;">Проверить звук СМС (notify.mp3)</button>';
        }

        return '';
    },

    _gdJump() {
        if (this.gdState.crashed) {
            this.gdState.crashed = false;
            this.gdState.score = 0;
            this.gdState.spikeX = 260;
            this.gdState.playerY = 0;
            this.gdState.velY = 0;
        }
        if (this.gdState.playerY <= 1) {
            this.gdState.velY = 11.5;
        }
    },

    _startGdLoop() {
        if (this.gdState.timer) clearInterval(this.gdState.timer);
        this.gdState.running = true;
        this.gdState.crashed = false;
        this.gdState.timer = setInterval(() => {
            if (!this.isOpen || this.activeApp !== 'gd') {
                clearInterval(this.gdState.timer);
                this.gdState.timer = null;
                return;
            }
            if (this.gdState.crashed) return;

            this.gdState.playerY = Math.max(0, this.gdState.playerY + this.gdState.velY);
            if (this.gdState.playerY > 0) this.gdState.velY -= 1.25;
            else this.gdState.velY = 0;

            this.gdState.spikeX -= 7;
            if (this.gdState.spikeX < -20) {
                this.gdState.spikeX = 285;
                this.gdState.score += 1;
                if (this.gdState.score > this.gdState.best) this.gdState.best = this.gdState.score;
            }

            if (this.gdState.spikeX > 26 && this.gdState.spikeX < 58 && this.gdState.playerY < 20) {
                this.gdState.crashed = true;
            }

            const pEl = document.getElementById('vl-gd-player');
            const sEl = document.getElementById('vl-gd-spike');
            const scEl = document.getElementById('vl-gd-score');
            const bEl = document.getElementById('vl-gd-best');
            if (pEl) pEl.style.bottom = (26 + this.gdState.playerY) + 'px';
            if (sEl) sEl.style.left = this.gdState.spikeX + 'px';
            if (scEl) scEl.textContent = this.gdState.score;
            if (bEl) bEl.textContent = this.gdState.best;
        }, 30);
    },

    _bindScreenEvents() {
        const offLayer = document.getElementById('vl-phone-off-layer');
        if (offLayer) offLayer.onclick = () => this.wakeScreen();

        const homeBar = document.getElementById('vl-phone-home-bar');
        if (homeBar) {
            homeBar.onclick = () => {
                if (!this.isScreenOn) return;
                this.activeApp = 'home';
                this.renderPhoneDom();
            };
        }

        const backBtn = document.getElementById('vl-app-back');
        if (backBtn) {
            backBtn.onclick = () => {
                this.activeApp = 'home';
                this.renderPhoneDom();
            };
        }

        this.container.querySelectorAll('.vl-app-icon-btn').forEach((btn) => {
            btn.onclick = () => {
                if (!this.isScreenOn) return;
                this.activeApp = btn.getAttribute('data-app');
                this.renderPhoneDom();
            };
        });

        this.container.querySelectorAll('.vl-page-dot').forEach((dot) => {
            dot.onclick = () => {
                this.homePage = parseInt(dot.getAttribute('data-page'), 10) || 0;
                this.renderPhoneDom();
            };
        });

        this._bindAppActions();
    },

    _bindAppActions() {
        const nick = (typeof HudManager !== 'undefined') ? HudManager.playerState.name : 'Игрок';

        const srkPostBtn = document.getElementById('vl-srk-post-btn');
        if (srkPostBtn) {
            srkPostBtn.onclick = () => {
                const inp = document.getElementById('vl-srk-post-inp');
                const txt = inp ? inp.value.trim() : '';
                if (!txt) return;
                const m = RadialMenu.playerMembership;
                const f = FactionData.getFaction(m.factionId);
                this.communityPosts.unshift({ org: f ? f.name : 'Правительство', time: 'Только что', text: txt });
                HudManager._addSystemMessage('[Сорока] Опубликована новость от «' + (f ? f.name : 'Правительство') + '»', '#60a5fa');
                this.renderPhoneDom();
            };
        }

        this.container.querySelectorAll('.vl-srk-chat-open').forEach((el) => {
            el.onclick = () => {
                this.activeChatId = parseInt(el.getAttribute('data-cid'), 10);
                this.renderPhoneDom();
            };
        });

        const srkSend = document.getElementById('vl-srk-msg-send');
        if (srkSend && this.activeChatId) {
            srkSend.onclick = () => {
                const inp = document.getElementById('vl-srk-msg-inp');
                const txt = inp ? inp.value.trim() : '';
                if (!txt) return;
                if (!this.chats[this.activeChatId]) this.chats[this.activeChatId] = [];
                this.chats[this.activeChatId].push({ from: 'me', text: txt, time: 'Сейчас' });
                setTimeout(() => {
                    this.chats[this.activeChatId].push({ from: 'them', text: 'Принято, скоро свяжемся!', time: 'Сейчас' });
                    this.playNotifySound();
                    if (this.isOpen && this.activeApp === 'soroka') this.renderPhoneDom();
                }, 900);
                this.renderPhoneDom();
            };
        }

        const depBtn = document.getElementById('vl-bank-dep');
        if (depBtn) {
            depBtn.onclick = () => {
                if (HudManager.playerState.money >= 10000) {
                    HudManager.addMoney(-10000);
                    this.bankBalance += 10000;
                    this.bankLogs.unshift({ title: 'Пополнение счёта наличными', amount: '+10 000 ₽', positive: true });
                    this.renderPhoneDom();
                }
            };
        }

        const wdrBtn = document.getElementById('vl-bank-wdr');
        if (wdrBtn) {
            wdrBtn.onclick = () => {
                if (this.bankBalance >= 10000) {
                    this.bankBalance -= 10000;
                    HudManager.addMoney(10000);
                    this.bankLogs.unshift({ title: 'Снятие наличных', amount: '-10 000 ₽', positive: false });
                    this.renderPhoneDom();
                }
            };
        }

        const trBtn = document.getElementById('vl-tr-btn');
        if (trBtn) {
            trBtn.onclick = () => {
                const sum = parseInt(document.getElementById('vl-tr-sum').value, 10) || 0;
                const tid = document.getElementById('vl-tr-id').value;
                if (sum > 0 && this.bankBalance >= sum && tid) {
                    this.bankBalance -= sum;
                    this.bankLogs.unshift({ title: 'Перевод гражданину ID ' + tid, amount: '-' + HudManager._formatNumber(sum) + ' ₽', positive: false });
                    HudManager._addSystemMessage('[Банк 125] Перевод ' + HudManager._formatNumber(sum) + ' ₽ гражданину ID ' + tid + ' выполнен.', '#4ade80');
                    this.renderPhoneDom();
                }
            };
        }

        const bizBuy = document.getElementById('vl-biz-buy');
        if (bizBuy) {
            bizBuy.onclick = () => {
                if (this.bankBalance >= 250000) {
                    this.bankBalance -= 250000;
                    this.business.owned = true;
                    HudManager._addSystemMessage('[Бизнес] Вы приобрели помещение и зарегистрировали бизнес!', '#4ade80');
                    this.renderPhoneDom();
                }
            };
        }

        const bizRename = document.getElementById('vl-biz-rename');
        if (bizRename) {
            bizRename.onclick = () => {
                const n = prompt('Новое название бизнеса:', this.business.name);
                if (n && n.trim()) {
                    this.business.name = n.trim();
                    this.renderPhoneDom();
                }
            };
        }

        const bizCollect = document.getElementById('vl-biz-collect');
        if (bizCollect) {
            bizCollect.onclick = () => {
                if (this.business.cashbox > 0) {
                    this.bankBalance += this.business.cashbox;
                    this.bankLogs.unshift({ title: 'Выручка: ' + this.business.name, amount: '+' + HudManager._formatNumber(this.business.cashbox) + ' ₽', positive: true });
                    this.business.cashbox = 0;
                    this.renderPhoneDom();
                }
            };
        }

        const bizRent = document.getElementById('vl-biz-rent');
        if (bizRent) {
            bizRent.onclick = () => {
                if (this.bankBalance >= 5000) {
                    this.bankBalance -= 5000;
                    this.business.rentPaidDays += 1;
                    this.renderPhoneDom();
                }
            };
        }

        const bizSupply = document.getElementById('vl-biz-supply');
        if (bizSupply) {
            bizSupply.onclick = () => {
                if (this.bankBalance >= 3000) {
                    this.bankBalance -= 3000;
                    this.business.supplies = Math.min(100, this.business.supplies + 25);
                    this.renderPhoneDom();
                }
            };
        }

        const bizHire = document.getElementById('vl-biz-hire');
        if (bizHire) {
            bizHire.onclick = () => {
                const names = ['Иван Петров (Администратор)', 'Сергей Громов (Мастер)', 'Олег Белов (Кассир)'];
                this.business.employees.push(names[this.business.employees.length % names.length]);
                this.business.cashbox += 12000;
                this.renderPhoneDom();
            };
        }

        this.container.querySelectorAll('.vl-biz-fire').forEach((b) => {
            b.onclick = () => {
                this.business.employees.splice(parseInt(b.getAttribute('data-idx'), 10), 1);
                this.renderPhoneDom();
            };
        });

        this.container.querySelectorAll('.vl-drom-buy').forEach((b) => {
            b.onclick = () => {
                const key = b.getAttribute('data-key');
                const spec = this.dromCars.find((c) => c.key === key);
                if (!spec || this.bankBalance < spec.price) {
                    HudManager._addSystemMessage('[Дром 125] Недостаточно средств на карте.', '#f87171');
                    return;
                }
                this.bankBalance -= spec.price;
                if (typeof GarageManager !== 'undefined') {
                    GarageManager.ownedCars.push({
                        id: 'personal_' + Date.now(),
                        model: spec.model,
                        bodyType: spec.bodyType,
                        plate: spec.plate,
                        paintColor: spec.paintColor,
                        ownership: 'owned',
                        govPrice: spec.price,
                        fuel: 70,
                        maxFuel: 70,
                        condition: 100,
                        mileage: 0,
                        locked: true,
                        trunkOpen: false
                    });
                }
                this.playNotifySound();
                HudManager._addSystemMessage('[Дром 125] Вы приобрели «' + spec.model + '»! Автомобиль доставлен в ваш Гараж.', '#4ade80');
                this.renderPhoneDom();
            };
        });

        this.container.querySelectorAll('.vl-drom-sell-btn').forEach((b) => {
            b.onclick = () => {
                const cid = b.getAttribute('data-cid');
                const car = GarageManager.ownedCars.find((c) => c.id === cid);
                if (!car) return;
                const rawPrice = prompt('Укажите цену продажи для «' + car.model + '» (₽):', String(Math.floor(car.govPrice * 0.85)));
                const price = parseInt(rawPrice, 10) || 0;
                if (price <= 0) return;
                const desc = prompt('Описание карточки объявления (состояние, комплектация):', 'Отличное состояние, один владелец, ПТС оригинал.');
                this.playerDromListings.push({ carId: car.id, model: car.model, plate: car.plate, price: price, desc: desc || '' });
                HudManager._addSystemMessage('[Дром 125] Карточка «' + car.model + '» за ' + HudManager._formatNumber(price) + ' ₽ опубликована! Ожидайте покупателя-НПС.', '#38bdf8');
                this.renderPhoneDom();
            };
        });

        this.container.querySelectorAll('.vl-wb-buy').forEach((b) => {
            b.onclick = () => {
                const iid = b.getAttribute('data-iid');
                const price = parseInt(b.getAttribute('data-price'), 10) || 0;
                if (this.bankBalance < price) return;
                this.bankBalance -= price;
                if (typeof InventoryManager !== 'undefined') InventoryManager.addItem(iid, 1);
                this.playNotifySound();
                HudManager._addSystemMessage('[WB Маркет] Заказ оформлен и получен в инвентарь!', '#c084fc');
                this.renderPhoneDom();
            };
        });

        const fpAdd = document.getElementById('vl-fp-add');
        if (fpAdd) {
            fpAdd.onclick = () => {
                const title = prompt('Текст вашего объявления на Фарпост / Авито:');
                if (!title || !title.trim()) return;
                const price = parseInt(prompt('Цена товара/услуги (₽):', '15000'), 10) || 5000;
                this.farpostAds.unshift({ id: Date.now(), title: title.trim(), price: price, author: nick, phone: this.phoneNumber, isPlayer: true });
                HudManager._addSystemMessage('[Фарпост] Объявление опубликовано. НПС скоро откликнутся.', '#fb923c');
                this.renderPhoneDom();
            };
        }

        this.container.querySelectorAll('.vl-pay-fine').forEach((b) => {
            b.onclick = () => {
                const fid = parseInt(b.getAttribute('data-fid'), 10);
                const idx = this.fines.findIndex((f) => f.id === fid);
                if (idx !== -1 && this.bankBalance >= this.fines[idx].amount) {
                    this.bankBalance -= this.fines[idx].amount;
                    this.fines.splice(idx, 1);
                    this.renderPhoneDom();
                }
            };
        });

        this.container.querySelectorAll('.vl-gps-set').forEach((b) => {
            b.onclick = () => {
                const lid = b.getAttribute('data-lid');
                const loc = WorldLocations.getAll().find((l) => l.id === lid);
                this.activeGpsId = lid;
                if (loc) HudManager._addSystemMessage('[2ГИС] Маршрут проложен: ' + loc.name, '#4ade80');
                this.renderPhoneDom();
            };
        });

        this.container.querySelectorAll('.vl-taxi-call').forEach((b) => {
            b.onclick = () => {
                const lid = b.getAttribute('data-lid');
                const loc = WorldLocations.getAll().find((l) => l.id === lid);
                if (this.bankBalance >= 450 && loc) {
                    this.bankBalance -= 450;
                    HudManager._addSystemMessage('[Такси 25] Водитель доставил вас по адресу: ' + loc.name, '#fde047');
                    this.renderPhoneDom();
                }
            };
        });

        const mp3Play = document.getElementById('vl-mp3-play');
        if (mp3Play) mp3Play.onclick = () => this.togglePlayMusic();
        const mp3Prev = document.getElementById('vl-mp3-prev');
        if (mp3Prev) mp3Prev.onclick = () => this.prevTrack();
        const mp3Next = document.getElementById('vl-mp3-next');
        if (mp3Next) mp3Next.onclick = () => this.nextTrack();
        const mp3Up = document.getElementById('vl-mp3-upload');
        if (mp3Up) {
            mp3Up.onchange = (e) => {
                Array.from(e.target.files || []).forEach((file) => {
                    this.playlist.push({ title: file.name, artist: 'Загруженный MP3', url: URL.createObjectURL(file) });
                });
                this.currentTrackIdx = this.playlist.length - 1;
                this.playCurrentTrack();
                this.renderPhoneDom();
            };
        }
        this.container.querySelectorAll('.vl-mp3-pick').forEach((el) => {
            el.onclick = () => {
                this.currentTrackIdx = parseInt(el.getAttribute('data-idx'), 10);
                this.playCurrentTrack();
                this.renderPhoneDom();
            };
        });

        const gdStart = document.getElementById('vl-gd-start');
        const gdBox = document.getElementById('vl-gd-box');
        if (gdStart) gdStart.onclick = () => { if (!this.gdState.timer) this._startGdLoop(); this._gdJump(); };
        if (gdBox) gdBox.onclick = () => { if (!this.gdState.timer) this._startGdLoop(); this._gdJump(); };

        this.container.querySelectorAll('.vl-2048-mv').forEach((b) => {
            b.onclick = () => {
                this.gameScore += 16;
                const empty = this.gameGrid.map((v, i) => v === 0 ? i : -1).filter((i) => i !== -1);
                if (empty.length > 0) this.gameGrid[empty[Math.floor(Math.random() * empty.length)]] = 2;
                this.renderPhoneDom();
            };
        });

        const noteAdd = document.getElementById('vl-note-add');
        if (noteAdd) {
            noteAdd.onclick = () => {
                const t = prompt('Заголовок заметки:');
                const tx = prompt('Текст заметки:');
                if (t && tx) {
                    this.notes.unshift({ id: Date.now(), title: t, text: tx });
                    this.renderPhoneDom();
                }
            };
        }
        this.container.querySelectorAll('.vl-note-del').forEach((b) => {
            b.onclick = () => {
                this.notes.splice(parseInt(b.getAttribute('data-idx'), 10), 1);
                this.renderPhoneDom();
            };
        });

        this.container.querySelectorAll('.vl-buy-realty').forEach((b) => {
            b.onclick = () => {
                const r = this.realtyList.find((x) => x.id === b.getAttribute('data-rid'));
                if (r && this.bankBalance >= r.price) {
                    this.bankBalance -= r.price;
                    if (typeof DocumentsUI !== 'undefined') DocumentsUI.playerProfile.address = r.address;
                    HudManager._addSystemMessage('[ДомКлик] Недвижимость куплена! Прописка в паспорте обновлена: ' + r.address, '#4ade80');
                    this.renderPhoneDom();
                }
            };
        });

        this.container.querySelectorAll('.vl-do-gig').forEach((b) => {
            b.onclick = () => {
                const pay = parseInt(b.getAttribute('data-pay'), 10) || 0;
                this.bankBalance += pay;
                HudManager._addSystemMessage('[Работа] Выполнено: ' + b.getAttribute('data-title') + ' (+' + HudManager._formatNumber(pay) + ' ₽)', '#4ade80');
                this.renderPhoneDom();
            };
        });

        this.container.querySelectorAll('.vl-order-food').forEach((b) => {
            b.onclick = () => {
                const f = this.foodMenu[parseInt(b.getAttribute('data-idx'), 10)];
                if (f && this.bankBalance >= f.price) {
                    this.bankBalance -= f.price;
                    HudManager.setHp(HudManager.playerState.hp + f.hpGain);
                    HudManager.setBodyTemp(HudManager.playerState.bodyTemp + f.tempGain);
                    HudManager._addSystemMessage('[Еда 25] Доставлено: ' + f.name, '#fbbf24');
                    this.renderPhoneDom();
                }
            };
        });

        this.container.querySelectorAll('.vl-cry-buy').forEach((b) => {
            b.onclick = () => {
                const c = this.cryptoAssets[parseInt(b.getAttribute('data-idx'), 10)];
                if (c && this.bankBalance >= c.price) { this.bankBalance -= c.price; c.owned += 1; this.renderPhoneDom(); }
            };
        });
        this.container.querySelectorAll('.vl-cry-sell').forEach((b) => {
            b.onclick = () => {
                const c = this.cryptoAssets[parseInt(b.getAttribute('data-idx'), 10)];
                if (c && c.owned > 0) { c.owned -= 1; this.bankBalance += c.price; this.renderPhoneDom(); }
            };
        });

        this.container.querySelectorAll('.vl-app-lock-car').forEach((b) => {
            b.onclick = () => {
                const car = GarageManager.ownedCars.find((c) => c.id === b.getAttribute('data-cid'));
                if (car) { car.locked = !car.locked; this.renderPhoneDom(); }
            };
        });

        this.container.querySelectorAll('.vl-pay-jkh').forEach((b) => {
            b.onclick = () => {
                const bill = this.jkhBills.find((x) => x.id === parseInt(b.getAttribute('data-bid'), 10));
                if (bill && !bill.paid && this.bankBalance >= bill.amount) { this.bankBalance -= bill.amount; bill.paid = true; this.renderPhoneDom(); }
            };
        });

        const radTgl = document.getElementById('vl-rad-tgl');
        if (radTgl) radTgl.onclick = () => { this.radioPlaying = !this.radioPlaying; this.renderPhoneDom(); };
        const camSnap = document.getElementById('vl-cam-snap');
        if (camSnap) camSnap.onclick = () => { this.photosCount += 1; HudManager._addSystemMessage('* ' + nick + ' сделал фото на камеру смартфона', '#f0abfc'); this.renderPhoneDom(); };
        const recTgl = document.getElementById('vl-rec-tgl');
        if (recTgl) recTgl.onclick = () => { if (this.isRecordingVoice) { this.voiceMemos.unshift({ id: Date.now(), title: 'Запись №' + (this.voiceMemos.length + 1), duration: '00:18', date: 'Сейчас' }); } this.isRecordingVoice = !this.isRecordingVoice; this.renderPhoneDom(); };

        this.container.querySelectorAll('.vl-dial-key').forEach((b) => { b.onclick = () => { this.dialBuffer += b.getAttribute('data-k'); this.renderPhoneDom(); }; });
        const dialClr = document.getElementById('vl-dial-clr');
        if (dialClr) dialClr.onclick = () => { this.dialBuffer = this.dialBuffer.slice(0, -1); this.renderPhoneDom(); };
        const dialCall = document.getElementById('vl-dial-call');
        if (dialCall) dialCall.onclick = () => { if (this.dialBuffer) { this.callState = { name: 'Вызов абонента', number: this.dialBuffer, status: 'Соединение...', incoming: false }; this.renderPhoneDom(); } };
        this.container.querySelectorAll('.vl-cnt-call').forEach((b) => { b.onclick = () => { this.activeApp = 'phone'; this.callState = { name: b.getAttribute('data-name'), number: b.getAttribute('data-num'), status: 'Разговор...', incoming: false }; this.renderPhoneDom(); }; });
        const callAns = document.getElementById('vl-call-ans');
        if (callAns) callAns.onclick = () => { this.stopRingtone(); if (this.callState) { this.callState.incoming = false; this.callState.status = 'Идёт разговор (00:01)'; this.renderPhoneDom(); } };
        const callEnd = document.getElementById('vl-call-end');
        if (callEnd) callEnd.onclick = () => { this.stopRingtone(); this.callState = null; this.renderPhoneDom(); };

        this.container.querySelectorAll('.vl-calc-btn').forEach((b) => {
            b.onclick = () => {
                const v = b.getAttribute('data-v');
                if (v === 'C') this.calcDisplay = '0';
                else if (v === '=') { try { this.calcDisplay = String(Function('return ' + this.calcDisplay)()); } catch (e) { this.calcDisplay = 'Ошибка'; } }
                else this.calcDisplay = (this.calcDisplay === '0' ? v : this.calcDisplay + v);
                this.renderPhoneDom();
            };
        });

        const setWp = document.getElementById('vl-set-wp');
        if (setWp) setWp.onclick = () => { this.wallpaperIdx += 1; this.renderPhoneDom(); };
        const setSil = document.getElementById('vl-set-silent');
        if (setSil) setSil.onclick = () => { this.silentMode = !this.silentMode; this.renderPhoneDom(); };
        const setSnd = document.getElementById('vl-set-test-snd');
        if (setSnd) setSnd.onclick = () => { this.playNotifySound(); };
    },

    _hookRadialAndCommands() {
        const attach = () => {
            if (typeof RadialMenu === 'undefined' || !RadialMenu._handleSectorSelect || typeof HudManager === 'undefined') {
                setTimeout(attach, 30);
                return;
            }

            const prevSector = RadialMenu._handleSectorSelect.bind(RadialMenu);
            RadialMenu._handleSectorSelect = (item) => {
                if (item.id === 'phone') {
                    RadialMenu.close(true);
                    this.openPhone();
                    return;
                }
                if (item.id === 'exchange_contacts') {
                    const bot = BotManager.getSelectedBot();
                    if (bot && !this.contacts.some((c) => c.id === bot.id)) {
                        this.contacts.push({ id: bot.id, name: bot.fullName, number: '+7 (914) ' + (100 + bot.id) + '-25-01', role: 'Гражданин' });
                    }
                }
                prevSector(item);
            };

            window.addEventListener('keydown', (e) => {
                if (HudManager.isChatOpen) return;
                if (e.code === 'KeyP' && !this.isOpen) {
                    e.preventDefault();
                    this.openPhone();
                }
            });

            const prevSlash = HudManager._handleSlashCommand.bind(HudManager);
            HudManager._handleSlashCommand = (rawCommand) => {
                const cmd = rawCommand.trim().split(/\s+/)[0].toLowerCase();
                if (cmd === '/phone') { this.openPhone(); return; }
                if (cmd === '/testnotify') {
                    this.playNotifySound();
                    HudManager._addSystemMessage('[СМС • Сорока] Входящее сообщение от Дежурной части УМВД.', '#60a5fa');
                    return;
                }
                if (cmd === '/testcall') {
                    if (!this.isOpen) this.openPhone();
                    this.wakeScreen();
                    this.activeApp = 'phone';
                    this.callState = { name: 'Правительство ПК', number: '+7 (423) 220-92-20', status: 'Входящий вызов...', incoming: true };
                    this.startRingtone();
                    this.renderPhoneDom();
                    return;
                }
                if (cmd === '/testmusic') {
                    this.togglePlayMusic();
                    return;
                }
                if (cmd === '/sellnow') {
                    const ok = this.processNpcMarketTick(true);
                    if (!ok) HudManager._addSystemMessage('[Рынок] Нет активных объявлений на Дроме или Фарпосте.', '#94a3b8');
                    return;
                }
                prevSlash(rawCommand);
            };
        };
        attach();
    }
};

window.addEventListener('DOMContentLoaded', () => {
    PhoneManager.init();
});
