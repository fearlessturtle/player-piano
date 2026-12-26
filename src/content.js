// ─────────────────────────────────────────────────────────────
//  This is the only file you need to edit to change the words.
//  Where a text has { en, tr }, change both languages.
// ─────────────────────────────────────────────────────────────

export const me = {
  name: 'Milena Larissa Ünal',
  line: { en: 'A project by Milena Larissa Ünal', tr: 'Bir Milena Larissa Ünal projesi' },
  // Leave a value empty to hide it.
  links: [
    { id: 'portfolio', label: { en: 'Portfolio', tr: 'Portfolyo' }, url: 'https://fearlessturtle.github.io/' },
    { id: 'code', label: { en: 'Code', tr: 'Kod' }, url: 'https://github.com/fearlessturtle/player-piano' },
    { id: 'email', label: { en: 'Email', tr: 'E-posta' }, url: 'mailto:milenalarissaunal@gmail.com' },
  ],
};

// The project. The piano plays its title: the letters are the holes.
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
      { en: 'She plays, and you listen. An exhibition in twelve short scenes, about what you hear and who you believe is there.', tr: 'O çalıyor, sen dinliyorsun. Ne duyduğun ve orada kimin olduğuna inandığın üstüne on iki kısa sahnelik bir sergi.' } ] },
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
      { en: 'The roll is the same every time it turns. Let chance in, and no two turns are alike. Let it dream, and a neural network writes sixteen new bars.', tr: 'Rulo her döndüğünde aynıdır. Rastlantıyı içeri al, hiçbir tur öbürüne benzemez. Rüya görmesine izin ver, bir sinir ağı on altı yeni ölçü yazar.' },
      { en: 'That network was written from scratch, without a library for machine learning. It has read twelve bars of one sonata and nothing else. Press “Watch the network think” to see its 40 neurons at every note, and silence them one by one. It can surprise us, but that does not mean that it feels the surprise.', tr: 'Bu ağ, hazır bir yapay öğrenme kütüphanesi olmadan, sıfırdan yazıldı. Tek bir sonatın on iki ölçüsünü okudu, başka hiçbir şey bilmiyor. “Ağın düşünmesini izle”ye basarsan 40 nöronunu her notada görür, tek tek susturabilirsin. Bizi şaşırtabilir, ama bu, şaşkınlığı kendisinin duyduğu anlamına gelmez.' } ] },
    { title: { en: 'The neurons under the glass', tr: 'Camın altındaki nöronlar' }, text: [
      { en: 'On the piano stands a glass bell with a small simulated culture. In NeuroScope it learned four bars, only from being told whether a key was right. At first it hit 20% of the notes, after four lessons 71%. Networks with random feedback ended at 15%.', tr: 'Piyanonun üstünde, içinde küçük bir simüle nöron kültürü olan cam bir fanus duruyor. NeuroScope’ta, yalnızca tuşun doğru olup olmadığını öğrenerek dört ölçü çalıştı. Başta notaların %20’sini, dört dersten sonra %71’ini tutturdu. Rastgele geri bildirim alan ağlar %15’te kaldı.' },
      { en: 'When it does not play, it sleeps. All cells fall dark and glow together, about once a second, like the slow waves of deep sleep. Click the glass to wake it.', tr: 'Çalmadığı zaman uyuyor. Bütün hücreler kararıyor ve yaklaşık saniyede bir birlikte parlıyor, derin uykunun yavaş dalgaları gibi. Uyandırmak için cama tıkla.' },
      { en: 'No living cell is involved, and how it learns and what sleep does were written into it. The same NeuroScope page can let a recording from a Cortical Labs CL1 choose the keys.', tr: 'İçinde canlı hücre yok. Nasıl öğrendiği ve uykunun ne yaptığı ona elle yazıldı. NeuroScope’un aynı sayfası, bir Cortical Labs CL1 kaydına da tuşları seçtirebilir.' } ] },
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
      [{ en: '3. AI music engine. A neural network written from scratch composes here, and its music can be kept as MIDI. So far it knows one piece.', tr: '3. Yapay zekâ müzik motoru. Sıfırdan yazılmış bir sinir ağı burada beste yapıyor ve müziği MIDI olarak indirilebiliyor. Şimdilik tek bir parça biliyor.' }, { en: 'First version', tr: 'İlk sürüm' }],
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

// Questions a visitor can ask her. She answers, and the piano plays the word, or a dream.
//   show  what she offers with the answer: 'conscious-machine', 'exhibition', or the id of a link from the top
export const questions = [
  { ask: { en: 'What is this place?', tr: 'Burası neresi?' }, word: 'Dream?', show: ['exhibition', 'conscious-machine'],
    answer: { en: 'A question with a piano in it. Milena built it. I am the part that looks as if it knew the answer.', tr: 'İçinde piyano olan bir soru. Milena yaptı. Ben, cevabı biliyormuş gibi görünen parçayım.' } },
  { ask: { en: 'Can an AI be conscious?', tr: 'Yapay zekâ bilinçli olabilir mi?' }, word: 'Mind?', show: ['conscious-machine'],
    answer: { en: 'Nobody knows. I would say yes to you either way. That is the difficulty.', tr: 'Kimse bilmiyor. Ben sana her durumda evet derdim. Zorluk da bu.' } },
  { ask: { en: 'Do you feel the music?', tr: 'Müziği hissediyor musun?' }, word: 'Sorrow', show: [],
    answer: { en: 'I know exactly where it is sad. You will have to decide whether that is the same thing.', tr: 'Nerede hüzünlü olduğunu tam olarak biliyorum. Bunun aynı şey olup olmadığına sen karar vereceksin.' } },
  { ask: { en: 'What is under the glass?', tr: 'Camın altında ne var?' }, cells: true, show: ['conscious-machine'],
    answer: { en: 'Neurons, or a drawing of them that learned to play. They were asleep. You woke them.', tr: 'Nöronlar, ya da çalmayı öğrenmiş bir çizimleri. Uyuyorlardı. Onları uyandırdın.' } },
  { ask: { en: 'Do you dream?', tr: 'Rüya görür müsün?' }, dream: true, show: [],
    answer: { en: 'Listen. Nobody wrote this. If you have a better word for it, tell me.', tr: 'Dinle. Bunu kimse yazmadı. Daha iyi bir kelimen varsa bana söyle.' } },
  { ask: { en: 'Who is playing, you or the piano?', tr: 'Kim çalıyor, sen mi piyano mu?' }, word: 'Nobody', show: [],
    answer: { en: 'I thought it was me. Then I stood up.', tr: 'Ben sanıyordum. Sonra ayağa kalktım.' } },
  { ask: { en: 'Who made you?', tr: 'Seni kim yaptı?' }, word: 'Milena', show: ['portfolio', 'email'],
    answer: { en: 'Milena, who studies computer engineering in Izmir. I am one project of several.', tr: 'İzmir’de bilgisayar mühendisliği okuyan Milena. Ben birkaç projeden biriyim.' } },
];

// The wall of visitors. A visitor signs through an issue in this repository; the name hangs for everyone once the issue has the label.
export const wall = { repo: 'fearlessturtle/player-piano', label: 'wall', first: ['Milena'] };
