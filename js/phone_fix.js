(function () {
    const patchPhone = () => {
        if (typeof PhoneManager === 'undefined') {
            setTimeout(patchPhone, 25);
            return;
        }

        const formatSec = (sec) => {
            if (!isFinite(sec) || sec < 0) return '00:00';
            const m = Math.floor(sec / 60);
            const s = Math.floor(sec % 60);
            return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        };

        PhoneManager.openPhone = function () {
            if (this.isOpen) return;
            this.isOpen = true;
            this.isScreenOn = false;
            this.activeApp = 'home';

            this.container.style.display = 'flex';
            this.renderPhoneDom();

            const chassis = document.getElementById('vl-phone-chassis');
            if (chassis) {
                chassis.classList.remove('vl-ph-raised', 'vl-ph-active', 'vl-ph-exit');
                chassis.style.transition = 'none';
                chassis.style.transform = 'translateX(170px) translateY(90px) rotateY(-32deg) scale(0.84)';
                chassis.style.opacity = '0';

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        chassis.style.transition = 'transform 0.58s cubic-bezier(0.22,1,0.36,1), opacity 0.42s ease';
                        chassis.style.transform = '';
                        chassis.style.opacity = '';
                        chassis.classList.add('vl-ph-raised');
                    });
                });
            }
        };

        const origRenderBody = PhoneManager._renderAppBodyHtml.bind(PhoneManager);
        PhoneManager._renderAppBodyHtml = function (id) {
            if (id === 'player') {
                const tr = this.playlist[this.currentTrackIdx] || { title: 'Нет треков', artist: 'Папка mp3pl' };
                const cur = this.audioPlayer ? (this.audioPlayer.currentTime || 0) : 0;
                const dur = (this.audioPlayer && isFinite(this.audioPlayer.duration)) ? this.audioPlayer.duration : 0;
                const pct = dur > 0 ? Math.min(100, Math.round((cur / dur) * 1000)) : 0;

                const listHtml = this.playlist.map((t, i) => '' +
                    '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:8px;background:' + (i === this.currentTrackIdx ? '#334155' : '#111827') + ';margin-bottom:5px;">' +
                    '  <div class="vl-mp3-pick" data-idx="' + i + '" style="flex:1;font-size:11px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (i + 1) + '. ' + t.title + '</div>' +
                    '  <button class="vl-mp3-rename" data-idx="' + i + '" title="Переименовать трек" style="padding:2px 6px;border-radius:5px;border:1px solid rgba(255,255,255,0.18);background:rgba(15,23,42,0.8);color:#cbd5e1;font-size:10px;cursor:pointer;">✎</button>' +
                    '</div>').join('');

                return '' +
                    '<div style="padding:14px;border-radius:14px;background:linear-gradient(145deg,#881337,#4c0519);text-align:center;margin-bottom:10px;">' +
                    '  <div style="font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + tr.title + '</div>' +
                    '  <div style="font-size:10.5px;color:#fda4af;margin-top:2px;">' + tr.artist + '</div>' +
                    '  <div style="margin-top:11px;">' +
                    '    <input id="vl-mp3-seek" type="range" min="0" max="1000" value="' + pct + '" style="width:100%;accent-color:#ffffff;cursor:pointer;height:4px;">' +
                    '    <div style="display:flex;justify-content:space-between;font-size:10px;color:#fecdd3;margin-top:2px;">' +
                    '      <span id="vl-mp3-cur">' + formatSec(cur) + '</span>' +
                    '      <span id="vl-mp3-dur">' + formatSec(dur) + '</span>' +
                    '    </div>' +
                    '  </div>' +
                    '  <div style="display:flex;justify-content:center;gap:14px;margin-top:10px;">' +
                    '    <button id="vl-mp3-prev" style="padding:7px 12px;border-radius:8px;border:none;background:rgba(255,255,255,0.18);color:#fff;font-weight:800;cursor:pointer;">⏮</button>' +
                    '    <button id="vl-mp3-play" style="padding:7px 18px;border-radius:8px;border:none;background:#ffffff;color:#881337;font-weight:900;cursor:pointer;">' + (this.isPlayingMusic ? '⏸ Пауза' : '▶ Играть') + '</button>' +
                    '    <button id="vl-mp3-next" style="padding:7px 12px;border-radius:8px;border:none;background:rgba(255,255,255,0.18);color:#fff;font-weight:800;cursor:pointer;">⏭</button>' +
                    '  </div>' +
                    '</div>' +
                    '<label style="display:block;padding:8px;border-radius:8px;background:#1e293b;text-align:center;font-size:11.5px;font-weight:700;color:#38bdf8;cursor:pointer;margin-bottom:8px;">+ Загрузить MP3 файлы с диска<input id="vl-mp3-upload" type="file" accept="audio/mp3,audio/*" multiple style="display:none;"></label>' +
                    listHtml;
            }
            return origRenderBody(id);
        };

        const origBindActions = PhoneManager._bindAppActions.bind(PhoneManager);
        PhoneManager._bindAppActions = function () {
            origBindActions();

            const seekEl = document.getElementById('vl-mp3-seek');
            if (seekEl && this.audioPlayer) {
                seekEl.oninput = () => {
                    const dur = this.audioPlayer.duration;
                    if (isFinite(dur) && dur > 0) {
                        this.audioPlayer.currentTime = (parseInt(seekEl.value, 10) / 1000) * dur;
                    }
                };
            }

            this.container.querySelectorAll('.vl-mp3-rename').forEach((btn) => {
                btn.onclick = (e) => {
                    e.stopPropagation();
                    const idx = parseInt(btn.getAttribute('data-idx'), 10);
                    const track = this.playlist[idx];
                    if (!track) return;
                    const nextTitle = prompt('Новое название трека:', track.title);
                    if (nextTitle && nextTitle.trim()) {
                        track.title = nextTitle.trim();
                        this.renderPhoneDom();
                    }
                };
            });
        };

        setInterval(() => {
            if (!PhoneManager.isOpen || PhoneManager.activeApp !== 'player' || !PhoneManager.audioPlayer) return;
            const seekEl = document.getElementById('vl-mp3-seek');
            const curEl = document.getElementById('vl-mp3-cur');
            const durEl = document.getElementById('vl-mp3-dur');
            const cur = PhoneManager.audioPlayer.currentTime || 0;
            const dur = PhoneManager.audioPlayer.duration;
            if (curEl) curEl.textContent = formatSec(cur);
            if (durEl) durEl.textContent = formatSec(dur);
            if (seekEl && isFinite(dur) && dur > 0) {
                seekEl.value = String(Math.round((cur / dur) * 1000));
            }
        }, 500);
    };

    patchPhone();
})();
