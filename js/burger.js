(function applyStoredReadingMode() {
    try {
        if (window.localStorage.getItem('siewilly-reading-mode') === 'night') {
            document.documentElement.setAttribute('data-theme', 'night');
        }
    } catch (error) {
        // Storage can be unavailable in strict privacy modes; the toggle still works for this visit.
    }
})();

document.addEventListener('DOMContentLoaded', function () {
    var path = window.location.pathname.replace(/\\/g, '/');
    var isInPages = path.indexOf('/pages/') !== -1;
    var prefix = isInPages ? '../' : '';
    var pagePrefix = isInPages ? '' : 'pages/';
    var filename = path.split('/').pop() || 'index.html';

    var navItems = [
        { number: '壹', text: '首頁', sub: 'Home', href: prefix + 'index.html', key: 'index.html' },
        { number: '貳', text: '題解', sub: 'Solution', href: pagePrefix + 'solution.html', key: 'solution.html' },
        { number: '叄', text: '部落格', sub: 'Blog', href: pagePrefix + 'blog.html', key: 'blog.html' },
        { number: '肆', text: '關於', sub: 'About', href: pagePrefix + 'about.html', key: 'about.html' },
        { number: '伍', text: '友鏈', sub: 'Friend', href: pagePrefix + 'friend.html', key: 'friend.html' }
    ];

    var burgerBtn = document.createElement('button');
    burgerBtn.className = 'burger-btn';
    burgerBtn.id = 'burger-btn';
    burgerBtn.type = 'button';
    burgerBtn.setAttribute('aria-label', '開啟選單');
    burgerBtn.setAttribute('aria-expanded', 'false');
    burgerBtn.setAttribute('aria-controls', 'scroll-sidebar');
    burgerBtn.innerHTML =
        '<span class="burger-frame" aria-hidden="true">' +
            '<span class="burger-line"></span>' +
            '<span class="burger-line"></span>' +
            '<span class="burger-line"></span>' +
        '</span>';

    var navInner = document.querySelector('.nav-inner');
    if (navInner) {
        navInner.insertBefore(burgerBtn, navInner.firstChild);
    }

    var overlay = document.createElement('div');
    overlay.className = 'scroll-overlay';
    overlay.id = 'scroll-overlay';
    overlay.setAttribute('aria-hidden', 'true');

    var sidebar = document.createElement('aside');
    sidebar.className = 'scroll-sidebar';
    sidebar.id = 'scroll-sidebar';
    sidebar.setAttribute('role', 'dialog');
    sidebar.setAttribute('aria-modal', 'true');
    sidebar.setAttribute('aria-label', '網站選單');
    sidebar.setAttribute('aria-hidden', 'true');

    var navLinksHtml = '';
    navItems.forEach(function (item, index) {
        var isActive = filename === item.key ? ' active' : '';
        var current = filename === item.key ? ' aria-current="page"' : '';
        navLinksHtml +=
            '<a href="' + item.href + '" class="sidebar-link' + isActive + '"' + current +
            ' style="--item-delay:' + (0.18 + index * 0.055) + 's">' +
                '<span class="sidebar-link-index">' + item.number + '</span>' +
                '<span class="sidebar-link-copy">' +
                    '<span class="sidebar-link-text">' + item.text + '</span>' +
                    '<span class="sidebar-link-sub">' + item.sub + '</span>' +
                '</span>' +
                '<span class="sidebar-link-arrow" aria-hidden="true">→</span>' +
            '</a>';
    });

    sidebar.innerHTML =
        '<div class="scroll-rod scroll-rod-top" aria-hidden="true"></div>' +
        '<div class="scroll-content">' +
            '<button class="scroll-close" id="scroll-close" type="button" aria-label="關閉選單">' +
                '<span class="close-line"></span><span class="close-line"></span>' +
            '</button>' +
            '<header class="sidebar-profile">' +
                '<div class="sidebar-avatar-wrap">' +
                    '<img src="' + prefix + 'images/owner_avatar.jpg" alt="" class="sidebar-avatar" />' +
                    '<span class="sidebar-stamp" aria-hidden="true">栖</span>' +
                '</div>' +
                '<div class="sidebar-profile-copy">' +
                    '<p class="sidebar-kicker">卷首題款</p>' +
                    '<h2 class="sidebar-name">南宮有栖</h2>' +
                    '<p class="sidebar-sub">Code Player</p>' +
                '</div>' +
            '</header>' +
            '<div class="sidebar-chapter" aria-hidden="true">' +
                '<span></span><b>導 覽</b><span></span>' +
            '</div>' +
            '<nav class="sidebar-nav" aria-label="主要導覽">' + navLinksHtml + '</nav>' +
            '<footer class="sidebar-footer">' +
                '<button class="night-mode-toggle" id="night-mode-toggle" type="button" aria-pressed="false">' +
                    '<span class="night-mode-seal" aria-hidden="true">月</span>' +
                    '<span class="night-mode-copy"><strong>夜讀模式</strong><small>Moon reading</small></span>' +
                '</button>' +
                '<p class="sidebar-poem">以墨為鋒<br><span>以碼會友</span></p>' +
            '</footer>' +
        '</div>' +
        '<div class="scroll-rod scroll-rod-bottom" aria-hidden="true"></div>';

    document.body.appendChild(overlay);
    document.body.appendChild(sidebar);

    var closeBtn = document.getElementById('scroll-close');
    var nightModeToggle = document.getElementById('night-mode-toggle');
    var previousBodyOverflow = '';

    function isNightMode() {
        return document.documentElement.getAttribute('data-theme') === 'night';
    }

    function updateNightModeButton() {
        var night = isNightMode();
        nightModeToggle.setAttribute('aria-pressed', String(night));
        nightModeToggle.setAttribute('aria-label', night ? '切換為日間模式' : '切換為夜讀模式');
        nightModeToggle.querySelector('.night-mode-seal').textContent = night ? '日' : '月';
        nightModeToggle.querySelector('strong').textContent = night ? '日間模式' : '夜讀模式';
        nightModeToggle.querySelector('small').textContent = night ? 'Day reading' : 'Moon reading';
    }

    function updateGiscusTheme(night) {
        var frame = document.querySelector('iframe.giscus-frame');
        if (!frame || !frame.contentWindow) return;
        frame.contentWindow.postMessage({
            giscus: { setConfig: { theme: night ? 'dark' : 'light' } }
        }, 'https://giscus.app');
    }

    updateNightModeButton();

    nightModeToggle.addEventListener('click', function () {
        var night = !isNightMode();
        if (night) document.documentElement.setAttribute('data-theme', 'night');
        else document.documentElement.removeAttribute('data-theme');

        try {
            window.localStorage.setItem('siewilly-reading-mode', night ? 'night' : 'day');
        } catch (error) {}

        updateNightModeButton();
        updateGiscusTheme(night);
    });

    function getFocusableItems() {
        return Array.from(sidebar.querySelectorAll('a[href], button:not([disabled])'));
    }

    function openMenu() {
        previousBodyOverflow = document.body.style.overflow;
        burgerBtn.classList.add('is-open');
        burgerBtn.setAttribute('aria-expanded', 'true');
        burgerBtn.setAttribute('aria-hidden', 'true');
        burgerBtn.tabIndex = -1;
        overlay.classList.add('is-open');
        sidebar.classList.add('is-open');
        sidebar.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
    }

    function closeMenu(restoreFocus) {
        burgerBtn.classList.remove('is-open');
        burgerBtn.setAttribute('aria-expanded', 'false');
        burgerBtn.removeAttribute('aria-hidden');
        burgerBtn.tabIndex = 0;
        overlay.classList.remove('is-open');
        sidebar.classList.remove('is-open');
        sidebar.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = previousBodyOverflow;
        if (restoreFocus !== false) burgerBtn.focus();
    }

    burgerBtn.addEventListener('click', function () {
        if (sidebar.classList.contains('is-open')) closeMenu();
        else openMenu();
    });

    overlay.addEventListener('click', function () { closeMenu(); });
    closeBtn.addEventListener('click', function () { closeMenu(); });

    document.addEventListener('keydown', function (event) {
        if (!sidebar.classList.contains('is-open')) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            closeMenu();
            return;
        }

        if (event.key !== 'Tab') return;
        var focusable = getFocusableItems();
        if (!focusable.length) return;

        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    /* --- Back to Top Seal --- */
    var bttWrapper = document.createElement('button');
    bttWrapper.className = 'back-to-top-wrapper';
    bttWrapper.id = 'backToTop';
    bttWrapper.type = 'button';
    bttWrapper.setAttribute('aria-label', '回到頂部');
    bttWrapper.innerHTML = '<span class="back-to-top-copy">點我回頂部</span><span class="back-to-top-seal" aria-hidden="true">栖</span>';

    document.body.appendChild(bttWrapper);

    var backToTopTicking = false;

    function updateBackToTop() {
        backToTopTicking = false;
        var visible = (window.scrollY || document.documentElement.scrollTop) > 300;
        bttWrapper.classList.toggle('is-visible', visible);
        bttWrapper.tabIndex = visible ? 0 : -1;
        bttWrapper.setAttribute('aria-hidden', String(!visible));
    }

    function requestBackToTopUpdate() {
        if (backToTopTicking) return;
        backToTopTicking = true;
        window.requestAnimationFrame(updateBackToTop);
    }

    window.addEventListener('scroll', requestBackToTopUpdate, { passive: true });
    window.addEventListener('pageshow', requestBackToTopUpdate);
    updateBackToTop();

    bttWrapper.addEventListener('click', function () {
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    // Load optional integrations lazily to avoid blocking first paint.
    var engagementPath = isInPages ? '../js/engagement.js' : 'js/engagement.js';
    var giscusPath = isInPages ? '../js/giscus.js' : 'js/giscus.js';
    import(engagementPath)
        .then(function () {
            if (window.Engagement && typeof window.Engagement.trackPageView === 'function') {
                window.Engagement.trackPageView();
            }
        })
        .catch(function () {});

    import(giscusPath).catch(function () {});
});
