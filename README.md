# The player piano

A portfolio in the dark. On a round plinth of black marble, among candles and white roses, a clockwork girl in a white lace gown and veil sits at an old piano. When she stands up, the piano goes on, because it was playing by itself from the start: her fingers only followed the keys. It reads its music like a roll of punched paper, one of the oldest programs there are.

Behind its glass the machine really runs. The notes are streaks of light on a turning barrel, every one throws its own hammer at its own string, and the engine below runs as long as the barrel turns.

- **Every project is a paper roll.** The piano plays its title. Each letter is seven bits of ASCII, a hole is a 1 and sounds, bare paper is a 0 and stays silent.
- **Punch your name** turns any word into a roll and makes a link to it.
- **Play it yourself** gives the visitor the stool. A moment after the last key, the piano goes on from where it was.
- **Ask the girl.** She answers a few questions about Milena, and hands over the roll that goes with the answer.
- **The Conscious Machine** is the project behind this place: can a machine dream? It joins the player piano, the Orch-OR theory of consciousness and AI. A microtubule of light grows between the girl and the piano while you read.
- **Let it dream.** A Markov chain learns the sonata in the browser and writes sixteen new bars, different every time. Any roll can be kept as a MIDI file, and a MIDI keyboard can play the piano.
- **The exhibition.** [Five scenes](https://fearlessturtle.github.io/player-piano/#exhibition) that end with a question.
- **The wall.** Visitors leave their names as rolls behind the piano.
- **Quick view.** [`quick.html`](https://fearlessturtle.github.io/player-piano/quick.html) has everything on one plain page, for somebody with two minutes.
- **English and Turkish.** The site starts in the language of the browser.
- There is one more roll. It is not on the list.

## Run it

On Windows, double-click `start.bat`. It opens the finished site from `docs/` and needs only [Node.js](https://nodejs.org).

To change things: `npm install`, then `npm run dev`. `npm run build` writes the finished site to `docs/`.

## Change what it says

All words, links and projects are in [`src/content.js`](src/content.js). Copy a block in `rolls` to add a project. Where a text has `{ en, tr }`, change both. The words on the buttons are in [`src/words.js`](src/words.js). Pictures go in `public/images/`, the CV is `public/cv.pdf`.

## The visitors' wall

A visitor punches a name and presses **Hang it on the wall**. That opens a filled-in issue in this repository. To hang the roll for everyone, give the issue the label `wall`; to take it down, remove the label. The site looks for new names every ten minutes.

## Controls

| | |
|---|---|
| Drag, scroll | Look around, come closer |
| Click the girl | She stands up, and later she answers |
| Click the piano | Sit down and play |
| A to ; and W to P | The keys, while you sit there. Left and right arrows change the octave |
| Esc | Close the paper, or stand up |

## Where things are

| File | |
|---|---|
| `src/content.js` | Words, links and the questions |
| `src/words.js` | The two languages, and the words on the buttons |
| `src/quick.js`, `quick.html` | The quick view |
| `src/tubule.js` | The microtubule of light |
| `src/visitors.js` | The names on the wall |
| `src/music.js` | The music, and how a word becomes a roll |
| `src/audio.js` | The sound of the piano |
| `src/piano.js`, `src/works.js` | The piano, and the machine behind its glass |
| `src/girl.js` | How the girl moves |
| `src/stage.js`, `src/setting.js` | The light and the floor, and what stands around them |
| `src/models.js`, `public/models/` | The sculptures and how they are loaded |
| `tools/` | How the sculptures were cut, slimmed and given joints |
| `src/main.js` | What happens when |

## Credits

The girl, the piano and the stone angel were sculpted with [Meshy](https://www.meshy.ai). She plays the opening of Beethoven's Piano Sonata No. 14, led back into its first bar so that it never ends. The piano sound is the [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)), shortened and compressed. The typefaces are Grenze and Grenze Gotisch by Omnibus-Type.
