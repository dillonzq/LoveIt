// What the TOC and the page tree of a documentation share: a sheet that the button opens, with a list of links.

export const isOpen = $sheet => 'popover' in $sheet && $sheet.matches(':popover-open');

// `getCurrent` returns the link that shows when the sheet opens, if any.
export function initSheet($sheet, $list, button, getCurrent) {
    if (!('popover' in $sheet)) return;
    $sheet.addEventListener('toggle', ({ newState }) => {
        const $link = newState === 'open' && getCurrent();
        if (!$link) return;
        // The sheet can still be moving in: compare the two as they are.
        const box = $list.getBoundingClientRect();
        const link = $link.getBoundingClientRect();
        if (link.top < box.top || link.bottom > box.bottom) $list.scrollTop += link.top - box.top - $list.clientHeight / 3;
    });
    // Closes when the keyboard leaves it. The button closes it by itself.
    // Safari gives no focus to a link it presses, but to the element around the sheet that can have it.
    document.addEventListener('focusin', ({ target }) => {
        if (!target.matches(button) && !$sheet.contains(target) && !target.contains($sheet) && isOpen($sheet)) $sheet.hidePopover();
    });
    // Before iOS 18.3, a tap outside closes a popover only if the document listens for presses (https://webkit.org/b/267688).
    document.addEventListener('pointerdown', () => {});
    closeOnSwipe($sheet, $list);
}

// Lets a finger pull down an open sheet to close it, except where its list still scrolls up.
function closeOnSwipe($sheet, $list) {
    let start, previous, current;
    const release = () => {
        start = current = undefined;
        $sheet.style.translate = $sheet.style.transition = '';
    };
    $sheet.addEventListener('touchstart', ({ touches, target, timeStamp }) => {
        // A second finger zooms, and in a zoomed page one finger moves the view.
        const swipes = touches.length === 1 && !(window.visualViewport?.scale > 1)
            && isOpen($sheet) && window.matchMedia('only screen and (max-width: 960px)').matches
            && !($list.contains(target) && $list.scrollTop > 0);
        release();
        if (swipes) start = { x: touches[0].clientX, y: touches[0].clientY, time: timeStamp };
    }, { passive: true });
    $sheet.addEventListener('touchmove', event => {
        if (!start) return;
        const x = event.touches[0].clientX - start.x;
        const y = event.touches[0].clientY - start.y;
        if (!current) {
            // A finger that taps moves a little too, and a prevented move is no tap for Safari.
            if (Math.hypot(x, y) < 6) return;
            // From here on, the browser scrolls unless the move is prevented.
            if (y <= Math.abs(x) || !event.cancelable) {
                start = undefined;
                return;
            }
        }
        event.preventDefault();
        previous = current || { y: 0, time: start.time };
        current = { y: Math.max(0, y), time: event.timeStamp };
        $sheet.style.transition = 'none';
        $sheet.style.translate = `0 ${current.y}px`;
    }, { passive: false });
    $sheet.addEventListener('touchend', ({ timeStamp }) => {
        // Pulled down by a quarter, or flicked: more than half a pixel per millisecond
        const closes = current && (current.y > $sheet.offsetHeight / 4 || current.y - previous.y > (timeStamp - previous.time) / 2);
        release();
        if (closes && isOpen($sheet)) $sheet.hidePopover();
    });
    $sheet.addEventListener('touchcancel', release);
}
