(function () {
  'use strict';

  VL.registerModule('phone_camera_gallery', function (VL) {
    if (!VL.phone) return;

    // Рендер одного кадра видоискателя на целевой canvas (используется и в живом превью, и при нажатии спуска затвора)
    function renderCameraFrame(targetCanvas, mode, filterId) {
      if (!targetCanvas) return;
      const ctx = targetCanvas.getContext('2d');
      const w = targetCanvas.width;
      const h = targetCanvas.height;
      const ph = VL.player.phone || {};
      const model = (VL.phoneModels && VL.phoneModels[ph.modelId]) || { cameraQuality: 'standard', name: 'Камера' };

      ctx.clearRect(0, 0, w, h);

      // 1. Захватываем реальный фон игрового мира вокруг персонажа из главного canvas
      const mainCv = VL.canvas;
      if (mainCv && typeof VL.worldToScreen === 'function') {
        const pScr = VL.worldToScreen(VL.player.x, VL.player.y, VL.player.z || 0);
        const cropW = Math.min(mainCv.width, 460);
        const cropH = Math.round(cropW * (h / w));
        const sx = Math.max(0, Math.min(mainCv.width - cropW, pScr.x - cropW * 0.5));
        const sy = Math.max(0, Math.min(mainCv.height - cropH, pScr.y - cropH * 0.65));

        ctx.save();
        // На iPhone 17 Pro Max в режиме селфи включаем лёгкое портретное размытие заднего плана (боке)
        if (mode === 'selfie' && model.cameraQuality === 'ultra') {
          ctx.filter = 'blur(2.2px) saturate(1.12)';
        } else if (model.cameraQuality === 'high') {
          ctx.filter = 'contrast(1.14) saturate(1.15)';
        } else {
          ctx.filter = 'contrast(0.96) sepia(0.08)';
        }
        ctx.drawImage(mainCv, sx, sy, cropW, cropH, 0, 0, w, h);
        ctx.restore();
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0284c7');
        bg.addColorStop(0.55, '#38bdf8');
        bg.addColorStop(1, '#1e293b');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }

      // 2. Если включена фронтальная камера (Селфи) — отрисовываем живого персонажа крупным планом
      if (mode === 'selfie' && typeof VL.renderCharacterModel === 'function') {
        // Лёгкое затемнение-виньетка для глубины портрета
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.55, w * 0.2, w * 0.5, h * 0.55, w * 0.85);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.28)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);

        VL.renderCharacterModel(ctx, VL.player, w * 0.52, h + 125, 3.65, {
          staticPose: true,
          forceFacing: 'down',
          drawFloorShadow: false
        });
      }

      // 3. Применение выбранного цветового фильтра
      if (filterId === 'golden') {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
        ctx.fillRect(0, 0, w, h);
      } else if (filterId === 'neon') {
        ctx.fillStyle = 'rgba(139, 92, 246, 0.2)';
        ctx.fillRect(0, 0, w, h);
      } else if (filterId === 'noir') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.fillRect(0, 0, w, h);
      }

      // 4. Для бюджетной камеры (Tecno Camon 50) добавляем лёгкое зерно матрицы
      if (model.cameraQuality === 'standard') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        for (let i = 0; i < 65; i++) {
          ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
        }
      }
    }
    VL.phone.registerApp({
      id: 'camera',
      name: 'Камера',
      grad: 'linear-gradient(135deg, #334155, #0f172a)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
      render: (bodyEl) => {
        const ph = VL.player.phone;
        const model = VL.phoneModels[ph.modelId] || VL.phoneModels.iphone;
        let camMode = 'selfie'; // 'selfie' | 'rear'
        let filterId = 'normal';

        bodyEl.style.padding = '8px';
        bodyEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#94a3b8;font-weight:800;">
            <span>${model.cameraLabel}</span>
            <span id="vl-cam-mode-lbl" style="color:#38bdf8;">ФРОНТАЛЬНАЯ (СЕЛФИ)</span>
          </div>

          <div style="position:relative;width:100%;height:340px;border-radius:14px;overflow:hidden;border:1px solid #334155;background:#000;">
            <canvas id="vl-cam-viewfinder" width="296" height="340" style="width:100%;height:100%;display:block;"></canvas>
            <div id="vl-cam-flash" style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity 0.25s ease;"></div>
            <!-- Сетка видоискателя -->
            <div style="position:absolute;inset:0;pointer-events:none;border:1px solid rgba(255,255,255,0.1);display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:1fr 1fr 1fr;">
              <div style="border-right:1px solid rgba(255,255,255,0.08);border-bottom:1px solid rgba(255,255,255,0.08);"></div>
              <div style="border-right:1px solid rgba(255,255,255,0.08);border-bottom:1px solid rgba(255,255,255,0.08);"></div>
              <div style="border-bottom:1px solid rgba(255,255,255,0.08);"></div>
            </div>
          </div>

          <!-- Фильтры -->
          <div style="display:flex;gap:5px;justify-content:center;">
            <button data-flt="normal" style="padding:4px 8px;border-radius:7px;border:1px solid #38bdf8;background:#0f172a;color:#fff;font-size:10px;font-weight:800;cursor:pointer;">Обычный</button>
            <button data-flt="golden" style="padding:4px 8px;border-radius:7px;border:1px solid #334155;background:#0f172a;color:#fbbf24;font-size:10px;font-weight:800;cursor:pointer;">Закат</button>
            <button data-flt="neon"   style="padding:4px 8px;border-radius:7px;border:1px solid #334155;background:#0f172a;color:#c084fc;font-size:10px;font-weight:800;cursor:pointer;">Неон ВЛ</button>
            <button data-flt="noir"   style="padding:4px 8px;border-radius:7px;border:1px solid #334155;background:#0f172a;color:#94a3b8;font-size:10px;font-weight:800;cursor:pointer;">Нуар</button>
          </div>

          <!-- Панель спуска затвора, перехода в галерею и смены камеры -->
          <div style="display:flex;align-items:center;justify-content:space-around;margin-top:4px;">
            <button id="vl-cam-to-gal" style="width:42px;height:42px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#fff;font-size:10px;font-weight:800;cursor:pointer;">Фото<br>(${ph.photos.length})</button>
            <button id="vl-cam-shutter" style="width:62px;height:62px;border-radius:50%;border:4px solid #fff;background:rgba(255,255,255,0.22);cursor:pointer;box-shadow:0 0 16px rgba(255,255,255,0.35);" title="Сделать снимок"></button>
            <button id="vl-cam-flip" style="width:42px;height:42px;border-radius:50%;border:1px solid #475569;background:#1e293b;color:#38bdf8;font-size:16px;font-weight:900;cursor:pointer;" title="Переключить камеру">⇄</button>
          </div>
        `;

        const vf = document.getElementById('vl-cam-viewfinder');

        // Живой цикл видоискателя в реальном времени
        const liveLoop = () => {
          if (!document.getElementById('vl-cam-viewfinder')) return;
          renderCameraFrame(vf, camMode, filterId);
          requestAnimationFrame(liveLoop);
        };
        requestAnimationFrame(liveLoop);

        bodyEl.querySelectorAll('[data-flt]').forEach(btn => {
          btn.onclick = () => {
            filterId = btn.dataset.flt;
            bodyEl.querySelectorAll('[data-flt]').forEach(b => b.style.borderColor = '#334155');
            btn.style.borderColor = '#38bdf8';
          };
        });

        document.getElementById('vl-cam-flip').onclick = () => {
          camMode = camMode === 'selfie' ? 'rear' : 'selfie';
          document.getElementById('vl-cam-mode-lbl').textContent = camMode === 'selfie' ? 'ФРОНТАЛЬНАЯ (СЕЛФИ)' : 'ОСНОВНАЯ КАМЕРА';
        };

        document.getElementById('vl-cam-to-gal').onclick = () => VL.phone.openApp('gallery');

        document.getElementById('vl-cam-shutter').onclick = () => {
          const flash = document.getElementById('vl-cam-flash');
          if (flash) {
            flash.style.opacity = '0.9';
            setTimeout(() => { flash.style.opacity = '0'; }, 120);
          }

          renderCameraFrame(vf, camMode, filterId);
          const dataUrl = vf.toDataURL('image/jpeg', model.cameraQuality === 'ultra' ? 0.92 : 0.78);
          const timeStr = (VL.time && typeof VL.time.getFormattedTime === 'function') ? VL.time.getFormattedTime() : '12:00';
          const dateStr = (VL.calendar && typeof VL.calendar.getFormattedDate === 'function') ? VL.calendar.getFormattedDate() : '28.12.2026';

          ph.photos.unshift({
            id: `photo_${Date.now()}`,
            dataUrl,
            mode: camMode,
            device: model.name,
            timestamp: `${dateStr} ${timeStr}`
          });

          const galBtn = document.getElementById('vl-cam-to-gal');
          if (galBtn) galBtn.innerHTML = `Фото<br>(${ph.photos.length})`;

          if (typeof VL.addChatMessage === 'function') {
            VL.addChatMessage(`${VL.player.name} сделал(а) ${camMode === 'selfie' ? 'селфи' : 'снимок'} на ${model.name}.`, '#d8b4fe');
          }
        };
      }
    });
    VL.phone.registerApp({
      id: 'gallery',
      name: 'Галерея',
      grad: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
      svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
      render: (bodyEl) => {
        const photos = VL.player.phone.photos || [];
        if (!photos.length) {
          bodyEl.innerHTML = `
            <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#94a3b8;gap:10px;">
              <div style="font-size:13px;font-weight:800;">В галерее пока нет снимков</div>
              <div style="font-size:11px;">Откройте «Камеру» и сделайте своё первое фото во Владивостоке!</div>
              <button id="vl-gal-open-cam" style="padding:8px 14px;border-radius:10px;border:none;background:#38bdf8;color:#000;font-weight:900;cursor:pointer;">Открыть Камеру</button>
            </div>
          `;
          document.getElementById('vl-gal-open-cam').onclick = () => VL.phone.openApp('camera');
          return;
        }

        bodyEl.innerHTML = `
          <div style="font-size:11px;color:#94a3b8;font-weight:700;">Всего снимков: ${photos.length}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${photos.map((p, i) => `
              <div data-pidx="${i}" style="border-radius:10px;overflow:hidden;border:1px solid #334155;background:#0f172a;cursor:pointer;">
                <img src="${p.dataUrl}" style="width:100%;height:110px;object-fit:cover;display:block;">
                <div style="padding:4px 6px;font-size:9px;color:#cbd5e1;">${p.timestamp}</div>
              </div>
            `).join('')}
          </div>
        `;

        bodyEl.querySelectorAll('[data-pidx]').forEach(card => {
          card.onclick = () => {
            const idx = parseInt(card.dataset.pidx, 10);
            const photo = photos[idx];
            if (!photo) return;

            bodyEl.innerHTML = `
              <img src="${photo.dataUrl}" style="width:100%;height:310px;object-fit:cover;border-radius:12px;border:1px solid #38bdf8;">
              <div style="font-size:10.5px;color:#cbd5e1;">Снято на: <b>${photo.device}</b> • ${photo.timestamp}</div>
              <div style="display:flex;gap:8px;">
                <button id="vl-ph-post-yg" style="flex:1;padding:9px;border-radius:9px;border:none;background:linear-gradient(135deg,#ec4899,#8b5cf6);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">Опубликовать в Yougram</button>
                <button id="vl-ph-del-img" style="padding:9px 12px;border-radius:9px;border:none;background:#dc2626;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Удалить</button>
              </div>
              <button id="vl-ph-back-gal" style="padding:7px;border-radius:9px;border:1px solid #334155;background:transparent;color:#94a3b8;font-size:11px;font-weight:700;cursor:pointer;">← Назад в галерею</button>
            `;

            document.getElementById('vl-ph-back-gal').onclick = () => VL.phone.renderScreenContent();
            document.getElementById('vl-ph-del-img').onclick = () => {
              photos.splice(idx, 1);
              VL.phone.renderScreenContent();
            };
            document.getElementById('vl-ph-post-yg').onclick = () => {
              VL.phone._pendingYougramPhoto = photo.dataUrl;
              if (VL.phone.customApps && VL.phone.customApps.yougram) {
                VL.phone.openApp('yougram');
              } else {
                VL.addChatMessage('[Галерея] Фото подготовлено для публикации в Yougram!', '#38bdf8');
              }
            };
          };
        });
      }
    });
  });
})();
