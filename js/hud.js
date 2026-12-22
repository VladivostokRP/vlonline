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
        if (this._initialized) {
            return;
        }
        this._initialized = true;

        this._addSystemMessage('Добро пожаловать на Vladivostok Online Beta v0.1');
        this._addSystemMessage('Нажмите Е или ЛКМ для чата, / для команд (/time, /weather, /wanted, /hp, /temp, /money)');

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
        input.style.position = 'fixed';
        input.style.left = '-9999px';
        input.style.top = '0';
        input.style.opacity = '0';
        input.style.pointerEvents = 'none';
        document.body.appendChild(input);
        this._hiddenInput = input;

        input.addEventListener('input', () => {
            if (!this.chat.isOpen) {
                return;
            }
            if (this.chat.activeMode === 'cmd' && !input.value.startsWith('/')) {
                input.value = '/' + input.value.replace(/^\/+/, '');
            }
            this.chat.inputText = input.value;
            this.chat.historyIndex = -1;
        });

        input.addEventListener('keydown', (e) => {
            if (!this.chat.isOpen) {
                return;
            }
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
        if (history.length === 0) {
            return;
        }

        if (direction < 0) {
            if (this.chat.historyIndex === -1) {
                this.chat.draftText = this.chat.inputText;
                this.chat.historyIndex = history.length - 1;
            } else if (this.chat.historyIndex > 0) {
                this.chat.historyIndex -= 1;
            }
        } else {
            if (this.chat.historyIndex === -1) {
                return;
            }
            if (this.chat.historyIndex < history.length - 1) {
                this.chat.historyIndex += 1;
            } else {
                this.chat.historyIndex = -1;
                this._applyHistoryEntry(this.chat.draftText, null);
                return;
            }
        }

        const entry = history[this.chat.historyIndex];
        if (entry) {
            this._applyHistoryEntry(entry.text, entry.mode);
        }
    },

    _applyHistoryEntry(text, mode) {
        if (mode) {
            this.chat.activeMode = mode;
        } else if (text.startsWith('/')) {
            this.chat.activeMode = 'cmd';
        } else if (this.chat.activeMode === 'cmd') {
            this.chat.activeMode = 'rp';
        }

        this.chat.inputText = text;
        if (this._hiddenInput) {
            this._hiddenInput.value = text;
            this._hiddenInput.focus();
            const len = text.length;
            this._hiddenInput.setSelectionRange(len, len);
        }
    },

    _recordHistory(text, mode) {
        const history = this.chat.sentHistory;
        const last = history.length > 0 ? history[history.length - 1] : null;
        if (!last || last.text !== text || last.mode !== mode) {
            history.push({ text: text, mode: mode });
            if (history.length > this.chat.maxHistory) {
                history.shift();
            }
        }
        this.chat.historyIndex = -1;
        this.chat.draftText = '';
    },

    _bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (this._isExternalInputFocused()) {
                return;
            }

            if (this.chat.isOpen) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    this.closeChat();
                }
                return;
            }

            const code = e.code;
            const key = e.key.toLowerCase();
            if (code === 'KeyT' || key === 't' || key === 'е') {
                e.preventDefault();
                this.openChat(false);
            } else if (e.key === '/' || code === 'Slash' || code === 'NumpadDivide') {
                e.preventDefault();
                this.openChat(true);
            }
        });

        const attachCanvasClick = () => {
            if (!Renderer || !Renderer.canvas) {
                setTimeout(attachCanvasClick, 30);
                return;
            }
            Renderer.canvas.addEventListener('mousedown', (e) => {
                if (e.button !== 0 || this._isExternalInputFocused()) {
                    return;
                }
                const rect = Renderer.canvas.getBoundingClientRect();
                const scaleX = GameConfig.viewport.width / rect.width;
                const scaleY = GameConfig.viewport.height / rect.height;
                const mx = (e.clientX - rect.left) * scaleX;
                const my = (e.clientY - rect.top) * scaleY;

                this._handleCanvasClick(mx, my);
            });
        };
        attachCanvasClick();
    },

    _handleCanvasClick(mx, my) {
        const area = this._uiRects.chatArea;
        const inChat = mx >= area.x && mx <= area.x + area.w && my >= area.y && my <= area.y + area.h;

        if (!this.chat.isOpen) {
            if (inChat) {
                this.openChat(false);
            }
            return;
        }

        for (let i = 0; i < this._uiRects.modeButtons.length; i++) {
            const btn = this._uiRects.modeButtons[i];
            if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
                this.setChatMode(btn.id);
                return;
            }
        }

        if (!inChat) {
            this.closeChat();
        } else if (this._hiddenInput) {
            this._hiddenInput.focus();
        }
    },

    openChat(asCommand) {
        if (this._isExternalInputFocused()) {
            return;
        }
        this.chat.isOpen = true;
        this.chat.cursorBlinkTimer = 0;
        this.chat.historyIndex = -1;
        this.chat.draftText = '';

        if (asCommand) {
            this.chat.activeMode = 'cmd';
            this.chat.inputText = '/';
        } else {
            if (this.chat.activeMode === 'cmd') {
                this.chat.activeMode = 'rp';
            }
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
            text: text,
            color: color || '#e2e8f0',
            timestamp: TimeManager ? TimeManager.getFormattedTime() : '12:00'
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

        if (mode === 'rp') {
            this._addSystemMessage(nick + ' говорит: ' + raw, '#f8fafc');
        } else if (mode === 'nrp') {
            this._addSystemMessage('(( ' + nick + ': ' + raw + ' ))', '#94a3b8');
        } else if (mode === 'radio') {
            this._addSystemMessage('[R] ' + nick + ': ' + raw, '#38bdf8');
        } else if (mode === 'dep') {
            this._addSystemMessage('[D] ' + nick + ': ' + raw, '#fb923c');
        } else if (mode === 'gov') {
            this._addSystemMessage('[GOV] ' + nick + ': ' + raw, '#60a5fa');
        } else if (mode === 'me') {
            this._addSystemMessage('* ' + nick + ' ' + raw, '#f0abfc');
        } else if (mode === 'do') {
            const formatted = raw.charAt(0).toUpperCase() + raw.slice(1);
            const dot = /[.!?]$/.test(formatted) ? '' : '.';
            this._addSystemMessage(formatted + dot + ' | ' + nick, '#7dd3fc');
        } else if (mode === 'try') {
            const success = Math.random() >= 0.5;
            const verdict = success ? 'Удачно' : 'Неудачно';
            const verdictColor = success ? '#4ade80' : '#f87171';
            this._addSystemMessage('* ' + nick + ' ' + raw + ' | ' + verdict, verdictColor);
        }

        this.closeChat();
    },

    _handleSlashCommand(rawCommand) {
        const parts = rawCommand.split(/\s+/);
        const cmd = parts[0].toLowerCase();
        const arg = parts[1];

        if (cmd === '/time' || cmd === '/weather') {
            const reply = TimeManager.executeCommand(rawCommand);
            this._addSystemMessage('[Сервер] ' + reply, '#86efac');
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
            const val = Math.max(32.0, Math.min(42.0, parseFloat(String(arg || '36.6').replace(',', '.')) || 36.6));
            this.setBodyTemp(val);
            this._addSystemMessage('[HUD] Температура тела установлена: ' + val.toFixed(1) + '°', '#7dd3fc');
            return;
        }

        if (cmd === '/money') {
            const val = Math.max(0, parseInt(arg, 10) || 0);
            this.setMoney(val);
            this._addSystemMessage('[HUD] Наличные обновлены: ' + this._formatNumber(val), '#fde047');
            return;
        }

        this._addSystemMessage('Неизвестная команда: ' + cmd, '#f87171');
    },

    setWanted(level) {
        this.playerState.wanted = Math.max(0, Math.min(this.playerState.maxWanted, Math.floor(level)));
    },

    setHp(value) {
        this.playerState.hp = Math.max(0, Math.min(this.playerState.maxHp, Math.round(value)));
    },

    setBodyTemp(temp) {
        this.playerState.bodyTemp = Math.max(30.0, Math.min(43.0, Number(temp)));
    },

    setMoney(amount) {
        this.playerState.money = Math.max(0, Math.floor(amount));
    },

    addMoney(delta) {
        this.setMoney(this.playerState.money + delta);
    },

    _formatNumber(num) {
        return String(Math.floor(num)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    },

    _hookRenderer() {
        const tryAttach = () => {
            if (typeof Renderer === 'undefined' || !Renderer.render) {
                setTimeout(tryAttach, 25);
                return;
            }
            const originalRender = Renderer.render.bind(Renderer);
            Renderer.render = (deltaTime) => {
                originalRender(deltaTime);
                if (Renderer.ctx) {
                    this.render(Renderer.ctx, deltaTime);
                }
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
        ctx.textBaseline = 'alphabetic';

        const titleText = 'VLADIVOSTOK';

        ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(titleText, rightMargin, logoTopY);

        this._drawSittingSeagullOnLogo(ctx, rightMargin - 7, logoTopY - 22);

        const subText = 'online  •  beta v0.1';
        ctx.font = 'italic 600 18px "Segoe UI", "Inter", "Roboto", Arial, sans-serif';
        const subMetrics = ctx.measureText(subText);
        const subWidth = subMetrics.width;

        const gradX1 = rightMargin - Math.max(subWidth, 165);
        const gradX2 = rightMargin;
        const blueGrad = ctx.createLinearGradient(gradX1, logoTopY + 6, gradX2, logoTopY + 22);
        blueGrad.addColorStop(0.0, '#2563eb');
        blueGrad.addColorStop(0.5, '#38bdf8');
        blueGrad.addColorStop(1.0, '#67e8f9');

        ctx.fillStyle = blueGrad;
        ctx.fillText(subText, rightMargin - 2, logoTopY + 20);

        const circleCenterX = rightMargin - 22;
        const valueRightX = circleCenterX - 32;
        const circleRadius = 20;

        const tempY = 102;
        const tempVal = this.playerState.bodyTemp;
        const tempProgress = Math.max(0, Math.min(1, (tempVal - 34.0) / 6.0));
        let tempColor = '#38bdf8';
        if (tempVal >= 37.2) {
            tempColor = '#fb923c';
        } else if (tempVal <= 35.5) {
            tempColor = '#60a5fa';
        }

        this._drawHudValueText(ctx, tempVal.toFixed(1) + '°', valueRightX, tempY + 7);
        this._drawCircularGauge(ctx, circleCenterX, tempY, circleRadius, tempProgress, tempColor, false, (gctx) => {
            this._drawThermometerIcon(gctx, tempColor);
        });

        const hpY = 156;
        const hpVal = this.playerState.hp;
        const hpProgress = Math.max(0, Math.min(1, hpVal / this.playerState.maxHp));
        const hpColor = '#f43f5e';

        this._drawHudValueText(ctx, String(hpVal), valueRightX, hpY + 7);
        this._drawCircularGauge(ctx, circleCenterX, hpY, circleRadius, hpProgress, hpColor, false, (gctx) => {
            this._drawHealthCrossIcon(gctx, hpColor);
        });

        const wantedY = 210;
        const wantedVal = this.playerState.wanted;
        const hasWanted = wantedVal >= 1;
        const wantedProgress = hasWanted ? Math.max(0.1, wantedVal / this.playerState.maxWanted) : 0;
        const wantedStrokeColor = '#ff1e2d';
        const wantedIconColor = hasWanted ? '#ff1e2d' : 'rgba(203, 213, 225, 0.55)';

        this._drawHudValueText(ctx, wantedVal + '/10', valueRightX, wantedY + 7);
        this._drawCircularGauge(ctx, circleCenterX, wantedY, circleRadius, wantedProgress, wantedStrokeColor, hasWanted, (gctx) => {
            this._drawHandcuffsIcon(gctx, wantedIconColor, hasWanted);
        });

        const moneyY = 256;
        const moneyText = this._formatNumber(this.playerState.money);
        ctx.font = '600 19px "Segoe UI", "Inter", "Roboto", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(moneyText, rightMargin - 2, moneyY);

        const moneyWidth = ctx.measureText(moneyText).width;
        this._drawWalletIcon(ctx, rightMargin - moneyWidth - 26, moneyY - 13);

        ctx.restore();
    },

    _drawSittingSeagullOnLogo(ctx, anchorX, anchorY) {
        ctx.save();
        ctx.translate(anchorX, anchorY);

        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 1;

        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.lineTo(-2, -3.5);
        ctx.moveTo(1.5, 0);
        ctx.lineTo(1.5, -3.5);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-11, -5.5);
        ctx.quadraticCurveTo(-6, -8.5, 0, -8.5);
        ctx.quadraticCurveTo(3.5, -13.5, 6.5, -13.0);
        ctx.quadraticCurveTo(8.5, -12.5, 8.2, -10.5);
        ctx.lineTo(11.8, -9.8);
        ctx.lineTo(8.0, -8.6);
        ctx.quadraticCurveTo(6.8, -5.0, 2.5, -3.5);
        ctx.quadraticCurveTo(-3.5, -3.0, -11, -5.5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.moveTo(-9.5, -5.8);
        ctx.quadraticCurveTo(-3.0, -7.8, 3.0, -6.2);
        ctx.quadraticCurveTo(-2.5, -4.5, -9.5, -5.8);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(6.6, -11.0, 0.75, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    },

    _drawHudValueText(ctx, text, x, y) {
        ctx.save();
        ctx.font = '600 19px "Segoe UI", "Inter", "Roboto", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(text, x, y);
        ctx.restore();
    },

    _drawCircularGauge(ctx, cx, cy, r, progress, strokeColor, neonGlow, drawIconFn) {
        ctx.save();

        if (neonGlow) {
            const pulse = 0.78 + 0.22 * Math.sin(performance.now() * 0.006);
            const outerHalo = ctx.createRadialGradient(cx, cy, r * 0.75, cx, cy, r * 1.85);
            outerHalo.addColorStop(0, 'rgba(255, 24, 42, ' + (0.62 * pulse).toFixed(3) + ')');
            outerHalo.addColorStop(0.55, 'rgba(255, 16, 32, ' + (0.28 * pulse).toFixed(3) + ')');
            outerHalo.addColorStop(1, 'rgba(255, 10, 24, 0)');
            ctx.fillStyle = outerHalo;
            ctx.beginPath();
            ctx.arc(cx, cy, r * 1.85, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = 'rgba(15, 18, 24, 0.42)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        if (progress > 0.005) {
            ctx.save();
            if (neonGlow) {
                ctx.shadowColor = '#ff1e2d';
                ctx.shadowBlur = 15;
            } else {
                ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
                ctx.shadowBlur = 3;
            }
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 3.0;
            ctx.lineCap = 'round';
            ctx.beginPath();
            const startAngle = -Math.PI * 0.5;
            const endAngle = startAngle + Math.PI * 2 * progress;
            ctx.arc(cx, cy, r, startAngle, endAngle);
            ctx.stroke();
            ctx.restore();
        }

        ctx.translate(cx, cy);
        drawIconFn(ctx);

        ctx.restore();
    },

    _drawThermometerIcon(ctx, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 1.9;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(0, -8.5);
        ctx.lineTo(0, 3.8);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 6.2, 3.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(2.8, -5.8);
        ctx.lineTo(5.0, -5.8);
        ctx.moveTo(2.8, -2.0);
        ctx.lineTo(5.0, -2.0);
        ctx.moveTo(2.8, 1.8);
        ctx.lineTo(5.0, 1.8);
        ctx.stroke();

        ctx.restore();
    },

    _drawHealthCrossIcon(ctx, color) {
        ctx.save();
        ctx.fillStyle = color;
        const armLen = 13;
        const armThick = 4.2;
        ctx.beginPath();
        ctx.roundRect(-armThick * 0.5, -armLen * 0.5, armThick, armLen, 1.1);
        ctx.roundRect(-armLen * 0.5, -armThick * 0.5, armLen, armThick, 1.1);
        ctx.fill();
        ctx.restore();
    },

    _drawHandcuffsIcon(ctx, color, neonGlow) {
        ctx.save();
        if (neonGlow) {
            ctx.shadowColor = '#ff1e2d';
            ctx.shadowBlur = 10;
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.9;

        ctx.beginPath();
        ctx.arc(-5.0, 3.0, 4.1, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(5.0, 3.0, 4.1, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-3.0, -0.8);
        ctx.quadraticCurveTo(0, -6.0, 3.0, -0.8);
        ctx.stroke();

        ctx.restore();
    },

    _drawWalletIcon(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetY = 1.5;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(0, 2, 16, 11.5, 2.2);
        ctx.fill();

        ctx.fillStyle = 'rgba(18, 22, 28, 0.85)';
        ctx.beginPath();
        ctx.roundRect(10, 5.2, 6, 4.6, 1.2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(12.2, 7.5, 0.95, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    },

    _wrapChatLines(ctx, maxTextWidth, maxVisualLines) {
        const resultLines = [];
        const msgs = this.chat.messages;

        for (let i = msgs.length - 1; i >= 0; i--) {
            const msg = msgs[i];
            const fullText = '[' + msg.timestamp + '] ' + msg.text;
            const words = fullText.split(' ');
            const msgLines = [];
            let currentLine = '';

            for (let w = 0; w < words.length; w++) {
                const word = words[w];
                const candidate = currentLine ? currentLine + ' ' + word : word;

                if (ctx.measureText(candidate).width <= maxTextWidth) {
                    currentLine = candidate;
                } else {
                    if (currentLine) {
                        msgLines.push({ text: currentLine, color: msg.color });
                        currentLine = '';
                    }
                    if (ctx.measureText(word).width <= maxTextWidth) {
                        currentLine = word;
                    } else {
                        let chunk = '';
                        for (let c = 0; c < word.length; c++) {
                            const nextChunk = chunk + word[c];
                            if (ctx.measureText(nextChunk).width > maxTextWidth && chunk.length > 0) {
                                msgLines.push({ text: chunk, color: msg.color });
                                chunk = word[c];
                            } else {
                                chunk = nextChunk;
                            }
                        }
                        currentLine = chunk;
                    }
                }
            }

            if (currentLine) {
                msgLines.push({ text: currentLine, color: msg.color });
            }

            for (let l = msgLines.length - 1; l >= 0; l--) {
                resultLines.unshift(msgLines[l]);
                if (resultLines.length >= maxVisualLines) {
                    return resultLines;
                }
            }
        }

        return resultLines;
    },

    _renderTopLeftChat(ctx) {
        const isOpen = this.chat.isOpen;
        const boxX = 18;
        const boxY = 16;
        const boxW = 548;
        const lineHeight = 19;
        const visibleCount = isOpen ? this.chat.visibleLinesOpen : this.chat.visibleLinesClosed;
        const historyHeight = visibleCount * lineHeight + 12;

        ctx.save();

        if (isOpen) {
            const totalHeight = historyHeight + 74;
            this._uiRects.chatArea = { x: boxX, y: boxY, w: boxW, h: totalHeight };

            const bgGrad = ctx.createLinearGradient(boxX, boxY, boxX, boxY + totalHeight);
            bgGrad.addColorStop(0, 'rgba(10, 13, 19, 0.64)');
            bgGrad.addColorStop(1, 'rgba(10, 13, 19, 0.78)');
            ctx.fillStyle = bgGrad;
            ctx.beginPath();
            ctx.roundRect(boxX, boxY, boxW, totalHeight, 8);
            ctx.fill();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
            ctx.lineWidth = 1;
            ctx.stroke();
        } else {
            this._uiRects.chatArea = { x: boxX, y: boxY, w: boxW, h: historyHeight };

            ctx.fillStyle = 'rgba(8, 10, 15, 0.10)';
            ctx.beginPath();
            ctx.roundRect(boxX, boxY, boxW, historyHeight, 6);
            ctx.fill();
        }

        ctx.font = '500 13px "Segoe UI", "Inter", "Roboto", Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';

        const maxTextWidth = boxW - 24;
        const wrappedLines = this._wrapChatLines(ctx, maxTextWidth, visibleCount);

        wrappedLines.forEach((lineObj, idx) => {
            const rowY = boxY + 14 + idx * lineHeight;
            ctx.save();
            ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
            ctx.shadowBlur = 3.5;
            ctx.shadowOffsetX = 1;
            ctx.shadowOffsetY = 1;
            ctx.fillStyle = isOpen ? lineObj.color : this._applyAlphaToHex(lineObj.color, 0.84);
            ctx.fillText(lineObj.text, boxX + 12, rowY);
            ctx.restore();
        });

        if (isOpen) {
            const inputY = boxY + historyHeight + 4;
            const inputW = boxW - 20;
            const inputH = 28;
            const inputX = boxX + 10;
            this._uiRects.inputBox = { x: inputX, y: inputY, w: inputW, h: inputH };

            ctx.fillStyle = 'rgba(6, 8, 12, 0.74)';
            ctx.beginPath();
            ctx.roundRect(inputX, inputY, inputW, inputH, 5);
            ctx.fill();

            ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
            ctx.lineWidth = 1.1;
            ctx.stroke();

            const activeModeObj = this.chat.modes.find((m) => m.id === this.chat.activeMode) || this.chat.modes[0];
            ctx.font = '600 11.5px "Segoe UI", "Inter", Arial, sans-serif';
            const badgeText = activeModeObj.label;
            const badgeW = ctx.measureText(badgeText).width + 14;

            ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
            ctx.beginPath();
            ctx.roundRect(inputX + 5, inputY + 4, badgeW, inputH - 8, 4);
            ctx.fill();

            ctx.fillStyle = activeModeObj.color;
            ctx.textAlign = 'center';
            ctx.fillText(badgeText, inputX + 5 + badgeW * 0.5, inputY + inputH * 0.5 + 0.5);

            const textStartX = inputX + badgeW + 14;
            ctx.font = '400 13px "Segoe UI", "Inter", Arial, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#f8fafc';

            const displayStr = this.chat.inputText;
            const maxInputW = inputW - badgeW - 26;
            let clippedStr = displayStr;
            while (ctx.measureText(clippedStr).width > maxInputW && clippedStr.length > 0) {
                clippedStr = clippedStr.slice(1);
            }
            ctx.fillText(clippedStr, textStartX, inputY + inputH * 0.5 + 0.5);

            const showCaret = Math.floor(this.chat.cursorBlinkTimer * 2.2) % 2 === 0;
            if (showCaret) {
                const caretX = textStartX + ctx.measureText(clippedStr).width + 2;
                ctx.fillStyle = '#38bdf8';
                ctx.fillRect(caretX, inputY + 6, 1.6, inputH - 12);
            }

            const modesY = inputY + inputH + 7;
            const modesH = 23;
            let cursorX = inputX;
            this._uiRects.modeButtons = [];

            ctx.font = '600 11px "Segoe UI", "Inter", Arial, sans-serif';
            this.chat.modes.forEach((m) => {
                const btnW = ctx.measureText(m.label).width + 12;
                const selected = m.id === this.chat.activeMode;

                this._uiRects.modeButtons.push({
                    id: m.id,
                    x: cursorX,
                    y: modesY,
                    w: btnW,
                    h: modesH
                });

                ctx.fillStyle = selected ? 'rgba(45, 168, 255, 0.30)' : 'rgba(18, 22, 30, 0.72)';
                ctx.beginPath();
                ctx.roundRect(cursorX, modesY, btnW, modesH, 4);
                ctx.fill();

                ctx.strokeStyle = selected ? m.color : 'rgba(255, 255, 255, 0.14)';
                ctx.lineWidth = selected ? 1.1 : 0.8;
                ctx.stroke();

                ctx.fillStyle = selected ? '#ffffff' : m.color;
                ctx.textAlign = 'center';
                ctx.fillText(m.label, cursorX + btnW * 0.5, modesY + modesH * 0.5 + 0.5);

                cursorX += btnW + 4;
            });
        }

        ctx.restore();
    },

    _applyAlphaToHex(hex, alpha) {
        if (!hex || !hex.startsWith('#') || hex.length !== 7) {
            return hex;
        }
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
    }
};

window.addEventListener('DOMContentLoaded', () => {
    HudManager.init();
});
