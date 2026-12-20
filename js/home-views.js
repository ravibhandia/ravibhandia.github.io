(() => {
    const menu = document.querySelector('.masthead');
    const links = [...menu.querySelectorAll('[data-view]')];
    const views = links.map(link => link.dataset.view);
    const key = 'ravi.home.view';
    const themes = document.querySelectorAll('#themes button');
    const entries = document.querySelectorAll('.sheet a');

    function filter(selected) {
        const theme = selected.textContent.toLowerCase();
        let count = 0;
        themes.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
        entries.forEach(entry => {
            entry.hidden = theme !== 'all' && entry.dataset.theme !== theme;
            if (!entry.hidden) count++;
        });
        document.getElementById('count').textContent = count === 1 ? '1 entry' : count + ' entries';
    }
    themes.forEach(button => button.addEventListener('click', () => filter(button)));

    function display(view) {
        document.documentElement.dataset.home = view;
        document.querySelectorAll('[data-layout]').forEach(section => {
            section.hidden = !section.dataset.layout.split(' ').includes(view);
        });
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
        try { history.pushState({home:view}, '', link.href); } catch { return; }
        event.preventDefault();
        display(view);
        filter(themes[0]);
        window.scrollTo({top:0, behavior:'instant'});
    }));
    window.addEventListener('popstate', load);
    load();
    document.getElementById('classic').hidden = true;
    document.getElementById('editions').hidden = false;
    menu.hidden = false;
})();
