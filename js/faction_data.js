const FactionData = {
    factions: {
        government: {
            id: 'government',
            name: 'Правительство',
            shortName: 'ПР',
            budget: 5400000,
            storageOpen: false,
            departments: [
                'Аппарат Губернатора',
                'Правовой департамент',
                'Служба безопасности',
                'Департамент кадров'
            ],
            ranks: [
                { level: 1, name: 'Водитель' },
                { level: 2, name: 'Охранник' },
                { level: 3, name: 'Секретарь' },
                { level: 4, name: 'Специалист' },
                { level: 5, name: 'Юрист' },
                { level: 6, name: 'Советник' },
                { level: 7, name: 'Начальник отдела' },
                { level: 8, name: 'Заместитель министра' },
                { level: 9, name: 'Вице-губернатор' },
                { level: 10, name: 'Губернатор' }
            ],
            rankPermissions: {},
            vehicles: [
                { id: 'cls63_1', model: 'Mercedes-Benz CLS 63 AMG (1)', bodyType: 'sedan_sport', plate: 'А001МР 125', minRank: 2 },
                { id: 'cls63_2', model: 'Mercedes-Benz CLS 63 AMG (2)', bodyType: 'sedan_sport', plate: 'А002МР 125', minRank: 2 },
                { id: 'g63_1', model: 'Mercedes-Benz G 63 AMG (1)', bodyType: 'suv_g', plate: 'Е517КХ 125', minRank: 4 },
                { id: 'g63_2', model: 'Mercedes-Benz G 63 AMG (2)', bodyType: 'suv_g', plate: 'Е518КХ 125', minRank: 4 },
                { id: 'maybach_1', model: 'Mercedes-Maybach S 680 (1)', bodyType: 'sedan_lux', plate: 'А519РН 125', minRank: 6 },
                { id: 'maybach_2', model: 'Mercedes-Maybach S 680 (2)', bodyType: 'sedan_lux', plate: 'А520РН 125', minRank: 6 },
                { id: 'rolls_1', model: 'Rolls-Royce Ghost', bodyType: 'rolls', plate: 'А777АА 125', minRank: 8 },
                { id: 'aurus_1', model: 'Aurus Senat Лимузин', bodyType: 'aurus', plate: 'А001АА 125', minRank: 9 }
            ],
            vehicleAccessByRank: {}
        }
    },

    basicPermCatalog: [
        { key: 'hrInvite', label: 'Принятие', desc: 'Возможность принимать граждан во фракцию' },
        { key: 'hrFire', label: 'Увольнение', desc: 'Возможность увольнять сотрудников из фракции' },
        { key: 'storage', label: 'Склад', desc: 'Возможность открывать и закрывать склад' },
        { key: 'transport', label: 'Транспорт', desc: 'Возможность спавнить служебный транспорт' },
        { key: 'hrPromoteDemote', label: 'Ранги', desc: 'Возможность повышать и понижать сотрудников' },
        { key: 'hrWarn', label: 'Выговоры', desc: 'Возможность выдавать и снимать выговоры' },
        { key: 'hrTag', label: 'Тэг', desc: 'Возможность устанавливать служебный тэг' },
        { key: 'hrDept', label: 'Отделы', desc: 'Возможность переводить сотрудников между отделами' },
        { key: 'hrBonus', label: 'Премии', desc: 'Возможность выдавать премии из бюджета фракции' },
        { key: 'hrSkin', label: 'Управление одеждой', desc: 'Возможность менять служебную форму' }
    ],

    factionPermCatalog: [
        { key: 'cuffs', label: 'Наручники', desc: 'Возможность надевать и снимать наручники' },
        { key: 'escort', label: 'Конвой (Вести за собой)', desc: 'Возможность вести задержанного за собой' },
        { key: 'radio', label: 'Рация [R]', desc: 'Возможность писать в рацию организации' },
        { key: 'department', label: 'Департамент [D]', desc: 'Возможность писать в чат департамента' },
        { key: 'govWave', label: 'ГосВолна [GOV]', desc: 'Возможность вещать в государственную волну' },
        { key: 'wanted', label: 'Федеральный розыск', desc: 'Возможность объявлять и снимать розыск' },
        { key: 'frisk', label: 'Проведение обыска', desc: 'Возможность обыскивать граждан и изымать вещи' },
        { key: 'fine', label: 'Выписка штрафов', desc: 'Возможность выписывать административные штрафы' },
        { key: 'viewDocs', label: 'Проверка документов', desc: 'Возможность осматривать документы граждан' },
        { key: 'revokeLicense', label: 'Изъятие лицензий', desc: 'Возможность аннулировать лицензии граждан' }
    ],

    documentCatalog: [
        { id: 'passport', label: 'Паспорт' },
        { id: 'medcard', label: 'Медкарта' },
        { id: 'certificate', label: 'Удостоверение' },
        { id: 'licenses', label: 'Лицензии' },
        { id: 'military', label: 'Военный билет' },
        { id: 'workrecord', label: 'Трудовая книга' },
        { id: 'pass', label: 'Пропуск' }
    ],

    licenseCatalog: [
        { id: 'driver_b', label: 'Водительское удостоверение категории B' },
        { id: 'driver_c', label: 'Водительское удостоверение категории C' },
        { id: 'weapon', label: 'Лицензия на оружие' },
        { id: 'boat', label: 'Права на водный транспорт' },
        { id: 'business', label: 'Лицензия предпринимателя' }
    ],

    contrabandCatalog: [
        { id: 'tt_pistol', name: 'Пистолет ТТ', weight: 10 },
        { id: 'mint_powder', name: 'Мятная пудра', weight: 10 },
        { id: 'ak47', name: 'Автомат АК-47', weight: 10 },
        { id: 'lockpick', name: 'Отмычка для замков', weight: 10 },
        { id: 'ammo_box', name: 'Незаконные патроны', weight: 10 }
    ],

    namePool: [
        { first: 'Иван', last: 'Сидоров' },
        { first: 'Алексей', last: 'Морозов' },
        { first: 'Дмитрий', last: 'Волков' },
        { first: 'Артём', last: 'Соколов' },
        { first: 'Максим', last: 'Лебедев' },
        { first: 'Сергей', last: 'Новиков' },
        { first: 'Кирилл', last: 'Орлов' },
        { first: 'Егор', last: 'Козлов' }
    ],

    initDefaults() {
        const gov = this.factions.government;
        if (!gov) return;

        const defaultThresholds = {
            radio: 1,
            transport: 1,
            cuffs: 2,
            escort: 2,
            frisk: 2,
            viewDocs: 2,
            wanted: 3,
            fine: 3,
            department: 4,
            revokeLicense: 6,
            govWave: 7,
            storage: 7,
            hrTag: 7,
            hrDept: 7,
            hrSkin: 7,
            hrPromoteDemote: 8,
            hrWarn: 8,
            hrBonus: 9,
            hrInvite: 9,
            hrFire: 9
        };

        gov.ranks.forEach((r) => {
            if (!gov.rankPermissions[r.level]) {
                gov.rankPermissions[r.level] = {};
                Object.keys(defaultThresholds).forEach((k) => {
                    gov.rankPermissions[r.level][k] = r.level >= defaultThresholds[k];
                });
            }
            if (!gov.vehicleAccessByRank[r.level]) {
                gov.vehicleAccessByRank[r.level] = {};
                gov.vehicles.forEach((v) => {
                    gov.vehicleAccessByRank[r.level][v.id] = r.level >= v.minRank;
                });
            }
        });
    },

    getFaction(factionId) {
        return this.factions[factionId] || null;
    },

    getRankName(factionId, rankLevel) {
        const faction = this.getFaction(factionId);
        if (!faction) return 'Гражданский';
        const found = faction.ranks.find((r) => r.level === rankLevel);
        return found ? found.name : ('Ранг ' + rankLevel);
    },

    getMaxRankLevel(factionId) {
        const faction = this.getFaction(factionId);
        if (!faction || faction.ranks.length === 0) return 10;
        return Math.max(...faction.ranks.map((r) => r.level));
    },

    hasPermission(memberState, permKey) {
        if (!memberState || !memberState.factionId) return false;
        const faction = this.getFaction(memberState.factionId);
        if (!faction) return false;

        const maxLvl = this.getMaxRankLevel(memberState.factionId);
        if ((memberState.rank || 1) >= maxLvl) return true;

        const aliasMap = {
            hrInviteFire: 'hrInvite'
        };
        const resolvedKey = aliasMap[permKey] || permKey;
        const rankPerms = faction.rankPermissions[memberState.rank];
        if (!rankPerms) return false;
        return Boolean(rankPerms[resolvedKey]);
    },

    canDriveVehicle(memberState, vehicleId) {
        if (!memberState || !memberState.factionId) return false;
        const faction = this.getFaction(memberState.factionId);
        if (!faction) return false;
        const maxLvl = this.getMaxRankLevel(memberState.factionId);
        if ((memberState.rank || 1) >= maxLvl) return true;
        const access = faction.vehicleAccessByRank[memberState.rank];
        return Boolean(access && access[vehicleId]);
    },

    getDocumentLabel(docId) {
        const found = this.documentCatalog.find((d) => d.id === docId);
        return found ? found.label : docId;
    },

    getLicenseLabel(licId) {
        const found = this.licenseCatalog.find((l) => l.id === licId);
        return found ? found.label : licId;
    }
};

FactionData.initDefaults();
