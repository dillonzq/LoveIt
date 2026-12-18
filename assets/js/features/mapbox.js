import { forEach } from '../util.js';

// The labels are in the language of the page. Mapbox names Chinese by its script: zh-Hans or zh-Hant.
const getLanguage = () => {
    try {
        const { language, script } = new Intl.Locale(document.documentElement.lang.replace(/_/g, '-')).maximize();
        return language === 'zh' ? `zh-${script}` : language;
    } catch {
        return undefined;
    }
};

// Mapbox GL maps, each created when the reader gets near it, since Mapbox bills every map created
// and browsers limit the WebGL contexts of a page. A map follows the theme when its styles differ.
export default function initMapbox(theme) {
    // Mapbox GL JS v3 requires WebGL 2; skip the maps instead of throwing.
    if (!mapboxgl.supported()) {
        console.warn('Mapbox GL JS is not supported by this browser (WebGL 2 is required).');
        return;
    }
    const { accessToken, locale } = theme.config.mapbox;
    mapboxgl.accessToken = accessToken;
    const language = getLanguage();

    const createMap = $mapbox => {
        const { lng, lat, zoom, lightStyle, darkStyle, marked, navigation, geolocate, scale, fullscreen } = theme.data[$mapbox.id];
        let style = theme.isDark ? darkStyle : lightStyle;
        const mapbox = new mapboxgl.Map({
            container: $mapbox,
            center: [lng, lat],
            zoom: zoom,
            minZoom: .2,
            style,
            language,
            locale,
            // Scrolling the page over a map does not zoom or move it.
            cooperativeGestures: true,
        });
        const markDark = () => $mapbox.classList.toggle('mapbox-dark', style !== lightStyle);
        markDark();
        theme.switchThemeEventSet.add(() => {
            // Printing switches to the light theme (layouts/baseof.html), but a style loads too late
            // for it: the map keeps its style, and _mapbox.scss inverts a dark one.
            if (document.body.hasAttribute('data-printing')) return;
            const newStyle = theme.isDark ? darkStyle : lightStyle;
            if (newStyle === style) return;
            style = newStyle;
            // A diff fails for styles with different sprites, as most are, and then loads the style again.
            mapbox.setStyle(style, { diff: false });
            markDark();
        });
        if (marked) {
            new mapboxgl.Marker().setLngLat([lng, lat]).addTo(mapbox);
        }
        if (navigation) {
            mapbox.addControl(new mapboxgl.NavigationControl(), 'bottom-right');
        }
        if (geolocate) {
            mapbox.addControl(new mapboxgl.GeolocateControl({
                positionOptions: {
                    enableHighAccuracy: true,
                },
                showUserLocation: true,
                trackUserLocation: true,
            }), 'bottom-right');
        }
        if (scale) {
            mapbox.addControl(new mapboxgl.ScaleControl());
        }
        if (fullscreen) {
            mapbox.addControl(new mapboxgl.FullscreenControl());
        }
    };

    const observer = new IntersectionObserver(entries => {
        const $maps = entries.filter(entry => entry.isIntersecting).map(entry => entry.target);
        forEach($maps, $mapbox => observer.unobserve($mapbox));
        theme.run($maps.map($mapbox => () => createMap($mapbox)));
    }, { rootMargin: '400px 0px' });
    forEach(document.getElementsByClassName('mapbox'), $mapbox => observer.observe($mapbox));
}
