// Icons that scripts write into the page after the server drew it, as
// <i data-feather="name"> (or data-icon): each is swapped for the same <svg>
// the server's icon() draws, which /icons/svg answers for the names asked,
// each name asked once per page.
//
// The server draws every icon of a template itself, so a page whose scripts
// add none asks for nothing. feather's two calls stay for the scripts written
// for it: window.feather.replace() draws what is waiting, and
// window.feather.icons[name].toSvg() gives markup that is drawn once placed.

const SELECTOR = 'i[data-feather], i[data-icon]';
const ICONS_URL = document.currentScript?.dataset.iconsUrl || '/icons/svg';

const drawn = new Map(); // name -> markup ('' for a name the set lacks)
const asked = new Set();
let scheduled = false;

const nameOf = (placeholder) => placeholder.dataset.feather || placeholder.dataset.icon || '';

function swap(placeholder, markup) {
    const svg = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
    if (!svg || svg.nodeName !== 'svg') return;
    placeholder.classList.forEach((name) => svg.classList.add(name));
    // The classes feather.replace() gave, which stylesheets written for it select.
    svg.classList.add('feather', `feather-${nameOf(placeholder)}`);
    ['width', 'height'].forEach((attribute) => {
        const value = placeholder.getAttribute(attribute) || placeholder.dataset.size;
        if (value) svg.setAttribute(attribute, value);
    });
    if (placeholder.hasAttribute('aria-label')) {
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', placeholder.getAttribute('aria-label'));
        svg.removeAttribute('aria-hidden');
        svg.removeAttribute('focusable');
    }
    if (placeholder.id) svg.id = placeholder.id;
    placeholder.replaceWith(document.importNode(svg, true));
}

function swapKnown() {
    document.querySelectorAll(SELECTOR).forEach((placeholder) => {
        const markup = drawn.get(nameOf(placeholder));
        if (markup) swap(placeholder, markup);
    });
}

async function ask(names) {
    names.forEach((name) => asked.add(name));
    try {
        const response = await fetch(`${ICONS_URL}?names=${encodeURIComponent(names.join(','))}`, {
            headers: { Accept: 'application/json' },
        });
        const answer = response.ok ? await response.json() : {};
        names.forEach((name) => drawn.set(name, answer[name] || ''));
    } catch (error) {
        names.forEach((name) => asked.delete(name));
        return;
    }
    swapKnown();
}

function draw() {
    scheduled = false;
    const names = new Set();
    document.querySelectorAll(SELECTOR).forEach((placeholder) => names.add(nameOf(placeholder)));
    const missing = [...names].filter((name) => name && !asked.has(name));
    swapKnown();
    if (missing.length) ask(missing);
}

function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(draw, 0);
}

// feather.icons[name].toSvg(attributes), which scripts call to build markup:
// a placeholder with those attributes, swapped as soon as it is in the page.
const escapeAttribute = (value) => String(value)
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function placeholder(name, attributes = {}) {
    const kept = Object.entries(attributes)
        .filter(([key]) => ['class', 'width', 'height', 'aria-label', 'id'].includes(key))
        .map(([key, value]) => ` ${key}="${escapeAttribute(value)}"`)
        .join('');
    return `<i data-feather="${escapeAttribute(name)}"${kept}></i>`;
}

const icons = new Proxy({}, {
    get: (_target, name) => (typeof name === 'string'
        ? { name, toSvg: (attributes) => placeholder(name, attributes) }
        : undefined),
    has: () => true,
});

window.feather = { replace: schedule, icons };

new MutationObserver((records) => {
    if (records.some((record) => [...record.addedNodes].some((node) => node.nodeType === Node.ELEMENT_NODE))) {
        schedule();
    }
}).observe(document.documentElement, { childList: true, subtree: true });

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule);
} else {
    schedule();
}
