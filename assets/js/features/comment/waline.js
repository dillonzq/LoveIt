// Waline's server URL as Waline.init takes it: without a trailing slash, and with
// https:// when it has no scheme.
const serverURL = url => {
    const trimmed = url.replace(/\/$/, '');
    return /^(?:https?:)?\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
};

// Shows a count in the post meta, which stays hidden while it loads and if it fails.
const showCount = (selector, count) => {
    const element = document.querySelector(selector);
    if (!element || typeof count !== 'number') return;
    element.querySelector('[data-count]').textContent = count.toLocaleString(document.documentElement.lang || undefined);
    element.hidden = false;
};

export default function initWaline(theme) {
    const { pageview, comment, ...config } = theme.config.comment.waline;
    // Waline looks up the comments by the path, which it decodes once.
    Waline.init(config);
    if (!pageview && !comment) return;

    // The counts use the same decoded path. Waline's own page view counter would use the
    // path as the browser has it, percent-encoded outside ASCII, unlike its comments and
    // unlike the page views that Valine stored.
    let path = window.location.pathname;
    try {
        path = decodeURI(path);
    } catch {
        // A malformed escape: keep the path as it is, as Waline does.
    }
    const options = { serverURL: serverURL(config.serverURL), lang: config.lang, path };
    if (pageview) {
        // Older Waline servers answer with the count itself, newer ones with { time }.
        Waline.updatePageview(options)
            .then(([counter] = []) => showCount('.waline-pageview', typeof counter === 'number' ? counter : counter?.time))
            .catch(error => console.warn('Waline could not count the page view.', error));
    }
    if (comment) {
        // The count of the comment list, which is the one the comments show: the count API
        // takes a list of paths separated by commas, which a path may contain.
        Waline.getComment({ ...options, page: 1, pageSize: 1, sortBy: 'insertedAt_desc' })
            .then(data => showCount('.waline-comment', data?.count))
            .catch(error => console.warn('Waline could not load the comment count.', error));
    }
}
