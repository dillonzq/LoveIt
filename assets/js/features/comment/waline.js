import { showCount } from '../../util.js';

// Waline's server URL as Waline.init takes it: without a trailing slash, and with
// https:// when it has no scheme.
const serverURL = url => {
    const trimmed = url.replace(/\/$/, '');
    return /^(?:https?:)?\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
};

export default function initWaline(theme) {
    const { pageview, ...config } = theme.config.comment.waline;
    // Waline looks up the comments by the path, which it decodes once.
    Waline.init(config);

    const pageviewCount = pageview && document.querySelector('.waline-pageview');
    if (pageviewCount) {
        // Page views are counted by the same decoded path. Waline's own page view counter
        // would use the path as the browser has it, percent-encoded outside ASCII, unlike
        // its comments and unlike the page views that Valine stored.
        let path = window.location.pathname;
        try {
            path = decodeURI(path);
        } catch {
            // A malformed escape: keep the path as it is, as Waline does.
        }
        // Older Waline servers answer with the count itself, newer ones with { time }.
        Waline.updatePageview({ serverURL: serverURL(config.serverURL), lang: config.lang, path })
            .then(([counter] = []) => showCount(pageviewCount, typeof counter === 'number' ? counter : counter?.time))
            .catch(error => console.warn('Waline could not count the page view.', error));
    }
}
