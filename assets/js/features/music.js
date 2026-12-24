// The player of the music shortcode. The audio element is the only state: the controls
// change it, and its events change the controls, so that the lock screen, the keys of the
// keyboard and other scripts keep them right too.

const VOLUME = 'music-volume';
const players = new Set();

// Unquoted parameters of the shortcode are booleans, quoted ones are strings.
const flag = (value, fallback) => value === undefined || value === '' ? fallback : String(value) !== 'false';

const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
}

function initialVolume(value) {
    let stored = null;
    try {
        // MetingJS, the player before this one, kept the volume of the reader in "metingjs".
        stored = window.localStorage.getItem(VOLUME) ?? JSON.parse(window.localStorage.getItem('metingjs'))?.volume;
    } catch {}
    const volume = parseFloat(stored ?? value);
    return volume >= 0 && volume <= 1 ? volume : .7;
}

// Lines such as "[00:12.34][01:02.03]words" in the order they are sung.
function parseLyric(text) {
    // A time after words starts a line of its own.
    return text.replace(/([^\]\s])\s*\[(?=\d+:)/g, '$1\n[').split('\n').flatMap(line => {
        const words = line.replace(/\[[^[\]]*\]|<\d+:[^<>]*>/g, '').trim();
        const times = words ? [...line.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)] : [];
        return times.map(([, minutes, seconds]) => ({ at: minutes * 60 + parseFloat(seconds.replace(':', '.')), words }));
    }).sort((a, b) => a.at - b.at);
}

// The songs that a Meting API (https://github.com/metowolf/Meting) returns for a song, a playlist...
async function fetchTracks({ api, server, type, id }) {
    const values = { server, type, id, auth: '', r: Math.random() };
    const response = await fetch(api.replace(/:(server|type|id|auth|r)\b/g, (_, name) => encodeURIComponent(values[name])));
    if (!response.ok) throw new Error(`the Meting API answered ${response.status}`);
    const tracks = (await response.json()).filter(({ url }) => url).map(track => ({
        name: track.name ?? track.title ?? '',
        artist: track.artist ?? track.author ?? '',
        cover: track.pic ?? track.cover ?? '',
        lyric: track.lrc ?? '',
        url: track.url,
    }));
    if (!tracks.length) throw new Error('the Meting API found no music');
    return tracks;
}

function createPlayer(root, audio, tracks, options, labels) {
    const link = root.querySelector('.music-link');
    root.querySelector('.music-caption')?.remove();
    link?.remove();
    root.append(document.getElementById('music-template').content.cloneNode(true));
    const $ = name => root.querySelector(`.music-${name}`);
    const [seek, list, lines, volume] = [$('seek'), $('list'), $('lines'), $('volume input')];
    const cover = new Image();
    cover.className = 'music-cover';
    cover.alt = '';
    $('play').prepend(cover);
    const several = tracks.length > 1;
    const fixed = flag(options.fixed, false);
    const natural = tracks.map((_, index) => index);
    // One song repeats or not; "all" is the same as "one" then.
    const modes = several ? ['all', 'one', 'none'] : ['one', 'none'];
    // The songs that could not be played: the player skips them until the reader chooses one.
    const broken = new Set();
    let mode = modes.includes(options.loop) ? options.loop : modes[0];
    let shuffled = options.order === 'random' && several;
    let sequence = shuffled ? shuffle(natural.slice()) : natural;
    let current = sequence[0];
    let lyric = [];
    let seeking = false;
    // Whether the music should play: some browsers pause a song before they tell that it failed.
    let wanted = false;

    // The browser may refuse to play (autoplay), and a song without a playable source fails:
    // the events of the audio element tell both.
    const play = () => audio.play().catch(() => {});

    const showTime = () => {
        const { duration } = audio;
        const known = Number.isFinite(duration) && duration > 0;
        if (!seeking) {
            seek.max = known ? duration : 0;
            seek.value = audio.currentTime;
        }
        const now = seeking ? +seek.value : audio.currentTime;
        const text = known ? `${clock(now)} / ${clock(duration)}` : clock(now);
        seek.style.setProperty('--done', `${known ? now / duration * 100 : 0}%`);
        seek.setAttribute('aria-valuetext', text);
        $('time').textContent = text;
    };

    const showState = () => {
        const label = audio.paused ? labels.play : labels.pause;
        root.classList.toggle('is-playing', !audio.paused);
        $('play').setAttribute('aria-label', label);
        $('play').title = label;
    };

    const showVolume = () => {
        const silent = audio.muted || audio.volume === 0;
        volume.value = silent ? 0 : audio.volume;
        volume.style.setProperty('--done', `${volume.value * 100}%`);
        $('mute').setAttribute('aria-pressed', silent);
    };

    const showOrder = () => {
        // Without an "ended" event, a repeated song has no gap.
        audio.loop = mode === 'one';
        $('repeat').dataset.mode = mode;
        $('repeat').setAttribute('aria-label', labels[mode]);
        $('repeat').title = labels[mode];
        $('shuffle').setAttribute('aria-pressed', shuffled);
    };

    const showLyric = () => {
        const next = lyric.findIndex(({ at }) => at > audio.currentTime);
        const index = Math.max(0, (next < 0 ? lyric.length : next) - 1);
        const line = lines.children[index];
        if (!line || line.classList.contains('is-current')) return;
        lines.querySelector('.is-current')?.classList.remove('is-current');
        line.classList.add('is-current');
        lines.style.setProperty('--line', index);
    };

    const loadLyric = async track => {
        lyric = [];
        lines.replaceChildren();
        lines.style.removeProperty('--line');
        if (!track.lyric) return;
        const text = await fetch(track.lyric).then(response => response.ok ? response.text() : '').catch(() => '');
        if (track !== tracks[current]) return;
        lyric = parseLyric(text);
        lines.replaceChildren(...lyric.map(({ words }) => {
            const line = document.createElement('div');
            line.textContent = words;
            return line;
        }));
        showLyric();
    };

    const showTrack = () => {
        const track = tracks[current];
        $('name').textContent = track.name;
        $('artist').textContent = track.artist;
        cover.hidden = !track.cover;
        if (track.cover) cover.src = track.cover;
        $('notice').replaceChildren();
        list.querySelector('[aria-current]')?.removeAttribute('aria-current');
        const row = list.children[current];
        if (row) {
            row.firstChild.setAttribute('aria-current', 'true');
            row.classList.remove('is-broken');
            // Scrolls the list only, never the page.
            list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
        }
        loadLyric(track);
    };

    const select = index => {
        current = index;
        broken.delete(index);
        seeking = false;
        audio.src = tracks[index].url;
        showTrack();
        play();
    };

    // The nearest song that may play in the given direction, or undefined at the end of the list.
    const neighbor = (step, wrap) => {
        const { length } = sequence;
        const start = sequence.indexOf(current);
        for (let i = 1; i <= length; i++) {
            const position = start + step * i;
            if (!wrap && (position < 0 || position >= length)) return undefined;
            const index = sequence[(position + length) % length];
            if (!broken.has(index)) return index;
        }
        return undefined;
    };
    const go = (step, wrap) => {
        const index = neighbor(step, wrap);
        if (index !== undefined) select(index);
        return index !== undefined;
    };

    const fail = () => {
        const goOn = wanted;
        wanted = false;
        audio.pause();
        root.classList.remove('is-loading');
        broken.add(current);
        list.children[current]?.classList.add('is-broken');
        if (goOn && go(1, mode !== 'none')) return;
        $('notice').replaceChildren(labels.error, ' ', ...(link ? [link] : []));
    };

    $('play').addEventListener('click', () => {
        if (audio.error) select(current);
        else if (audio.paused) play();
        else audio.pause();
    });
    $('previous').addEventListener('click', () => go(-1, true));
    $('next').addEventListener('click', () => go(1, true));
    $('lyric-toggle').addEventListener('click', ({ currentTarget }) => {
        const hidden = root.classList.toggle('is-lyric-hidden');
        currentTarget.setAttribute('aria-pressed', !hidden);
    });
    $('list-toggle').addEventListener('click', ({ currentTarget }) => {
        list.hidden = !list.hidden;
        currentTarget.setAttribute('aria-expanded', !list.hidden);
    });
    $('expand').addEventListener('click', ({ currentTarget }) => {
        const mini = root.classList.toggle('is-mini');
        currentTarget.setAttribute('aria-expanded', !mini);
    });
    // Seeks when the reader lets go, not on the way there: each stop would load a part of the song.
    seek.addEventListener('input', () => {
        seeking = true;
        showTime();
    });
    // Without a "change" when the thumb is back where the drag began.
    ['change', 'pointerup', 'pointercancel'].forEach(type => seek.addEventListener(type, () => {
        if (!seeking) return;
        seeking = false;
        audio.currentTime = seek.value;
    }));
    const saveVolume = () => {
        try { window.localStorage.setItem(VOLUME, audio.volume); } catch {}
    };
    volume.addEventListener('input', () => {
        audio.muted = false;
        audio.volume = volume.value;
        saveVolume();
    });
    $('mute').addEventListener('click', () => {
        if (audio.volume > 0) {
            audio.muted = !audio.muted;
        } else {
            audio.muted = false;
            audio.volume = .7;
            saveVolume();
        }
    });
    $('shuffle').addEventListener('click', () => {
        shuffled = !shuffled;
        sequence = shuffled ? [current, ...shuffle(natural.filter(index => index !== current))] : natural;
        showOrder();
    });
    $('repeat').addEventListener('click', () => {
        mode = modes[(modes.indexOf(mode) + 1) % modes.length];
        showOrder();
    });
    cover.addEventListener('error', () => { cover.hidden = true; });

    audio.addEventListener('ended', () => go(1, mode === 'all'));
    audio.addEventListener('error', fail);
    // A new source pauses the audio element without a "pause" event, but with "emptied".
    ['play', 'pause', 'emptied'].forEach(type => audio.addEventListener(type, showState));
    ['timeupdate', 'durationchange', 'emptied'].forEach(type => audio.addEventListener(type, showTime));
    audio.addEventListener('pause', () => { wanted = !audio.paused; });
    audio.addEventListener('volumechange', showVolume);
    audio.addEventListener('timeupdate', showLyric);
    audio.addEventListener('waiting', () => root.classList.add('is-loading'));
    ['playing', 'pause', 'emptied'].forEach(type => audio.addEventListener(type, () => root.classList.remove('is-loading')));
    audio.addEventListener('play', () => {
        wanted = true;
        if (flag(options.mutex, true)) players.forEach(other => { if (other !== audio) other.pause(); });
        if (!('mediaSession' in navigator)) return;
        const { name, artist, cover: src } = tracks[current];
        navigator.mediaSession.metadata = new MediaMetadata({ title: name, artist, artwork: src ? [{ src }] : [] });
        navigator.mediaSession.setActionHandler('previoustrack', several ? () => go(-1, true) : null);
        navigator.mediaSession.setActionHandler('nexttrack', several ? () => go(1, true) : null);
    });

    if (several) {
        list.append(...tracks.map(({ name, artist }, index) => {
            const row = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.append(...[name, artist].map(text => {
                const part = document.createElement('span');
                part.textContent = text;
                return part;
            }));
            button.addEventListener('click', () => {
                if (index === current && !audio.error) $('play').click();
                else select(index);
            });
            row.append(button);
            return row;
        }));
        const height = String(options['list-max-height'] ?? '');
        list.style.maxHeight = /^\d+$/.test(height) ? `${height}px` : height;
    }
    list.hidden = !several || flag(options['list-folded'], fixed);
    $('list-toggle').setAttribute('aria-expanded', !list.hidden);

    const mini = flag(options.mini, fixed);
    $('expand').setAttribute('aria-expanded', !mini);
    root.classList.toggle('is-mini', mini);
    root.classList.toggle('is-fixed', fixed);
    root.classList.toggle('is-single', !several);
    root.classList.toggle('has-lyric', tracks.some(track => track.lyric));
    root.classList.add('is-ready');
    if (options.theme) root.style.setProperty('--music-color', options.theme);
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', $('expand').title);

    players.add(audio);
    audio.controls = false;
    audio.volume = initialVolume(options.volume);
    if (!audio.src) audio.src = tracks[current].url;
    showTrack();
    [showState, showTime, showVolume, showOrder].forEach(show => show());
    // The audio element of the page may have failed before this script ran.
    if (audio.error) fail();
    if (flag(options.autoplay, false)) play();
}

export default function initMusic({ config }) {
    const { labels } = config.music;
    document.querySelectorAll('.music[data-options]').forEach(async root => {
        const options = JSON.parse(root.dataset.options);
        let audio = root.querySelector('audio');
        if (audio) {
            createPlayer(root, audio, [{ ...options, url: audio.src }], options, labels);
            return;
        }
        try {
            const tracks = await fetchTracks(options);
            // Loads nothing from the platform but the cover and the lyrics until the reader plays the music.
            audio = document.createElement('audio');
            audio.preload = 'none';
            root.append(audio);
            createPlayer(root, audio, tracks, options, labels);
        } catch (err) {
            console.error('LoveIt: the music failed to load.', err);
            root.prepend(`${labels.error} `);
        }
    });
}
