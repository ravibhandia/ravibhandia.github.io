(() => {
    function readingView() {
        const view = new URL(location.href).searchParams.get('view');
        if (view === 'gallery' || view === 'classic') return view;
        return ['#gallery', '#shelf'].includes(location.hash) ? 'gallery' : 'classic';
    }

    const drawings = document.querySelector('.marginalia');
    const corners = document.querySelector('.corners');
    const toggle = document.querySelector('.view-switch');
    const links = document.querySelectorAll('[data-view]');
    const classic = document.getElementById('classic');
    const gallery = document.getElementById('editions');
    const video = gallery.querySelector('video');
    const play = gallery.querySelector('.play-hold');

    function showCover() {
        video.controls = false;
        play.hidden = false;
    }
    showCover();
    play.addEventListener('click', () => {
        play.hidden = true;
        video.controls = true;
        video.focus({preventScroll:true});
        video.play().catch(showCover);
    });
    video.addEventListener('ended', () => {
        showCover();
        if (document.activeElement === video) play.focus({preventScroll:true});
    });

    function display(view) {
        if (view !== 'gallery') video.pause();
        document.documentElement.dataset.home = view;
        classic.hidden = view !== 'classic';
        gallery.hidden = view !== 'gallery';
        drawings.hidden = view !== 'gallery';
        corners.hidden = view !== 'classic';
        document.querySelector('meta[name="theme-color"]').content = view === 'classic' ? '#1a1a1a' : '#191a18';
        resetCorners();
        toggle.setAttribute('aria-checked', String(view === 'classic'));
        links.forEach(link => {
            if (link.dataset.view === view) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
    }

    function select(view) {
        if (view === document.documentElement.dataset.home && !location.hash) return;
        const url = '?view=' + view;
        try { history.pushState(null, '', url); }
        catch { location.assign(url); return; }
        const leavingClassic = classic.contains(document.activeElement) || corners.contains(document.activeElement);
        display(view);
        if (leavingClassic) toggle.focus({preventScroll:true});
        window.scrollTo({top:0, behavior:'instant'});
    }

    links.forEach(link => link.addEventListener('click', event => {
        if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        select(link.dataset.view);
    }));
    toggle.addEventListener('click', () => select(classic.hidden ? 'classic' : 'gallery'));
    toggle.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        select(event.key === 'ArrowLeft' ? 'gallery' : 'classic');
    });

    // Only the artwork moves. The four hit targets stay anchored to the viewport.
    const anchors = [...corners.querySelectorAll('.corner')];
    const maze = corners.querySelector('.maze .trace');
    const walker = corners.querySelector('.walker');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const compact = matchMedia('(max-width: 900px)');
    let active, touchPreview, pointerType, frame;

    function resetCorners() {
        cancelAnimationFrame(frame);
        if (active) {
            active.removeAttribute('style');
            active.classList.remove('open');
        }
        active = touchPreview = null;
    }

    function preview(link, amount = 1, x = 0, y = 0) {
        if (active !== link) resetCorners();
        active = link;
        link.classList.toggle('open', amount > .55);
        link.style.setProperty('--near', amount);
        link.style.setProperty('--dx', x + 'px');
        link.style.setProperty('--dy', y + 'px');
        if (link.contains(maze)) {
            const point = maze.getPointAtLength(maze.getTotalLength() * amount);
            walker.setAttribute('transform', `translate(${point.x} ${point.y})`);
        }
    }

    function approach(x, y) {
        const link = anchors[(y > innerHeight / 2 ? 2 : 0) + (x > innerWidth / 2 ? 1 : 0)];
        const box = link.getBoundingClientRect();
        const dx = x - box.left - box.width / 2;
        const dy = y - box.top - box.height / 2;
        const distance = Math.hypot(dx, dy);
        const radius = Math.min(365, innerWidth * .46, innerHeight * .55);
        if (compact.matches || reduced.matches || distance >= radius) {
            if (link.matches(':hover')) preview(link);
            else resetCorners();
            return;
        }
        const progress = Math.min(1, (radius - distance) / (radius * .72));
        const amount = progress * progress * (3 - 2 * progress);
        preview(link, amount, dx * .13 * amount, dy * .13 * amount);
    }

    window.addEventListener('pointermove', event => {
        if (corners.hidden || event.pointerType === 'touch') return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => approach(event.clientX, event.clientY));
    });
    document.documentElement.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'touch') resetCorners();
    });
    corners.addEventListener('focusin', event => {
        if (event.target.matches(':focus-visible')) preview(event.target);
    });
    corners.addEventListener('focusout', resetCorners);

    // Touch has no hover: tap once to peek and again to follow the link.
    corners.addEventListener('pointerdown', event => { pointerType = event.pointerType; });
    corners.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link || !event.detail || (event.pointerType || pointerType) !== 'touch' || touchPreview === link) return;
        event.preventDefault();
        preview(link);
        touchPreview = link;
    }, true);
    document.addEventListener('pointerdown', event => {
        if (!corners.contains(event.target)) resetCorners();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') resetCorners();
    });
    window.addEventListener('blur', resetCorners);
    window.addEventListener('resize', resetCorners);
    window.addEventListener('scroll', () => { if (touchPreview) resetCorners(); });
    window.addEventListener('popstate', () => display(readingView()));
    toggle.hidden = false;
    display(readingView());
})();
