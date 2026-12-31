// Cookie consent: the dialog of layouts/_partials/plugin/consent.html. In the "notice" mode, it
// only tells the reader about cookies. In the "opt-in" mode, it asks for the consent, and the
// analytics scripts run from their template only once the reader allows them.
const storageKey = 'loveit-consent';

// The cookies that the services set on the site (Fathom: only a self-hosted one).
const analyticsCookies = { google: /^_(gid|(ga|gat)(_.*)?)$/, fathom: /^_fathom$/, yandexMetrica: /^_ym_/ };

// The cookie of the Cookie Consent library that earlier versions used for the notice.
const legacyCookie = /^cookieconsent_status$/;

// The choice, when it was made and for which services: "granted 1734567890123 google,plausible".
// A choice older than `expires` days (0: never) counts as none, and so does a consent that does
// not cover a service the site added later.
const readChoice = ({ expires, services }) => {
    let value;
    try {
        value = localStorage.getItem(storageKey);
    } catch {
        return null;
    }
    const [choice, time, covered = ''] = (value || '').split(' ');
    if (!(services ? ['granted', 'denied'] : ['dismissed']).includes(choice)) return null;
    if (expires > 0 && !(Date.now() - Number(time) < expires * 86400000)) return null;
    if (choice === 'granted' && !services.every(service => covered.split(',').includes(service))) return null;
    return choice;
};

const storeChoice = (choice, { services = [] }) => {
    try {
        localStorage.setItem(storageKey, `${choice} ${Date.now()} ${services.join(',')}`);
    } catch {
        // The choice holds for this page. An earlier consent must not outlive it.
        try { localStorage.removeItem(storageKey); } catch {}
    }
};

const cookieNames = test => document.cookie.split(';').map(cookie => cookie.split('=')[0].trim()).filter(name => test.test(name));

// A cookie may be set for the host or any of its parent domains, such as .example.co.uk for
// blog.example.co.uk: try them all (the browser ignores a public suffix).
const deleteCookies = test => {
    const labels = location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < labels.length - 1; i++) {
        const domain = labels.slice(i).join('.');
        domains.push(domain, `.${domain}`);
    }
    for (const name of cookieNames(test)) {
        for (const domain of domains) {
            document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
        }
    }
};

// Opens the dialog beside the page. Setting the attribute instead of calling show() leaves the
// focus where it is; after the skip link, the keyboard reaches the dialog first.
const showBeside = dialog => {
    document.querySelector('.skip-link')?.after(dialog);
    dialog.classList.remove('consent-settings');
    for (const button of dialog.querySelectorAll('[aria-pressed]')) button.removeAttribute('aria-pressed');
    dialog.open = true;
};

const onChoice = (dialog, choose) => dialog.addEventListener('click', event => {
    const choice = event.target.closest('[data-consent]')?.dataset.consent;
    if (choice) choose(choice);
});

function notice(dialog, config) {
    if (readChoice(config) === 'dismissed' || cookieNames(legacyCookie).length) return;
    onChoice(dialog, choice => {
        storeChoice(choice, config);
        dialog.close();
    });
    showBeside(dialog);
}

function optIn(dialog, config) {
    const template = document.querySelector('template#consent-scripts');
    if (!template) return;
    let loaded = false;
    // The choice that holds on this page, also when the browser could not store it.
    let current = null;

    // A script of a template does not run, and neither does a copy of it: each one is made anew,
    // in order, so that the inline setup of a service runs before its library loads.
    const load = () => {
        if (loaded) return;
        loaded = true;
        for (const source of template.content.querySelectorAll('script')) {
            const script = document.createElement('script');
            for (const { name, value } of source.attributes) script.setAttribute(name, value);
            script.text = source.text;
            document.body.append(script);
        }
    };

    // Scripts that run already cannot be stopped: the page loads again without them. Until then,
    // Google Analytics must not send a last hit or write its cookies again.
    const unload = () => {
        for (const entry of window.dataLayer || []) {
            if (entry[0] === 'config') window[`ga-disable-${entry[1]}`] = true;
        }
        location.reload();
    };

    const apply = choice => {
        current = choice;
        if (choice === 'granted') {
            load();
        } else {
            // Only those of the services in the dialog: a site on the same domain may use others.
            for (const service of choice === 'denied' ? config.services : []) {
                if (analyticsCookies[service]) deleteCookies(analyticsCookies[service]);
            }
            if (loaded) unload();
        }
    };

    const close = () => { if (dialog.open) dialog.close(); };

    // The reader opens the dialog to see or change the choice: a modal one, which Esc, the close
    // button and a click beside it close without a change.
    const showSettings = () => {
        close();
        dialog.dataset.choice = current || '';
        for (const button of dialog.querySelectorAll('[data-consent]')) {
            button.setAttribute('aria-pressed', String(button.dataset.consent === current));
        }
        // The class stays after close(), so the dialog fades out where it is (_cookieconsent.css).
        dialog.classList.add('consent-settings');
        dialog.showModal();
        dialog.querySelector('[data-consent]').focus();
    };

    onChoice(dialog, choice => {
        storeChoice(choice, config);
        dialog.close();
        apply(choice);
    });
    // A press on the backdrop lands on the dialog itself, but so does one on its own scrollbar.
    let pressedBackdrop = false;
    dialog.addEventListener('pointerdown', ({ target, clientX: x, clientY: y }) => {
        const box = dialog.getBoundingClientRect();
        pressedBackdrop = target === dialog && (x < box.left || x > box.right || y < box.top || y > box.bottom);
    });
    dialog.addEventListener('click', event => {
        if ((pressedBackdrop && event.target === dialog) || event.target.closest('.consent-close')) dialog.close();
    });

    // How long the cookies are kept, such as "2 years".
    let locale = document.documentElement.lang.replace(/_/g, '-') || undefined;
    try { new Intl.NumberFormat(locale); } catch { locale = undefined; }
    for (const span of dialog.querySelectorAll('[data-unit]')) {
        span.textContent = new Intl.NumberFormat(locale, { style: 'unit', unit: span.dataset.unit, unitDisplay: 'long' }).format(span.dataset.value);
    }

    // Any link to "#cookie-settings", such as the one in the footer, opens the dialog.
    document.addEventListener('click', event => {
        const link = event.target.closest?.('a[href$="#cookie-settings"]');
        if (link?.origin !== location.origin || link.target === '_blank') return;
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showSettings();
    });

    // A choice made in another tab, also while this page waited in the back/forward cache.
    const follow = () => {
        const choice = readChoice(config);
        if (choice) close();
        apply(choice);
        // Cleared: ask again. A page with analytics does so once it has loaded again.
        if (!choice && !loaded && !dialog.open) showBeside(dialog);
    };
    window.addEventListener('storage', event => { if (event.key === storageKey || event.key === null) follow(); });
    window.addEventListener('pageshow', event => { if (event.persisted) follow(); });

    // The choice of the notice mode means nothing here.
    deleteCookies(legacyCookie);

    const choice = readChoice(config);
    apply(choice);
    if (location.hash === '#cookie-settings') {
        // Without the hash, the dialog does not open again when the page reloads.
        history.replaceState(history.state, '', location.pathname + location.search);
        showSettings();
    } else if (!choice) {
        showBeside(dialog);
    }
}

export default function initConsent(theme) {
    const config = theme.config.cookieconsent;
    // A heading "Consent" of the page has the same ID and comes first.
    const dialog = document.querySelector('dialog#consent');
    if (!dialog) return;
    // The dialog moves before the heading: links to the heading must not find it there.
    if (document.getElementById('consent') !== dialog) dialog.removeAttribute('id');
    if (config.services) optIn(dialog, config);
    else notice(dialog, config);
}
