import { forEach } from '../util.js';

// The fields of OpenStreetMap names in the language of the page, such as name:zh-Hans and name:zh.
const getNameFields = () => {
    try {
        const { language, script } = new Intl.Locale(document.documentElement.lang.replace(/_/g, '-')).maximize();
        return [`name:${language}-${script}`, `name:${language}`];
    } catch {
        return [];
    }
};

// Shows the names of a style in the language of the page, where the map has them. Labels that show
// something else too, such as the number of a road, or that a style of the site formats, stay as they are.
const localize = style => {
    const fields = getNameFields();
    if (!fields.length) return style;
    // Only reads names, and picks or joins them.
    const isName = label => {
        const text = JSON.stringify(label);
        const rest = text.replace(/\["(get|has)","name([:_][\w-]+)?"\]/g, '');
        return text === '"{name}"' || (rest !== text && /^[[\],"\s]*$/.test(rest.replace(/\["(case|coalesce|concat|to-string)"|\\n/g, '')));
    };
    const layers = style.layers.map(layer => {
        const label = layer.layout?.['text-field'];
        if (!label || !isName(label)) return layer;
        const original = label === '{name}' ? ['get', 'name'] : label;
        return { ...layer, layout: { ...layer.layout, 'text-field': ['coalesce', ...fields.map(field => ['get', field]), original] } };
    });
    return { ...style, layers };
};

const loadStylesheet = href => new Promise((resolve, reject) => {
    const $link = document.createElement('link');
    $link.rel = 'stylesheet';
    $link.href = href;
    $link.addEventListener('load', resolve);
    $link.addEventListener('error', () => reject(new Error(`Failed to load ${href}`)));
    document.head.append($link);
});

// MapLibre GL maps, each created when the reader gets near it, since browsers limit the WebGL contexts
// of a page. The library loads before the first one. A map follows the theme when its styles differ.
// Until a map has loaded, and when it fails, the page shows a link (_partial/_single/_map.css).
export default function initMap(theme) {
    const { js, css, worker, locale } = theme.config.map;
    let loading;
    const load = () => loading ??= Promise.all([import(js), loadStylesheet(css)]).then(([maplibre]) => {
        // Without it, as from a CDN, the library finds the worker next to itself.
        if (worker) maplibre.setWorkerUrl(worker);
        return maplibre;
    });

    const start = ($map, maplibre) => {
        const { lng, lat, zoom, lightStyle, darkStyle, marked, navigation, geolocate, scale, fullscreen } = theme.data[$map.id];
        let map, $view, style;
        let camera = { center: [lng, lat], zoom };
        // Whether the style has loaded: only then can another one replace it.
        let ready = false;

        const remove = () => {
            // The next map shows what the reader has moved this one to.
            if (map) camera = { center: map.getCenter(), zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() };
            // Without this, a style that is still loading would start in the removed map.
            map?.setStyle(null, { diff: false, transformStyle: undefined });
            map?.remove();
            $view?.remove();
            map = $view = undefined;
            ready = false;
            $map.classList.remove('is-loaded');
        };
        const fail = error => {
            console.error('LoveIt: a map failed to load.', error);
            remove();
            $map.classList.add('is-failed');
        };
        const create = () => {
            $map.classList.remove('is-failed');
            $view = document.createElement('div');
            $view.className = 'loveit-map-view';
            $map.append($view);
            const current = map = new maplibre.Map({
                container: $view,
                ...camera,
                minZoom: 0,
                style,
                transformStyle: (_previous, next) => localize(next),
                locale,
                // Scrolling the page over a map does not zoom or move it.
                cooperativeGestures: true,
                // Only the sources that require it, without the link that the library adds for itself.
                attributionControl: {},
            });
            map.on('style.load', () => { ready = true; });
            map.once('load', () => $map.classList.add('is-loaded'));
            map.on('error', ({ error }) => {
                if (current !== map) return;
                // The map goes on without a tile, but not without its style.
                if (ready) console.error(error);
                else fail(error);
            });
            if (marked) new maplibre.Marker().setLngLat([lng, lat]).addTo(map);
            if (navigation) map.addControl(new maplibre.NavigationControl(), 'bottom-right');
            if (geolocate) {
                map.addControl(new maplibre.GeolocateControl({
                    positionOptions: { enableHighAccuracy: true },
                    showUserLocation: true,
                    trackUserLocation: true,
                }), 'bottom-right');
            }
            if (scale) map.addControl(new maplibre.ScaleControl());
            if (fullscreen) map.addControl(new maplibre.FullscreenControl());
        };
        const update = () => {
            const newStyle = theme.isDark ? darkStyle : lightStyle;
            if (newStyle === style) return;
            style = newStyle;
            $map.classList.toggle('is-dark', style !== lightStyle);
            if (ready) {
                ready = false;
                map.setStyle(style, { diff: false });
                return;
            }
            // It throws without WebGL 2.
            try {
                remove();
                create();
            } catch (error) {
                fail(error);
            }
        };

        update();
        theme.switchThemeEventSet.add(() => {
            // Printing switches to the light theme (layouts/baseof.html), but a style loads too late
            // for it: the map keeps its style, and _map.css inverts a dark one.
            if (!document.body.hasAttribute('data-printing')) update();
        });
        window.addEventListener('beforeprint', () => {
            // Not while it loads the other style.
            const printed = $map.classList.contains('is-loaded') && map.loaded();
            $map.classList.toggle('is-printed', printed);
            // WebGL does not keep the picture for the printer.
            if (printed) map.redraw();
        });
        window.addEventListener('afterprint', () => $map.classList.remove('is-printed'));
    };

    const observer = new IntersectionObserver(async entries => {
        const $maps = entries.filter(entry => entry.isIntersecting).map(entry => entry.target);
        if (!$maps.length) return;
        forEach($maps, $map => observer.unobserve($map));
        try {
            const maplibre = await load();
            theme.run($maps.map($map => () => start($map, maplibre)));
        } catch (error) {
            console.error('LoveIt: the maps failed to load.', error);
            forEach($maps, $map => $map.classList.add('is-failed'));
        }
    }, { rootMargin: '400px 0px' });
    forEach(document.getElementsByClassName('loveit-map'), $map => observer.observe($map));
}
