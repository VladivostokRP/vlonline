const HudManager = {
    playerState: {
        name: 'Денис Вишневский',
        bodyTemp: 36.6,
        hp: 100,
        maxHp: 100,
        wanted: 0,
        maxWanted: 10,
        money: 15000
    },
    chat: {
        isOpen: false,
        activeMode: 'rp',
        inputText: '',
        cursorBlinkTimer: 0,
        maxMessages: 50,
        visibleLinesClosed: 6,
        visibleLinesOpen: 11,
        messages: [],
        sentHistory: [],
        historyIndex: -1,
        draftText: '',
        maxHistory: 30,
        modes: [
            { id: 'rp', label: 'РП', color: '#f1f5f9' },
            { id: 'nrp', label: 'НРП', color: '#94a3b8' },
            { id: 'radio', label: 'Рация', color: '#38bdf8' },
            { id: 'dep', label: 'Департамент', color: '#fb923c' },
            { id: 'gov', label: 'ГосВолна', color: '#60a5fa' },
            { id: 'me', label: 'Действие', color: '#e879f9' },
            { id: 'do', label: 'Событие', color: '#7dd3fc' },
            { id: 'try', label: 'Попытка', color: '#fbbf24' },
            { id: 'cmd', label: 'Команда', color: '#4ade80' }
        ]
    },
    _uiRects: {
        chatArea: { x: 18, y: 16, w: 548, h: 255 },
        inputBox: { x: 24, y: 204, w: 536, h: 28 },
        modeButtons: []
    },
    _hiddenInput: null,
    _initialized: false,

    init() {
        if (this._initialized) return;
        this._initialized = true;
        this._addSystemMessage('Добро пожаловать на Vladivostok Online Beta v0.1');
        this._addSystemMessage('Нажмите Е или ЛКМ для чата, / для команд, Й для радиального меню');
        this._createHiddenInput();
        this._bindEvents();
        this._hookRenderer();
    },

    _isExternalInputFocused() {
        const active = document.activeElement;
        if (active && active !== this._hiddenInput) {
            const tag = active.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable) {
                return true;
            }
        }
        if (typeof RadialMenu !== 'undefined' && RadialMenu.isModalOpen && RadialMenu.isModalOpen()) {
            return true;
        }
        return false;
    },

    _createHiddenInput() {
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 140;
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none;';
        document.body.appendChild(input);
        this._hiddenInput = input;

        input.addEventListener('input', () => {
            if (!this.chat.isOpen) return;
            if (this.chat.activeMode === 'cmd' && !input.value.startsWith('/')) {
                input.value = '/' + input.value.replace(/^\/+/, '');
            }
            this.chat.inputText = input.value;
            this.chat.historyIndex = -1;
        });

        input.addEventListener('keydown', (e) => {
            if (!this.chat.isOpen) return;
            if (e.key === 'Enter') {
                e.preventDefault();
                this._submitChat();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                this.closeChat();
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                this._navigateHistory(-1);
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                this._navigateHistory(1);
            }
        });

        input.addEventListener('blur', () => {
            if (this.chat.isOpen && !this._isExternalInputFocused()) {
                setTimeout(() => {
                    if (this.chat.isOpen && !this._isExternalInputFocused() && this._hiddenInput) {
                        this._hiddenInput.focus();
                    }
                }, 10);
            }
        });
    },

    _navigateHistory(direction) {
        const history = this.chat.sentHistory;
        if (history.length === 0) return;
        if (direction < 0) {
            if (this.chat.historyIndex === -1) {
                this.chat.draftText = this.chat.inputText;
                this.chat.historyIndex = history.length - 1;
            } else if (this.chat.historyIndex > 0) {
                this.chat.historyIndex -= 1;
            }
        } else {
            if (this.chat.historyIndex === -1) return;
            if (this.chat.historyIndex < history.length - 1) {
                this.chat.historyIndex += 1;
            } else {
                this.chat.historyIndex = -1;
                this._applyHistoryEntry(this.chat.draftText, null);
                return;
            }
        }
        const entry = history[this.chat.historyIndex];
        if (entry) this._applyHistoryEntry(entry.text, entry.mode);
    },

    _applyHistoryEntry(text, mode) {
        if (mode) this.chat.activeMode = mode;
        else if (text.startsWith('/')) this.chat.activeMode = 'cmd';
        else if (this.chat.activeMode === 'cmd') this.chat.activeMode = 'rp';
        this.chat.inputText = text;
        if (this._hiddenInput) {
            this._hiddenInput.value = text;
            this._hiddenInput.focus();
            this._hiddenInput.setSelectionRange(text.length, text.length);
        }
    },

    _recordHistory(text, mode) {
        const history = this.chat.sentHistory;
        const last = history.length > 0 ? history[history.length - 1] : null;
        if (!last || last.text !== text || last.mode !== mode) {
            history.push({ text, mode });
            if (history.length > this.chat.maxHistory) history.shift();
        }
        this.chat.historyIndex = -1;
        this.chat.draftText = '';
    },

    _bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (this._isExternalInputFocused()) return;
            if (this.chat.isOpen) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    this.closeChat();
                }
                return;
            }
            const key = e.key.toLowerCase();
            if (e.code === 'KeyT' || key === 't' || key === 'е') {
                e.preventDefault();
                this.openChat(false);
            } else if (e.key === '/' || e.code === 'Slash' || e.code === 'NumpadDivide') {
                e.preventDefault();
                this.openChat(true);
            }
        });

        const attachCanvasClick = () => {
            if (typeof Renderer === 'undefined' || !Renderer.canvas) {
                setTimeout(attachCanvasClick, 30);
                return;
            }
            Renderer.canvas.addEventListener('mousedown', (e) => {
                if (e.button !== 0 || this._isExternalInputFocused()) return;
                const rect = Renderer.canvas.getBoundingClientRect();
                const mx = (e.clientX - rect.left) * (GameConfig.viewport.width / rect.width);
                const my = (e.clientY - rect.top) * (GameConfig.viewport.height / rect.height);
                this._handleCanvasClick(mx, my);
            });
        };
        attachCanvasClick();
    },

    _handleCanvasClick(mx, my) {
        const area = this._uiRects.chatArea;
        const inChat = mx >= area.x && mx <= area.x + area.w && my >= area.y && my <= area.y + area.h;
        if (!this.chat.isOpen) {
            if (inChat) this.openChat(false);
            return;
        }
        for (let i = 0; i < this._uiRects.modeButtons.length; i++) {
            const btn = this._uiRects.modeButtons[i];
            if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
                this.setChatMode(btn.id);
                return;
            }
        }
        if (!inChat) this.closeChat();
        else if (this._hiddenInput) this._hiddenInput.focus();
    },

    openChat(asCommand) {
        if (this._isExternalInputFocused()) return;
        this.chat.isOpen = true;
        this.chat.cursorBlinkTimer = 0;
        this.chat.historyIndex = -1;
        this.chat.draftText = '';
        if (asCommand) {
            this.chat.activeMode = 'cmd';
            this.chat.inputText = '/';
        } else {
            if (this.chat.activeMode === 'cmd') this.chat.activeMode = 'rp';
            this.chat.inputText = '';
        }
        if (this._hiddenInput) {
            this._hiddenInput.value = this.chat.inputText;
            this._hiddenInput.focus();
            const len = this._hiddenInput.value.length;
            this._hiddenInput.setSelectionRange(len, len);
        }
    },

    closeChat() {
        this.chat.isOpen = false;
        this.chat.inputText = '';
        this.chat.historyIndex = -1;
        this.chat.draftText = '';
        if (this._hiddenInput) {
            this._hiddenInput.value = '';
            this._hiddenInput.blur();
        }
    },

    setChatMode(modeId) {
        this.chat.activeMode = modeId;
        if (modeId === 'cmd') {
            if (!this.chat.inputText.startsWith('/')) {
                this.chat.inputText = '/' + this.chat.inputText.replace(/^\/+/, '');
            }
        } else if (this.chat.inputText === '/') {
            this.chat.inputText = '';
        }
        if (this._hiddenInput) {
            this._hiddenInput.value = this.chat.inputText;
            this._hiddenInput.focus();
            const len = this._hiddenInput.value.length;
            this._hiddenInput.setSelectionRange(len, len);
        }
    },

    _addSystemMessage(text, color) {
        this.chat.messages.push({
            text,
            color: color || '#e2e8f0',
            timestamp: typeof TimeManager !== 'undefined' ? TimeManager.getFormattedTime() : '12:00'
        });
        if (this.chat.messages.length > this.chat.maxMessages) {
            this.chat.messages.shift();
        }
    },

    _submitChat() {
        const raw = this.chat.inputText.trim();
        if (!raw || raw === '/') {
            this.closeChat();
            return;
        }
        this._recordHistory(raw, this.chat.activeMode);
        if (raw.startsWith('/')) {
            this._handleSlashCommand(raw);
            this.closeChat();
            return;
        }
        const nick = this.playerState.name;
        const mode = this.chat.activeMode;
        if (mode === 'rp') this._addSystemMessage(nick + ' говорит: ' + raw, '#f8fafc');
        else if (mode === 'nrp') this._addSystemMessage('(( ' + nick + ': ' + raw + ' ))', '#94a3b8');
        else if (mode === 'radio') this._addSystemMessage('[R] ' + nick + ': ' + raw, '#38bdf8');
        else if (mode === 'dep') this._addSystemMessage('[D] ' + nick + ': ' + raw, '#fb923c');
        else if (mode === 'gov') this._addSystemMessage('[GOV] ' + nick + ': ' + raw, '#60a5fa');
        else if (mode === 'me') this._addSystemMessage('* ' + nick + ' ' + raw, '#f0abfc');
        else if (mode === 'do') {
            const f = raw.charAt(0).toUpperCase() + raw.slice(1);
            this._addSystemMessage(f + (/[.!?]$/.test(f) ? '' : '.') + ' | ' + nick, '#7dd3fc');
        } else if (mode === 'try') {
            const ok = Math.random() >= 0.5;
            this._addSystemMessage('* ' + nick + ' ' + raw + ' | ' + (ok ? 'Удачно' : 'Неудачно'), ok ? '#4ade80' : '#f87171');
        }
        this.closeChat();
    },

    _handleSlashCommand(rawCommand) {
        const parts = rawCommand.split(/\s+/);
        const cmd = parts[0].toLowerCase();
        const arg = parts[1];
        if (cmd === '/time' || cmd === '/weather') {
            this._addSystemMessage('[Сервер] ' + TimeManager.executeCommand(rawCommand), '#86efac');
            return;
        }
        if (cmd === '/wanted') {
            const val = Math.max(0, Math.min(10, parseInt(arg, 10) || 0));
            this.setWanted(val);
            this._addSystemMessage('[HUD] Уровень розыска установлен: ' + val + '/10', '#fca5a5');
            return;
        }
        if (cmd === '/hp') {
            const val = Math.max(0, Math.min(100, parseInt(arg, 10) || 0));
            this.setHp(val);
            this._addSystemMessage('[HUD] Здоровье установлено: ' + val, '#fda4af');
            return;
        }
        if (cmd === '/temp') {
            const val = Math.max(32, Math.min(42, parseFloat(String(arg || '36.6').replace(',', '.')) || 36.6));
            this.setBodyTemp(val);
            this._addSystemMessage('[HUD] Температура тела: ' + val.toFixed(1) + '°', '#7dd3fc');
            return;
        }
        if (cmd === '/money') {
            const val = Math.max(0, parseInt(arg, 10) || 0);
            this.setMoney(val);
            this._addSystemMessage('[HUD] Наличные: ' + this._formatNumber(val), '#fde047');
            return;
        }
        this._addSystemMessage('Неизвестная команда: ' + cmd, '#f87171');
    },

    setWanted(level) { this.playerState.wanted = Math.max(0, Math.min(10, Math.floor(level))); },
    setHp(value) { this.playerState.hp = Math.max(0, Math.min(100, Math.round(value))); },
    setBodyTemp(temp) { this.playerState.bodyTemp = Math.max(30, Math.min(43, Number(temp))); },
    setMoney(amount) { this.playerState.money = Math.max(0, Math.floor(amount)); },
    addMoney(delta) { this.setMoney(this.playerState.money + delta); },
    _formatNumber(num) { return String(Math.floor(num)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); },

    _hookRenderer() {
        const tryAttach = () => {
            if (typeof Renderer === 'undefined' || !Renderer.render) {
                setTimeout(tryAttach, 25);
                return;
            }
            const originalRender = Renderer.render.bind(Renderer);
            Renderer.render = (deltaTime) => {
                originalRender(deltaTime);
                if (Renderer.ctx) this.render(Renderer.ctx, deltaTime);
            };
        };
        tryAttach();
    },

    render(ctx, deltaTime) {
        const dt = Math.max(0, Math.min((deltaTime || 16) / 1000, 0.1));
        this.chat.cursorBlinkTimer += dt;
        ctx.save();
        this._renderTopRightHud(ctx);
        this._renderTopLeftChat(ctx);
        ctx.restore();
    },

    _renderTopRightHud(ctx) {
        const rightMargin = GameConfig.viewport.width - 28;
        const logoTopY = 44;
        ctx.save();
        ctx.font = '800 30px "Segoe UI", "Inter", "Roboto", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.shadowColor = 'rgba(0,0,0,0.65)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = '#ffffff';
        ctx.fillText('VLADIVOSTOK', rightMargin, logoTopY);

        this._drawSittingSeagullOnLogo(ctx, rightMargin - 7, logoTopY - 22);

        const subText = 'online  •  beta v0.1';
        ctx.font = 'italic 600 18px "Segoe UI", "Inter", "Roboto", Arial, sans-serif';
        const subW = ctx.measureText(subText).width;
        const blueGrad = ctx.createLinearGradient(rightMargin - Math.max(subW, 165), logoTopY + 6, rightMargin, logoTopY + 22);
        blueGrad.addColorStop(0, '#2563eb');
        blueGrad.addColorStop(0.5, '#38bdf8');
        blueGrad.addColorStop(1, '#67e8f9');
        ctx.fillStyle = blueGrad;
        ctx.fillText(subText, rightMargin - 2, logoTopY + 20);

        const cx = rightMargin - 22;
        const vx = cx - 32;
        const r = 20;

        const tempVal = this.playerState.bodyTemp;
        const tempProg = Math.max(0, Math.min(1, (tempVal - 34) / 6));
        const tempCol = tempVal >= 37.2 ? '#fb923c' : (tempVal <= 35.5 ? '#60a5fa' : '#38bdf8');
        this._drawHudValueText(ctx, tempVal.toFixed(1) + '°', vx, 109);
        this._drawCircularGauge(ctx, cx, 102, r, tempProg, tempCol, false, (g) => {
            g.strokeStyle = tempCol;
            g.fillStyle = tempCol;
            g.lineWidth = 1.9;
            g.lineCap = 'round';
            g.beginPath(); g.moveTo(0, -8.5); g.lineTo(0, 3.8); g.stroke();
            g.beginPath(); g.arc(0, 6.2, 3.3, 0, Math.PI * 2); g.fill();
        });

        const hpVal = this.playerState.hp;
        this._drawHudValueText(ctx, String(hpVal), vx, 163);
        this._drawCircularGauge(ctx, cx, 156, r, hpVal / 100, '#f43f5e', false, (g) => {
            g.fillStyle = '#f43f5e';
            g.beginPath();
            g.roundRect(-2.1, -6.5, 4.2, 13, 1.1);
            g.roundRect(-6.5, -2.1, 13, 4.2, 1.1);
            g.fill();
        });

        const wVal = this.playerState.wanted;
        const hasW = wVal >= 1;
        const wCol = hasW ? '#ff1e2d' : 'rgba(203,213,225,0.55)';
        this._drawHudValueText(ctx, wVal + '/10', vx, 217);
        this._drawCircularGauge(ctx, cx, 210, r, hasW ? Math.max(0.1, wVal / 10) : 0, '#ff1e2d', hasW, (g) => {
            if (hasW) { g.shadowColor = '#ff1e2d'; g.shadowBlur = 10; }
            g.strokeStyle = wCol;
            g.lineWidth = 1.9;
            g.beginPath(); g.arc(-5, 3, 4.1, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.arc(5, 3, 4.1, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.moveTo(-3, -0.8); g.quadraticCurveTo(0, -6, 3, -0.8); g.stroke();
        });

        const moneyText = this._formatNumber(this.playerState.money);
        ctx.font = '600 19px "Segoe UI", "Inter", "Roboto", Arial, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(moneyText, rightMargin - 2, 256);
        const mw = ctx.measureText(moneyText).width;
        ctx.save();
        ctx.translate(rightMargin - mw - 26, 243);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.roundRect(0, 2, 16, 11.5, 2.2); ctx.fill();
        ctx.fillStyle = 'rgba(18,22,28,0.85)';
        ctx.beginPath(); ctx.roundRect(10, 5.2, 6, 4.6, 1.2); ctx.fill();
        ctx.restore();
        ctx.restore();
    },

    _drawSittingSeagullOnLogo(ctx, anchorX, anchorY) {
        ctx.save();
        ctx.translate(anchorX, anchorY);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-2, -3.5); ctx.moveTo(1.5, 0); ctx.lineTo(1.5, -3.5); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-11, -5.5); ctx.quadraticCurveTo(-6, -8.5, 0, -8.5);
        ctx.quadraticCurveTo(3.5, -13.5, 6.5, -13); ctx.quadraticCurveTo(8.5, -12.5, 8.2, -10.5);
        ctx.lineTo(11.8, -9.8); ctx.lineTo(8, -8.6); ctx.quadraticCurveTo(6.8, -5, 2.5, -3.5);
        ctx.quadraticCurveTo(-3.5, -3, -11, -5.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(6.6, -11, 0.75, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },

    _drawHudValueText(ctx, text, x, y) {
        ctx.save();
        ctx.font = '600 19px "Segoe UI", "Inter", "Roboto", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.shadowColor = 'rgba(0,0,0,0.72)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(text, x, y);
        ctx.restore();
    },

    _drawCircularGauge(ctx, cx, cy, r, progress, strokeColor, neonGlow, drawIconFn) {
        ctx.save();
        if (neonGlow) {
            const p = 0.78 + 0.22 * Math.sin(performance.now() * 0.006);
            const halo = ctx.createRadialGradient(cx, cy, r * 0.75, cx, cy, r * 1.85);
            halo.addColorStop(0, 'rgba(255,24,42,' + (0.62 * p).toFixed(3) + ')');
            halo.addColorStop(1, 'rgba(255,10,24,0)');
            ctx.fillStyle = halo;
            ctx.beginPath(); ctx.arc(cx, cy, r * 1.85, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(15,18,24,0.42)';
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(148,163,184,0.28)';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        if (progress > 0.005) {
            ctx.save();
            if (neonGlow) { ctx.shadowColor = '#ff1e2d'; ctx.shadowBlur = 15; }
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(cx, cy, r, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * progress);
            ctx.stroke();
            ctx.restore();
        }
        ctx.translate(cx, cy);
        drawIconFn(ctx);
        ctx.restore();
    },

    _wrapChatLines(ctx, maxW, maxLines) {
        const res = [];
        for (let i = this.chat.messages.length - 1; i >= 0; i--) {
            const msg = this.chat.messages[i];
            const words = ('[' + msg.timestamp + '] ' + msg.text).split(' ');
            const lines = [];
            let cur = '';
            for (let w = 0; w < words.length; w++) {
                const cand = cur ? cur + ' ' + words[w] : words[w];
                if (ctx.measureText(cand).width <= maxW) cur = cand;
                else {
                    if (cur) lines.push({ text: cur, color: msg.color });
                    cur = words[w];
                }
            }
            if (cur) lines.push({ text: cur, color: msg.color });
            for (let l = lines.length - 1; l >= 0; l--) {
                res.unshift(lines[l]);
                if (res.length >= maxLines) return res;
            }
        }
        return res;
    },

    _renderTopLeftChat(ctx) {
        const isOpen = this.chat.isOpen;
        const bx = 18, by = 16, bw = 548, lh = 19;
        const vis = isOpen ? this.chat.visibleLinesOpen : this.chat.visibleLinesClosed;
        const hh = vis * lh + 12;
        ctx.save();
        if (isOpen) {
            const th = hh + 74;
            this._uiRects.chatArea = { x: bx, y: by, w: bw, h: th };
            ctx.fillStyle = 'rgba(10,13,19,0.72)';
            ctx.beginPath(); ctx.roundRect(bx, by, bw, th, 8); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.stroke();
        } else {
            this._uiRects.chatArea = { x: bx, y: by, w: bw, h: hh };
            ctx.fillStyle = 'rgba(8,10,15,0.10)';
            ctx.beginPath(); ctx.roundRect(bx, by, bw, hh, 6); ctx.fill();
        }
        ctx.font = '500 13px "Segoe UI", "Inter", "Roboto", Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const lines = this._wrapChatLines(ctx, bw - 24, vis);
        lines.forEach((l, idx) => {
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 3.5;
            ctx.fillStyle = l.color;
            ctx.fillText(l.text, bx + 12, by + 14 + idx * lh);
            ctx.restore();
        });
        if (isOpen) {
            const iy = by + hh + 4, iw = bw - 20, ih = 28, ix = bx + 10;
            ctx.fillStyle = 'rgba(6,8,12,0.78)';
            ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 5); ctx.fill();
            ctx.strokeStyle = 'rgba(56,189,248,0.5)'; ctx.stroke();

            const modeObj = this.chat.modes.find((m) => m.id === this.chat.activeMode) || this.chat.modes[0];
            ctx.font = '600 11.5px "Segoe UI", Arial, sans-serif';
            const badgeW = ctx.measureText(modeObj.label).width + 14;
            ctx.fillStyle = 'rgba(255,255,255,0.09)';
            ctx.beginPath(); ctx.roundRect(ix + 5, iy + 4, badgeW, ih - 8, 4); ctx.fill();
            ctx.fillStyle = modeObj.color;
            ctx.textAlign = 'center';
            ctx.fillText(modeObj.label, ix + 5 + badgeW * 0.5, iy + ih * 0.5);

            const tx = ix + badgeW + 14;
            ctx.font = '400 13px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#f8fafc';
            let clip = this.chat.inputText;
            while (ctx.measureText(clip).width > iw - badgeW - 26 && clip.length > 0) clip = clip.slice(1);
            ctx.fillText(clip, tx, iy + ih * 0.5);

            if (Math.floor(this.chat.cursorBlinkTimer * 2.2) % 2 === 0) {
                ctx.fillStyle = '#38bdf8';
                ctx.fillRect(tx + ctx.measureText(clip).width + 2, iy + 6, 1.6, ih - 12);
            }

            const my = iy + ih + 7, mh = 23;
            let cx = ix;
            this._uiRects.modeButtons = [];
            ctx.font = '600 11px "Segoe UI", Arial, sans-serif';
            this.chat.modes.forEach((m) => {
                const btnW = ctx.measureText(m.label).width + 12;
                const sel = m.id === this.chat.activeMode;
                this._uiRects.modeButtons.push({ id: m.id, x: cx, y: my, w: btnW, h: mh });
                ctx.fillStyle = sel ? 'rgba(45,168,255,0.3)' : 'rgba(18,22,30,0.72)';
                ctx.beginPath(); ctx.roundRect(cx, my, btnW, mh, 4); ctx.fill();
                ctx.strokeStyle = sel ? m.color : 'rgba(255,255,255,0.14)'; ctx.stroke();
                ctx.fillStyle = sel ? '#ffffff' : m.color;
                ctx.textAlign = 'center';
                ctx.fillText(m.label, cx + btnW * 0.5, my + mh * 0.5);
                cx += btnW + 4;
            });
        }
        ctx.restore();
    }
};

window.addEventListener('DOMContentLoaded', () => {
    HudManager.init();
});
