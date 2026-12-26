// The two languages of the site, and the words on its buttons. Everything about Milena is in content.js.
const kept = (() => { try { return localStorage.getItem('lang'); } catch { return null; } })();
export let lang = kept ?? (navigator.language?.toLowerCase().startsWith('tr') ? 'tr' : 'en');
export const t = (x) => (x && typeof x === 'object' && 'en' in x ? x[lang] : x);
export function setLang(to) {
  lang = to;
  try { localStorage.setItem('lang', to); } catch { /* it is forgotten, then */ }
  document.documentElement.lang = to;
}
document.documentElement.lang = lang;

export const ui = {
  hear: { en: 'Click anywhere to hear her play', tr: 'Çalışını duymak için tıkla' },
  stand: { en: 'Ask her to stand', tr: 'Kalkmasını iste' },
  play: { en: 'Let her play', tr: 'Bırak çalsın' },
  back: { en: 'Give her the seat back', tr: 'Yerini geri ver' },
  seat: { en: 'Play it yourself', tr: 'Kendin çal' },
  up: { en: 'Stand up', tr: 'Ayağa kalk' },
  ask: { en: 'Ask her something', tr: 'Ona bir şey sor' },
  punch: { en: 'Punch your name', tr: 'Adını del' },
  on: { en: 'Sound on', tr: 'Ses açık' },
  off: { en: 'Sound off', tr: 'Ses kapalı' },
  close: { en: 'Close', tr: 'Kapat' },
  quick: { en: 'Quick view', tr: 'Hızlı görünüm' },
  other: { en: 'Türkçe', tr: 'English' },
  rolls: { en: 'Paper rolls', tr: 'Kâğıt rulolar' },

  candles: { en: 'The candles are being lit.', tr: 'Mumlar yakılıyor.' },
  long: { en: 'She will play as long as you like.', tr: 'Sen istediğin sürece çalar.' },
  stopped: { en: 'She has stopped. It has not.', tr: 'O durdu. Piyano durmadı.' },
  itself: { en: 'It was playing by itself from the start.', tr: 'Zaten en baştan beri kendi kendine çalıyordu.' },
  wait: { en: 'It will wait when you touch a key.', tr: 'Bir tuşa dokununca piyano seni bekler.' },
  waitKeys: { en: 'It will wait when you touch it. Click the keys, or use the letters on them.', tr: 'Dokununca piyano seni bekler. Tuşlara tıkla ya da üstlerindeki harfleri kullan.' },
  goesOn: { en: 'It goes on without you.', tr: 'Sensiz de devam ediyor.' },
  order: { en: 'You read them in the order they were listed. So would it.', tr: 'Listedeki sırayla okudun. O da öyle yapardı.' },
  times: (n) => ({ en: n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`, tr: `${n} kez` }),

  askTitle: { en: 'What would you like to know?', tr: 'Neyi merak ediyorsun?' },
  enough: { en: 'That is all', tr: 'Bu kadar' },
  write: { en: 'Write to Milena', tr: 'Milena’ya yaz' },

  open: (name) => ({ en: `Open ${name}`, tr: `${name} sayfasını aç` }),
  code: { en: 'See the code', tr: 'Koduna bak' },
  made: (x) => ({ en: `Made with ${x}.`, tr: `Kullanılanlar: ${x}.` }),
  openCv: { en: 'Open my CV', tr: 'CV’mi aç' },
  punched: (x) => ({ en: `${x}, punched as holes`, tr: `${x}, delikler halinde` }),

  punchLead: { en: 'A hole is a one and the piano plays it. Bare paper is a zero and stays silent.', tr: 'Delik birdir, piyano onu çalar. Boş kâğıt sıfırdır, sessiz kalır.' },
  punchLabel: { en: 'Your name or a word', tr: 'Adın ya da bir kelime' },
  playIt: { en: 'Play it', tr: 'Çal' },
  copy: { en: 'Copy a link to it', tr: 'Bağlantısını kopyala' },
  copied: { en: 'Copied', tr: 'Kopyalandı' },
  linkIs: { en: 'The link to your roll', tr: 'Rulonun bağlantısı' },
  punchNote: { en: 'Every letter becomes the seven bits a computer keeps it as. Player pianos read holes like these long before computers did.', tr: 'Her harf, bilgisayarın onu sakladığı yedi bite dönüşür. Otomatik piyanolar böyle delikleri bilgisayarlardan çok önce okuyordu.' },
  wall: { en: 'On the wall', tr: 'Duvardakiler' },
  wallNote: { en: 'Visitors leave their rolls behind the piano. Click a name to hear it.', tr: 'Ziyaretçiler rulolarını piyanonun arkasına bırakır. Duymak için bir ada tıkla.' },
  hang: { en: 'Hang it on the wall', tr: 'Duvara as' },
  hung: { en: 'Your roll hangs behind the piano now, but only you can see it. To leave it for everyone, send the form that opened on GitHub. Milena looks at each one first.', tr: 'Rulon şimdi piyanonun arkasında asılı, ama onu yalnızca sen görüyorsun. Herkes görsün istersen GitHub’da açılan formu gönder. Milena her birine önce kendisi bakar.' },
  was: (name) => ({ en: `${name} was here.`, tr: `${name} buradaydı.` }),

  same: { en: 'Turn the roll', tr: 'Ruloyu çevir' },
  chance: { en: 'Let chance in', tr: 'Rastlantıyı içeri al' },
  dream: { en: 'Let it dream', tr: 'Rüya görsün' },
  keep: { en: 'Keep this music (MIDI)', tr: 'Bu müziği indir (MIDI)' },
  keyboard: { en: 'Connect a MIDI keyboard', tr: 'MIDI klavye bağla' },
  noKeyboard: { en: 'No MIDI keyboard found', tr: 'MIDI klavye bulunamadı' },
  visit: { en: 'Enter the exhibition', tr: 'Sergiye gir' },
  exit: { en: 'Leave the exhibition', tr: 'Sergiden çık' },
  whatIf: { en: 'What if the machine is not playing the music, but dreaming it?', tr: 'Ya makine müziği çalmıyor da rüyasında görüyorsa?' },
  scenes: {
    old: { en: 'An old piano, alone in the dark.', tr: 'Karanlıkta yapayalnız, eski bir piyano.' },
    keys: { en: 'Nobody is touching the keys.', tr: 'Tuşlara kimse dokunmuyor.' },
    glass: { en: 'Behind the blue glass, a machine turns.', tr: 'Mavi camın arkasında bir makine dönüyor.' },
    mind: { en: 'Now it plays something nobody wrote.', tr: 'Şimdi kimsenin yazmadığı bir şey çalıyor.' },
  },
  sources: { en: 'Where this comes from', tr: 'Kaynaklar' },

  secret: {
    title: { en: 'The other side', tr: 'Öbür yüz' }, kind: { en: 'A roll that is not on the list', tr: 'Listede olmayan bir rulo' },
    lead: { en: 'You played her first three notes back to her, twice. The piano turned the roll over.', tr: 'Ona ilk üç notasını iki kez geri çaldın. Piyano ruloyu ters çevirdi.' },
    text: [
      { en: 'What you hear is the same sonata, read from its last hole to its first. Nothing was composed for this. On paper, backwards is only another direction.', tr: 'Duyduğun aynı sonat, son delikten ilk deliğe doğru okunuyor. Bunun için hiçbir şey bestelenmedi. Kâğıt için geri gitmek yalnızca başka bir yöndür.' },
      { en: 'The candles went out because she never needed them. She was made to play in the dark. The light was for you.', tr: 'Mumlar söndü, çünkü onlara hiç ihtiyacı yoktu. Karanlıkta çalsın diye yapıldı. Işık senin içindi.' },
    ],
    facts: (n) => [
      { en: `${n} holes, the same ones in both directions.`, tr: `${n} delik, iki yönde de aynıları.` },
      { en: 'Everything here is code and data: the music, the lace, the light on the barrel.', tr: 'Buradaki her şey kod ve veri: müzik, dantel, silindirin üstündeki ışık.' },
      { en: 'You found it, so it stays on your list from now on.', tr: 'Onu sen buldun, artık senin listende duruyor.' },
    ],
  },
};
