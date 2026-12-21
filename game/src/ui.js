// ui.js — banner, inventory bar, counters, and every panel the player opens:
// examine cards, keypad, combination chest, glyph dial, clue journal,
// festival ledger, hints, help and the escape ending.

import { TOOLS, TOOL_ORDER, CLUES, CLUE_ORDER, PATTERNS, TAGLINE, TITLE } from './data.js';
import {
  INK, PAPER, VERMILION, TEAL, GOLD, INDIGO, PINK,
  roundRect, panel, wrapText, label, drawGlyph, drawToolIcon, drawPadlock, drawKiteShape, drawCraneIcon,
} from './room-art.js';

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return m + ':' + String(s).padStart(2, '0');
}

function button(ctx, buttons, id, x, y, w, h, text, fill, textColour, size) {
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 1, size || 16, textColour || '#ffffff');
  buttons.push({ id, x, y, w, h });
}

export function drawTopBanner(ctx, state) {
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 52, 1280, 3);
  label(ctx, TITLE, 16, 27, 24, '#ffe9a8', 'left');
  const lockText = ['padlock', 'keypad', 'dial']
    .map((k) => (state.locks[k] ? 'OPEN' : 'LOCKED')).join('  ·  ');
  label(ctx, '3 LOCKS:  ' + lockText, 640, 20, 15,
    state.locks.padlock && state.locks.keypad && state.locks.dial ? '#8fd6a0' : '#ffd166');
  label(ctx, state.objective, 640, 41, 15.5, '#fff6e3');
  label(ctx, 'TIME ' + formatTime(state.elapsed), 1264, 20, 16, '#ffe9a8', 'right');
  label(ctx, state.difficulty === 'relaxed' ? 'RELAXED · sparkles on' : 'STANDARD · no sparkles',
    1264, 41, 13, '#ffd166', 'right');
}

export function drawBottomBar(ctx, state, buttons) {
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(0, 668, 1280, 132);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 668, 1280, 3);
  label(ctx, 'INVENTORY — what you have found (' + state.inventory.length + '/9)', 16, 686, 15, '#ffe9a8', 'left');
  TOOL_ORDER.forEach((id, i) => {
    const x = 16 + i * 74;
    const y = 698;
    const held = state.inventory.includes(id);
    const selected = state.selectedTool === id;
    roundRect(ctx, x, y, 66, 66, 10);
    ctx.fillStyle = held ? (selected ? '#ffe9a8' : PAPER) : 'rgba(255,246,227,0.16)';
    ctx.fill();
    ctx.lineWidth = selected ? 4 : 2.2;
    ctx.strokeStyle = selected ? VERMILION : INK;
    ctx.stroke();
    if (held) {
      drawToolIcon(ctx, id, x + 33, y + 28, 21);
      label(ctx, { knife: 'Knife', twine: 'Twine', brush: 'Brush', marble: 'Marble', ribbons: 'Ribbons', crank: 'Crank', lens: 'Lens', key: 'Key', token: 'Token' }[id], x + 33, y + 56, 12.5, INK);
      buttons.push({ id: 'inv:' + id, x, y, w: 66, h: 66 });
    } else {
      label(ctx, '?', x + 33, y + 34, 24, 'rgba(255,246,227,0.4)');
    }
  });
  const counters = [
    ['CLUES', state.clues.length + '/18'],
    ['PATTERNS', state.patterns.length + '/12'],
    ['CRANES', state.cranes.length + '/12'],
    ['HOTSPOTS', state.examined.length + '/42'],
  ];
  counters.forEach(([name, value], i) => {
    const x = 700 + i * 92;
    roundRect(ctx, x, 680, 84, 52, 10);
    ctx.fillStyle = PAPER;
    ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    label(ctx, value, x + 42, 700, 21, VERMILION);
    label(ctx, name, x + 42, 721, 12, INK);
  });
  button(ctx, buttons, 'btn:journal', 700, 740, 84, 34, 'Journal', TEAL, '#fff', 15);
  button(ctx, buttons, 'btn:ledger', 792, 740, 84, 34, 'Ledger', INDIGO, '#fff', 15);
  button(ctx, buttons, 'btn:hint', 884, 740, 84, 34, 'Hint', VERMILION, '#fff', 15);
  button(ctx, buttons, 'btn:sound', 1076, 680, 88, 40, state.soundOn ? 'Sound ON' : 'Sound', '#8a5a2b', '#fff', 15);
  button(ctx, buttons, 'btn:pause', 1172, 680, 92, 40, 'Pause', '#8a5a2b', '#fff', 15);
  button(ctx, buttons, 'btn:difficulty', 1076, 728, 88, 40,
    state.difficulty === 'relaxed' ? 'Relaxed' : 'Standard', '#8a5a2b', '#fff', 14);
  button(ctx, buttons, 'btn:restart', 1172, 728, 92, 40, 'Restart', '#8a5a2b', '#fff', 15);
  label(ctx, TAGLINE, 640, 788, 15.5, '#ffd166');
}

function dimRoom(ctx) {
  ctx.fillStyle = 'rgba(46,26,18,0.45)';
  ctx.fillRect(0, 54, 1280, 614);
}

function modalShell(ctx, buttons, x, y, w, h, title, titleColour) {
  dimRoom(ctx);
  panel(ctx, x, y, w, h, PAPER);
  ctx.fillStyle = titleColour || TEAL;
  roundRect(ctx, x, y, w, 54, 14);
  ctx.fill();
  ctx.fillRect(x, y + 34, w, 20);
  label(ctx, title, x + w / 2, y + 28, 24, '#ffffff');
  button(ctx, buttons, 'modal:close', x + w - 52, y + 8, 40, 38, '✕', VERMILION, '#fff', 18);
}

export function drawExamineCard(ctx, state, buttons) {
  const m = state.modal;
  const x = 340, y = 150, w = 600, h = m.actionLabel ? 400 : 340;
  modalShell(ctx, buttons, x, y, w, h, m.title, TEAL);
  if (m.toolId) drawToolIcon(ctx, m.toolId, x + 86, y + 140, 52);
  else if (m.glyph) drawGlyph(ctx, m.glyph, x + 86, y + 140, 46, VERMILION);
  else drawKiteShape(ctx, x + 86, y + 140, 78, 100, GOLD, VERMILION, 'SUN');
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  wrapText(ctx, m.body, x + 170, y + 104, w - 206, 29);
  if (m.clueTitle) {
    roundRect(ctx, x + 170, y + h - 128, w - 206, 44, 10);
    ctx.fillStyle = '#fdf1d7'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = GOLD; ctx.stroke();
    label(ctx, '+1 CLUE — ' + m.clueTitle, x + 170 + (w - 206) / 2, y + h - 105, 17, '#8a5a00');
  }
  if (m.actionLabel) {
    button(ctx, buttons, 'examine:action', x + 170, y + h - 70, w - 206, 48, m.actionLabel, VERMILION, '#fff', 19);
  }
}

export function drawInspectCard(ctx, state, buttons) {
  const m = state.modal;
  const tool = TOOLS[m.toolId];
  const x = 380, y = 170, w = 520, h = 360;
  modalShell(ctx, buttons, x, y, w, h, tool.name.toUpperCase(), INDIGO);
  roundRect(ctx, x + 36, y + 84, 150, 150, 14);
  ctx.fillStyle = '#fdf1d7'; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = GOLD; ctx.stroke();
  drawToolIcon(ctx, m.toolId, x + 111, y + 159, 56);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  wrapText(ctx, tool.note, x + 214, y + 116, w - 250, 29);
  label(ctx, state.selectedTool === m.toolId ? 'Selected — now click where to use it.' : 'Select it, then click a lock or object to use it.',
    x + w / 2, y + 262, 16, TEAL);
  button(ctx, buttons, 'inspect:select', x + 60, y + 286, 190, 48,
    state.selectedTool === m.toolId ? 'Put away' : 'Select tool', TEAL, '#fff', 18);
  button(ctx, buttons, 'modal:close', x + 270, y + 286, 190, 48, 'Back to room', '#8a5a2b', '#fff', 18);
}

export function drawKeypadPanel(ctx, state, buttons) {
  const x = 400, y = 96, w = 480, h = 520;
  modalShell(ctx, buttons, x, y, w, h, 'LOCK 2 · DOOR KEYPAD', INDIGO);
  label(ctx, state.tokenIn ? 'Token accepted. The fair remembers its date.' : 'Dark. It needs a festival token first.',
    x + w / 2, y + 84, 18, INK);
  roundRect(ctx, x + 90, y + 104, 300, 64, 12);
  ctx.fillStyle = state.tokenIn ? '#14532d' : '#3c4a56';
  ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  const shown = (state.keypadEntry + '····').slice(0, 4).split('').join('  ');
  label(ctx, state.tokenIn ? shown : '—  —  —  —', x + w / 2, y + 137, 36, '#b8f7c9');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  keys.forEach((k, i) => {
    const kx = x + 105 + (i % 3) * 96;
    const ky = y + 190 + Math.floor(i / 3) * 72;
    button(ctx, buttons, 'key:' + k, kx, ky, 78, 58, k,
      k === '⏎' ? TEAL : (k === 'C' ? VERMILION : PAPER), k === '⏎' || k === 'C' ? '#fff' : INK, 26);
  });
  if (state.keypadMessage) label(ctx, state.keypadMessage, x + w / 2, y + 492, 18, VERMILION);
}

export function drawComboPanel(ctx, state, buttons) {
  const x = 380, y = 140, w = 520, h = 420;
  modalShell(ctx, buttons, x, y, w, h, 'VERMILION PAINT CHEST', VERMILION);
  label(ctx, 'Three wheels. The order board remembers the numbers.', x + w / 2, y + 88, 18, INK);
  state.combo.forEach((digit, i) => {
    const cx = x + 130 + i * 130;
    button(ctx, buttons, 'combo:up:' + i, cx - 40, y + 116, 80, 44, '▲', TEAL, '#fff', 20);
    roundRect(ctx, cx - 46, y + 170, 92, 104, 12);
    ctx.fillStyle = PAPER; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    label(ctx, String(digit), cx, y + 224, 58, INK);
    button(ctx, buttons, 'combo:down:' + i, cx - 40, y + 284, 80, 44, '▼', TEAL, '#fff', 20);
  });
  button(ctx, buttons, 'combo:open', x + 130, y + 344, 260, 52, 'Try the chest', VERMILION, '#fff', 20);
  if (state.comboMessage) label(ctx, state.comboMessage, x + w / 2, y + 402, 17, VERMILION);
}

export function drawDialPanel(ctx, state, buttons) {
  const x = 330, y = 120, w = 620, h = 460;
  modalShell(ctx, buttons, x, y, w, h, 'LOCK 3 · GLYPH DIAL', '#5b3a1e');
  label(ctx, 'Four wheels. The dragon tail remembers the order.', x + w / 2, y + 86, 19, INK);
  const cols = [GOLD, TEAL, PINK, INDIGO];
  state.dial.forEach((glyph, i) => {
    const cx = x + 105 + i * 137;
    button(ctx, buttons, 'dial:next:' + i, cx - 42, y + 110, 84, 44, '▲', TEAL, '#fff', 20);
    ctx.fillStyle = PAPER;
    ctx.beginPath(); ctx.arc(cx, y + 216, 56, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3.4; ctx.strokeStyle = INK; ctx.stroke();
    drawGlyph(ctx, glyph, cx, y + 206, 36, cols[i]);
    label(ctx, glyph, cx, y + 253, 17.5, INK);
    button(ctx, buttons, 'dial:prev:' + i, cx - 42, y + 284, 84, 44, '▼', TEAL, '#fff', 20);
  });
  button(ctx, buttons, 'dial:try', x + 180, y + 348, 260, 54, 'Turn the dial', VERMILION, '#fff', 21);
  if (state.dialMessage) label(ctx, state.dialMessage, x + w / 2, y + 430, 18, VERMILION);
}

export function drawPadlockPanel(ctx, state, buttons) {
  const x = 400, y = 150, w = 480, h = 380;
  modalShell(ctx, buttons, x, y, w, h, 'LOCK 1 · DOOR PADLOCK', TEAL);
  drawPadlock(ctx, x + w / 2, y + 170, 74, state.locks.padlock);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  wrapText(ctx, state.locks.padlock
    ? 'Open. The chain hangs loose and the parade noise leaks in.'
    : 'A fat brass padlock on a chain. Its keyhole is exactly key-shaped. Select the brass key in your inventory, then click this lock.',
    x + w / 2, y + 282, w - 90, 29);
  if (!state.locks.padlock && state.inventory.includes('key')) {
    button(ctx, buttons, 'padlock:unlock', x + 110, y + 316, 260, 48, 'Use the brass key', VERMILION, '#fff', 19);
  }
}

export function drawJournalPanel(ctx, state, buttons) {
  const x = 250, y = 84, w = 780, h = 552;
  modalShell(ctx, buttons, x, y, w, h, 'CLUE JOURNAL — ' + state.clues.length + ' / 18 CLUES FOUND', TEAL);
  CLUE_ORDER.forEach((id, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = x + 28 + col * 382;
    const cy = y + 76 + row * 52;
    const found = state.clues.includes(id);
    roundRect(ctx, cx, cy, 368, 46, 9);
    ctx.fillStyle = found ? '#fdf1d7' : 'rgba(74,44,23,0.08)';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = found ? GOLD : 'rgba(74,44,23,0.25)';
    ctx.stroke();
    if (found) {
      drawGlyph(ctx, 'STAR', cx + 24, cy + 23, 11, VERMILION);
      label(ctx, CLUES[id].title, cx + 46, cy + 12, 15, INK, 'left');
      ctx.font = '11.5px Georgia, serif';
      ctx.fillStyle = '#6b4a2f';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      wrapText(ctx, CLUES[id].text, cx + 46, cy + 27, 308, 13);
    } else {
      label(ctx, '· · ·  not found yet  · · ·', cx + 184, cy + 23, 15, '#9a7b55');
    }
  });
}

export function drawLedgerPanel(ctx, state, buttons) {
  const x = 300, y = 92, w = 680, h = 536;
  modalShell(ctx, buttons, x, y, w, h, 'FESTIVAL LEDGER', INDIGO);
  const rows = [
    ['Locks opened', ['padlock', 'keypad', 'dial'].filter((k) => state.locks[k]).length + ' / 3'],
    ['Clues in journal', state.clues.length + ' / 18'],
    ['Tools found', state.inventory.length + ' / 9'],
    ['Kite patterns logged', state.patterns.length + ' / 12'],
    ['Paper cranes found', state.cranes.length + ' / 12'],
    ['Hotspots examined', state.examined.length + ' / 42'],
    ['Hints taken', String(state.hintsUsed)],
    ['Time in workshop', formatTime(state.elapsed)],
  ];
  rows.forEach(([name, value], i) => {
    const ry = y + 96 + i * 42;
    if (i % 2 === 0) {
      roundRect(ctx, x + 44, ry - 18, w - 88, 38, 8);
      ctx.fillStyle = '#fdf1d7'; ctx.fill();
    }
    label(ctx, name, x + 64, ry + 2, 19, INK, 'left');
    label(ctx, value, x + w - 64, ry + 2, 21, VERMILION, 'right');
  });
  label(ctx, '12 PATTERNS', x + w / 2, y + 448, 16, INDIGO);
  PATTERNS.forEach((name, i) => {
    const cx = x + 74 + (i % 6) * 92;
    const cy = y + 482 + Math.floor(i / 6) * 0;
    const found = state.patterns.includes(i);
    drawKiteShape(ctx, cx, cy - 6, 34, 44, found ? [VERMILION, TEAL, GOLD, PINK, INDIGO, '#7fb069'][i % 6] : '#d8c9a8',
      found ? GOLD : '#c9b992', found ? 'STAR' : null);
    label(ctx, found ? name : '?', cx, cy + 26, 12, found ? INK : '#9a7b55');
  });
  label(ctx, state.patterns.length === 12 ? 'Pattern ledger complete — master maker!' : 'Click the pattern wall kites to log each design.',
    x + w / 2, y + 522, 15, TEAL);
}

export function drawHintPanel(ctx, state, buttons) {
  const m = state.modal;
  const x = 360, y = 190, w = 560, h = 330;
  modalShell(ctx, buttons, x, y, w, h, 'AUNTIE LIN SAYS…', PINK);
  drawCraneIcon(ctx, x + 70, y + 130, 34, PINK);
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  wrapText(ctx, m.body, x + 130, y + 108, w - 166, 30);
  label(ctx, 'Hint ' + m.tier + ' of 3 for this lock · hints taken: ' + state.hintsUsed, x + w / 2, y + 238, 15, TEAL);
  if (m.tier < 3) {
    button(ctx, buttons, 'hint:more', x + 70, y + 262, 200, 46, 'Stronger hint', VERMILION, '#fff', 17);
  }
  button(ctx, buttons, 'modal:close', x + 300, y + 262, 190, 46, 'Back to room', TEAL, '#fff', 17);
}

export function drawHelpPanel(ctx, state, buttons) {
  const x = 330, y = 110, w = 620, h = 500;
  modalShell(ctx, buttons, x, y, w, h, state.paused ? 'PAUSED — HOW TO PLAY' : 'HOW TO PLAY', TEAL);
  const lines = [
    'You are locked in Auntie Lin\'s kite workshop on fair morning.',
    'Open 3 locks — padlock, keypad, glyph dial — and reach the parade.',
    '',
    '· Click anything in the room to examine it (42 hotspots).',
    '· Take tools, select one in the inventory, click where to use it.',
    '· Clues you find are written into the journal (J).',
    '· Stuck? The Hint button asks Auntie Lin, gently, in 3 tiers.',
    '· Side goals: log 12 kite patterns, find 12 hidden paper cranes.',
    '· Keyboard: Tab / arrows cycle hotspots, Enter examines,',
    '  Esc closes panels, digits type on the keypad, H hint, L ledger.',
    '· No timer pressure, no failing. Wrong codes only get a raised eyebrow.',
  ];
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  lines.forEach((line, i) => ctx.fillText(line, x + 48, y + 104 + i * 31));
  button(ctx, buttons, 'help:resume', x + 70, y + 428, 220, 50, state.paused ? 'Keep playing' : 'Start', TEAL, '#fff', 19);
  button(ctx, buttons, 'help:restart', x + 330, y + 428, 220, 50, 'Restart room', VERMILION, '#fff', 19);
}

export function drawEndingPanel(ctx, state, buttons, t) {
  dimRoom(ctx);
  for (let i = 0; i < 14; i++) {
    const cx = 70 + i * 88;
    const cy = 92 + Math.sin(i * 1.1 + t * 0.001) * 14;
    drawKiteShape(ctx, cx, cy, 26, 36, [VERMILION, TEAL, GOLD, PINK, INDIGO][i % 5], PAPER, null);
  }
  const x = 340, y = 120, w = 600, h = 480;
  panel(ctx, x, y, w, h, PAPER);
  label(ctx, 'YOU ESCAPED TO THE PARADE!', x + w / 2, y + 52, 31, VERMILION);
  drawKiteShape(ctx, x + w / 2, y + 140, 96, 124, GOLD, VERMILION, 'SUN');
  const rows = [
    ['Time', formatTime(state.elapsed)],
    ['Clues found', state.clues.length + ' / 18'],
    ['Patterns logged', state.patterns.length + ' / 12'],
    ['Paper cranes', state.cranes.length + ' / 12'],
    ['Hints taken', String(state.hintsUsed)],
  ];
  rows.forEach(([name, value], i) => {
    const ry = y + 238 + i * 36;
    label(ctx, name, x + 150, ry, 19, INK, 'left');
    label(ctx, value, x + w - 150, ry, 20, TEAL, 'right');
  });
  button(ctx, buttons, 'ending:explore', x + 56, y + 424, 240, 48, 'Festival Morning — explore', TEAL, '#fff', 16.5);
  button(ctx, buttons, 'ending:again', x + 316, y + 424, 228, 48, 'Play again', VERMILION, '#fff', 18);
  buttons.push({ id: 'modal:close', x: x + w - 52, y: y + 8, w: 40, h: 38 });
  label(ctx, '✕', x + w - 32, y + 28, 18, VERMILION);
}

export function drawFloaters(ctx, state, t) {
  state.floaters = state.floaters.filter((f) => t - f.born < 1900);
  for (const f of state.floaters) {
    const age = (t - f.born) / 1900;
    ctx.save();
    ctx.globalAlpha = 1 - age * age;
    const y = f.y - age * 64;
    ctx.font = '800 24px Georgia, serif';
    const w = ctx.measureText(f.text).width + 34;
    roundRect(ctx, f.x - w / 2, y - 21, w, 42, 21);
    ctx.fillStyle = f.colour || TEAL;
    ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    label(ctx, f.text, f.x, y + 1, 23, '#ffffff');
    ctx.restore();
  }
}

export function drawModal(ctx, state, buttons, t) {
  if (!state.modal) return;
  const kind = state.modal.kind;
  if (kind === 'examine') drawExamineCard(ctx, state, buttons);
  else if (kind === 'inspect') drawInspectCard(ctx, state, buttons);
  else if (kind === 'keypad') drawKeypadPanel(ctx, state, buttons);
  else if (kind === 'combo') drawComboPanel(ctx, state, buttons);
  else if (kind === 'dial') drawDialPanel(ctx, state, buttons);
  else if (kind === 'padlock') drawPadlockPanel(ctx, state, buttons);
  else if (kind === 'journal') drawJournalPanel(ctx, state, buttons);
  else if (kind === 'ledger') drawLedgerPanel(ctx, state, buttons);
  else if (kind === 'hint') drawHintPanel(ctx, state, buttons);
  else if (kind === 'help') drawHelpPanel(ctx, state, buttons);
  else if (kind === 'ending') drawEndingPanel(ctx, state, buttons, t);
}
