import { PAGE_CONTENT, forEach } from '../util.js';
import { initSheet, isOpen } from '../sheet.js';

// The table of contents of a page (layouts/_partials/single/toc-auto.html). Beside the page, it
// follows the scroll and highlights the section being read. On narrow screens, where a button opens
// it, it highlights the section when it opens.
// Beside the page, the same button hides it, on all pages until the reader shows it again.
export default function initToc(theme) {
    const $toc = document.querySelector('div#toc-auto');
    const $tocCore = $toc.querySelector('#TableOfContents');
    const $tocContentAuto = $toc.querySelector('.toc-content');
    const $content = document.querySelector(PAGE_CONTENT);
    const $page = document.getElementsByClassName('page')[0];
    const $main = $page.closest('main');
    const $button = document.querySelector('.toc-button');
    const $tocLinkElements = $tocCore.querySelectorAll('a:first-child');
    const $tocLiElements = $tocCore.getElementsByTagName('li');
    // In a documentation, the styles alone place the TOC, which needs a wider screen beside the page tree.
    const isDocs = Boolean($toc.closest('.docs'));
    const isBeside = () => !window.matchMedia(`only screen and (max-width: ${isDocs ? 1280 : 960}px)`).matches;

    let $headerLinkElements = [], $targetTocLinks = [];
    const findHeadings = () => {
        // Match headings inside the content so nothing around it with the same ID can become a TOC target.
        const $headings = $content.querySelectorAll(':is(h1, h2, h3, h4, h5, h6)[id]');
        const headingsById = new Map(Array.from($headings, $heading => [$heading.id, $heading]));
        const $tocTargets = Array.from($tocLinkElements, $tocLink => [$tocLink, headingsById.get($tocLink.getAttribute('href').slice(1))])
            .filter(([, $heading]) => $heading);
        $headerLinkElements = $tocTargets.map(([, $heading]) => $heading);
        $targetTocLinks = $tocTargets.map(([$tocLink]) => $tocLink);
    };

    // Where a link to a heading stops, from the top of the screen.
    const getStop = () => parseFloat(window.getComputedStyle($headerLinkElements[0]).scrollMarginTop);

    // Highlights the section being read and returns its index: the last one whose heading is where
    // a link to it stops or above. Before the first heading it is -1, and no section is highlighted.
    const highlight = () => {
        if (!$headerLinkElements.length) return -1;
        const line = getStop() + 12;
        const next = $headerLinkElements.findIndex($heading => $heading.getBoundingClientRect().top > line);
        const activeTocIndex = next === -1 ? $headerLinkElements.length - 1 : next - 1;
        // Read no layout until the active section is open again: closed, a scrolled TOC would return to its top.
        forEach($tocLinkElements, $tocLink => { $tocLink.classList.remove('active'); });
        forEach($tocLiElements, $tocLi => { $tocLi.classList.remove('has-active'); });
        if (activeTocIndex === -1) return -1;
        $targetTocLinks[activeTocIndex].classList.add('active');
        let $parent = $targetTocLinks[activeTocIndex].parentElement;
        while ($parent !== $tocCore) {
            $parent.classList.add('has-active');
            $parent = $parent.parentElement.parentElement;
        }
        return activeTocIndex;
    };

    // Leaves room above the footer for the last heading to scroll up to where its link stops, so that the
    // last sections are highlighted too. A page that fits on the screen gets none. The minimum height of
    // <main> (_partial/_single/_toc.css) only counts when the content is shorter.
    const makeRoom = () => {
        const $last = $headerLinkElements.at(-1);
        if (!$last) return;
        const main = $main.getBoundingClientRect();
        const { clientHeight, scrollHeight } = document.documentElement;
        const below = scrollHeight - window.scrollY - main.bottom;
        const scrolls = $page.getBoundingClientRect().bottom + window.scrollY + below > clientHeight;
        const height = $last.getBoundingClientRect().top - main.top - getStop() + clientHeight - below;
        if (scrolls) $main.style.setProperty('--main-min-height', `${Math.ceil(height)}px`);
        else $main.style.removeProperty('--main-min-height');
    };

    // The scroll handler of the current placement; each placement measures the page anew.
    let onScroll;
    const place = () => {
        if (onScroll) theme.scrollEventSet.delete(onScroll);
        onScroll = undefined;
        findHeadings();
        const beside = isBeside();
        const hidden = $toc.classList.contains('is-hidden');
        // The browser itself tells whether the sheet is open.
        if (beside) $button?.setAttribute('aria-expanded', String(!hidden));
        else $button?.removeAttribute('aria-expanded');
        if (beside && isOpen($toc)) $toc.hidePopover();
        if (beside && !hidden) {
            makeRoom();
            onScroll = isDocs ? follow() : placeBeside();
            onScroll();
            theme.scrollEventSet.add(onScroll);
        } else {
            $toc.removeAttribute('style');
            $main.style.removeProperty('--main-min-height');
        }
    };

    // Highlights the active section on each scroll, after which `position` moves the TOC.
    const follow = position => {
        // Re-check that the active link is visible after every placement, e.g. on resize.
        let lastActiveTocIndex = -1;
        return () => {
            const activeTocIndex = highlight();
            position?.();

            // When the active section changes, scroll it into view inside the TOC only,
            // leaving the page scroll alone and the reader free to browse the TOC otherwise.
            if (activeTocIndex !== lastActiveTocIndex) {
                lastActiveTocIndex = activeTocIndex;
                if (activeTocIndex === -1) $tocContentAuto.scrollTop = 0;
                else if ($tocContentAuto.scrollHeight > $tocContentAuto.clientHeight) {
                    const box = $tocContentAuto.getBoundingClientRect();
                    const link = $targetTocLinks[activeTocIndex].getBoundingClientRect();
                    if (link.top < box.top) $tocContentAuto.scrollTop += Math.floor(link.top - box.top);
                    else if (link.bottom > box.bottom) $tocContentAuto.scrollTop += Math.ceil(link.bottom - box.bottom);
                }
            }
        };
    };

    const placeBeside = () => {
        const rect = $page.getBoundingClientRect();
        // The TOC sits beside the page on its inline-end side: right in LTR, left in RTL.
        const gap = 20;
        const width = rect.left - 2 * gap;
        const isRtl = window.getComputedStyle($toc).direction === 'rtl';
        $toc.style.left = `${isRtl ? rect.left - gap - width : rect.right + gap}px`;
        $toc.style.maxWidth = `${width}px`;
        $toc.style.visibility = 'visible';
        // It stays on screen below the header, all the way to the end of the page. This is the margin
        // above the title of the page (_page/_single.css), so that both start on one line.
        const gapTop = 1.5 * parseFloat(window.getComputedStyle(document.documentElement).fontSize);
        const $header = document.getElementById('header-desktop');
        const headerIsFixed = document.body.getAttribute('data-header-desktop') !== 'normal';
        const headerBottom = headerIsFixed ? $header.offsetHeight : $header.getBoundingClientRect().bottom + window.scrollY;
        return follow(() => {
            // A header that scrolls away takes the TOC along until the TOC reaches the top of the screen.
            const scrollsAlong = !headerIsFixed && theme.newScrollTop < headerBottom;
            const headerHeight = headerIsFixed ? headerBottom : Math.max(0, headerBottom - theme.newScrollTop);
            $toc.style.position = scrollsAlong ? 'absolute' : 'fixed';
            $toc.style.top = `${(scrollsAlong ? headerBottom : headerHeight) + gapTop}px`;
            // Longer contents scroll inside it.
            $toc.style.maxHeight = `calc(100vh - ${headerHeight + 2 * gapTop}px)`;
        });
    };

    if ($button) {
        // A heading can have the same ID, and in a documentation it comes first.
        forEach(document.querySelectorAll('[popovertarget="toc-auto"]'), $target => { $target.popoverTargetElement = $toc; });
        // Reading and writing localStorage throws when the browser blocks site data.
        try { $toc.classList.toggle('is-hidden', window.localStorage.getItem('toc') === 'hidden'); } catch {}
        $button.addEventListener('click', event => {
            if (!isBeside()) return;
            // Not as a sheet
            event.preventDefault();
            const hidden = $toc.classList.toggle('is-hidden');
            try { window.localStorage.setItem('toc', hidden ? 'hidden' : 'shown'); } catch {}
            place();
        });
        initSheet($toc, $tocContentAuto, '.toc-button', () => {
            const $link = $targetTocLinks[highlight()];
            if (!$link) $tocContentAuto.scrollTop = 0;
            return $link;
        });
        // Closes when the reader follows a link.
        $toc.addEventListener('click', ({ target }) => {
            if (target.closest('a') && isOpen($toc)) $toc.hidePopover();
        });
    }

    place();
    theme.resizeEventSet.add(place);
    // Folding a block moves the headings below it without a scroll.
    new ResizeObserver(() => {
        if (!onScroll) return;
        makeRoom();
        onScroll();
    }).observe($page);
    // The theme starts before the DOMContentLoaded handlers of later scripts, which can change
    // the header, and before images and web fonts have loaded: place the TOC again then.
    if (document.readyState !== 'complete') window.addEventListener('load', place, { once: true });
    if (document.fonts && document.fonts.status === 'loading') document.fonts.ready.then(place);
}
