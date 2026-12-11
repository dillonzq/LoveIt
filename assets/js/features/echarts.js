import { forEach } from '../util.js';

// ECharts are drawn again in the other theme when it switches, and resized with the window.
export default function initEcharts(theme) {
    const echartsConfig = theme.config.echarts;
    echarts.registerTheme('light', echartsConfig.lightTheme);
    echarts.registerTheme('dark', echartsConfig.darkTheme);
    let charts = [];
    let still = false;
    // A chart drawn again is complete at once, as printing in the dark theme needs: the animation
    // is off in each part of its option (ECharts passes them all here) and in every series.
    echarts.registerPreprocessor(option => {
        if (!still) return;
        for (const target of [option, ...[].concat(option.series ?? [])]) if (target) target.animation = false;
    });
    const render = () => {
        for (const chart of charts) chart.dispose();
        charts = [];
        forEach(document.getElementsByClassName('echarts'), $echarts => {
            const chart = echarts.init($echarts, theme.isDark ? 'dark' : 'light', { renderer: 'svg' });
            chart.setOption(JSON.parse(theme.data[$echarts.id]));
            charts.push(chart);
        });
    };
    theme.switchThemeEventSet.add(() => {
        still = true;
        try { render(); } finally { still = false; }
    });
    render();
    theme.resizeEventSet.add(() => {
        for (const chart of charts) chart.resize();
    });
}
