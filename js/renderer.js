const Renderer = {
    canvas: null,
    ctx: null,
    elapsedTime: 0,

    assets: {},
    assetsLoaded: {},

    _staticLayerCanvas: null,
    _staticLayerCtx: null,
    _asphaltPattern: null,

    _stars: [],
    _clouds: [],
    _raindrops: [],
    _snowflakes: [],
    _fountainDrops: [],
    _fountainRipples: [],
    _waterJets: [],
    _pebbles: [],
    _cracks: [],

    init() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = GameConfig.viewport.width;
        this.canvas.height = GameConfig.viewport.height;

        this._loadExternalAssets();
        this._initGeometryData();
        this._initParticles();
        this._buildStaticAsphaltLayer();
    },

    _loadExternalAssets() {
        const sprites = GameConfig.assets.sprites;
        const base = GameConfig.assets.basePath;

        Object.keys(sprites).forEach((key) => {
            const img = new Image();
            this.assets[key] = img;
            this.assetsLoaded[key] = false;
            img.onload = () => {
                this.assetsLoaded[key] = true;
                if (key === 'asphalt') {
                    this._buildStaticAsphaltLayer();
                }
            };
            img.onerror = () => {
                this.assetsLoaded[key] = false;
            };
            img.src = base + sprites[key];
        });
    },

    _seededNoise(seed) {
        const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
        return x - Math.floor(x);
    },

    _initGeometryData() {
        const w = GameConfig.viewport.width;
        const h = GameConfig.viewport.height;
        const horizon = GameConfig.world.horizonY;
        const curbY = GameConfig.world.bottomCurbY;

        this._stars = [];
        for (let i = 0; i < 150; i++) {
            this._stars.push({
                x: this._seededNoise(i * 1.13) * w,
                y: this._seededNoise(i * 2.71) * (horizon - 18),
                r: 0.45 + this._seededNoise(i * 3.91) * 1.25,
                phase: this._seededNoise(i * 5.17) * Math.PI * 2,
                speed: 0.8 + this._seededNoise(i * 7.33) * 2.2
            });
        }

        this._clouds = [];
        for (let i = 0; i < 14; i++) {
            this._clouds.push({
                x: this._seededNoise(i * 9.11) * (w + 400) - 200,
                y: 26 + this._seededNoise(i * 4.47) * (horizon - 74),
                rx: 110 + this._seededNoise(i * 6.19) * 165,
                ry: 22 + this._seededNoise(i * 8.23) * 34,
                speed: 4 + this._seededNoise(i * 2.89) * 9,
                shade: 0.85 + this._seededNoise(i * 11.3) * 0.15
            });
        }

        this._pebbles = [];
        const fountain = GameConfig.objects.fountain;
        for (let i = 0; i < 240; i++) {
            const px = 65 + this._seededNoise(i * 13.7) * (w - 130);
            const py = horizon + 12 + this._seededNoise(i * 17.3) * (curbY - horizon - 20);
            const dx = (px - fountain.x) / (fountain.baseRx + 14);
            const dy = (py - fountain.y) / (fountain.baseRy + 12);
            if (dx * dx + dy * dy < 1.0) {
                continue;
            }
            const depthRatio = (py - horizon) / (curbY - horizon);
            const scale = 0.45 + depthRatio * 0.85;
            this._pebbles.push({
                x: px,
                y: py,
                rx: (1.1 + this._seededNoise(i * 19.1) * 2.3) * scale,
                ry: (0.65 + this._seededNoise(i * 23.9) * 1.2) * scale,
                angle: this._seededNoise(i * 29.3) * Math.PI,
                tone: Math.floor(82 + this._seededNoise(i * 31.7) * 68)
            });
        }

        this._cracks = [
            {
                points: [
                    { x: 215, y: 312 }, { x: 242, y: 325 }, { x: 268, y: 321 },
                    { x: 298, y: 344 }, { x: 332, y: 358 }, { x: 355, y: 382 }
                ],
                branches: [
                    [{ x: 268, y: 321 }, { x: 284, y: 304 }, { x: 305, y: 298 }],
                    [{ x: 298, y: 344 }, { x: 286, y: 366 }, { x: 274, y: 379 }]
                ],
                width: 1.35
            },
            {
                points: [
                    { x: 432, y: 582 }, { x: 468, y: 594 }, { x: 505, y: 618 },
                    { x: 548, y: 634 }, { x: 592, y: 662 }
                ],
                branches: [
                    [{ x: 505, y: 618 }, { x: 522, y: 601 }, { x: 544, y: 595 }]
                ],
                width: 1.65
            },
            {
                points: [
                    { x: 895, y: 368 }, { x: 932, y: 382 }, { x: 964, y: 379 },
                    { x: 1004, y: 405 }, { x: 1042, y: 428 }
                ],
                branches: [
                    [{ x: 964, y: 379 }, { x: 985, y: 360 }],
                    [{ x: 1004, y: 405 }, { x: 991, y: 426 }]
                ],
                width: 1.45
            },
            {
                points: [
                    { x: 962, y: 604 }, { x: 1008, y: 622 }, { x: 1056, y: 618 },
                    { x: 1105, y: 646 }, { x: 1152, y: 678 }
                ],
                branches: [
                    [{ x: 1056, y: 618 }, { x: 1082, y: 596 }, { x: 1112, y: 589 }],
                    [{ x: 1105, y: 646 }, { x: 1094, y: 672 }]
                ],
                width: 1.8
            },
            {
                points: [
                    { x: 164, y: 518 }, { x: 198, y: 534 }, { x: 229, y: 558 }
                ],
                branches: [],
                width: 1.4
            }
        ];
    },

    _initParticles() {
        const w = GameConfig.viewport.width;
        const h = GameConfig.viewport.height;

        this._raindrops = [];
        for (let i = 0; i < 420; i++) {
            this._raindrops.push({
                x: Math.random() * (w + 200) - 100,
                y: Math.random() * h,
                len: 14 + Math.random() * 18,
                speed: 780 + Math.random() * 340,
                alpha: 0.22 + Math.random() * 0.32
            });
        }

        this._snowflakes = [];
        for (let i = 0; i < 280; i++) {
            this._snowflakes.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: 1.0 + Math.random() * 2.2,
                speedY: 48 + Math.random() * 68,
                driftPhase: Math.random() * Math.PI * 2,
                driftAmp: 18 + Math.random() * 28,
                alpha: 0.45 + Math.random() * 0.5
            });
        }

        const f = GameConfig.objects.fountain;
        this._waterJets = [];
        const ringCount = 16;
        for (let i = 0; i < ringCount; i++) {
            const angle = (i / ringCount) * Math.PI * 2;
            this._waterJets.push({
                angle: angle,
                radiusX: 112,
                radiusY: 41,
                peakHeight: 54,
                phase: i * 0.38
            });
        }

        this._fountainDrops = [];
        for (let i = 0; i < 160; i++) {
            this._fountainDrops.push({
                x: f.x + (Math.random() - 0.5) * 190,
                y: f.y - 20 - Math.random() * 145,
                vx: (Math.random() - 0.5) * 28,
                vy: -20 + Math.random() * 75,
                life: Math.random(),
                maxLife: 0.45 + Math.random() * 0.55,
                size: 1.0 + Math.random() * 1.6
            });
        }

        this._fountainRipples = [];
        for (let i = 0; i < 12; i++) {
            this._fountainRipples.push({
                x: f.x + (Math.random() - 0.5) * 170,
                y: f.y - 6 + (Math.random() - 0.5) * 42,
                progress: Math.random(),
                maxRx: 14 + Math.random() * 18,
                maxRy: 5 + Math.random() * 7
            });
        }
    },

    _buildStaticAsphaltLayer() {
        const w = GameConfig.viewport.width;
        const h = GameConfig.viewport.height;
        const horizon = GameConfig.world.horizonY;
        const curbY = GameConfig.world.bottomCurbY;

        this._staticLayerCanvas = document.createElement('canvas');
        this._staticLayerCanvas.width = w;
        this._staticLayerCanvas.height = h;
        const sctx = this._staticLayerCanvas.getContext('2d');
        this._staticLayerCtx = sctx;

        const baseGrad = sctx.createLinearGradient(0, horizon, 0, curbY);
        baseGrad.addColorStop(0.0, '#2a2d33');
        baseGrad.addColorStop(0.28, '#32363d');
        baseGrad.addColorStop(0.68, '#383c44');
        baseGrad.addColorStop(1.0, '#2f333a');
        sctx.fillStyle = baseGrad;
        sctx.fillRect(0, horizon, w, curbY - horizon);

        if (this.assetsLoaded.asphalt && this.assets.asphalt) {
            const pat = sctx.createPattern(this.assets.asphalt, 'repeat');
            if (pat) {
                sctx.save();
                sctx.globalAlpha = 0.78;
                sctx.fillStyle = pat;
                sctx.fillRect(0, horizon, w, curbY - horizon);
                sctx.restore();
            }
        }

        const tileCanvas = document.createElement('canvas');
        tileCanvas.width = 128;
        tileCanvas.height = 128;
        const tctx = tileCanvas.getContext('2d');
        const imgData = tctx.createImageData(128, 128);
        const data = imgData.data;

        for (let i = 0; i < data.length; i += 4) {
            const idx = i / 4;
            const n1 = this._seededNoise(idx * 1.37);
            const n2 = this._seededNoise(idx * 4.91);
            const grain = (n1 - 0.5) * 34 + (n2 > 0.94 ? 26 : 0) - (n2 < 0.05 ? 24 : 0);
            const base = 54 + grain;
            data[i] = Math.max(18, Math.min(115, base));
            data[i + 1] = Math.max(20, Math.min(118, base + 2));
            data[i + 2] = Math.max(24, Math.min(125, base + 6));
            data[i + 3] = 58;
        }
        tctx.putImageData(imgData, 0, 0);

        const grainPattern = sctx.createPattern(tileCanvas, 'repeat');
        if (grainPattern) {
            sctx.fillStyle = grainPattern;
            sctx.fillRect(0, horizon, w, curbY - horizon);
        }

        for (let i = 0; i < 42; i++) {
            const px = this._seededNoise(i * 3.17) * w;
            const py = horizon + 20 + this._seededNoise(i * 6.83) * (curbY - horizon - 35);
            const rx = 35 + this._seededNoise(i * 9.41) * 95;
            const ry = 12 + this._seededNoise(i * 12.1) * 32;
            const patchGrad = sctx.createRadialGradient(px, py, 2, px, py, rx);
            const dark = i % 2 === 0;
            patchGrad.addColorStop(0, dark ? 'rgba(18, 20, 24, 0.16)' : 'rgba(92, 98, 108, 0.11)');
            patchGrad.addColorStop(1, 'rgba(35, 38, 44, 0)');
            sctx.save();
            sctx.translate(px, py);
            sctx.scale(1, ry / rx);
            sctx.fillStyle = patchGrad;
            sctx.beginPath();
            sctx.arc(0, 0, rx, 0, Math.PI * 2);
            sctx.fill();
            sctx.restore();
        }

        sctx.strokeStyle = 'rgba(20, 22, 26, 0.35)';
        sctx.lineWidth = 1;
        for (let row = 0; row < 5; row++) {
            const seamY = Math.round(horizon + Math.pow((row + 1) / 5.4, 1.35) * (curbY - horizon));
            sctx.beginPath();
            sctx.moveTo(0, seamY);
            sctx.lineTo(w, seamY);
            sctx.stroke();

            sctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
            sctx.beginPath();
            sctx.moveTo(0, seamY + 1);
            sctx.lineTo(w, seamY + 1);
            sctx.stroke();
            sctx.strokeStyle = 'rgba(20, 22, 26, 0.35)';
        }

        this._drawAsphaltCracks(sctx);
        this._drawAsphaltPebbles(sctx);
        this._drawManhole(sctx);
        this._drawHorizonEdge(sctx);
        this._drawBottomCurb(sctx);
    },

    _drawAsphaltCracks(ctx) {
        this._cracks.forEach((crack) => {
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.strokeStyle = 'rgba(105, 112, 124, 0.22)';
            ctx.lineWidth = crack.width + 1.4;
            ctx.beginPath();
            crack.points.forEach((pt, idx) => {
                if (idx === 0) ctx.moveTo(pt.x, pt.y + 0.8);
                else ctx.lineTo(pt.x, pt.y + 0.8);
            });
            ctx.stroke();

            ctx.strokeStyle = 'rgba(10, 12, 15, 0.78)';
            ctx.lineWidth = crack.width;
            ctx.beginPath();
            crack.points.forEach((pt, idx) => {
                if (idx === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            });
            ctx.stroke();

            crack.branches.forEach((branch) => {
                ctx.strokeStyle = 'rgba(12, 14, 18, 0.65)';
                ctx.lineWidth = crack.width * 0.68;
                ctx.beginPath();
                branch.forEach((pt, idx) => {
                    if (idx === 0) ctx.moveTo(pt.x, pt.y);
                    else ctx.lineTo(pt.x, pt.y);
                });
                ctx.stroke();
            });

            ctx.restore();
        });
    },

    _drawAsphaltPebbles(ctx) {
        this._pebbles.forEach((p) => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);

            ctx.fillStyle = 'rgba(8, 10, 13, 0.55)';
            ctx.beginPath();
            ctx.ellipse(0.6, 0.9, p.rx * 1.08, p.ry * 1.08, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'rgb(' + p.tone + ',' + (p.tone + 2) + ',' + (p.tone + 6) + ')';
            ctx.beginPath();
            ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'rgba(220, 226, 235, 0.25)';
            ctx.beginPath();
            ctx.ellipse(-p.rx * 0.25, -p.ry * 0.25, p.rx * 0.45, p.ry * 0.35, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        });
    },

    _drawManhole(ctx) {
        const mh = GameConfig.objects.manhole;

        if (this.assetsLoaded.manhole && this.assets.manhole) {
            ctx.drawImage(
                this.assets.manhole,
                mh.x - mh.rx - 4,
                mh.y - mh.ry - 4,
                (mh.rx + 4) * 2,
                (mh.ry + 4) * 2
            );
            return;
        }

        ctx.save();
        ctx.translate(mh.x, mh.y);

        ctx.fillStyle = 'rgba(14, 16, 20, 0.85)';
        ctx.beginPath();
        ctx.ellipse(0, 1.5, mh.rx + 4.5, mh.ry + 2.2, 0, 0, Math.PI * 2);
        ctx.fill();

        const rimGrad = ctx.createLinearGradient(-mh.rx, -mh.ry, mh.rx, mh.ry);
        rimGrad.addColorStop(0, '#5a6069');
        rimGrad.addColorStop(0.5, '#3b4047');
        rimGrad.addColorStop(1, '#23262b');
        ctx.fillStyle = rimGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, mh.rx + 3.2, mh.ry + 1.5, 0, 0, Math.PI * 2);
        ctx.fill();

        const lidGrad = ctx.createRadialGradient(-mh.rx * 0.3, -mh.ry * 0.3, 2, 0, 0, mh.rx);
        lidGrad.addColorStop(0, '#4f555e');
        lidGrad.addColorStop(0.65, '#363a42');
        lidGrad.addColorStop(1, '#25282e');
        ctx.fillStyle = lidGrad;
        ctx.beginPath();
        ctx.ellipse(0, -0.4, mh.rx - 1.5, mh.ry - 0.8, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(18, 20, 24, 0.72)';
        ctx.lineWidth = 1;
        for (let ring = 0.38; ring <= 0.82; ring += 0.22) {
            ctx.beginPath();
            ctx.ellipse(0, -0.4, mh.rx * ring, mh.ry * ring, 0, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(95, 102, 112, 0.42)';
        for (let a = 0; a < Math.PI; a += Math.PI / 6) {
            const x1 = Math.cos(a) * (mh.rx * 0.85);
            const y1 = Math.sin(a) * (mh.ry * 0.85) - 0.4;
            ctx.beginPath();
            ctx.moveTo(-x1, -y1 - 0.8);
            ctx.lineTo(x1, y1);
            ctx.stroke();
        }

        ctx.fillStyle = '#181a1f';
        ctx.beginPath();
        ctx.ellipse(-mh.rx * 0.62, -0.4, 3.2, 1.3, 0, 0, Math.PI * 2);
        ctx.ellipse(mh.rx * 0.62, -0.4, 3.2, 1.3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    },

    _drawHorizonEdge(ctx) {
        const w = GameConfig.viewport.width;
        const y = GameConfig.world.horizonY;

        const edgeGrad = ctx.createLinearGradient(0, y - 3, 0, y + 10);
        edgeGrad.addColorStop(0, '#474c56');
        edgeGrad.addColorStop(0.35, '#2b2e35');
        edgeGrad.addColorStop(1, 'rgba(34, 37, 43, 0)');
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, y - 2, w, 12);

        ctx.strokeStyle = 'rgba(135, 145, 160, 0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    },

    _drawBottomCurb(ctx) {
        const w = GameConfig.viewport.width;
        const h = GameConfig.viewport.height;
        const y = GameConfig.world.bottomCurbY;
        const curbHeight = h - y;

        const shadowGrad = ctx.createLinearGradient(0, y - 10, 0, y);
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
        ctx.fillStyle = shadowGrad;
        ctx.fillRect(0, y - 10, w, 10);

        const topGrad = ctx.createLinearGradient(0, y, 0, y + 14);
        topGrad.addColorStop(0, '#8b919c');
        topGrad.addColorStop(0.6, '#727782');
        topGrad.addColorStop(1, '#585c66');
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, y, w, 14);

        ctx.strokeStyle = 'rgba(235, 240, 248, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
        ctx.stroke();

        const faceGrad = ctx.createLinearGradient(0, y + 14, 0, h);
        faceGrad.addColorStop(0, '#4a4e57');
        faceGrad.addColorStop(0.5, '#373a42');
        faceGrad.addColorStop(1, '#23252b');
        ctx.fillStyle = faceGrad;
        ctx.fillRect(0, y + 14, w, curbHeight - 14);

        const blockWidth = 114;
        for (let bx = 0; bx <= w; bx += blockWidth) {
            ctx.strokeStyle = 'rgba(16, 18, 22, 0.72)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bx, y);
            ctx.lineTo(bx, h);
            ctx.stroke();

            ctx.strokeStyle = 'rgba(195, 202, 214, 0.18)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(bx + 2, y + 1);
            ctx.lineTo(bx + 2, h);
            ctx.stroke();
        }
    },

    _renderSky(ctx) {
        const w = GameConfig.viewport.width;
        const horizon = GameConfig.world.horizonY;
        const daylight = TimeManager.getDaylightFactor();
        const clouds = TimeManager.cloudDensity;
        const fog = TimeManager.fogDensity;
        const hour = TimeManager.getFloatHour();

        const isSunset = (hour >= 16.5 && hour <= 19.5) || (hour >= 5.2 && hour <= 7.8);
        const sunsetFactor = isSunset
            ? Math.max(0, 1 - Math.abs(hour - (hour > 12 ? 18.0 : 6.5)) / 1.5)
            : 0;

        const topR = Math.round(12 + daylight * (62 * (1 - clouds * 0.55) + 48 * clouds));
        const topG = Math.round(18 + daylight * (118 * (1 - clouds * 0.5) + 52 * clouds));
        const topB = Math.round(36 + daylight * (186 * (1 - clouds * 0.55) + 58 * clouds));

        const horR = Math.round(24 + daylight * (142 * (1 - clouds * 0.4) + 64 * clouds) + sunsetFactor * 88 * (1 - clouds * 0.7));
        const horG = Math.round(32 + daylight * (178 * (1 - clouds * 0.45) + 68 * clouds) + sunsetFactor * 34 * (1 - clouds * 0.7));
        const horB = Math.round(52 + daylight * (216 * (1 - clouds * 0.55) + 72 * clouds) - sunsetFactor * 24);

        const skyGrad = ctx.createLinearGradient(0, 0, 0, horizon);
        skyGrad.addColorStop(0, 'rgb(' + topR + ',' + topG + ',' + topB + ')');
        skyGrad.addColorStop(0.68, 'rgb(' + Math.round((topR + horR) * 0.5) + ',' + Math.round((topG + horG) * 0.5) + ',' + Math.round((topB + horB) * 0.5) + ')');
        skyGrad.addColorStop(1, 'rgb(' + Math.min(255, horR) + ',' + Math.min(255, horG) + ',' + Math.min(255, horB) + ')');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, horizon);

        const starVisibility = Math.max(0, (1 - daylight * 1.45) * (1 - clouds * 0.85));
        if (starVisibility > 0.02) {
            this._stars.forEach((s) => {
                const twinkle = 0.55 + 0.45 * Math.sin(this.elapsedTime * s.speed + s.phase);
                ctx.fillStyle = 'rgba(235, 244, 255, ' + (starVisibility * twinkle).toFixed(3) + ')';
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        if (daylight > 0.25 && clouds < 0.85) {
            const sunAlpha = Math.max(0, (daylight - 0.2) * (1 - clouds));
            const sunProgress = Math.max(0, Math.min(1, (hour - 6.5) / 11.5));
            const sunX = 240 + sunProgress * (w - 480);
            const sunY = horizon - 28 - Math.sin(sunProgress * Math.PI) * 145;

            const sunGlow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
            sunGlow.addColorStop(0, 'rgba(255, 250, 232, ' + (0.85 * sunAlpha).toFixed(3) + ')');
            sunGlow.addColorStop(0.25, 'rgba(255, 226, 168, ' + (0.35 * sunAlpha).toFixed(3) + ')');
            sunGlow.addColorStop(1, 'rgba(255, 200, 120, 0)');
            ctx.fillStyle = sunGlow;
            ctx.beginPath();
            ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
            ctx.fill();
        }

        const visibleClouds = Math.ceil(this._clouds.length * Math.min(1, clouds * 1.18));
        for (let i = 0; i < visibleClouds; i++) {
            const c = this._clouds[i];
            const isStormy = clouds > 0.72;
            const baseLum = isStormy
                ? Math.round(32 + daylight * 68 * c.shade)
                : Math.round(48 + daylight * 188 * c.shade);
            const alpha = Math.min(0.92, 0.28 + clouds * 0.62);

            const cGrad = ctx.createRadialGradient(c.x, c.y - c.ry * 0.2, c.rx * 0.1, c.x, c.y, c.rx);
            cGrad.addColorStop(0, 'rgba(' + (baseLum + 18) + ',' + (baseLum + 20) + ',' + (baseLum + 26) + ',' + alpha.toFixed(3) + ')');
            cGrad.addColorStop(0.6, 'rgba(' + baseLum + ',' + (baseLum + 3) + ',' + (baseLum + 10) + ',' + (alpha * 0.75).toFixed(3) + ')');
            cGrad.addColorStop(1, 'rgba(' + (baseLum - 12) + ',' + (baseLum - 10) + ',' + (baseLum - 4) + ',0)');

            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.scale(1, c.ry / c.rx);
            ctx.fillStyle = cGrad;
            ctx.beginPath();
            ctx.arc(0, 0, c.rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        if (fog > 0.08) {
            const fogLum = Math.round(42 + daylight * 165);
            const fogGrad = ctx.createLinearGradient(0, horizon - 95, 0, horizon);
            fogGrad.addColorStop(0, 'rgba(' + fogLum + ',' + (fogLum + 4) + ',' + (fogLum + 10) + ',0)');
            fogGrad.addColorStop(1, 'rgba(' + fogLum + ',' + (fogLum + 4) + ',' + (fogLum + 10) + ',' + Math.min(0.85, fog * 0.95).toFixed(3) + ')');
            ctx.fillStyle = fogGrad;
            ctx.fillRect(0, horizon - 95, w, 95);
        }
    },
        _renderWetAsphaltReflections(ctx) {
        const wetness = TimeManager.wetness;
        if (wetness <= 0.02) {
            return;
        }

        const w = GameConfig.viewport.width;
        const horizon = GameConfig.world.horizonY;
        const curbY = GameConfig.world.bottomCurbY;
        const daylight = TimeManager.getDaylightFactor();
        const lampGlow = TimeManager.getLampIntensity();

        ctx.save();
        const sheenGrad = ctx.createLinearGradient(0, horizon, 0, curbY);
        const sheenAlpha = wetness * (0.14 + daylight * 0.14);
        sheenGrad.addColorStop(0, 'rgba(145, 168, 198, ' + (sheenAlpha * 1.15).toFixed(3) + ')');
        sheenGrad.addColorStop(0.5, 'rgba(95, 112, 136, ' + (sheenAlpha * 0.75).toFixed(3) + ')');
        sheenGrad.addColorStop(1, 'rgba(65, 78, 96, ' + (sheenAlpha * 0.45).toFixed(3) + ')');
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(0, horizon, w, curbY - horizon);

        if (lampGlow > 0.05) {
            GameConfig.objects.lamps.forEach((lamp) => {
                const refGrad = ctx.createRadialGradient(lamp.x, lamp.y + 92, 6, lamp.x, lamp.y + 115, 135);
                refGrad.addColorStop(0, 'rgba(255, 194, 88, ' + (wetness * lampGlow * 0.34).toFixed(3) + ')');
                refGrad.addColorStop(0.55, 'rgba(255, 162, 52, ' + (wetness * lampGlow * 0.14).toFixed(3) + ')');
                refGrad.addColorStop(1, 'rgba(255, 145, 35, 0)');
                ctx.save();
                ctx.translate(lamp.x, lamp.y + 110);
                ctx.scale(0.65, 1.35);
                ctx.fillStyle = refGrad;
                ctx.beginPath();
                ctx.arc(0, 0, 125, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            });
        }

        const f = GameConfig.objects.fountain;
        if (lampGlow > 0.05) {
            const fRefGrad = ctx.createRadialGradient(f.x, f.y + 58, 18, f.x, f.y + 68, 220);
            fRefGrad.addColorStop(0, 'rgba(255, 206, 98, ' + (wetness * lampGlow * 0.28).toFixed(3) + ')');
            fRefGrad.addColorStop(1, 'rgba(255, 175, 55, 0)');
            ctx.save();
            ctx.translate(f.x, f.y + 66);
            ctx.scale(1.15, 0.45);
            ctx.fillStyle = fRefGrad;
            ctx.beginPath();
            ctx.arc(0, 0, 210, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    },

    _drawMarbleTextureOverlay(ctx, x, y, rx, ry, seedOffset) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.clip();

        ctx.strokeStyle = 'rgba(148, 156, 168, 0.26)';
        ctx.lineWidth = 1.1;
        for (let v = 0; v < 5; v++) {
            const startX = x - rx + this._seededNoise(seedOffset + v * 3.1) * rx * 1.6;
            const startY = y - ry + this._seededNoise(seedOffset + v * 5.7) * ry * 1.4;
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.bezierCurveTo(
                startX + rx * 0.28,
                startY + ry * 0.35,
                startX + rx * 0.52,
                startY - ry * 0.25,
                startX + rx * 0.85,
                startY + ry * 0.28
            );
            ctx.stroke();
        }
        ctx.restore();
    },

    _drawFountain(ctx) {
        const f = GameConfig.objects.fountain;
        const lampGlow = TimeManager.getLampIntensity();
        const daylight = TimeManager.getDaylightFactor();
        const shade = 0.32 + daylight * 0.68;

        ctx.save();

        const shadowGrad = ctx.createRadialGradient(f.x + 8, f.y + 12, f.baseRx * 0.45, f.x + 12, f.y + 14, f.baseRx * 1.24);
        shadowGrad.addColorStop(0, 'rgba(6, 8, 11, 0.68)');
        shadowGrad.addColorStop(0.75, 'rgba(6, 8, 11, 0.34)');
        shadowGrad.addColorStop(1, 'rgba(6, 8, 11, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(f.x + 10, f.y + 13, f.baseRx * 1.22, f.baseRy * 1.24, 0, 0, Math.PI * 2);
        ctx.fill();

        if (lampGlow > 0.05) {
            const warmAmbient = ctx.createRadialGradient(f.x, f.y - 25, 25, f.x, f.y - 10, f.baseRx * 1.65);
            warmAmbient.addColorStop(0, 'rgba(255, 205, 95, ' + (lampGlow * 0.42).toFixed(3) + ')');
            warmAmbient.addColorStop(0.55, 'rgba(255, 175, 58, ' + (lampGlow * 0.16).toFixed(3) + ')');
            warmAmbient.addColorStop(1, 'rgba(255, 160, 40, 0)');
            ctx.fillStyle = warmAmbient;
            ctx.beginPath();
            ctx.ellipse(f.x, f.y - 8, f.baseRx * 1.65, f.baseRy * 1.75, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        if (this.assetsLoaded.fountain && this.assets.fountain) {
            const sprW = f.baseRx * 2.15;
            const sprH = f.totalHeight * 1.28;
            ctx.drawImage(this.assets.fountain, f.x - sprW * 0.5, f.y + f.baseRy - sprH, sprW, sprH);
        } else {
            const cLight = Math.round(238 * shade + lampGlow * 38);
            const cMid = Math.round(206 * shade + lampGlow * 28);
            const cDark = Math.round(156 * shade + lampGlow * 16);

            const plinthGrad = ctx.createLinearGradient(f.x - f.baseRx, f.y, f.x + f.baseRx, f.y);
            plinthGrad.addColorStop(0, 'rgb(' + cDark + ',' + cDark + ',' + (cDark + 6) + ')');
            plinthGrad.addColorStop(0.32, 'rgb(' + cLight + ',' + (cLight - 2) + ',' + (cLight - 6) + ')');
            plinthGrad.addColorStop(0.68, 'rgb(' + cMid + ',' + (cMid - 2) + ',' + (cMid - 4) + ')');
            plinthGrad.addColorStop(1, 'rgb(' + (cDark - 16) + ',' + (cDark - 16) + ',' + (cDark - 10) + ')');

            ctx.fillStyle = plinthGrad;
            ctx.beginPath();
            ctx.ellipse(f.x, f.y + 6, f.baseRx, f.baseRy, 0, 0, Math.PI);
            ctx.lineTo(f.x - f.baseRx, f.y - 16);
            ctx.ellipse(f.x, f.y - 16, f.baseRx, f.baseRy, 0, Math.PI, 0, true);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = 'rgb(' + cLight + ',' + (cLight - 1) + ',' + (cLight - 4) + ')';
            ctx.beginPath();
            ctx.ellipse(f.x, f.y - 16, f.baseRx, f.baseRy, 0, 0, Math.PI * 2);
            ctx.fill();
            this._drawMarbleTextureOverlay(ctx, f.x, f.y - 16, f.baseRx, f.baseRy, 11.4);

            const waterGrad = ctx.createRadialGradient(f.x, f.y - 18, 12, f.x, f.y - 15, f.baseRx - 14);
            if (lampGlow > 0.25) {
                waterGrad.addColorStop(0, 'rgba(255, 224, 130, ' + (0.45 + lampGlow * 0.45).toFixed(3) + ')');
                waterGrad.addColorStop(0.45, 'rgba(186, 152, 82, 0.85)');
                waterGrad.addColorStop(1, 'rgba(38, 56, 68, 0.94)');
            } else {
                waterGrad.addColorStop(0, 'rgba(116, 178, 206, 0.92)');
                waterGrad.addColorStop(0.55, 'rgba(64, 124, 154, 0.94)');
                waterGrad.addColorStop(1, 'rgba(32, 68, 92, 0.96)');
            }
            ctx.fillStyle = waterGrad;
            ctx.beginPath();
            ctx.ellipse(f.x, f.y - 15, f.baseRx - 14, f.baseRy - 6, 0, 0, Math.PI * 2);
            ctx.fill();

            this._fountainRipples.forEach((rip) => {
                const alpha = (1 - rip.progress) * 0.42;
                ctx.strokeStyle = lampGlow > 0.3
                    ? 'rgba(255, 232, 165, ' + alpha.toFixed(3) + ')'
                    : 'rgba(215, 242, 255, ' + alpha.toFixed(3) + ')';
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.ellipse(
                    rip.x,
                    rip.y - 12,
                    rip.maxRx * rip.progress,
                    rip.maxRy * rip.progress,
                    0,
                    0,
                    Math.PI * 2
                );
                ctx.stroke();
            });

            const colGrad = ctx.createLinearGradient(f.x - 34, f.y - 95, f.x + 34, f.y - 95);
            colGrad.addColorStop(0, 'rgb(' + cDark + ',' + cDark + ',' + (cDark + 4) + ')');
            colGrad.addColorStop(0.35, 'rgb(' + cLight + ',' + cLight + ',' + (cLight - 3) + ')');
            colGrad.addColorStop(1, 'rgb(' + (cDark - 14) + ',' + (cDark - 14) + ',' + (cDark - 8) + ')');
            ctx.fillStyle = colGrad;
            ctx.fillRect(f.x - 26, f.y - 92, 52, 74);

            const midBowlRx = 96;
            const midBowlRy = 34;
            const midBowlY = f.y - 92;
            ctx.fillStyle = plinthGrad;
            ctx.beginPath();
            ctx.ellipse(f.x, midBowlY + 6, midBowlRx, midBowlRy, 0, 0, Math.PI);
            ctx.lineTo(f.x - midBowlRx, midBowlY - 8);
            ctx.ellipse(f.x, midBowlY - 8, midBowlRx, midBowlRy, 0, Math.PI, 0, true);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = 'rgb(' + cLight + ',' + cLight + ',' + (cLight - 4) + ')';
            ctx.beginPath();
            ctx.ellipse(f.x, midBowlY - 8, midBowlRx, midBowlRy, 0, 0, Math.PI * 2);
            ctx.fill();
            this._drawMarbleTextureOverlay(ctx, f.x, midBowlY - 8, midBowlRx, midBowlRy, 42.9);

            ctx.fillStyle = waterGrad;
            ctx.beginPath();
            ctx.ellipse(f.x, midBowlY - 7, midBowlRx - 8, midBowlRy - 3, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = colGrad;
            ctx.fillRect(f.x - 16, midBowlY - 62, 32, 54);

            const topBowlRx = 52;
            const topBowlRy = 19;
            const topBowlY = midBowlY - 62;
            ctx.fillStyle = plinthGrad;
            ctx.beginPath();
            ctx.ellipse(f.x, topBowlY + 4, topBowlRx, topBowlRy, 0, 0, Math.PI);
            ctx.lineTo(f.x - topBowlRx, topBowlY - 5);
            ctx.ellipse(f.x, topBowlY - 5, topBowlRx, topBowlRy, 0, Math.PI, 0, true);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = 'rgb(' + cLight + ',' + cLight + ',' + (cLight - 4) + ')';
            ctx.beginPath();
            ctx.ellipse(f.x, topBowlY - 5, topBowlRx, topBowlRy, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = colGrad;
            ctx.beginPath();
            ctx.moveTo(f.x - 10, topBowlY - 5);
            ctx.lineTo(f.x - 4, topBowlY - 34);
            ctx.lineTo(f.x + 4, topBowlY - 34);
            ctx.lineTo(f.x + 10, topBowlY - 5);
            ctx.closePath();
            ctx.fill();
        }

        this._drawFountainWaterAnimation(ctx, f, lampGlow);
        ctx.restore();
    },

    _drawFountainWaterAnimation(ctx, f, lampGlow) {
        const streamColor = lampGlow > 0.3
            ? 'rgba(255, 236, 178, 0.72)'
            : 'rgba(225, 245, 255, 0.72)';
        const foamColor = lampGlow > 0.3
            ? 'rgba(255, 246, 214, 0.88)'
            : 'rgba(245, 252, 255, 0.88)';

        const crownY = f.y - 188;
        const pulse = Math.sin(this.elapsedTime * 7.5) * 3.5;

        ctx.strokeStyle = streamColor;
        ctx.lineWidth = 2.2;
        for (let s = -2; s <= 2; s++) {
            const spreadX = s * 8;
            ctx.beginPath();
            ctx.moveTo(f.x, crownY);
            ctx.quadraticCurveTo(f.x + spreadX * 1.4, crownY - 22 - pulse, f.x + spreadX * 2.8, f.y - 158);
            ctx.stroke();
        }

        const topBowlY = f.y - 154;
        const midBowlY = f.y - 92;
        ctx.strokeStyle = streamColor;
        ctx.lineWidth = 1.5;

        for (let i = -5; i <= 5; i++) {
            const frac = i / 5;
            const sx = f.x + frac * 44;
            const sy = topBowlY + Math.sqrt(Math.max(0, 1 - frac * frac)) * 13;
            const wave = Math.sin(this.elapsedTime * 9 + i) * 2;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(sx + frac * 10 + wave, sy + 28, sx + frac * 16, midBowlY - 4);
            ctx.stroke();
        }

        for (let i = -8; i <= 8; i++) {
            const frac = i / 8;
            const sx = f.x + frac * 86;
            const sy = midBowlY + Math.sqrt(Math.max(0, 1 - frac * frac)) * 24;
            const wave = Math.cos(this.elapsedTime * 8.5 + i * 0.8) * 2.5;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(sx + frac * 14 + wave, sy + 36, sx + frac * 22, f.y - 15);
            ctx.stroke();
        }

        this._waterJets.forEach((jet) => {
            const startX = f.x + Math.cos(jet.angle) * jet.radiusX;
            const startY = f.y - 14 + Math.sin(jet.angle) * jet.radiusY;
            const endX = f.x + Math.cos(jet.angle) * 48;
            const endY = f.y - 17 + Math.sin(jet.angle) * 18;
            const dynHeight = jet.peakHeight + Math.sin(this.elapsedTime * 6 + jet.phase) * 4.5;
            const ctrlX = (startX + endX) * 0.5;
            const ctrlY = Math.min(startY, endY) - dynHeight;

            ctx.strokeStyle = streamColor;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
            ctx.stroke();
        });

        ctx.fillStyle = foamColor;
        this._fountainDrops.forEach((d) => {
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
            ctx.fill();
        });
    },

    _drawStreetLamp(ctx, lamp) {
        const lampGlow = TimeManager.getLampIntensity();
        const daylight = TimeManager.getDaylightFactor();
        const shade = 0.28 + daylight * 0.72;
        const headY = lamp.y - lamp.height;

        ctx.save();

        ctx.fillStyle = 'rgba(8, 10, 14, 0.52)';
        ctx.beginPath();
        ctx.ellipse(lamp.x + 6, lamp.y + 2, 18, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        if (this.assetsLoaded.lamp && this.assets.lamp) {
            ctx.drawImage(this.assets.lamp, lamp.x - 24, headY - 8, 48, lamp.height + 12);
        } else {
            const metalDark = Math.round(36 * shade + lampGlow * 12);
            const metalLight = Math.round(88 * shade + lampGlow * 24);

            ctx.fillStyle = 'rgb(' + metalDark + ',' + (metalDark + 2) + ',' + (metalDark + 6) + ')';
            ctx.beginPath();
            ctx.ellipse(lamp.x, lamp.y, 11, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(lamp.x - 6, lamp.y - 18, 12, 18);

            const poleGrad = ctx.createLinearGradient(lamp.x - 4, lamp.y, lamp.x + 4, lamp.y);
            poleGrad.addColorStop(0, 'rgb(' + metalDark + ',' + (metalDark + 2) + ',' + (metalDark + 5) + ')');
            poleGrad.addColorStop(0.4, 'rgb(' + metalLight + ',' + (metalLight + 4) + ',' + (metalLight + 10) + ')');
            poleGrad.addColorStop(1, 'rgb(' + (metalDark - 8) + ',' + (metalDark - 6) + ',' + (metalDark - 2) + ')');
            ctx.fillStyle = poleGrad;
            ctx.beginPath();
            ctx.moveTo(lamp.x - 4.2, lamp.y - 18);
            ctx.lineTo(lamp.x - 2.6, headY + 12);
            ctx.lineTo(lamp.x + 2.6, headY + 12);
            ctx.lineTo(lamp.x + 4.2, lamp.y - 18);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = 'rgb(' + metalLight + ',' + (metalLight + 3) + ',' + (metalLight + 8) + ')';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(lamp.x, headY + 14);
            ctx.quadraticCurveTo(lamp.x + 2, headY, lamp.x + 18, headY + 2);
            ctx.stroke();

            ctx.fillStyle = 'rgb(' + (metalDark + 10) + ',' + (metalDark + 12) + ',' + (metalDark + 16) + ')';
            ctx.beginPath();
            ctx.roundRect(lamp.x + 8, headY - 1, 22, 6, 2);
            ctx.fill();
        }

        if (lampGlow > 0.02) {
            const bulbX = lamp.x + 19;
            const bulbY = headY + 5;

            const groundPool = ctx.createRadialGradient(lamp.x + 16, lamp.y + 52, 8, lamp.x + 16, lamp.y + 68, 185);
            groundPool.addColorStop(0, 'rgba(255, 198, 92, ' + (lampGlow * 0.34).toFixed(3) + ')');
            groundPool.addColorStop(0.5, 'rgba(255, 168, 52, ' + (lampGlow * 0.14).toFixed(3) + ')');
            groundPool.addColorStop(1, 'rgba(255, 145, 35, 0)');
            ctx.save();
            ctx.translate(lamp.x + 16, lamp.y + 64);
            ctx.scale(1.15, 0.52);
            ctx.fillStyle = groundPool;
            ctx.beginPath();
            ctx.arc(0, 0, 180, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            const coneGrad = ctx.createLinearGradient(bulbX, bulbY, bulbX, lamp.y + 95);
            coneGrad.addColorStop(0, 'rgba(255, 225, 145, ' + (lampGlow * 0.42).toFixed(3) + ')');
            coneGrad.addColorStop(0.45, 'rgba(255, 185, 72, ' + (lampGlow * 0.16).toFixed(3) + ')');
            coneGrad.addColorStop(1, 'rgba(255, 155, 42, 0)');
            ctx.fillStyle = coneGrad;
            ctx.beginPath();
            ctx.moveTo(bulbX - 8, bulbY);
            ctx.lineTo(bulbX + 8, bulbY);
            ctx.lineTo(bulbX + 125, lamp.y + 95);
            ctx.lineTo(bulbX - 125, lamp.y + 95);
            ctx.closePath();
            ctx.fill();

            const haloGrad = ctx.createRadialGradient(bulbX, bulbY, 1, bulbX, bulbY, 34);
            haloGrad.addColorStop(0, 'rgba(255, 250, 228, ' + (lampGlow * 0.98).toFixed(3) + ')');
            haloGrad.addColorStop(0.35, 'rgba(255, 196, 86, ' + (lampGlow * 0.55).toFixed(3) + ')');
            haloGrad.addColorStop(1, 'rgba(255, 165, 45, 0)');
            ctx.fillStyle = haloGrad;
            ctx.beginPath();
            ctx.arc(bulbX, bulbY, 34, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    },

    _drawLeftConesAndChains(ctx) {
        const cones = GameConfig.objects.leftCones;
        const daylight = TimeManager.getDaylightFactor();
        const shade = 0.34 + daylight * 0.66;

        ctx.save();
        for (let i = 0; i < cones.length - 1; i++) {
            const c1 = cones[i];
            const c2 = cones[i + 1];
            const y1 = c1.y - 34 * c1.scale;
            const y2 = c2.y - 34 * c2.scale;
            const midX = (c1.x + c2.x) * 0.5 - 3;
            const midY = (y1 + y2) * 0.5 + 14;

            ctx.strokeStyle = 'rgba(12, 14, 18, 0.55)';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(c1.x, y1 + 2);
            ctx.quadraticCurveTo(midX, midY + 2, c2.x, y2 + 2);
            ctx.stroke();

            ctx.strokeStyle = 'rgb(' + Math.round(168 * shade) + ',' + Math.round(174 * shade) + ',' + Math.round(184 * shade) + ')';
            ctx.lineWidth = 2.2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(c1.x, y1);
            ctx.quadraticCurveTo(midX, midY, c2.x, y2);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.restore();
    },

    _drawSingleCone(ctx, cone) {
        const daylight = TimeManager.getDaylightFactor();
        const lampGlow = TimeManager.getLampIntensity();
        const shade = 0.32 + daylight * 0.68;
        const s = cone.scale;

        ctx.save();
        ctx.translate(cone.x, cone.y);

        ctx.fillStyle = 'rgba(6, 8, 12, 0.58)';
        ctx.beginPath();
        ctx.ellipse(3 * s, 2 * s, 17 * s, 6.5 * s, 0, 0, Math.PI * 2);
        ctx.fill();

        if (this.assetsLoaded.cone && this.assets.cone) {
            const w = 36 * s;
            const h = 46 * s;
            ctx.drawImage(this.assets.cone, -w * 0.5, -h + 4 * s, w, h);
            ctx.restore();
            return;
        }

        ctx.fillStyle = 'rgb(' + Math.round(32 * shade) + ',' + Math.round(34 * shade) + ',' + Math.round(38 * shade) + ')';
        ctx.beginPath();
        ctx.ellipse(0, 0, 15 * s, 5.5 * s, 0, 0, Math.PI * 2);
        ctx.fill();

        const coneGrad = ctx.createLinearGradient(-12 * s, 0, 12 * s, 0);
        coneGrad.addColorStop(0, 'rgb(' + Math.round(185 * shade) + ',' + Math.round(62 * shade) + ',' + Math.round(18 * shade) + ')');
        coneGrad.addColorStop(0.38, 'rgb(' + Math.round(244 * shade) + ',' + Math.round(98 * shade) + ',' + Math.round(28 * shade) + ')');
        coneGrad.addColorStop(1, 'rgb(' + Math.round(145 * shade) + ',' + Math.round(44 * shade) + ',' + Math.round(12 * shade) + ')');

        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(-11 * s, -1 * s);
        ctx.lineTo(-3.2 * s, -38 * s);
        ctx.lineTo(3.2 * s, -38 * s);
        ctx.lineTo(11 * s, -1 * s);
        ctx.closePath();
        ctx.fill();

        const refBoost = Math.min(255, Math.round(235 * shade + lampGlow * 95));
        ctx.fillStyle = 'rgb(' + refBoost + ',' + refBoost + ',' + Math.min(255, refBoost + 8) + ')';
        ctx.beginPath();
        ctx.moveTo(-8.2 * s, -13 * s);
        ctx.lineTo(-6.2 * s, -22 * s);
        ctx.lineTo(6.2 * s, -22 * s);
        ctx.lineTo(8.2 * s, -13 * s);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    },

    _drawRightBarrier(ctx, bar) {
        const daylight = TimeManager.getDaylightFactor();
        const lampGlow = TimeManager.getLampIntensity();
        const shade = 0.34 + daylight * 0.66;

        ctx.save();
        ctx.translate(bar.x, bar.y);

        ctx.fillStyle = 'rgba(6, 8, 12, 0.56)';
        ctx.beginPath();
        ctx.ellipse(-4, 4, bar.width * 0.62, 11, 0.15, 0, Math.PI * 2);
        ctx.fill();

        if (this.assetsLoaded.barrier && this.assets.barrier) {
            ctx.drawImage(this.assets.barrier, -bar.width * 0.5, -bar.height, bar.width, bar.height + 6);
            ctx.restore();
            return;
        }

        const w = bar.width;
        const h = bar.height;

        const frontGrad = ctx.createLinearGradient(0, -h, 0, 0);
        frontGrad.addColorStop(0, 'rgb(' + Math.round(212 * shade) + ',' + Math.round(216 * shade) + ',' + Math.round(222 * shade) + ')');
        frontGrad.addColorStop(1, 'rgb(' + Math.round(146 * shade) + ',' + Math.round(150 * shade) + ',' + Math.round(158 * shade) + ')');

        ctx.fillStyle = frontGrad;
        ctx.beginPath();
        ctx.moveTo(-w * 0.48, 0);
        ctx.lineTo(-w * 0.34, -h);
        ctx.lineTo(w * 0.34, -h);
        ctx.lineTo(w * 0.48, 0);
        ctx.closePath();
        ctx.fill();

        const stripeRed = Math.min(255, Math.round(205 * shade + lampGlow * 45));
        ctx.fillStyle = 'rgb(' + stripeRed + ',' + Math.round(38 * shade) + ',' + Math.round(38 * shade) + ')';
        ctx.beginPath();
        ctx.moveTo(-w * 0.36, -h * 0.72);
        ctx.lineTo(-w * 0.34, -h);
        ctx.lineTo(0, -h);
        ctx.lineTo(-w * 0.04, -h * 0.72);
        ctx.closePath();
        ctx.fill();

        const stripeWhite = Math.min(255, Math.round(238 * shade + lampGlow * 55));
        ctx.fillStyle = 'rgb(' + stripeWhite + ',' + stripeWhite + ',' + stripeWhite + ')';
        ctx.beginPath();
        ctx.moveTo(-w * 0.04, -h * 0.72);
        ctx.lineTo(0, -h);
        ctx.lineTo(w * 0.34, -h);
        ctx.lineTo(w * 0.36, -h * 0.72);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(20, 22, 28, 0.45)';
        ctx.lineWidth = 1;
        ctx.strokeRect(-w * 0.34, -h, w * 0.68, h * 0.28);

        ctx.restore();
    },

    _updateParticles(dt) {
        const w = GameConfig.viewport.width;
        const h = GameConfig.viewport.height;
        const wind = TimeManager.windStrength;

        this._clouds.forEach((c) => {
            c.x += c.speed * (0.4 + wind) * dt;
            if (c.x - c.rx > w + 120) {
                c.x = -c.rx - 120;
            }
        });

        const f = GameConfig.objects.fountain;
        this._fountainDrops.forEach((d) => {
            d.life += dt;
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            d.vy += 165 * dt;
            if (d.life >= d.maxLife || d.y > f.y - 10) {
                d.life = 0;
                d.x = f.x + (Math.random() - 0.5) * 165;
                d.y = f.y - 88 - Math.random() * 95;
                d.vx = (Math.random() - 0.5) * 34;
                d.vy = -15 + Math.random() * 45;
            }
        });

        this._fountainRipples.forEach((rip) => {
            rip.progress += dt * 0.65;
            if (rip.progress >= 1) {
                rip.progress = 0;
                rip.x = f.x + (Math.random() - 0.5) * 185;
                rip.y = f.y - 4 + (Math.random() - 0.5) * 44;
            }
        });

        const weather = TimeManager.getCurrentWeather();
        if (weather === 'rain') {
            this._raindrops.forEach((r) => {
                r.x -= (110 + wind * 140) * dt;
                r.y += r.speed * dt;
                if (r.y > h) {
                    r.y = -20;
                    r.x = Math.random() * (w + 220) - 60;
                }
            });
        } else if (weather === 'snow') {
            this._snowflakes.forEach((s) => {
                s.y += s.speedY * dt;
                s.x += (Math.sin(this.elapsedTime * 1.4 + s.driftPhase) * s.driftAmp - wind * 28) * dt;
                if (s.y > h) {
                    s.y = -8;
                    s.x = Math.random() * w;
                }
                if (s.x < -10) s.x = w + 10;
                if (s.x > w + 10) s.x = -10;
            });
        }
    },

    _renderWeatherOverlay(ctx) {
        const w = GameConfig.viewport.width;
        const h = GameConfig.viewport.height;
        const weather = TimeManager.getCurrentWeather();
        const intensity = TimeManager.precipIntensity;
        const fog = TimeManager.fogDensity;
        const daylight = TimeManager.getDaylightFactor();

        if (weather === 'rain' && intensity > 0.05) {
            ctx.save();
            ctx.strokeStyle = 'rgba(195, 215, 238, ' + (0.38 * intensity).toFixed(3) + ')';
            ctx.lineWidth = 1.1;
            const count = Math.floor(this._raindrops.length * intensity);
            for (let i = 0; i < count; i++) {
                const r = this._raindrops[i];
                ctx.beginPath();
                ctx.moveTo(r.x, r.y);
                ctx.lineTo(r.x - 3.5, r.y + r.len);
                ctx.stroke();
            }
            ctx.restore();
        } else if (weather === 'snow' && intensity > 0.05) {
            ctx.save();
            const count = Math.floor(this._snowflakes.length * intensity);
            for (let i = 0; i < count; i++) {
                const s = this._snowflakes[i];
                ctx.fillStyle = 'rgba(242, 247, 255, ' + (s.alpha * intensity).toFixed(3) + ')';
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        if (fog > 0.12) {
            const lum = Math.round(36 + daylight * 155);
            ctx.fillStyle = 'rgba(' + lum + ',' + (lum + 4) + ',' + (lum + 10) + ',' + Math.min(0.45, (fog - 0.1) * 0.55).toFixed(3) + ')';
            ctx.fillRect(0, 0, w, h);
        }

        const nightDarkness = Math.max(0, (1 - daylight) * 0.42);
        if (nightDarkness > 0.02) {
            ctx.fillStyle = 'rgba(8, 12, 22, ' + nightDarkness.toFixed(3) + ')';
            ctx.fillRect(0, 0, w, h);
        }
    },

    render(deltaTime) {
        const dt = Math.max(0, Math.min(deltaTime / 1000, 0.1));
        this.elapsedTime += dt;

        this._updateParticles(dt);

        const ctx = this.ctx;
        const w = GameConfig.viewport.width;
        const h = GameConfig.viewport.height;

        ctx.clearRect(0, 0, w, h);

        this._renderSky(ctx);

        if (this._staticLayerCanvas) {
            ctx.drawImage(this._staticLayerCanvas, 0, 0);
        }

        this._renderWetAsphaltReflections(ctx);
        this._drawLeftConesAndChains(ctx);

        const renderQueue = [];

        GameConfig.objects.lamps.forEach((lamp) => {
            renderQueue.push({
                y: lamp.y,
                draw: () => this._drawStreetLamp(ctx, lamp)
            });
        });

        GameConfig.objects.leftCones.forEach((cone) => {
            renderQueue.push({
                y: cone.y,
                draw: () => this._drawSingleCone(ctx, cone)
            });
        });

        GameConfig.objects.rightBarriers.forEach((bar) => {
            renderQueue.push({
                y: bar.y,
                draw: () => this._drawRightBarrier(ctx, bar)
            });
        });

        renderQueue.push({
            y: GameConfig.objects.fountain.y,
            draw: () => this._drawFountain(ctx)
        });

        renderQueue.sort((a, b) => a.y - b.y);
        renderQueue.forEach((item) => item.draw());

        this._renderWeatherOverlay(ctx);
    }
};

