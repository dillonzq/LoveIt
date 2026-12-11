import { forEach } from '../util.js';

// ECharts are drawn again in the other theme when it switches, and resized with the window.
export default function initEcharts(theme) {
    const echartsConfig = theme.config.echarts;
    echarts.registerTheme('light', echartsConfig.lightTheme);
    echarts.registerTheme('dark', echartsConfig.darkTheme);
    let charts = [];
    const render = animated => {
        for (const chart of charts) chart.dispose();
        charts = [];
        forEach(document.getElementsByClassName('echarts'), $echarts => {
            const chart = echarts.init($echarts, theme.isDark ? 'dark' : 'light', { renderer: 'svg' });
            const option = JSON.parse(theme.data[$echarts.id]);
            // A chart drawn again is complete at once, as printing in the dark theme needs.
            chart.setOption(animated ? option : { ...option, animation: false });
            charts.push(chart);
        });
    };
    theme.switchThemeEventSet.add(() => render(false));
    render(true);
    theme.resizeEventSet.add(() => {
        for (const chart of charts) chart.resize();
    });
}
