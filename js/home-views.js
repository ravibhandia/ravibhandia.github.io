(() => {
    const menu = document.querySelector('.masthead');
    const links = [...menu.querySelectorAll('[data-view]')];
    const views = links.map(link => link.dataset.view);
    const key = 'ravi.home.view';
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

    const prototypes = menu.querySelector('.prototypes');
    function dismiss(event) {
        if (!prototypes.contains(event.target)) prototypes.open = false;
    }
    document.addEventListener('click', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !prototypes.open) return;
        prototypes.open = false;
        prototypes.querySelector('summary').focus();
    });
    window.addEventListener('pageshow', () => { prototypes.open = false; });

    function display(view) {
        prototypes.open = false;
        if (view !== 'gallery') video.pause();
        document.documentElement.dataset.home = view;
        classic.hidden = view !== 'classic';
        gallery.hidden = view !== 'gallery';
        links.forEach(link => {
            if (link.dataset.view === view) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        try { localStorage.setItem(key, view); } catch { /* Storage is optional. */ }
    }

    function load() {
        const requested = new URL(location.href).searchParams.get('view');
        let stored;
        try { stored = localStorage.getItem(key); } catch {}
        const view = [requested, history.state?.home, stored].find(v => views.includes(v)) || 'gallery';
        display(view);
        // Preserve the initial view for Back, even if the URL was just "/".
        try { history.replaceState({home:view}, ''); } catch {}
    }
    links.forEach(link => link.addEventListener('click', event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const view = link.dataset.view;
        if (view === document.documentElement.dataset.home && !location.hash) {
            event.preventDefault();
            return;
        }
        try { history.pushState({home:view}, '', link.href); } catch { return; }
        event.preventDefault();
        display(view);
        window.scrollTo({top:0, behavior:'instant'});
    }));
    window.addEventListener('popstate', load);
    load();
    menu.hidden = false;
})();
