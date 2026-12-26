import { me, rolls, cv } from './content.js';
import { bits, plain, SLOT } from './music.js';

export const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
const holes = (ch) => bits(ch).map((b) => el('i', { className: b ? 'o' : '' }));

export function dress({ pick, punch }) {
  $('#who h1').textContent = me.name;
  $('#line').textContent = me.line;
  $('#links').append(...me.links.filter((l) => l.url).map((l) => el('a', { href: l.url, textContent: l.label, ...(l.url.startsWith('http') && { target: '_blank', rel: 'noopener' }) })));
  for (const r of [...rolls, cv]) {
    const mark = el('span', { className: 'mark' }, ...holes(plain(r.title)[0]));
    mark.setAttribute('aria-hidden', 'true');
    const b = el('button', { onclick: () => pick(r.id) }, mark, r.nav ?? r.title);
    b.dataset.id = r.id;
    $('#rolls').append(b);
  }
  $('#punch').onclick = () => punch();
}

// The title as the paper sees it: one column for a letter, seven rows for its bits.
export function tape(word) {
  const t = el('div', { className: 'tape' });
  t.setAttribute('role', 'img');
  t.setAttribute('aria-label', `${word}, punched as holes`);
  t.append(...[...plain(word)].map((ch) => el('div', {}, ...holes(ch), el('b', { textContent: ch }))));
  return t;
}
export function runTape(t, pos) {
  const at = Math.floor(pos / (8 * SLOT)), slot = Math.floor((pos - at * 8 * SLOT) / SLOT), key = `${at}.${slot}`;
  if (t.dataset.at === key) return;
  t.dataset.at = key;
  t.querySelectorAll('.lit, .now').forEach((e) => e.classList.remove('lit', 'now'));
  const col = pos >= 0 && t.children[at];
  if (!col) return;
  col.classList.add('now');
  [...col.querySelectorAll('i')].slice(0, slot + 1).forEach((i) => i.classList.contains('o') && i.classList.add('lit'));
}

const link = (href, text, main) => href && el('a', { href, textContent: text, className: main ? 'main' : '', target: '_blank', rel: 'noopener' });
export function projectSheet(r) {
  return [
    tape(r.title), el('h2', { id: 'paper-title', textContent: r.title }), el('p', { className: 'kind', textContent: r.kind }),
    el('p', { className: 'lead', textContent: r.lead }), ...r.text.map((t) => el('p', { textContent: t })),
    el('div', { className: 'go' }, link(r.open, `Open ${r.title}`, true), link(r.code, 'See the code')),
    r.points.length && el('ul', {}, ...r.points.map((p) => el('li', { textContent: p }))),
    el('p', { className: 'tech', textContent: `Made with ${r.tech}.` }),
    ...r.images.map((i) => el('img', { src: i.src, alt: i.alt, loading: 'lazy' })),
  ].filter(Boolean);
}
export function cvSheet() {
  return [
    tape(cv.title), el('h2', { id: 'paper-title', textContent: me.name }), el('p', { className: 'kind', textContent: cv.kind }),
    el('p', { className: 'lead', textContent: cv.lead }), ...cv.text.map((t) => el('p', { textContent: t })),
    el('div', { className: 'go' }, link(cv.file, 'Open my CV', true), ...me.links.filter((l) => l.url).map((l) => link(l.url, l.label))),
    ...cv.sections.flatMap((s) => [el('h3', { textContent: s.title }), el('dl', {}, ...s.rows.map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))))]),
  ];
}
export function punchSheet(word, { play }) {
  const slot = el('div'), input = el('input', { id: 'word', maxLength: 18, value: word, autocomplete: 'off', spellcheck: false });
  input.setAttribute('aria-label', 'Your name or a word');
  const share = el('button', { type: 'button', textContent: 'Copy a link to it' });
  let wait;
  const redraw = () => slot.replaceChildren(tape(input.value || ' '));
  input.oninput = () => { redraw(); clearTimeout(wait); wait = setTimeout(() => plain(input.value).trim() && play(input.value.trim()), 700); };
  share.onclick = async () => {
    const url = `${location.href.split('#')[0]}#say=${encodeURIComponent(input.value.trim())}`;
    try { await navigator.clipboard.writeText(url); share.textContent = 'Copied'; } catch { prompt('The link to your roll', url); }
    setTimeout(() => (share.textContent = 'Copy a link to it'), 1800);
  };
  redraw();
  const form = el('form', { onsubmit: (e) => { e.preventDefault(); clearTimeout(wait); if (plain(input.value).trim()) play(input.value.trim()); } },
    input, slot, el('div', { className: 'go' }, el('button', { className: 'main', textContent: 'Play it' }), share));
  return [
    el('h2', { id: 'paper-title', textContent: 'Punch your name' }),
    el('p', { className: 'lead', textContent: 'A hole is a one and the piano plays it. Bare paper is a zero and stays silent.' }),
    form,
    el('p', { className: 'tech', textContent: 'Every letter becomes the seven bits a computer keeps it as. Player pianos read holes like these long before computers did.' }),
  ];
}
