import { forEach } from '../util.js';

// ECharts are drawn again in the other theme when it switches, and resized with the window.
export default function initEcharts(theme) {
    const echartsConfig = theme.config.echarts;
    echarts.registerTheme('light', echartsConfig.lightTheme);
    echarts.registerTheme('dark', echartsConfig.darkTheme);
    let charts = [];
    // A chart drawn again is complete at once, as printing in the dark theme needs: the animation
    // is off for the whole chart and wherever its option turns it on.
    const still = option => ({
        ...JSON.parse(option, (key, value) => {
            if (key === 'baseOption') return { ...value, animation: false };
            return key === 'animation' && value === true ? false : value;
        }),
        animation: false,
    });
    const render = animated => {
        for (const chart of charts) chart.dispose();
        charts = [];
        forEach(document.getElementsByClassName('echarts'), $echarts => {
            const chart = echarts.init($echarts, theme.isDark ? 'dark' : 'light', { renderer: 'svg' });
            const option = theme.data[$echarts.id];
            chart.setOption(animated ? JSON.parse(option) : still(option));
            charts.push(chart);
        });
    };
    theme.switchThemeEventSet.add(() => render(false));
    render(true);
    theme.resizeEventSet.add(() => {
        for (const chart of charts) chart.resize();
    });
}
