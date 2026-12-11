# Hanukkah Advent — current A1 edition

Standalone HTML/CSS/JS, English, Teacher Mode. The author selected A1 for every current game.
A2 and B1+ editions are future work and are not selectable now.

## Open

Run `npm start` (or `python3 -m http.server 4178 --bind 127.0.0.1`) in this directory,
then open http://127.0.0.1:4178/ . No installation/build/API is required to play.
Runtime files are `index.html`, `styles.css`, `src/` and `assets/`.
Direct file opening uses classic scripts but was not browser-tested because the test browser blocks file URLs.
Use the same browser and address for saves; localhost, 127.0.0.1 and a deployed URL have separate storage.

## Current candles

1. **The Monsters’ Surprise Party** — replaces Nonsense Detective at the author's request.
2. **Nonsense Detective** — ten random A1 cases, word repairs and oral creation.
3. **The Mystery Guest A1** — two hidden famous guests, alternating Student/Teacher questions, local recognition and Question Book.
4. **What Changed? / The Mischievous Light** — three illustrated A1 rooms with randomized changes and oral descriptions.
5. **Jibber-Jabber A1** — 8 random sound/compound puzzles, Faster, oral repetition and a supported creative builder.
6. **The Word Thief** — six alternating shared-screen explanation/guessing rounds with30illustrated words.
7. **Broken Story** — four mixed picture prompts, alternating oral sentences and a saved book page.
8. **The Museum of Strange Things** — three inventions from12pictures, names/properties/functions/problems and a saved exhibition.
All eight candles are accessible in any order. No runtime placeholders remain.

The earlier Nonsense Detective implementation remains in source and regression tests, but is not loaded or registered.
Earlier A2 data for City/Mystery is retained under `archive/a2/`, not exposed as an active edition.

## Monster Party

`src/party-data.js` holds the six character assets, episodes, places and story choices.
`src/monster-party.js` owns the temporary round state and renders through the existing module contract.

- Find the sad friend's present under the chair, in the box or behind the door. Its hiding place is chosen once per round.
  Empty places offer a small surprise without a penalty. Choose a ribbon, then say Here you are / Thank you.
- Help the scared friend with the noisy box. Open it, listen again, or ask Brave/Love to come along.
  Listening gives a meow clue; asking a friend adds the chosen helper. The box reveals a small cat.
- Help the angry friend make new lights: stars, moons or hearts. Say Can I help / Yes, please.
- After all three teacher-confirmed episodes, the child privately chooses any monster and one story prompt.
  The teacher guesses; a single word or short phrase can count. A separate teacher confirmation unlocks the six-character party finale.
- Light the first candle saves completion before returning to the hanukkiah. Mistakes have no score or losing state.
  Completed stories can be revisited inside the round; leaving the module/reloading starts a new round.

All six monsters use **new, generated transparent illustrations**, not the author's photographs.
See `assets/party/SOURCES.md` and `generation-prompts.json` for saved assets and the full built-in image_gen prompt set.
The photographs were references only; copied JPGs were removed from runtime assets.
There is no generated voice or automatic speech assessment. Observation of reading/speaking belongs to the teacher.

The first candle has an original Hanukkah room background (`assets/party/hanukkah-room.png`).
Cleanup restores the hub/other games. Narrow screens include the full-room panorama.

## Nonsense Detective A1 (candle 2)

`detective-a1-data.js` holds 30 EN/RU/HE cards (15 normal / 15 silly), UI strings and creative word groups.
`detective-a1.js` selects 5/5, shuffles cases/options and excludes the previous completed ten.
Silly sentences need a one-element repair and teacher-confirmed reading before Next.
Creative work uses three word groups, I like this one and teacher confirmation. Only Light completes the candle.
No typing, score, timer or loss. Translate uses the existing RU/HE hint language; only Hebrew is RTL.

The optional roundStorage context persists IDs/order/index/stage/options/creative choices inside each player's record.
Continue resumes; Play again creates a new set after completion. Reset clears only the selected player's rounds/candles.
Write failures retain in-memory state and show a warning; reload cannot recover a write the browser refused.
Two original generated introduction/reward illustrations and prompts are in `assets/detective/`.
Case image/audio fields are optional/null, with no empty media slots. City remains in source/tests but is no longer loaded.

## Russian / Hebrew translation hints

English remains the game language. The top **RU / HE** button opens translation hints for the current screen.
Click a sentence, speech bubble or caption to open help for that line. Buttons continue to perform their normal game actions.
Within the help dialog, choose Русский or עברית. Close/Escape returns to the same task without changing progress.
Hebrew hints have their own RTL container; English and the game layout remain LTR.
The help language preference is browser-local and separate from player saves.

`help-data.js` and `help-a1-data.js` supply phrase translations and a word glossary. `translation-help.js`
looks up supplied translations locally, including dynamic counts/ribbon/place sentences; it calls no translation API.
Unknown lines can show the available word hints. This is a support glossary, not an automatic full-interface translation.

## Players and preservation of progress

Choose a saved player or enter a name and Start. Players in the top bar returns to the chooser.
Each `fluentmind:hanukkah-advent:player:v1:<id>` record contains one player's name and all eight candle states.
Matching names are separate IDs. The selected profile is tab-local; reloading opens the chooser.
The old unscoped save is copied into a separate Guest profile without changing the original.
Failed writes retain dirty in-memory progress during player switching and show a warning.
Settings reset explicitly names the selected player and affects that player only; no deletion or cross-tab sync is provided.

The internal state-store parameter and historical unscoped key still use A2 for compatibility; they do not select teaching content.
No saved candle is reset by the A1 change or the replacement of candle 1. An already-lit candle can replay the new party without going dark.
Future A2/B1+ editions need explicit separate progress design before activation.

## Other modules and future content

All modules implement `mount(container, { level, onComplete, onRestart }) => cleanup` and keep stable candle IDs.
Only `onComplete(true)` after required teacher-confirmed steps completes a candle. Cleanup removes listeners/timers/audio.
The shell rejects callbacks from a module already left or replaced. Current lesson context is always `level: 'A1'`.

Retained (unregistered) City: `city-data.js` defines stories, choices, six words, a shuffled bag of three possible finales and all future art slots.
Five locations stay sequential; only one ambiguous final situation is required, with multiple feelings allowed.
`art.map`, `art.locations[5]`, `art.characters` and `art.lights.off/on[5]` accept future image paths.

Mystery Guest A1: `mystery-a1-data.js` defines ten guests, boolean properties, 26 translated questions,
five book groups, short reveal facts and UI strings. `mystery-a1-engine.js` handles strict local templates,
pronoun/article normalization, synonyms, autocomplete and suggestions based only on the visible answer history.
No API, server intelligence or speech recognition. Unknown questions never become No or consume a turn.
A selected/typed question waits for the teacher's We said it before answering. Repeated property questions are blocked.
Student/Teacher alternate after answers; Change turn is a manual override. Round 2 starts with the opposite original starter.
Wrong guesses return to questions; two correct guesses unlock the reward, and only Light completes candle 3.
Secret pairs, current round/turn/journal/draft/pending question/guess phase persist per player via roundStorage.
Replay excludes the last completed pair. Images are null slots; the secret is always the same neutral question mark,
then a neutral revealed placeholder and name/facts. No official artwork, logos or screenshots are included.
EN stays primary; Translate uses the shared RU/HE help choice, with RTL only for Hebrew hints.
The earlier original-eight-guest module remains in source/tests but is not loaded.

Jibber-Jabber A1: `jibber-a1-data.js` defines24 translated cards (the author's ten sound riddles plus14 easy compound splits).
Each round draws8 without repeating the last completed8. `jibber-a1.js` persists IDs/order/spacing/current stage and creative draft per player.
Slow parts -> Faster joins the chunks -> three simple-word choices -> real word with selected RU/HE translation -> teacher-confirmed repetition.
Any answer/reveal supports oral practice without penalty; no correctness score. Next waits for spoken confirmation.
Finale chooses ice cream/sandwich/together and builds it from a shuffled7-part bank; undo/reset/model help are available.
Teacher confirmation requires a valid assembled sequence, then SOUND DETECTIVE reward and Light the fifth candle.
Optional `audioSlow`, `audioFast`, `audioWord` paths expose separate playback buttons only when supplied; word audio waits until reveal.
All paths are currently null: no recordings, voice API or speech synthesis are used. Playback stops on navigation/cleanup and failed files do not block play.
English remains primary; only selected RU/HE hints appear, Hebrew alone RTL. Earlier technical source/tests remain unloaded.

Mischievous Light A1: `light-a1-data.js` defines three rooms with eight independent possible object changes each.
Kitchen chooses 2 (require both), Bedroom 3 (require all), Magic Room 4 (require any 3).
`light-a1.js` renders one room background plus a shared transparent 12-sprite atlas, preserving all unselected objects exactly.
Changes include moving, appearing/disappearing, color, size and cat action. Data contains two short EN/RU/HE description lines per change.
The child can speak freely or use those lines; only teacher confirmation counts a discovery. Unchanged/repeated clicks never count.
Before has no timer. Ready gives a single 650ms warm flash/flying light; reduced motion switches immediately.
Look at Before is optional support and never confirms a change. After three rooms the light returns; only Light completes candle 4.
Per-player roundStorage preserves chosen sets, room, phase, discoveries and pending oral description. Completed replay prioritizes changes
not selected in the last run, giving a different set in every room. Cleanup cancels animations/timers and clears the scene marker.
Images/provenance/prompts: `assets/light/SOURCES.md`. Earlier technical light source/tests are retained but unloaded.

Layout migration: `players.js` tags existing records with layoutVersion 2 and swaps old candle slots 4/5, pending ignition IDs and
round keys exactly once. Jibber moves to 5; Light moves to 4. Total earned lights, other candles, names and profiles are preserved.
New profiles start at layoutVersion 2. Legacy unscoped progress is copied to Guest before migration; its original key is untouched.

## The Word Thief (candle 6)

`word-thief-data.js` contains30 illustrated A1 words with two localized forbidden words each, eight generic language supports and UI strings.
`word-thief.js` selects six unique targets, excludes the last completed six and builds a stable six-picture candidate deck for every round.
Student explains in rounds1/3/5; teacher explains in2/4/6. Wrong guesses keep the same target/deck without penalty.
Show asks the guesser to close their eyes. Secret word, picture, two bans and the selected RU/HE translation appear only on the private card.
Hide removes private nodes entirely. Auto-hide after10seconds and More time are privacy aids; timer controls stay visible while reading.
Reload of an exposed secret returns to setup; hiding the browser tab also closes it. Private markup deliberately uses spans/divs so the shared
translation modal cannot retain secret/banned strings after Hide. Guessing works only after the card is hidden.
Generic translated supports remain available during explanation. Correct guesses return the picture/word to the magic book.
Six correct guesses unlock WORD WIZARD, then Light completes candle6. Per-player roundStorage preserves sets/decks/round/phase/mode.
Relaxed mode is default; optional Quick counts60seconds of explanation, pauses for secret review/navigation/hidden tab, and never blocks play on expiry.
Artwork/provenance/prompt: `assets/word-thief/SOURCES.md`. The same generated30-card atlas serves all picture views.

## Broken Story (candle 7)

`broken-story-data.js` contains six cards in each of Who/Where/What/Problem, translated connectors/endings and A1 speaking frames.
`broken-story.js` picks four cards, prefers alternatives to the previous completed story and allows one replacement of an unused card.
Each Student/Teacher turn selects one or more cards used in that sentence, chooses a connector and requires teacher oral confirmation.
Typed text is optional; the draft persists without rerendering the input. A swap preserves the draft. Used-card history is never invalidated.
All four elements plus at least two shared body turns unlock ending selection. Teacher confirms the spoken ending, then the book page shows
actual entered sentences (escaped literally), or an oral-only note with the selected pictures. No speech/grammar assessment is used.
STORY MAKER and Light complete candle7. Last story is saved per player and can be reopened without completing again.
Art/prompt/provenance: `assets/broken-story/SOURCES.md`.

## The Museum of Strange Things (candle 8)

`museum-data.js` defines12illustrated objects, six name starts/ends, property pairs, illustrated body parts/counts, ten functions and six problems.
`museum.js` picks three different objects excluding the last completed three. First object offers ready names and editable suggested properties;
second builds a name from two shuffled lists; third also permits an optional custom name and extra oral idea. Random name is available throughout.
Choose size, optional texture/sound, a body part/count, one or two offered functions and one problem. Each object needs its own teacher-confirmed
presentation. The support script is assembled from selected phrases; there is no correct-answer scoring. Invented names are preserved literally
in EN/RU/HE scripts, never sent through lexical translation. Custom strings render as text, including markup-like input.
Three confirmed inventions appear in the museum with name plaques and expandable descriptions. GREAT INVENTOR and Light complete candle8.
Last exhibition persists per player and can be revisited. Only all eight completed candles open the shared celebration; its animation has eight
play candles plus a raised shamash and respects both OS and in-app reduced motion. Replay never extinguishes a candle.
Art/prompt/provenance: `assets/museum/SOURCES.md`.

## Verification

`npm ci` installs development-only dependencies; `npm test` runs state, profile and DOM integration tests.
`node --test tests/state.test.cjs` requires no packages. Runtime is plain HTML/CSS/JS; syntax can be checked with `node --check`.

Latest: **98 tests pass**. Coverage includes all eight real module routes/finale, profile migration/quota/reset/isolation,
random sets and replay exclusions, persisted stages/drafts, oral gates, secret-card privacy, translations/RTL, creative builders,
literal text rendering, saved books/exhibitions and once-only ignition/finale behavior. Optional audio visibility/play/cleanup uses a stub;
Jibber recordings remain null and must be supplied later.

Browser verified all earlier routes plus Broken Story replacement/mixed oral-written turns/draft reload/book archive/ignition7,
and Museum ready name/part-built name/custom name/reload/two functions/counts/HE script/extra oral idea/gallery/ignition8/full celebration.
Book, invention presentation and gallery were checked at320/390/768/1440 without horizontal overflow. New atlas art was inspected and
museum padding corrected with image_gen. After reload Preview retains8/8, its saved story and named exhibition; Guest remains5/8.
All eight module entries are real activities. Local preview at4178; no public deployment. Physical touch devices and classroom duration unmeasured.
