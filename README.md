# PAPER KITE WORKSHOP — 42 Hotspots, 18 Clues, 9 Tools, 3 Locks, 1 Sunlit Room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![make.fun rank](https://make.fun/badge/best-escape-room-game-20261221-1600/sina22331/paper-kite-workshop-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![make.fun reward](https://make.fun/badge/best-escape-room-game-20261221-1600/sina22331/paper-kite-workshop-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

You are locked in Auntie Lin's kite workshop on the morning of the Sunrise
Kite Fair. The parade is forming outside the arched window, Miso the cat is
judging you, and the parade door wears **three locks**: a brass padlock, a
token-fed keypad, and a four-wheel glyph dial. Every answer is hidden in
plain sight — on the fair poster, the commission board, and the ribbons of
the great dragon kite's tail.

## The room, quantified

- **42 examinable hotspots** in one sunlit room, single frame
- **18 clues** recorded in a clue journal as you find them
- **9 inventory tools** — bamboo knife, twine spool, paintbrush, marble,
  ribbon bundle, crank handle, brass lens, brass key, festival token —
  each with its own inspection card
- **3 locks** in a fair chain: padlock → keypad → glyph dial
- **12 kite patterns** to log in the festival ledger
- **12 hidden paper cranes** for the thorough
- Commission board, festival countdown, pattern wall, dragon kite with a
  glyph-ribbon tail, maker and cat in frame, swaying kites, dust motes in
  the window light, procedural plucked-string ambience (optional)

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no assets — every pixel and
sound is procedural.

- **Mouse / touch:** click anything to examine it; take tools, select one
  in the inventory bar, then click where to use it.
- **Keyboard:** Tab / arrow keys cycle the 42 hotspots, Enter examines,
  Esc closes panels, digits type on the keypad, `H` hint, `J` journal,
  `L` ledger, `P` pause.
- **Hints:** Auntie Lin offers three tiers per lock, only as strong as you
  ask for. Wrong codes earn a raised eyebrow, never a punishment.
- **Modes:** Relaxed (hotspot sparkles) or Standard; gentle count-up
  timer; autosave in localStorage; after escaping, Festival Morning free
  explore keeps the cranes, patterns and ledger going.

## Source layout

- `game/src/data.js` — tools, clues, patterns, the 42 hotspots, cranes, hints
- `game/src/room-art.js` — all procedural canvas art for the workshop
- `game/src/ui.js` — banner, inventory, journal, ledger and lock panels
- `game/src/puzzles.js` — the three-lock chain, objectives, code checks
- `game/src/audio.js` — procedural WebAudio ambience and feedback
- `game/src/main.js` — state, input, interactions, saving, render loop
- `main.ts` — copies `game/` + `screenshots/` out and writes the dossier

MIT licensed. An original room, original art, original names.
