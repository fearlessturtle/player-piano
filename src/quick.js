import '@fontsource/grenze/400.css';
import '@fontsource/grenze/500.css';
import '@fontsource/grenze/600.css';
import '@fontsource-variable/grenze-gotisch';
import './quick.css';
import { me, rolls, cv, about, machine } from './content.js';
import { el, projectBody, aboutBody, cvBody } from './ui.js';
import { t, ui, lang, setLang } from './words.js';

// Everything on one page, for somebody with two minutes and no time for a piano.
const say = {
  visit: ui.visit, read: { en: 'Read it at the piano', tr: 'Piyanonun başında oku' }, work: { en: 'Projects', tr: 'Projeler' }, room: { en: 'Go to the piano', tr: 'Piyanoya git' }, other: { en: 'Türkçe', tr: 'English' },
  title: { en: 'quick view', tr: 'hızlı görünüm' }, cv: { en: 'CV (PDF)', tr: 'CV (PDF)' }, write: { en: 'Write to me', tr: 'Bana yaz' },
};
function draw() {
  document.title = `${me.name}, ${t(say.title)}`;
  const mail = me.links.find((l) => l.url.startsWith('mailto:'));
  document.querySelector('main').replaceChildren(
    el('nav', {}, el('a', { href: './', textContent: t(say.room) }), el('button', { textContent: t(say.other), onclick: () => { setLang(lang === 'en' ? 'tr' : 'en'); draw(); } })),
    el('header', {},
      el('h1', { textContent: me.name }), el('p', { className: 'lead', textContent: t(me.line) }),
      el('div', { className: 'go' }, el('a', { className: 'main', href: cv.file, textContent: t(say.cv) }), mail && el('a', { href: mail.url, textContent: t(say.write) }),
        ...me.links.filter((l) => l.url && l !== mail).map((l) => el('a', { href: l.url, textContent: t(l.label) })))),
    el('section', { className: 'about' }, el('h2', { textContent: t(about.nav) }), ...aboutBody()),
    el('section', {}, el('h2', { textContent: t(say.work) }),
      el('article', {}, el('h3', { textContent: machine.nav }), el('p', { className: 'kind', textContent: t(machine.kind) }), el('p', { className: 'lead', textContent: t(machine.lead) }), el('p', { textContent: t(machine.field) }), el('p', { textContent: t(machine.about) }), el('div', { className: 'go' }, el('a', { className: 'main', href: `./#${machine.id}`, textContent: t(say.read) }), el('a', { href: './#exhibition', textContent: t(say.visit) }))),
      ...rolls.map((r) => el('article', {}, el('h3', { textContent: r.title }), el('p', { className: 'kind', textContent: t(r.kind) }), el('p', { className: 'lead', textContent: t(r.lead) }), ...projectBody(r)))),
    el('section', { className: 'cv' }, el('h2', { textContent: t(cv.kind) }), ...cvBody()),
  );
}
draw();
