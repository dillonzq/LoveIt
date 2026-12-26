// Helpers shared by the core and the feature modules.

// The content of a page, not that of the summaries in a list. It has no ID, which a heading could share.
export const PAGE_CONTENT = '.single:not(.summary) > .content';

export function forEach(elements, handler) {
    elements = elements || [];
    for (let i = 0; i < elements.length; i++) handler(elements[i]);
}

export function getScrollTop() {
    return (document.documentElement && document.documentElement.scrollTop) || document.body.scrollTop;
}

export function isMobile() {
    return window.matchMedia('only screen and (max-width: 680px)').matches;
}

export function isTocStatic() {
    return window.matchMedia('only screen and (max-width: 960px)').matches;
}

export function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Puts scripts and styles in the page, in place of the <template> that kept them from loading.
// Resolves once each has loaded or failed: a feature without its library reports the error.
export function insertAssets(template) {
    if (!template) return Promise.resolve();
    const content = document.importNode(template.content, true);
    const assets = [...content.querySelectorAll('script[src]:not([nomodule]), link[rel~="stylesheet"]')];
    const loaded = assets.map(element => new Promise(resolve => {
        // Inserted scripts are async by default; these run in order, as in the page.
        if (element.localName === 'script') element.async = false;
        element.addEventListener('load', resolve);
        element.addEventListener('error', resolve);
    }));
    template.replaceWith(content);
    return Promise.all(loaded);
}

// Copies text with the Clipboard API. Where it is missing or refused (pages
// served over plain HTTP, denied permission), falls back to execCommand on a
// hidden textarea, as clipboard.js did. Resolves to whether the text was copied.
export function copyText(text) {
    const fallback = () => {
        const $active = document.activeElement;
        const $textarea = document.createElement('textarea');
        $textarea.value = text;
        $textarea.setAttribute('readonly', '');
        $textarea.style.position = 'fixed';
        $textarea.style.top = '0';
        $textarea.style.opacity = '0';
        document.body.appendChild($textarea);
        $textarea.select();
        let copied = false;
        try {
            copied = document.execCommand('copy');
        } catch (_e) {
            copied = false;
        }
        $textarea.remove();
        if ($active && typeof $active.focus === 'function') $active.focus({ preventScroll: true });
        return copied;
    };
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(() => true, fallback);
    }
    return Promise.resolve(fallback());
}

// A count in the language of the page. Hugo can write a locale such as en_US, which
// Intl does not take; an unknown one falls back to the browser's formatting.
const formatCount = count => {
    const lang = document.documentElement.lang.replace(/_/g, '-');
    try {
        return count.toLocaleString(lang || undefined);
    } catch {
        return count.toLocaleString();
    }
};

// Shows a count in the post meta, or hides it while it loads and if it fails.
export function showCount(element, count) {
    if (!Number.isFinite(count)) {
        element.hidden = true;
        return;
    }
    element.querySelector('[data-count]').textContent = formatCount(count);
    element.hidden = false;
}
