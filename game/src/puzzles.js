// puzzles.js — the three-lock chain: which lock is next, what the objective
// banner says, how codes are judged, and which hint Auntie Lin offers.

import { CHEST_CODE, KEYPAD_CODE, DIAL_SOLUTION, HINTS } from './data.js';

export function locksOpened(state) {
  return ['padlock', 'keypad', 'dial'].filter((k) => state.locks[k]).length;
}

export function currentStage(state) {
  if (!state.locks.padlock) return 0;
  if (!state.locks.keypad) return 1;
  if (!state.locks.dial) return 2;
  return 3;
}

export function objectiveFor(state) {
  if (state.escaped) return 'Festival Morning — free explore: cranes, patterns and the ledger remain.';
  if (!state.locks.padlock) {
    if (state.inventory.includes('key')) return 'Objective: use the brass key on Lock 1, the door padlock.';
    if (state.inventory.includes('knife') && state.inventory.includes('twine')) {
      return 'Objective: select the knife, then click the twine spool to cut it open.';
    }
    return 'Objective: open Lock 1 (padlock). The room remembers where its key sleeps.';
  }
  if (!state.locks.keypad) {
    if (state.tokenIn) return 'Objective: keypad awake. The fair poster remembers the date.';
    if (state.inventory.includes('token')) return 'Objective: feed the festival token to Lock 2, the keypad.';
    return 'Objective: Lock 2 wants a festival token. Tokens live where paint lives.';
  }
  if (!state.locks.dial) return 'Objective: open Lock 3 (glyph dial). The dragon tail remembers the order.';
  return 'Objective: all three locks open — click the door handle and run to the parade!';
}

export function hintFor(state, tier) {
  const stage = currentStage(state);
  return HINTS[stage][Math.min(2, tier - 1)];
}

export function checkChestCode(combo) {
  return combo.join('') === CHEST_CODE;
}

export function checkKeypadCode(entry) {
  return entry === KEYPAD_CODE;
}

export function checkDialOrder(dial) {
  return dial.every((g, i) => g === DIAL_SOLUTION[i]);
}

export function dialMatchesSoFar(dial) {
  return dial.filter((g, i) => g === DIAL_SOLUTION[i]).length;
}

export function gentleWrongCodeMessage(kind) {
  if (kind === 'chest') return 'The chest clicks, considers, and stays shut. The order board knows.';
  if (kind === 'keypad') return 'A soft buzz. Auntie Lin raises one eyebrow. The poster knows.';
  return 'The wheels settle with a wooden sigh. The dragon tail knows.';
}

export function scoreSummary(state) {
  return {
    locks: locksOpened(state),
    clues: state.clues.length,
    patterns: state.patterns.length,
    cranes: state.cranes.length,
    hints: state.hintsUsed,
    seconds: Math.floor(state.elapsed),
  };
}
