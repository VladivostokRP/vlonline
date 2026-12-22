const FactionData = {
    factions: {
        government: {
            id: 'government',
            name: 'Правительство',
            shortName: 'ПР',
            departments: [
                'Аппарат Губернатора',
                'Правовой департамент',
                'Служба безопасности',
                'Департамент кадров'
            ],
            ranks: {
                1: 'Водитель',
                2: 'Охранник',
                3: 'Секретарь',
                4: 'Специалист',
                5: 'Юрист',
                6: 'Советник',
                7: 'Начальник отдела',
                8: 'Заместитель министра',
                9: 'Вице-губернатор',
                10: 'Губернатор'
            },
            permissionsByRank: {
                radio: 1,
                department: 4,
                govWave: 7,
                cuffs: 2,
                escort: 2,
                wanted: 3,
                database: 3,
                search: 3,
                frisk: 2,
                fine: 3,
                viewDocs: 2,
                revokeLicense: 6,
                hrInviteFire: 9,
                hrPromoteDemote: 8,
                hrWarn: 8,
                hrSkin: 7,
                hrTag: 7,
                hrDept: 7
            }
        }
    },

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

    getFaction(factionId) {
        return this.factions[factionId] || null;
    },

    getRankName(factionId, rank) {
        const faction = this.getFaction(factionId);
        if (!faction) {
            return 'Гражданский';
        }
        return faction.ranks[rank] || ('Ранг ' + rank);
    },

    hasPermission(memberState, permKey) {
        if (!memberState || !memberState.factionId) {
            return false;
        }
        const faction = this.getFaction(memberState.factionId);
        if (!faction) {
            return false;
        }
        const requiredRank = faction.permissionsByRank[permKey];
        if (typeof requiredRank !== 'number') {
            return true;
        }
        return (memberState.rank || 1) >= requiredRank;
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
