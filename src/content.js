// ─────────────────────────────────────────────────────────────
//  This is the only file you need to edit to change the words.
// ─────────────────────────────────────────────────────────────

export const me = {
  name: 'Milena Larissa Ünal',
  line: 'Computer engineering student. I build software in Python, Java and JavaScript.',
  // Leave a value empty to hide it.
  links: [
    { label: 'GitHub', url: 'https://github.com/fearlessturtle' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/milena-larissa-%C3%BCnal-876092424' },
    { label: 'Email', url: 'mailto:milenalarissaunal@gmail.com' },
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
    kind: 'Research software, 2026',
    lead: 'Records, analyses and visualizes neural signals.',
    text: [
      'NeuroScope opens recordings from the Cortical Labs CL1, Open Ephys, Mentalab Explore, EDF, CSV and NumPy, and treats them all the same way: signal cleaning, spectra, spikes, bursts, connectivity and interactive 3D views.',
    ],
    points: [
      'A case study on public EEG from 30 people found the expected rise in alpha power with closed eyes in all 30, by a median of 8.8 dB.',
      'Six learning experiments on simulated networks, each with a control group.',
      'Every recording is marked as synthetic, simulated, recorded or of unknown origin.',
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
    kind: 'Team project, 2026',
    lead: 'A manager game for football and basketball teams.',
    text: [
      'Pick a team, train it, choose the tactics and play through a league. The fixtures, the matches and the standings are all simulated.',
    ],
    points: [
      'I wrote team, tactic and sport classes for both sports, and unit tests for the football module.',
      'Football and basketball run on the same core, so another sport can be added beside them.',
    ],
    tech: 'Java, JavaFX, JUnit',
    images: [],
    open: 'https://fearlessturtle.github.io/sports-manager/index.html',
    code: 'https://github.com/fearlessturtle/216project',
  },
  {
    id: 'exam-scheduler',
    title: 'Exam Scheduler',
    kind: 'Team project, 2025',
    lead: 'Finds an exam timetable in which nobody has two exams at once.',
    text: [
      'A desktop app that imports students, courses and classrooms, then searches for a timetable that respects every rule. It treats the timetable as a constraint satisfaction problem and solves it by backtracking.',
    ],
    points: [
      'I built the database layer: saving, loading and deleting timetables.',
      'No classroom hosts two exams at once, or more students than it has seats.',
    ],
    tech: 'Java, JavaFX, SQLite, constraint solving',
    images: [],
    open: 'https://fearlessturtle.github.io/exam-scheduler/index.html',
    code: 'https://github.com/haxala1r/se302',
  },
  {
    id: 'the-room',
    title: 'The Room',
    kind: 'My other website, 2026',
    lead: 'A pastel bedroom with a computer you can climb into.',
    text: ['Inside the screen a girl rides a mechanical dragon between floating islands, one for every project. It is as pink as this place is dark.'],
    points: [],
    tech: 'JavaScript, three.js, Vite',
    images: [{ src: './images/room.jpg', alt: 'The pastel room of my other website' }],
    open: 'https://fearlessturtle.github.io',
    code: 'https://github.com/fearlessturtle/fearlessturtle.github.io',
  },
];

export const cv = {
  id: 'cv',
  title: 'Milena',
  nav: 'About me',
  kind: 'Curriculum vitae',
  lead: 'Computer engineering student, quick to learn and committed in teams.',
  text: ['I build software from neural signal analysis to desktop applications, and I am learning Italian on my own.'],
  file: './cv.pdf',
  sections: [
    { title: 'Education', rows: [
      ['BSc Computer Engineering, Izmir University of Economics', '2023 to 2027 (expected)'],
      ['Bornova Anatolian High School, Izmir', '2018 to 2022'],
    ] },
    { title: 'Certifications', rows: [
      ['Akbank Data Analyst Bootcamp, Global AI Hub', '2023'],
      ['Python for Machine Learning, Global AI Hub', '2023'],
    ] },
    { title: 'Skills', rows: [
      ['Python, Java, C++, JavaScript, HTML, CSS, SQL', 'Languages'],
      ['JavaFX, JUnit, Streamlit, NumPy, SciPy, pandas, three.js, SQLite, Maven, Git, SolidWorks, Blender', 'Tools'],
      ['English (C1), German (DSD II), Italian (A2)', 'Spoken'],
    ] },
  ],
};

// What the girl says when somebody clicks her. {loops} is how often the piano has started over.
export const lines = [
  'You were watching my hands. The keys moved first.',
  'You clicked me. Was that your idea?',
  'It has started over {loops}. It has never been bored.',
  'I know every note of this. I have never heard it.',
  'Somebody punched the holes. Somebody always did.',
  'Sit down, if you like. It will let you think you are playing.',
];
