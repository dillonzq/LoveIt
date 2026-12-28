// Entry of the theme script, built by js.Build (layouts/_partials/assets.html) and loaded as
// a module. The core and the features most pages use (search, code blocks, the TOC) are in
// this file. Each optional feature is a module of its own under features/, built by
// layouts/_partials/function/theme-modules.html, which passes their URLs as LOVEIT_MODULES:
// a page downloads one only when it uses the feature.
//
// The features start in this order, which keeps the order the theme has always used: math is
// typeset before the diagrams are drawn, and the TOC is placed after the content above it is
// laid out. Only the consent banner, which changes no layout, now starts after the TOC. A feature waits for the modules of the features before it, so the core features
// that other scripts may expect come first: on a page without optional features before them,
// they start before the DOMContentLoaded handlers that later scripts (the script shortcode)
// add, as they did when the theme was a classic script.
import Theme from './core.js';
import initComments from './comments.js';
import initSearch from './features/search.js';
import initCode from './features/code.js';
import initToc from './features/toc.js';
import initDocsNav from './features/docs-nav.js';

const comment = name => theme => theme.config.comment?.[name];

// Imports the module of an optional feature by its URL in LOVEIT_MODULES, the define that
// layouts/_partials/assets.html passes to js.Build. A site's own copy of an older assets.html
// builds this file without it and publishes no module: the feature then fails with this error.
const optional = name => {
    if (typeof LOVEIT_MODULES === 'undefined') {
        throw new Error(`LoveIt: the "${name}" feature needs LOVEIT_MODULES; update the site's own layouts/_partials/assets.html from the theme.`);
    }
    return import(LOVEIT_MODULES[name]);
};

const features = [
    { name: 'search', when: theme => theme.config.search && document.getElementById('search-dialog'), load: () => ({ default: initSearch }) },
    { name: 'code', when: () => document.querySelector('.code-block'), load: () => ({ default: initCode }) },
    // Before the diagrams, charts and maps, which take the size of their panel.
    { name: 'tabs', when: () => document.querySelector('.loveit-tabs'), load: () => optional('tabs') },
    { name: 'lightbox', when: theme => theme.config.lightbox, load: () => optional('lightbox') },
    { name: 'math', when: theme => theme.config.math, load: () => optional('math') },
    // A site's own layout can draw diagrams with the Mermaid library it loads itself.
    { name: 'mermaid', when: theme => theme.config.mermaid || (typeof mermaid !== 'undefined' && document.querySelector('.mermaid')), load: () => optional('mermaid') },
    { name: 'echarts', when: theme => theme.config.echarts, load: () => optional('echarts') },
    { name: 'typeit', when: theme => theme.config.typeit, load: () => optional('typeit') },
    { name: 'mapbox', when: theme => theme.config.mapbox, load: () => optional('mapbox') },
    { name: 'music', when: theme => theme.config.music, load: () => optional('music') },
    { name: 'docs-nav', when: () => document.getElementById('loveit:docs-nav'), load: () => ({ default: initDocsNav }) },
    { name: 'toc', when: () => document.querySelector('#toc-auto #TableOfContents'), load: () => ({ default: initToc }) },
    // The consent banner changes no layout: it starts after the TOC, which then waits for no module of it.
    { name: 'consent', when: theme => theme.config.cookieconsent, load: () => optional('consent') },
];

// One of these shows the comments of the page. It starts after the features above, when the
// reader gets near the comments (comments.js). Disqus and Telegram need no module.
const commentSystems = [
    { name: 'gitalk', when: comment('gitalk'), load: () => optional('comment/gitalk') },
    { name: 'utterances', when: comment('utterances'), load: () => optional('comment/utterances') },
    { name: 'giscus', when: comment('giscus'), load: () => optional('comment/giscus') },
    { name: 'waline', when: comment('waline'), load: () => optional('comment/waline') },
    { name: 'twikoo', when: comment('twikoo'), load: () => optional('comment/twikoo') },
    { name: 'mastodon', when: comment('mastodon'), load: () => optional('comment/mastodon') },
    { name: 'comentario', when: comment('comentario'), load: () => optional('comment/comentario') },
    { name: 'remark42', when: comment('remark42'), load: () => optional('comment/remark42') },
];

let started = false;
const themeInit = () => {
    if (started) return;
    started = true;
    const theme = new Theme();
    theme.init(features).then(() => initComments(theme, commentSystems));
};

// The theme starts on DOMContentLoaded, like the classic script it used to be: after the
// deferred scripts and after the handlers of this event that scripts before the theme
// script added, but before those that later scripts (the script shortcode) added. A module
// script runs after all of them are added, so the config script registers the theme's
// handler in its place (layouts/_partials/assets.html). While the document is loading, it
// sets `loveitStart` to null, calls the function this script stores there on
// DOMContentLoaded and sets it to true then; it sets it to true at once when it runs later.
if (window.loveitStart === null) {
    window.loveitStart = themeInit;
} else if (window.loveitStart === true || document.readyState !== 'loading') {
    themeInit();
} else {
    // Without the config script's handler, e.g. a site's own copy of an older assets.html.
    document.addEventListener('DOMContentLoaded', themeInit, false);
}
