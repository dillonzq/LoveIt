// Comentario renders the comments in the <comentario-comments> web component, which starts
// when comentario.js from the Comentario server defines it. Its theme attribute is set to
// the site theme before the script loads, and follows the theme afterwards: Comentario 3.18
// and later repaint the comments when the attribute changes.
export default function initComentario(theme) {
    const $comments = document.querySelector('#comentario comentario-comments');
    if (!$comments) return;
    const setTheme = () => $comments.setAttribute('theme', theme.isDark ? 'dark' : 'light');
    setTheme();
    theme.switchThemeEventSet.add(setTheme);
    const script = document.createElement('script');
    script.src = theme.config.comment.comentario.source;
    script.defer = true;
    document.querySelector('div#comentario').appendChild(script);
}
