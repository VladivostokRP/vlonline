(function () {
  'use strict';

  VL.registerModule('hud_chat_upgrade', function (VL) {
    const upgStyle = document.createElement('style');
    upgStyle.textContent = `
      .vl-circles-row {
        display: flex; align-items: flex-start; gap: 10px; margin-top: 2px;
      }
      .vl-stat-node {
        display: flex; flex-direction: column; align-items: center; gap: 3px;
      }
      .vl-stat-circle {
        position: relative; width: 44px; height: 44px; border-radius: 50%;
        background: rgba(15, 23, 42, 0.78); border: 1px solid rgba(255, 255, 255, 0.14);
        backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
      }
      .vl-stat-num {
        font-size: 11px; font-weight: 800; color: #f8fafc;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9); font-variant-numeric: tabular-nums;
      }
      /* Выравниваем существующий кружок розыска по высоте с остальными кругами */
      #vl-wanted-wrap { align-items: flex-start; }
      #vl-wanted-wrap .vl-wanted-text { margin-top: 13px; }
      #vl-wanted-wrap .vl-wanted-circle { width: 44px; height: 44px; }
      #vl-wanted-wrap .vl-wanted-circle svg:first-child { width: 44px; height: 44px; }
    `;
    document.head.appendChild(upgStyle);
    const vitalsRow = document.querySelector('.vl-vitals-row');
    const oldBarsCol = document.querySelector('.vl-bars-col');
    const wantedWrap = document.getElementById('vl-wanted-wrap');

    const STAT_CIRCUMFERENCE = 2 * Math.PI * 18; // ~113.10

    if (vitalsRow && oldBarsCol) {
      oldBarsCol.style.display = 'none';

      // Добавляем числовую подпись под кружок розыска для симметрии ряда
      if (wantedWrap) {
        const wantedCircle = wantedWrap.querySelector('.vl-wanted-circle');
        if (wantedCircle) {
          const wantedCol = document.createElement('div');
          wantedCol.className = 'vl-stat-node';
          wantedCircle.parentNode.insertBefore(wantedCol, wantedCircle);
          wantedCol.appendChild(wantedCircle);
          const wSub = document.createElement('span');
          wSub.className = 'vl-stat-num';
          wSub.id = 'vl-sub-wanted';
          wSub.textContent = '0';
          wantedCol.appendChild(wSub);
        }
      }

      const circlesRow = document.createElement('div');
      circlesRow.className = 'vl-circles-row';
      circlesRow.innerHTML = `
        <!-- Броня (показывается, когда > 0) -->
        <div id="vl-node-armor" class="vl-stat-node" style="display:none;">
          <div class="vl-stat-circle" style="box-shadow:0 0 12px rgba(59,130,246,0.35);">
            <svg width="44" height="44" viewBox="0 0 44 44" style="position:absolute;inset:0;transform:rotate(-90deg);">
              <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="3.2"/>
              <circle id="vl-ring-armor" cx="22" cy="22" r="18" fill="none" stroke="#3b82f6" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${STAT_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="0" style="transition:stroke-dashoffset 0.25s ease;"/>
            </svg>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="position:relative;z-index:2;">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <span id="vl-num-armor" class="vl-stat-num">0</span>
        </div>

        <!-- Здоровье -->
        <div class="vl-stat-node">
          <div class="vl-stat-circle" style="box-shadow:0 0 12px rgba(239,68,68,0.35);">
            <svg width="44" height="44" viewBox="0 0 44 44" style="position:absolute;inset:0;transform:rotate(-90deg);">
              <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="3.2"/>
              <circle id="vl-ring-hp" cx="22" cy="22" r="18" fill="none" stroke="#ef4444" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${STAT_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="0" style="transition:stroke-dashoffset 0.25s ease;"/>
            </svg>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="position:relative;z-index:2;">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </div>
          <span id="vl-num-hp" class="vl-stat-num">100</span>
        </div>

        <!-- Сытость -->
        <div class="vl-stat-node">
          <div class="vl-stat-circle" style="box-shadow:0 0 12px rgba(245,158,11,0.35);">
            <svg width="44" height="44" viewBox="0 0 44 44" style="position:absolute;inset:0;transform:rotate(-90deg);">
              <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="3.2"/>
              <circle id="vl-ring-hunger" cx="22" cy="22" r="18" fill="none" stroke="#f59e0b" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${STAT_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="0" style="transition:stroke-dashoffset 0.25s ease;"/>
            </svg>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="position:relative;z-index:2;">
              <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>
            </svg>
          </div>
          <span id="vl-num-hunger" class="vl-stat-num">100</span>
        </div>

        <!-- Бодрость -->
        <div class="vl-stat-node">
          <div class="vl-stat-circle" style="box-shadow:0 0 12px rgba(56,189,248,0.35);">
            <svg width="44" height="44" viewBox="0 0 44 44" style="position:absolute;inset:0;transform:rotate(-90deg);">
              <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="3.2"/>
              <circle id="vl-ring-vigour" cx="22" cy="22" r="18" fill="none" stroke="#38bdf8" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${STAT_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="0" style="transition:stroke-dashoffset 0.25s ease;"/>
            </svg>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="position:relative;z-index:2;">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
          </div>
          <span id="vl-num-vigour" class="vl-stat-num">100</span>
        </div>
      `;
      vitalsRow.appendChild(circlesRow);
    }

    // Обновление значений круговых диаграмм каждый кадр
    VL.registerLayer('ui', () => {
      const p = VL.player;
      const setRing = (ringId, numId, val) => {
        const ring = document.getElementById(ringId);
        const num = document.getElementById(numId);
        const clamped = Math.max(0, Math.min(100, val));
        if (ring) ring.style.strokeDashoffset = (STAT_CIRCUMFERENCE * (1 - clamped / 100)).toFixed(2);
        if (num) num.textContent = Math.round(clamped);
      };

      setRing('vl-ring-hp', 'vl-num-hp', p.hp);
      setRing('vl-ring-hunger', 'vl-num-hunger', p.hunger);
      setRing('vl-ring-vigour', 'vl-num-vigour', p.vigour);

      const armorNode = document.getElementById('vl-node-armor');
      if (armorNode) {
        if (p.armor > 0) {
          armorNode.style.display = 'flex';
          setRing('vl-ring-armor', 'vl-num-armor', p.armor);
        } else {
          armorNode.style.display = 'none';
        }
      }

      const wSub = document.getElementById('vl-sub-wanted');
      if (wSub) wSub.textContent = String(p.wanted || 0);
    }, 60);
    const chatContainer = document.querySelector('.vl-chat-container');
    const chatMain = document.getElementById('vl-chat-main');
    const chatMessages = document.getElementById('vl-chat-messages');
    const chatField = document.getElementById('vl-chat-field');
    const settingsPanel = document.getElementById('vl-chat-settings');

    // Настройки автозакрытия поля ввода при бездействии
    let inputAutoCloseEnabled = true;
    let inputAutoCloseSec = 12;
    let lastTypingTime = performance.now();

    try {
      const savedUpg = JSON.parse(localStorage.getItem('vl_chat_upg_settings'));
      if (savedUpg) {
        if (typeof savedUpg.inputAutoCloseEnabled === 'boolean') inputAutoCloseEnabled = savedUpg.inputAutoCloseEnabled;
        if (typeof savedUpg.inputAutoCloseSec === 'number') inputAutoCloseSec = savedUpg.inputAutoCloseSec;
      }
    } catch (_) {}

    function saveUpgSettings() {
      try {
        localStorage.setItem('vl_chat_upg_settings', JSON.stringify({ inputAutoCloseEnabled, inputAutoCloseSec }));
      } catch (_) {}
    }

    // Добавляем пункты автозакрытия ввода в панель настроек чата
    if (settingsPanel) {
      const lastGroup = settingsPanel.lastElementChild;
      if (lastGroup) {
        const row1 = document.createElement('label');
        row1.className = 'vl-set-row';
        row1.innerHTML = `<span>Закрывать ввод при простое</span><input type="checkbox" id="vl-set-autoclose-en" ${inputAutoCloseEnabled ? 'checked' : ''}>`;

        const row2 = document.createElement('label');
        row2.className = 'vl-set-row';
        row2.innerHTML = `<span>Таймер ввода: <b id="lbl-autoclose-sec">${inputAutoCloseSec}</b>с</span><input type="range" id="vl-set-autoclose-sec" min="4" max="60" value="${inputAutoCloseSec}">`;

        lastGroup.appendChild(row1);
        lastGroup.appendChild(row2);

        row1.querySelector('input').addEventListener('change', (e) => {
          inputAutoCloseEnabled = e.target.checked;
          saveUpgSettings();
        });
        row2.querySelector('input').addEventListener('input', (e) => {
          inputAutoCloseSec = Number(e.target.value);
          document.getElementById('lbl-autoclose-sec').textContent = inputAutoCloseSec;
          saveUpgSettings();
        });
      }
    }

    function forceCloseChat() {
      if (!VL.state.chatOpen) return;
      VL.state.chatOpen = false;
      if (chatMain) chatMain.classList.remove('active');
      if (settingsPanel) settingsPanel.classList.remove('open');
      if (chatField) chatField.blur();
    }

    // 1. Выход из чата кликом курсора мимо области чата и настроек
    window.addEventListener('pointerdown', (e) => {
      if (!VL.state.chatOpen) return;
      if (chatContainer && !chatContainer.contains(e.target)) {
        forceCloseChat();
      }
    });

    // 2. Перемотка сообщений колёсиком мыши (скроллом) в любое время
    if (chatMessages) {
      chatMessages.addEventListener('wheel', (e) => {
        e.stopPropagation();
        chatMessages.scrollTop += e.deltaY * 0.65;
        lastTypingTime = performance.now();
      }, { passive: true });
    }

    // 3. История отправленных сообщений по стрелкам Вверх / Вниз + стрелки Влево / Вправо для текста
    const sentHistory = [];
    let historyIndex = -1;
    let draftBuffer = '';

    if (chatField) {
      chatField.addEventListener('input', () => {
        lastTypingTime = performance.now();
        historyIndex = -1;
      });

      chatField.addEventListener('focus', () => {
        lastTypingTime = performance.now();
        historyIndex = -1;
      });

      chatField.addEventListener('keydown', (e) => {
        lastTypingTime = performance.now();
        if (e.code === 'Enter') {
          const val = chatField.value.trim();
          if (val && sentHistory[sentHistory.length - 1] !== val) {
            sentHistory.push(val);
            if (sentHistory.length > 40) sentHistory.shift();
          }
          historyIndex = -1;
          draftBuffer = '';
        } else if (e.code === 'ArrowUp') {
          if (!sentHistory.length) return;
          e.preventDefault();
          if (historyIndex === -1) {
            draftBuffer = chatField.value;
            historyIndex = sentHistory.length - 1;
          } else if (historyIndex > 0) {
            historyIndex--;
          }
          chatField.value = sentHistory[historyIndex];
          chatField.setSelectionRange(chatField.value.length, chatField.value.length);
        } else if (e.code === 'ArrowDown') {
          if (historyIndex === -1) return;
          e.preventDefault();
          if (historyIndex < sentHistory.length - 1) {
            historyIndex++;
            chatField.value = sentHistory[historyIndex];
          } else {
            historyIndex = -1;
            chatField.value = draftBuffer;
          }
          chatField.setSelectionRange(chatField.value.length, chatField.value.length);
        }
        // ArrowLeft и ArrowRight не перехватываются — свободно двигают каретку по тексту
      }, true);
    }

    // 4. Автозакрытие поля ввода чата по истечении времени бездействия
    VL.on('update', () => {
      if (VL.state.chatOpen && inputAutoCloseEnabled) {
        const idleSec = (performance.now() - lastTypingTime) / 1000;
        if (idleSec >= inputAutoCloseSec) {
          forceCloseChat();
        }
      }
    });
    // Параметры вертикальной физики прыжка для персонажа
    Object.assign(VL.player, {
      vz: 0,
      isGrounded: true,
      jumpAnimBlend: 0
    });

    VL.animRegistry.jump = { speed: 6.0, loop: false };

    function triggerJump() {
      const p = VL.player;
      if (!p.isGrounded || VL.isInputBlocked()) return;
      if (p.crouching) {
        p.crouching = false;
        return;
      }
      if (p.stamina < 6) return;
      p.stamina = Math.max(0, p.stamina - 8);
      p.vigour = Math.max(0, p.vigour - 0.35);
      p.vz = 330;
      p.isGrounded = false;
      p.anim = 'jump';
      p.animTime = 0;
    }

    VL.on('input:keydown', (e) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        triggerJump();
      }
    });

    // Добавляем кнопку ПРЫЖОК в мобильное управление
    const actBtn = document.getElementById('vl-btn-act');
    if (actBtn && actBtn.parentElement) {
      const jumpBtn = document.createElement('button');
      jumpBtn.id = 'vl-btn-jump';
      jumpBtn.className = 'interactive';
      jumpBtn.textContent = 'ПРЫЖОК';
      jumpBtn.style.cssText = 'width:56px;height:56px;border-radius:50%;border:1.5px solid rgba(255,255,255,0.24);background:rgba(15,23,42,0.75);color:#fff;font-weight:700;font-size:10px;';
      jumpBtn.addEventListener('pointerdown', () => triggerJump());
      actBtn.parentElement.insertBefore(jumpBtn, actBtn);
    }

    // Обновляем список пилюль подсказок справа от радара (добавляем SPACE -> Прыжок)
    if (VL.controlHintsContexts && VL.controlHintsContexts.foot) {
      const hasSpace = VL.controlHintsContexts.foot.some(h => h.key === 'SPACE');
      if (!hasSpace) {
        VL.controlHintsContexts.foot.splice(3, 0, { key: 'SPACE', desc: 'Прыжок' });
        if (typeof VL.setControlHintsContext === 'function') {
          VL.setControlHintsContext('foot');
        }
      }
    }

    // Расчёт вертикальной физики прыжка по оси Z
    VL.on('update', (dt) => {
      const p = VL.player;
      if (!p.isGrounded || p.z > 0) {
        p.z += p.vz * dt;
        p.vz -= 980 * dt; // Гравитация
        if (p.z <= 0) {
          p.z = 0;
          p.vz = 0;
          p.isGrounded = true;
        }
      }
      const targetBlend = p.isGrounded ? 0 : 1;
      p.jumpAnimBlend += (targetBlend - p.jumpAnimBlend) * Math.min(1, dt * 14);
    });
    // Оборачиваем VL.drawCharacter для красивой скелетной анимации в полёте
    const origDrawCharacter = VL.drawCharacter;
    if (typeof origDrawCharacter === 'function') {
      VL.drawCharacter = function (c, p) {
        if (!p || p.z <= 0.5) {
          origDrawCharacter(c, p);
          return;
        }

        const scrGround = VL.worldToScreen(p.x, p.y, 0);
        const scrAir = VL.worldToScreen(p.x, p.y, p.z);
        const s = scrAir.scale * 1.18;
        const isSide = p.facing === 'left' || p.facing === 'right';
        const dirSign = p.facing === 'left' ? -1 : 1;
        const airFactor = Math.min(1, p.z / 55);

        // 1. Тень остаётся строго на земле (Y=0) и плавно уменьшается при взлёте
        c.save();
        c.translate(scrGround.x, scrGround.y);
        c.scale(s, s);
        const shadowW = Math.max(11, 22 - airFactor * 9);
        const shadowAlpha = Math.max(0.2, 0.52 - airFactor * 0.28);
        const shadowGrad = c.createRadialGradient(0, 0, 2, 0, 0, shadowW);
        shadowGrad.addColorStop(0, `rgba(5, 8, 14, ${shadowAlpha.toFixed(2)})`);
        shadowGrad.addColorStop(1, 'rgba(5, 8, 14, 0)');
        c.fillStyle = shadowGrad;
        c.beginPath();
        c.ellipse(0, 2, shadowW, Math.max(4, 8.5 - airFactor * 3.5), 0, 0, Math.PI * 2);
        c.fill();
        c.restore();

        // 2. Тело персонажа в воздухе с группировкой ног и взмахом рук
        c.save();
        c.translate(scrAir.x, scrAir.y);
        c.scale(s, s);

        const tuck = airFactor * 8; // Поджатие коленей в прыжке
        const hipY = -36 + tuck * 0.4;
        const shoulderY = -66 + tuck * 0.25;
        const leanX = isSide ? dirSign * 4 : 0;

        // Ноги в широких джинсах бэгги (поджаты в воздухе)
        const legSpread = isSide ? 6 * dirSign : 7;
        const footY = -tuck;

        // Обувь
        c.fillStyle = '#111827';
        if (isSide) {
          c.beginPath();
          c.roundRect(legSpread - 7, footY - 4, 16, 7, 3);
          c.roundRect(-legSpread - 7, footY - 2, 16, 7, 3);
          c.fill();
        } else {
          c.beginPath();
          c.roundRect(-13, footY - 4, 11, 7, 3);
          c.roundRect(2, footY - 4, 11, 7, 3);
          c.fill();
        }

        // Штанины бэгги
        c.fillStyle = '#162742';
        c.strokeStyle = '#09111e';
        c.lineWidth = 1.1;
        if (isSide) {
          c.beginPath();
          c.roundRect(-9, hipY, 20, footY - hipY, 6);
          c.fill();
          c.stroke();
        } else {
          c.beginPath();
          c.roundRect(-15, hipY, 13.5, footY - hipY, 5);
          c.roundRect(1.5, hipY, 13.5, footY - hipY, 5);
          c.fill();
          c.stroke();
        }

        // Графитово-чёрное худи
        const torsoW = isSide ? 22 : 31;
        const torsoH = (hipY - shoulderY) + 7;
        c.fillStyle = '#1d2026';
        c.beginPath();
        c.roundRect(leanX - torsoW * 0.5, shoulderY, torsoW, torsoH, [10, 10, 5, 5]);
        c.fill();
        c.strokeStyle = '#090a0d';
        c.stroke();

        // Принт Золотого моста спереди/сзади
        if (!isSide) {
          c.strokeStyle = '#fbbf24';
          c.lineWidth = 1.3;
          c.beginPath();
          c.moveTo(-6, shoulderY + 18); c.lineTo(-5, shoulderY + 9); c.lineTo(-4, shoulderY + 18);
          c.moveTo(4, shoulderY + 18); c.lineTo(5, shoulderY + 9); c.lineTo(6, shoulderY + 18);
          c.moveTo(-11, shoulderY + 18); c.lineTo(11, shoulderY + 18);
          c.stroke();
        }

        // Руки, вскинутые вверх для баланса в прыжке
        c.strokeStyle = '#22252b';
        c.lineWidth = 8.5;
        c.lineCap = 'round';
        if (!isSide) {
          c.beginPath();
          c.moveTo(-torsoW * 0.5 + 1, shoulderY + 4);
          c.lineTo(-torsoW * 0.5 - 8, shoulderY - 6);
          c.moveTo(torsoW * 0.5 - 1, shoulderY + 4);
          c.lineTo(torsoW * 0.5 + 8, shoulderY - 6);
          c.stroke();
          c.fillStyle = p.appearance.skinTone;
          c.beginPath();
          c.arc(-torsoW * 0.5 - 8, shoulderY - 7, 3.2, 0, Math.PI * 2);
          c.arc(torsoW * 0.5 + 8, shoulderY - 7, 3.2, 0, Math.PI * 2);
          c.fill();
        } else {
          c.beginPath();
          c.moveTo(leanX, shoulderY + 4);
          c.lineTo(leanX + dirSign * 11, shoulderY - 7);
          c.stroke();
          c.fillStyle = p.appearance.skinTone;
          c.beginPath();
          c.arc(leanX + dirSign * 12, shoulderY - 8, 3.3, 0, Math.PI * 2);
          c.fill();
        }

        // Голова и тёмно-коричневые волосы
        const headX = leanX + (isSide ? dirSign * 1.5 : 0);
        const headY = shoulderY - 11;
        c.fillStyle = p.appearance.skinTone;
        c.beginPath();
        c.arc(headX, headY, 9.5, 0, Math.PI * 2);
        c.fill();

        if (p.facing === 'down') {
          c.fillStyle = '#1e293b';
          c.beginPath();
          c.arc(headX - 3.2, headY + 0.5, 1.15, 0, Math.PI * 2);
          c.arc(headX + 3.2, headY + 0.5, 1.15, 0, Math.PI * 2);
          c.fill();
        } else if (isSide) {
          c.fillStyle = '#1e293b';
          c.beginPath();
          c.arc(headX + dirSign * 5.2, headY + 0.2, 1.15, 0, Math.PI * 2);
          c.fill();
        }

        c.fillStyle = p.appearance.hairColor;
        c.beginPath();
        if (p.facing === 'up') {
          c.arc(headX, headY - 0.5, 10.2, 0, Math.PI * 2);
        } else if (isSide) {
          c.arc(headX - dirSign * 1.2, headY - 2, 10, Math.PI * 0.65, Math.PI * 2.15);
          c.lineTo(headX - dirSign * 6, headY + 5);
          c.closePath();
        } else {
          c.arc(headX, headY - 2.2, 10.1, Math.PI * 0.92, Math.PI * 2.08);
          c.quadraticCurveTo(headX, headY - 4.5, headX - 9.8, headY - 1);
        }
        c.fill();

        c.restore();

        // Бейдж над головой в полёте
        if (typeof VL.drawCharacterNametag === 'function') {
          const topOfHeadScreenY = scrAir.y + (headY - 12) * s;
          VL.drawCharacterNametag(c, p, scrAir.x, topOfHeadScreenY, scrAir.scale);
        }
      };
    }
  });
})();
