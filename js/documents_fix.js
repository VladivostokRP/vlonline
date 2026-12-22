(function () {
    const patchBooks = () => {
        if (typeof DocumentsUI === 'undefined') {
            setTimeout(patchBooks, 25);
            return;
        }

        const fixStyle = document.createElement('style');
        fixStyle.textContent = '' +
            '.vl-realbook-stage { position:relative; width:355px; height:460px; transform-style:preserve-3d; transition:transform 0.45s cubic-bezier(0.22,1,0.36,1), width 0.55s cubic-bezier(0.22,1,0.36,1), opacity 0.35s ease; transform:scale(0.76); opacity:0; }' +
            '.vl-realbook-stage.vl-rb-closed { transform:scale(0.96); opacity:1; width:355px; }' +
            '.vl-realbook-stage.vl-rb-closed:hover { transform:scale(0.99); }' +
            '.vl-realbook-stage.vl-rb-open { transform:scale(1); opacity:1; width:710px; }' +
            '.vl-realbook-stage.vl-rb-exit { transform:scale(0.72); opacity:0; width:355px; }' +
            '.vl-realbook-right-base { position:absolute; top:0; right:0; width:355px; height:100%; border-radius:0 10px 10px 0; overflow:hidden; box-shadow:0 28px 70px rgba(0,0,0,0.9); z-index:2; }' +
            '.vl-realbook-leaf { position:absolute; top:0; right:0; width:355px; height:100%; transform-origin:left center; transform-style:preserve-3d; transition:transform 0.62s cubic-bezier(0.25,0.9,0.3,1); transform:rotateY(0deg); z-index:5; cursor:pointer; }' +
            '.vl-realbook-leaf.vl-leaf-flipped { transform:rotateY(-180deg); cursor:default; }' +
            '.vl-leaf-front { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; border-radius:8px 10px 10px 8px; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,0.88); }' +
            '.vl-leaf-back { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; transform:rotateY(180deg); border-radius:10px 0 0 10px; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,0.88); }' +
            '.vl-work-pager-hidden { opacity:0; pointer-events:none; transition:opacity 0.25s ease; }' +
            '.vl-work-pager-shown { opacity:1; pointer-events:auto; transition:opacity 0.25s ease; }';
        document.head.appendChild(fixStyle);

        const wrapBookHtml = (rawHtml, isCert) => {
            const tmp = document.createElement('div');
            tmp.innerHTML = rawHtml;
            const oldBook = tmp.querySelector('.vl-book-stage');
            if (!oldBook) return rawHtml;

            const spread = oldBook.querySelector('.vl-book-spread');
            const flap = oldBook.querySelector('.vl-book-front-flap');
            if (!spread || !flap) return rawHtml;

            const pages = Array.from(spread.children).filter((el) => !el.classList.contains('vl-book-spine'));
            const leftPage = pages[0];
            const rightPage = pages[1];
            const coverFace = flap.querySelector('.vl-flap-face');
            if (!leftPage || !rightPage || !coverFace) return rawHtml;

            const borderCol = spread.style.borderColor || '#4a0e14';
            const hStyle = isCert ? 'height:360px;' : 'height:460px;';

            leftPage.style.width = '100%';
            leftPage.style.height = '100%';
            leftPage.style.boxSizing = 'border-box';
            leftPage.style.borderLeft = '4px solid ' + borderCol;
            leftPage.style.borderTop = '4px solid ' + borderCol;
            leftPage.style.borderBottom = '4px solid ' + borderCol;
            leftPage.style.borderRight = '1px solid rgba(0,0,0,0.22)';

            rightPage.style.width = '100%';
            rightPage.style.height = '100%';
            rightPage.style.boxSizing = 'border-box';
            rightPage.style.borderRight = '4px solid ' + borderCol;
            rightPage.style.borderTop = '4px solid ' + borderCol;
            rightPage.style.borderBottom = '4px solid ' + borderCol;
            rightPage.style.borderLeft = '1px solid rgba(0,0,0,0.22)';

            let pagerHtml = '';
            if (oldBook.querySelector('#vl-work-prev')) {
                const pagerEl = oldBook.lastElementChild;
                pagerEl.id = 'vl-work-pager';
                pagerEl.className = 'vl-work-pager-hidden';
                pagerHtml = pagerEl.outerHTML;
            }

            return '' +
                '<div class="vl-realbook-stage" id="vl-active-realbook" style="' + hStyle + '">' +
                '  <div class="vl-realbook-right-base">' + rightPage.outerHTML + '</div>' +
                '  <div class="vl-realbook-leaf" id="vl-active-leaf" title="Нажмите ЛКМ, чтобы открыть">' +
                '    <div class="vl-leaf-front"><div style="' + coverFace.getAttribute('style') + ';width:100%;height:100%;border-radius:8px 10px 10px 8px;">' + coverFace.innerHTML + '</div></div>' +
                '    <div class="vl-leaf-back">' + leftPage.outerHTML + '</div>' +
                '  </div>' +
                pagerHtml +
                '</div>';
        };

        const origRender = DocumentsUI._buildDocumentMarkup.bind(DocumentsUI);
        DocumentsUI._buildDocumentMarkup = (type, d) => {
            const html = origRender(type, d);
            if (type === 'passport' || type === 'military' || type === 'workrecord') {
                return wrapBookHtml(html, false);
            }
            if (type === 'certificate') {
                return wrapBookHtml(html, true);
            }
            return html;
        };

        const origOpen = DocumentsUI.openDocument.bind(DocumentsUI);
        DocumentsUI.openDocument = (docType, bot) => {
            origOpen(docType, bot);
            const rBook = document.getElementById('vl-active-realbook');
            const rLeaf = document.getElementById('vl-active-leaf');
            const hint = DocumentsUI.container.querySelector('.vl-doc-hint');

            if (rBook && rLeaf) {
                rBook.classList.add('vl-rb-closed');
                if (hint) {
                    hint.textContent = 'Нажмите ЛКМ по обложке, чтобы открыть документ • ✕ или ESC — закрыть';
                }

                rLeaf.onclick = () => {
                    if (!rLeaf.classList.contains('vl-leaf-flipped')) {
                        rBook.classList.remove('vl-rb-closed');
                        rBook.classList.add('vl-rb-open');
                        rLeaf.classList.add('vl-leaf-flipped');
                        const pager = document.getElementById('vl-work-pager');
                        if (pager) pager.className = 'vl-work-pager-shown';
                        if (hint) {
                            hint.textContent = 'Нажмите ✕, ESC или кликните вне документа, чтобы закрыть';
                        }
                    }
                };
            }
        };

        const origClose = DocumentsUI.closeAnimated.bind(DocumentsUI);
        DocumentsUI.closeAnimated = () => {
            const rBook = document.getElementById('vl-active-realbook');
            const rLeaf = document.getElementById('vl-active-leaf');
            if (rBook && rLeaf && DocumentsUI.isOpen) {
                DocumentsUI.isOpen = false;
                const wasFlipped = rLeaf.classList.contains('vl-leaf-flipped');
                const pager = document.getElementById('vl-work-pager');
                if (pager) pager.className = 'vl-work-pager-hidden';

                if (wasFlipped) {
                    rLeaf.classList.remove('vl-leaf-flipped');
                    rBook.classList.remove('vl-rb-open');
                    rBook.classList.add('vl-rb-closed');
                    setTimeout(() => {
                        rBook.classList.add('vl-rb-exit');
                        DocumentsUI.container.classList.remove('vl-visible');
                        setTimeout(() => {
                            DocumentsUI.container.style.display = 'none';
                            DocumentsUI.container.innerHTML = '';
                        }, 300);
                    }, 480);
                } else {
                    rBook.classList.add('vl-rb-exit');
                    DocumentsUI.container.classList.remove('vl-visible');
                    setTimeout(() => {
                        DocumentsUI.container.style.display = 'none';
                        DocumentsUI.container.innerHTML = '';
                    }, 320);
                }
                return;
            }
            origClose();
        };

        DocumentsUI._refreshWorkRecordSpread = () => {
            const rBook = document.getElementById('vl-active-realbook');
            if (!rBook) return;
            const fresh = document.createElement('div');
            fresh.innerHTML = DocumentsUI._buildDocumentMarkup('workrecord', DocumentsUI.ownerData);
            const newBook = fresh.firstElementChild;
            newBook.classList.add('vl-rb-open');
            const newLeaf = newBook.querySelector('#vl-active-leaf');
            if (newLeaf) newLeaf.classList.add('vl-leaf-flipped');
            const pager = newBook.querySelector('#vl-work-pager');
            if (pager) pager.className = 'vl-work-pager-shown';
            rBook.replaceWith(newBook);
            DocumentsUI._bindInteractiveElements();
        };
    };

    patchBooks();
})();
