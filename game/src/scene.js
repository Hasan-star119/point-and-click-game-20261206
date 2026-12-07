// Momo and the Firefly Jar — the painted garden, drawn in code.
// Everything on screen is canvas: the dusk sky, the tree, the bush, the
// lantern, the shed, Momo herself, the dialogue panel and the inventory
// strip. No image file is loaded, so the game plays with no network at all.

import { mulberry32 } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

// Hotspots the player can click, in scene coordinates. The shed door and the
// lantern are rectangles; the bush and Momo are circles.
export const HOTSPOTS = {
  bush: { kind: 'circle', x: 400, y: 520, r: 82, label: 'Firefly Bush' },
  lantern: { kind: 'rect', x: 772, y: 368, w: 106, h: 244, label: 'Old Lantern' },
  shed: { kind: 'rect', x: 990, y: 408, w: 156, h: 192, label: 'Garden Shed' },
  momo: { kind: 'circle', x: 600, y: 500, r: 92, label: 'Momo' },
};

// The two inventory slots, drawn in the strip at the bottom.
export const SLOTS = [
  { id: 'firefly', x: 496, y: 706, w: 76, h: 72 },
  { id: 'key', x: 592, y: 706, w: 76, h: 72 },
];

// Which point the mouse is over: a hotspot id, an inventory item id, or null.
export function pick(x, y) {
  for (const slot of SLOTS) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      return { kind: 'item', id: slot.id };
    }
  }
  for (const [id, h] of Object.entries(HOTSPOTS)) {
    if (h.kind === 'circle') {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return { kind: 'hotspot', id };
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return { kind: 'hotspot', id };
    }
  }
  return { kind: 'none', id: null };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function blob(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines.slice(0, 3);
}

// A soft glowing dot, drawn additively so fireflies and the lantern feel
// like light rather than paint.
function glowDot(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawScene(ctx, state, opts) {
  const t = opts.t ?? 0;
  const hover = opts.hover ?? null;
  const rng = mulberry32(20261206);

  // ---- dusk sky ----
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#1c2350');
  sky.addColorStop(0.55, '#4b3a72');
  sky.addColorStop(0.85, '#a35d6e');
  sky.addColorStop(1, '#e08a5a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 560);

  // Stars, fixed by the seed so every frame matches.
  for (let i = 0; i < 90; i += 1) {
    const sx = rng() * VIEW_W;
    const sy = rng() * 330;
    const sr = 0.6 + rng() * 1.4;
    ctx.fillStyle = `rgba(255,255,240,${0.35 + rng() * 0.55})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moon, low over the wall, with a soft halo.
  glowDot(ctx, 1080, 120, 130, 'rgba(255,240,200,0.28)');
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(1080, 120, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210,190,160,0.5)';
  ctx.beginPath();
  ctx.arc(1066, 108, 9, 0, Math.PI * 2);
  ctx.arc(1096, 134, 12, 0, Math.PI * 2);
  ctx.arc(1088, 102, 6, 0, Math.PI * 2);
  ctx.fill();

  // ---- distant hills and the garden wall ----
  ctx.fillStyle = '#3a2f5e';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(320, 430, 640, 520);
  ctx.quadraticCurveTo(960, 600, 1280, 470);
  ctx.lineTo(1280, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#54406b';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(420, 480, 820, 540);
  ctx.quadraticCurveTo(1080, 580, 1280, 520);
  ctx.lineTo(1280, 560);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#6d5a7d';
  ctx.fillRect(0, 520, VIEW_W, 42);
  ctx.fillStyle = '#7d6a8d';
  for (let x = 0; x < VIEW_W; x += 64) ctx.fillRect(x, 520, 58, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, 556, VIEW_W, 6);

  // ---- grass ----
  const grass = ctx.createLinearGradient(0, 560, 0, VIEW_H);
  grass.addColorStop(0, '#3d6b3a');
  grass.addColorStop(1, '#1e4426');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 560, VIEW_W, 240);
  // Painted grass strokes, fixed by the same seed.
  for (let i = 0; i < 260; i += 1) {
    const gx = rng() * VIEW_W;
    const gy = 566 + rng() * 120;
    ctx.strokeStyle = rng() > 0.5 ? 'rgba(120,180,90,0.35)' : 'rgba(30,80,40,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 3, gy - 7 - rng() * 6);
    ctx.stroke();
  }
  // A few wildflowers near the path.
  const flowerColors = ['#e8a2c0', '#f2d06b', '#c9b8f0', '#f0f0f0'];
  for (let i = 0; i < 26; i += 1) {
    const fx = rng() * VIEW_W;
    const fy = 580 + rng() * 100;
    ctx.fillStyle = flowerColors[i % flowerColors.length];
    ctx.beginPath();
    ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- stone path ----
  ctx.fillStyle = '#8d8578';
  ctx.beginPath();
  ctx.moveTo(560, 800);
  ctx.lineTo(600, 580);
  ctx.quadraticCurveTo(640, 560, 680, 580);
  ctx.lineTo(720, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a89f8d';
  for (let i = 0; i < 7; i += 1) {
    const py = 600 + i * 28;
    const pw = 26 + i * 8;
    blob(ctx, 640, py, pw, 9, i % 2 === 0 ? '#9d9484' : '#8d8578');
  }

  // ---- the big tree, left ----
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.moveTo(88, 560);
  ctx.quadraticCurveTo(70, 420, 96, 330);
  ctx.quadraticCurveTo(110, 300, 128, 330);
  ctx.quadraticCurveTo(150, 430, 138, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.moveTo(104, 400);
  ctx.quadraticCurveTo(60, 360, 40, 330);
  ctx.quadraticCurveTo(80, 340, 110, 380);
  ctx.closePath();
  ctx.fill();
  const leafColors = ['#2f5d33', '#3a6b35', '#274d2c', '#43703a'];
  for (let i = 0; i < 26; i += 1) {
    const lx = 40 + rng() * 260;
    const ly = 120 + rng() * 210;
    blob(ctx, lx, ly, 34 + rng() * 30, 26 + rng() * 22, leafColors[i % leafColors.length]);
  }

  // ---- the firefly bush ----
  const bushColors = ['#2a4d2a', '#356b32', '#1f3d22'];
  for (let i = 0; i < 18; i += 1) {
    const bx = 330 + rng() * 150;
    const by = 470 + rng() * 90;
    blob(ctx, bx, by, 30 + rng() * 26, 22 + rng() * 20, bushColors[i % bushColors.length]);
  }
  // Fireflies drift around the bush; in a staged shot they freeze at t.
  const flies = state.hasFirefly ? 4 : 5;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < flies; i += 1) {
    const fx = 400 + Math.sin(t * 0.7 + i * 1.7) * 52 + Math.sin(t * 1.9 + i) * 12;
    const fy = 515 + Math.cos(t * 0.9 + i * 2.3) * 34;
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.3);
    glowDot(ctx, fx, fy, 14 * pulse + 6, `rgba(190,255,140,${0.5 * pulse})`);
    ctx.fillStyle = '#eaffb0';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ---- the garden shed, right ----
  ctx.fillStyle = '#5a3d28';
  ctx.fillRect(960, 300, 280, 300);
  ctx.fillStyle = '#6b4a30';
  for (let x = 968; x < 1240; x += 26) ctx.fillRect(x, 300, 3, 300);
  ctx.fillStyle = '#4a2f1e';
  ctx.beginPath();
  ctx.moveTo(940, 308);
  ctx.lineTo(1100, 210);
  ctx.lineTo(1260, 308);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3c2617';
  ctx.fillRect(940, 300, 320, 12);
  // Round window, warm when the shed is open.
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath();
  ctx.arc(1170, 360, 26, 0, Math.PI * 2);
  ctx.fill();
  if (state.shedOpen) {
    glowDot(ctx, 1170, 360, 44, 'rgba(255,190,90,0.7)');
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(1170, 360, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1170, 334);
  ctx.lineTo(1170, 386);
  ctx.moveTo(1144, 360);
  ctx.lineTo(1196, 360);
  ctx.stroke();
  // The door: shut and locked, or open with warm light spilling out.
  if (state.shedOpen) {
    ctx.fillStyle = '#1c1208';
    ctx.fillRect(1024, 408, 122, 192);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glowDot(ctx, 1085, 500, 150, 'rgba(255,180,80,0.5)');
    ctx.restore();
    ctx.fillStyle = 'rgba(255,200,110,0.28)';
    ctx.beginPath();
    ctx.moveTo(1024, 600);
    ctx.lineTo(1146, 600);
    ctx.lineTo(1210, 690);
    ctx.lineTo(960, 690);
    ctx.closePath();
    ctx.fill();
    // The open door, swung back.
    ctx.fillStyle = '#4a2f1e';
    ctx.fillRect(1146, 408, 26, 192);
  } else {
    ctx.fillStyle = '#7a5233';
    ctx.fillRect(1024, 408, 122, 192);
    ctx.fillStyle = '#8a5f3c';
    for (let x = 1032; x < 1146; x += 24) ctx.fillRect(x, 408, 3, 192);
    ctx.fillStyle = '#3c2617';
    ctx.fillRect(1024, 408, 122, 8);
    ctx.fillRect(1024, 592, 122, 8);
    // The brass lock.
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(1085, 505, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6d1f';
    ctx.fillRect(1080, 505, 10, 14);
  }
  // The hook beside the door — the key hangs here once the lantern is lit.
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1000, 440, 8, Math.PI * 0.15, Math.PI * 1.1);
  ctx.stroke();
  if (state.lanternLit && !state.hasKey) {
    drawKeyIcon(ctx, 1000, 452, 1);
  }

  // ---- the old lantern, on its iron post ----
  ctx.fillStyle = '#23232c';
  ctx.fillRect(818, 470, 14, 130);
  ctx.fillStyle = '#2e2e38';
  ctx.beginPath();
  ctx.moveTo(800, 470);
  ctx.lineTo(850, 470);
  ctx.lineTo(842, 452);
  ctx.lineTo(808, 452);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#23232c';
  ctx.fillRect(806, 368, 38, 10);
  ctx.fillRect(806, 452, 38, 8);
  // The glass: dark while unlit, warm and glowing once lit.
  if (state.lanternLit) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glowDot(ctx, 825, 410, 170, 'rgba(255,190,90,0.55)');
    glowDot(ctx, 825, 410, 70, 'rgba(255,220,140,0.8)');
    ctx.restore();
    ctx.fillStyle = 'rgba(255,205,110,0.25)';
    ctx.beginPath();
    ctx.moveTo(790, 600);
    ctx.lineTo(860, 600);
    ctx.lineTo(920, 700);
    ctx.lineTo(730, 700);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = state.lanternLit ? '#ffe6a3' : '#3a3f4a';
  ctx.fillRect(812, 378, 26, 74);
  ctx.strokeStyle = '#1a1a20';
  ctx.lineWidth = 3;
  ctx.strokeRect(812, 378, 26, 74);
  ctx.beginPath();
  ctx.moveTo(812, 403);
  ctx.lineTo(838, 403);
  ctx.moveTo(812, 428);
  ctx.lineTo(838, 428);
  ctx.stroke();

  // ---- Momo, the lantern keeper ----
  drawMomo(ctx, state, t);

  // ---- rising fireflies once the shed is open ----
  if (state.shedOpen) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i += 1) {
      const rx = 1020 + ((i * 137) % 220);
      const ry = 560 - ((t * 22 + i * 47) % 260);
      glowDot(ctx, rx, ry, 12, 'rgba(200,255,150,0.55)');
      ctx.fillStyle = '#eaffb0';
      ctx.beginPath();
      ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- hotspot glow and labels ----
  for (const [id, h] of Object.entries(HOTSPOTS)) {
    const isHover = hover === id;
    // Bright enough to read at a glance: the bounty asks for hotspots that
    // look usable, and the first version's rings were barely visible.
    const breathe = 0.30 + 0.12 * Math.sin(t * 1.6);
    const cx = h.kind === 'circle' ? h.x : h.x + h.w / 2;
    const cy = h.kind === 'circle' ? h.y : h.y + h.h / 2;
    const rr = h.kind === 'circle' ? h.r : 78;
    ctx.save();
    ctx.strokeStyle = isHover ? 'rgba(255,220,130,0.95)' : `rgba(255,220,130,${breathe})`;
    ctx.lineWidth = isHover ? 4 : 2.5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    if (isHover) {
      ctx.font = '600 17px Georgia, serif';
      const label = h.label;
      const lw = ctx.measureText(label).width + 22;
      const lx = Math.max(8, Math.min(VIEW_W - lw - 8, cx - lw / 2));
      const ly = cy - rr - 44;
      ctx.fillStyle = 'rgba(20,16,40,0.92)';
      roundRect(ctx, lx, ly, lw, 32, 8);
      ctx.fill();
      ctx.strokeStyle = '#d9b45b';
      ctx.lineWidth = 1.5;
      roundRect(ctx, lx, ly, lw, 32, 8);
      ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + lw / 2, ly + 17);
    }
  }

  // ---- dialogue panel ----
  ctx.fillStyle = 'rgba(18,14,38,0.92)';
  roundRect(ctx, 40, 596, 1200, 90, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9b45b';
  ctx.lineWidth = 2;
  roundRect(ctx, 40, 596, 1200, 90, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`${state.dialogue.speaker} —`, 64, 624);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, 1150);
  lines.forEach((line, i) => ctx.fillText(line, 64, 652 + i * 24));

  // ---- inventory strip ----
  ctx.fillStyle = 'rgba(18,14,38,0.92)';
  roundRect(ctx, 40, 696, 1200, 84, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9b45b';
  ctx.lineWidth = 2;
  roundRect(ctx, 40, 696, 1200, 84, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('Satchel', 64, 742);
  for (const slot of SLOTS) {
    const held = state.inventory.includes(slot.id);
    const selected = state.selected === slot.id;
    ctx.fillStyle = selected ? 'rgba(255,210,110,0.25)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd66e' : '#8a7a55';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.stroke();
    if (held) {
      if (slot.id === 'firefly') drawFireflyJarIcon(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2);
      if (slot.id === 'key') drawKeyIcon(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2, 1.4);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', slot.x + slot.w / 2, slot.y + slot.h / 2 + 5);
    }
  }
  ctx.fillStyle = '#cbbd97';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click an object, then click where to use it.', 700, 742);

  // ---- title ribbon, only for the opening shot ----
  if (opts.title) {
    ctx.fillStyle = 'rgba(18,14,38,0.82)';
    roundRect(ctx, 330, 36, 620, 92, 14);
    ctx.fill();
    ctx.strokeStyle = '#d9b45b';
    ctx.lineWidth = 2;
    roundRect(ctx, 330, 36, 620, 92, 14);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Momo and the Firefly Jar', 640, 78);
    ctx.fillStyle = '#e8d9b0';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('A tiny garden adventure — click the world to play', 640, 106);
  }

  // ---- ending banner ----
  if (state.ended) {
    ctx.fillStyle = 'rgba(18,14,38,0.78)';
    roundRect(ctx, 390, 220, 500, 130, 16);
    ctx.fill();
    ctx.strokeStyle = '#ffd66e';
    ctx.lineWidth = 3;
    roundRect(ctx, 390, 220, 500, 130, 16);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The End', 640, 278);
    ctx.fillStyle = '#f4ead2';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText("Momo's garden glows again.", 640, 312);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#cbbd97';
    ctx.fillText('Click anywhere to play again', 640, 336);
  }
}

// Momo: a small keeper in a teal hooded cloak, holding the glass jar she
// catches fireflies in. The jar glows once a firefly is inside.
function drawMomo(ctx, state, t) {
  const bob = Math.sin(t * 1.8) * 2;
  const x = 600;
  const feet = 600 + bob * 0.4;
  // Cloak.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(x - 42, feet);
  ctx.quadraticCurveTo(x - 52, feet - 90, x - 26, feet - 128);
  ctx.quadraticCurveTo(x, feet - 142, x + 26, feet - 128);
  ctx.quadraticCurveTo(x + 52, feet - 90, x + 42, feet);
  ctx.quadraticCurveTo(x, feet + 8, x - 42, feet);
  ctx.closePath();
  ctx.fill();
  // Cloak folds.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 18, feet - 120);
  ctx.quadraticCurveTo(x - 24, feet - 60, x - 20, feet - 6);
  ctx.moveTo(x + 18, feet - 120);
  ctx.quadraticCurveTo(x + 24, feet - 60, x + 20, feet - 6);
  ctx.stroke();
  // Hood and face.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.arc(x, feet - 148, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x, feet - 146, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#26221e';
  ctx.beginPath();
  ctx.arc(x - 6, feet - 148, 2.2, 0, Math.PI * 2);
  ctx.arc(x + 6, feet - 148, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a35d4a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, feet - 140, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.ellipse(x - 16, feet + 2, 12, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 16, feet + 2, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // The glass jar in her hand.
  const jx = x + 48;
  const jy = feet - 78;
  if (state.hasFirefly) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glowDot(ctx, jx, jy, 26, 'rgba(190,255,140,0.7)');
    ctx.restore();
  }
  ctx.fillStyle = state.hasFirefly ? 'rgba(220,255,170,0.85)' : 'rgba(200,220,230,0.35)';
  roundRect(ctx, jx - 11, jy - 15, 22, 30, 6);
  ctx.fill();
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 2;
  roundRect(ctx, jx - 11, jy - 15, 22, 30, 6);
  ctx.stroke();
  if (state.hasFirefly) {
    ctx.fillStyle = '#eaffb0';
    ctx.beginPath();
    ctx.arc(jx, jy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Her arm reaching to the jar.
  ctx.strokeStyle = '#2e6f6a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 22, feet - 96);
  ctx.lineTo(jx - 8, jy + 4);
  ctx.stroke();
}

function drawFireflyJarIcon(ctx, cx, cy) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glowDot(ctx, cx, cy, 24, 'rgba(190,255,140,0.7)');
  ctx.restore();
  ctx.fillStyle = 'rgba(220,255,170,0.9)';
  roundRect(ctx, cx - 13, cy - 17, 26, 34, 7);
  ctx.fill();
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 2;
  roundRect(ctx, cx - 13, cy - 17, 26, 34, 7);
  ctx.stroke();
  ctx.fillStyle = '#eaffb0';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawKeyIcon(ctx, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.rotate(-0.6);
  ctx.strokeStyle = '#d9b45b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-8, 0, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.lineTo(14, 0);
  ctx.moveTo(9, 0);
  ctx.lineTo(9, 6);
  ctx.moveTo(14, 0);
  ctx.lineTo(14, 6);
  ctx.stroke();
  ctx.restore();
}
