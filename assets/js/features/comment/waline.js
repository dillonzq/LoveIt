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
    element.querySelector('[data-count]').textContent = count.toLocaleString();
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
    const options = { serverURL: serverURL(config.serverURL), lang: config.lang };
    if (pageview) {
        Waline.updatePageview({ ...options, path })
            .then(([counter] = []) => showCount('.waline-pageview', counter?.time))
            .catch(error => console.warn('Waline could not count the page view.', error));
    }
    if (comment) {
        Waline.fetchCommentCount({ ...options, paths: [path] })
            .then(([count] = []) => showCount('.waline-comment', count))
            .catch(error => console.warn('Waline could not load the comment count.', error));
    }
}
