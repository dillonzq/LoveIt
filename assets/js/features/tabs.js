// Tabs (layouts/_shortcodes/tabs.html): turns the blocks that fold one another into tabs
// as the ARIA Authoring Practices describe them.
const setAttributes = ($element, attributes) => {
    for (const [name, value] of Object.entries(attributes)) $element.setAttribute(name, value);
    return $element;
};

export default function initTabs() {
    const all = [];
    for (const $tabs of document.querySelectorAll('.loveit-tabs')) {
        const $active = document.activeElement;
        const $list = setAttributes(document.createElement('div'), { role: 'tablist' });
        if ($tabs.dataset.label) $list.setAttribute('aria-label', $tabs.dataset.label);
        // The reader may have opened another block already.
        let current = Math.max(0, [...$tabs.children].findIndex($details => $details.open));
        const items = [...$tabs.children].map(($details, i) => {
            const $summary = $details.querySelector('summary');
            const title = $summary.textContent;
            const [tabId, panelId] = ['tab', 'panel'].map(part => `${$details.getAttribute('name')}-${part}-${i}`);
            const $tab = setAttributes(document.createElement('button'), { type: 'button', role: 'tab', id: tabId, 'aria-controls': panelId });
            $tab.textContent = title;
            const $panel = setAttributes($details.querySelector('.tab-content'), { role: 'tabpanel', id: panelId, 'aria-labelledby': tabId, 'data-title': title });
            // The mark of a heading in a panel is not shown.
            const isPlain = !$panel.querySelector('a[href]:not(.header-mark), button, input, select, textarea, summary, iframe, audio, video, [tabindex="0"]');
            return { $summary, $tab, $panel, title, isPlain };
        });
        const show = index => {
            current = index;
            items.forEach(({ $tab, $panel, isPlain }, i) => {
                $tab.setAttribute('aria-selected', i === index);
                $tab.tabIndex = i === index ? 0 : -1;
                if (i === index) {
                    $panel.removeAttribute('hidden');
                    $panel.removeAttribute('aria-hidden');
                    // The keyboard reaches a panel through what it holds, or else the panel itself.
                    if (isPlain) $panel.tabIndex = 0;
                } else {
                    // The browser finds text and link targets in these panels, and then shows them. The empty
                    // panel itself would still take the focus and be there for screen readers.
                    $panel.setAttribute('hidden', 'until-found');
                    $panel.setAttribute('aria-hidden', 'true');
                    $panel.removeAttribute('tabindex');
                }
            });
        };
        const tabs = { $tabs, group: $tabs.dataset.group, $page: $tabs.closest('.single'), items, show };
        all.push(tabs);
        const select = index => {
            if (index === current) return;
            show(index);
            // Tabs of the same group on the page follow, if they have the title. Those inside or around these
            // tabs do not: they could hide the panel just shown.
            if (tabs.group) for (const other of all) {
                if (other.group !== tabs.group || other.$page !== tabs.$page
                    || other.$tabs.contains($tabs) || $tabs.contains(other.$tabs)) continue;
                const match = other.items.findIndex(({ title }) => title === items[index].title);
                if (match >= 0) other.show(match);
            }
        };
        // Tabs above these may change their height: keep these in place. For a link target or text it
        // finds, the browser scrolls by itself.
        const selectInPlace = index => {
            const { top } = $list.getBoundingClientRect();
            select(index);
            const shift = Math.round($list.getBoundingClientRect().top - top);
            if (shift) window.scrollBy({ top: shift, behavior: 'instant' });
        };
        items.forEach(({ $tab, $panel }, i) => {
            $tab.addEventListener('click', () => selectInPlace(i));
            $panel.addEventListener('beforematch', event => {
                // Not for tabs in this panel: if it is hidden too, it gets its own event.
                if (event.target !== $panel) return;
                select(i);
                // The browser removes this itself. Without it, it would not open the closed blocks around these tabs.
                $panel.setAttribute('hidden', 'until-found');
            });
        });
        $list.addEventListener('keydown', event => {
            if (event.ctrlKey || event.altKey || event.metaKey) return;
            const step = getComputedStyle($list).direction === 'rtl' ? -1 : 1;
            const next = { ArrowRight: current + step, ArrowLeft: current - step, Home: 0, End: items.length - 1 }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            selectInPlace((next + items.length) % items.length);
            items[current].$tab.focus();
        });
        show(current);
        $list.append(...items.map(({ $tab }) => $tab));
        $tabs.replaceChildren($list, ...items.map(({ $panel }) => $panel));
        $tabs.classList.add('is-ready');
        // The title of a block, or something moved with a panel, had the focus.
        const $focus = items.some(({ $summary }) => $summary === $active) ? items[current].$tab : $active;
        if ($tabs.contains($focus)) $focus.focus({ preventScroll: true });
    }
}
