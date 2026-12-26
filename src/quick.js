import '@fontsource/grenze/400.css';
import '@fontsource/grenze/500.css';
import '@fontsource/grenze/600.css';
import '@fontsource-variable/grenze-gotisch';
import './quick.css';
import { me, machine } from './content.js';
import { el, machinePage } from './ui.js';
import { t, ui, lang, setLang } from './words.js';

// The words alone, on one page, for somebody who would rather read than listen.
const room = { en: 'Go to the piano', tr: 'Piyanoya git' };
function draw() {
  document.title = machine.nav;
  const [title, ...rest] = machinePage();
  document.querySelector('main').replaceChildren(
    el('nav', {}, el('a', { href: './', textContent: t(room) }), el('button', { textContent: t(ui.other), onclick: () => { setLang(lang === 'en' ? 'tr' : 'en'); draw(); } })),
    el('h1', { textContent: title.textContent }), el('p', { textContent: t(me.line) }),
    el('div', { className: 'go' }, el('a', { className: 'main', href: './#exhibition', textContent: t(ui.visit) }), ...me.links.map((l) => el('a', { href: l.url, textContent: t(l.label) }))),
    ...rest,
  );
}
draw();
