(() => {
    const ENTER_DURATION = 460;
    const LEAVE_DURATION = 1160;
    const REDUCED_DURATION = 180;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function createScrollMarkup(overlay) {
        if (overlay.children.length > 0) return;

        overlay.setAttribute('aria-hidden', 'true');
        overlay.innerHTML = `
            <div class="transition-scroll" role="presentation">
                <div class="transition-paper">
                    <span class="transition-ink transition-ink-left"></span>
                    <span class="transition-calligraphy">南宮有栖</span>
                    <span class="transition-motto">以墨為鋒 · 以碼會友</span>
                    <span class="transition-seal">栖</span>
                    <span class="transition-ink transition-ink-right"></span>
                </div>
                <span class="transition-roller transition-roller-left"></span>
                <span class="transition-roller transition-roller-right"></span>
            </div>`;
    }

    function animationDuration(normalDuration) {
        return prefersReducedMotion.matches ? REDUCED_DURATION : normalDuration;
    }

    function playEntry(overlay) {
        overlay.style.display = 'grid';
        overlay.style.pointerEvents = 'auto';
        overlay.classList.remove('is-leaving');

        // 前一頁已由放大的宣紙覆滿；新頁只需讓紙面淡出，不再反向收卷。
        void overlay.offsetWidth;
        requestAnimationFrame(() => overlay.classList.add('is-entering'));

        window.setTimeout(() => {
            overlay.classList.remove('is-entering');
            overlay.style.pointerEvents = 'none';
            overlay.style.display = 'none';
        }, animationDuration(ENTER_DURATION));
    }

    function shouldTransition(event, link) {
        if (event.defaultPrevented || event.button !== 0) return false;
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return false;
        if (link.target && link.target !== '_self') return false;
        if (link.hasAttribute('download')) return false;

        const href = link.getAttribute('href');
        if (!href || href.startsWith('#')) return false;
        if (/^(mailto:|tel:|javascript:)/i.test(href)) return false;

        const destination = new URL(link.href, window.location.href);
        if (destination.origin !== window.location.origin) return false;

        const sameDocument = destination.pathname === window.location.pathname
            && destination.search === window.location.search;
        if (sameDocument && destination.hash) return false;

        return true;
    }

    document.addEventListener('DOMContentLoaded', () => {
        const overlay = document.getElementById('page-transition');
        if (!overlay) return;

        createScrollMarkup(overlay);
        playEntry(overlay);

        document.addEventListener('click', (event) => {
            const link = event.target.closest('a');
            if (!link || !shouldTransition(event, link)) return;

            event.preventDefault();
            const destination = link.href;

            overlay.style.display = 'grid';
            overlay.style.pointerEvents = 'auto';
            overlay.classList.remove('is-entering');

            // 清除上一輪動畫狀態後，播放「中央展卷 → 持續推近覆滿畫面」。
            void overlay.offsetWidth;
            overlay.classList.add('is-leaving');

            window.setTimeout(() => {
                window.location.assign(destination);
            }, animationDuration(LEAVE_DURATION));
        });
    });

    // 從 BFCache 回到頁面時，清除可能停在覆蓋狀態的轉場。
    window.addEventListener('pageshow', (event) => {
        if (!event.persisted) return;

        const overlay = document.getElementById('page-transition');
        if (!overlay) return;

        createScrollMarkup(overlay);
        playEntry(overlay);
    });
})();
