const DocumentsUI = {
    isOpen: false,
    docType: null,
    ownerData: null,
    licenseFrontIdx: 0,
    workPagePair: 0,
    container: null,
    _initialized: false,

    playerProfile: {
        lastName: 'Вишневский',
        firstName: 'Денис',
        patronymic: 'Григорьевич',
        gender: 'Мужской',
        birthDate: '14.08.1998',
        birthPlace: 'г. Владивосток, Приморский край',
        issueDate: '18.09.2022',
        issuedBy: 'УМВД России по Приморскому краю',
        deptCode: '250-004',
        seriesNum: '05 24  481920',
        address: 'Не прописан (без жилья)',
        maritalStatus: 'Не женат',
        convictionsCount: 0,
        bloodType: 'A(II) Rh+',
        medSeries: '2514892',
        medDoctor: 'Соколова Е. В.',
        medDate: '12.12.2026',
        licenses: {
            cat_a: false,
            cat_b: true,
            cat_c: false,
            water: false,
            air: false,
            gun_store: false,
            gun_carry: false,
            gun_use: false
        },
        military: {
            seriesNum: 'АН 4819204',
            rank: 'Рядовой',
            category: 'А — годен к военной службе',
            vus: '100915 (Стрелок)',
            commissariat: 'Военный комиссариат г. Владивостока',
            issueDate: '20.11.2017'
        },
        workHistory: [],
        activePass: null
    },

    patronymicPool: ['Александрович', 'Сергеевич', 'Дмитриевич', 'Андреевич', 'Николаевич', 'Викторович', 'Михайлович', 'Олегович'],
    addressPool: [
        'г. Владивосток, ул. Светланская, д. 44, кв. 12',
        'г. Владивосток, Океанский пр-т, д. 19, кв. 85',
        'г. Артём, ул. Кирова, д. 28, кв. 4',
        'Не прописан (без жилья)',
        'г. Владивосток, ул. Алеутская, д. 11, кв. 31'
    ],
    bloodPool: ['O(I) Rh+', 'A(II) Rh+', 'B(III) Rh+', 'AB(IV) Rh-', 'A(II) Rh-'],
    passZones: {
        gov: 'Территория Правительства Приморского края',
        army: 'Воинская часть № 30926 (ВЧ)',
        fsb: 'Закрытая территория УФСБ России',
        mvd: 'Служебная зона УМВД России',
        fsin: 'Исправительная колония ФСИН'
    },

    init() {
        if (this._initialized) return;
        this._initialized = true;
        this._injectStyles();
        this._createOverlay();
        this._hookAllSystems();
        this._bindInputs();
    },

    _injectStyles() {
        const style = document.createElement('style');
        style.textContent = '' +
            '#vl-docs-overlay { position:absolute; inset:0; background:rgba(4,6,11,0.78); backdrop-filter:blur(4px); display:none; align-items:center; justify-content:center; z-index:85; perspective:2200px; font-family:"Segoe UI","Inter","Roboto",Arial,sans-serif; opacity:0; transition:opacity 0.35s ease; }' +
            '#vl-docs-overlay.vl-visible { opacity:1; }' +
            '.vl-doc-close-btn { position:absolute; top:26px; right:32px; width:40px; height:40px; border-radius:50%; border:1.5px solid rgba(255,255,255,0.28); background:rgba(15,20,30,0.88); color:#fff; font-size:18px; font-weight:700; cursor:pointer; z-index:95; display:flex; align-items:center; justify-content:center; transition:0.18s; }' +
            '.vl-doc-close-btn:hover { background:#dc2626; border-color:#fca5a5; transform:scale(1.06); }' +
            '.vl-doc-hint { position:absolute; bottom:22px; left:50%; transform:translateX(-50%); color:rgba(226,232,240,0.86); font-size:12.5px; background:rgba(10,14,22,0.78); padding:6px 18px; border-radius:20px; border:1px solid rgba(255,255,255,0.14); pointer-events:none; letter-spacing:0.2px; }' +

            '.vl-book-stage { position:relative; width:710px; height:460px; transform-style:preserve-3d; transition:transform 0.55s cubic-bezier(0.22,1,0.36,1), opacity 0.4s ease; transform:scale(0.65) rotateZ(-90deg) translateX(0px); opacity:0; }' +
            '.vl-book-stage.vl-stage-horizontal { transform:scale(1) rotateZ(0deg) translateX(0px); opacity:1; }' +
            '.vl-book-closed-anchor { transform:scale(0.88) rotateZ(-90deg) translateX(-165px) !important; opacity:1 !important; }' +
            '.vl-book-exit { transform:scale(0.62) rotateZ(-90deg) translateX(-165px) !important; opacity:0 !important; }' +

            '.vl-book-spread { position:absolute; inset:0; display:flex; border-radius:10px; box-shadow:0 32px 80px rgba(0,0,0,0.92), inset 0 0 0 1px rgba(255,255,255,0.15); overflow:hidden; }' +
            '.vl-book-spine { width:14px; background:linear-gradient(90deg,rgba(0,0,0,0.28) 0%,rgba(255,255,255,0.12) 45%,rgba(0,0,0,0.36) 100%); z-index:4; flex-shrink:0; }' +
            '.vl-book-front-flap { position:absolute; top:0; right:0; width:50%; height:100%; transform-origin:left center; transform-style:preserve-3d; transition:transform 0.65s cubic-bezier(0.25,0.9,0.3,1); transform:rotateY(0deg); z-index:10; }' +
            '.vl-book-front-flap.vl-flap-opened { transform:rotateY(-180deg); }' +
            '.vl-flap-face { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; border-radius:0 10px 10px 0; overflow:hidden; }' +
            '.vl-flap-inner { transform:rotateY(180deg); border-radius:10px 0 0 10px; background:repeating-linear-gradient(45deg,#e5dec9,#e5dec9 4px,#dfd7c0 4px,#dfd7c0 8px); box-shadow:inset -12px 0 24px rgba(0,0,0,0.18); }' +

            '.vl-card-3d-wrap { transform-style:preserve-3d; transition:transform 0.55s cubic-bezier(0.22,1,0.36,1), opacity 0.45s ease; transform:perspective(1400px) rotateX(24deg) scale(0.76); opacity:0; }' +
            '.vl-card-3d-wrap.vl-card-shown { transform:perspective(1400px) rotateX(0deg) scale(1); opacity:1; }' +

            '.vl-lic-deck { position:relative; width:680px; height:330px; transform-style:preserve-3d; transition:transform 0.55s cubic-bezier(0.22,1,0.36,1), opacity 0.45s ease; transform:scale(0.78) rotateX(18deg); opacity:0; }' +
            '.vl-lic-deck.vl-deck-shown { transform:scale(1) rotateX(0deg); opacity:1; }' +
            '.vl-lic-card { position:absolute; top:0; width:500px; height:315px; border-radius:14px; padding:24px 28px; box-shadow:0 26px 65px rgba(0,0,0,0.85), inset 0 0 0 1px rgba(255,255,255,0.65); transition:transform 0.55s cubic-bezier(0.22,1,0.36,1), left 0.55s cubic-bezier(0.22,1,0.36,1), filter 0.45s ease; overflow:hidden; user-select:none; }' +
            '.vl-lic-card.vl-lic-front { left:0px; z-index:5; transform:translateZ(30px) rotateY(0deg) scale(1); filter:brightness(1); cursor:default; }' +
            '.vl-lic-card.vl-lic-back { left:175px; z-index:2; transform:translateZ(-30px) rotateY(-14deg) scale(0.93); filter:brightness(0.78); cursor:pointer; }' +
            '.vl-lic-card.vl-lic-back:hover { filter:brightness(0.9); transform:translateZ(-20px) rotateY(-10deg) scale(0.95); }';
        document.head.appendChild(style);
    },

    _createOverlay() {
        const frame = document.getElementById('viewport-frame') || document.body;
        const div = document.createElement('div');
        div.id = 'vl-docs-overlay';
        frame.appendChild(div);
        this.container = div;
    },

    _bindInputs() {
        window.addEventListener('keydown', (e) => {
            if (this.isOpen && e.key === 'Escape') {
                e.preventDefault();
                this.closeAnimated();
            }
        });

        this.container.addEventListener('mousedown', (e) => {
            if (e.target === this.container && this.isOpen) {
                this.closeAnimated();
            }
        });
    },

    _buildEmblemSvg(type, color) {
        const c = color || '#d4af37';
        if (type === 'eagle') {
            return '' +
                '<svg viewBox="0 0 100 100" style="width:78px;height:78px;display:block;">' +
                '  <circle cx="50" cy="50" r="46" fill="none" stroke="' + c + '" stroke-width="1.5" stroke-dasharray="3 2"/>' +
                '  <path d="M50,14 L54,24 L65,24 L56,31 L60,42 L50,35 L40,42 L44,31 L35,24 L46,24 Z" fill="' + c + '"/>' +
                '  <path d="M22,42 Q12,56 26,72 Q36,64 42,56 L42,78 L50,86 L58,78 L58,56 Q64,64 74,72 Q88,56 78,42 Q64,46 50,42 Q36,46 22,42 Z" fill="' + c + '" opacity="0.92"/>' +
                '  <rect x="43" y="48" width="14" height="18" rx="3" fill="#7f1d1d" stroke="' + c + '" stroke-width="1.5"/>' +
                '</svg>';
        }
        return '' +
            '<svg viewBox="0 0 100 100" style="width:74px;height:74px;display:block;">' +
            '  <path d="M50,8 L84,22 L84,52 C84,74 68,88 50,94 C32,88 16,74 16,52 L16,22 Z" fill="none" stroke="' + c + '" stroke-width="3"/>' +
            '  <path d="M50,15 L77,26 L77,51 C77,69 64,81 50,86 C36,81 23,69 23,51 L23,26 Z" fill="' + c + '" opacity="0.22"/>' +
            '  <polygon points="50,26 56,42 73,42 59,52 64,68 50,58 36,68 41,52 27,42 44,42" fill="' + c + '"/>' +
            '</svg>';
    },

    _buildRealisticPortraitSvg(seed, uniformType) {
        const bgTop = uniformType === 'hospital' ? '#dbeafe' : (uniformType === 'gov' ? '#cbd5e1' : '#94a3b8');
        const bgBot = uniformType === 'hospital' ? '#bfdbfe' : (uniformType === 'gov' ? '#94a3b8' : '#64748b');
        const suit = uniformType === 'hospital' ? '#f8fafc' : (uniformType === 'gov' ? '#172554' : '#1e293b');
        const tie = uniformType === 'hospital' ? '#0284c7' : '#991b1b';
        const hair = (seed % 3 === 0) ? '#1c1917' : ((seed % 3 === 1) ? '#292524' : '#3f2305');
        const uid = 'p_' + seed + '_' + uniformType;

        return '' +
            '<svg viewBox="0 0 110 138" style="width:100%;height:100%;display:block;">' +
            '  <defs>' +
            '    <linearGradient id="bg_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
            '      <stop offset="0%" stop-color="' + bgTop + '"/>' +
            '      <stop offset="100%" stop-color="' + bgBot + '"/>' +
            '    </linearGradient>' +
            '    <linearGradient id="skin_' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
            '      <stop offset="0%" stop-color="#f3cbb0"/>' +
            '      <stop offset="65%" stop-color="#dfa884"/>' +
            '      <stop offset="100%" stop-color="#c48964"/>' +
            '    </linearGradient>' +
            '  </defs>' +
            '  <rect width="110" height="138" fill="url(#bg_' + uid + ')"/>' +
            '  <path d="M12,138 C14,106 32,96 55,96 C78,96 96,106 98,138 Z" fill="' + suit + '"/>' +
            '  <polygon points="43,96 67,96 55,126" fill="#f1f5f9"/>' +
            '  <polygon points="52,102 58,102 60,126 50,126" fill="' + tie + '"/>' +
            '  <rect x="46" y="76" width="18" height="24" rx="6" fill="#d49b76"/>' +
            '  <path d="M33,48 C33,26 77,26 77,48 C77,72 68,84 55,84 C42,84 33,72 33,48 Z" fill="url(#skin_' + uid + ')"/>' +
            '  <path d="M31,47 C30,24 80,24 79,47 C76,34 66,30 55,30 C44,30 34,34 31,47 Z" fill="' + hair + '"/>' +
            '  <path d="M40,46 Q45,44 50,46" stroke="#1c1917" stroke-width="2" fill="none"/>' +
            '  <path d="M60,46 Q65,44 70,46" stroke="#1c1917" stroke-width="2" fill="none"/>' +
            '  <ellipse cx="45" cy="51" rx="2.6" ry="1.8" fill="#1e293b"/>' +
            '  <ellipse cx="65" cy="51" rx="2.6" ry="1.8" fill="#1e293b"/>' +
            '  <path d="M55,51 L53,63 L58,64" stroke="#b57956" stroke-width="1.6" fill="none"/>' +
            '  <path d="M46,71 Q55,74 64,71" stroke="#8c4a32" stroke-width="1.8" fill="none"/>' +
            '</svg>';
    },
    ensureBotProfile(bot) {
        if (bot._docProfileReady) return;
        bot._docProfileReady = true;

        const seed = bot.id || 101;
        bot.patronymic = this.patronymicPool[seed % this.patronymicPool.length];
        const birthYear = 2026 - (bot.age || 25);
        const day = String(1 + (seed * 7) % 28).padStart(2, '0');
        const month = String(1 + (seed * 3) % 12).padStart(2, '0');
        bot.birthDate = day + '.' + month + '.' + birthYear;
        bot.gender = 'Мужской';
        bot.seriesNum = '05 ' + String(18 + (seed % 8)) + '  ' + String(100000 + ((seed * 7919) % 899999));
        bot.address = this.addressPool[seed % this.addressPool.length];
        bot.maritalStatus = (seed % 3 === 0) ? 'Женат' : 'Не женат';
        bot.convictionsCount = (seed % 4 === 0) ? (1 + (seed % 3)) : 0;

        const hasMilitary = ((seed * 37) % 100) < 40;
        bot.documents.military = hasMilitary;
        bot.militaryData = {
            seriesNum: 'АН ' + String(1000000 + ((seed * 5381) % 8999999)),
            rank: ['Рядовой', 'Ефрейтор', 'Младший сержант', 'Сержант'][seed % 4],
            category: 'А — годен к военной службе',
            vus: ['100915 (Стрелок)', '837037 (Водитель)', '420182 (Связист)'][seed % 3],
            commissariat: 'Военный комиссариат г. Владивостока',
            issueDate: '15.05.' + (birthYear + 19)
        };

        const healthRoll = seed % 5;
        bot.medData = {
            series: String(2500000 + ((seed * 313) % 999999)),
            bloodType: this.bloodPool[seed % this.bloodPool.length],
            status: healthRoll === 0 ? 'Болеет (ОРВИ)' : (healthRoll === 1 ? 'Отравлен' : 'Полностью здоров'),
            doctor: ['Соколова Е. В.', 'Громов А. И.', 'Белова М. С.'][seed % 3],
            issueDate: '10.12.2026'
        };

        bot.detailedLicenses = {
            cat_a: (seed % 2 === 0),
            cat_b: true,
            cat_c: (seed % 3 === 0),
            water: (seed % 4 === 0),
            air: (seed % 7 === 0),
            gun_store: (seed % 2 === 1),
            gun_carry: (seed % 3 === 1),
            gun_use: (seed % 4 === 1)
        };
        bot.licenses = [];
        if (bot.detailedLicenses.cat_b) bot.licenses.push('driver_b');
        if (bot.detailedLicenses.cat_c) bot.licenses.push('driver_c');
        if (bot.detailedLicenses.gun_carry) bot.licenses.push('weapon');
        if (bot.detailedLicenses.water) bot.licenses.push('boat');
        bot.documents.licenses = Object.values(bot.detailedLicenses).some(Boolean);

        bot.documents.certificate = Boolean(bot.factionId);
        bot.documents.pass = Boolean(bot.activePass);

        if (!bot.workHistory) {
            bot.workHistory = [];
            if (bot.age >= 24) {
                bot.workHistory.push({
                    org: 'МИН. ВНУТРЕННИХ ДЕЛ',
                    fullName: bot.fullName,
                    rankName: 'Сержант полиции',
                    hireDate: '12.03.2024',
                    fireDate: '19.08.2024',
                    tenure: '5 мес.',
                    reason: 'Собственное желание'
                });
            }
        }
    },

    recordHire(targetIsSelf, bot, factionName, rankName) {
        const entry = {
            org: factionName.toUpperCase(),
            fullName: targetIsSelf ? (this.playerProfile.firstName + ' ' + this.playerProfile.lastName) : bot.fullName,
            rankName: rankName,
            hireDate: '23.12.2026',
            fireDate: 'По наст. время',
            tenure: 'Активно',
            reason: 'Не уволен'
        };
        if (targetIsSelf) {
            this.playerProfile.workHistory.push(entry);
        } else if (bot) {
            this.ensureBotProfile(bot);
            bot.workHistory.push(entry);
            bot.documents.certificate = true;
        }
    },

    recordFire(targetIsSelf, bot, rankName, reasonText) {
        const list = targetIsSelf ? this.playerProfile.workHistory : (bot ? bot.workHistory : null);
        if (!list) return;
        for (let i = list.length - 1; i >= 0; i--) {
            if (list[i].fireDate === 'По наст. время') {
                list[i].rankName = rankName || list[i].rankName;
                list[i].fireDate = '23.12.2026';
                list[i].tenure = '1 дн.';
                list[i].reason = reasonText || 'Решение руководства';
                break;
            }
        }
        if (!targetIsSelf && bot) {
            bot.documents.certificate = false;
        }
    },

    buildOwnerSnapshot(bot) {
        if (!bot) {
            const m = RadialMenu.playerMembership;
            const faction = m && m.factionId ? FactionData.getFaction(m.factionId) : null;
            const hp = HudManager.playerState.hp;
            const temp = HudManager.playerState.bodyTemp;
            let liveMedStatus = 'Полностью здоров';
            if (hp <= 35) liveMedStatus = 'Отравлен / Критическое состояние';
            else if (temp >= 37.3 || temp <= 35.4 || hp < 75) liveMedStatus = 'Болеет (требуется осмотр)';

            return {
                isSelf: true,
                id: 1,
                firstName: this.playerProfile.firstName,
                lastName: this.playerProfile.lastName,
                patronymic: this.playerProfile.patronymic,
                fullName: this.playerProfile.firstName + ' ' + this.playerProfile.lastName,
                gender: this.playerProfile.gender,
                birthDate: this.playerProfile.birthDate,
                birthPlace: this.playerProfile.birthPlace,
                issueDate: this.playerProfile.issueDate,
                issuedBy: this.playerProfile.issuedBy,
                deptCode: this.playerProfile.deptCode,
                seriesNum: this.playerProfile.seriesNum,
                address: this.playerProfile.address,
                maritalStatus: this.playerProfile.maritalStatus,
                convictionsCount: this.playerProfile.convictionsCount,
                factionId: m ? m.factionId : null,
                factionName: faction ? faction.name : 'Безработный',
                rank: m ? m.rank : 0,
                rankName: faction ? FactionData.getRankName(faction.id, m.rank) : 'Гражданский',
                department: (m && m.department) ? m.department : 'Отсутствует',
                tag: (m && m.tag) ? m.tag : '',
                warnings: (m && m.warnings) ? m.warnings : 0,
                medSeries: this.playerProfile.medSeries,
                bloodType: this.playerProfile.bloodType,
                medStatus: liveMedStatus,
                medDoctor: this.playerProfile.medDoctor,
                medDate: this.playerProfile.medDate,
                licenses: this.playerProfile.licenses,
                military: this.playerProfile.military,
                workHistory: this.playerProfile.workHistory,
                activePass: this.playerProfile.activePass
            };
        }

        this.ensureBotProfile(bot);
        const faction = bot.factionId ? FactionData.getFaction(bot.factionId) : null;
        return {
            isSelf: false,
            id: bot.id,
            firstName: bot.firstName,
            lastName: bot.lastName,
            patronymic: bot.patronymic,
            fullName: bot.fullName,
            gender: bot.gender,
            birthDate: bot.birthDate,
            birthPlace: 'г. Владивосток, Приморский край',
            issueDate: '11.04.2023',
            issuedBy: 'УМВД России по Приморскому краю',
            deptCode: '250-002',
            seriesNum: bot.seriesNum,
            address: bot.address,
            maritalStatus: bot.maritalStatus,
            convictionsCount: bot.convictionsCount,
            factionId: bot.factionId,
            factionName: faction ? faction.name : 'Безработный',
            rank: bot.rank,
            rankName: faction ? FactionData.getRankName(faction.id, bot.rank) : 'Гражданский',
            department: bot.department || 'Отсутствует',
            tag: bot.tag || '',
            warnings: bot.warnings || 0,
            medSeries: bot.medData.series,
            bloodType: bot.medData.bloodType,
            medStatus: bot.medData.status,
            medDoctor: bot.medData.doctor,
            medDate: bot.medData.issueDate,
            licenses: bot.detailedLicenses,
            military: bot.militaryData,
            workHistory: bot.workHistory,
            activePass: bot.activePass || null
        };
    },

    openDocument(docType, bot) {
        this.docType = docType;
        this.ownerData = this.buildOwnerSnapshot(bot || null);
        this.isOpen = true;
        this.licenseFrontIdx = 0;
        this.workPagePair = 0;

        this.container.innerHTML = '' +
            '<button class="vl-doc-close-btn" id="vl-doc-close">✕</button>' +
            this._buildDocumentMarkup(this.docType, this.ownerData) +
            '<div class="vl-doc-hint">Нажмите ✕, ESC или кликните вне документа, чтобы закрыть</div>';

        const closeBtn = document.getElementById('vl-doc-close');
        if (closeBtn) closeBtn.onclick = () => this.closeAnimated();

        this._bindInteractiveElements();
        this.container.style.display = 'flex';

        requestAnimationFrame(() => {
            this.container.classList.add('vl-visible');
            const book = document.getElementById('vl-active-book');
            const flap = document.getElementById('vl-active-flap');
            const cardWrap = document.getElementById('vl-active-card-wrap');
            const licDeck = document.getElementById('vl-active-lic-deck');

            if (book && flap) {
                book.classList.add('vl-book-closed-anchor');
                setTimeout(() => {
                    book.classList.remove('vl-book-closed-anchor');
                    book.classList.add('vl-stage-horizontal');
                    setTimeout(() => {
                        flap.classList.add('vl-flap-opened');
                    }, 340);
                }, 40);
            } else if (cardWrap) {
                setTimeout(() => cardWrap.classList.add('vl-card-shown'), 30);
            } else if (licDeck) {
                setTimeout(() => licDeck.classList.add('vl-deck-shown'), 30);
            }
        });
    },

    closeAnimated() {
        if (!this.isOpen) return;
        this.isOpen = false;

        const book = document.getElementById('vl-active-book');
        const flap = document.getElementById('vl-active-flap');
        const cardWrap = document.getElementById('vl-active-card-wrap');
        const licDeck = document.getElementById('vl-active-lic-deck');

        if (book && flap) {
            flap.classList.remove('vl-flap-opened');
            setTimeout(() => {
                book.classList.remove('vl-stage-horizontal');
                book.classList.add('vl-book-closed-anchor');
                setTimeout(() => {
                    book.classList.add('vl-book-exit');
                    this.container.classList.remove('vl-visible');
                    setTimeout(() => {
                        this.container.style.display = 'none';
                        this.container.innerHTML = '';
                    }, 320);
                }, 360);
            }, 420);
        } else {
            if (cardWrap) cardWrap.classList.remove('vl-card-shown');
            if (licDeck) licDeck.classList.remove('vl-deck-shown');
            this.container.classList.remove('vl-visible');
            setTimeout(() => {
                this.container.style.display = 'none';
                this.container.innerHTML = '';
            }, 380);
        }
    },

    _buildDocumentMarkup(type, d) {
        if (type === 'passport') return this._renderPassportHtml(d);
        if (type === 'medcard') return this._renderMedcardHtml(d);
        if (type === 'licenses') return this._renderLicensesHtml(d);
        if (type === 'military') return this._renderMilitaryHtml(d);
        if (type === 'certificate') return this._renderCertificateHtml(d);
        if (type === 'workrecord') return this._renderWorkRecordHtml(d);
        if (type === 'pass') return this._renderPassHtml(d);
        return '';
    },
    _renderPassportHtml(d) {
        const workText = d.factionId ? (d.factionName + ' — ' + d.rankName + ' (' + d.rank + ')') : 'Безработный';
        const convText = d.convictionsCount > 0 ? ('Ранее судим (' + d.convictionsCount + ')') : 'Не судим (0)';
        const paperBg = 'background:repeating-linear-gradient(0deg,rgba(180,145,110,0.04) 0px,rgba(180,145,110,0.04) 1px,transparent 1px,transparent 4px),radial-gradient(circle at 50% 45%,#fdfaf3 0%,#f1e7d5 100%);';

        return '' +
            '<div class="vl-book-stage" id="vl-active-book">' +
            '  <div class="vl-book-spread" style="border:4px solid #4a0e14;background:#4a0e14;">' +
            '    <div style="flex:1;padding:18px 22px;position:relative;' + paperBg + 'color:#1c1917;">' +
            '      <div style="text-align:center;font-size:10.5px;font-weight:800;letter-spacing:1.4px;color:#7f1d1d;">РОССИЙСКАЯ ФЕДЕРАЦИЯ</div>' +
            '      <div style="text-align:center;font-size:12.5px;font-weight:900;color:#1c1917;margin-bottom:10px;border-bottom:1.5px solid #b45309;padding-bottom:6px;letter-spacing:0.6px;">ПАСПОРТ ГРАЖДАНИНА</div>' +
            '      <div style="display:flex;gap:14px;">' +
            '        <div style="width:96px;flex-shrink:0;">' +
            '          <div style="width:96px;height:120px;border:1.5px solid #57534e;border-radius:3px;overflow:hidden;box-shadow:0 2px 6px rgba(0,0,0,0.18);">' + this._buildRealisticPortraitSvg(d.id, d.factionId ? 'gov' : 'civ') + '</div>' +
            '          <div style="margin-top:10px;border-bottom:1px solid #57534e;height:20px;font-family:Georgia,serif;font-style:italic;font-size:13px;color:#1e3a8a;text-align:center;">' + d.lastName.slice(0, 5) + '.</div>' +
            '          <div style="font-size:9px;color:#57534e;text-align:center;">Личная подпись</div>' +
            '        </div>' +
            '        <div style="flex:1;font-size:12px;line-height:1.55;">' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:2px;"><span style="color:#57534e;font-size:9.5px;letter-spacing:0.5px;">ФАМИЛИЯ</span><br><strong style="font-size:13.5px;letter-spacing:0.4px;">' + d.lastName.toUpperCase() + '</strong></div>' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:2px;margin-top:4px;"><span style="color:#57534e;font-size:9.5px;letter-spacing:0.5px;">ИМЯ</span><br><strong style="font-size:13.5px;letter-spacing:0.4px;">' + d.firstName.toUpperCase() + '</strong></div>' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:2px;margin-top:4px;"><span style="color:#57534e;font-size:9.5px;letter-spacing:0.5px;">ОТЧЕСТВО</span><br><strong style="font-size:13.5px;letter-spacing:0.4px;">' + d.patronymic.toUpperCase() + '</strong></div>' +
            '          <div style="display:flex;gap:18px;margin-top:5px;">' +
            '            <div><span style="color:#57534e;font-size:9.5px;">ПОЛ</span><br><strong>' + d.gender.toUpperCase() + '</strong></div>' +
            '            <div><span style="color:#57534e;font-size:9.5px;">ДАТА РОЖДЕНИЯ</span><br><strong>' + d.birthDate + '</strong></div>' +
            '          </div>' +
            '          <div style="margin-top:5px;"><span style="color:#57534e;font-size:9.5px;">МЕСТО РОЖДЕНИЯ</span><br><strong>' + d.birthPlace + '</strong></div>' +
            '        </div>' +
            '      </div>' +
            '      <div style="margin-top:12px;padding-top:8px;border-top:1px solid #d6d3d1;font-size:11px;line-height:1.45;">' +
            '        <div><span style="color:#57534e;">Кем выдан:</span> <strong>' + d.issuedBy + '</strong></div>' +
            '        <div style="display:flex;justify-content:space-between;margin-top:3px;">' +
            '          <span>Дата выдачи: <strong>' + d.issueDate + '</strong></span>' +
            '          <span>Код подразд.: <strong>' + d.deptCode + '</strong></span>' +
            '        </div>' +
            '      </div>' +
            '      <div style="position:absolute;right:10px;top:46%;writing-mode:vertical-rl;font-family:monospace;font-weight:900;font-size:14px;color:#991b1b;letter-spacing:2.5px;">' + d.seriesNum + '</div>' +
            '      <div style="position:absolute;left:20px;bottom:14px;width:64px;height:64px;border-radius:50%;border:2px solid rgba(153,27,27,0.62);box-shadow:inset 0 0 0 2px rgba(153,27,27,0.28);color:rgba(153,27,27,0.72);font-size:7.5px;font-weight:900;display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(-11deg);">МВД РОССИИ<br>УМВД ПО<br>ПРИМ. КРАЮ</div>' +
            '    </div>' +
            '    <div class="vl-book-spine"></div>' +
            '    <div style="flex:1;padding:18px 22px;position:relative;' + paperBg + 'color:#1c1917;display:flex;flex-direction:column;justify-content:space-between;">' +
            '      <div>' +
            '        <div style="text-align:center;font-size:11.5px;font-weight:900;color:#1c1917;margin-bottom:12px;border-bottom:1.5px solid #b45309;padding-bottom:6px;letter-spacing:0.6px;">МЕСТО ЖИТЕЛЬСТВА И СВЕДЕНИЯ</div>' +
            '        <div style="padding:10px 12px;border:1.5px solid #1e3a8a;border-radius:4px;background:rgba(30,58,138,0.06);margin-bottom:12px;">' +
            '          <div style="font-size:9.5px;font-weight:800;color:#1e3a8a;letter-spacing:0.6px;">АДРЕС РЕГИСТРАЦИИ</div>' +
            '          <div style="font-size:13px;font-weight:700;color:#0f172a;margin-top:3px;">' + d.address + '</div>' +
            '        </div>' +
            '        <div style="font-size:12.5px;line-height:1.75;">' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:4px;margin-bottom:6px;"><span style="color:#57534e;font-size:10.5px;">Семейное положение:</span><br><strong>' + d.maritalStatus + '</strong></div>' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:4px;margin-bottom:6px;"><span style="color:#57534e;font-size:10.5px;">Место работы и должность:</span><br><strong style="color:#1e3a8a;">' + workText + '</strong></div>' +
            '          <div><span style="color:#57534e;font-size:10.5px;">Сведения о судимости:</span><br><strong style="color:' + (d.convictionsCount > 0 ? '#991b1b' : '#166534') + ';">' + convText + '</strong></div>' +
            '        </div>' +
            '      </div>' +
            '      <div style="display:flex;justify-content:space-between;align-items:flex-end;">' +
            '        <div style="border:2px solid rgba(30,58,138,0.7);color:rgba(30,58,138,0.8);padding:5px 10px;font-size:9.5px;font-weight:800;transform:rotate(-3deg);">ОТДЕЛ ПО ВОПРОСАМ<br>МИГРАЦИИ г. ВЛАДИВОСТОК</div>' +
            '        <div style="font-family:monospace;font-weight:900;font-size:13px;color:#991b1b;letter-spacing:1.5px;">' + d.seriesNum + '</div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '  <div class="vl-book-front-flap" id="vl-active-flap">' +
            '    <div class="vl-flap-face" style="background:radial-gradient(circle at 30% 25%,#6b141c,#3f090e);border:2px solid #7f1d1d;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#d4af37;box-shadow:inset 0 0 30px rgba(0,0,0,0.55);">' +
            '      <div style="font-size:13px;font-weight:800;letter-spacing:2px;text-align:center;margin-bottom:18px;text-shadow:0 1px 2px rgba(0,0,0,0.8);">РОССИЙСКАЯ<br>ФЕДЕРАЦИЯ</div>' +
            '      ' + this._buildEmblemSvg('eagle', '#d4af37') +
            '      <div style="font-size:21px;font-weight:900;letter-spacing:4px;margin-top:18px;text-shadow:0 1px 2px rgba(0,0,0,0.8);">ПАСПОРТ</div>' +
            '    </div>' +
            '    <div class="vl-flap-face vl-flap-inner"></div>' +
            '  </div>' +
            '</div>';
    },

    _renderMedcardHtml(d) {
        const isHealthy = d.medStatus.includes('здоров');
        const statusColor = isHealthy ? '#166534' : (d.medStatus.includes('Отравлен') ? '#991b1b' : '#b45309');

        return '' +
            '<div class="vl-card-3d-wrap" id="vl-active-card-wrap">' +
            '  <div style="width:680px;background:repeating-linear-gradient(0deg,rgba(2,132,199,0.03) 0px,rgba(2,132,199,0.03) 1px,transparent 1px,transparent 5px),linear-gradient(160deg,#ffffff 0%,#f1f5f9 60%,#e2e8f0 100%);border-radius:10px;padding:24px 28px;color:#0f172a;box-shadow:0 30px 75px rgba(0,0,0,0.9);border:2px solid #94a3b8;position:relative;">' +
            '    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #1e3a8a;padding-bottom:12px;margin-bottom:16px;">' +
            '      <div>' +
            '        <div style="font-size:10.5px;font-weight:800;color:#1e3a8a;letter-spacing:0.8px;text-transform:uppercase;">Министерство здравоохранения Приморского края</div>' +
            '        <div style="font-size:21px;font-weight:900;color:#0f172a;margin-top:2px;letter-spacing:0.5px;">МЕДИЦИНСКАЯ КАРТА № ' + d.medSeries + '</div>' +
            '      </div>' +
            '      <div style="text-align:right;font-size:11.5px;color:#334155;">' +
            '        <div style="font-weight:800;">Форма № 025/у</div>' +
            '        <div>ГБУЗ «ВКБ №1» г. Владивосток</div>' +
            '      </div>' +
            '    </div>' +
            '    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:16px;font-size:13px;">' +
            '      <div style="border-bottom:1px dotted #94a3b8;padding-bottom:3px;"><span style="color:#64748b;font-size:10.5px;">ФАМИЛИЯ</span><br><strong>' + d.lastName.toUpperCase() + '</strong></div>' +
            '      <div style="border-bottom:1px dotted #94a3b8;padding-bottom:3px;"><span style="color:#64748b;font-size:10.5px;">ИМЯ</span><br><strong>' + d.firstName.toUpperCase() + '</strong></div>' +
            '      <div style="border-bottom:1px dotted #94a3b8;padding-bottom:3px;"><span style="color:#64748b;font-size:10.5px;">ОТЧЕСТВО</span><br><strong>' + d.patronymic.toUpperCase() + '</strong></div>' +
            '      <div style="border-bottom:1px dotted #94a3b8;padding-bottom:3px;"><span style="color:#64748b;font-size:10.5px;">ДАТА РОЖДЕНИЯ</span><br><strong>' + d.birthDate + '</strong></div>' +
            '      <div style="border-bottom:1px dotted #94a3b8;padding-bottom:3px;"><span style="color:#64748b;font-size:10.5px;">ПОЛ</span><br><strong>' + d.gender.toUpperCase() + '</strong></div>' +
            '      <div style="border-bottom:1px dotted #94a3b8;padding-bottom:3px;"><span style="color:#64748b;font-size:10.5px;">ГРУППА КРОВИ / РЕЗУС</span><br><strong style="color:#991b1b;">' + d.bloodType + '</strong></div>' +
            '    </div>' +
            '    <div style="padding:12px 16px;border-radius:6px;background:rgba(255,255,255,0.88);border-left:5px solid ' + statusColor + ';border-top:1px solid #cbd5e1;border-right:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;margin-bottom:16px;">' +
            '      <div style="font-size:10.5px;color:#475569;font-weight:800;text-transform:uppercase;">Клинический статус состояния здоровья:</div>' +
            '      <div style="font-size:16.5px;font-weight:900;color:' + statusColor + ';margin-top:3px;">' + d.medStatus + '</div>' +
            '    </div>' +
            '    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:12.5px;margin-bottom:18px;">' +
            '      <div style="padding:9px 12px;background:rgba(255,255,255,0.7);border:1px solid #cbd5e1;border-radius:6px;"><span style="color:#64748b;font-size:11px;">Психиатрическое освидетельствование:</span><br><strong>Вменяем / На учёте не состоит</strong></div>' +
            '      <div style="padding:9px 12px;background:rgba(255,255,255,0.7);border:1px solid #cbd5e1;border-radius:6px;"><span style="color:#64748b;font-size:11px;">Наркологическое освидетельствование:</span><br><strong>Противопоказаний не выявлено</strong></div>' +
            '    </div>' +
            '    <div style="display:flex;justify-content:space-between;align-items:flex-end;border-top:1.5px solid #94a3b8;padding-top:12px;font-size:12.5px;">' +
            '      <div><span style="color:#64748b;">Дата освидетельствования:</span> <strong>' + d.medDate + '</strong><br><span style="color:#64748b;">Лечащий врач:</span> <strong>' + d.medDoctor + '</strong></div>' +
            '      <div style="display:flex;align-items:center;gap:18px;">' +
            '        <div style="text-align:center;"><div style="font-family:Georgia,serif;font-style:italic;font-size:15px;color:#1e3a8a;">' + d.medDoctor.slice(0, 7) + '</div><div style="font-size:9.5px;color:#64748b;border-top:1px solid #64748b;">Подпись врача</div></div>' +
            '        <div style="width:68px;height:68px;border-radius:50%;border:2px solid rgba(30,58,138,0.65);box-shadow:inset 0 0 0 2px rgba(30,58,138,0.25);color:rgba(30,58,138,0.75);font-size:7.5px;font-weight:900;display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(-7deg);">ГБУЗ ВКБ №1<br>ДЛЯ СПРАВОК<br>И МЕДКАРТ</div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '</div>';
    },

    _renderLicensesHtml(d) {
        const lic = d.licenses || {};
        const renderRow = (label, ok) => '' +
            '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid rgba(15,23,42,0.1);font-size:13.5px;">' +
            '  <span style="font-weight:600;color:#1e293b;">' + label + '</span>' +
            '  <span style="font-weight:800;letter-spacing:0.3px;color:' + (ok ? '#166534' : '#991b1b') + ';">' + (ok ? 'В наличии' : 'Отсутствует') + '</span>' +
            '</div>';

        const cardBg = 'background:repeating-linear-gradient(-45deg,rgba(56,189,248,0.05) 0px,rgba(56,189,248,0.05) 2px,transparent 2px,transparent 7px),linear-gradient(135deg,#f8fafc 0%,#e0f2fe 52%,#e2e8f0 100%);';

        return '' +
            '<div class="vl-lic-deck" id="vl-active-lic-deck">' +
            '  <div class="vl-lic-card vl-lic-front" id="vl-lic-card-0" style="' + cardBg + '">' +
            '    <div style="position:absolute;right:20px;bottom:16px;opacity:0.12;pointer-events:none;">' + this._buildEmblemSvg('eagle', '#0f172a') + '</div>' +
            '    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #0284c7;padding-bottom:8px;margin-bottom:10px;">' +
            '      <div style="font-size:18px;font-weight:900;letter-spacing:0.6px;color:#0f172a;">ОСНОВНЫЕ ЛИЦЕНЗИИ</div>' +
            '      <div style="font-size:10px;font-weight:800;color:#0369a1;letter-spacing:1px;">РФ • ПРИМОРСКИЙ КРАЙ</div>' +
            '    </div>' +
            renderRow('На вождение категории A', lic.cat_a) +
            renderRow('На вождение категории B', lic.cat_b) +
            renderRow('На вождение категории C', lic.cat_c) +
            renderRow('На управление водным т/с', lic.water) +
            renderRow('На управление воздушным т/с', lic.air) +
            '    <div style="margin-top:12px;font-size:11.5px;color:#475569;">Владелец: <strong>' + d.fullName + '</strong></div>' +
            '  </div>' +
            '  <div class="vl-lic-card vl-lic-back" id="vl-lic-card-1" style="' + cardBg + '">' +
            '    <div style="position:absolute;right:20px;bottom:16px;opacity:0.12;pointer-events:none;">' + this._buildEmblemSvg('shield', '#0f172a') + '</div>' +
            '    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #0284c7;padding-bottom:8px;margin-bottom:10px;">' +
            '      <div style="font-size:18px;font-weight:900;letter-spacing:0.6px;color:#0f172a;">ПРОЧИЕ РАЗРЕШЕНИЯ</div>' +
            '      <div style="font-size:10px;font-weight:800;color:#0369a1;letter-spacing:1px;">ЛИЦЕНЗИОННО-РАЗРЕШИТЕЛЬНЫЙ ОТДЕЛ</div>' +
            '    </div>' +
            renderRow('На хранение оружия', lic.gun_store) +
            renderRow('На ношение оружия', lic.gun_carry) +
            renderRow('На использование оружия', lic.gun_use) +
            '    <div style="margin-top:68px;font-size:11.5px;color:#475569;">Владелец: <strong>' + d.fullName + '</strong></div>' +
            '  </div>' +
            '  <div style="position:absolute;bottom:-32px;left:0;width:100%;text-align:center;color:#93c5fd;font-size:12.5px;font-weight:600;">Нажмите на заднюю карточку, чтобы плавно поменять их местами в 3D</div>' +
            '</div>';
    },

    _renderMilitaryHtml(d) {
        const mil = d.military || {};
        const paperBg = 'background:repeating-linear-gradient(0deg,rgba(140,120,90,0.04) 0px,rgba(140,120,90,0.04) 1px,transparent 1px,transparent 4px),radial-gradient(circle at 50% 50%,#fbf8f0,#e8dfc9);';

        return '' +
            '<div class="vl-book-stage" id="vl-active-book">' +
            '  <div class="vl-book-spread" style="border:4px solid #591117;background:#591117;">' +
            '    <div style="flex:1;padding:18px 20px;position:relative;' + paperBg + 'color:#1c1917;">' +
            '      <div style="text-align:center;font-size:10.5px;font-weight:800;letter-spacing:1px;color:#7f1d1d;">МИНИСТЕРСТВО ОБОРОНЫ РОССИЙСКОЙ ФЕДЕРАЦИИ</div>' +
            '      <div style="text-align:center;font-size:13.5px;font-weight:900;color:#0f172a;margin-bottom:10px;border-bottom:1.5px solid #78716c;padding-bottom:6px;">ВОЕННЫЙ БИЛЕТ ' + mil.seriesNum + '</div>' +
            '      <div style="display:flex;gap:14px;">' +
            '        <div style="width:92px;flex-shrink:0;">' +
            '          <div style="width:92px;height:115px;border:1.5px solid #57534e;border-radius:3px;overflow:hidden;">' + this._buildRealisticPortraitSvg(d.id + 5, 'civ') + '</div>' +
            '          <div style="margin-top:10px;border-bottom:1px solid #57534e;height:20px;font-family:Georgia,serif;font-style:italic;font-size:13px;color:#1e3a8a;text-align:center;">' + d.lastName.slice(0, 5) + '.</div>' +
            '          <div style="font-size:9px;color:#57534e;text-align:center;">Подпись владельца</div>' +
            '        </div>' +
            '        <div style="flex:1;font-size:12px;line-height:1.55;">' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:2px;"><span style="color:#57534e;font-size:9.5px;">ФАМИЛИЯ</span><br><strong>' + d.lastName.toUpperCase() + '</strong></div>' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:2px;margin-top:4px;"><span style="color:#57534e;font-size:9.5px;">ИМЯ</span><br><strong>' + d.firstName.toUpperCase() + '</strong></div>' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:2px;margin-top:4px;"><span style="color:#57534e;font-size:9.5px;">ОТЧЕСТВО</span><br><strong>' + d.patronymic.toUpperCase() + '</strong></div>' +
            '          <div style="margin-top:5px;"><span style="color:#57534e;font-size:9.5px;">ДАТА РОЖДЕНИЯ</span><br><strong>' + d.birthDate + '</strong></div>' +
            '          <div style="margin-top:5px;"><span style="color:#57534e;font-size:9.5px;">ОБРАЗОВАНИЕ</span><br><strong>Среднее специальное</strong></div>' +
            '        </div>' +
            '      </div>' +
            '      <div style="margin-top:12px;padding-top:8px;border-top:1px solid #d6d3d1;font-size:11px;">' +
            '        <div><span style="color:#57534e;">Выдан:</span> <strong>' + mil.commissariat + '</strong></div>' +
            '        <div style="margin-top:3px;"><span style="color:#57534e;">Дата выдачи:</span> <strong>' + mil.issueDate + '</strong></div>' +
            '      </div>' +
            '    </div>' +
            '    <div class="vl-book-spine"></div>' +
            '    <div style="flex:1;padding:18px 20px;position:relative;' + paperBg + 'color:#1c1917;display:flex;flex-direction:column;justify-content:space-between;">' +
            '      <div>' +
            '        <div style="text-align:center;font-size:11.5px;font-weight:900;color:#0f172a;margin-bottom:12px;border-bottom:1.5px solid #78716c;padding-bottom:6px;">ОТНОШЕНИЕ К ВОИНСКОЙ СЛУЖБЕ</div>' +
            '        <div style="font-size:12.5px;line-height:1.7;">' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:5px;margin-bottom:7px;"><span style="color:#57534e;font-size:10.5px;">Категория годности:</span><br><strong style="color:#166534;">' + mil.category + '</strong></div>' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:5px;margin-bottom:7px;"><span style="color:#57534e;font-size:10.5px;">Воинское звание:</span><br><strong>' + mil.rank + '</strong></div>' +
            '          <div style="border-bottom:1px dotted #a8a29e;padding-bottom:5px;margin-bottom:7px;"><span style="color:#57534e;font-size:10.5px;">Военно-учётная специальность (ВУС):</span><br><strong>' + mil.vus + '</strong></div>' +
            '          <div><span style="color:#57534e;font-size:10.5px;">Воинский учёт:</span><br><strong>Состоит в запасе ВС РФ</strong></div>' +
            '        </div>' +
            '      </div>' +
            '      <div style="display:flex;justify-content:space-between;align-items:flex-end;">' +
            '        <div style="width:66px;height:66px;border-radius:50%;border:2px solid rgba(30,58,138,0.65);box-shadow:inset 0 0 0 2px rgba(30,58,138,0.25);color:rgba(30,58,138,0.75);font-size:7.5px;font-weight:900;display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(-8deg);">ВОЕННЫЙ<br>КОМИССАРИАТ<br>ПРИМ. КРАЯ</div>' +
            '        <div style="font-size:11px;color:#44403c;">Военком: <strong>Полковник Орлов</strong></div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '  <div class="vl-book-front-flap" id="vl-active-flap">' +
            '    <div class="vl-flap-face" style="background:radial-gradient(circle at 30% 25%,#6b141c,#3f090e);border:2px solid #7f1d1d;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#d4af37;">' +
            '      <div style="font-size:12.5px;font-weight:800;letter-spacing:1.8px;text-align:center;margin-bottom:16px;">РОССИЙСКАЯ<br>ФЕДЕРАЦИЯ</div>' +
            '      ' + this._buildEmblemSvg('eagle', '#d4af37') +
            '      <div style="font-size:19px;font-weight:900;letter-spacing:2.5px;margin-top:16px;">ВОЕННЫЙ БИЛЕТ</div>' +
            '    </div>' +
            '    <div class="vl-flap-face vl-flap-inner"></div>' +
            '  </div>' +
            '</div>';
    },
    _renderCertificateHtml(d) {
        const isHospital = (d.factionId === 'hospital' || (d.factionName && d.factionName.toLowerCase().includes('больниц')));
        if (isHospital) {
            return '' +
                '<div class="vl-card-3d-wrap" id="vl-active-card-wrap">' +
                '  <div style="width:620px;height:365px;border-radius:14px;padding:24px 28px;background:repeating-linear-gradient(-45deg,rgba(2,132,199,0.04) 0px,rgba(2,132,199,0.04) 2px,transparent 2px,transparent 7px),linear-gradient(135deg,#f8fafc 0%,#e0f2fe 55%,#e2e8f0 100%);border:2px solid #cbd5e1;box-shadow:0 30px 75px rgba(0,0,0,0.9);color:#0f172a;position:relative;overflow:hidden;">' +
                '    <div style="font-size:19px;font-weight:900;letter-spacing:0.6px;margin-bottom:18px;border-bottom:2px solid #0284c7;padding-bottom:8px;">УДОСТОВЕРЕНИЕ СОТРУДНИКА МЕДУЧРЕЖДЕНИЯ</div>' +
                '    <div style="display:flex;gap:22px;">' +
                '      <div style="width:128px;height:164px;border-radius:8px;border:2px solid #94a3b8;overflow:hidden;flex-shrink:0;">' + this._buildRealisticPortraitSvg(d.id, 'hospital') + '</div>' +
                '      <div style="flex:1;font-size:13.5px;line-height:1.78;">' +
                '        <div><span style="color:#64748b;display:inline-block;width:155px;">Фамилия</span><strong>' + d.lastName.toUpperCase() + '</strong></div>' +
                '        <div><span style="color:#64748b;display:inline-block;width:155px;">Имя</span><strong>' + d.firstName.toUpperCase() + '</strong></div>' +
                '        <div><span style="color:#64748b;display:inline-block;width:155px;">Пол</span><strong>' + d.gender.toUpperCase() + '</strong></div>' +
                '        <div style="margin-top:6px;"><span style="color:#64748b;display:inline-block;width:155px;">Организация</span><strong>' + d.factionName + '</strong></div>' +
                '        <div><span style="color:#64748b;display:inline-block;width:155px;">Должность</span><strong>' + d.rankName + ' (' + d.rank + ')</strong></div>' +
                '        <div><span style="color:#64748b;display:inline-block;width:155px;">Отдел</span><strong>' + d.department + '</strong></div>' +
                '        <div><span style="color:#64748b;display:inline-block;width:155px;">ТЭГ / Выговоры</span><strong>' + (d.tag ? '[' + d.tag + '] ' : 'Без тэга ') + '| ' + d.warnings + '/3</strong></div>' +
                '      </div>' +
                '    </div>' +
                '  </div>' +
                '</div>';
        }

        const agencyHeaders = {
            government: { leftTitle: 'ПРАВИТЕЛЬСТВО<br>ПРИМОРСКОГО КРАЯ', topBanner: 'ПРАВИТЕЛЬСТВО ПРИМОРСКОГО КРАЯ', prefix: 'ПР', note: 'Владелец удостоверения является должностным лицом органов исполнительной власти.' },
            fsb: { leftTitle: 'ФСБ<br>РОССИИ', topBanner: 'ФЕДЕРАЛЬНАЯ СЛУЖБА БЕЗОПАСНОСТИ', prefix: 'ПРБ', note: 'Владельцу удостоверения разрешено хранение и ношение огнестрельного оружия и спецсредств.' },
            mvd: { leftTitle: 'МВД<br>РОССИИ', topBanner: 'МИНИСТЕРСТВО ВНУТРЕННИХ ДЕЛ РФ', prefix: 'МВД', note: 'Владельцу удостоверения разрешено хранение и ношение табельного оружия и спецсредств.' },
            army: { leftTitle: 'МИНОБОРОНЫ<br>РОССИИ', topBanner: 'ВООРУЖЁННЫЕ СИЛЫ РФ', prefix: 'ВЧ', note: 'Владелец удостоверения состоит на действительной военной службе.' },
            fsin: { leftTitle: 'ФСИН<br>РОССИИ', topBanner: 'ФЕДЕРАЛЬНАЯ СЛУЖБА ИСПОЛНЕНИЯ НАКАЗАНИЙ', prefix: 'ФСИН', note: 'Владельцу удостоверения разрешено ношение табельного оружия и специальных средств.' }
        };
        const cfg = agencyHeaders[d.factionId] || agencyHeaders.government;
        const certNum = String(14000 + d.id * 13 + d.rank);
        const guilloche = 'background:repeating-linear-gradient(90deg,rgba(30,58,138,0.04) 0px,rgba(30,58,138,0.04) 1px,transparent 1px,transparent 4px),linear-gradient(180deg,#e2e8f0,#cbd5e1);';

        return '' +
            '<div class="vl-book-stage" id="vl-active-book" style="height:360px;">' +
            '  <div class="vl-book-spread" style="border:4px solid #6b1118;background:#6b1118;">' +
            '    <div style="flex:1;padding:18px 20px;display:flex;justify-content:space-between;' + guilloche + 'color:#0f172a;position:relative;">' +
            '      <div style="writing-mode:vertical-rl;transform:rotate(180deg);font-size:10px;color:#334155;font-weight:700;">Действительно до 31 декабря 2027 г.</div>' +
            '      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;border-left:1.5px solid #64748b;border-right:1.5px solid #64748b;padding:0 14px;">' +
            '        ' + this._buildEmblemSvg('shield', '#1e3a8a') +
            '        <div style="font-size:14px;font-weight:900;text-align:center;color:#1e293b;line-height:1.15;margin-top:8px;">' + cfg.leftTitle + '</div>' +
            '        <div style="font-size:10px;font-weight:800;color:#475569;margin-top:10px;">' + cfg.prefix + ' № ' + certNum + '</div>' +
            '      </div>' +
            '      <div style="display:flex;flex-direction:column;align-items:center;justify-content:space-between;">' +
            '        <div style="width:106px;height:134px;border:2px solid #ffffff;border-radius:4px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.22);">' + this._buildRealisticPortraitSvg(d.id, 'gov') + '</div>' +
            '        <div style="font-size:10px;font-weight:800;color:#334155;">Л. № МО-' + (2400 + d.id) + '</div>' +
            '      </div>' +
            '    </div>' +
            '    <div class="vl-book-spine"></div>' +
            '    <div style="flex:1.12;padding:18px 22px;' + guilloche + 'color:#0f172a;display:flex;flex-direction:column;justify-content:space-between;position:relative;">' +
            '      <div>' +
            '        <div style="background:#ffffff;border:1px solid #64748b;border-radius:14px;padding:5px 12px;text-align:center;font-size:10px;font-weight:800;letter-spacing:0.6px;color:#0f172a;margin-bottom:10px;">' + cfg.topBanner + '</div>' +
            '        <div style="text-align:center;font-size:12px;font-weight:700;color:#334155;">УДОСТОВЕРЕНИЕ ' + cfg.prefix + ' №' + certNum + '</div>' +
            '        <div style="text-align:center;font-size:16px;font-weight:900;color:#0f172a;margin-top:4px;">' + d.rankName + ' (' + d.rank + ' ранг)</div>' +
            '        <div style="text-align:center;font-size:15px;font-weight:800;color:#1e3a8a;margin-top:2px;">' + d.fullName + (d.tag ? ' [' + d.tag + ']' : '') + '</div>' +
            '        <div style="margin-top:10px;font-size:12px;display:flex;justify-content:space-between;border-top:1px solid #64748b;padding-top:8px;">' +
            '          <span>Отдел: <strong>' + d.department + '</strong></span>' +
            '          <span>Выговоры: <strong>' + d.warnings + '/3</strong></span>' +
            '        </div>' +
            '      </div>' +
            '      <div style="font-size:10px;text-align:center;color:#334155;line-height:1.35;">' + cfg.note + '</div>' +
            '      <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#334155;">' +
            '        <span>Руководитель ведомства</span>' +
            '        <span style="font-family:Georgia,serif;font-style:italic;font-size:15px;color:#0f172a;">Вишневский</span>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '  <div class="vl-book-front-flap" id="vl-active-flap" style="width:52.8%;">' +
            '    <div class="vl-flap-face" style="background:radial-gradient(circle at 30% 25%,#78121a,#45090e);border:2px solid #88131c;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#d4af37;">' +
            '      ' + this._buildEmblemSvg('eagle', '#d4af37') +
            '      <div style="font-size:16px;font-weight:900;letter-spacing:2.5px;margin-top:14px;">УДОСТОВЕРЕНИЕ</div>' +
            '    </div>' +
            '    <div class="vl-flap-face vl-flap-inner"></div>' +
            '  </div>' +
            '</div>';
    },
    _renderWorkRecordHtml(d) {
        const records = d.workHistory || [];
        const totalPairs = Math.max(1, Math.ceil(records.length / 2));
        this.workPagePair = Math.max(0, Math.min(totalPairs - 1, this.workPagePair));

        const leftRec = records[this.workPagePair * 2] || null;
        const rightRec = records[this.workPagePair * 2 + 1] || null;

        const renderRecordPage = (rec, pageNum) => {
            if (!rec) {
                return '' +
                    '<div style="flex:1;padding:22px;display:flex;flex-direction:column;justify-content:space-between;background:#f8f6f0;color:#78716c;">' +
                    '  <div style="font-size:10.5px;font-weight:800;letter-spacing:0.8px;">ОРГАНИЗАЦИЯ</div>' +
                    '  <div style="text-align:center;font-size:13px;">Записи на данной странице отсутствуют</div>' +
                    '  <div style="text-align:center;font-size:11px;">' + pageNum + '</div>' +
                    '</div>';
            }
            return '' +
                '<div style="flex:1;padding:20px 22px;display:flex;flex-direction:column;justify-content:space-between;background:#f8f6f0;color:#1c1917;">' +
                '  <div>' +
                '    <div style="font-size:10px;font-weight:800;color:#57534e;letter-spacing:0.7px;">ОРГАНИЗАЦИЯ</div>' +
                '    <div style="font-size:14px;font-weight:900;color:#991b1b;border-bottom:1px solid #cbd5e1;padding-bottom:6px;margin-top:2px;">' + rec.org + '</div>' +
                '    <div style="margin-top:10px;"><span style="font-size:10px;color:#57534e;">ИМЯ ФАМИЛИЯ</span><br><strong style="font-family:Georgia,serif;font-style:italic;font-size:15.5px;">' + rec.fullName + '</strong></div>' +
                '    <div style="margin-top:8px;"><span style="font-size:10px;color:#57534e;">ДОЛЖНОСТЬ</span><br><strong style="font-family:Georgia,serif;font-style:italic;font-size:15.5px;">' + rec.rankName + '</strong></div>' +
                '    <div style="margin-top:12px;padding:9px 11px;border:1.5px solid #64748b;border-radius:4px;background:rgba(255,255,255,0.75);display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11.5px;">' +
                '      <div><span style="font-size:9.5px;color:#57534e;">ДАТА ПРИНЯТИЯ</span><br><strong>' + rec.hireDate + '</strong></div>' +
                '      <div><span style="font-size:9.5px;color:#57534e;">ДАТА УВОЛЬНЕНИЯ</span><br><strong style="color:#991b1b;">' + rec.fireDate + '</strong></div>' +
                '      <div style="grid-column:span 2;"><span style="font-size:9.5px;color:#57534e;">СТАЖ</span><br><strong>' + rec.tenure + '</strong></div>' +
                '    </div>' +
                '    <div style="margin-top:10px;"><span style="font-size:10px;color:#57534e;">ПРИЧИНА УВОЛЬНЕНИЯ</span><br><strong style="font-size:12.5px;">' + rec.reason + '</strong></div>' +
                '  </div>' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;">' +
                '    <span style="font-size:11px;color:#57534e;margin:0 auto;">' + pageNum + '</span>' +
                '    <div style="width:52px;height:52px;border-radius:50%;border:2px solid rgba(30,58,138,0.58);color:rgba(30,58,138,0.72);font-size:7px;font-weight:900;display:flex;align-items:center;justify-content:center;text-align:center;">ОТДЕЛ<br>КАДРОВ</div>' +
                '  </div>' +
                '</div>';
        };

        return '' +
            '<div class="vl-book-stage" id="vl-active-book">' +
            '  <div class="vl-book-spread" id="vl-work-spread" style="border:4px solid #1e3a8a;background:#1e3a8a;transition:transform 0.3s ease;">' +
            renderRecordPage(leftRec, this.workPagePair * 2 + 1) +
            '    <div class="vl-book-spine"></div>' +
            renderRecordPage(rightRec, this.workPagePair * 2 + 2) +
            '  </div>' +
            '  <div class="vl-book-front-flap" id="vl-active-flap">' +
            '    <div class="vl-flap-face" style="background:radial-gradient(circle at 30% 25%,#1e3a8a,#172554);border:2px solid #1d4ed8;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#d4af37;">' +
            '      ' + this._buildEmblemSvg('eagle', '#d4af37') +
            '      <div style="font-size:18px;font-weight:900;letter-spacing:2.5px;text-align:center;margin-top:16px;">ТРУДОВАЯ<br>КНИЖКА</div>' +
            '    </div>' +
            '    <div class="vl-flap-face vl-flap-inner"></div>' +
            '  </div>' +
            '  <div style="position:absolute;bottom:-44px;left:0;width:100%;display:flex;justify-content:center;gap:14px;">' +
            '    <button id="vl-work-prev" style="padding:6px 14px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(15,23,42,0.88);color:#fff;font-size:12px;font-weight:600;cursor:pointer;">← Предыдущая</button>' +
            '    <span style="color:#e2e8f0;font-size:12.5px;align-self:center;">Разворот ' + (this.workPagePair + 1) + ' из ' + totalPairs + '</span>' +
            '    <button id="vl-work-next" style="padding:6px 14px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(15,23,42,0.88);color:#fff;font-size:12px;font-weight:600;cursor:pointer;">Следующая →</button>' +
            '  </div>' +
            '</div>';
    },

    _renderPassHtml(d) {
        const pass = d.activePass || {
            zoneName: 'Территория Правительства Приморского края',
            issuedBy: 'Денис Вишневский',
            issuerOrg: 'Правительство',
            validUntil: 'Разовый (действителен 1 час)',
            code: 'VL-' + (4000 + d.id)
        };

        return '' +
            '<div class="vl-card-3d-wrap" id="vl-active-card-wrap">' +
            '  <div style="width:570px;border-radius:10px;overflow:hidden;background:#f8fafc;color:#0f172a;box-shadow:0 30px 75px rgba(0,0,0,0.9);border:2px solid #94a3b8;">' +
            '    <div style="background:linear-gradient(90deg,#7f1d1d,#b91c1c);color:#ffffff;padding:12px 20px;display:flex;justify-content:space-between;align-items:center;">' +
            '      <div style="font-size:16px;font-weight:900;letter-spacing:1.4px;">РАЗОВЫЙ ПРОПУСК № ' + pass.code + '</div>' +
            '      <div style="font-size:10.5px;font-weight:800;background:rgba(0,0,0,0.3);padding:3px 10px;border-radius:8px;letter-spacing:0.6px;">ОХРАНЯЕМЫЙ ОБЪЕКТ</div>' +
            '    </div>' +
            '    <div style="padding:20px 22px;display:flex;gap:18px;">' +
            '      <div style="width:96px;height:120px;border:1.5px solid #64748b;border-radius:4px;overflow:hidden;flex-shrink:0;">' + this._buildRealisticPortraitSvg(d.id, 'civ') + '</div>' +
            '      <div style="flex:1;font-size:13px;line-height:1.65;">' +
            '        <div><span style="color:#64748b;font-size:10.5px;font-weight:700;">ПОСЕТИТЕЛЬ:</span><br><strong style="font-size:15px;">' + d.fullName + ' [ID: ' + d.id + ']</strong></div>' +
            '        <div style="margin-top:6px;"><span style="color:#64748b;font-size:10.5px;font-weight:700;">РАЗРЕШЁННАЯ ТЕРРИТОРИЯ ДОСТУПА:</span><br><strong style="color:#991b1b;">' + pass.zoneName + '</strong></div>' +
            '        <div style="margin-top:6px;"><span style="color:#64748b;font-size:10.5px;font-weight:700;">РЕЖИМ ДЕЙСТВИЯ:</span><br><strong>' + pass.validUntil + '</strong></div>' +
            '      </div>' +
            '    </div>' +
            '    <div style="padding:12px 22px;background:#e2e8f0;border-top:1px solid #cbd5e1;display:flex;justify-content:space-between;align-items:center;font-size:12px;">' +
            '      <div>Оформил: <strong>' + pass.issuedBy + '</strong> (' + pass.issuerOrg + ')</div>' +
            '      <div style="font-family:monospace;font-weight:900;letter-spacing:2px;color:#1e293b;">|||| || ||| ||||</div>' +
            '    </div>' +
            '  </div>' +
            '</div>';
    },

    _bindInteractiveElements() {
        const c0 = document.getElementById('vl-lic-card-0');
        const c1 = document.getElementById('vl-lic-card-1');
        if (c0 && c1) {
            c0.onclick = () => {
                if (this.licenseFrontIdx !== 0) {
                    this.licenseFrontIdx = 0;
                    c0.className = 'vl-lic-card vl-lic-front';
                    c1.className = 'vl-lic-card vl-lic-back';
                }
            };
            c1.onclick = () => {
                if (this.licenseFrontIdx !== 1) {
                    this.licenseFrontIdx = 1;
                    c1.className = 'vl-lic-card vl-lic-front';
                    c0.className = 'vl-lic-card vl-lic-back';
                }
            };
        }

        const prevBtn = document.getElementById('vl-work-prev');
        const nextBtn = document.getElementById('vl-work-next');
        if (prevBtn) {
            prevBtn.onclick = () => {
                if (this.workPagePair > 0) {
                    this.workPagePair -= 1;
                    this._refreshWorkRecordSpread();
                }
            };
        }
        if (nextBtn) {
            nextBtn.onclick = () => {
                const totalPairs = Math.max(1, Math.ceil(((this.ownerData.workHistory || []).length) / 2));
                if (this.workPagePair < totalPairs - 1) {
                    this.workPagePair += 1;
                    this._refreshWorkRecordSpread();
                }
            };
        }
    },

    _refreshWorkRecordSpread() {
        const book = document.getElementById('vl-active-book');
        if (!book) return;
        const fresh = document.createElement('div');
        fresh.innerHTML = this._renderWorkRecordHtml(this.ownerData);
        const newBook = fresh.firstElementChild;
        newBook.classList.add('vl-stage-horizontal');
        const newFlap = newBook.querySelector('#vl-active-flap');
        if (newFlap) newFlap.classList.add('vl-flap-opened');
        book.replaceWith(newBook);
        this._bindInteractiveElements();
    },

    issuePassToTarget(targetBot, zoneKey) {
        const m = RadialMenu.playerMembership;
        if (!m || !m.factionId) {
            HudManager._addSystemMessage('[Пропуск] Вы не состоите во фракции.', '#f87171');
            return;
        }
        const faction = FactionData.getFaction(m.factionId);
        const canIssueAny = (m.factionId === 'government' || m.factionId === 'fsb');
        let resolvedZone = zoneKey || 'gov';

        if (!canIssueAny) {
            const ownZoneMap = { army: 'army', mvd: 'mvd', fsin: 'fsin' };
            const allowedZone = ownZoneMap[m.factionId];
            if (!allowedZone) {
                HudManager._addSystemMessage('[Пропуск] Ваша организация не оформляет пропуска.', '#f87171');
                return;
            }
            if (zoneKey && zoneKey !== allowedZone) {
                HudManager._addSystemMessage('[Пропуск] Вы можете выписать пропуск только на территорию своей организации.', '#f87171');
                return;
            }
            resolvedZone = allowedZone;
        }

        const passObj = {
            zoneKey: resolvedZone,
            zoneName: this.passZones[resolvedZone] || this.passZones.gov,
            issuedBy: HudManager.playerState.name,
            issuerOrg: faction ? faction.name : 'Правительство',
            validUntil: 'Разовый (действителен 1 час)',
            code: 'VL-' + Math.floor(1000 + Math.random() * 8999)
        };

        if (!targetBot) {
            this.playerProfile.activePass = passObj;
            RadialMenu.playerDocuments.pass = true;
            HudManager._addSystemMessage('* ' + HudManager.playerState.name + ' оформил разовый пропуск (' + passObj.zoneName + ')', '#f0abfc');
        } else {
            this.ensureBotProfile(targetBot);
            targetBot.activePass = passObj;
            targetBot.documents.pass = true;
            HudManager._addSystemMessage('* ' + HudManager.playerState.name + ' выписал разовый пропуск гражданину ' + targetBot.fullName + ' (' + passObj.zoneName + ')', '#f0abfc');
        }
    },

    _hookAllSystems() {
        const attach = () => {
            if (typeof RadialMenu === 'undefined' || typeof FactionData === 'undefined' || typeof HudManager === 'undefined' || typeof BotManager === 'undefined') {
                setTimeout(attach, 30);
                return;
            }

            if (!FactionData.factionPermCatalog.some((p) => p.key === 'issuePass')) {
                FactionData.factionPermCatalog.push({
                    key: 'issuePass',
                    label: 'Выдача пропусков',
                    desc: 'Возможность выписывать разовые пропуска на территории'
                });
                const gov = FactionData.getFaction('government');
                if (gov) {
                    gov.ranks.forEach((r) => {
                        if (gov.rankPermissions[r.level] && typeof gov.rankPermissions[r.level].issuePass === 'undefined') {
                            gov.rankPermissions[r.level].issuePass = r.level >= 5;
                        }
                    });
                }
            }

            const origGetItems = RadialMenu._getMenuItems.bind(RadialMenu);
            RadialMenu._getMenuItems = (menuName) => {
                if (menuName === 'my_docs' || menuName === 'show_docs_to_bot') {
                    const isSelf = menuName === 'my_docs';
                    RadialMenu.playerDocuments.certificate = Boolean(RadialMenu.playerMembership && RadialMenu.playerMembership.factionId);
                    RadialMenu.playerDocuments.pass = Boolean(this.playerProfile.activePass);

                    return FactionData.documentCatalog.map((d) => ({
                        id: (isSelf ? 'self_doc_' : 'give_doc_') + d.id,
                        docId: d.id,
                        label: d.label,
                        icon: 'doc',
                        available: Boolean(RadialMenu.playerDocuments[d.id])
                    }));
                }
                return origGetItems(menuName);
            };

            const origSelect = RadialMenu._handleSectorSelect.bind(RadialMenu);
            RadialMenu._handleSectorSelect = (item) => {
                if (!item.available) {
                    HudManager._addSystemMessage('[Система] Не доступно.', '#f87171');
                    return;
                }

                const bot = BotManager.getSelectedBot();

                if (item.id.startsWith('self_doc_')) {
                    RadialMenu.close(true);
                    const docLabel = FactionData.getDocumentLabel(item.docId);
                    RadialMenu._sendDoEvent(docLabel + ' в кармане');
                    RadialMenu._sendRpAction('достал ' + docLabel.toLowerCase() + ' из кармана и открыл');
                    this.openDocument(item.docId, null);
                    return;
                }

                if (item.id.startsWith('give_doc_') && bot) {
                    RadialMenu.close(true);
                    const docLabel = FactionData.getDocumentLabel(item.docId);
                    RadialMenu._sendDoEvent(docLabel + ' в кармане');
                    RadialMenu._sendRpAction('достал ' + docLabel.toLowerCase() + ' и показал ' + bot.fullName + ' из рук');
                    this.openDocument(item.docId, bot);
                    return;
                }

                if (item.id === 'view_citizen_docs' && bot) {
                    this.ensureBotProfile(bot);
                    RadialMenu.close(false);
                    RadialMenu._sendRpAction('нашел в кармане у ' + bot.fullName + ' документы, достал и посмотрел');
                    this._openBotDocsPicker(bot);
                    return;
                }

                origSelect(item);
            };

            const origOpenRevoke = RadialMenu._openRevokeLicenseModal.bind(RadialMenu);
            RadialMenu._openRevokeLicenseModal = (bot) => {
                this.ensureBotProfile(bot);
                origOpenRevoke(bot);
            };

            const origSpawn = BotManager.spawnBot.bind(BotManager);
            BotManager.spawnBot = (name) => {
                const b = origSpawn(name);
                this.ensureBotProfile(b);
                return b;
            };

            const origSlash = HudManager._handleSlashCommand.bind(HudManager);
            HudManager._handleSlashCommand = (rawCommand) => {
                const parts = rawCommand.trim().split(/\s+/);
                const cmd = parts[0].toLowerCase();

                if (cmd === '/passport') { this.openDocument('passport', null); return; }
                if (cmd === '/medcard') { this.openDocument('medcard', null); return; }
                if (cmd === '/licenses') { this.openDocument('licenses', null); return; }
                if (cmd === '/military') {
                    if (!RadialMenu.playerDocuments.military) {
                        HudManager._addSystemMessage('[Документы] У вас нет военного билета. Введите /givedoc', '#f87171');
                        return;
                    }
                    this.openDocument('military', null);
                    return;
                }
                if (cmd === '/workrecord') { this.openDocument('workrecord', null); return; }

                if (cmd === '/givedoc') {
                    FactionData.documentCatalog.forEach((d) => { RadialMenu.playerDocuments[d.id] = true; });
                    Object.keys(this.playerProfile.licenses).forEach((k) => { this.playerProfile.licenses[k] = true; });
                    if (!this.playerProfile.activePass) {
                        this.playerProfile.activePass = {
                            zoneKey: 'gov',
                            zoneName: this.passZones.gov,
                            issuedBy: HudManager.playerState.name,
                            issuerOrg: 'Правительство',
                            validUntil: 'Разовый (действителен 1 час)',
                            code: 'VL-7701'
                        };
                    }
                    HudManager._addSystemMessage('[Система] Вам выданы все 7 документов и полный пакет лицензий.', '#86efac');
                    return;
                }

                if (cmd === '/givepass') {
                    if (!FactionData.hasPermission(RadialMenu.playerMembership, 'issuePass')) {
                        HudManager._addSystemMessage('[Пропуск] У вашего ранга нет прав на выдачу пропусков.', '#f87171');
                        return;
                    }
                    const arg1 = (parts[1] || '').toLowerCase();
                    const arg2 = (parts[2] || 'gov').toLowerCase();
                    if (!arg1 || arg1 === 'self' || arg1 === 'me') {
                        this.issuePassToTarget(null, arg2);
                    } else {
                        const targetBot = BotManager.getBotById(parseInt(arg1, 10));
                        if (!targetBot) {
                            HudManager._addSystemMessage('[Пропуск] Гражданин с ID ' + arg1 + ' не найден.', '#f87171');
                            return;
                        }
                        this.issuePassToTarget(targetBot, arg2);
                    }
                    return;
                }

                origSlash(rawCommand);
            };
        };
        attach();
    },

    _openBotDocsPicker(bot) {
        this.ensureBotProfile(bot);
        bot.documents.certificate = Boolean(bot.factionId);
        bot.documents.pass = Boolean(bot.activePass);

        let rows = '<div style="display:flex;flex-direction:column;gap:7px;">';
        FactionData.documentCatalog.forEach((doc) => {
            const has = Boolean(bot.documents[doc.id]);
            rows += '' +
                '<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px;border-radius:8px;background:rgba(9,13,20,0.85);border:1px solid rgba(255,255,255,0.08);">' +
                '  <span style="font-size:13.5px;font-weight:600;">' + doc.label + '</span>' +
                (has
                    ? '<button class="vl-view-bdoc-btn" data-doc="' + doc.id + '" style="padding:6px 14px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Открыть в 3D</button>'
                    : '<span style="color:#f87171;font-size:12px;font-weight:600;">Не доступно</span>') +
                '</div>';
        });
        rows += '</div>';

        const buttons = '<button id="vl-bdoc-close" style="padding:8px 18px;border-radius:7px;border:1px solid rgba(255,255,255,0.16);background:rgba(30,41,59,0.85);color:#f8fafc;cursor:pointer;font-size:13px;">Закрыть</button>';

        RadialMenu._showModalHtml(RadialMenu._buildCardHtml(
            'Документы гражданина: ' + bot.fullName,
            'Выберите документ для просмотра в 3D',
            rows,
            buttons
        ));

        document.getElementById('vl-bdoc-close').onclick = () => RadialMenu.closeModal();
        RadialMenu.activeModal.querySelectorAll('.vl-view-bdoc-btn').forEach((btn) => {
            btn.onclick = () => {
                const docId = btn.getAttribute('data-doc');
                RadialMenu.closeModal();
                this.openDocument(docId, bot);
            };
        });
    }
};

window.addEventListener('DOMContentLoaded', () => {
    DocumentsUI.init();
});
