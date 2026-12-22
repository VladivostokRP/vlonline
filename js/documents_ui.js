const DocumentsUI = {
    isOpen: false,
    docType: null,
    ownerData: null,
    isClosing: false,
    openProgress: 0,
    licensePage: 0,
    licenseFlipAnim: 0,
    workPagePair: 0,
    workFlipDir: 0,
    workFlipAnim: 0,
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
            '#vl-docs-overlay { position:absolute; inset:0; background:rgba(5,8,14,0.72); display:none; align-items:center; justify-content:center; z-index:85; perspective:1800px; font-family:"Segoe UI","Inter","Roboto",Arial,sans-serif; }' +
            '.vl-doc-close-btn { position:absolute; top:26px; right:32px; width:40px; height:40px; border-radius:50%; border:1.5px solid rgba(255,255,255,0.28); background:rgba(15,20,30,0.85); color:#fff; font-size:19px; font-weight:700; cursor:pointer; z-index:95; display:flex; align-items:center; justify-content:center; transition:0.15s; }' +
            '.vl-doc-close-btn:hover { background:#ef4444; border-color:#fca5a5; }' +
            '.vl-doc-hint { position:absolute; bottom:24px; left:50%; transform:translateX(-50%); color:rgba(226,232,240,0.82); font-size:12.5px; background:rgba(10,14,22,0.72); padding:6px 16px; border-radius:20px; border:1px solid rgba(255,255,255,0.12); pointer-events:none; }';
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
            if (this.isOpen && !this.isClosing && e.key === 'Escape') {
                e.preventDefault();
                this.closeAnimated();
            }
        });

        this.container.addEventListener('mousedown', (e) => {
            if (e.target === this.container && this.isOpen && !this.isClosing) {
                this.closeAnimated();
            }
        });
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
        this.isClosing = false;
        this.openProgress = 0;
        this.licensePage = 0;
        this.licenseFlipAnim = 0;
        this.workPagePair = 0;
        this.workFlipDir = 0;
        this.workFlipAnim = 0;

        this.container.style.display = 'flex';
        this._renderFrame();
        this._animateStep();
    },

    closeAnimated() {
        if (!this.isOpen || this.isClosing) return;
        this.isClosing = true;
        this._animateStep();
    },

    _animateStep() {
        if (!this.isOpen) return;

        const speed = 0.055;
        if (!this.isClosing) {
            this.openProgress = Math.min(1, this.openProgress + speed);
        } else {
            this.openProgress = Math.max(0, this.openProgress - speed);
            if (this.openProgress <= 0) {
                this.isOpen = false;
                this.isClosing = false;
                this.container.style.display = 'none';
                this.container.innerHTML = '';
                return;
            }
        }

        if (this.licenseFlipAnim > 0) {
            this.licenseFlipAnim = Math.max(0, this.licenseFlipAnim - 0.08);
        }
        if (this.workFlipAnim > 0) {
            this.workFlipAnim = Math.max(0, this.workFlipAnim - 0.08);
        }

        this._renderFrame();
        requestAnimationFrame(() => this._animateStep());
    },
    _renderFrame() {
        const p = this.openProgress;
        const d = this.ownerData;
        if (!d) return;

        let contentHtml = '';
        if (this.docType === 'passport') {
            contentHtml = this._buildPassport3DHtml(d, p);
        } else if (this.docType === 'medcard') {
            contentHtml = this._buildMedcard3DHtml(d, p);
        } else if (this.docType === 'licenses') {
            contentHtml = this._buildLicenses3DHtml(d, p);
        } else if (this.docType === 'military') {
            contentHtml = this._buildMilitary3DHtml(d, p);
        } else if (this.docType === 'certificate') {
            contentHtml = this._buildCertificate3DHtml(d, p);
        } else if (this.docType === 'workrecord') {
            contentHtml = this._buildWorkRecord3DHtml(d, p);
        } else if (this.docType === 'pass') {
            contentHtml = this._buildPass3DHtml(d, p);
        }

        this.container.innerHTML = '' +
            '<button class="vl-doc-close-btn" id="vl-doc-close">✕</button>' +
            contentHtml +
            '<div class="vl-doc-hint">Нажмите ✕, ESC или кликните вне документа, чтобы закрыть</div>';

        const closeBtn = document.getElementById('vl-doc-close');
        if (closeBtn) closeBtn.onclick = () => this.closeAnimated();

        this._bindDocInteractions();
    },

    _buildPhotoSvg(seed, uniformType) {
        const bg = uniformType === 'hospital' ? '#dbeafe' : (uniformType === 'gov' ? '#e2e8f0' : '#cbd5e1');
        const coat = uniformType === 'hospital' ? '#ffffff' : (uniformType === 'gov' ? '#1e3a8a' : '#334155');
        const hair = (seed % 2 === 0) ? '#1e293b' : '#451a03';
        return '' +
            '<svg viewBox="0 0 90 112" style="width:100%;height:100%;display:block;background:' + bg + ';">' +
            '  <ellipse cx="45" cy="112" rx="34" ry="30" fill="' + coat + '"/>' +
            '  <polygon points="38,82 52,82 45,102" fill="#f8fafc"/>' +
            '  <circle cx="45" cy="52" r="21" fill="#f1c29b"/>' +
            '  <path d="M24,48 Q24,25 45,25 Q66,25 66,48 Q62,36 45,36 Q28,36 24,48 Z" fill="' + hair + '"/>' +
            '  <circle cx="38" cy="50" r="2.2" fill="#0f172a"/>' +
            '  <circle cx="52" cy="50" r="2.2" fill="#0f172a"/>' +
            '  <path d="M39,62 Q45,66 51,62" stroke="#9a3412" stroke-width="1.8" fill="none"/>' +
            '</svg>';
    },

    _buildPassport3DHtml(d, p) {
        const phase1 = Math.min(1, p / 0.45);
        const phase2 = p <= 0.45 ? 0 : (p - 0.45) / 0.55;
        const rotZ = -90 * (1 - phase1);
        const scale = 0.68 + 0.32 * phase1;
        const opacity = Math.min(1, p * 3.5);
        const coverAngle = -180 * phase2;
        const coverVisible = phase2 < 0.52;

        const workText = d.factionId ? (d.factionName + ' — ' + d.rankName + ' (' + d.rank + ')') : 'Безработный';
        const convText = d.convictionsCount > 0 ? ('Ранее судим (' + d.convictionsCount + ')') : 'Не судим (0)';

        return '' +
            '<div style="position:relative;width:680px;height:440px;opacity:' + opacity.toFixed(3) + ';transform:scale(' + scale.toFixed(3) + ') rotateZ(' + rotZ.toFixed(1) + 'deg);transform-style:preserve-3d;">' +
            '  <div style="display:flex;width:100%;height:100%;border-radius:12px;overflow:hidden;box-shadow:0 28px 70px rgba(0,0,0,0.88);border:3px solid #5c141c;background:#f8f3eb;color:#1e293b;">' +
            '    <div style="flex:1;padding:18px 20px;border-right:2px solid #cbd5e1;position:relative;background:radial-gradient(circle at 50% 50%,#fffcf7,#efe6d8);">' +
            '      <div style="text-align:center;font-size:11px;font-weight:800;letter-spacing:1.2px;color:#7f1d1d;">РОССИЙСКАЯ ФЕДЕРАЦИЯ</div>' +
            '      <div style="text-align:center;font-size:13px;font-weight:800;color:#1e293b;margin-bottom:10px;border-bottom:1px solid #cbd5e1;padding-bottom:6px;">ПАСПОРТ ГРАЖДАНИНА</div>' +
            '      <div style="display:flex;gap:14px;">' +
            '        <div style="width:92px;flex-shrink:0;">' +
            '          <div style="width:92px;height:114px;border:1.5px solid #64748b;border-radius:4px;overflow:hidden;">' + this._buildPhotoSvg(d.id, d.factionId ? 'gov' : 'civ') + '</div>' +
            '          <div style="margin-top:10px;border-bottom:1px solid #475569;height:20px;font-family:cursive;font-size:13px;color:#1d4ed8;text-align:center;">' + d.lastName.slice(0, 4) + '.</div>' +
            '          <div style="font-size:9px;color:#64748b;text-align:center;">Личная подпись</div>' +
            '        </div>' +
            '        <div style="flex:1;font-size:12px;line-height:1.55;">' +
            '          <div><span style="color:#64748b;font-size:10px;">ФАМИЛИЯ:</span><br><strong style="font-size:13.5px;">' + d.lastName.toUpperCase() + '</strong></div>' +
            '          <div style="margin-top:4px;"><span style="color:#64748b;font-size:10px;">ИМЯ:</span><br><strong style="font-size:13.5px;">' + d.firstName.toUpperCase() + '</strong></div>' +
            '          <div style="margin-top:4px;"><span style="color:#64748b;font-size:10px;">ОТЧЕСТВО:</span><br><strong style="font-size:13.5px;">' + d.patronymic.toUpperCase() + '</strong></div>' +
            '          <div style="display:flex;gap:16px;margin-top:6px;">' +
            '            <div><span style="color:#64748b;font-size:10px;">ПОЛ:</span><br><strong>' + d.gender + '</strong></div>' +
            '            <div><span style="color:#64748b;font-size:10px;">ДАТА РОЖДЕНИЯ:</span><br><strong>' + d.birthDate + '</strong></div>' +
            '          </div>' +
            '          <div style="margin-top:6px;"><span style="color:#64748b;font-size:10px;">МЕСТО РОЖДЕНИЯ:</span><br><strong>' + d.birthPlace + '</strong></div>' +
            '        </div>' +
            '      </div>' +
            '      <div style="margin-top:12px;padding-top:8px;border-top:1px dashed #cbd5e1;font-size:11px;line-height:1.45;">' +
            '        <div><span style="color:#64748b;">Кем выдан:</span> <strong>' + d.issuedBy + '</strong></div>' +
            '        <div style="display:flex;justify-content:space-between;margin-top:3px;">' +
            '          <span>Дата выдачи: <strong>' + d.issueDate + '</strong></span>' +
            '          <span>Код подразд.: <strong>' + d.deptCode + '</strong></span>' +
            '        </div>' +
            '      </div>' +
            '      <div style="position:absolute;right:12px;top:48%;writing-mode:vertical-rl;font-family:monospace;font-weight:800;font-size:14px;color:#b91c1c;letter-spacing:2px;">' + d.seriesNum + '</div>' +
            '      <div style="position:absolute;left:22px;bottom:14px;width:62px;height:62px;border-radius:50%;border:2px solid rgba(185,28,28,0.55);color:rgba(185,28,28,0.65);font-size:8px;font-weight:800;display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(-12deg);">УМВД РФ<br>ПРИМОРСКИЙ<br>КРАЙ</div>' +
            '    </div>' +
            '    <div style="flex:1;padding:18px 20px;position:relative;background:radial-gradient(circle at 50% 50%,#fffcf7,#efe6d8);display:flex;flex-direction:column;justify-content:space-between;">' +
            '      <div>' +
            '        <div style="text-align:center;font-size:12px;font-weight:800;color:#1e293b;margin-bottom:12px;border-bottom:1px solid #cbd5e1;padding-bottom:6px;">СВЕДЕНИЯ О РЕГИСТРАЦИИ И СТАТУСЕ</div>' +
            '        <div style="padding:10px 12px;border:1.5px solid #1d4ed8;border-radius:6px;background:rgba(219,234,254,0.32);margin-bottom:12px;">' +
            '          <div style="font-size:10px;font-weight:800;color:#1d4ed8;letter-spacing:0.6px;">МЕСТО ЖИТЕЛЬСТВА (ПРОПИСКА)</div>' +
            '          <div style="font-size:13px;font-weight:700;color:#0f172a;margin-top:3px;">' + d.address + '</div>' +
            '        </div>' +
            '        <div style="font-size:12.5px;line-height:1.75;">' +
            '          <div style="border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:6px;"><span style="color:#64748b;">Семейное положение:</span><br><strong>' + d.maritalStatus + '</strong></div>' +
            '          <div style="border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:6px;"><span style="color:#64748b;">Место работы и должность:</span><br><strong style="color:#1e3a8a;">' + workText + '</strong></div>' +
            '          <div><span style="color:#64748b;">Сведения о судимости:</span><br><strong style="color:' + (d.convictionsCount > 0 ? '#dc2626' : '#15803d') + ';">' + convText + '</strong></div>' +
            '        </div>' +
            '      </div>' +
            '      <div style="display:flex;justify-content:space-between;align-items:flex-end;">' +
            '        <div style="border:2px solid rgba(29,78,216,0.65);color:rgba(29,78,216,0.75);padding:5px 10px;font-size:10px;font-weight:800;transform:rotate(-4deg);">ЗАРЕГИСТРИРОВАН<br>г. ВЛАДИВОСТОК</div>' +
            '        <div style="font-family:monospace;font-weight:800;font-size:13px;color:#b91c1c;">' + d.seriesNum + '</div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '  <div style="position:absolute;top:0;right:0;width:50%;height:100%;transform-origin:left center;transform:rotateY(' + coverAngle.toFixed(1) + 'deg);backface-visibility:hidden;background:linear-gradient(145deg,#7f1d1d,#581118);border-radius:0 12px 12px 0;border:2px solid #991b1b;display:' + (coverVisible ? 'flex' : 'none') + ';flex-direction:column;align-items:center;justify-content:center;color:#fbbf24;box-shadow:0 20px 50px rgba(0,0,0,0.7);">' +
            '    <div style="font-size:13px;font-weight:800;letter-spacing:1.5px;text-align:center;margin-bottom:16px;">РОССИЙСКАЯ<br>ФЕДЕРАЦИЯ</div>' +
            '    <div style="width:74px;height:74px;border-radius:50%;border:2.5px solid #fbbf24;display:flex;align-items:center;justify-content:center;font-size:32px;margin-bottom:16px;">🦅</div>' +
            '    <div style="font-size:20px;font-weight:900;letter-spacing:3px;">ПАСПОРТ</div>' +
            '  </div>' +
            '</div>';
    },

    _buildMedcard3DHtml(d, p) {
        const scale = 0.72 + 0.28 * p;
        const rotX = 32 * (1 - p);
        const opacity = Math.min(1, p * 3);
        const isHealthy = d.medStatus.includes('здоров');
        const statusColor = isHealthy ? '#15803d' : (d.medStatus.includes('Отравлен') ? '#dc2626' : '#d97706');

        return '' +
            '<div style="width:660px;background:linear-gradient(160deg,#ffffff 0%,#f0f7ff 55%,#e0f2fe 100%);border-radius:14px;padding:24px 28px;color:#0f172a;box-shadow:0 30px 75px rgba(0,0,0,0.88);border:2px solid #bae6fd;opacity:' + opacity.toFixed(3) + ';transform:scale(' + scale.toFixed(3) + ') rotateX(' + rotX.toFixed(1) + 'deg);position:relative;">' +
            '  <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0284c7;padding-bottom:12px;margin-bottom:16px;">' +
            '    <div>' +
            '      <div style="font-size:11px;font-weight:700;color:#0369a1;text-transform:uppercase;">Министерство здравоохранения Приморского края</div>' +
            '      <div style="font-size:22px;font-weight:900;color:#0f172a;margin-top:2px;">МЕДИЦИНСКАЯ КАРТА</div>' +
            '    </div>' +
            '    <div style="text-align:right;">' +
            '      <div style="font-size:12px;font-weight:700;color:#64748b;">Серия № ' + d.medSeries + '</div>' +
            '      <div style="font-size:11px;color:#0284c7;font-weight:700;">ГБУЗ ВКБ №1 г. Владивосток</div>' +
            '    </div>' +
            '  </div>' +
            '  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:16px;font-size:13px;">' +
            '    <div><span style="color:#64748b;font-size:11px;">Фамилия</span><br><strong>' + d.lastName + '</strong></div>' +
            '    <div><span style="color:#64748b;font-size:11px;">Имя</span><br><strong>' + d.firstName + '</strong></div>' +
            '    <div><span style="color:#64748b;font-size:11px;">Отчество</span><br><strong>' + d.patronymic + '</strong></div>' +
            '    <div><span style="color:#64748b;font-size:11px;">Дата рождения</span><br><strong>' + d.birthDate + '</strong></div>' +
            '    <div><span style="color:#64748b;font-size:11px;">Пол</span><br><strong>' + d.gender + '</strong></div>' +
            '    <div><span style="color:#64748b;font-size:11px;">Группа крови</span><br><strong style="color:#b91c1c;">' + d.bloodType + '</strong></div>' +
            '  </div>' +
            '  <div style="padding:12px 16px;border-radius:10px;background:rgba(255,255,255,0.85);border:1.5px solid ' + statusColor + ';margin-bottom:16px;">' +
            '    <div style="font-size:11px;color:#64748b;font-weight:700;text-transform:uppercase;">Текущее медицинское заключение (статус):</div>' +
            '    <div style="font-size:17px;font-weight:800;color:' + statusColor + ';margin-top:3px;">' + d.medStatus + '</div>' +
            '  </div>' +
            '  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:12.5px;margin-bottom:18px;">' +
            '    <div style="padding:8px 12px;background:rgba(255,255,255,0.65);border-radius:8px;"><span style="color:#64748b;">Психиатрический осмотр:</span><br><strong>Вменяем / На учёте не состоит</strong></div>' +
            '    <div style="padding:8px 12px;background:rgba(255,255,255,0.65);border-radius:8px;"><span style="color:#64748b;">Наркологический осмотр:</span><br><strong>Противопоказаний не выявлено</strong></div>' +
            '  </div>' +
            '  <div style="display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #cbd5e1;padding-top:12px;font-size:12.5px;">' +
            '    <div><span style="color:#64748b;">Дата выдачи:</span> <strong>' + d.medDate + '</strong><br><span style="color:#64748b;">Врач-терапевт:</span> <strong>' + d.medDoctor + '</strong></div>' +
            '    <div style="display:flex;align-items:center;gap:16px;">' +
            '      <div style="text-align:center;"><div style="font-family:cursive;font-size:15px;color:#0369a1;">' + d.medDoctor.slice(0, 6) + '</div><div style="font-size:10px;color:#64748b;border-top:1px solid #94a3b8;">Подпись врача</div></div>' +
            '      <div style="width:68px;height:68px;border-radius:50%;border:2px solid rgba(2,132,199,0.65);color:rgba(2,132,199,0.75);font-size:8px;font-weight:800;display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(-8deg);">ГБУЗ ВКБ №1<br>ДЛЯ СПРАВОК<br>ПЕЧАТЬ</div>' +
            '    </div>' +
            '  </div>' +
            '</div>';
    },

    _buildLicenses3DHtml(d, p) {
        const scale = 0.75 + 0.25 * p;
        const opacity = Math.min(1, p * 3);
        const lic = d.licenses || {};

        const renderRow = (label, ok) => '' +
            '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid rgba(15,23,42,0.08);font-size:13.5px;">' +
            '  <span style="font-weight:600;color:#1e293b;">' + label + '</span>' +
            '  <span style="font-weight:800;color:' + (ok ? '#15803d' : '#dc2626') + ';">' + (ok ? 'В наличии' : 'Отсутствует') + '</span>' +
            '</div>';

        const card1Body = '' +
            '<div style="font-size:19px;font-weight:900;letter-spacing:0.6px;color:#0f172a;margin-bottom:14px;">ОСНОВНЫЕ ЛИЦЕНЗИИ</div>' +
            renderRow('На вождение категории A', lic.cat_a) +
            renderRow('На вождение категории B', lic.cat_b) +
            renderRow('На вождение категории C', lic.cat_c) +
            renderRow('На управление водным т/с', lic.water) +
            renderRow('На управление воздушным т/с', lic.air);

        const card2Body = '' +
            '<div style="font-size:19px;font-weight:900;letter-spacing:0.6px;color:#0f172a;margin-bottom:14px;">ПРОЧИЕ РАЗРЕШЕНИЯ</div>' +
            renderRow('На хранение оружия', lic.gun_store) +
            renderRow('На ношение оружия', lic.gun_carry) +
            renderRow('На использование оружия', lic.gun_use);

        const isFirstFront = this.licensePage === 0;
        const frontStyle = 'left:0;top:0;z-index:2;transform:translateX(0px) scale(1) rotateY(0deg);opacity:1;cursor:default;';
        const backStyle = 'left:155px;top:14px;z-index:1;transform:translateX(20px) scale(0.93) rotateY(-12deg);opacity:0.86;cursor:pointer;';

        const cardBase = 'position:absolute;width:490px;height:310px;border-radius:16px;padding:24px 28px;background:linear-gradient(135deg,rgba(241,245,249,0.95) 0%,rgba(224,242,254,0.92) 48%,rgba(237,233,254,0.94) 100%);border:1.5px solid rgba(255,255,255,0.85);box-shadow:0 24px 60px rgba(0,0,0,0.75);transition:all 0.42s cubic-bezier(0.22,1,0.36,1);overflow:hidden;';

        return '' +
            '<div style="position:relative;width:665px;height:335px;opacity:' + opacity.toFixed(3) + ';transform:scale(' + scale.toFixed(3) + ');">' +
            '  <div id="vl-lic-card-0" style="' + cardBase + (isFirstFront ? frontStyle : backStyle) + '">' +
            '    <div style="position:absolute;right:18px;bottom:14px;font-size:84px;opacity:0.08;pointer-events:none;">🦅</div>' +
            card1Body +
            '    <div style="margin-top:14px;font-size:11.5px;color:#475569;">Владелец: <strong>' + d.fullName + '</strong></div>' +
            '  </div>' +
            '  <div id="vl-lic-card-1" style="' + cardBase + (!isFirstFront ? frontStyle : backStyle) + '">' +
            '    <div style="position:absolute;right:18px;bottom:14px;font-size:84px;opacity:0.08;pointer-events:none;">🛡️</div>' +
            card2Body +
            '    <div style="margin-top:42px;font-size:11.5px;color:#475569;">Владелец: <strong>' + d.fullName + '</strong></div>' +
            '  </div>' +
            '  <div style="position:absolute;bottom:-30px;left:0;width:100%;text-align:center;color:#93c5fd;font-size:12.5px;font-weight:600;">Нажмите на заднюю карточку, чтобы перевернуть в 3D</div>' +
            '</div>';
    },
    _buildMilitary3DHtml(d, p) {
        const phase1 = Math.min(1, p / 0.45);
        const phase2 = p <= 0.45 ? 0 : (p - 0.45) / 0.55;
        const rotZ = -90 * (1 - phase1);
        const scale = 0.68 + 0.32 * phase1;
        const opacity = Math.min(1, p * 3.5);
        const coverAngle = -180 * phase2;
        const coverVisible = phase2 < 0.52;
        const mil = d.military || {};

        return '' +
            '<div style="position:relative;width:680px;height:440px;opacity:' + opacity.toFixed(3) + ';transform:scale(' + scale.toFixed(3) + ') rotateZ(' + rotZ.toFixed(1) + 'deg);transform-style:preserve-3d;">' +
            '  <div style="display:flex;width:100%;height:100%;border-radius:12px;overflow:hidden;box-shadow:0 28px 70px rgba(0,0,0,0.88);border:3px solid #6b141a;background:#f5f1e6;color:#1e293b;">' +
            '    <div style="flex:1;padding:18px 20px;border-right:2px solid #cbd5e1;position:relative;background:radial-gradient(circle at 50% 50%,#fcf9f2,#eae2d0);">' +
            '      <div style="text-align:center;font-size:11px;font-weight:800;letter-spacing:1px;color:#7f1d1d;">МИНИСТЕРСТВО ОБОРОНЫ РФ</div>' +
            '      <div style="text-align:center;font-size:14px;font-weight:900;color:#0f172a;margin-bottom:10px;border-bottom:1px solid #cbd5e1;padding-bottom:6px;">ВОЕННЫЙ БИЛЕТ ' + mil.seriesNum + '</div>' +
            '      <div style="display:flex;gap:14px;">' +
            '        <div style="width:90px;flex-shrink:0;">' +
            '          <div style="width:90px;height:112px;border:1.5px solid #64748b;border-radius:4px;overflow:hidden;">' + this._buildPhotoSvg(d.id + 5, 'civ') + '</div>' +
            '          <div style="margin-top:10px;border-bottom:1px solid #475569;height:20px;font-family:cursive;font-size:13px;color:#1e3a8a;text-align:center;">' + d.lastName.slice(0, 4) + '.</div>' +
            '          <div style="font-size:9px;color:#64748b;text-align:center;">Подпись владельца</div>' +
            '        </div>' +
            '        <div style="flex:1;font-size:12px;line-height:1.55;">' +
            '          <div><span style="color:#64748b;font-size:10px;">ФАМИЛИЯ:</span><br><strong>' + d.lastName.toUpperCase() + '</strong></div>' +
            '          <div style="margin-top:4px;"><span style="color:#64748b;font-size:10px;">ИМЯ:</span><br><strong>' + d.firstName.toUpperCase() + '</strong></div>' +
            '          <div style="margin-top:4px;"><span style="color:#64748b;font-size:10px;">ОТЧЕСТВО:</span><br><strong>' + d.patronymic.toUpperCase() + '</strong></div>' +
            '          <div style="margin-top:6px;"><span style="color:#64748b;font-size:10px;">ДАТА РОЖДЕНИЯ:</span><br><strong>' + d.birthDate + '</strong></div>' +
            '          <div style="margin-top:6px;"><span style="color:#64748b;font-size:10px;">ОБРАЗОВАНИЕ:</span><br><strong>Среднее профессиональное</strong></div>' +
            '        </div>' +
            '      </div>' +
            '      <div style="margin-top:12px;padding-top:8px;border-top:1px dashed #cbd5e1;font-size:11px;">' +
            '        <div><span style="color:#64748b;">Выдан:</span> <strong>' + mil.commissariat + '</strong></div>' +
            '        <div style="margin-top:3px;"><span style="color:#64748b;">Дата выдачи:</span> <strong>' + mil.issueDate + '</strong></div>' +
            '      </div>' +
            '    </div>' +
            '    <div style="flex:1;padding:18px 20px;position:relative;background:radial-gradient(circle at 50% 50%,#fcf9f2,#eae2d0);display:flex;flex-direction:column;justify-content:space-between;">' +
            '      <div>' +
            '        <div style="text-align:center;font-size:12px;font-weight:800;color:#0f172a;margin-bottom:12px;border-bottom:1px solid #cbd5e1;padding-bottom:6px;">ОТНОШЕНИЕ К ВОИНСКОЙ СЛУЖБЕ</div>' +
            '        <div style="font-size:12.5px;line-height:1.7;">' +
            '          <div style="border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:7px;"><span style="color:#64748b;">Категория годности к военной службе:</span><br><strong style="color:#15803d;">' + mil.category + '</strong></div>' +
            '          <div style="border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:7px;"><span style="color:#64748b;">Воинское звание:</span><br><strong>' + mil.rank + '</strong></div>' +
            '          <div style="border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:7px;"><span style="color:#64748b;">Военно-учётная специальность (ВУС):</span><br><strong>' + mil.vus + '</strong></div>' +
            '          <div><span style="color:#64748b;">Состояние на воинском учёте:</span><br><strong>Состоит на учёте в запасе ВС РФ</strong></div>' +
            '        </div>' +
            '      </div>' +
            '      <div style="display:flex;justify-content:space-between;align-items:flex-end;">' +
            '        <div style="width:66px;height:66px;border-radius:50%;border:2px solid rgba(29,78,216,0.65);color:rgba(29,78,216,0.75);font-size:8px;font-weight:800;display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(-8deg);">ВОЕННЫЙ<br>КОМИССАРИАТ<br>ПРИМ. КРАЯ</div>' +
            '        <div style="font-size:11px;color:#475569;">Военный комиссар: <strong>Полковник Орлов</strong></div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '  <div style="position:absolute;top:0;right:0;width:50%;height:100%;transform-origin:left center;transform:rotateY(' + coverAngle.toFixed(1) + 'deg);backface-visibility:hidden;background:linear-gradient(145deg,#7f1d1d,#4c0f15);border-radius:0 12px 12px 0;border:2px solid #991b1b;display:' + (coverVisible ? 'flex' : 'none') + ';flex-direction:column;align-items:center;justify-content:center;color:#fbbf24;box-shadow:0 20px 50px rgba(0,0,0,0.7);">' +
            '    <div style="font-size:12px;font-weight:800;letter-spacing:1.5px;text-align:center;margin-bottom:16px;">РОССИЙСКАЯ<br>ФЕДЕРАЦИЯ</div>' +
            '    <div style="width:74px;height:74px;border-radius:50%;border:2.5px solid #fbbf24;display:flex;align-items:center;justify-content:center;font-size:32px;margin-bottom:16px;">⭐</div>' +
            '    <div style="font-size:18px;font-weight:900;letter-spacing:2px;">ВОЕННЫЙ БИЛЕТ</div>' +
            '  </div>' +
            '</div>';
    },

    _buildCertificate3DHtml(d, p) {
        const isHospital = (d.factionId === 'hospital' || (d.factionName && d.factionName.toLowerCase().includes('больниц')));
        const scale = 0.72 + 0.28 * p;
        const opacity = Math.min(1, p * 3.2);

        if (isHospital) {
            return '' +
                '<div style="width:610px;height:365px;border-radius:16px;padding:24px 28px;background:linear-gradient(135deg,rgba(241,245,249,0.96) 0%,rgba(224,242,254,0.94) 55%,rgba(237,233,254,0.95) 100%);border:2px solid rgba(255,255,255,0.9);box-shadow:0 28px 70px rgba(0,0,0,0.88);color:#0f172a;opacity:' + opacity.toFixed(3) + ';transform:scale(' + scale.toFixed(3) + ') rotateY(' + ((1 - p) * 24).toFixed(1) + 'deg);position:relative;overflow:hidden;">' +
                '  <div style="font-size:20px;font-weight:900;letter-spacing:0.6px;margin-bottom:18px;">УДОСТОВЕРЕНИЕ СОТРУДНИКА</div>' +
                '  <div style="display:flex;gap:22px;">' +
                '    <div style="width:128px;height:164px;border-radius:10px;border:2px solid #ffffff;box-shadow:0 8px 20px rgba(0,0,0,0.18);overflow:hidden;flex-shrink:0;">' + this._buildPhotoSvg(d.id, 'hospital') + '</div>' +
                '    <div style="flex:1;font-size:13.5px;line-height:1.75;">' +
                '      <div><span style="color:#64748b;display:inline-block;width:155px;">Фамилия</span><strong>' + d.lastName.toUpperCase() + '</strong></div>' +
                '      <div><span style="color:#64748b;display:inline-block;width:155px;">Имя</span><strong>' + d.firstName.toUpperCase() + '</strong></div>' +
                '      <div><span style="color:#64748b;display:inline-block;width:155px;">Пол</span><strong>' + d.gender.toUpperCase() + '</strong></div>' +
                '      <div style="margin-top:8px;"><span style="color:#64748b;display:inline-block;width:155px;">Организация</span><strong>' + d.factionName + '</strong></div>' +
                '      <div><span style="color:#64748b;display:inline-block;width:155px;">Должность (звание)</span><strong>' + d.rankName + ' (' + d.rank + ')</strong></div>' +
                '      <div><span style="color:#64748b;display:inline-block;width:155px;">Отдел</span><strong>' + d.department + '</strong></div>' +
                '      <div><span style="color:#64748b;display:inline-block;width:155px;">ТЭГ / Выговоры</span><strong>' + (d.tag ? '[' + d.tag + '] ' : 'Без тэга ') + '| ' + d.warnings + '/3</strong></div>' +
                '    </div>' +
                '  </div>' +
                '</div>';
        }

        const phase2 = Math.min(1, p * 1.4);
        const coverAngle = -180 * phase2;
        const coverVisible = phase2 < 0.52;

        const agencyHeaders = {
            government: { leftTitle: 'ПРАВИТЕЛЬСТВО<br>ПРИМОРСКОГО КРАЯ', topBanner: 'ПРАВИТЕЛЬСТВО ПРИМОРСКОГО КРАЯ', prefix: 'ПР', note: 'Владелец удостоверения является должностным лицом органов исполнительной власти.' },
            fsb: { leftTitle: 'ФСБ<br>РОССИИ', topBanner: 'ФЕДЕРАЛЬНАЯ СЛУЖБА БЕЗОПАСНОСТИ', prefix: 'ПРБ', note: 'Владельцу удостоверения разрешено хранение и ношение огнестрельного оружия и спецсредств.' },
            mvd: { leftTitle: 'МВД<br>РОССИИ', topBanner: 'МИНИСТЕРСТВО ВНУТРЕННИХ ДЕЛ РФ', prefix: 'МВД', note: 'Владельцу удостоверения разрешено хранение и ношение табельного оружия и спецсредств.' },
            army: { leftTitle: 'МИНОБОРОНЫ<br>РОССИИ', topBanner: 'ВООРУЖЁННЫЕ СИЛЫ РФ', prefix: 'ВЧ', note: 'Владелец удостоверения состоит на действительной военной службе.' },
            fsin: { leftTitle: 'ФСИН<br>РОССИИ', topBanner: 'ФЕДЕРАЛЬНАЯ СЛУЖБА ИСПОЛНЕНИЯ НАКАЗАНИЙ', prefix: 'ФСИН', note: 'Владельцу удостоверения разрешено ношение табельного оружия и специальных средств.' }
        };
        const cfg = agencyHeaders[d.factionId] || agencyHeaders.government;
        const certNum = String(14000 + d.id * 13 + d.rank);

        return '' +
            '<div style="position:relative;width:690px;height:345px;opacity:' + opacity.toFixed(3) + ';transform:scale(' + scale.toFixed(3) + ');transform-style:preserve-3d;">' +
            '  <div style="display:flex;width:100%;height:100%;border-radius:12px;overflow:hidden;border:4px solid #88131c;box-shadow:0 28px 70px rgba(0,0,0,0.88);background:#e2e8f0;color:#0f172a;">' +
            '    <div style="flex:1;padding:18px 20px;border-right:3px solid #641017;display:flex;justify-content:space-between;background:linear-gradient(180deg,#e2e8f0,#cbd5e1);position:relative;">' +
            '      <div style="writing-mode:vertical-rl;transform:rotate(180deg);font-size:10px;color:#475569;font-weight:700;">Действительно до 31 декабря 2027 г.</div>' +
            '      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;border-left:2px solid #64748b;border-right:2px solid #64748b;padding:0 14px;">' +
            '        <div style="font-size:44px;margin-bottom:8px;">🛡️</div>' +
            '        <div style="font-size:15px;font-weight:900;text-align:center;color:#334155;line-height:1.15;">' + cfg.leftTitle + '</div>' +
            '        <div style="font-size:10px;font-weight:800;color:#475569;margin-top:10px;">' + cfg.prefix + ' № ' + certNum + '</div>' +
            '      </div>' +
            '      <div style="display:flex;flex-direction:column;align-items:center;justify-content:space-between;">' +
            '        <div style="width:106px;height:134px;border:2px solid #ffffff;border-radius:4px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.2);">' + this._buildPhotoSvg(d.id, 'gov') + '</div>' +
            '        <div style="font-size:10px;font-weight:800;color:#334155;">Л. № МО-' + (2400 + d.id) + '</div>' +
            '      </div>' +
            '    </div>' +
            '    <div style="flex:1.15;padding:18px 22px;background:linear-gradient(180deg,#e2e8f0,#cbd5e1);display:flex;flex-direction:column;justify-content:space-between;position:relative;">' +
            '      <div>' +
            '        <div style="background:#ffffff;border:1px solid #94a3b8;border-radius:16px;padding:5px 12px;text-align:center;font-size:10px;font-weight:800;letter-spacing:0.6px;color:#1e293b;margin-bottom:10px;">' + cfg.topBanner + '</div>' +
            '        <div style="text-align:center;font-size:12px;font-weight:700;color:#334155;">УДОСТОВЕРЕНИЕ ' + cfg.prefix + ' №' + certNum + '</div>' +
            '        <div style="text-align:center;font-size:16px;font-weight:900;color:#0f172a;margin-top:4px;">' + d.rankName + ' (' + d.rank + ' ранг)</div>' +
            '        <div style="text-align:center;font-size:15px;font-weight:800;color:#1e3a8a;margin-top:2px;">' + d.fullName + (d.tag ? ' [' + d.tag + ']' : '') + '</div>' +
            '        <div style="margin-top:10px;font-size:12px;display:flex;justify-content:space-between;border-top:1px solid #94a3b8;padding-top:8px;">' +
            '          <span>Отдел: <strong>' + d.department + '</strong></span>' +
            '          <span>Выговоры: <strong>' + d.warnings + '/3</strong></span>' +
            '        </div>' +
            '      </div>' +
            '      <div style="font-size:10px;text-align:center;color:#334155;line-height:1.35;">' + cfg.note + '</div>' +
            '      <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#475569;">' +
            '        <span>Руководитель ведомства</span>' +
            '        <span style="font-family:cursive;font-size:15px;color:#0f172a;">Вишневский</span>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '  <div style="position:absolute;top:0;right:0;width:53.5%;height:100%;transform-origin:left center;transform:rotateY(' + coverAngle.toFixed(1) + 'deg);backface-visibility:hidden;background:linear-gradient(145deg,#88131c,#580c12);border-radius:0 12px 12px 0;border:2px solid #991b1b;display:' + (coverVisible ? 'flex' : 'none') + ';flex-direction:column;align-items:center;justify-content:center;color:#fbbf24;">' +
            '    <div style="font-size:34px;margin-bottom:10px;">🦅</div>' +
            '    <div style="font-size:16px;font-weight:900;letter-spacing:2px;">УДОСТОВЕРЕНИЕ</div>' +
            '  </div>' +
            '</div>';
    },

    _buildWorkRecord3DHtml(d, p) {
        const phase1 = Math.min(1, p / 0.45);
        const phase2 = p <= 0.45 ? 0 : (p - 0.45) / 0.55;
        const rotZ = -90 * (1 - phase1);
        const scale = 0.68 + 0.32 * phase1;
        const opacity = Math.min(1, p * 3.5);
        const coverAngle = -180 * phase2;
        const coverVisible = phase2 < 0.52;

        const records = d.workHistory || [];
        const totalPairs = Math.max(1, Math.ceil(records.length / 2));
        this.workPagePair = Math.max(0, Math.min(totalPairs - 1, this.workPagePair));

        const leftRec = records[this.workPagePair * 2] || null;
        const rightRec = records[this.workPagePair * 2 + 1] || null;
        const flipScale = this.workFlipAnim > 0 ? (1 - Math.sin(this.workFlipAnim * Math.PI) * 0.14) : 1;

        const renderRecordPage = (rec, pageNum) => {
            if (!rec) {
                return '' +
                    '<div style="flex:1;padding:22px;display:flex;flex-direction:column;justify-content:space-between;background:#f8f6f0;color:#94a3b8;position:relative;">' +
                    '  <div style="font-size:11px;font-weight:700;letter-spacing:0.8px;">ОРГАНИЗАЦИЯ</div>' +
                    '  <div style="text-align:center;font-size:13px;">Записи на данной странице отсутствуют</div>' +
                    '  <div style="text-align:center;font-size:11px;">' + pageNum + '</div>' +
                    '</div>';
            }
            return '' +
                '<div style="flex:1;padding:20px 22px;display:flex;flex-direction:column;justify-content:space-between;background:#f8f6f0;color:#1e293b;position:relative;">' +
                '  <div>' +
                '    <div style="font-size:10px;font-weight:700;color:#64748b;letter-spacing:0.7px;">ОРГАНИЗАЦИЯ</div>' +
                '    <div style="font-size:14px;font-weight:900;color:#b91c1c;border-bottom:1px solid #cbd5e1;padding-bottom:6px;margin-top:2px;">' + rec.org + '</div>' +
                '    <div style="margin-top:10px;"><span style="font-size:10px;color:#64748b;">ИМЯ ФАМИЛИЯ</span><br><strong style="font-family:cursive;font-size:16px;">' + rec.fullName + '</strong></div>' +
                '    <div style="margin-top:8px;"><span style="font-size:10px;color:#64748b;">ДОЛЖНОСТЬ</span><br><strong style="font-family:cursive;font-size:16px;">' + rec.rankName + '</strong></div>' +
                '    <div style="margin-top:12px;padding:9px 11px;border:2px solid #94a3b8;border-radius:4px;background:rgba(255,255,255,0.65);display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11.5px;">' +
                '      <div><span style="font-size:9.5px;color:#64748b;">ДАТА ПРИНЯТИЯ</span><br><strong>' + rec.hireDate + '</strong></div>' +
                '      <div><span style="font-size:9.5px;color:#64748b;">ДАТА УВОЛЬНЕНИЯ</span><br><strong style="color:#b91c1c;">' + rec.fireDate + '</strong></div>' +
                '      <div style="grid-column:span 2;"><span style="font-size:9.5px;color:#64748b;">СТАЖ</span><br><strong>' + rec.tenure + '</strong></div>' +
                '    </div>' +
                '    <div style="margin-top:10px;"><span style="font-size:10px;color:#64748b;">ПРИЧИНА УВОЛЬНЕНИЯ</span><br><strong style="font-size:12.5px;">' + rec.reason + '</strong></div>' +
                '  </div>' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;">' +
                '    <span style="font-size:11px;color:#64748b;margin:0 auto;">' + pageNum + '</span>' +
                '    <div style="width:52px;height:52px;border-radius:50%;border:2px solid rgba(2,132,199,0.55);color:rgba(2,132,199,0.7);font-size:7px;font-weight:800;display:flex;align-items:center;justify-content:center;text-align:center;">ОТДЕЛ<br>КАДРОВ</div>' +
                '  </div>' +
                '</div>';
        };

        return '' +
            '<div style="position:relative;width:680px;height:445px;opacity:' + opacity.toFixed(3) + ';transform:scale(' + (scale * flipScale).toFixed(3) + ') rotateZ(' + rotZ.toFixed(1) + 'deg);transform-style:preserve-3d;">' +
            '  <div style="display:flex;width:100%;height:100%;border-radius:12px;overflow:hidden;border:3px solid #1e3a8a;box-shadow:0 28px 70px rgba(0,0,0,0.88);background:#f8f6f0;">' +
            renderRecordPage(leftRec, this.workPagePair * 2 + 1) +
            '    <div style="width:3px;background:linear-gradient(180deg,#cbd5e1,#94a3b8,#cbd5e1);"></div>' +
            renderRecordPage(rightRec, this.workPagePair * 2 + 2) +
            '  </div>' +
            '  <div style="position:absolute;top:0;right:0;width:50%;height:100%;transform-origin:left center;transform:rotateY(' + coverAngle.toFixed(1) + 'deg);backface-visibility:hidden;background:linear-gradient(145deg,#1e3a8a,#172554);border-radius:0 12px 12px 0;border:2px solid #2563eb;display:' + (coverVisible ? 'flex' : 'none') + ';flex-direction:column;align-items:center;justify-content:center;color:#fde047;">' +
            '    <div style="font-size:34px;margin-bottom:14px;">🦅</div>' +
            '    <div style="font-size:18px;font-weight:900;letter-spacing:2px;text-align:center;">ТРУДОВАЯ<br>КНИЖКА</div>' +
            '  </div>' +
            '  <div style="position:absolute;bottom:-42px;left:0;width:100%;display:flex;justify-content:center;gap:14px;">' +
            '    <button id="vl-work-prev" style="padding:6px 14px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(15,23,42,0.88);color:#fff;font-size:12px;font-weight:600;cursor:pointer;">← Предыдущая</button>' +
            '    <span style="color:#e2e8f0;font-size:12.5px;align-self:center;">Разворот ' + (this.workPagePair + 1) + ' из ' + totalPairs + '</span>' +
            '    <button id="vl-work-next" style="padding:6px 14px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(15,23,42,0.88);color:#fff;font-size:12px;font-weight:600;cursor:pointer;">Следующая →</button>' +
            '  </div>' +
            '</div>';
    },

    _buildPass3DHtml(d, p) {
        const pass = d.activePass || {
            zoneName: 'Территория Правительства Приморского края',
            issuedBy: 'Денис Вишневский',
            issuerOrg: 'Правительство',
            validUntil: 'Разовый (действителен 1 час)',
            code: 'VL-' + (4000 + d.id)
        };
        const scale = 0.72 + 0.28 * p;
        const opacity = Math.min(1, p * 3.2);

        return '' +
            '<div style="width:560px;border-radius:14px;overflow:hidden;background:#f8fafc;color:#0f172a;box-shadow:0 28px 70px rgba(0,0,0,0.88);border:2px solid #cbd5e1;opacity:' + opacity.toFixed(3) + ';transform:scale(' + scale.toFixed(3) + ') rotateX(' + ((1 - p) * 26).toFixed(1) + 'deg);">' +
            '  <div style="background:linear-gradient(90deg,#b91c1c,#dc2626);color:#ffffff;padding:12px 20px;display:flex;justify-content:space-between;align-items:center;">' +
            '    <div style="font-size:17px;font-weight:900;letter-spacing:1.4px;">РАЗОВЫЙ ПРОПУСК № ' + pass.code + '</div>' +
            '    <div style="font-size:11px;font-weight:700;background:rgba(0,0,0,0.25);padding:3px 9px;border-radius:10px;">ОХРАНЯЕМАЯ ЗОНА</div>' +
            '  </div>' +
            '  <div style="padding:20px 22px;display:flex;gap:18px;">' +
            '    <div style="width:94px;height:118px;border:1.5px solid #94a3b8;border-radius:6px;overflow:hidden;flex-shrink:0;">' + this._buildPhotoSvg(d.id, 'civ') + '</div>' +
            '    <div style="flex:1;font-size:13px;line-height:1.65;">' +
            '      <div><span style="color:#64748b;font-size:11px;">ПОСЕТИТЕЛЬ:</span><br><strong style="font-size:15px;">' + d.fullName + ' [ID: ' + d.id + ']</strong></div>' +
            '      <div style="margin-top:6px;"><span style="color:#64748b;font-size:11px;">РАЗРЕШЁННАЯ ТЕРРИТОРИЯ ДОСТУПА:</span><br><strong style="color:#b91c1c;">' + pass.zoneName + '</strong></div>' +
            '      <div style="margin-top:6px;"><span style="color:#64748b;font-size:11px;">СТАТУС ПРОПУСКА:</span><br><strong>' + pass.validUntil + '</strong></div>' +
            '    </div>' +
            '  </div>' +
            '  <div style="padding:12px 22px;background:#e2e8f0;border-top:1px solid #cbd5e1;display:flex;justify-content:space-between;align-items:center;font-size:12px;">' +
            '    <div>Выдал: <strong>' + pass.issuedBy + '</strong> (' + pass.issuerOrg + ')</div>' +
            '    <div style="font-family:monospace;font-weight:800;letter-spacing:2px;color:#334155;">|||| || ||| ||||</div>' +
            '  </div>' +
            '</div>';
    },

    _bindDocInteractions() {
        const c0 = document.getElementById('vl-lic-card-0');
        const c1 = document.getElementById('vl-lic-card-1');
        if (c0 && c1) {
            c0.onclick = () => {
                if (this.licensePage !== 0) {
                    this.licensePage = 0;
                    this.licenseFlipAnim = 1;
                    this._renderFrame();
                }
            };
            c1.onclick = () => {
                if (this.licensePage !== 1) {
                    this.licensePage = 1;
                    this.licenseFlipAnim = 1;
                    this._renderFrame();
                }
            };
        }

        const prevBtn = document.getElementById('vl-work-prev');
        const nextBtn = document.getElementById('vl-work-next');
        if (prevBtn) {
            prevBtn.onclick = () => {
                if (this.workPagePair > 0) {
                    this.workPagePair -= 1;
                    this.workFlipAnim = 1;
                    this._renderFrame();
                }
            };
        }
        if (nextBtn) {
            nextBtn.onclick = () => {
                const totalPairs = Math.max(1, Math.ceil(((this.ownerData.workHistory || []).length) / 2));
                if (this.workPagePair < totalPairs - 1) {
                    this.workPagePair += 1;
                    this.workFlipAnim = 1;
                    this._renderFrame();
                }
            };
        }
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
