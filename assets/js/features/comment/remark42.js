// Remark42 shows the comments in an iframe, which embed.mjs from the Remark42 server adds to
// the #remark42 element. The script reads window.remark_config when it starts, so the theme
// of the site is set there first. The theme can change afterwards with the theme switch or,
// in the auto mode, with the color scheme of the system, so the comments follow the theme
// attribute of the body rather than the switch events: through window.REMARK42 once it
// exists, and through remark_config until then.
export default function initRemark42(theme) {
    if (!document.getElementById('remark42')) return;
    const config = theme.config.comment.remark42;
    const siteTheme = () => (document.body.getAttribute('theme') === 'dark' ? 'dark' : 'light');
    window.remark_config = { ...config, components: ['embed'], theme: siteTheme() };
    const setTheme = () => {
        window.remark_config.theme = siteTheme();
        window.REMARK42?.changeTheme?.(window.remark_config.theme);
    };
    new MutationObserver(setTheme).observe(document.body, { attributes: true, attributeFilter: ['theme'] });
    // A theme change before the widget started is passed on when it is ready.
    window.addEventListener('REMARK42::ready', setTheme);
    const script = document.createElement('script');
    script.type = 'module';
    script.src = `${config.host}/web/embed.mjs`;
    document.head.appendChild(script);
}
