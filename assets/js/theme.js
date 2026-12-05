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
import initSearch from './features/search.js';
import initCode from './features/code.js';
import initToc from './features/toc.js';

const comment = name => theme => theme.config.comment?.[name];

const features = [
    { name: 'search', when: theme => theme.config.search && document.getElementById('search-dialog'), load: () => ({ default: initSearch }) },
    { name: 'code', when: () => document.querySelector('.code-block'), load: () => ({ default: initCode }) },
    { name: 'gallery', when: theme => theme.config.lightgallery, load: () => import(LOVEIT_MODULES['gallery']) },
    { name: 'math', when: theme => theme.config.math, load: () => import(LOVEIT_MODULES['math']) },
    // A site's own layout can draw diagrams with the Mermaid library it loads itself.
    { name: 'mermaid', when: theme => theme.config.mermaid || (typeof mermaid !== 'undefined' && document.querySelector('.mermaid')), load: () => import(LOVEIT_MODULES['mermaid']) },
    { name: 'echarts', when: theme => theme.config.echarts, load: () => import(LOVEIT_MODULES['echarts']) },
    { name: 'typeit', when: theme => theme.config.typeit, load: () => import(LOVEIT_MODULES['typeit']) },
    { name: 'mapbox', when: theme => theme.config.mapbox, load: () => import(LOVEIT_MODULES['mapbox']) },
    { name: 'toc', when: () => document.getElementById('TableOfContents'), load: () => ({ default: initToc }) },
    // The consent banner changes no layout: it starts after the TOC, which then waits for no module of it.
    { name: 'consent', when: theme => theme.config.cookieconsent, load: () => import(LOVEIT_MODULES['consent']) },
    { name: 'gitalk', when: comment('gitalk'), load: () => import(LOVEIT_MODULES['comment/gitalk']) },
    { name: 'valine', when: comment('valine'), load: () => import(LOVEIT_MODULES['comment/valine']) },
    { name: 'utterances', when: comment('utterances'), load: () => import(LOVEIT_MODULES['comment/utterances']) },
    { name: 'giscus', when: comment('giscus'), load: () => import(LOVEIT_MODULES['comment/giscus']) },
    { name: 'waline', when: comment('waline'), load: () => import(LOVEIT_MODULES['comment/waline']) },
    { name: 'twikoo', when: comment('twikoo'), load: () => import(LOVEIT_MODULES['comment/twikoo']) },
    { name: 'mastodon', when: comment('mastodon'), load: () => import(LOVEIT_MODULES['comment/mastodon']) },
    { name: 'comentario', when: comment('comentario'), load: () => import(LOVEIT_MODULES['comment/comentario']) },
    { name: 'remark42', when: comment('remark42'), load: () => import(LOVEIT_MODULES['comment/remark42']) },
];

let started = false;
const themeInit = () => {
    if (started) return;
    started = true;
    new Theme().init(features);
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
