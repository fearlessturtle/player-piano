# The Conscious Machine

Can a machine dream? A place in the dark, and one of [Milena's projects](https://fearlessturtle.github.io/). On a round plinth of black marble, among candles and white roses, a clockwork girl in a white lace gown and veil sits at an old piano. When she stands up, the piano goes on, because it was playing by itself from the start: her fingers only followed the keys. It reads its music like a roll of punched paper, one of the oldest programs there are.

Behind its glass the machine really runs. The notes are streaks of light on a turning barrel, every one throws its own hammer at its own string, and the engine below runs as long as the barrel turns.

- **Words are paper rolls.** The piano plays them. Each letter is seven bits of ASCII, a hole is a 1 and sounds, bare paper is a 0 and stays silent.
- **Punch your name** turns any word into a roll and makes a link to it.
- **Play it yourself** gives the visitor the stool. A moment after the last key, the piano goes on from where it was.
- **Ask the girl.** She answers a few questions, not all of them comfortably.
- **The text** says what this is about. It joins the player piano, the Orch-OR theory of consciousness and AI. A microtubule of light grows between the girl and the piano while you read.
- **Let it dream.** A recurrent neural network, written from scratch in [NeuroScope](https://github.com/fearlessturtle/NeuroScope), composes in the browser. Any roll can be kept as a MIDI file, and a MIDI keyboard can play the piano.
- **Watch the network think.** A live screen of its 40 neurons, computed in the browser for every note, with what it expects next. A click silences a neuron, and the dream goes on without it.
- **The neurons.** A simulated culture under a glass bell has learned four bars. When it does not play, it sleeps in slow waves. `python -m neuroscope piano -o src/neurons.json` makes both networks again.
- **The exhibition.** The site opens with it: twelve short scenes that begin with a girl at a piano and end with a question.
- **The wall.** Visitors leave their names as rolls behind the piano.
- **Read only.** [`quick.html`](https://fearlessturtle.github.io/player-piano/quick.html) has the words without the piano.
- **English and Turkish.** The site starts in the language of the browser.
- There is one more roll. It is not on the list.

## Run it

On Windows, double-click `start.bat`. It opens the finished site from `docs/` and needs only [Node.js](https://nodejs.org).

To change things: `npm install`, then `npm run dev`. `npm run build` writes the finished site to `docs/`.

## Change what it says

All words and links are in [`src/content.js`](src/content.js). Where a text has `{ en, tr }`, change both. The words on the buttons are in [`src/words.js`](src/words.js). Pictures go in `public/images/`.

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
| `src/quick.js`, `quick.html` | The words without the piano |
| `src/composer.js`, `src/activity.js` | The network that composes, and the screen that shows it |
| `src/neurons.js`, `src/neurons.json` | The neurons under the glass, and the data of both networks |
| `src/tubule.js` | The microtubule of light |
| `src/visitors.js` | The names on the wall |
| `src/music.js` | The music, and how a word becomes a roll |
| `src/audio.js` | The sound of the piano |
| `src/piano.js`, `src/works.js` | The piano, and the machine behind its glass |
| `src/girl.js`, `src/hands.js` | How the girl moves, and her fingers |
| `src/stage.js`, `src/setting.js` | The light and the floor, and what stands around them |
| `src/models.js`, `public/models/` | The sculptures and how they are loaded |
| `tools/` | How the sculptures were cut, slimmed and given joints |
| `src/main.js` | What happens when |

## Credits

The girl, the piano and the stone angel were sculpted with [Meshy](https://www.meshy.ai). She plays the opening of Beethoven's Piano Sonata No. 14, led back into its first bar so that it never ends. The piano sound is the [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)), shortened and compressed. The typefaces are Grenze and Grenze Gotisch by Omnibus-Type.
