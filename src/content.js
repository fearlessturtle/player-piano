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

// The project behind this whole place.
export const machine = {
  id: 'conscious-machine',
  title: 'Dream?',
  nav: 'The Conscious Machine',
  kind: { en: 'Interdisciplinary Research & Creative Technology, 2026', tr: 'Disiplinlerarası Araştırma ve Yaratıcı Teknoloji, 2026' },
  field: { en: 'Artificial Consciousness, Quantum Theory and Generative Music', tr: 'Yapay Bilinç, Kuantum Kuramı ve Üretken Müzik' },
  lead: { en: 'Can a machine dream?', tr: 'Bir makine rüya görebilir mi?' },
  about: { en: 'An interdisciplinary exploration of artificial intelligence, quantum consciousness and mechanical music.', tr: 'Yapay zekâ, kuantum bilinç ve mekanik müzik üstüne disiplinlerarası bir araştırma.' },
  sections: [
    { title: { en: 'See it', tr: 'Gör' }, tour: true, text: [
      { en: 'A short exhibition in five scenes. What if the machine is not playing the music, but dreaming it?', tr: 'Beş sahnelik kısa bir sergi. Ya makine müziği çalmıyor da rüyasında görüyorsa?' } ] },
    { title: { en: 'Abstract', tr: 'Özet' }, text: [
      { en: 'The Conscious Machine is an interdisciplinary project exploring the relationship between artificial intelligence, human consciousness, quantum mechanics and autonomous musical systems.', tr: 'The Conscious Machine; yapay zekâ, insan bilinci, kuantum mekaniği ve kendi kendine çalışan müzik sistemleri arasındaki ilişkiyi araştıran disiplinlerarası bir projedir.' },
      { en: 'The project begins with a simple philosophical question: If a piano can play music without a human performer, can a machine eventually think without a human mind?', tr: 'Proje basit bir felsefi soruyla başlar: Bir piyano, çalan bir insan olmadan müzik yapabiliyorsa, bir makine de bir gün insan zihni olmadan düşünebilir mi?' },
      { en: 'A self-playing piano serves as the central metaphor. Although it can reproduce complex musical compositions through mechanical processes, its ability to produce music does not necessarily imply that it experiences music.', tr: 'Ana benzetme, kendi kendine çalan bir piyanodur. Karmaşık besteleri mekanik süreçlerle çalabilir, ama müzik üretebilmesi müziği yaşadığı anlamına gelmez.' },
      { en: 'This distinction introduces the fundamental problem of artificial consciousness: the difference between intelligent behavior and subjective experience.', tr: 'Bu ayrım, yapay bilincin temel sorununu ortaya koyar: zeki davranış ile öznel deneyim arasındaki fark.' },
      { en: 'The project connects this question to the Orch-OR theory, proposed by physicist Roger Penrose and anesthesiologist Stuart Hameroff. Their theory suggests that quantum processes within neuronal microtubules may contribute to the emergence of consciousness. Although controversial and not experimentally established as an explanation of consciousness, it introduces an intriguing possibility: perhaps consciousness depends on physical processes that conventional computational models do not fully capture.', tr: 'Proje bu soruyu, fizikçi Roger Penrose ile anestezi uzmanı Stuart Hameroff’un önerdiği Orch-OR kuramına bağlar. Kurama göre sinir hücrelerinin mikrotübüllerindeki kuantum süreçleri bilincin ortaya çıkışına katkıda bulunabilir. Tartışmalı olsa ve bilincin açıklaması olarak deneyle kanıtlanmamış olsa da ilginç bir olasılık sunar: belki de bilinç, alışılmış hesaplama modellerinin tam olarak yakalayamadığı fiziksel süreçlere bağlıdır.' },
      { en: 'By connecting these ideas, The Conscious Machine investigates whether artificial consciousness could emerge through increasingly sophisticated computational systems, or whether consciousness requires something beyond computation.', tr: 'The Conscious Machine bu fikirleri birleştirerek şunu araştırır: Yapay bilinç gittikçe gelişen hesaplama sistemlerinden doğabilir mi, yoksa bilinç hesaplamanın ötesinde bir şey mi ister?' } ] },
    { title: { en: 'Central research question', tr: 'Ana araştırma sorusu' }, quote: { en: 'Can an artificial system develop subjective experience, or can it only reproduce the external behaviors associated with consciousness?', tr: 'Yapay bir sistem öznel deneyim geliştirebilir mi, yoksa yalnızca bilinçle ilişkilendirilen dış davranışları mı yineleyebilir?' } },
    { title: { en: '1. Mechanical autonomy and the player piano', tr: '1. Mekanik özerklik ve otomatik piyano' }, text: [
      { en: 'The self-playing piano represents the distinction between producing an action and experiencing that action. It challenges our assumptions about creativity, agency and intentionality.', tr: 'Kendi kendine çalan piyano, bir eylemi üretmek ile o eylemi yaşamak arasındaki ayrımı temsil eder. Yaratıcılık, eyleyicilik ve niyet üstüne varsayımlarımızı sorgular.' },
{ en: 'Rachael Durkin calls the player piano one of the most overlooked instruments of the early 20th century. It changed the music industry, and then it was forgotten.', tr: 'Rachael Durkin, otomatik piyanoyu 20. yüzyıl başının en çok gözden kaçan çalgılarından biri sayar. Müzik endüstrisini değiştirdi, sonra unutuldu.' } ] },
    { title: { en: 'Try it', tr: 'Dene' }, try: true, text: [
      { en: 'The roll is the same every time it turns. Let chance in, and no two turns are alike. Let it dream, and the piano writes sixteen new bars from what it has learned of the sonata.', tr: 'Rulo her döndüğünde aynıdır. Rastlantıyı içeri al, hiçbir tur öbürüne benzemez. Rüya görmesine izin ver, piyano sonattan öğrendikleriyle on altı yeni ölçü yazar.' },
      { en: 'The dream comes from a Markov chain, a very small learning machine. It only counts which note follows which. It can surprise us, but that does not mean that it feels the surprise.', tr: 'Rüya, çok küçük bir öğrenen makineden, bir Markov zincirinden gelir. Yalnızca hangi notadan sonra hangisinin geldiğini sayar. Bizi şaşırtabilir, ama bu, şaşkınlığı kendisinin duyduğu anlamına gelmez.' } ] },
    { title: { en: '2. Quantum consciousness', tr: '2. Kuantum bilinç' }, text: [
      { en: 'The Orch-OR hypothesis introduces the possibility that consciousness may involve quantum processes within biological structures. This raises questions about the physical requirements of artificial consciousness.', tr: 'Orch-OR varsayımı, bilincin biyolojik yapıların içindeki kuantum süreçlerini içerebileceği olasılığını ortaya atar. Bu da yapay bilincin fiziksel gereklerini sorgulatır.' },
      { en: 'The tube of light between the girl and the piano is a microtubule. Its points waver between two states until a note falls. Then they all settle at once. In the theory, such a collapse is a moment of awareness. Here it is only a drawing of one.', tr: 'Kızla piyano arasındaki ışıktan boru bir mikrotübüldür. Noktaları, bir nota düşene kadar iki durum arasında titreşir. Sonra hepsi birden karar kılar. Kurama göre böyle bir çöküş bir farkındalık anıdır. Buradaki yalnızca onun çizimi.' } ] },
    { title: { en: 'How sure is it?', tr: 'Ne kadar kesin?' }, points: [
      { en: 'For: in 2024, eight rats given a drug that binds to microtubules took about 69 seconds longer to pass out under an anaesthetic. The authors say that classical theories could still explain it.', tr: 'Lehine: 2024’te, mikrotübüllere bağlanan bir ilaç verilen sekiz sıçan, anestezide ortalama 69 saniye daha geç bayıldı. Yazarlar, klasik kuramların da bunu açıklayabileceğini söylüyor.' },
      { en: 'Against: Max Tegmark calculated that quantum states in the brain fall apart in far less than a trillionth of a second, much too fast for a thought.', tr: 'Aleyhine: Max Tegmark, beyindeki kuantum durumlarının saniyenin trilyonda birinden çok daha kısa sürede dağıldığını hesapladı. Bu, bir düşünce için fazla hızlı.' },
      { en: 'Against: in 2022, an experiment under a mountain in Italy made the simplest version of the theory look highly implausible. More complex versions remain.', tr: 'Aleyhine: 2022’de, İtalya’da bir dağın altında yapılan deney, kuramın en basit halini çok olasılık dışı gösterdi. Daha karmaşık halleri hâlâ duruyor.' },
      { en: 'Where it stands: a review from March 2026 found no study that has shown entanglement or lasting quantum states in brain tissue. A second review, from April 2026, found that no quantum theory of consciousness yet passes its three tests: physics, philosophy and experiment. It is a disputed theory that people still work on, not a finding.', tr: 'Bugünkü durum: Mart 2026 tarihli bir derleme, beyin dokusunda dolanıklığı ya da kalıcı kuantum durumlarını gösteren bir çalışma bulamadı. Nisan 2026 tarihli ikinci bir derlemeye göre hiçbir kuantum bilinç kuramı üç sınavı birden henüz geçemiyor: fizik, felsefe ve deney. Bu, üzerinde hâlâ çalışılan tartışmalı bir kuramdır, kanıtlanmış bir bulgu değil.' } ] },
    { title: { en: '3. Artificial consciousness', tr: '3. Yapay bilinç' }, text: [
      { en: 'The project examines computational functionalism and biological naturalism, exploring whether consciousness depends on computational organization or specific biological properties.', tr: 'Proje, hesaplamalı işlevselcilik ile biyolojik doğalcılığı inceler: Bilinç hesaplamanın düzenine mi bağlıdır, yoksa belirli biyolojik özelliklere mi?' },
      { en: 'In 2023 a group of scientists and philosophers took the first view as a working assumption and compared AI systems with the leading theories. They found none that was conscious, and no obvious technical barrier to building one. In 2026 they set out the method: derive indicators from the theories, check a system for them, and judge how likely consciousness is.', tr: '2023’te bir grup bilim insanı ve filozof, birinci görüşü çalışma varsayımı olarak aldı ve yapay zekâ sistemlerini önde gelen kuramlarla karşılaştırdı. Bilinçli olan bir sistem bulmadılar, ama yapılmasının önünde açık bir teknik engel de görmediler. 2026’da yöntemi ortaya koydular: kuramlardan göstergeler çıkar, sistemde bunları ara ve bilincin ne kadar olası olduğunu tart.' } ] },
    { title: { en: 'Artistic concept', tr: 'Sanatsal fikir' }, text: [
      { en: 'The central installation is an antique wooden piano with transparent blue glass panels revealing its mechanical interior. Inside, moving gears, illuminated structures and robotic mechanisms represent the relationship between biological complexity and artificial computation.', tr: 'Ana yerleştirme, mekanik içini gösteren saydam mavi cam panelleri olan antika bir ahşap piyanodur. İçindeki dönen çarklar, ışıklı yapılar ve robotik düzenekler, biyolojik karmaşıklık ile yapay hesaplama arasındaki ilişkiyi temsil eder.' },
      { en: 'The piano plays independently, without a human performer. Its mechanical appearance contrasts with the emotional qualities of the music it produces. The installation becomes a metaphor for a machine that can imitate human expression while leaving its inner experience unknown.', tr: 'Piyano, çalan bir insan olmadan kendi başına çalar. Mekanik görünüşü, ürettiği müziğin duygusuyla karşıtlık kurar. Yerleştirme, insan ifadesini taklit edebilen ama iç deneyimi bilinmez kalan bir makinenin benzetmesine dönüşür.' } ] },
    { title: { en: 'Technical and creative plan', tr: 'Teknik ve yaratıcı plan' }, points: [
      { en: '3D modeling and mechanical visualization using Blender.', tr: 'Blender ile 3D modelleme ve mekanik görselleştirme.' },
      { en: 'AI-assisted musical composition.', tr: 'Yapay zekâ destekli müzik düzenlemesi.' },
      { en: 'MIDI-based musical control.', tr: 'MIDI tabanlı müzik kontrolü.' },
      { en: 'Conceptual exploration of autonomous systems.', tr: 'Özerk sistemlerin kavramsal olarak araştırılması.' },
      { en: 'Visual representation of neural and quantum processes.', tr: 'Sinirsel ve kuantum süreçlerinin görselleştirilmesi.' },
      { en: 'Interactive installation design.', tr: 'Etkileşimli yerleştirme tasarımı.' } ] },
    { title: { en: 'Where it stands', tr: 'Hangi aşamada' }, rows: [
      [{ en: '1. Concept and research. The question, the sources and the visual idea.', tr: '1. Fikir ve araştırma. Soru, kaynaklar ve görsel fikir.' }, { en: 'Done', tr: 'Tamam' }],
      [{ en: '2. Blender development. The piano and the girl began as Meshy models. In Blender the keys, hammers and wheels were cut free so that they move, and the veil was draped.', tr: '2. Blender çalışması. Piyano ve kız Meshy modelleri olarak başladı. Blender’da tuşlar, çekiçler ve çarklar hareket etsin diye ayrıldı, duvak döküldü.' }, { en: 'Done', tr: 'Tamam' }],
      [{ en: '3. AI music engine. The dream and its MIDI file work. A neural network that composes is not built yet.', tr: '3. Yapay zekâ müzik motoru. Rüya ve MIDI dosyası çalışıyor. Beste yapan bir sinir ağı henüz yok.' }, { en: 'First version', tr: 'İlk sürüm' }],
      [{ en: '4. Interactive experience. Visitors play, punch their names, ask questions and change the music.', tr: '4. Etkileşimli deneyim. Ziyaretçi çalar, adını deler, soru sorar ve müziği değiştirir.' }, { en: 'Done', tr: 'Tamam' }],
      [{ en: '5. Final exhibition. It is open here, on the web. An installation in a real room is the next step.', tr: '5. Son sergi. Burada, internette açık. Gerçek bir odada yerleştirme sonraki adım.' }, { en: 'Online', tr: 'İnternette' }] ] },
    { title: { en: 'Fields', tr: 'Alanlar' }, text: [
      { en: 'Computer science, artificial intelligence, philosophy of mind, quantum physics, neuroscience, generative music, 3D modeling and animation, interactive art.', tr: 'Bilgisayar bilimi, yapay zekâ, zihin felsefesi, kuantum fiziği, sinirbilim, üretken müzik, 3D modelleme ve animasyon, etkileşimli sanat.' } ] },
    { title: { en: 'Expected outcome', tr: 'Beklenen sonuç' }, text: [
      { en: 'Rather than claiming to create a conscious machine, the project aims to create an experience that challenges the audience to reconsider how consciousness is understood and attributed.', tr: 'Proje, bilinçli bir makine yarattığını öne sürmez. İzleyiciyi, bilincin nasıl anlaşıldığını ve kime atfedildiğini yeniden düşünmeye çağıran bir deneyim kurmayı amaçlar.' },
      { en: 'The ultimate objective is to explore the boundary between simulation and experience, intelligence and awareness, and mechanical performance and genuine expression.', tr: 'Asıl hedef; benzetim ile deneyim, zekâ ile farkındalık, mekanik icra ile gerçek ifade arasındaki sınırı araştırmaktır.' } ] },
    { title: { en: 'Final statement', tr: 'Son söz' }, quote: { en: 'If a piano can create music without understanding it, and an artificial intelligence can create thoughts without experiencing them, what exactly separates a machine from a conscious being?', tr: 'Bir piyano müziği anlamadan yaratabiliyorsa ve bir yapay zekâ düşünceleri yaşamadan üretebiliyorsa, bir makineyi bilinçli bir varlıktan tam olarak ne ayırır?' }, text: [
      { en: 'Perhaps the greatest mystery of artificial intelligence is not whether machines can think, but whether there is something it feels like to be one.', tr: 'Belki de yapay zekânın en büyük gizemi makinelerin düşünüp düşünemediği değil, bir makine olmanın nasıl bir his olduğu, hatta böyle bir hissin olup olmadığıdır.' } ] },
  ],
  end: { en: 'The Conscious Machine. A question, not an answer.', tr: 'The Conscious Machine. Bir cevap değil, bir soru.' },
  sources: [
    { label: { en: 'Hameroff and Penrose, 2014. Consciousness in the universe: a review of the Orch OR theory', tr: 'Hameroff ve Penrose, 2014. Consciousness in the universe: a review of the Orch OR theory' }, url: 'https://pubmed.ncbi.nlm.nih.gov/24070914/' },
    { label: { en: 'Butlin, Long and others, 2026. Identifying indicators of consciousness in AI systems', tr: 'Butlin, Long ve arkadaşları, 2026. Identifying indicators of consciousness in AI systems' }, url: 'https://www.sciencedirect.com/science/article/pii/S1364661325002864' },
    { label: { en: 'Butlin, Long and others, 2023. The first report on consciousness in AI', tr: 'Butlin, Long ve arkadaşları, 2023. Yapay zekâda bilinç üstüne ilk rapor' }, url: 'https://arxiv.org/abs/2308.08708' },
    { label: { en: 'Ma and Wang, 2026. Quantum theories of consciousness: a critical review', tr: 'Ma ve Wang, 2026. Quantum theories of consciousness: a critical review' }, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13168204/' },
    { label: { en: 'Arias-Carrión and others, 2026. The review of the experiments', tr: 'Arias-Carrión ve arkadaşları, 2026. Deneylerin derlemesi' }, url: 'https://www.mdpi.com/2076-3425/16/4/386' },
    { label: { en: 'Khan and others, 2024. The rats', tr: 'Khan ve arkadaşları, 2024. Sıçanlar' }, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11363512/' },
    { label: { en: 'Physics World, 2022. The experiment under the mountain', tr: 'Physics World, 2022. Dağın altındaki deney' }, url: 'https://physicsworld.com/a/quantum-theory-of-consciousness-put-in-doubt-by-underground-experiment/' },
    { label: { en: 'Litt, Eliasmith, Kroon, Weinstein and Thagard, 2006. Is the brain a quantum computer?', tr: 'Litt, Eliasmith, Kroon, Weinstein ve Thagard, 2006. Is the brain a quantum computer?' }, url: 'https://onlinelibrary.wiley.com/doi/10.1207/s15516709cog0000_59' },
    { label: { en: 'Tegmark, 1999. The objection', tr: 'Tegmark, 1999. İtiraz' }, url: 'https://arxiv.org/abs/quant-ph/9907009' },
    { label: { en: 'Durkin, 2024. Phantom hands will live forever: reading the player piano anew', tr: 'Durkin, 2024. Phantom hands will live forever: reading the player piano anew' }, url: 'https://www.tandfonline.com/doi/full/10.1080/01411896.2024.2377823' },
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
    { title: { en: 'Research and creative work', tr: 'Araştırma ve yaratıcı çalışma' }, rows: [
      [{ en: 'The Conscious Machine. Interdisciplinary Research & Creative Technology: Artificial Consciousness, Quantum Theory and Generative Music', tr: 'The Conscious Machine. Disiplinlerarası Araştırma ve Yaratıcı Teknoloji: Yapay Bilinç, Kuantum Kuramı ve Üretken Müzik' }, '2026'],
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
  { ask: { en: 'What has Milena worked on?', tr: 'Milena hangi projelerde çalıştı?' }, word: 'Projects', show: ['conscious-machine', 'neuroscope', 'sports-manager', 'exam-scheduler', 'the-room'],
    answer: { en: 'This place, brain signals, a sports league, an exam timetable and a pink room. Each one is a roll. Take one.', tr: 'Burası, beyin sinyalleri, bir spor ligi, bir sınav takvimi ve pembe bir oda. Her biri bir rulo. Birini al.' } },
  { ask: { en: 'Which project should I see first?', tr: 'Önce hangi projeye bakmalıyım?' }, word: 'NeuroScope', show: ['neuroscope'],
    answer: { en: 'NeuroScope. It listens to brains. I would have liked one.', tr: 'NeuroScope. Beyinleri dinliyor. Benim de bir tane olsun isterdim.' } },
  { ask: { en: 'What is Milena good at?', tr: 'Milena neyi iyi yapar?' }, word: 'Python', show: ['about', 'cv'],
    answer: { en: 'Python, Java and JavaScript. Learning quickly, and working with others.', tr: 'Python, Java ve JavaScript. Çabuk öğrenmeyi ve başkalarıyla çalışmayı.' } },
  { ask: { en: 'Is Milena looking for work?', tr: 'Milena iş arıyor mu?' }, word: 'Hello', show: ['about', 'email'],
    answer: { en: 'For an internship in software. You could write first. I always wait for the keys.', tr: 'Bir yazılım stajı arıyor. İlk sen yazabilirsin. Ben hep tuşları beklerim.' } },
  { ask: { en: 'Can an AI be conscious?', tr: 'Yapay zekâ bilinçli olabilir mi?' }, word: 'Dream?', show: ['conscious-machine'],
    answer: { en: 'Nobody knows. I would say yes to you either way. That is the difficulty.', tr: 'Kimse bilmiyor. Ben sana her durumda evet derdim. Zorluk da bu.' } },
  { ask: { en: 'Who is playing, you or the piano?', tr: 'Kim çalıyor, sen mi piyano mu?' }, word: 'Nobody', show: [],
    answer: { en: 'I thought it was me. Then I stood up.', tr: 'Ben sanıyordum. Sonra ayağa kalktım.' } },
];

// The wall of visitors. A visitor signs through an issue in this repository; the name hangs for everyone once the issue has the label.
export const wall = { repo: 'fearlessturtle/player-piano', label: 'wall', first: ['Milena'] };
