import { initSheet, isOpen } from '../sheet.js';

// The page tree of a documentation (layouts/_partials/docs/sidebar.html): beside the page, or on
// narrow screens a sheet that a button opens.
export default function initDocsNav() {
    const $nav = document.getElementById('loveit:docs-nav');
    const $list = $nav.querySelector('.toc-content');
    const narrow = window.matchMedia('only screen and (max-width: 960px)');

    initSheet($nav, $list, '.docs-button', () => $nav.querySelector('[aria-current]'));
    narrow.addEventListener('change', () => { if (isOpen($nav)) $nav.hidePopover(); });
    // The next page opens with the tree where it is now. As a sheet it has no scroll position while closed.
    window.addEventListener('pagehide', () => {
        if (narrow.matches) return;
        try { window.sessionStorage.setItem(`docs-nav:${$nav.dataset.root}`, $list.scrollTop); } catch {}
    });
}
