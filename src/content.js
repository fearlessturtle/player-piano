// ─────────────────────────────────────────────────────────────
//  This is the only file you need to edit to change the words.
//  Where a text has { en, tr }, change both languages.
// ─────────────────────────────────────────────────────────────

export const me = {
  name: 'Milena Larissa Ünal',
  line: { en: 'Computer engineering student. I build software in Python, Java and JavaScript.', tr: 'Bilgisayar mühendisliği öğrencisiyim. Python, Java ve JavaScript ile yazılım geliştiriyorum.' },
  // Leave a value empty to hide it.
  links: [
    { label: 'GitHub', url: 'https://github.com/fearlessturtle' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/milena-larissa-%C3%BCnal-876092424' },
    { label: { en: 'Email', tr: 'E-posta' }, url: 'mailto:milenalarissaunal@gmail.com' },
  ],
};

// Every block is a paper roll. The piano plays the title: its letters are the holes.
// To add a project, copy one block and change it.
//   id      its address: yoursite/#id (a-z, 0-9 and -)
//   open    a page that runs the project (optional)
//   code    where its code is (optional)
//   images  files in public/images/ (optional)
export const rolls = [
  {
    id: 'neuroscope',
    title: 'NeuroScope',
    kind: { en: 'Research software, 2026', tr: 'Araştırma yazılımı, 2026' },
    lead: { en: 'Records, analyses and visualizes neural signals.', tr: 'Sinir sinyallerini kaydeder, analiz eder ve görselleştirir.' },
    text: [
      { en: 'NeuroScope opens recordings from the Cortical Labs CL1, Open Ephys, Mentalab Explore, EDF, CSV and NumPy, and treats them all the same way: signal cleaning, spectra, spikes, bursts, connectivity and interactive 3D views.', tr: 'NeuroScope; Cortical Labs CL1, Open Ephys, Mentalab Explore, EDF, CSV ve NumPy kayıtlarını açar ve hepsine aynı adımları uygular: sinyal temizleme, spektrum, spike, burst ve bağlantı analizi, etkileşimli 3D görünümler.' },
    ],
    points: [
      { en: 'A case study on public EEG from 30 people found the expected rise in alpha power with closed eyes in all 30, by a median of 8.8 dB.', tr: '30 kişinin herkese açık EEG kayıtlarıyla yapılan incelemede, gözler kapalıyken beklenen alfa gücü artışı 30 kişinin hepsinde görüldü. Ortanca artış 8,8 dB.' },
      { en: 'Six learning experiments on simulated networks, each with a control group.', tr: 'Benzetim ağları üzerinde, her birinin kontrol grubu olan altı öğrenme deneyi.' },
      { en: 'Every recording is marked as synthetic, simulated, recorded or of unknown origin.', tr: 'Her kaydın yapay mı, benzetim mi, gerçek mi yoksa kaynağı bilinmeyen mi olduğu işaretlenir.' },
    ],
    tech: 'Python, Streamlit, SciPy, 3D',
    images: [
      { src: './images/neuroscope-world.webp', alt: 'The NeuroScope 3D laboratory, with Pixel the cat over an electrode array' },
      { src: './images/neuroscope-dashboard.webp', alt: 'The NeuroScope dashboard with a synthetic recording' },
    ],
    open: 'https://fearlessturtle.github.io/neuroscope/index.html',
    code: 'https://github.com/fearlessturtle/NeuroScope',
  },
  {
    id: 'sports-manager',
    title: 'Sports Manager',
    kind: { en: 'Team project, 2026', tr: 'Takım projesi, 2026' },
    lead: { en: 'A manager game for football and basketball teams.', tr: 'Futbol ve basketbol takımları için bir menajerlik oyunu.' },
    text: [
      { en: 'Pick a team, train it, choose the tactics and play through a league. The fixtures, the matches and the standings are all simulated.', tr: 'Bir takım seç, çalıştır, taktiğini belirle ve ligi oyna. Fikstür, maçlar ve puan durumu oyunun içinde hesaplanır.' },
    ],
    points: [
      { en: 'I wrote team, tactic and sport classes for both sports, and unit tests for the football module.', tr: 'İki spor için takım, taktik ve spor sınıflarını, futbol modülü için de birim testlerini yazdım.' },
      { en: 'Football and basketball run on the same core, so another sport can be added beside them.', tr: 'Futbol ve basketbol aynı çekirdek üzerinde çalışır, bu yüzden yanlarına başka bir spor eklenebilir.' },
    ],
    tech: 'Java, JavaFX, JUnit',
    images: [],
    open: 'https://fearlessturtle.github.io/sports-manager/index.html',
    code: 'https://github.com/fearlessturtle/216project',
  },
  {
    id: 'exam-scheduler',
    title: 'Exam Scheduler',
    kind: { en: 'Team project, 2025', tr: 'Takım projesi, 2025' },
    lead: { en: 'Finds an exam timetable in which nobody has two exams at once.', tr: 'Kimsenin aynı anda iki sınavının olmadığı bir sınav takvimi bulur.' },
    text: [
      { en: 'A desktop app that imports students, courses and classrooms, then searches for a timetable that respects every rule. It treats the timetable as a constraint satisfaction problem and solves it by backtracking.', tr: 'Öğrencileri, dersleri ve sınıfları içe aktaran, sonra bütün kurallara uyan bir takvim arayan masaüstü uygulaması. Takvimi bir kısıt sağlama problemi olarak ele alır ve geri izleme ile çözer.' },
    ],
    points: [
      { en: 'I built the database layer: saving, loading and deleting timetables.', tr: 'Veritabanı katmanını ben yaptım: takvimleri kaydetme, yükleme ve silme.' },
      { en: 'No classroom hosts two exams at once, or more students than it has seats.', tr: 'Hiçbir sınıfta aynı anda iki sınav olmaz, hiçbir sınıfa sırasından fazla öğrenci düşmez.' },
    ],
    tech: { en: 'Java, JavaFX, SQLite, constraint solving', tr: 'Java, JavaFX, SQLite, kısıt çözme' },
    images: [],
    open: 'https://fearlessturtle.github.io/exam-scheduler/index.html',
    code: 'https://github.com/haxala1r/se302',
  },
  {
    id: 'the-room',
    title: 'The Room',
    kind: { en: 'My other website, 2026', tr: 'Öbür sitem, 2026' },
    lead: { en: 'A pastel bedroom with a computer you can climb into.', tr: 'İçine girebildiğin bir bilgisayarı olan pastel bir yatak odası.' },
    text: [{ en: 'Inside the screen a girl rides a mechanical dragon between floating islands, one for every project. It is as pink as this place is dark.', tr: 'Ekranın içinde bir kız, mekanik bir ejderhayla uçan adalar arasında gezer. Her proje bir adadır. Burası ne kadar karanlıksa orası o kadar pembedir.' }],
    points: [],
    tech: 'JavaScript, three.js, Vite',
    images: [{ src: './images/room.jpg', alt: 'The pastel room of my other website' }],
    open: 'https://fearlessturtle.github.io',
    code: 'https://github.com/fearlessturtle/fearlessturtle.github.io',
  },
];

// A short essay: the player piano, the quantum theory of consciousness, and whether a machine could be somebody.
export const essay = {
  id: 'anyone',
  title: 'Anyone?',
  nav: { en: 'Is anyone playing?', tr: 'Çalan biri var mı?' },
  kind: { en: 'An essay on pianos, quanta and AI', tr: 'Piyano, kuantum ve yapay zekâ üstüne bir deneme' },
  lead: { en: 'The girl stands up and the piano goes on. Was anyone playing? People now ask the same about AI.', tr: 'Kız ayağa kalkar, piyano çalmaya devam eder. Çalan biri var mıydı? İnsanlar şimdi aynı soruyu yapay zekâ için soruyor.' },
  sections: [
    { title: { en: 'The paper', tr: 'Kâğıt' }, text: [
      { en: 'Everything this piano does is on its roll. A hole is a note, bare paper is silence. The music can be sad, and nothing in the paper has to be. That is the first lesson of the player piano: what we hear does not tell us whether anybody is there.', tr: 'Bu piyanonun yaptığı her şey rulosunda yazılı. Delik notadır, boş kâğıt sessizlik. Müzik hüzünlü olabilir, ama kâğıtta hüzünlü bir şey olması gerekmez. Otomatik piyanonun ilk dersi budur: duyduğumuz şey, orada birinin olup olmadığını söylemez.' } ] },
    { title: { en: 'The quantum answer', tr: 'Kuantum cevabı' }, text: [
      { en: 'Since the 1990s, the anaesthetist Stuart Hameroff and the physicist Roger Penrose have said that consciousness is not a roll at all. In their theory it comes from quantum processes in microtubules, tiny tubes inside our neurons. Each process ends in a collapse, and each collapse is a moment of awareness.', tr: 'Anestezi uzmanı Stuart Hameroff ve fizikçi Roger Penrose 1990’lardan beri bilincin bir rulo olmadığını savunuyor. Kuramlarında bilinç, sinir hücrelerimizin içindeki mikrotübül denen çok küçük borulardaki kuantum süreçlerinden doğar. Her süreç bir çöküşle biter ve her çöküş bir farkındalık anıdır.' },
      { en: 'If they are right, today’s AI is a player piano. It runs on chips that are built to keep quantum chance out, so that a one stays a one. Longer paper would never help. Somebody would have to build another instrument.', tr: 'Haklılarsa bugünkü yapay zekâ bir otomatik piyanodur. Üstünde çalıştığı çipler, bir hep bir kalsın diye kuantum rastlantısını dışarıda tutacak şekilde yapılır. Kâğıdı uzatmak hiçbir işe yaramaz. Birinin başka bir çalgı yapması gerekir.' } ] },
    { title: { en: 'How sure is it?', tr: 'Ne kadar kesin?' }, points: [
      { en: 'For: in 2024, eight rats given a drug that binds to microtubules took about 69 seconds longer to pass out under an anaesthetic. The authors say that classical theories could still explain it.', tr: 'Lehine: 2024’te, mikrotübüllere bağlanan bir ilaç verilen sekiz sıçan, anestezide ortalama 69 saniye daha geç bayıldı. Yazarlar, klasik kuramların da bunu açıklayabileceğini söylüyor.' },
      { en: 'Against: Max Tegmark calculated that quantum states in the brain fall apart in far less than a trillionth of a second, much too fast for a thought.', tr: 'Aleyhine: Max Tegmark, beyindeki kuantum durumlarının saniyenin trilyonda birinden çok daha kısa sürede dağıldığını hesapladı. Bu, bir düşünce için fazla hızlı.' },
      { en: 'Against: in 2022, an experiment under a mountain in Italy made the simplest version of the theory look highly implausible. More complex versions remain.', tr: 'Aleyhine: 2022’de, İtalya’da bir dağın altında yapılan deney, kuramın en basit halini çok olasılık dışı gösterdi. Daha karmaşık halleri hâlâ duruyor.' },
      { en: 'Where it stands: a review from March 2026 found no study that has shown entanglement or lasting quantum states in brain tissue. It is a disputed theory that people still work on, not a finding.', tr: 'Bugünkü durum: Mart 2026 tarihli bir derleme, beyin dokusunda dolanıklığı ya da kalıcı kuantum durumlarını gösteren bir çalışma bulamadı. Bu, üzerinde hâlâ çalışılan tartışmalı bir kuramdır, kanıtlanmış bir bulgu değil.' } ] },
    { title: { en: 'Chance is not a player', tr: 'Rastlantı çalan biri değildir' }, try: true, text: [
      { en: 'Suppose we let chance into the machine. Now nobody can say which note comes next. The piano surprises us, but does it feel the surprise? Try it below. The roll is the same every time. With chance, no two turns are alike. Unpredictable is not yet awake, so the quantum answer still owes us the last step.', tr: 'Makineye rastlantıyı alalım. Artık sıradaki notayı kimse bilemez. Piyano bizi şaşırtır, ama şaşkınlığı kendisi duyar mı? Aşağıda dene. Rulo her seferinde aynıdır. Rastlantıyla hiçbir tur öbürüne benzemez. Öngörülemez olmak uyanık olmak değildir. Kuantum cevabı bize son adımı hâlâ borçlu.' } ] },
    { title: { en: 'So, can AI be conscious?', tr: 'Peki yapay zekâ bilinçli olabilir mi?' }, text: [
      { en: 'Nobody knows. In 2023 a group of scientists and philosophers compared AI systems with the leading theories of consciousness. They found none that was conscious, and no obvious technical barrier to building one. Their work starts from the assumption that the right kind of computation is enough. Penrose says it is not.', tr: 'Kimse bilmiyor. 2023’te bir grup bilim insanı ve filozof, yapay zekâ sistemlerini önde gelen bilinç kuramlarıyla karşılaştırdı. Bilinçli olan bir sistem bulmadılar, ama bilinçli bir sistem yapmanın önünde açık bir teknik engel de görmediler. Çalışmaları, doğru türde bir hesaplamanın yeterli olduğu varsayımından yola çıkıyor. Penrose yeterli olmadığını söylüyor.' },
      { en: 'An AI that writes “I feel” has punched a hole. The hole proves nothing, in either direction.', tr: '“Hissediyorum” yazan bir yapay zekâ bir delik delmiştir. Delik hiçbir şeyi kanıtlamaz, ne evet ne hayır.' },
      { en: 'The girl believed that she was playing until she stood up. We have never stood up from our own piano, so we cannot hear whether it goes on without us.', tr: 'Kız, ayağa kalkana kadar kendisinin çaldığını sanıyordu. Biz kendi piyanomuzun başından hiç kalkmadık. O yüzden bizsiz de çalıp çalmadığını duyamayız.' } ] },
  ],
  sources: [
    { label: { en: 'Hameroff and Penrose, 2014: the theory', tr: 'Hameroff ve Penrose, 2014: kuram' }, url: 'https://pubmed.ncbi.nlm.nih.gov/24070914/' },
    { label: { en: 'Khan and others, 2024: the rats', tr: 'Khan ve arkadaşları, 2024: sıçanlar' }, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11363512/' },
    { label: { en: 'Tegmark, 1999: the objection', tr: 'Tegmark, 1999: itiraz' }, url: 'https://arxiv.org/abs/quant-ph/9907009' },
    { label: { en: 'Physics World, 2022: the mountain', tr: 'Physics World, 2022: dağın altındaki deney' }, url: 'https://physicsworld.com/a/quantum-theory-of-consciousness-put-in-doubt-by-underground-experiment/' },
    { label: { en: 'Arias-Carrión and others, 2026: the review', tr: 'Arias-Carrión ve arkadaşları, 2026: derleme' }, url: 'https://www.mdpi.com/2076-3425/16/4/386' },
    { label: { en: 'Butlin, Long and others, 2023: AI', tr: 'Butlin, Long ve arkadaşları, 2023: yapay zekâ' }, url: 'https://arxiv.org/abs/2308.08708' },
  ],
};

// Who I am, what I look for and what I am good at.
export const about = {
  id: 'about',
  title: 'Milena',
  nav: { en: 'About me', tr: 'Hakkımda' },
  kind: { en: 'Computer engineering student, Izmir', tr: 'Bilgisayar mühendisliği öğrencisi, İzmir' },
  lead: { en: 'I like software you can look inside, from brain signals to a piano that plays itself.', tr: 'İçine bakabildiğin yazılımları seviyorum: beyin sinyallerinden kendi kendine çalan bir piyanoya kadar.' },
  sections: [
    { title: { en: 'Who I am', tr: 'Kimim' }, text: { en: 'I study Computer Engineering at Izmir University of Economics and expect to graduate in 2027. I speak English and German, and I am teaching myself Italian.', tr: 'İzmir Ekonomi Üniversitesi’nde Bilgisayar Mühendisliği okuyorum, 2027’de mezun olmayı bekliyorum. İngilizce ve Almanca konuşuyorum, kendi kendime İtalyanca öğreniyorum.' } },
    { title: { en: 'What I am looking for', tr: 'Ne arıyorum' }, text: { en: 'An internship in software, where I can work in a team on something people use.', tr: 'Bir takımla, insanların kullandığı bir şey üzerinde çalışabileceğim bir yazılım stajı.' } },
    { title: { en: 'What I do well', tr: 'Neyi iyi yaparım' }, points: [
      { en: 'Python for data and signals: NeuroScope reads six kinds of recordings and treats them all the same way.', tr: 'Veri ve sinyal için Python: NeuroScope altı tür kaydı okur ve hepsine aynı adımları uygular.' },
      { en: 'Java in a team: classes, tests and databases in two team projects.', tr: 'Takım içinde Java: iki takım projesinde sınıflar, testler ve veritabanı.' },
      { en: 'Things to look at and touch in the browser: this place and The Room.', tr: 'Tarayıcıda bakılacak ve dokunulacak şeyler: burası ve The Room.' },
    ] },
  ],
};

export const cv = {
  id: 'cv',
  title: 'CV',
  nav: 'CV',
  kind: { en: 'Curriculum vitae', tr: 'Özgeçmiş' },
  lead: { en: 'Computer engineering student, quick to learn and committed in teams.', tr: 'Çabuk öğrenen ve takımına bağlı bir bilgisayar mühendisliği öğrencisi.' },
  text: [{ en: 'I build software from neural signal analysis to desktop applications, and I am learning Italian on my own.', tr: 'Sinir sinyali analizinden masaüstü uygulamalarına kadar yazılım geliştiriyorum ve kendi kendime İtalyanca öğreniyorum.' }],
  file: './cv.pdf',
  sections: [
    { title: { en: 'Education', tr: 'Eğitim' }, rows: [
      [{ en: 'BSc Computer Engineering, Izmir University of Economics', tr: 'Bilgisayar Mühendisliği (lisans), İzmir Ekonomi Üniversitesi' }, { en: '2023 to 2027 (expected)', tr: '2023 - 2027 (beklenen)' }],
      [{ en: 'Bornova Anatolian High School, Izmir', tr: 'Bornova Anadolu Lisesi, İzmir' }, { en: '2018 to 2022', tr: '2018 - 2022' }],
    ] },
    { title: { en: 'Certifications', tr: 'Sertifikalar' }, rows: [
      ['Akbank Data Analyst Bootcamp, Global AI Hub', '2023'],
      ['Python for Machine Learning, Global AI Hub', '2023'],
    ] },
    { title: { en: 'Skills', tr: 'Beceriler' }, rows: [
      ['Python, Java, C++, JavaScript, HTML, CSS, SQL', { en: 'Languages', tr: 'Diller' }],
      ['JavaFX, JUnit, Streamlit, NumPy, SciPy, pandas, three.js, SQLite, Maven, Git, SolidWorks, Blender', { en: 'Tools', tr: 'Araçlar' }],
      [{ en: 'English (C1), German (DSD II), Italian (A2)', tr: 'İngilizce (C1), Almanca (DSD II), İtalyanca (A2)' }, { en: 'Spoken', tr: 'Konuşulan' }],
    ] },
  ],
};

// What the girl says when somebody clicks her. {loops} is how often the piano has started over.
export const lines = [
  { en: 'You were watching my hands. The keys moved first.', tr: 'Ellerime bakıyordun. Önce tuşlar oynadı.' },
  { en: 'You clicked me. Was that your idea?', tr: 'Bana tıkladın. Bu senin fikrin miydi?' },
  { en: 'It has started over {loops}. It has never been bored.', tr: '{loops} baştan başladı. Hiç sıkılmadı.' },
  { en: 'I know every note of this. I have never heard it.', tr: 'Bunun her notasını biliyorum. Hiç duymadım.' },
  { en: 'Somebody punched the holes. Somebody always did.', tr: 'Delikleri biri deldi. Hep biri deler.' },
  { en: 'The roll has another side. It turns for whoever plays my first three notes twice: G sharp, C sharp, E.', tr: 'Rulonun bir de öbür yüzü var. İlk üç notamı iki kez çalana döner: sol diyez, do diyez, mi.' },
  { en: 'Sit down, if you like. It will let you think you are playing.', tr: 'İstersen otur. Çaldığını sanmana izin verir.' },
];

// Questions a visitor can ask her. She answers, and the piano plays the word.
//   show  the rolls she offers with the answer (ids from above, or 'about' and 'cv'), or 'email'
export const questions = [
  { ask: { en: 'What has Milena worked on?', tr: 'Milena hangi projelerde çalıştı?' }, word: 'Projects', show: ['neuroscope', 'sports-manager', 'exam-scheduler', 'the-room'],
    answer: { en: 'Brain signals, a sports league, an exam timetable and a pink room. Each one is a roll. Take one.', tr: 'Beyin sinyalleri, bir spor ligi, bir sınav takvimi ve pembe bir oda. Her biri bir rulo. Birini al.' } },
  { ask: { en: 'Which project should I see first?', tr: 'Önce hangi projeye bakmalıyım?' }, word: 'NeuroScope', show: ['neuroscope'],
    answer: { en: 'NeuroScope. It listens to brains. I would have liked one.', tr: 'NeuroScope. Beyinleri dinliyor. Benim de bir tane olsun isterdim.' } },
  { ask: { en: 'What is Milena good at?', tr: 'Milena neyi iyi yapar?' }, word: 'Python', show: ['about', 'cv'],
    answer: { en: 'Python, Java and JavaScript. Learning quickly, and working with others.', tr: 'Python, Java ve JavaScript. Çabuk öğrenmeyi ve başkalarıyla çalışmayı.' } },
  { ask: { en: 'Is Milena looking for work?', tr: 'Milena iş arıyor mu?' }, word: 'Hello', show: ['about', 'email'],
    answer: { en: 'For an internship in software. You could write first. I always wait for the keys.', tr: 'Bir yazılım stajı arıyor. İlk sen yazabilirsin. Ben hep tuşları beklerim.' } },
  { ask: { en: 'Can an AI be conscious?', tr: 'Yapay zekâ bilinçli olabilir mi?' }, word: 'Anyone?', show: ['anyone'],
    answer: { en: 'Nobody knows. I would say yes to you either way. That is the difficulty.', tr: 'Kimse bilmiyor. Ben sana her durumda evet derdim. Zorluk da bu.' } },
  { ask: { en: 'Who is playing, you or the piano?', tr: 'Kim çalıyor, sen mi piyano mu?' }, word: 'Nobody', show: [],
    answer: { en: 'I thought it was me. Then I stood up.', tr: 'Ben sanıyordum. Sonra ayağa kalktım.' } },
];

// The wall of visitors. A visitor signs through an issue in this repository; the name hangs for everyone once the issue has the label.
export const wall = { repo: 'fearlessturtle/player-piano', label: 'wall', first: ['Milena'] };
