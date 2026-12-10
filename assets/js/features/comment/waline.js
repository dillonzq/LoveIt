import { showCount } from '../../util.js';

// Waline's server URL as Waline.init takes it: without a trailing slash, and with
// https:// when it has no scheme.
const serverURL = url => {
    const trimmed = url.replace(/\/$/, '');
    return /^(?:https?:)?\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
};

// Mirrors the total that the Waline widget shows once its comments load: the number
// in its header, or 0 when it shows that there are no comments. This is the count
// the reader sees, with their own comments that await moderation. While the widget
// reloads its comments, or when it cannot, the count is hidden.
const followCommentCount = (widget, element) => {
    const update = () => {
        const number = widget.querySelector('.wl-meta-head .wl-count > .wl-num');
        if (number) showCount(element, Number(number.textContent));
        else showCount(element, widget.querySelector('.wl-empty') ? 0 : NaN);
    };
    new MutationObserver(update).observe(widget, { childList: true, subtree: true, characterData: true });
    update();
};

export default function initWaline(theme) {
    const { pageview, comment, ...config } = theme.config.comment.waline;
    // Waline looks up the comments by the path, which it decodes once.
    Waline.init(config);

    const commentCount = comment && document.querySelector('.post-meta .waline-comment');
    const widget = document.querySelector(config.el);
    if (commentCount && widget) followCommentCount(widget, commentCount);

    const pageviewCount = pageview && document.querySelector('.post-meta .waline-pageview');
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
