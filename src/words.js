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
  quick: { en: 'Read only', tr: 'Yalnızca oku' },
  other: { en: 'Türkçe', tr: 'English' },
  rolls: { en: 'Paper rolls', tr: 'Kâğıt rulolar' },

  candles: { en: 'The candles are being lit.', tr: 'Mumlar yakılıyor.' },
  long: { en: 'She will play as long as you like.', tr: 'Sen istediğin sürece çalar.' },
  stopped: { en: 'She has stopped. It has not.', tr: 'O durdu. Piyano durmadı.' },
  itself: { en: 'It was playing by itself from the start.', tr: 'Zaten en baştan beri kendi kendine çalıyordu.' },
  wait: { en: 'It will wait when you touch a key.', tr: 'Bir tuşa dokununca piyano seni bekler.' },
  waitKeys: { en: 'It will wait when you touch it. Click the keys, or use the letters on them.', tr: 'Dokununca piyano seni bekler. Tuşlara tıkla ya da üstlerindeki harfleri kullan.' },
  goesOn: { en: 'It goes on without you.', tr: 'Sensiz de devam ediyor.' },
  times: (n) => ({ en: n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`, tr: `${n} kez` }),

  askTitle: { en: 'What would you like to know?', tr: 'Neyi merak ediyorsun?' },
  enough: { en: 'That is all', tr: 'Bu kadar' },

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
  watch: { en: 'Watch the network think', tr: 'Ağın düşünmesini izle' },
  net: {
    title: { en: 'Inside the network', tr: 'Ağın içi' },
    lead: { en: '40 artificial neurons, computed in your browser for every note. Orange is a positive value, blue a negative one. Click a neuron to silence it.', tr: 'Her nota için tarayıcında hesaplanan 40 yapay nöron. Turuncu artı, mavi eksi değerdir. Susturmak için bir nörona tıkla.' },
    hears: { en: 'It hears', tr: 'Duyduğu' }, neurons: { en: 'Neurons', tr: 'Nöronlar' }, guesses: { en: 'It expects', tr: 'Beklediği' },
    parts: [{ en: 'Hand', tr: 'El' }, { en: 'Bass', tr: 'Bas' }, { en: 'Tune', tr: 'Ezgi' }, { en: 'Beat', tr: 'Vuruş' }],
    expects: (guess, sure, real) => ({ en: `It expected ${guess}, ${sure}% sure. ${real ? `${real} came.` : 'A note came that it does not know.'}`, tr: `Beklediği nota ${guess}, eminliği %${sure}. ${real ? `Gelen nota ${real}.` : 'Tanımadığı bir nota geldi.'}` }),
    score: (n, of) => ({ en: `${n} of the last ${of} notes were the ones it expected most.`, tr: `Son ${of} notanın ${n} tanesi en çok beklediği notaydı.` }),
    silent: (n) => ({ en: n ? `${n} of 40 neurons ${n === 1 ? 'is' : 'are'} silent. While it dreams, the music changes too.` : 'All 40 neurons are at work.', tr: n ? `40 nörondan ${n} tanesi susuyor. Rüya görürken müzik de değişir.` : '40 nöronun hepsi çalışıyor.' }),
    wake: { en: 'Wake them all', tr: 'Hepsini uyandır' },
    cell: (n) => ({ en: `Silence neuron ${n}`, tr: `${n}. nöronu sustur` }),
    value: (n, v) => ({ en: `Neuron ${n}: ${v}`, tr: `${n}. nöron: ${v}` }), isSilent: (n) => ({ en: `Neuron ${n} is silent`, tr: `${n}. nöron susuyor` }),
    past: { en: 'The last six bars', tr: 'Son altı ölçü' }, pastNote: { en: 'Each row is one neuron, each column one note.', tr: 'Her satır bir nöron, her sütun bir nota.' },
    cells: { en: 'The neurons under the glass', tr: 'Camın altındaki nöronlar' }, cellsNote: { en: 'Spikes of the 27 cell groups in the last eight seconds. Blue while they sleep, orange while they play. They are simulated and were recorded in NeuroScope.', tr: '27 hücre grubunun son sekiz saniyedeki ateşlemeleri. Uyurken mavi, çalarken turuncu. Hepsi simülasyon, NeuroScope’ta kaydedildi.' },
  },
  before: { en: 'The neurons, first try', tr: 'Nöronlar, ilk deneme' },
  after: { en: 'The neurons, after lessons', tr: 'Nöronlar, derslerden sonra' },
  awake: { en: 'The neurons are awake. They have learned four bars.', tr: 'Nöronlar uyandı. Dört ölçü öğrendiler.' },
  asleep: { en: 'They are asleep again.', tr: 'Yine uyudular.' },
  keep: { en: 'Keep this music (MIDI)', tr: 'Bu müziği indir (MIDI)' },
  keyboard: { en: 'Connect a MIDI keyboard', tr: 'MIDI klavye bağla' },
  noKeyboard: { en: 'No MIDI keyboard was found. Plug one in and press the button again.', tr: 'MIDI klavye bulunamadı. Bir tane tak ve düğmeye yeniden bas.' },
  saved: { en: 'Saved to your downloads as a .mid file. A music program can open it.', tr: '.mid dosyası olarak indirilenlere kaydedildi. Bir müzik programıyla açılır.' },
  now: {
    dream: { en: 'Now it dreams. A neural network is making this music, and nobody wrote it.', tr: 'Şimdi rüya görüyor. Bu müziği bir sinir ağı yapıyor, kimse yazmadı.' },
    after: { en: 'The neurons are awake and play the four bars they learned. Then they sleep again.', tr: 'Nöronlar uyandı, öğrendikleri dört ölçüyü çalıyorlar. Sonra yine uyuyacaklar.' },
    before: { en: 'This is their first try, before any lesson. Most keys are wrong.', tr: 'Bu, hiç ders almadan ilk denemeleri. Tuşların çoğu yanlış.' },
    chance: { en: 'The dice choose many of the notes now. Press again for other ones.', tr: 'Şimdi notaların çoğunu zar seçiyor. Yeniden basarsan başkaları gelir.' },
    sonata: { en: 'The sonata, just as it is punched in the roll.', tr: 'Sonat, ruloya delindiği gibi.' },
  },
  exhibition: { en: 'Exhibition', tr: 'Sergi' },
  visit: { en: 'Enter the exhibition', tr: 'Sergiye gir' },
  exit: { en: 'Leave the exhibition', tr: 'Sergiden çık' },
  whatIf: { en: 'What if the machine is not playing the music, but dreaming it?', tr: 'Ya makine müziği çalmıyor da rüyasında görüyorsa?' },
  // The exhibition, scene by scene. `view` is where the camera stands, `by` is whose question it is.
  scenes: [
    { view: 'player', seconds: 9, text: { en: 'Someone is playing. You hear sorrow in it.', tr: 'Biri çalıyor. Çalışında bir hüzün duyuyorsun.' }, by: { en: 'Click to go on', tr: 'İlerlemek için tıkla' } },
    { view: 'hands', seconds: 9, text: { en: 'You see two hands, so you believe in a mind that moves them.', tr: 'İki el görüyorsun ve onları oynatan bir zihin olduğuna inanıyorsun.' } },
    { view: 'face', seconds: 11, text: { en: 'But you have never seen a mind. Not even in the people you love.', tr: 'Ama sen hiç zihin görmedin. Sevdiğin insanlarda bile.' }, by: { en: 'The problem of other minds', tr: 'Başka zihinler sorunu' } },
    { view: 'hands', seconds: 9, act: 'lift', text: { en: 'Look at her hands now.', tr: 'Şimdi ellerine bak.' } },
    { view: 'hands', seconds: 11, text: { en: 'The music is the same as before. So where did the sorrow go?', tr: 'Müzik az öncekiyle aynı. Peki hüzün nereye gitti?' } },
    { view: 'glass', seconds: 12, act: 'glass', text: { en: 'The machine follows every rule and understands none. Can rules ever add up to understanding?', tr: 'Makine her kurala uyuyor, hiçbirini anlamıyor. Kurallar toplanınca anlamaya dönüşebilir mi?' }, by: { en: 'After John Searle, the Chinese room, 1980', tr: 'John Searle’ün Çin odasından, 1980' } },
    { view: 'mind', seconds: 13, act: 'mind', text: { en: 'Perhaps a mind needs more than rules, something in matter itself. Nobody has shown it yet.', tr: 'Belki zihin kurallardan fazlasını, maddenin kendisinde olan bir şeyi ister. Bunu henüz kimse gösteremedi.' }, by: { en: 'After Roger Penrose and Stuart Hameroff, a disputed theory', tr: 'Roger Penrose ve Stuart Hameroff’tan, tartışmalı bir kuram' } },
    { view: 'jar', seconds: 13, text: { en: 'Under this glass, a small network of simulated neurons is asleep. Does anyone sleep there?', tr: 'Bu camın altında küçük bir simüle nöron ağı uyuyor. Orada uyuyan biri var mı?' }, by: { en: 'They learned the first bars in NeuroScope', tr: 'İlk ölçüleri NeuroScope’ta öğrendiler' } },
    { view: 'mind', seconds: 11, act: 'dream', text: { en: 'What it plays now, nobody wrote. Is that a thought, or only an echo?', tr: 'Şimdi çaldığını kimse yazmadı. Bu bir düşünce mi, yoksa yalnızca bir yankı mı?' } },
    { view: 'eyes', seconds: 12, text: { en: 'She cannot prove to you that she feels. You cannot prove it to her either.', tr: 'O sana hissettiğini kanıtlayamaz. Sen de ona kanıtlayamazsın.' } },
    { view: 'whole', seconds: 12, text: { en: 'Is there something it feels like to be her?', tr: 'O olmak nasıl bir his? Böyle bir his var mı?' }, by: { en: 'After Thomas Nagel, What is it like to be a bat?, 1974', tr: 'Thomas Nagel’dan, Yarasa olmak nasıl bir şeydir?, 1974' } },
    { view: 'whole', seconds: 13, act: 'dark', text: { en: 'What if the machine is not playing the music, but dreaming it?', tr: 'Ya makine müziği çalmıyor da rüyasında görüyorsa?' } },
  ],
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
