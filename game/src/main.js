// main.js — game state, input, the examine/take/use interactions, saving,
// screenshot staging, and the render loop for the Paper Kite Workshop.

import { HOTSPOTS, CRANES, TOOLS, PATTERNS, EXAMINE_TEXT, GLYPHS } from './data.js';
import { drawRoom } from './room-art.js';
import { drawTopBanner, drawBottomBar, drawModal, drawFloaters } from './ui.js';
import {
  objectiveFor, hintFor, currentStage, checkChestCode, checkKeypadCode,
  checkDialOrder, dialMatchesSoFar, gentleWrongCodeMessage,
} from './puzzles.js';
import {
  toggleSound, playPickUp, playClick, playLockOpen, playGentleNo, playCrane,
} from './audio.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const SAVE_KEY = 'paper-kite-workshop-v1';
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

function freshState() {
  return {
    inventory: [], taken: [], clues: [], patterns: [], cranes: [], examined: [],
    locks: { padlock: false, keypad: false, dial: false },
    chestOpen: false, drawerOpen: false, tokenIn: false, crankFitted: false,
    escaped: false, selectedTool: null, modal: null, floaters: [],
    combo: [0, 0, 0], keypadEntry: '', dial: ['MOON', 'LEAF', 'SUN', 'WAVE'],
    comboMessage: '', keypadMessage: '', dialMessage: '',
    hintsUsed: 0, hintTier: 0, hintStage: -1, elapsed: 0,
    difficulty: 'relaxed', soundOn: false, paused: false,
    hoverId: null, focusId: null, objective: '',
  };
}

let state = freshState();
let buttons = [];

function saveGame() {
  if (shotMode) return;
  try {
    const { modal, floaters, hoverId, focusId, objective, ...rest } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify(rest));
  } catch (e) { /* private mode: play on without saving */ }
}

function loadGame() {
  if (shotMode || params.has('fresh')) return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    state = Object.assign(freshState(), saved);
    state.modal = null;
    state.floaters = [];
  } catch (e) { /* corrupted save: start fresh */ }
}

function floater(text, x, y, colour) {
  state.floaters.push({ text, x, y, colour, born: performance.now() });
}

function addClue(id, x, y) {
  if (!state.clues.includes(id)) {
    state.clues.push(id);
    floater('+1 CLUE', x || 640, y || 300, '#147d74');
    return true;
  }
  return false;
}

function takeTool(id, x, y) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  if (!state.taken.includes(id)) state.taken.push(id);
  floater('+ ' + TOOLS[id].name.toUpperCase(), x || 640, y || 320, '#e4572e');
  playPickUp();
}

function examineModal(title, body, extra) {
  state.modal = Object.assign({ kind: 'examine', title, body }, extra || {});
}

function openHint() {
  const stage = currentStage(state);
  if (state.hintStage !== stage) {
    state.hintStage = stage;
    state.hintTier = 0;
  }
  if (state.hintTier < 3) {
    state.hintTier += 1;
    state.hintsUsed += 1;
  }
  state.modal = { kind: 'hint', tier: Math.max(1, state.hintTier), body: hintFor(state, Math.max(1, state.hintTier)) };
  playClick();
  saveGame();
}

function unlockPadlock() {
  state.locks.padlock = true;
  state.selectedTool = null;
  state.modal = null;
  floater('LOCK 1 OPEN!', 1103, 300, '#3f9e5f');
  playLockOpen();
  saveGame();
}

function escapeToParade() {
  state.escaped = true;
  state.modal = { kind: 'ending' };
  floater('TO THE PARADE!', 1140, 220, '#e4572e');
  playLockOpen();
  saveGame();
}

const CLUE_BY_HOTSPOT = {
  poster: 'posterDate', orders: 'orders', dragon: 'ribbonOrder', cat: 'catHint',
  paper: 'paperStack', glue: 'gluePot', bamboo: 'bamboo', rug: 'rug',
  plant: 'plant', sundial: 'sunSill', bunting: 'bunting', jar: 'marbleJar',
};

const EXAMINE_TITLES = {
  window: 'ARCHED WINDOW', calendar: 'FESTIVAL COUNTDOWN', paints: 'NINE PAINT POTS',
  paper: 'PAPER STACK', glue: 'GLUE POT', shelf: 'SPOOL SHELF', rug: 'WOVEN RUG',
  plant: 'PAPER-FLOWER PLANT', lantern: 'PAPER LANTERN', sundial: 'SUNDIAL SILL',
  bamboo: 'BAMBOO POLES', bunting: 'FESTIVAL BUNTING', swallowKite: 'HANGING SWALLOW',
  carpKite: 'HANGING CARP', maker: 'AUNTIE LIN, KITE-MAKER', cat: 'MISO THE CAT',
  handle: 'PARADE DOOR', poster: 'SUNRISE KITE FAIR POSTER', orders: 'COMMISSION BOARD',
  dragon: 'THE DRAGON KITE', drawer: 'PATTERN DRAWER', jar: 'MARBLE JAR',
  basket: 'RIBBON BASKET', toolbox: 'TOOLBOX', chest: 'PAINT CHEST',
};

function activateHotspot(id) {
  const spot = HOTSPOTS.find((h) => h.id === id);
  if (!spot) return;
  if (!state.examined.includes(id)) state.examined.push(id);
  const cx = spot.x + spot.w / 2;
  const cy = spot.y + spot.h / 2;
  playClick();

  if (id.startsWith('pattern')) {
    const index = Number(id.slice(7));
    if (!state.patterns.includes(index)) {
      state.patterns.push(index);
      floater('PATTERN: ' + PATTERNS[index].toUpperCase() + ' (' + state.patterns.length + '/12)', cx, cy - 40, '#2b4c7e');
      playCrane();
    }
    examineModal(PATTERNS[index].toUpperCase() + ' PATTERN',
      'Pattern ' + (index + 1) + ' of 12 in the festival ledger: the ' + PATTERNS[index] +
      ' kite, painted in this room every spring. Logged: ' + state.patterns.length + ' of 12.',
      { glyph: 'STAR' });
    saveGame();
    return;
  }

  if (id === 'padlock') {
    if (!state.locks.padlock && state.selectedTool === 'key') unlockPadlock();
    else state.modal = { kind: 'padlock' };
    return;
  }
  if (id === 'keypad') {
    if (!state.locks.keypad && !state.tokenIn && state.inventory.includes('token')) {
      state.tokenIn = true;
      state.inventory = state.inventory.filter((t) => t !== 'token');
      if (state.selectedTool === 'token') state.selectedTool = null;
      floater('TOKEN ACCEPTED', 1196, 240, '#147d74');
      playPickUp();
    }
    if (state.locks.keypad) {
      examineModal('DOOR KEYPAD', 'Open. The little screen glows a satisfied green: 07 · 19, fair day.', { glyph: 'SUN' });
    } else {
      state.modal = { kind: 'keypad' };
    }
    saveGame();
    return;
  }
  if (id === 'dial') {
    if (state.locks.dial) {
      examineModal('GLYPH DIAL', 'Open. SUN, WAVE, CRANE, STAR — the dragon tail, remembered perfectly.', { glyph: 'STAR' });
    } else {
      state.modal = { kind: 'dial' };
    }
    return;
  }
  if (id === 'handle') {
    if (state.locks.padlock && state.locks.keypad && state.locks.dial) escapeToParade();
    else {
      const left = ['padlock', 'keypad', 'dial'].filter((k) => !state.locks[k]);
      examineModal('PARADE DOOR',
        'The handle turns, but ' + left.length + ' lock' + (left.length > 1 ? 's still hold' : ' still holds') +
        ': ' + left.join(', ') + '. Parade noise, bunting and breakfast are all on the other side.', { glyph: 'SUN' });
    }
    return;
  }
  if (id === 'chest') {
    if (state.chestOpen) {
      examineModal('PAINT CHEST', 'Open and empty but for paint tins and the ghost of a festival token. Code 314: swallows, dragon, carp.', { glyph: 'WAVE' });
    } else {
      addClue('chestPaint', cx, cy - 70);
      state.modal = { kind: 'combo' };
    }
    saveGame();
    return;
  }
  if (id === 'knifeSpot' && !state.taken.includes('knife')) {
    takeTool('knife', cx, cy - 50);
    examineModal('BAMBOO KNIFE', TOOLS.knife.note + ' Taken — it is in your inventory now.', { toolId: 'knife' });
    saveGame();
    return;
  }
  if (id === 'twineSpot' && state.selectedTool === 'knife' && state.inventory.includes('twine')) {
    // The objective banner says "select the knife, then click the twine
    // spool" — clicking the room spool must cut it, not just examine it.
    cutTwineOpen();
    return;
  }
  if (id === 'twineSpot' && !state.taken.includes('twine')) {
    takeTool('twine', cx, cy - 50);
    addClue('keyInTwine', cx, cy - 110);
    examineModal('SPOOL OF TWINE', TOOLS.twine.note + ' Select the bamboo knife, then click the twine spool — here in the room or in your inventory — to cut it open.', { toolId: 'twine' });
    saveGame();
    return;
  }
  if (id === 'basket' && !state.taken.includes('ribbons')) {
    takeTool('ribbons', cx, cy - 60);
    examineModal('RIBBON BUNDLE', TOOLS.ribbons.note + ' Taken.', { toolId: 'ribbons' });
    saveGame();
    return;
  }
  if (id === 'toolbox' && !state.taken.includes('crank')) {
    takeTool('crank', cx, cy - 60);
    addClue('winch', cx, cy - 120);
    examineModal('CRANK HANDLE', TOOLS.crank.note + ' Taken. The dragon kite winch is waiting.', { toolId: 'crank' });
    saveGame();
    return;
  }
  if (id === 'drawer') {
    state.drawerOpen = true;
    if (!state.taken.includes('lens')) {
      takeTool('lens', cx, cy - 60);
      addClue('ledgerTiny', cx, cy - 120);
      examineModal('PATTERN DRAWER',
        'Inside: a brass lens, and the festival pattern ledger. Its footnote is printed absurdly small. Take the lens, then examine this drawer again.',
        { toolId: 'lens' });
    } else if (state.inventory.includes('lens') && !state.clues.includes('ledgerLine')) {
      addClue('ledgerLine', cx, cy - 70);
      examineModal('LEDGER FOOTNOTE, MAGNIFIED',
        '"The dial remembers the tail. The keypad remembers the fair. The padlock remembers the spool." Auntie Lin\'s whole security system, in one line.',
        { toolId: 'lens', clueTitle: 'Ledger footnote' });
    } else {
      examineModal('PATTERN DRAWER', 'The ledger lists 12 patterns. Open the Ledger panel (bottom bar) to see your festival record.', { glyph: 'CRANE' });
    }
    saveGame();
    return;
  }
  if (id === 'dragon' && state.selectedTool === 'crank' && !state.crankFitted) {
    state.crankFitted = true;
    state.selectedTool = null;
    floater('CRANK FITTED', cx, cy - 90, '#147d74');
    addClue('ribbonOrder', cx, cy - 150);
    examineModal('THE DRAGON KITE',
      'The crank turns, the dragon rises into full sunlight, and its tail ribbons read clearly, top to bottom: SUN, WAVE, CRANE, STAR.',
      { glyph: 'CRANE', clueTitle: 'Ribbon glyphs' });
    playLockOpen();
    saveGame();
    return;
  }
  if (id === 'cat' && state.selectedTool === 'marble') {
    state.selectedTool = null;
    floater('MISO PURRS', cx, cy - 60, '#ef476f');
    addClue('catHint', cx, cy - 120);
    examineModal('MISO THE CAT', 'Miso bats the marble once, approves of you, and stares pointedly at the twine spool. Cats know where keys sleep.', { glyph: 'MOON' });
    saveGame();
    return;
  }
  if (id === 'paper' && state.selectedTool === 'brush' && !state.patterns.includes(0)) {
    state.patterns.push(0);
    state.selectedTool = null;
    floater('PATTERN: SWALLOW (1/12)', cx, cy - 70, '#2b4c7e');
    examineModal('FRESH SWALLOW', 'You paint the swallow pattern from memory. Auntie Lin nods: logged in the ledger.', { toolId: 'brush' });
    saveGame();
    return;
  }

  const clueId = CLUE_BY_HOTSPOT[id];
  const isNewClue = clueId ? addClue(clueId, cx, cy - 80) : false;
  let body = EXAMINE_TEXT[id] || '';
  if (id === 'poster') body = 'SUNRISE KITE FAIR — parade, prizes, plum buns. The date is printed huge in vermilion: 07 · 19. A clue hiding in plain sight, if ever there was one.';
  if (id === 'orders') body = 'Today\'s commissions, in Auntie Lin\'s careful hand: 3 swallows, 1 dragon, 4 carp. She paints those numbers on everything she owns.';
  if (id === 'dragon') body = 'The great dragon kite, green and gold, swaying over the room. Its tail ribbons are stamped with glyphs, top to bottom: SUN, WAVE, CRANE, STAR.';
  if (id === 'shelf') body = EXAMINE_TEXT.shelf + (state.taken.includes('twine') ? ' The fat spool is already in your hands.' : ' Take the fat twine spool — click it directly.');
  if (id === 'paints' && !state.taken.includes('brush')) {
    examineModal('NINE PAINT POTS', EXAMINE_TEXT.paints, {
      glyph: 'SUN', actionLabel: 'Take the paintbrush', actionId: 'take:brush',
      clueTitle: isNewClue ? 'Painted chest' : null,
    });
    saveGame();
    return;
  }
  if (id === 'jar' && !state.taken.includes('marble')) {
    examineModal('MARBLE JAR', 'A jar of glass marbles. The label reads: "One for luck. Take it — the door likes company."', {
      glyph: 'MOON', actionLabel: 'Take a marble for luck', actionId: 'take:marble',
      clueTitle: isNewClue ? 'Marble jar' : null,
    });
    saveGame();
    return;
  }
  if (id === 'maker') {
    examineModal('AUNTIE LIN, KITE-MAKER', EXAMINE_TEXT.maker, {
      glyph: 'CRANE', actionLabel: 'Ask Auntie Lin for a hint', actionId: 'hint',
    });
    saveGame();
    return;
  }
  examineModal(EXAMINE_TITLES[id] || 'EXAMINE', body, {
    glyph: id === 'poster' ? 'SUN' : (id === 'orders' ? 'WAVE' : 'LEAF'),
    clueTitle: isNewClue && clueId ? undefined : null,
  });
  if (isNewClue && clueId) {
    state.modal.clueTitle = { posterDate: 'Poster date', orders: 'Commission orders', ribbonOrder: 'Ribbon glyphs' }[clueId] || 'New clue';
  }
  saveGame();
}

function cutTwineOpen() {
  state.inventory = state.inventory.filter((t) => t !== 'twine');
  state.selectedTool = null;
  takeTool('key', 640, 300);
  examineModal('INSIDE THE TWINE',
    'The knife parts the waxed winding and out drops a heavy brass key, warm from its hiding place. Lock 1 never stood a chance.',
    { toolId: 'key', clueTitle: 'A lump in the twine' });
  addClue('keyInTwine', 640, 220);
  saveGame();
}

function clickInventory(toolId) {
  playClick();
  if (state.selectedTool === 'knife' && toolId === 'twine') {
    cutTwineOpen();
    return;
  }
  state.modal = { kind: 'inspect', toolId };
}

function pressButton(id) {
  playClick();
  if (id.startsWith('inv:')) { clickInventory(id.slice(4)); return; }
  if (id === 'modal:close') { state.modal = null; state.paused = false; return; }
  if (id === 'btn:journal') { state.modal = { kind: 'journal' }; return; }
  if (id === 'btn:ledger') { state.modal = { kind: 'ledger' }; return; }
  if (id === 'btn:hint') { openHint(); return; }
  if (id === 'btn:sound') { state.soundOn = toggleSound(); saveGame(); return; }
  if (id === 'btn:pause') { state.paused = true; state.modal = { kind: 'help' }; return; }
  if (id === 'btn:difficulty') {
    state.difficulty = state.difficulty === 'relaxed' ? 'standard' : 'relaxed';
    floater(state.difficulty.toUpperCase() + ' MODE', 1120, 640, '#2b4c7e');
    saveGame();
    return;
  }
  if (id === 'btn:restart') { state.paused = true; state.modal = { kind: 'help' }; return; }
  if (id === 'help:resume') { state.modal = null; state.paused = false; return; }
  if (id === 'help:restart' || id === 'ending:again') {
    const difficulty = state.difficulty;
    state = freshState();
    state.difficulty = difficulty;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    saveGame();
    return;
  }
  if (id === 'ending:explore') { state.modal = null; return; }
  if (id === 'hint:more') { openHint(); return; }
  if (id === 'inspect:select') {
    const toolId = state.modal.toolId;
    state.selectedTool = state.selectedTool === toolId ? null : toolId;
    state.modal = null;
    if (state.selectedTool) floater(TOOLS[toolId].name.toUpperCase() + ' SELECTED', 640, 620, '#e4572e');
    return;
  }
  if (id === 'examine:action') {
    const action = state.modal.actionId;
    if (action === 'hint') { openHint(); return; }
    if (action && action.startsWith('take:')) {
      const toolId = action.slice(5);
      takeTool(toolId, 640, 300);
      examineModal(TOOLS[toolId].name.toUpperCase(), TOOLS[toolId].note + ' Taken.', { toolId });
      saveGame();
    }
    return;
  }
  if (id === 'padlock:unlock') { unlockPadlock(); return; }
  if (id.startsWith('key:')) {
    const k = id.slice(4);
    if (!state.tokenIn) {
      addClue('tokenSlot', 640, 200);
      state.keypadMessage = 'No token, no numbers. The slot beside the pad is token-shaped.';
      playGentleNo();
      saveGame();
      return;
    }
    if (k === 'C') state.keypadEntry = '';
    else if (k === '⏎') {
      if (checkKeypadCode(state.keypadEntry)) {
        state.locks.keypad = true;
        state.keypadMessage = '';
        state.modal = null;
        floater('LOCK 2 OPEN!', 1196, 240, '#3f9e5f');
        playLockOpen();
      } else {
        state.keypadMessage = gentleWrongCodeMessage('keypad');
        state.keypadEntry = '';
        playGentleNo();
      }
    } else if (state.keypadEntry.length < 4) {
      state.keypadEntry += k;
      state.keypadMessage = '';
    }
    saveGame();
    return;
  }
  if (id.startsWith('combo:')) {
    const parts = id.split(':');
    if (parts[1] === 'up') state.combo[Number(parts[2])] = (state.combo[Number(parts[2])] + 1) % 10;
    else if (parts[1] === 'down') state.combo[Number(parts[2])] = (state.combo[Number(parts[2])] + 9) % 10;
    else if (parts[1] === 'open') {
      if (checkChestCode(state.combo)) {
        state.chestOpen = true;
        state.comboMessage = '';
        takeTool('token', 896, 470);
        examineModal('THE CHEST OPENS',
          '3 swallows, 1 dragon, 4 carp — click. Inside the paint tins sits a stamped brass festival token. The keypad will want this.',
          { toolId: 'token' });
        playLockOpen();
      } else {
        state.comboMessage = gentleWrongCodeMessage('chest');
        playGentleNo();
      }
    }
    saveGame();
    return;
  }
  if (id.startsWith('dial:')) {
    const parts = id.split(':');
    if (parts[1] === 'next' || parts[1] === 'prev') {
      const i = Number(parts[2]);
      const at = GLYPHS.indexOf(state.dial[i]);
      const step = parts[1] === 'next' ? 1 : GLYPHS.length - 1;
      state.dial[i] = GLYPHS[(at + step) % GLYPHS.length];
      state.dialMessage = '';
    } else if (parts[1] === 'try') {
      if (checkDialOrder(state.dial)) {
        state.locks.dial = true;
        state.dialMessage = '';
        state.modal = null;
        floater('LOCK 3 OPEN!', 1140, 380, '#3f9e5f');
        playLockOpen();
      } else {
        const right = dialMatchesSoFar(state.dial);
        state.dialMessage = gentleWrongCodeMessage('dial') + ' (' + right + ' of 4 wheels feel right.)';
        playGentleNo();
      }
    }
    saveGame();
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * 1280,
    y: (event.clientY - rect.top) / rect.height * 800,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPoint(event);
  const hit = HOTSPOTS.filter((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h)
    .sort((a, b) => a.w * a.h - b.w * b.h)[0];
  state.hoverId = hit ? hit.id : null;
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const p = canvasPoint(event);
  const hitButton = [...buttons].reverse()
    .find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hitButton) { pressButton(hitButton.id); return; }
  if (state.modal) return;
  const craneIndex = CRANES.findIndex(([cx, cy], i) =>
    !state.cranes.includes(i) && Math.abs(p.x - cx) <= 22 && Math.abs(p.y - cy) <= 22);
  if (craneIndex >= 0) {
    state.cranes.push(craneIndex);
    floater('PAPER CRANE ' + state.cranes.length + '/12', CRANES[craneIndex][0], CRANES[craneIndex][1] - 30, '#ef476f');
    playCrane();
    saveGame();
    return;
  }
  const hit = HOTSPOTS.filter((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h)
    .sort((a, b) => a.w * a.h - b.w * b.h)[0];
  if (hit) activateHotspot(hit.id);
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Escape') {
    state.modal = null;
    state.paused = false;
    return;
  }
  if (state.modal && state.modal.kind === 'keypad' && /^[0-9]$/.test(key)) {
    pressButton('key:' + key);
    return;
  }
  if (state.modal && state.modal.kind === 'keypad' && key === 'Enter') {
    pressButton('key:⏎');
    return;
  }
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowUp') {
    event.preventDefault();
    const step = (key === 'ArrowLeft' || key === 'ArrowUp') ? -1 : 1;
    const at = HOTSPOTS.findIndex((h) => h.id === state.focusId);
    const next = HOTSPOTS[(at + step + HOTSPOTS.length) % HOTSPOTS.length];
    state.focusId = next.id;
    return;
  }
  if (key === 'Enter' && state.focusId && !state.modal) { activateHotspot(state.focusId); return; }
  if (key === 'h' || key === 'H') openHint();
  else if (key === 'j' || key === 'J') state.modal = { kind: 'journal' };
  else if (key === 'l' || key === 'L') state.modal = { kind: 'ledger' };
  else if (key === 'p' || key === 'P') { state.paused = true; state.modal = { kind: 'help' }; }
});

function stageScreenshot(name) {
  const base = freshState();
  base.inventory = ['knife', 'brush', 'marble', 'ribbons', 'crank', 'lens', 'token'];
  base.taken = ['knife', 'twine', 'brush', 'marble', 'ribbons', 'crank', 'lens', 'key', 'token'];
  base.clues = ['posterDate', 'orders', 'ribbonOrder', 'keyInTwine', 'tokenSlot', 'chestPaint', 'ledgerTiny', 'catHint', 'winch'];
  base.patterns = [0, 1, 2, 3, 4, 5, 6];
  base.cranes = [0, 1, 2, 3, 4];
  base.examined = HOTSPOTS.slice(0, 24).map((h) => h.id);
  base.locks.padlock = true;
  base.chestOpen = true;
  base.drawerOpen = true;
  base.elapsed = 754;
  base.hintsUsed = 1;
  if (name === 'cover') {
    base.selectedTool = 'token';
    base.floaters = [];
  } else if (name === 'keypad') {
    base.tokenIn = true;
    base.inventory = base.inventory.filter((t) => t !== 'token');
    base.keypadEntry = '07';
    base.modal = { kind: 'keypad' };
  } else if (name === 'journal') {
    base.clues = [...base.clues, 'ledgerLine', 'bunting'];
    base.modal = { kind: 'journal' };
  } else if (name === 'dial') {
    // Mid-entry: locks 1-2 open, all four wheels turned to the dragon-tail
    // order, finger hovering over "Turn the dial".
    base.locks.keypad = true;
    base.tokenIn = true;
    base.inventory = base.inventory.filter((t) => t !== 'token');
    base.dial = ['SUN', 'WAVE', 'CRANE', 'STAR'];
    base.clues = [...base.clues, 'ledgerLine'];
    base.modal = { kind: 'dial' };
  } else if (name === 'ending') {
    base.locks = { padlock: true, keypad: true, dial: true };
    base.escaped = true;
    base.tokenIn = true;
    base.inventory = base.inventory.filter((t) => t !== 'token');
    base.clues = [...base.clues, 'ledgerLine', 'bunting', 'sunSill', 'marbleJar', 'paperStack'];
    base.patterns = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    base.cranes = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    base.elapsed = 1123;
    base.modal = { kind: 'ending' };
  }
  state = base;
}

loadGame();
if (shotMode) stageScreenshot(shotMode);
state.objective = objectiveFor(state);

window.__kiteWorkshop = {
  get state() { return state; },
  activateHotspot,
  pressButton,
  hotspotCount: HOTSPOTS.length,
};

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  if (!state.paused && !(state.modal && state.modal.kind === 'ending')) state.elapsed += dt;
  state.objective = objectiveFor(state);
  buttons = [];
  drawRoom(ctx, state, now);
  drawTopBanner(ctx, state);
  drawBottomBar(ctx, state, buttons);
  drawModal(ctx, state, buttons, now);
  drawFloaters(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
