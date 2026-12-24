import { insertAssets } from '../util.js';

// ECharts, each drawn when the reader gets near it. The library loads before the first one: it is
// in a <template> (layouts/_partials/assets.html), unless scripts of the page may need it earlier.
// The charts are drawn again in the other theme when it switches, and resized with the window.
export default function initEcharts(theme) {
    const pending = new Set(document.getElementsByClassName('echarts'));
    const charts = new Map();
    let still = false;
    let ready = false;
    let loading;

    const setup = () => {
        const { lightTheme, darkTheme } = theme.config.echarts;
        echarts.registerTheme('light', lightTheme);
        echarts.registerTheme('dark', darkTheme);
        // A chart drawn again is complete at once, as printing in the dark theme needs: the animation
        // is off in each part of its option (ECharts passes them all here) and in every series.
        echarts.registerPreprocessor(option => {
            if (!still) return;
            for (const target of [option, ...[].concat(option.series ?? [])]) if (target) target.animation = false;
        });
        ready = true;
    };
    const template = document.querySelector('template.echarts-assets');
    const load = () => loading ??= insertAssets(template).then(setup)
        .catch(err => console.error('LoveIt: the echarts feature failed to start.', err));
    // The page has loaded it already. A heading with the id "echarts" is a global too, without init().
    if (!template || window.echarts?.init) {
        setup();
        loading = Promise.resolve();
    }

    // A hidden chart has no size to be drawn in: it waits until it shows.
    const isDrawable = $echarts => pending.has($echarts) && $echarts.clientWidth;
    // A chart that fails, as with an invalid option, does not stop the others.
    const draw = $charts => theme.run([...$charts].map($echarts => () => {
        observer.unobserve($echarts);
        pending.delete($echarts);
        charts.get($echarts)?.dispose();
        const chart = echarts.init($echarts, theme.isDark ? 'dark' : 'light', { renderer: 'svg' });
        charts.set($echarts, chart);
        chart.setOption(JSON.parse(theme.data[$echarts.id]));
    }));
    const drawStill = $charts => {
        still = true;
        try { draw($charts); } finally { still = false; }
    };

    const observer = new IntersectionObserver(async entries => {
        const $charts = entries.filter(entry => entry.isIntersecting).map(entry => entry.target);
        if (!$charts.length) return;
        await load();
        // Printing may have drawn them while the library loaded.
        if (ready) draw($charts.filter(isDrawable));
    }, { rootMargin: '400px 0px' });
    for (const $echarts of pending) observer.observe($echarts);

    theme.switchThemeEventSet.add(() => drawStill(charts.keys()));
    theme.resizeEventSet.add(() => {
        for (const chart of charts.values()) chart.resize();
    });
    // Paper shows the whole page. The browser does not wait for the library: without it, the charts
    // are missing until the page is printed again.
    window.addEventListener('beforeprint', () => {
        if (ready) drawStill([...pending].filter(isDrawable));
        else if (pending.size) load();
    });
}
