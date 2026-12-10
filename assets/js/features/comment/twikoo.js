import { showCount } from '../../util.js';

export default function initTwikoo(theme) {
    // Twikoo counts the view itself where the page has a #twikoo_visitors element, except on
    // localhost, and writes the count there before init resolves. The element stays empty when
    // Twikoo does not count the view or cannot load the count.
    const ready = twikoo.init(theme.config.comment.twikoo);
    const pageview = document.querySelector('.post-meta .twikoo-pageview');
    if (!pageview) return;
    ready.then(() => {
        const count = pageview.querySelector('[data-count]').textContent;
        showCount(pageview, count ? Number(count) : NaN);
    });
}
