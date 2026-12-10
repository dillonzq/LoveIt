import { showCount } from '../../util.js';

// Twikoo gives its comment box, icon buttons and Markdown link no accessible names, and the
// nickname, email and website fields only their placeholder ("Optional"). Names them, also as
// Twikoo adds comments and reply forms.
const nameControls = (container, labels) => {
    const name = (element, label) => {
        if (label && element.getAttribute('aria-label') !== label) element.setAttribute('aria-label', label);
    };
    const update = () => {
        container.querySelectorAll('.tk-submit textarea').forEach(element => name(element, labels.comment));
        container.querySelectorAll('.tk-meta-input__item').forEach(item => {
            const input = item.querySelector('input');
            if (input) name(input, item.querySelector('.tk-input-group__prepend')?.textContent.trim());
        });
        container.querySelectorAll('a.__markdown').forEach(element => name(element, element.getAttribute('alt')));
        container.querySelectorAll('.tk-action').forEach(action => {
            const buttons = [...action.querySelectorAll('.tk-action-link')];
            // "Delete", on the reader's own comments, comes before "Like": without it, Vue leaves a comment
            // node in its place. "Dislike" shows unless the server turns it off.
            const own = buttons.length && action.firstChild === buttons[0];
            const names = [labels.like, labels.dislike, labels.reply];
            if (own) names.unshift(labels.delete);
            if (buttons.length < names.length) names.splice(-2, 1);
            // The icons carry the names, so that the count beside them is still read.
            buttons.forEach((button, index) => button.querySelectorAll('.tk-action-icon').forEach(icon => {
                icon.setAttribute('role', 'img');
                name(icon, names[index]);
            }));
        });
    };
    new MutationObserver(update).observe(container, { childList: true, subtree: true });
    update();
};

export default function initTwikoo(theme) {
    const { labels, ...config } = theme.config.comment.twikoo;
    const container = document.querySelector(config.el);
    if (container && labels) nameControls(container, labels);

    // Twikoo counts the view itself where the page has a #twikoo_visitors element, except on
    // localhost, and writes the count there before init resolves. The element stays empty when
    // Twikoo does not count the view or cannot load the count.
    const ready = twikoo.init(config);
    const pageview = document.querySelector('.post-meta .twikoo-pageview');
    if (!pageview) return;
    ready.then(() => {
        const count = pageview.querySelector('[data-count]').textContent;
        showCount(pageview, count ? Number(count) : NaN);
    });
}
