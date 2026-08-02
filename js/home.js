document.addEventListener('DOMContentLoaded', function () {
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    document.body.classList.add('home-motion-ready');

    if (!reducedMotion.matches) createHeroParticles();
    initScrollAnimations(reducedMotion.matches);
    initJourneyTimeline(reducedMotion.matches);
    initSmoothScroll(reducedMotion.matches);
});

function createHeroParticles() {
    var container = document.getElementById('hero-particles');
    if (!container) return;

    // 少量紙塵即可營造空氣感，避免與主標題爭搶視線。
    for (var i = 0; i < 12; i++) {
        var particle = document.createElement('span');
        particle.className = 'hero-particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 8 + 's';
        particle.style.animationDuration = (Math.random() * 6 + 7) + 's';

        var size = Math.random() * 2.5 + 1.5;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';

        if (Math.random() > 0.58) {
            particle.style.background = 'rgba(194, 58, 43, 0.24)';
        }

        container.appendChild(particle);
    }
}

function initScrollAnimations(reduceMotion) {
    var targets = Array.from(document.querySelectorAll(
        '.section-header, .showcase-card, .journey-item, .goals-title, .goal-item, .home-footer'
    ));

    function revealImmediately() {
        targets.forEach(function (element) { element.classList.add('visible'); });
    }

    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealImmediately();
        return;
    }

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;

            var element = entry.target;
            var delay = getRevealDelay(element);

            window.setTimeout(function () {
                element.classList.add('visible');
            }, delay);

            observer.unobserve(element);
        });
    }, {
        threshold: 0.14,
        rootMargin: '0px 0px -8% 0px'
    });

    targets.forEach(function (element) { observer.observe(element); });
}

function getRevealDelay(element) {
    var siblings;
    var index;

    if (element.classList.contains('showcase-card')) {
        siblings = Array.from(element.parentNode.querySelectorAll('.showcase-card'));
        index = siblings.indexOf(element);
        return index * 70;
    }

    if (element.classList.contains('goal-item')) {
        siblings = Array.from(element.parentNode.querySelectorAll('.goal-item'));
        index = siblings.indexOf(element);
        return index * 65;
    }

    return 0;
}

function initJourneyTimeline(reduceMotion) {
    var timeline = document.querySelector('.journey-timeline');
    if (!timeline) return;

    if (reduceMotion) {
        timeline.style.setProperty('--timeline-progress', '1');
        timeline.querySelectorAll('.journey-item').forEach(function (item) {
            item.classList.add('is-inked');
        });
        return;
    }

    var ticking = false;

    function updateProgress() {
        var rect = timeline.getBoundingClientRect();
        var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        var startLine = viewportHeight * 0.72;
        var travel = rect.height + viewportHeight * 0.42;
        var progress = (startLine - rect.top) / travel;

        progress = Math.max(0, Math.min(1, progress));
        timeline.style.setProperty('--timeline-progress', progress.toFixed(4));

        timeline.querySelectorAll('.journey-item').forEach(function (item) {
            var itemCenter = item.offsetTop + item.offsetHeight / 2;
            var markerPosition = itemCenter / timeline.offsetHeight;
            if (progress >= markerPosition) item.classList.add('is-inked');
        });

        ticking = false;
    }

    function requestProgressUpdate() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(updateProgress);
    }

    window.addEventListener('scroll', requestProgressUpdate, { passive: true });
    window.addEventListener('resize', requestProgressUpdate, { passive: true });
    requestProgressUpdate();
}

function initSmoothScroll(reduceMotion) {
    var scrollBtn = document.getElementById('hero-scroll-btn');
    if (!scrollBtn) return;

    scrollBtn.addEventListener('click', function (event) {
        event.preventDefault();
        var target = document.getElementById('showcase');
        if (!target) return;

        var navHeight = parseInt(
            getComputedStyle(document.documentElement).getPropertyValue('--nav-height'),
            10
        ) || 72;
        var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;

        window.scrollTo({
            top: targetPosition,
            behavior: reduceMotion ? 'auto' : 'smooth'
        });
    });
}
