(function () {
    'use strict';

    var content = document.getElementById('content');
    if (!content) return;

    var activeArticle = null;
    var progressBar = null;
    var progressSeal = null;
    var ticking = false;
    var headingObserver = null;

    function slugify(text, index) {
        var slug = String(text || '')
            .trim()
            .toLowerCase()
            .replace(/[^\w\u3400-\u9fff-]+/g, '-')
            .replace(/^-+|-+$/g, '');
        return 'section-' + (slug || (index + 1));
    }

    function ensureProgress() {
        if (progressBar) return;

        var progress = document.createElement('div');
        progress.className = 'reading-progress';
        progress.setAttribute('aria-hidden', 'true');
        progress.innerHTML =
            '<span class="reading-progress-track"></span>' +
            '<span class="reading-progress-seal">栖</span>';
        document.body.appendChild(progress);
        progressBar = progress.querySelector('.reading-progress-track');
        progressSeal = progress.querySelector('.reading-progress-seal');
    }

    function updateProgress() {
        ticking = false;
        if (!activeArticle || !progressBar) return;

        var rect = activeArticle.getBoundingClientRect();
        var articleTop = rect.top + window.scrollY;
        var articleBottom = rect.bottom + window.scrollY;
        var start = articleTop - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || 0);
        var distance = Math.max(1, articleBottom - start - window.innerHeight * 0.72);
        var progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance));

        progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
        progressSeal.parentElement.classList.toggle('is-complete', progress >= 0.985);
    }

    function requestProgressUpdate() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(updateProgress);
    }

    function languageLabel(code) {
        var className = code.className || '';
        var match = className.match(/(?:^|\s)language-([^\s]+)/i);
        var language = match ? match[1].replace(/=$/, '') : 'text';
        var aliases = { cpp: 'C++', cxx: 'C++', js: 'JavaScript', ts: 'TypeScript', py: 'Python', sh: 'Shell' };
        return aliases[language.toLowerCase()] || language.toUpperCase();
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }

        return new Promise(function (resolve, reject) {
            var textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            try {
                if (!document.execCommand('copy')) throw new Error('copy failed');
                resolve();
            } catch (error) {
                reject(error);
            } finally {
                textarea.remove();
            }
        });
    }

    function enhanceCodeBlocks(article) {
        article.querySelectorAll('pre > code').forEach(function (code) {
            var pre = code.parentElement;
            if (pre.dataset.readingEnhanced === 'true') return;
            pre.dataset.readingEnhanced = 'true';

            var shell = document.createElement('div');
            shell.className = 'code-block-shell';
            pre.parentNode.insertBefore(shell, pre);
            shell.appendChild(pre);

            var toolbar = document.createElement('div');
            toolbar.className = 'code-block-toolbar';
            toolbar.innerHTML =
                '<span class="code-language">' + languageLabel(code) + '</span>' +
                '<button class="code-copy" type="button" aria-label="複製程式碼">複製</button>';
            shell.insertBefore(toolbar, pre);

            var button = toolbar.querySelector('.code-copy');
            button.addEventListener('click', function () {
                copyText(code.textContent).then(function () {
                    button.textContent = '已複製';
                    button.classList.add('is-copied');
                    window.setTimeout(function () {
                        button.textContent = '複製';
                        button.classList.remove('is-copied');
                    }, 1800);
                }).catch(function () {
                    button.textContent = '請手動複製';
                });
            });
        });
    }

    function buildToc(article) {
        var sidebar = document.getElementById('blog-sidebar');
        if (!sidebar || sidebar.querySelector('.article-toc')) return;

        var headings = Array.from(article.querySelectorAll('h2, h3'));
        if (!headings.length) return;

        var usedIds = {};
        headings.forEach(function (heading, index) {
            var base = heading.id || slugify(heading.textContent, index);
            var id = base;
            var suffix = 2;
            while (usedIds[id] || document.getElementById(id)) {
                id = base + '-' + suffix;
                suffix += 1;
            }
            usedIds[id] = true;
            heading.id = id;
            heading.classList.add('article-heading-anchor');
        });

        var toc = document.createElement('section');
        toc.className = 'sidebar-widget article-toc';
        toc.innerHTML =
            '<button class="article-toc-toggle" type="button" aria-expanded="true" aria-controls="article-toc-list">' +
                '<span>文章目錄</span><span class="article-toc-toggle-mark" aria-hidden="true">−</span>' +
            '</button>' +
            '<nav class="article-toc-list" id="article-toc-list" aria-label="文章目錄"></nav>';

        var list = toc.querySelector('.article-toc-list');
        headings.forEach(function (heading) {
            var link = document.createElement('a');
            link.className = 'article-toc-link toc-' + heading.tagName.toLowerCase();
            link.href = '#' + heading.id;
            link.textContent = heading.textContent;
            list.appendChild(link);
        });

        var toggle = toc.querySelector('.article-toc-toggle');
        toggle.addEventListener('click', function () {
            var collapsed = toc.classList.toggle('is-collapsed');
            toggle.setAttribute('aria-expanded', String(!collapsed));
            toc.querySelector('.article-toc-toggle-mark').textContent = collapsed ? '+' : '−';
        });
        sidebar.appendChild(toc);

        if ('IntersectionObserver' in window) {
            if (headingObserver) headingObserver.disconnect();
            headingObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    list.querySelectorAll('.article-toc-link').forEach(function (link) {
                        link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
                    });
                });
            }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });
            headings.forEach(function (heading) { headingObserver.observe(heading); });
        }
    }

    function enhanceArticle(article) {
        if (!article || article.dataset.readingTools === 'true') return;
        article.dataset.readingTools = 'true';
        activeArticle = article;
        ensureProgress();
        progressBar.parentElement.classList.add('is-active');
        enhanceCodeBlocks(article);
        buildToc(article);
        requestProgressUpdate();
    }

    function scan() {
        var article = content.querySelector('.article-body');
        if (article) enhanceArticle(article);
    }

    var observer = new MutationObserver(scan);
    observer.observe(content, { childList: true, subtree: true });
    window.addEventListener('scroll', requestProgressUpdate, { passive: true });
    window.addEventListener('resize', requestProgressUpdate, { passive: true });
    window.addEventListener('pageshow', requestProgressUpdate);
    scan();
})();
