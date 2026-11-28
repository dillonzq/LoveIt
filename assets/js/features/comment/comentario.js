// Comentario renders the comments in the <comentario-comments> web component, which starts
// when comentario.js from the Comentario server defines it. Its theme attribute is set to
// the site theme before the script loads, and follows the theme afterwards: Comentario 3.18
// and later repaint the comments when the attribute changes. The theme can change with the
// theme switch or, in the auto mode, with the color scheme of the system, so the attribute
// follows the theme attribute of the body rather than the switch events.
export default function initComentario(theme) {
    const $comments = document.querySelector('#comentario comentario-comments');
    if (!$comments) return;
    const setTheme = () => $comments.setAttribute('theme', document.body.getAttribute('theme') === 'dark' ? 'dark' : 'light');
    setTheme();
    new MutationObserver(setTheme).observe(document.body, { attributes: true, attributeFilter: ['theme'] });
    const script = document.createElement('script');
    script.src = theme.config.comment.comentario.source;
    script.defer = true;
    document.getElementById('comentario').appendChild(script);
}
