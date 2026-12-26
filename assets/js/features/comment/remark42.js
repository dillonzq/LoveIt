// Remark42 shows the comments in an iframe, which embed.mjs from the Remark42 server adds to
// the #remark42 element. The script reads window.remark_config when it starts, so the theme
// of the site is set there first. When the theme changes afterwards, the comments follow it
// through window.REMARK42 once it exists, and through remark_config until then.
export default function initRemark42(theme) {
    const $comments = document.querySelector('div#remark42');
    if (!$comments) return;
    const config = theme.config.comment.remark42;
    const siteTheme = () => (theme.isDark ? 'dark' : 'light');
    window.remark_config = { ...config, components: ['embed'], theme: siteTheme() };
    // Remark42 takes the first element with the ID, which can be a heading of the page. Since 1.19.0,
    // it takes the element from here instead.
    if (document.getElementById('remark42') !== $comments) window.remark_config.node = $comments;
    const setTheme = () => {
        window.remark_config.theme = siteTheme();
        window.REMARK42?.changeTheme?.(window.remark_config.theme);
    };
    theme.switchThemeEventSet.add(setTheme);
    // A theme change before the widget started is passed on when it is ready.
    window.addEventListener('REMARK42::ready', setTheme);
    const script = document.createElement('script');
    script.type = 'module';
    script.src = `${config.host}/web/embed.mjs`;
    document.head.appendChild(script);
}
