// Cookie Consent. In the "notice" mode, the Cookie Consent library (a classic script) shows a
// notice. In the "opt-in" mode, the theme shows its own banner (layouts/_partials/plugin/consent.html)
// and runs the analytics scripts of its template only once the reader allows them.
const storageKey = 'loveit-consent';

// The cookies that Google Analytics and Yandex Metrica set on the site.
const analyticsCookie = /^_(ga|gid|gat|ym)/;

// The choice and when it was made, as "granted 1734567890123". A choice older than `expires` days
// (0: never) counts as none, and the banner asks again.
const readChoice = expires => {
    let value;
    try {
        value = localStorage.getItem(storageKey);
    } catch {
        return null;
    }
    const [choice, time] = (value || '').split(' ');
    if (choice !== 'granted' && choice !== 'denied') return null;
    if (expires > 0 && !(Date.now() - Number(time) < expires * 86400000)) return null;
    return choice;
};

// A cookie may be set for the host or any of its parent domains, such as .example.co.uk for
// blog.example.co.uk: try them all (the browser ignores a public suffix).
const deleteCookies = test => {
    const labels = location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < labels.length - 1; i++) {
        const domain = labels.slice(i).join('.');
        domains.push(domain, `.${domain}`);
    }
    for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (!test(name)) continue;
        for (const domain of domains) {
            document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
        }
    }
};

function optIn(expires) {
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
            localStorage.setItem(storageKey, `${value} ${Date.now()}`);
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

    // A choice made in another tab: a tab that runs the scripts loads again without them.
    window.addEventListener('storage', event => {
        if (event.key !== storageKey && event.key !== null) return;
        const choice = readChoice(expires);
        if (choice === 'granted') {
            banner.hidden = true;
            load();
        } else if (loaded) {
            location.reload();
        } else {
            // Denied: nothing to ask anymore. Cleared: ask again.
            banner.hidden = choice === 'denied';
        }
    });

    // The choice of the notice mode means nothing here.
    deleteCookies(name => name === 'cookieconsent_status');

    const choice = readChoice(expires);
    if (choice === 'granted') load();
    if (location.hash === '#cookie-settings') {
        show();
    } else if (choice !== 'granted' && choice !== 'denied') {
        banner.hidden = false;
    }
}

export default function initConsent(theme) {
    const config = theme.config.cookieconsent;
    if (config.mode === 'opt-in') {
        optIn(config.expires);
    } else {
        cookieconsent.initialise(config);
    }
}
