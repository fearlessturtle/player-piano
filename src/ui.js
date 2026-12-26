import { me, rolls, cv, about, machine } from './content.js';
import { bits, plain, SLOT } from './music.js';
import { t, ui } from './words.js';

export const $ = (s) => document.querySelector(s);
export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
const holes = (ch) => bits(ch).map((b) => el('i', { className: b ? 'o' : '' }));

// Writes every word that is always on the screen. It runs again when the language changes.
export function dress({ pick, found }) {
  $('#who h1').textContent = me.name;
  $('#line').textContent = t(me.line);
  $('#links').replaceChildren(...me.links.filter((l) => l.url).map((l) => el('a', { href: l.url, textContent: t(l.label), ...(l.url.startsWith('http') && { target: '_blank', rel: 'noopener' }) })));
  $('#rolls').replaceChildren(...[machine, ...rolls, about, cv, ...(found ? [{ id: 'back', title: '~', nav: ui.secret.title }] : [])].map((r) => {
    const mark = el('span', { className: 'mark' }, ...holes(plain(r.title)[0]));
    mark.setAttribute('aria-hidden', 'true');
    const b = el('button', { onclick: () => pick(r.id) }, mark, t(r.nav) ?? r.title);
    b.dataset.id = r.id;
    return b;
  }));
  $('#rolls').setAttribute('aria-label', t(ui.rolls));
  for (const id of ['hear', 'ask', 'punch', 'close', 'quick', 'exit']) $(`#${id}`).textContent = t(ui[id]);
  $('#lang').textContent = t(ui.other);
}

// The title as the paper sees it: one column for a letter, seven rows for its bits.
export function tape(word) {
  const e = el('div', { className: 'tape' });
  e.setAttribute('role', 'img');
  e.setAttribute('aria-label', t(ui.punched(word)));
  e.append(...[...plain(word)].map((ch) => el('div', {}, ...holes(ch), el('b', { textContent: ch }))));
  return e;
}
export function runTape(e, pos) {
  const at = Math.floor(pos / (8 * SLOT)), slot = Math.floor((pos - at * 8 * SLOT) / SLOT), key = `${at}.${slot}`;
  if (e.dataset.at === key) return;
  e.dataset.at = key;
  e.querySelectorAll('.lit, .now').forEach((x) => x.classList.remove('lit', 'now'));
  const col = pos >= 0 && e.children[at];
  if (!col) return;
  col.classList.add('now');
  [...col.querySelectorAll('i')].slice(0, slot + 1).forEach((i) => i.classList.contains('o') && i.classList.add('lit'));
}

const link = (href, text, main) => href && el('a', { href, textContent: text, className: main ? 'main' : '', target: '_blank', rel: 'noopener' });
const para = (x) => el('p', { textContent: t(x) });
const list = (points) => points?.length > 0 && el('ul', {}, ...points.map((p) => el('li', { textContent: t(p) })));
const head = (r, title = r.title) => [el('h2', { id: 'paper-title', textContent: title }), el('p', { className: 'kind', textContent: t(r.kind) }), el('p', { className: 'lead', textContent: t(r.lead) })];
const reach = () => me.links.filter((l) => l.url).map((l) => link(l.url, t(l.label)));

export const projectBody = (r) => [
  ...r.text.map(para),
  el('div', { className: 'go' }, link(r.open, t(ui.open(r.title)), true), link(r.code, t(ui.code))),
  list(r.points),
  el('p', { className: 'tech', textContent: t(ui.made(t(r.tech))) }),
  ...r.images.map((i) => el('img', { src: i.src, alt: i.alt, loading: 'lazy' })),
].filter(Boolean);
export const aboutBody = () => about.sections.flatMap((s) => [el('h3', { textContent: t(s.title) }), s.text && para(s.text), list(s.points)]).filter(Boolean);
const table = (rows) => rows && el('dl', {}, ...rows.map(([a, b]) => el('div', {}, el('dt', { textContent: t(a) }), el('dd', { textContent: t(b) }))));
export const cvBody = () => cv.sections.flatMap((s) => [el('h3', { textContent: t(s.title) }), table(s.rows)]);

export const projectSheet = (r) => [tape(r.title), ...head(r), ...projectBody(r)];
export const aboutSheet = () => [tape(about.title), ...head(about, me.name), ...aboutBody(), el('div', { className: 'go' }, link(cv.file, t(ui.openCv), true), ...reach())];
export const cvSheet = () => [tape(cv.title), ...head(cv, me.name), ...cv.text.map(para), el('div', { className: 'go' }, link(cv.file, t(ui.openCv), true), ...reach()), ...cvBody()];
const quote = (x) => x && el('blockquote', { textContent: t(x) });
export const machineSheet = ({ visit, same, chance, dream, keep, keyboard }) => {
  const b = (label, onclick, className = '') => el('button', { type: 'button', textContent: t(label), onclick, className });
  return [
    tape(machine.title), ...head(machine, machine.nav), el('p', { className: 'field', textContent: t(machine.field) }), para(machine.about),
    ...machine.sections.flatMap((s) => [el('h3', { textContent: t(s.title) }), quote(s.quote), ...(s.text ?? []).map(para), list(s.points), table(s.rows),
      s.tour && el('div', { className: 'go' }, b(ui.visit, visit, 'main')),
      s.try && el('div', { className: 'go' }, b(ui.dream, dream, 'main'), b(ui.chance, chance), b(ui.same, same), b(ui.keep, keep), navigator.requestMIDIAccess && b(ui.keyboard, keyboard))]),
    el('p', { className: 'lead', textContent: t(machine.end) }),
    el('h3', { textContent: t(ui.sources) }), el('ul', { className: 'sources' }, ...machine.sources.map((s) => el('li', {}, link(s.url, t(s.label))))),
  ].filter(Boolean);
};
export function secretSheet(notes) {
  const s = ui.secret;
  return [el('h2', { id: 'paper-title', textContent: t(s.title) }), el('p', { className: 'kind', textContent: t(s.kind) }), el('p', { className: 'lead', textContent: t(s.lead) }), ...s.text.map(para), list(s.facts(notes))];
}

export function punchSheet(word, { play, hang, names }) {
  const slot = el('div'), input = el('input', { id: 'word', maxLength: 18, value: word, autocomplete: 'off', spellcheck: false });
  input.setAttribute('aria-label', t(ui.punchLabel));
  const value = () => plain(input.value).trim() && input.value.trim();
  const share = el('button', { type: 'button', textContent: t(ui.copy) }), nail = el('button', { type: 'button', textContent: t(ui.hang) });
  const note = el('p', { className: 'note', hidden: true }), hung = el('div', { className: 'hung' });
  note.setAttribute('role', 'status');
  let wait;
  const redraw = () => slot.replaceChildren(tape(input.value || ' '));
  const list = () => hung.replaceChildren(...names().map((n) => el('button', { type: 'button', textContent: n, onclick: () => { input.value = n; redraw(); play(n); $('#sheet').scrollTo({ top: 0, behavior: 'smooth' }); } })));
  input.oninput = () => { redraw(); clearTimeout(wait); wait = setTimeout(() => value() && play(value()), 700); };
  share.onclick = async () => {
    const url = `${location.href.split('#')[0]}#say=${encodeURIComponent(input.value.trim())}`;
    try { await navigator.clipboard.writeText(url); share.textContent = t(ui.copied); } catch { prompt(t(ui.linkIs), url); }
    setTimeout(() => (share.textContent = t(ui.copy)), 1800);
  };
  nail.onclick = () => { if (!value()) return input.focus(); hang(value()); list(); note.textContent = t(ui.hung); note.hidden = false; };
  redraw(); list();
  const form = el('form', { onsubmit: (e) => { e.preventDefault(); clearTimeout(wait); if (value()) play(value()); } },
    input, slot, el('div', { className: 'go' }, el('button', { className: 'main', textContent: t(ui.playIt) }), nail, share));
  return [
    el('h2', { id: 'paper-title', textContent: t(ui.punch) }), el('p', { className: 'lead', textContent: t(ui.punchLead) }), form, note,
    el('h3', { textContent: t(ui.wall) }), para(ui.wallNote), hung,
    el('p', { className: 'tech', textContent: t(ui.punchNote) }),
  ];
}
