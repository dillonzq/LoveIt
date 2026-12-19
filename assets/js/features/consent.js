// Cookie Consent. In the "notice" mode, the Cookie Consent library (a classic script) shows a
// notice. In the "opt-in" mode, the theme shows its own banner (layouts/_partials/plugin/consent.html)
// and runs the analytics scripts of its template only once the reader allows them.
const storageKey = 'loveit-consent';

// The cookies that Google Analytics and Yandex Metrica set on the site.
const analyticsCookie = /^_(ga|gid|gat|ym)/;

const readChoice = () => {
    try {
        return localStorage.getItem(storageKey);
    } catch {
        return null;
    }
};

const deleteCookies = test => {
    const host = location.hostname;
    const domains = ['', host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`];
    for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (!test(name)) continue;
        for (const domain of domains) {
            document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
        }
    }
};

function optIn() {
    const banner = document.getElementById('consent');
    const template = document.getElementById('consent-scripts');
    if (!banner || !template) return;
    let loaded = false;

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

    const choose = value => {
        try {
            localStorage.setItem(storageKey, value);
        } catch {
            // Without storage, the choice holds for this page.
        }
        banner.hidden = true;
        if (value === 'granted') {
            load();
            return;
        }
        deleteCookies(name => analyticsCookie.test(name));
        // Scripts that run already cannot be stopped: the page loads again without them.
        if (loaded) location.reload();
    };

    const show = () => {
        banner.hidden = false;
        banner.querySelector('button').focus();
    };

    banner.addEventListener('click', event => {
        const value = event.target.closest('[data-consent]')?.dataset.consent;
        if (value) choose(value);
    });

    // Any link to "#cookie-settings", such as the one in the footer, opens the banner again.
    document.addEventListener('click', event => {
        if (!event.target.closest?.('a[href$="#cookie-settings"]')) return;
        event.preventDefault();
        show();
    });

    // The choice of the notice mode means nothing here.
    deleteCookies(name => name === 'cookieconsent_status');

    const choice = readChoice();
    if (choice === 'granted') load();
    if (location.hash === '#cookie-settings') {
        show();
    } else if (choice !== 'granted' && choice !== 'denied') {
        banner.hidden = false;
    }
}

export default function initConsent(theme) {
    if (theme.config.cookieconsent.mode === 'opt-in') {
        optIn();
    } else {
        cookieconsent.initialise(theme.config.cookieconsent);
    }
}
