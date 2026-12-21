// room-art.js — all procedural canvas art for the sunlit kite workshop:
// walls, arched window, hanging kites, pattern wall, workbench, the maker,
// Miso the cat, and the great door with its three locks. No image assets.

import { PATTERNS, CRANES, HOTSPOTS } from './data.js';

export const INK = '#4a2c17';
export const PAPER = '#fff6e3';
export const VERMILION = '#e4572e';
export const TEAL = '#147d74';
export const GOLD = '#f4b942';
export const INDIGO = '#2b4c7e';
export const PINK = '#ef476f';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill, stroke) {
  ctx.save();
  ctx.shadowColor = 'rgba(74,44,23,0.35)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, 14);
  ctx.lineWidth = 3;
  ctx.strokeStyle = stroke || INK;
  ctx.stroke();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy + lineHeight;
}

export function label(ctx, text, x, y, size, colour, align) {
  ctx.font = '700 ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.fillStyle = colour || INK;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function softShadow(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(90,50,20,0.13)';
  ctx.beginPath();
  ctx.ellipse(x, y, w * 1.18, h * 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(74,40,16,0.26)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Wavy grain lines clipped to a wooden rectangle (counter, shelf, floor).
function woodGrain(ctx, x, y, w, h, rows, colour) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = colour || 'rgba(90,50,20,0.30)';
  ctx.lineWidth = 1.6;
  for (let r = 0; r < rows; r++) {
    const gy = y + (h / (rows + 1)) * (r + 1);
    ctx.beginPath();
    for (let px = 0; px <= w; px += 32) {
      const py = gy + Math.sin((px + r * 57) * 0.021) * 2.2;
      if (px === 0) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Big numbered badge pinned to a door lock, readable at thumbnail size.
function lockBadge(ctx, x, y, number, open) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,20,8,0.45)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.arc(x, y, 21, 0, Math.PI * 2);
  ctx.fillStyle = open ? '#3f9e5f' : VERMILION;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, 21, 0, Math.PI * 2);
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#fff6e3';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 17.5, 0, Math.PI * 2);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  label(ctx, String(number), x, y + 1, 26, '#ffffff');
}

export function drawGlyph(ctx, glyph, x, y, s, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(2, s * 0.12);
  ctx.lineCap = 'round';
  if (glyph === 'SUN') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.58, Math.sin(a) * s * 0.58);
      ctx.lineTo(Math.cos(a) * s * 0.85, Math.sin(a) * s * 0.85);
      ctx.stroke();
    }
  } else if (glyph === 'WAVE') {
    for (const dy of [-0.35, 0.05, 0.45]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = -s + (i / 24) * 2 * s;
        const py = dy * s + Math.sin(i / 24 * Math.PI * 3) * s * 0.16;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (glyph === 'CRANE') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, s * 0.45); ctx.lineTo(0, -s * 0.55); ctx.lineTo(s * 0.85, s * 0.45);
    ctx.lineTo(s * 0.2, s * 0.25); ctx.lineTo(s * 0.45, s * 0.8); ctx.lineTo(-s * 0.1, s * 0.35);
    ctx.closePath(); ctx.fill();
  } else if (glyph === 'STAR') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? s * 0.9 : s * 0.4;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (glyph === 'MOON') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.75, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.35, 0, s * 0.6, Math.PI * 1.5, Math.PI * 0.5, true); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.85);
    ctx.quadraticCurveTo(-s * 0.85, 0, 0, -s * 0.85);
    ctx.quadraticCurveTo(s * 0.85, 0, 0, s * 0.85);
    ctx.fill();
    ctx.strokeStyle = PAPER;
    ctx.beginPath(); ctx.moveTo(0, s * 0.8); ctx.lineTo(0, -s * 0.8); ctx.stroke();
  }
  ctx.restore();
}

export function drawKiteShape(ctx, x, y, w, h, colourA, colourB, motif) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, -h * 0.08); ctx.lineTo(0, h / 2); ctx.lineTo(-w / 2, -h * 0.08);
  ctx.closePath();
  ctx.fillStyle = colourA; ctx.fill();
  ctx.clip();
  ctx.fillStyle = colourB;
  ctx.beginPath();
  ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, -h * 0.08); ctx.lineTo(0, -h * 0.08);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -h * 0.05, w * 0.17, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, -h * 0.08); ctx.lineTo(0, h / 2); ctx.lineTo(-w / 2, -h * 0.08);
  ctx.closePath();
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -h / 2); ctx.lineTo(0, h / 2);
  ctx.moveTo(-w / 2, -h * 0.08); ctx.lineTo(w / 2, -h * 0.08);
  ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(74,44,23,0.55)'; ctx.stroke();
  if (motif) drawGlyph(ctx, motif, 0, -h * 0.05, w * 0.13, colourB);
  ctx.restore();
}

export function drawCraneIcon(ctx, x, y, s, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour || '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-s, s * 0.35); ctx.lineTo(-s * 0.1, -s * 0.15); ctx.lineTo(s * 0.25, -s * 0.85);
  ctx.lineTo(s * 0.4, -s * 0.1); ctx.lineTo(s, s * 0.4); ctx.lineTo(s * 0.15, s * 0.3);
  ctx.lineTo(s * 0.35, s * 0.8); ctx.lineTo(-s * 0.25, s * 0.45);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawToolIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  if (id === 'knife') {
    ctx.fillStyle = '#e8dcc3'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-s * 0.7, s * 0.6); ctx.lineTo(s * 0.15, -s * 0.25);
    ctx.lineTo(s * 0.75, -s * 0.75); ctx.lineTo(s * 0.3, s * 0.05); ctx.lineTo(-s * 0.35, s * 0.75);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c98f4e'; ctx.lineWidth = s * 0.22;
    ctx.beginPath(); ctx.moveTo(-s * 0.72, s * 0.72); ctx.lineTo(-s * 0.3, s * 0.3); ctx.stroke();
  } else if (id === 'twine') {
    ctx.fillStyle = '#d9b48a'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    roundRect(ctx, -s * 0.55, -s * 0.7, s * 1.1, s * 1.4, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8a6642'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(-s * 0.55, i * s * 0.26); ctx.lineTo(s * 0.55, i * s * 0.26 + s * 0.12); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(s * 0.55, -s * 0.5); ctx.quadraticCurveTo(s * 1.0, -s * 0.9, s * 0.8, -s * 0.2); ctx.stroke();
  } else if (id === 'brush') {
    ctx.strokeStyle = '#a9713f'; ctx.lineWidth = s * 0.2;
    ctx.beginPath(); ctx.moveTo(-s * 0.65, s * 0.7); ctx.lineTo(s * 0.35, -s * 0.3); ctx.stroke();
    ctx.fillStyle = VERMILION;
    ctx.beginPath(); ctx.moveTo(s * 0.28, -s * 0.38); ctx.lineTo(s * 0.8, -s * 0.85); ctx.lineTo(s * 0.48, -s * 0.12);
    ctx.closePath(); ctx.fill();
  } else if (id === 'marble') {
    const g = ctx.createRadialGradient(-s * 0.25, -s * 0.3, s * 0.1, 0, 0, s * 0.75);
    g.addColorStop(0, '#bff3ec'); g.addColorStop(0.55, '#2a9d8f'); g.addColorStop(1, '#14665c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.38, 0.4, 4.4); ctx.stroke();
  } else if (id === 'ribbons') {
    const cols = [VERMILION, GOLD, TEAL, PINK];
    cols.forEach((c, i) => {
      ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      const rx = -s * 0.66 + i * s * 0.44;
      ctx.beginPath(); ctx.moveTo(rx, -s * 0.75); ctx.lineTo(rx + s * 0.34, -s * 0.75);
      ctx.lineTo(rx + s * 0.34, s * 0.55); ctx.lineTo(rx + s * 0.17, s * 0.3); ctx.lineTo(rx, s * 0.55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  } else if (id === 'crank') {
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = s * 0.2;
    ctx.beginPath(); ctx.moveTo(-s * 0.7, s * 0.55); ctx.lineTo(s * 0.1, s * 0.55);
    ctx.lineTo(s * 0.1, -s * 0.35); ctx.lineTo(s * 0.62, -s * 0.35); ctx.stroke();
    ctx.strokeStyle = '#c98f4e'; ctx.lineWidth = s * 0.3;
    ctx.beginPath(); ctx.moveTo(s * 0.45, -s * 0.35); ctx.lineTo(s * 0.85, -s * 0.35); ctx.stroke();
    ctx.fillStyle = '#6d4c41'; ctx.beginPath(); ctx.arc(-s * 0.7, s * 0.55, s * 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'lens') {
    ctx.fillStyle = 'rgba(190,230,245,0.75)';
    ctx.beginPath(); ctx.arc(-s * 0.15, -s * 0.2, s * 0.58, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = s * 0.14; ctx.stroke();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = s * 0.2;
    ctx.beginPath(); ctx.moveTo(s * 0.25, s * 0.2); ctx.lineTo(s * 0.75, s * 0.75); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = s * 0.1;
    ctx.beginPath(); ctx.arc(-s * 0.15, -s * 0.2, s * 0.4, 3.6, 5.2); ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d99a16'; ctx.lineWidth = s * 0.18;
    ctx.beginPath(); ctx.arc(-s * 0.45, -s * 0.35, s * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.1); ctx.lineTo(s * 0.65, s * 0.75); ctx.stroke();
    ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.moveTo(s * 0.38, s * 0.48); ctx.lineTo(s * 0.72, s * 0.34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.58, s * 0.68); ctx.lineTo(s * 0.9, s * 0.52); ctx.stroke();
  } else if (id === 'token') {
    const g = ctx.createRadialGradient(-s * 0.25, -s * 0.3, s * 0.1, 0, 0, s * 0.8);
    g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#d99a16');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 0.74, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    drawGlyph(ctx, 'SUN', 0, 0, s * 0.42, '#8a5a00');
  }
  ctx.restore();
}

export function drawPadlock(ctx, x, y, s, open) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#7a7f87'; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
  ctx.beginPath();
  if (open) ctx.arc(s * 0.28, -s * 0.42, s * 0.42, Math.PI * 0.95, Math.PI * 2.05);
  else ctx.arc(0, -s * 0.42, s * 0.42, Math.PI, 0);
  ctx.stroke();
  const g = ctx.createLinearGradient(-s * 0.6, 0, s * 0.6, s);
  g.addColorStop(0, open ? '#8fd6a0' : '#f4b942');
  g.addColorStop(1, open ? '#3f9e5f' : '#c47f10');
  roundRect(ctx, -s * 0.62, -s * 0.42, s * 1.24, s * 1.1, s * 0.18);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-s * 0.055, s * 0.05, s * 0.11, s * 0.3);
  ctx.restore();
}

function drawWallsAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 54, 0, 560);
  wall.addColorStop(0, '#fbe8c8');
  wall.addColorStop(0.7, '#f6d9a8');
  wall.addColorStop(1, '#eec98f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 54, 1280, 506);
  ctx.fillStyle = 'rgba(180,110,50,0.16)';
  for (let i = 0; i < 26; i++) ctx.fillRect((i * 173) % 1280, 70 + ((i * 97) % 440), 26, 3);
  const floor = ctx.createLinearGradient(0, 560, 0, 668);
  floor.addColorStop(0, '#c07f45');
  floor.addColorStop(1, '#96602e');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, 1280, 108);
  ctx.strokeStyle = 'rgba(90,50,20,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath(); ctx.moveTo(i * 138 - 40, 668); ctx.lineTo(i * 118 + 30, 560); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 596); ctx.lineTo(1280, 596); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 634); ctx.lineTo(1280, 634); ctx.stroke();
  woodGrain(ctx, 0, 562, 1280, 106, 5, 'rgba(70,38,14,0.28)');
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, 550, 1280, 12);
  woodGrain(ctx, 0, 550, 1280, 12, 1, 'rgba(50,28,10,0.35)');
}

function drawWindow(ctx, t) {
  const x = 86, y = 104, w = 314, h = 306;
  softShadow(ctx, x + w / 2, y + h + 14, w * 0.55, 14);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#7ec8f7');
  sky.addColorStop(0.6, '#bde6fb');
  sky.addColorStop(1, '#fdf3cf');
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath(); ctx.arc(x + 252, y + 66, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,223,107,0.35)';
  ctx.beginPath(); ctx.arc(x + 252, y + 66, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, cy, s] of [[70, 60, 30], [180, 110, 24], [110, 170, 20]]) {
    ctx.beginPath();
    ctx.ellipse(x + cx + Math.sin(t * 0.0002 + cx) * 6, y + cy, s * 1.5, s * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const farKites = [[60, 140, VERMILION], [140, 90, TEAL], [230, 170, PINK], [90, 220, GOLD], [270, 240, INDIGO]];
  farKites.forEach(([kx, ky, c], i) => {
    const bob = Math.sin(t * 0.001 + i * 1.7) * 5;
    drawKiteShape(ctx, x + kx, y + ky + bob, 30, 40, c, PAPER, null);
  });
  ctx.fillStyle = '#8fce7e';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + 90, y + h - 58, x + 190, y + h - 30);
  ctx.quadraticCurveTo(x + 270, y + h - 52, x + w, y + h - 18);
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = VERMILION;
  for (let i = 0; i < 5; i++) {
    const tx = x + 30 + i * 62;
    ctx.beginPath();
    ctx.moveTo(tx, y + h - 26); ctx.lineTo(tx + 22, y + h - 52); ctx.lineTo(tx + 44, y + h - 26);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.lineWidth = 12; ctx.strokeStyle = '#8a5a2b'; ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + 168); ctx.lineTo(x + w - 4, y + 168); ctx.stroke();
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(x - 14, y + h, w + 28, 16);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x + 40, y + h);
  ctx.lineTo(x + w, y + 60);
  ctx.lineTo(760, 668);
  ctx.lineTo(330, 668);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawPosterAndBoards(ctx, state) {
  panel(ctx, 452, 100, 110, 150, PAPER);
  label(ctx, 'SUNRISE', 507, 124, 19, VERMILION);
  label(ctx, 'KITE FAIR', 507, 146, 19, TEAL);
  drawKiteShape(ctx, 507, 182, 44, 56, PINK, GOLD, 'SUN');
  label(ctx, '07 · 19', 507, 228, 26, VERMILION);
  panel(ctx, 586, 100, 188, 138, '#fdf1d7');
  label(ctx, 'COMMISSIONS', 680, 120, 17, INDIGO);
  const rows = [['3', 'swallows', TEAL], ['1', 'dragon', VERMILION], ['4', 'carp', GOLD]];
  rows.forEach(([n, word, c], i) => {
    const ry = 150 + i * 30;
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(622, ry, 13, 0, Math.PI * 2); ctx.fill();
    label(ctx, n, 622, ry + 1, 18, '#ffffff');
    label(ctx, word, 700, ry, 19, INK, 'left');
  });
  panel(ctx, 452, 272, 110, 88, TEAL, INK);
  label(ctx, 'FAIR DAY', 507, 294, 17, '#ffffff');
  label(ctx, 'TODAY!', 507, 322, 24, '#ffe9a8');
  label(ctx, 'parade at star-mark', 507, 346, 11.5, '#ffffff');
  if (state.clues.includes('posterDate')) label(ctx, 'clue noted', 507, 262, 12, TEAL);
}

function drawPatternWall(ctx, state) {
  panel(ctx, 796, 94, 222, 308, '#f3e2c2');
  label(ctx, '12 KITE PATTERNS', 907, 112, 15, INDIGO);
  const cols = [VERMILION, TEAL, GOLD, PINK, INDIGO, '#7fb069'];
  PATTERNS.forEach((name, i) => {
    const cx = 837 + (i % 3) * 70;
    const cy = 152 + Math.floor(i / 3) * 70;
    const found = state.patterns.includes(i);
    roundRect(ctx, cx - 29, cy - 31, 58, 62, 8);
    ctx.fillStyle = found ? '#ffffff' : 'rgba(255,246,227,0.55)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = found ? TEAL : 'rgba(74,44,23,0.4)';
    ctx.stroke();
    drawKiteShape(ctx, cx, cy - 8, 32, 40, cols[i % 6], cols[(i + 2) % 6], found ? 'STAR' : null);
    label(ctx, name, cx, cy + 23, name.length > 7 ? 10.5 : 12, found ? INK : '#6e4f2a');
  });
}

function drawBuntingAndHangingKites(ctx, t) {
  const cols = [VERMILION, GOLD, TEAL, PINK, INDIGO];
  ctx.strokeStyle = 'rgba(74,44,23,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(410, 62);
  ctx.quadraticCurveTo(610, 88, 810, 62);
  ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const u = i / 12;
    const bx = 410 + u * 400;
    const by = 62 + Math.sin(u * Math.PI) * 17;
    ctx.fillStyle = cols[i % 5];
    ctx.beginPath();
    ctx.moveTo(bx - 13, by); ctx.lineTo(bx + 13, by); ctx.lineTo(bx, by + 24);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(74,44,23,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  const sway1 = Math.sin(t * 0.0011) * 0.06;
  const sway2 = Math.sin(t * 0.0013 + 2) * 0.06;
  ctx.save();
  ctx.translate(180, 60); ctx.rotate(sway1);
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.stroke();
  drawKiteShape(ctx, 0, 72, 74, 88, TEAL, PAPER, 'CRANE');
  ctx.restore();
  ctx.save();
  ctx.translate(355, 60); ctx.rotate(sway2);
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke();
  ctx.fillStyle = VERMILION;
  ctx.beginPath(); ctx.ellipse(0, 66, 26, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = GOLD;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(0, 44 + i * 24, 26 - i * 3, 9, 0, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-10, 40, 7, 0, Math.PI * 2); ctx.arc(10, 40, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-10, 40, 3, 0, Math.PI * 2); ctx.arc(10, 40, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(1049, 60);
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 26); ctx.stroke();
  const lg = ctx.createRadialGradient(-12, 52, 6, 0, 66, 48);
  lg.addColorStop(0, '#fff3c4'); lg.addColorStop(1, '#f4a259');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.ellipse(0, 66, 34, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(180,90,30,0.6)'; ctx.lineWidth = 1.6;
  for (const off of [-20, -10, 0, 10, 20]) {
    ctx.beginPath(); ctx.ellipse(0, 66, Math.max(4, 34 - Math.abs(off)), 42, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawGlyph(ctx, 'SUN', 0, 66, 15, VERMILION);
  ctx.restore();
}

// Hanging strings are drawn before the wall boards so they pass behind
// them: the commission board's 3 / 1 / 4 stays fully readable on the cover.
function drawDragonStrings(ctx, t) {
  const sway = Math.sin(t * 0.0009 + 1) * 4;
  ctx.save();
  ctx.strokeStyle = 'rgba(74,44,23,0.75)';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(694 + sway - 48, 308 - 35); ctx.lineTo(640, 66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(694 + sway + 56, 308 - 32); ctx.lineTo(788, 66); ctx.stroke();
  ctx.restore();
}

function drawDragonKite(ctx, t, state) {
  const sway = Math.sin(t * 0.0009 + 1) * 4;
  ctx.save();
  // Shrunk and lowered clear of the commission board (bottom edge y=238):
  // spike tips sit at about y=255, head stops short of the pattern wall.
  ctx.translate(694 + sway, 308);
  ctx.scale(0.8, 0.8);
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(-105, 2);
    ctx.quadraticCurveTo(-70, -40, -6, -36);
    ctx.quadraticCurveTo(64, -40, 108, -8);
    ctx.quadraticCurveTo(70, 20, 6, 16);
    ctx.quadraticCurveTo(-64, 22, -105, 2);
    ctx.closePath();
  };
  const bodyGrad = ctx.createLinearGradient(0, -42, 0, 22);
  bodyGrad.addColorStop(0, '#63c47c');
  bodyGrad.addColorStop(0.55, '#3f9e5f');
  bodyGrad.addColorStop(1, '#2a7a47');
  bodyPath();
  ctx.fillStyle = bodyGrad; ctx.fill();
  ctx.save();
  bodyPath();
  ctx.clip();
  // Segment arcs along the body, like a real centipede-dragon kite.
  ctx.strokeStyle = 'rgba(18,84,44,0.55)';
  ctx.lineWidth = 3;
  for (let sx = -84; sx <= 84; sx += 24) {
    ctx.beginPath();
    ctx.moveTo(sx, -42);
    ctx.quadraticCurveTo(sx + 9, -10, sx, 24);
    ctx.stroke();
  }
  // Rows of overlapping scale arcs between the segments.
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const sy = -30 + row * 15;
    ctx.strokeStyle = row % 2 ? 'rgba(214,245,200,0.5)' : 'rgba(18,84,44,0.45)';
    for (let sx = -96 + (row % 2) * 8; sx <= 96; sx += 16) {
      ctx.beginPath();
      ctx.arc(sx, sy, 8.5, Math.PI * 0.08, Math.PI * 0.92);
      ctx.stroke();
    }
  }
  ctx.restore();
  bodyPath();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = GOLD;
  for (let i = 0; i < 7; i++) {
    const sx = -78 + i * 26;
    ctx.beginPath();
    ctx.moveTo(sx, -42 + Math.abs(i - 3) * 3);
    ctx.lineTo(sx + 11, -66 + Math.abs(i - 3) * 3);
    ctx.lineTo(sx + 22, -42 + Math.abs(i - 3) * 3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#fff6e3';
  ctx.beginPath(); ctx.ellipse(6, 6, 66, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(180,120,40,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-48 + i * 20, -2); ctx.lineTo(-44 + i * 20, 14); ctx.stroke(); }
  ctx.fillStyle = VERMILION;
  ctx.beginPath(); ctx.arc(88, -18, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(96, -26, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(98, -26, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(80, -40); ctx.quadraticCurveTo(66, -62, 48, -60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(96, -40); ctx.quadraticCurveTo(92, -64, 76, -68); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(96, -4); ctx.quadraticCurveTo(108, 2, 116, -4); ctx.stroke();
  const tailGlyphs = ['SUN', 'WAVE', 'CRANE', 'STAR'];
  const tailCols = [GOLD, TEAL, PINK, INDIGO];
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-100, 10);
  ctx.quadraticCurveTo(-128, 56, -112, 104);
  ctx.stroke();
  tailGlyphs.forEach((g, i) => {
    const tx = -112 - Math.sin(i * 1.2) * 6;
    const ty = 32 + i * 25;
    ctx.fillStyle = tailCols[i];
    ctx.beginPath();
    ctx.moveTo(tx - 17, ty - 13); ctx.lineTo(tx + 17, ty - 13);
    ctx.lineTo(tx + 17, ty + 14); ctx.lineTo(tx, ty + 6); ctx.lineTo(tx - 17, ty + 14);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    drawGlyph(ctx, g, tx, ty, 9.5, '#ffffff');
  });
  if (state.crankFitted) {
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(120, 34); ctx.lineTo(146, 34); ctx.lineTo(146, 56); ctx.stroke();
  }
  ctx.restore();
}

function drawShelfUnit(ctx, state) {
  softShadow(ctx, 615, 552, 190, 14);
  ctx.fillStyle = '#9c6633';
  roundRect(ctx, 440, 372, 340, 172, 8); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#b57a40';
  ctx.fillRect(448, 380, 324, 62);
  ctx.fillRect(448, 452, 324, 84);
  woodGrain(ctx, 448, 380, 324, 62, 3, 'rgba(90,50,20,0.22)');
  woodGrain(ctx, 448, 452, 324, 84, 4, 'rgba(90,50,20,0.22)');
  ctx.strokeStyle = 'rgba(74,44,23,0.5)'; ctx.lineWidth = 2;
  ctx.strokeRect(448, 380, 324, 62);
  const spoolCols = [VERMILION, GOLD, TEAL, INDIGO, PINK];
  spoolCols.forEach((c, i) => {
    const sx = 478 + i * 27;
    ctx.fillStyle = '#e8dcc3';
    roundRect(ctx, sx - 10, 392, 20, 42, 4); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = c;
    ctx.fillRect(sx - 10, 402, 20, 22);
  });
  if (!state.taken.includes('twine')) drawToolIcon(ctx, 'twine', 649, 414, 30);
  ctx.fillStyle = 'rgba(200,235,245,0.55)';
  roundRect(ctx, 706, 386, 54, 56, 10); ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  const marbleCols = [TEAL, PINK, GOLD, INDIGO, VERMILION, '#7fb069'];
  marbleCols.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(720 + (i % 3) * 15, 424 - Math.floor(i / 3) * 15, 7.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(700, 378, 66, 10);
  roundRect(ctx, 612, 470, 150, 66, 6);
  ctx.fillStyle = state.drawerOpen ? '#7c4f24' : '#a9713f';
  ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  label(ctx, 'PATTERN LEDGER', 687, 492, 14, '#ffe9a8');
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(687, 516, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  roundRect(ctx, 456, 462, 140, 74, 6);
  ctx.fillStyle = '#a9713f'; ctx.fill(); ctx.stroke();
  label(ctx, 'PAPER & GLUE', 526, 486, 14, '#ffe9a8');
  label(ctx, 'spare sheets', 562, 512, 11.5, '#fff6e3');
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(440, 536, 340, 10);
}

function drawCabinetAndChest(ctx, state) {
  softShadow(ctx, 907, 646, 130, 13);
  softShadow(ctx, 896, 640, 92, 11);
  ctx.fillStyle = '#9c6633';
  roundRect(ctx, 798, 402, 214, 96, 8); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#b57a40';
  ctx.fillRect(806, 410, 198, 80);
  ctx.strokeStyle = 'rgba(74,44,23,0.5)'; ctx.lineWidth = 2;
  ctx.strokeRect(806, 410, 198, 80);
  ctx.fillStyle = '#c98f4e';
  ctx.beginPath();
  ctx.moveTo(816, 448); ctx.lineTo(892, 448); ctx.lineTo(880, 488); ctx.lineTo(828, 488);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(74,44,23,0.55)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(820 + i * 4, 458 + i * 8); ctx.lineTo(888 - i * 4, 458 + i * 8); ctx.stroke();
  }
  if (!state.taken.includes('ribbons')) drawToolIcon(ctx, 'ribbons', 854, 434, 26);
  roundRect(ctx, 914, 424, 92, 62, 8);
  ctx.fillStyle = TEAL; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#0f5f58';
  ctx.fillRect(914, 424, 92, 16);
  label(ctx, 'TOOLS', 960, 462, 15, '#ffffff');
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(960, 424, 16, Math.PI, 0); ctx.stroke();
  roundRect(ctx, 812, 516, 168, 118, 10);
  const chestGrad = ctx.createLinearGradient(812, 516, 812, 634);
  chestGrad.addColorStop(0, '#f0663a');
  chestGrad.addColorStop(1, '#c2431f');
  ctx.fillStyle = chestGrad; ctx.fill();
  ctx.lineWidth = 3.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,246,227,0.9)';
  ctx.fillRect(812, 552, 168, 10);
  if (state.chestOpen) {
    ctx.fillStyle = '#7c2d12';
    roundRect(ctx, 826, 528, 140, 34, 8); ctx.fill();
    label(ctx, 'OPEN', 896, 598, 20, '#ffe9a8');
    [VERMILION, GOLD, TEAL, INDIGO].forEach((c, i) => {
      ctx.fillStyle = c;
      roundRect(ctx, 842 + i * 30, 532, 24, 26, 4); ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    });
  } else {
    label(ctx, 'PAINT CHEST', 896, 542, 16, '#ffe9a8');
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, 848 + i * 36, 574, 30, 38, 6);
      ctx.fillStyle = PAPER; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      label(ctx, '?', 863 + i * 36, 594, 22, INK);
    }
  }
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(896, 562, 8, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
}

function drawWorkbench(ctx, state) {
  softShadow(ctx, 350, 662, 310, 14);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(64, 574, 560, 18);
  ctx.fillRect(84, 592, 26, 70);
  ctx.fillRect(578, 592, 26, 70);
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(64, 556, 560, 20);
  woodGrain(ctx, 64, 556, 560, 20, 2, 'rgba(70,38,14,0.4)');
  woodGrain(ctx, 64, 574, 560, 18, 1, 'rgba(50,28,10,0.4)');
  ctx.lineWidth = 3; ctx.strokeStyle = INK;
  ctx.strokeRect(64, 556, 560, 20);
  const potCols = [VERMILION, GOLD, TEAL, INDIGO, PINK, '#7fb069', '#f4845f', '#4cc9f0', '#9b5de5'];
  potCols.forEach((c, i) => {
    const px = 112 + i * 23;
    ctx.fillStyle = '#fff6e3';
    roundRect(ctx, px - 10, 524, 20, 34, 4); ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(px, 526, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(px - 10, 540, 20, 8);
  });
  label(ctx, '9 PAINTS', 196, 508, 13, 'rgba(74,44,23,0.8)');
  if (!state.taken.includes('knife')) drawToolIcon(ctx, 'knife', 362, 540, 30);
  softShadow(ctx, 478, 568, 62, 7);
  softShadow(ctx, 579, 560, 30, 6);
  ctx.save();
  ctx.translate(478, 534); ctx.rotate(-0.04);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-52, -34, 104, 68);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-52, -34, 104, 68);
  drawKiteShape(ctx, 0, 0, 52, 62, GOLD, VERMILION, 'SUN');
  ctx.restore();
  ctx.fillStyle = '#f2e3c6';
  roundRect(ctx, 556, 520, 46, 38, 8); ctx.fill();
  ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#e9d8a6';
  ctx.beginPath(); ctx.ellipse(579, 522, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'GLUE', 579, 544, 12, INK);
  if (!state.taken.includes('brush')) drawToolIcon(ctx, 'brush', 292, 540, 26);
  softShadow(ctx, 56, 652, 36, 8);
  ctx.fillStyle = '#7c4f24';
  for (let i = 0; i < 5; i++) ctx.fillRect(40 + i * 7, 452 + (i % 2) * 8, 5, 196);
  ctx.strokeStyle = 'rgba(74,44,23,0.6)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) ctx.strokeRect(40 + i * 7, 452 + (i % 2) * 8, 5, 196);
  label(ctx, 'BAMBOO', 56, 440, 11, 'rgba(74,44,23,0.75)');
  ctx.fillStyle = TEAL;
  ctx.beginPath();
  ctx.moveTo(368, 448); ctx.lineTo(420, 448); ctx.lineTo(408, 492); ctx.lineTo(380, 492);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  drawCraneIcon(ctx, 394, 414, 20, PINK);
  drawCraneIcon(ctx, 372, 428, 15, GOLD);
  drawCraneIcon(ctx, 416, 430, 15, TEAL);
  ctx.strokeStyle = '#3f7d4e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(394, 448); ctx.lineTo(394, 426); ctx.stroke();
}

function drawDoorWithThreeLocks(ctx, state, t) {
  const x = 1042, y = 104, w = 196, h = 456;
  softShadow(ctx, x + w / 2, y + h + 10, w * 0.58, 13);
  roundRect(ctx, x - 12, y - 12, w + 24, h + 24, 16);
  ctx.fillStyle = '#7c4f24'; ctx.fill();
  ctx.lineWidth = 3.4; ctx.strokeStyle = INK; ctx.stroke();
  if (state.escaped) {
    const glow = ctx.createLinearGradient(x, y, x + w, y + h);
    glow.addColorStop(0, '#fff3c4');
    glow.addColorStop(0.55, '#bde6fb');
    glow.addColorStop(1, '#8fce7e');
    roundRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = glow; ctx.fill();
    ctx.save();
    roundRect(ctx, x, y, w, h, 10); ctx.clip();
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath(); ctx.arc(x + 140, y + 90, 34, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      drawKiteShape(ctx, x + 34 + (i % 3) * 62, y + 170 + Math.floor(i / 3) * 110 + Math.sin(t * 0.001 + i) * 6,
        40, 52, [VERMILION, TEAL, PINK, GOLD, INDIGO, '#7fb069'][i], PAPER, null);
    }
    ctx.fillStyle = '#6db85f';
    ctx.fillRect(x, y + h - 70, w, 70);
    ctx.restore();
    ctx.save();
    ctx.translate(x + 6, y);
    ctx.transform(0.34, 0, 0, 1, 0, 0);
    roundRect(ctx, 0, 0, w, h, 10);
    ctx.fillStyle = '#147d74'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
    label(ctx, 'OPEN!', x + w / 2 + 24, y + 44, 30, VERMILION);
    return;
  }
  const doorGrad = ctx.createLinearGradient(x, y, x + w, y);
  doorGrad.addColorStop(0, '#1b968a');
  doorGrad.addColorStop(0.5, '#147d74');
  doorGrad.addColorStop(1, '#0f5f58');
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = doorGrad; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,227,0.35)'; ctx.lineWidth = 3;
  roundRect(ctx, x + 18, y + 20, w - 36, 150, 10); ctx.stroke();
  roundRect(ctx, x + 18, y + 300, w - 36, 128, 10); ctx.stroke();
  drawKiteShape(ctx, x + w / 2, y + 92, 74, 96, GOLD, VERMILION, 'SUN');
  label(ctx, 'PARADE DOOR', x + w / 2, y + 158, 16, '#ffe9a8');
  ctx.strokeStyle = '#c0c6ce'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 214);
  ctx.quadraticCurveTo(x + 58, y + 256, x + 102, y + 226);
  ctx.stroke();
  drawPadlock(ctx, x + 56, y + 252, 38, state.locks.padlock);
  label(ctx, state.locks.padlock ? 'OPEN' : 'PADLOCK', x + 58, y + 312, 14.5, '#ffffff');
  roundRect(ctx, x + 104, y + 182, 80, 112, 10);
  ctx.fillStyle = '#22303c'; ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  roundRect(ctx, x + 112, y + 192, 64, 28, 5);
  ctx.fillStyle = state.tokenIn ? '#b8f7c9' : '#3c4a56'; ctx.fill();
  label(ctx, state.locks.keypad ? 'OPEN' : (state.tokenIn ? 'CODE?' : '····'), x + 144, y + 207, 14,
    state.tokenIn || state.locks.keypad ? '#14532d' : '#9fb3c8');
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = '#e8eef4';
      ctx.beginPath();
      ctx.arc(x + 124 + c * 20, y + 240 + r * 19, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  label(ctx, state.locks.keypad ? 'OPEN' : 'KEYPAD', x + 144, y + 312, 14.5, '#ffffff');
  roundRect(ctx, x + 16, y + 330, 164, 76, 12);
  ctx.fillStyle = '#5b3a1e'; ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  const dialGlyphs = state.dial;
  const dialCols = [GOLD, TEAL, PINK, INDIGO];
  dialGlyphs.forEach((g, i) => {
    const cx = x + 42 + i * 38;
    ctx.fillStyle = PAPER;
    ctx.beginPath(); ctx.arc(cx, y + 362, 18, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    drawGlyph(ctx, g, cx, y + 362, 11.5, dialCols[i]);
  });
  label(ctx, state.locks.dial ? 'GLYPH DIAL OPEN' : 'GLYPH DIAL', x + w / 2, y + 394, 14.5, '#ffe9a8');
  // Numbered badges last, pinned over each lock's corner.
  lockBadge(ctx, x + 28, y + 200, 1, state.locks.padlock);
  lockBadge(ctx, x + 106, y + 188, 2, state.locks.keypad);
  lockBadge(ctx, x + 10, y + 340, 3, state.locks.dial);
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x + 168, y + 420, 13, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x + 168, y + 420, 4.5, 0, Math.PI * 2); ctx.fill();
}

function drawMakerAndCat(ctx, t, state) {
  ctx.save();
  ctx.translate(580, 612);
  ctx.fillStyle = '#b23a48';
  ctx.beginPath(); ctx.ellipse(0, 0, 170, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d95d6a';
  ctx.beginPath(); ctx.ellipse(0, 0, 132, 25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.ellipse(0, 0, 88, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 170, 34, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  const bob = Math.sin(t * 0.0016) * 2.5;
  ctx.save();
  // Standing at the workbench, clear of the shelf drawers: the
  // PATTERN LEDGER and PAPER & GLUE labels stay fully readable.
  ctx.translate(445, 458 + bob);
  softShadow(ctx, 0, 194 - bob, 56, 11);
  ctx.fillStyle = INDIGO;
  ctx.beginPath();
  ctx.moveTo(-34, 192); ctx.lineTo(-26, 74); ctx.lineTo(26, 74); ctx.lineTo(34, 192);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = VERMILION;
  ctx.beginPath();
  ctx.moveTo(-30, 84); ctx.quadraticCurveTo(0, 58, 30, 84);
  ctx.lineTo(26, 128); ctx.quadraticCurveTo(0, 142, -26, 128);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.fillRect(-27, 122, 54, 9);
  ctx.strokeStyle = '#f2c094'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-24, 92); ctx.quadraticCurveTo(-58, 122, -44, 152); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, 92); ctx.quadraticCurveTo(56, 116, 48, 140); ctx.stroke();
  drawToolIcon(ctx, 'twine', 50, 148, 20);
  ctx.fillStyle = '#f2c094';
  ctx.beginPath(); ctx.arc(0, 34, 27, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath(); ctx.arc(0, 22, 28, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 2, 13, 0, Math.PI * 2); ctx.fill();
  drawCraneIcon(ctx, 16, 0, 11, PINK);
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-9, 36, 2.8, 0, Math.PI * 2); ctx.arc(9, 36, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, 44, 9, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = 'rgba(239,71,111,0.45)';
  ctx.beginPath(); ctx.arc(-17, 45, 6, 0, Math.PI * 2); ctx.arc(17, 45, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(1008, 618);
  softShadow(ctx, 0, 38, 62, 10);
  ctx.fillStyle = TEAL;
  ctx.beginPath(); ctx.ellipse(0, 22, 56, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#f4a259';
  ctx.beginPath(); ctx.ellipse(-4, 8, 42, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(34, -6, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, -20); ctx.lineTo(24, -36); ctx.lineTo(34, -22);
  ctx.moveTo(38, -22); ctx.lineTo(48, -36); ctx.lineTo(50, -18);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c96f2e'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-30 + i * 18, -8); ctx.lineTo(-26 + i * 18, 10); ctx.stroke();
  }
  const tailWave = Math.sin(t * 0.0022) * 8;
  ctx.strokeStyle = '#f4a259'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, 14);
  ctx.quadraticCurveTo(-70, 6, -66, -22 + tailWave);
  ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(28, -8, 5, 0.2, Math.PI - 0.4); ctx.stroke();
  ctx.beginPath(); ctx.arc(42, -8, 5, 0.2, Math.PI - 0.4); ctx.stroke();
  ctx.restore();
  label(ctx, 'MISO', 1008, 652, 12, 'rgba(74,44,23,0.85)');
}

function drawHiddenCranes(ctx, state, t) {
  CRANES.forEach(([cx, cy], i) => {
    if (state.cranes.includes(i)) return;
    const bob = Math.sin(t * 0.002 + i * 1.3) * 2;
    ctx.save();
    ctx.globalAlpha = 0.95;
    drawCraneIcon(ctx, cx, cy + bob, 13, '#ffffff');
    ctx.restore();
  });
}

function drawDustMotes(ctx, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,240,200,0.55)';
  for (let i = 0; i < 34; i++) {
    const x = 120 + ((i * 197 + t * 0.008 * (1 + (i % 3))) % 900);
    const y = 110 + ((i * 131 + Math.sin(t * 0.0006 + i) * 16) % 480);
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHotspotHints(ctx, state, t) {
  if (state.difficulty !== 'relaxed') return;
  ctx.save();
  HOTSPOTS.forEach((h, i) => {
    const pulse = 0.35 + 0.3 * Math.sin(t * 0.003 + i * 0.9);
    ctx.globalAlpha = Math.max(0.12, pulse);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(h.x + h.w - 8, h.y + 10, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

export function drawRoom(ctx, state, t) {
  drawWallsAndFloor(ctx);
  drawWindow(ctx, t);
  drawDragonStrings(ctx, t);
  drawPosterAndBoards(ctx, state);
  drawPatternWall(ctx, state);
  drawBuntingAndHangingKites(ctx, t);
  drawShelfUnit(ctx, state);
  drawCabinetAndChest(ctx, state);
  drawDoorWithThreeLocks(ctx, state, t);
  drawDragonKite(ctx, t, state);
  drawWorkbench(ctx, state);
  drawMakerAndCat(ctx, t, state);
  drawHiddenCranes(ctx, state, t);
  drawDustMotes(ctx, t);
  drawHotspotHints(ctx, state, t);
  const focus = HOTSPOTS.find((h) => h.id === state.focusId) ||
    HOTSPOTS.find((h) => h.id === state.hoverId);
  if (focus && !state.modal) {
    ctx.save();
    roundRect(ctx, focus.x - 3, focus.y - 3, focus.w + 6, focus.h + 6, 12);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(228,87,46,0.9)';
    ctx.setLineDash([9, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    const tw = Math.max(120, focus.label.length * 9.5 + 24);
    const tx = Math.min(1272 - tw, Math.max(8, focus.x + focus.w / 2 - tw / 2));
    const ty = Math.max(60, focus.y - 36);
    panel(ctx, tx, ty, tw, 30, INK, INK);
    label(ctx, focus.label, tx + tw / 2, ty + 16, 16, '#ffe9a8');
    ctx.restore();
  }
}
