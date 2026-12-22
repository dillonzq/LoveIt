// Starts the comment system of the page when the reader gets near the comments, so that a
// visit that does not reach them loads none of it. Until then, its scripts and styles are in
// a <template> (layouts/_partials/comment.html), whose content the browser does not load.

// Gitalk, giscus and utterances send the reader back with one of these after signing in.
const SIGN_IN_PARAMS = ['code', 'giscus', 'utterances'];

// Whether the URL asks for the comments: the reader comes back from signing in, or the hash is
// the comments section or no element of the page, as in a link to one comment.
const isRequested = root => {
    const params = new URLSearchParams(window.location.search);
    if (SIGN_IN_PARAMS.some(name => params.has(name))) return true;
    const hash = window.location.hash.slice(1);
    if (!hash) return false;
    let id = hash;
    try {
        id = decodeURIComponent(hash);
    } catch {
        // A malformed escape: keep the hash as it is.
    }
    const target = document.getElementById(hash) || document.getElementById(id);
    return !target || root.contains(target);
};

// Puts the scripts and styles of the comment system in the page, in place of the template.
// Resolves once each has loaded or failed: a feature without its library reports the error.
const insertAssets = (root, isDark) => {
    const template = root.querySelector('template.comment-assets');
    if (!template) return Promise.resolve();
    const content = document.importNode(template.content, true);
    // The Telegram widget reads its options from its script, once.
    if (isDark) content.querySelector('script[data-comments-app-website]')?.setAttribute('data-dark', '1');
    const assets = [...content.querySelectorAll('script[src]:not([nomodule]), link[rel~="stylesheet"]')];
    const loaded = assets.map(element => new Promise(resolve => {
        // Inserted scripts are async by default; these run in order, as in the page.
        if (element.localName === 'script') element.async = false;
        element.addEventListener('load', resolve);
        element.addEventListener('error', resolve);
    }));
    template.replaceWith(content);
    return Promise.all(loaded);
};

// assets/css/_partial/_single/_comment.scss keeps a screen of room for the comments, so that a
// jump to them ends at their top although they are not there yet. Gives the room back once that
// does not scroll the page: when the page can be scrolled as far as it is without the part of
// the room that the comments leave empty. Few comments never fill it, so a reader who is at the
// end of the page keeps it until they scroll up.
const releaseRoom = root => {
    const comment = root.querySelector('.comment');
    const page = document.documentElement;
    const release = () => {
        const end = root.getBoundingClientRect().bottom - parseFloat(getComputedStyle(root).paddingBottom);
        const empty = end - comment.getBoundingClientRect().bottom;
        // 0 on a page that fits on the screen. The heights of the page are rounded.
        const maxScrollTop = Math.max(page.scrollHeight - empty - page.clientHeight, 0);
        if (page.scrollTop > maxScrollTop + 1) return;
        observer.disconnect();
        window.removeEventListener('scroll', release);
        root.removeAttribute('data-pending');
    };
    // Calls back at first too, and then as the comments show.
    const observer = new ResizeObserver(release);
    observer.observe(comment);
    window.addEventListener('scroll', release, { passive: true });
};

export default function initComments(theme, systems) {
    const root = document.getElementById('comments');
    // A site's own layout without the section.
    if (!root) {
        theme.start(systems);
        return;
    }
    // No comments will show where the URL of their server is not valid (layouts/_partials/comment.html).
    if (!root.querySelector('.comment')) root.removeAttribute('data-pending');
    let started = false;
    const start = requested => {
        if (started) return;
        started = true;
        observer.disconnect();
        window.removeEventListener('hashchange', onHashChange);
        const assets = insertAssets(root, theme.isDark);
        // The module of the comment system downloads beside its library, and starts after it.
        theme.start(systems.map(system => ({
            ...system,
            load: () => Promise.all([system.load(), assets]).then(([module]) => module),
        })));
        if (!root.hasAttribute('data-pending')) return;
        // A jump to the comments needs the room until its smooth scrolling ends.
        if (requested) window.setTimeout(() => releaseRoom(root), 3000);
        else releaseRoom(root);
    };
    const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) start(false);
    }, { rootMargin: '400px 0px' });
    const onHashChange = () => {
        if (isRequested(root)) start(true);
    };
    if (isRequested(root)) {
        start(true);
        return;
    }
    window.addEventListener('hashchange', onHashChange);
    observer.observe(root);
}
