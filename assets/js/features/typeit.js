import { prefersReducedMotion } from '../util.js';

const START_DELAY = 250;
// The pause between the lines of highlighted code.
const LINE_DELAY = 750;

const sleep = delay => new Promise(resolve => window.setTimeout(resolve, delay));

const isField = element => element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement;

const untilVisible = element => new Promise(resolve => {
    const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        resolve();
    });
    observer.observe(element);
});

// Splits the text into what a reader sees as characters, so that an emoji or a letter with
// combining marks is typed at once. Older browsers split it into code points.
const splitText = text => (typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter().segment(text), ({ segment }) => segment)
    : Array.from(text));

function createCursor(config) {
    const cursor = document.createElement('span');
    cursor.className = 'ti-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.style.animationDuration = `${config.cursorSpeed || 1000}ms`;
    cursor.innerHTML = config.cursorChar || '|';
    return cursor;
}

// Copies the nodes of the source into the target, typing their text one character after another.
// The cursor follows the text into blocks, but stays after inline elements such as links and
// inline code (and hidden ones), outside their style: their content is typed without it.
async function typeNodes(source, target, cursor, step, lineDelay) {
    for (const node of source.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = document.createTextNode('');
            target.append(text);
            if (!node.data.trim()) {
                // Space between elements and the indentation of code need no typing.
                text.data = node.data;
                continue;
            }
            if (cursor) text.after(cursor);
            for (const char of splitText(node.data)) {
                await step();
                text.data += char;
            }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            const whole = node.matches('svg, math, script, style');
            const copy = document.importNode(node, whole);
            if (lineDelay && node.matches('br')) await sleep(lineDelay);
            target.append(copy);
            if (cursor) copy.after(cursor);
            if (whole) continue;
            const isInline = /^(inline|ruby|none)/.test(window.getComputedStyle(copy).display);
            await typeNodes(node, copy, isInline ? null : cursor, step, lineDelay);
        }
    }
}

// Types out each group of contents one element after another.
export default function initTypeit(theme) {
    const config = theme.config.typeit;
    const speed = config.speed || 100;
    // Varies the speed by up to a half, like a person typing.
    const step = () => sleep(speed * (0.5 + Math.random()));

    // The content is HTML, or an array with the HTML of each line of highlighted code.
    const typeElement = async (element, content, isLast) => {
        const template = document.createElement('template');
        template.innerHTML = [content ?? ''].flat().join('<br>');
        const source = template.content;
        if (prefersReducedMotion()) {
            // Show the full text at once instead of typing it out.
            if (isField(element)) element.value = source.textContent;
            else element.replaceChildren(document.importNode(source, true));
            return;
        }
        if (isField(element)) {
            await untilVisible(element);
            await sleep(START_DELAY);
            for (const char of splitText(source.textContent)) {
                await step();
                element.value += char;
            }
            return;
        }
        const cursor = createCursor(config);
        element.append(cursor);
        await untilVisible(element);
        await sleep(START_DELAY);
        cursor.classList.add('is-typing');
        await typeNodes(source, element, cursor, step, Array.isArray(content) ? LINE_DELAY : 0);
        cursor.classList.remove('is-typing');
        // The cursor moves on to the next element of the group and stays in the last one.
        if (!isLast) cursor.remove();
        else if (parseFloat(config.duration) >= 0) window.setTimeout(() => cursor.remove(), config.duration);
    };

    Object.values(config.data).forEach(async group => {
        const elements = group.map(id => document.getElementById(id)).filter(Boolean);
        for (const [i, element] of elements.entries()) {
            await typeElement(element, theme.data[element.id], i === elements.length - 1);
        }
    });
}
