(() => {
    const menu = document.querySelector('.masthead');
    const links = [...menu.querySelectorAll('[data-view]')];
    const views = links.map(link => link.dataset.view);
    const key = 'ravi.home.view';
    const classic = document.getElementById('classic');
    const gallery = document.getElementById('editions');

    function display(view) {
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
