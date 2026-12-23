// The linked images of the content open in a lightbox. PhotoSwipe is an ES module: this one
// imports its small part, which binds the links, and the first click imports the rest.
// Only this file knows PhotoSwipe; the templates write plain links.

// Until 0.5.0, also the links that a site's own templates and content write for lightGallery.
const LINKS = 'a.lightbox-link, a.lightgallery';

// PhotoSwipe lays a slide out by the size of its image. The build writes it on the link for the
// images Hugo can read; the browser finds out the others (remote, static/ and SVG images).
const sizes = new WeakMap();
// Links whose image failed to load: the next click tries them again.
const broken = new Set();

function knownSize(link) {
    if (!sizes.has(link)) {
        const { width, height } = link.dataset;
        const image = link.querySelector('img');
        if (+width && +height) {
            sizes.set(link, { width: +width, height: +height });
        } else if (image?.complete && image.naturalWidth && !image.srcset && image.currentSrc === link.href) {
            // Without a srcset: it scales the natural size by the density of the chosen image.
            sizes.set(link, { width: image.naturalWidth, height: image.naturalHeight });
        }
    }
    return sizes.get(link);
}

function loadSize(link) {
    return new Promise(resolve => {
        const image = new Image();
        image.onload = () => {
            // An SVG image without a size takes the shape of its thumbnail.
            const box = (link.querySelector('img') ?? link).getBoundingClientRect();
            const known = image.naturalWidth && image.naturalHeight;
            sizes.set(link, {
                width: known ? image.naturalWidth : Math.round(box.width) || 1,
                height: known ? image.naturalHeight : Math.round(box.height) || 1,
            });
            resolve();
        };
        // Without a size, the error message takes the whole window.
        image.onerror = () => {
            sizes.set(link, { width: 0, height: 0 });
            broken.add(link);
            resolve();
        };
        image.src = link.href;
    });
}

// The caption under the image, with its icons and formulas as they are, and the image title below it.
function renderCaption(element, link) {
    const caption = link.closest('figure')?.querySelector('figcaption');
    const title = document.createElement('p');
    if (link.dataset.subHtml) {
        element.innerHTML = link.dataset.subHtml;
    } else if (caption) {
        const heading = document.createElement('div');
        heading.className = 'lightbox-caption-text';
        heading.append(...caption.cloneNode(true).childNodes);
        heading.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
        element.replaceChildren(heading);
        title.textContent = link.dataset.title ?? '';
        if (title.textContent && title.textContent !== heading.textContent.trim()) element.append(title);
    } else {
        // The theme's own links always have data-title, empty when only the URL of the image names it.
        title.textContent = link.dataset.title ?? link.title;
        element.replaceChildren(title);
    }
    element.hidden = !element.textContent.trim();
}

export default function initLightbox({ config }) {
    const { lightboxURL, coreURL, labels } = config.lightbox;
    import(lightboxURL).then(({ default: PhotoSwipeLightbox }) => {
        const lightbox = new PhotoSwipeLightbox({
            gallery: '#content',
            children: LINKS,
            // PhotoSwipe has canceled the click by now: without its core, a copy of the link, which it
            // does not know, opens the image.
            pswpModule: () => import(coreURL).catch(err => {
                document.querySelectorAll(`#content :is(${LINKS})`)[lightbox.options.index].cloneNode().click();
                throw err;
            }),
            // Opaque: the page would show through transparent images.
            bgOpacity: 1,
            // PhotoSwipe updates the zoom button only when the zoom level changes: a slide without
            // a size, still unknown or of a broken image, gets a level that no image has.
            initialZoomLevel: ({ itemData }) => itemData.w ? undefined : -1,
            // Zoom to the original size, but at least to twice the size on screen, so that small images zoom too.
            secondaryZoomLevel: ({ fit }) => fit > .5 ? fit * 2 : undefined,
            closeTitle: labels.close,
            zoomTitle: labels.zoom,
            arrowPrevTitle: labels.previous,
            arrowNextTitle: labels.next,
            errorMsg: labels.error,
        });

        // A slide of unknown size stays empty, with the loading indicator, until its size is known and
        // it is refreshed. That waits for PhotoSwipe to open: until then, it keeps its first slide.
        const pending = new Set();
        let opened = false;
        const refresh = (element, index) => {
            if (opened && knownSize(element) && pending.delete(element)) lightbox.pswp.refreshSlideContent(index);
        };
        lightbox.addFilter('clickedIndex', index => {
            broken.forEach(link => {
                sizes.delete(link);
                pending.delete(link);
            });
            broken.clear();
            return index;
        });
        lightbox.addFilter('itemData', (data, index) => {
            const { element } = data;
            const size = !pending.has(element) && knownSize(element);
            if (size) return { ...data, w: size.width, h: size.height, ...size };
            if (!pending.has(element)) {
                pending.add(element);
                loadSize(element).then(() => refresh(element, index));
            }
            return { element, type: 'pending' };
        });
        lightbox.on('openingAnimationEnd', () => {
            opened = true;
            refresh(lightbox.pswp.currSlide.data.element, lightbox.pswp.currIndex);
            // Left by a click on another link while PhotoSwipe was loading.
            pending.forEach(element => { if (knownSize(element)) pending.delete(element); });
        });
        lightbox.on('close', () => {
            opened = false;
            pending.clear();
        });
        // The thumbnail of a broken image has no size to grow to or shrink from.
        lightbox.addFilter('useContentPlaceholder', (use, content) => use && content.width > 0);
        lightbox.addFilter('isContentLoading', (isLoading, content) => isLoading || content.type === 'pending');

        lightbox.on('uiRegister', () => {
            const { pswp } = lightbox;
            pswp.element.setAttribute('aria-modal', 'true');
            pswp.element.setAttribute('aria-label', labels.dialog);
            // The buttons show before PhotoSwipe is open, but the slides next to the first one are not there yet.
            pswp.element.addEventListener('click', event => { if (!opened) event.stopPropagation(); }, true);
            pswp.ui.registerElement({
                name: 'caption',
                className: 'lightbox-caption',
                appendTo: 'root',
                onInit: element => {
                    // Also fires when a slide gets its size: the same caption stays, so that it is not announced again.
                    let current;
                    pswp.on('change', () => {
                        const link = pswp.currSlide.data.element;
                        if (link !== current) renderCaption(element, link);
                        current = link;
                    });
                    // PhotoSwipe cancels the wheel and the arrow keys; a long caption scrolls with them.
                    element.addEventListener('wheel', event => event.stopPropagation(), { passive: true });
                    pswp.on('keydown', ({ originalEvent: { key } }) => {
                        if (key === 'ArrowUp' || key === 'ArrowDown') element.scrollBy(0, key === 'ArrowUp' ? -40 : 40);
                    });
                },
            });
        });
        // Screen readers announce the number and the caption of each slide.
        lightbox.on('afterInit', () => {
            const { element } = lightbox.pswp;
            element.querySelectorAll('.pswp__counter, .lightbox-caption').forEach(node => node.setAttribute('aria-live', 'polite'));
        });
        lightbox.init();
    }).catch(err => console.error('LoveIt: the lightbox failed to load; the images open as links.', err));
}
