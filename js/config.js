const GameConfig = {
    viewport: {
        width: 1366,
        height: 768
    },
    world: {
        width: 1366,
        height: 768,
        horizonY: 248,
        bottomCurbY: 726,
        playableBounds: {
            minX: 118,
            maxX: 1248,
            minY: 266,
            maxY: 720
        }
    },
    time: {
        startDate: {
            year: 2026,
            month: 1,
            day: 1,
            hour: 12,
            minute: 0,
            second: 0
        },
        msPerGameHour: 120000
    },
    environment: {
        lightsOnHourStart: 18,
        lightsOnHourEnd: 6,
        lampColorCore: 'rgba(255, 244, 214, 0.98)',
        lampColorWarm: 'rgba(255, 178, 68, 0.42)',
        lampColorOuter: 'rgba(255, 145, 35, 0.0)',
        fountainGlowCore: 'rgba(255, 212, 110, 0.85)',
        fountainGlowOuter: 'rgba(255, 175, 55, 0.0)'
    },
    assets: {
        basePath: 'assets/',
        sprites: {
            asphalt: 'asphalt_tile.png',
            fountain: 'fountain_marble.png',
            lamp: 'street_lamp.png',
            cone: 'traffic_cone.png',
            barrier: 'road_barrier.png',
            manhole: 'manhole_cover.png'
        }
    },
    objects: {
        fountain: {
            id: 'central_marble_fountain',
            x: 683,
            y: 492,
            baseRx: 176,
            baseRy: 66,
            collisionRx: 168,
            collisionRy: 58,
            totalHeight: 196
        },
        manhole: {
            id: 'asphalt_manhole_01',
            x: 368,
            y: 614,
            rx: 38,
            ry: 15
        },
        lamps: [
            { id: 'street_lamp_01', x: 192, y: 254, height: 158, collisionR: 11 },
            { id: 'street_lamp_02', x: 518, y: 254, height: 158, collisionR: 11 },
            { id: 'street_lamp_03', x: 848, y: 254, height: 158, collisionR: 11 },
            { id: 'street_lamp_04', x: 1174, y: 254, height: 158, collisionR: 11 }
        ],
        leftCones: [
            { id: 'cone_01', x: 102, y: 288, scale: 0.78, collisionR: 13 },
            { id: 'cone_02', x: 94, y: 368, scale: 0.83, collisionR: 14 },
            { id: 'cone_03', x: 86, y: 452, scale: 0.88, collisionR: 15 },
            { id: 'cone_04', x: 78, y: 538, scale: 0.93, collisionR: 16 },
            { id: 'cone_05', x: 70, y: 626, scale: 0.98, collisionR: 17 },
            { id: 'cone_06', x: 62, y: 712, scale: 1.03, collisionR: 18 }
        ],
        rightBarriers: [
            { id: 'barrier_01', x: 1266, y: 296, width: 54, height: 34, skew: 0.16, collisionW: 54, collisionH: 22 },
            { id: 'barrier_02', x: 1275, y: 382, width: 58, height: 37, skew: 0.16, collisionW: 58, collisionH: 24 },
            { id: 'barrier_03', x: 1284, y: 472, width: 62, height: 40, skew: 0.16, collisionW: 62, collisionH: 26 },
            { id: 'barrier_04', x: 1293, y: 566, width: 66, height: 43, skew: 0.16, collisionW: 66, collisionH: 28 },
            { id: 'barrier_05', x: 1302, y: 664, width: 70, height: 46, skew: 0.16, collisionW: 70, collisionH: 30 }
        ]
    },
    colliders: [
        { id: 'fountain_base', shape: 'ellipse', x: 683, y: 492, rx: 168, ry: 58 },
        { id: 'lamp_01', shape: 'circle', x: 192, y: 254, r: 11 },
        { id: 'lamp_02', shape: 'circle', x: 518, y: 254, r: 11 },
        { id: 'lamp_03', shape: 'circle', x: 848, y: 254, r: 11 },
        { id: 'lamp_04', shape: 'circle', x: 1174, y: 254, r: 11 },
        { id: 'left_cones_zone', shape: 'box', x: 44, y: 266, w: 72, h: 458 },
        { id: 'right_barriers_zone', shape: 'box', x: 1246, y: 266, w: 94, h: 458 },
        { id: 'top_horizon_wall', shape: 'box', x: 0, y: 0, w: 1366, h: 258 },
        { id: 'bottom_curb_wall', shape: 'box', x: 0, y: 722, w: 1366, h: 46 }
    ]
};
