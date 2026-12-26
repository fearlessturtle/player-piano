import { me, machine } from './content.js';
import { bits, plain, SLOT } from './music.js';
import { t, ui } from './words.js';

export const $ = (s) => document.querySelector(s);
export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
const holes = (ch) => bits(ch).map((b) => el('i', { className: b ? 'o' : '' }));

// Writes every word that is always on the screen. It runs again when the language changes.
export function dress({ pick, found }) {
  $('#who h1').textContent = machine.nav;
  $('#line').textContent = t(me.line);
  $('#links').replaceChildren(...me.links.filter((l) => l.url).map((l) => el('a', { href: l.url, textContent: t(l.label), ...(l.url.startsWith('http') && { target: '_blank', rel: 'noopener' }) })));
  $('#rolls').replaceChildren(...[{ id: 'exhibition', title: 'Exhibition', nav: ui.exhibition }, machine, ...(found ? [{ id: 'back', title: '~', nav: ui.secret.title }] : [])].map((r) => {
    const mark = el('span', { className: 'mark' }, ...holes(plain(r.title)[0]));
    mark.setAttribute('aria-hidden', 'true');
    const b = el('button', { onclick: () => pick(r.id) }, mark, t(r.nav) ?? r.title);
    b.dataset.id = r.id;
    return b;
  }));
  $('#rolls').setAttribute('aria-label', t(ui.rolls));
  for (const id of ['hear', 'ask', 'punch', 'watch', 'close', 'quick', 'exit']) $(`#${id}`).textContent = t(ui[id]);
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

const link = (href, text) => el('a', { href, textContent: text, target: '_blank', rel: 'noopener' });
const para = (x) => el('p', { textContent: t(x) });
const list = (points) => points?.length > 0 && el('ul', {}, ...points.map((p) => el('li', { textContent: t(p) })));
const head = (r, title = r.title) => [el('h2', { id: 'paper-title', textContent: title }), el('p', { className: 'kind', textContent: t(r.kind) }), el('p', { className: 'lead', textContent: t(r.lead) })];
const table = (rows) => rows && el('dl', {}, ...rows.map(([a, b]) => el('div', {}, el('dt', { textContent: t(a) }), el('dd', { textContent: t(b) }))));
const quote = (x) => x && el('blockquote', { textContent: t(x) });
const words = (s) => [el('h3', { textContent: t(s.title) }), quote(s.quote), ...(s.text ?? []).map(para), list(s.points), table(s.rows)];
const ending = () => [el('p', { className: 'lead', textContent: t(machine.end) }), el('h3', { textContent: t(ui.sources) }), el('ul', { className: 'sources' }, ...machine.sources.map((s) => el('li', {}, link(s.url, t(s.label)))))];
const opening = () => [...head(machine, machine.nav), el('p', { className: 'field', textContent: t(machine.field) }), para(machine.about)];

// Marks the button of what plays now, and says it in words.
export function nowPlaying(roll) {
  const id = roll?.when ?? roll?.id, now = $('#now');
  if (!now) return;
  document.querySelectorAll('#sheet [data-plays]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.plays === id));
  now.textContent = t(ui.now[id]) ?? '';
}
export function machineSheet({ visit, same, chance, dream, before, after, keep, keyboard, watch }) {
  const b = (label, onclick, className = '', plays) => { const e = el('button', { type: 'button', textContent: t(label), onclick, className }); if (plays) e.dataset.plays = plays; return e; };
  const now = el('p', { className: 'now-playing', id: 'now' });
  now.setAttribute('role', 'status');
  return [tape(machine.title), ...opening(), ...machine.sections.flatMap((s) => [...words(s),
    s.tour && el('div', { className: 'go' }, b(ui.visit, visit, 'main')),
    s.try && el('div', { className: 'go' }, b(ui.watch, watch, 'main'), b(ui.dream, dream, '', 'dream'), b(ui.after, after, '', 'after'), b(ui.before, before, '', 'before'), b(ui.chance, chance, '', 'chance'), b(ui.same, same, '', 'sonata')),
    s.try && now,
    s.try && el('div', { className: 'go' }, b(ui.keep, keep), navigator.requestMIDIAccess && b(ui.keyboard, keyboard))]),
  ...ending()].filter(Boolean);
}
// the same words without the piano
export const machinePage = () => [...opening(), ...machine.sections.filter((s) => !s.tour && !s.try).flatMap(words), ...ending()].filter(Boolean);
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
