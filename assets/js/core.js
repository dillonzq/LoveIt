import { forEach, getScrollTop, prefersReducedMotion } from './util.js';

// State and behavior every page has: the header, the mobile menu, the theme switch,
// scrolling and resizing. Feature modules get this object and subscribe to its events.
export default class Theme {
    constructor() {
        this.config = window.config || {};
        this.data = this.config.data || {};
        this.isDark = document.body.getAttribute('theme') === 'dark';
        this.newScrollTop = getScrollTop();
        this.scrollEventSet = new Set();
        this.resizeEventSet = new Set();
        this.switchThemeEventSet = new Set();
        this.clickMaskEventSet = new Set();
    }

    initRaw() {
        forEach(document.querySelectorAll('[data-raw]'), $raw => {
            $raw.innerHTML = this.data[$raw.id];
        });
    }

    setMenuMobileOpen(open) {
        const $menuToggleMobile = document.getElementById('menu-toggle-mobile');
        $menuToggleMobile.classList.toggle('active', open);
        $menuToggleMobile.setAttribute('aria-expanded', String(open));
        const $menuMobile = document.getElementById('menu-mobile');
        $menuMobile.classList.toggle('active', open);
        // The keyboard skips the links of a menu that is folding back.
        $menuMobile.inert = !open;
    }

    initMenuMobile() {
        const $menuToggleMobile = document.getElementById('menu-toggle-mobile');
        $menuToggleMobile.addEventListener('click', () => {
            document.body.classList.toggle('blur');
            this.setMenuMobileOpen(!$menuToggleMobile.classList.contains('active'));
        }, false);
        this.clickMaskEventSet.add(() => this.setMenuMobileOpen(false));
    }

    // Folds the submenus of the desktop header, except the one that holds the target.
    // Those of the mobile menu push the entries below down and stay as the reader left them.
    closeSubMenus(target) {
        forEach(document.querySelectorAll('#header-desktop .menu-parent details[open]'), $details => {
            if (!target || !$details.parentElement.contains(target)) $details.open = false;
        });
    }

    initSubMenus() {
        // Safari on phones shows :active (_partial/_press.css) only on pages that listen for touches.
        document.addEventListener('touchstart', () => {}, { passive: true });
        for (const type of ['pointerdown', 'focusin']) document.addEventListener(type, event => this.closeSubMenus(event.target));
        document.addEventListener('keydown', event => {
            const $summary = event.key === 'Escape' && document.querySelector('#header-desktop .menu-parent details[open] > summary');
            if (!$summary) return;
            this.closeSubMenus();
            $summary.focus();
        });
        // Wider than the room beside its parent, a submenu moves back onto the screen.
        const place = $details => {
            if (!$details.open || !$details.closest('#header-desktop')) return;
            const $menu = $details.querySelector('.sub-menu');
            $menu.style.transform = '';
            const { left, right } = $menu.getBoundingClientRect();
            const shift = Math.max(8 - left, 0) || Math.min(document.documentElement.clientWidth - 8 - right, 0);
            if (shift) $menu.style.transform = `translateX(${shift}px)`;
        };
        const $submenus = document.querySelectorAll('.menu-parent > details');
        this.resizeEventSet.add(() => forEach($submenus, place));
        // Unlike the toggle event, this comes before the next key press and the next frame.
        const observer = new MutationObserver(records => forEach(records, ({ target }) => {
            // The keyboard skips the entries at once, not after they have folded.
            target.querySelector('.sub-menu').inert = !target.open;
            place(target);
        }));
        forEach($submenus, $details => observer.observe($details, { attributes: true, attributeFilter: ['open'] }));
    }

    updateThemeSwitchLabels() {
        const cfgTheme = document.body.getAttribute('cfg-theme');
        forEach(document.getElementsByClassName('theme-switch'), $themeSwitch => {
            const label = $themeSwitch.dataset.label;
            const mode = $themeSwitch.getAttribute(`data-label-${cfgTheme}`);
            if (!label) return;
            const text = mode ? `${label}: ${mode}` : label;
            $themeSwitch.setAttribute('title', text);
            $themeSwitch.setAttribute('aria-label', text);
        });
    }

    // The mode after the current one: the default mode of the site, then the theme that looks
    // different from it, so that the first click always shows, then the remaining mode.
    nextThemeMode() {
        const first = document.body.dataset.defaultTheme || 'auto';
        const isDark = first === 'auto' ? window.matchMedia('(prefers-color-scheme: dark)').matches : first === 'dark';
        const modes = [...new Set([first, isDark ? 'light' : 'dark', 'auto', 'light', 'dark'])];
        return modes[(modes.indexOf(document.body.getAttribute('cfg-theme')) + 1) % modes.length];
    }

    // layouts/baseof.html sets the attributes of the body, whatever changes the theme: the
    // switch, the color scheme of the system, another tab, the back/forward cache or printing.
    initSwitchTheme() {
        const update = () => {
            this.updateThemeSwitchLabels();
            const isDark = document.body.getAttribute('theme') === 'dark';
            if (isDark === this.isDark) return;
            this.isDark = isDark;
            this.dispatch(this.switchThemeEventSet);
        };
        update();
        new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['theme', 'cfg-theme'] });
        forEach(document.getElementsByClassName('theme-switch'), $themeSwitch => {
            $themeSwitch.addEventListener('click', () => {
                const newTheme = this.nextThemeMode();
                // Throws when the browser blocks site data: the choice then lasts until the page is left.
                try { window.localStorage.setItem('theme', newTheme); } catch {}
                window.applyTheme(newTheme);
            }, false);
        });
    }

    // <details> fold without scripts: this animates them (assets/css/_partial/_details.css).
    initDetails() {
        const animations = new WeakMap();
        document.addEventListener('click', event => {
            const $summary = event.target.closest?.('summary');
            const $details = $summary?.parentElement;
            // A link in the title is followed instead, and the browser folds the others of a named group at once.
            if (event.defaultPrevented || event.target.closest?.('a, button, input, label, select, textarea') || !$details?.matches('.details, .content details:not(.maplibregl-ctrl-attrib), .consent-details, #menu-mobile details')
                || $details.name || prefersReducedMotion()) return;
            event.preventDefault();
            // A click during the animation turns it back from the current height.
            const from = $details.offsetHeight;
            animations.get($details)?.cancel();
            $details.removeAttribute('data-folding');
            $details.open = !$details.open;
            const to = $details.offsetHeight;
            $details.setAttribute('data-folding', '');
            const animation = $details.animate({ height: [`${from}px`, `${to}px`] }, { duration: 250, easing: 'ease' });
            animations.set($details, animation);
            animation.onfinish = () => $details.removeAttribute('data-folding');
        }, false);
    }

    onScroll() {
        const $headers = [];
        if (document.body.getAttribute('data-header-desktop') === 'auto') $headers.push(document.getElementById('header-desktop'));
        if (document.body.getAttribute('data-header-mobile') === 'auto') $headers.push(document.getElementById('header-mobile'));
        // The headings of the page can have these IDs too, and come first.
        const $comments = document.querySelector('div#comments');
        if ($comments) {
            const $viewComments = document.querySelector('a#view-comments');
            let id = 'comments';
            if (document.getElementById(id) !== $comments) {
                // The IDs that Hugo gives headings have no colon.
                id = 'loveit:comments';
                const $target = document.createElement('div');
                $target.id = id;
                $comments.prepend($target);
            }
            $viewComments.href = `#${id}`;
            $viewComments.hidden = false;
            // Not needed while the comments are on the screen
            new IntersectionObserver(entries => {
                $viewComments.classList.toggle('is-reached', entries.at(-1).isIntersecting);
            }).observe($comments.querySelector('.comment') || $comments);
            // What loads on the way, such as charts, moves the comments further down: scroll on to them,
            // for a few seconds and until the reader does something else.
            $viewComments.addEventListener('click', event => {
                // Opens in another tab, for example
                if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                const $target = document.getElementById(id);
                const getTop = () => Math.round($target.getBoundingClientRect().top + window.scrollY);
                let top = getTop();
                const observer = new ResizeObserver(() => {
                    // Not when only the comments themselves grow
                    if (getTop() === top) return;
                    top = getTop();
                    $target.scrollIntoView();
                });
                observer.observe(document.body);
                const stop = () => observer.disconnect();
                // The window loses the focus to comments in an iframe.
                for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'blur']) window.addEventListener(type, stop, { passive: true, once: true });
                window.setTimeout(stop, 5000);
            });
        }
        const $fixedButtons = document.querySelector('div#fixed-buttons');
        const ACCURACY = 20, MINIMUM = 100;
        let scrollFrame;
        // How far the page scrolled since it last turned, without the bounce past its ends.
        const position = () => Math.max(0, Math.min(this.newScrollTop, document.documentElement.scrollHeight - window.innerHeight));
        let last = position(), turn = last, down = true;
        window.addEventListener('scroll', () => {
            if (scrollFrame) return;
            scrollFrame = requestAnimationFrame(() => {
                scrollFrame = null;
                this.newScrollTop = getScrollTop();
                const top = position();
                if (top !== last && (top > last) !== down) {
                    down = !down;
                    turn = last;
                }
                last = top;
                const scroll = top - turn;
                // The open search bar sits over the header.
                if (!document.getElementById('search-dialog')?.open) forEach($headers, $header => {
                    if (scroll > ACCURACY && top > MINIMUM) {
                        $header.classList.add('is-hidden');
                        if ($header.id === 'header-desktop') this.closeSubMenus();
                    } else if (scroll < - ACCURACY || !top) $header.classList.remove('is-hidden');
                });
                $fixedButtons.classList.toggle('is-visible', top > MINIMUM);
                this.dispatch(this.scrollEventSet);
            });
        }, { passive: true });
    }

    onResize() {
        let resizeTimeout;
        window.addEventListener('resize', () => {
            if (resizeTimeout) return;
            resizeTimeout = window.setTimeout(() => {
                resizeTimeout = null;
                this.dispatch(this.resizeEventSet);
            }, 100);
        }, false);
    }

    onClickMask() {
        document.getElementById('mask').addEventListener('click', () => {
            this.dispatch(this.clickMaskEventSet);
            document.body.classList.remove('blur');
        }, false);
    }

    // Calls each handler of an event; one that throws does not stop the others.
    dispatch(handlers) {
        for (const handler of handlers) {
            try {
                handler();
            } catch (err) {
                console.error(err);
            }
        }
    }

    // Runs each step on its own, so that one that throws does not stop the others.
    run(steps) {
        for (const step of steps) {
            try {
                step.call(this);
            } catch (err) {
                console.error(err);
            }
        }
    }

    // Loads the modules of the features the page uses at once and starts them in the
    // given order, as each is ready. `load` returns the module, or a promise of it for a
    // feature in a chunk of its own. A module that fails to load or start is reported
    // and skipped.
    async start(features) {
        const used = features.filter(feature => {
            try {
                return Boolean(feature.when(this));
            } catch (err) {
                console.error(err);
                return false;
            }
        });
        const modules = used.map(({ load }) => {
            try {
                const module = load();
                // Settled at once, so that a module failing while an earlier one loads is not an unhandled rejection.
                return module instanceof Promise ? module.then(module => ({ module }), error => ({ error })) : { module };
            } catch (error) {
                return { error };
            }
        });
        for (let i = 0; i < used.length; i++) {
            // No `await` for a feature that is already here: in Safari 18.0, the DOMContentLoaded handlers
            // of later scripts can run before the code after an `await`.
            const { module, error } = modules[i] instanceof Promise ? await modules[i] : modules[i];
            try {
                if (error) throw error;
                module.default(this);
            } catch (err) {
                console.error(`LoveIt: the ${used[i].name} feature failed to start.`, err);
            }
        }
    }

    init(features) {
        this.run([
            this.initRaw,
            this.initMenuMobile,
            this.initSubMenus,
            this.onClickMask,
            this.initSwitchTheme,
            this.onResize,
            this.onScroll,
            this.initDetails,
        ]);
        return this.start(features);
    }
}
