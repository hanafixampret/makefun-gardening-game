// render.js — semua gambar Kebun Ceria di atas satu canvas 1280x720.
// Tanah, tanaman per tahap tumbuh, kalender musim, toko benih, keranjang,
// dan kaleng penyiram yang mengikuti kursor saat alat siram aktif.

import { CROPS, CROP_ORDER, SEASONS, seasonOfDay, dayInSeason, isInSeason, cropStage, TOTAL_DAYS, GOAL_COINS } from './crops.js';
import { COLS, ROWS, MAX_ENERGY, CAN_CAPACITY, basketTotal, basketCount } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

const GARDEN = { x: 36, y: 122, w: 836, h: 500 };
const PLOT_GAP = 12;
export const SIDE = { x: 900, y: 122, w: 344, h: 500 };

export function plotRect(col, row) {
  const pw = (GARDEN.w - PLOT_GAP * (COLS - 1)) / COLS;
  const ph = (GARDEN.h - PLOT_GAP * (ROWS - 1)) / ROWS;
  return {
    x: GARDEN.x + col * (pw + PLOT_GAP),
    y: GARDEN.y + row * (ph + PLOT_GAP),
    w: pw,
    h: ph,
  };
}

export function plotAtPoint(x, y) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const rc = plotRect(c, r);
      if (x >= rc.x && x <= rc.x + rc.w && y >= rc.y && y <= rc.y + rc.h) return { col: c, row: r };
    }
  }
  return null;
}

export function seedRowRect(i) {
  return { x: SIDE.x + 12, y: 218 + i * 46, w: SIDE.w - 24, h: 40 };
}

export function buttonRects() {
  return {
    sell: { x: SIDE.x + 12, y: 470, w: 150, h: 40 },
    endDay: { x: SIDE.x + 174, y: 470, w: 158, h: 40 },
    pond: { x: SIDE.x + 12, y: 522, w: SIDE.w - 24, h: 44 },
    toolPlant: { x: SIDE.x + 12, y: 578, w: 76, h: 34 },
    toolWater: { x: SIDE.x + 96, y: 578, w: 76, h: 34 },
    toolHarvest: { x: SIDE.x + 180, y: 578, w: 76, h: 34 },
    toolShovel: { x: SIDE.x + 264, y: 578, w: 68, h: 34 },
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawWateringCan(ctx, x, y, scale, tilt = -0.4) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3d7ea6';
  rr(ctx, -16, -12, 32, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#2f6484';
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(30, -14);
  ctx.lineTo(30, -2);
  ctx.lineTo(14, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7ec8e8';
  ctx.beginPath();
  ctx.arc(30, -8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f6484';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-18, 0, 9, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(0, -16, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, cx, baseY, crop, stage, size) {
  const leaf = crop.leaf;
  const fruit = crop.color;
  ctx.strokeStyle = leaf;
  ctx.fillStyle = leaf;
  ctx.lineWidth = 3;
  if (stage === 0) {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx - 6, baseY - 14, cx - 14, baseY - 18);
    ctx.quadraticCurveTo(cx - 4, baseY - 8, cx, baseY);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + 6, baseY - 14, cx + 14, baseY - 18);
    ctx.quadraticCurveTo(cx + 4, baseY - 8, cx, baseY);
    ctx.fill();
  } else if (stage === 1) {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 26 * size);
    ctx.stroke();
    for (const dx of [-16, -6, 6, 16]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * size, baseY - 16 * size, 10 * size, 5 * size, dx * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 2) {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 34 * size);
    ctx.stroke();
    for (const [dx, dy] of [[-18, -22], [-8, -30], [8, -30], [18, -22], [0, -18]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * size, baseY + dy * size, 11 * size, 6 * size, dx * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff8d6';
    ctx.beginPath();
    ctx.arc(cx - 8 * size, baseY - 34 * size, 4, 0, Math.PI * 2);
    ctx.arc(cx + 8 * size, baseY - 34 * size, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 36 * size);
    ctx.stroke();
    for (const [dx, dy] of [[-20, -20], [-9, -30], [9, -30], [20, -20], [0, -16], [-14, -8], [14, -8]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * size, baseY + dy * size, 11 * size, 6 * size, dx * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = fruit;
    for (const [dx, dy, r] of [[-14, -12, 7], [10, -20, 7], [2, -6, 6], [-4, -28, 5]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * size, baseY + dy * size, r * size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(cx + dx * size - 2, baseY + dy * size - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fruit;
    }
  }
}

function drawPest(ctx, x, y) {
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4f2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 1.5);
  ctx.stroke();
  ctx.strokeStyle = '#5d4037';
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 10);
  ctx.lineTo(x - 7, y - 17);
  ctx.moveTo(x + 4, y - 10);
  ctx.lineTo(x + 7, y - 17);
  ctx.stroke();
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.arc(x - 7, y - 17, 2, 0, Math.PI * 2);
  ctx.arc(x + 7, y - 17, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlot(ctx, state, col, row, hover) {
  const rc = plotRect(col, row);
  const plot = state.plots[row * COLS + col];
  const wet = plot.moisture > 0;
  ctx.fillStyle = hover ? '#8a5a33' : wet ? '#6b4423' : '#7d5230';
  rr(ctx, rc.x, rc.y, rc.w, rc.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#5a3a1e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(rc.x + 8, rc.y + (rc.h / 3) * i);
    ctx.lineTo(rc.x + rc.w - 8, rc.y + (rc.h / 3) * i);
    ctx.stroke();
  }
  const cx = rc.x + rc.w / 2;
  const baseY = rc.y + rc.h - 22;
  if (plot.dead) {
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 10, baseY);
    ctx.lineTo(cx, baseY - 22);
    ctx.lineTo(cx + 10, baseY - 8);
    ctx.stroke();
    text(ctx, '✕ layu — sekop!', cx, rc.y + 16, 12, '#ffd9a0', 'center', true);
  } else if (plot.crop) {
    const crop = CROPS[plot.crop];
    const stage = cropStage(crop, plot.growth);
    drawPlant(ctx, cx, baseY, crop, stage, 1);
    text(ctx, crop.emoji + ' ' + crop.name, cx, rc.y + 14, 13, '#fff', 'center', true);
    if (stage >= 3) {
      ctx.fillStyle = '#ffe14d';
      rr(ctx, rc.x + rc.w - 52, rc.y + 26, 46, 18, 9);
      ctx.fill();
      text(ctx, 'PANEN!', rc.x + rc.w - 29, rc.y + 35, 11, '#7a4d00', 'center', true);
    } else {
      text(ctx, 'tumbuh ' + plot.growth + '/' + crop.growDays + ' hari', cx, rc.y + rc.h - 10, 11, '#ffe9c4', 'center');
    }
    if (plot.pest) drawPest(ctx, rc.x + rc.w - 18, rc.y + rc.h - 22);
  } else {
    text(ctx, '+ tanam', cx, rc.y + rc.h / 2, 14, 'rgba(255,233,196,0.75)', 'center', true);
  }
  if (wet && plot.crop) {
    ctx.fillStyle = '#6fc3e8';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(rc.x + rc.w - 12 - i * 9, rc.y + 12, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (plot.pest && plot.crop) {
    ctx.fillStyle = '#ff5a4d';
    rr(ctx, rc.x + 6, rc.y + 26, 62, 18, 9);
    ctx.fill();
    text(ctx, '🐌 HAMA!', rc.x + 37, rc.y + 35, 11, '#fff', 'center', true);
  }
}

function drawCalendar(ctx, state) {
  const x0 = 36, y0 = 80, bw = 26, bh = 26, gap = 3;
  text(ctx, 'KALENDER MUSIM', x0, y0 - 10, 12, '#5b7a3a', 'left', true);
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const season = seasonOfDay(d);
    const x = x0 + (d - 1) * (bw + gap);
    const isToday = d === state.day;
    const isPast = d < state.day;
    ctx.fillStyle = isToday ? '#2f6b2f' : season.color;
    rr(ctx, x, y0, bw, bh, 6);
    ctx.fill();
    if (isPast) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      rr(ctx, x, y0, bw, bh, 6);
      ctx.fill();
    }
    text(ctx, String(d), x + bw / 2, y0 + bh / 2 + 1, 12, isToday ? '#fff' : '#3a2c14', 'center', true);
  }
  const sx = x0 + TOTAL_DAYS * (bw + gap) + 14;
  SEASONS.forEach((s, i) => {
    const x = sx + i * 96;
    ctx.fillStyle = s.color;
    rr(ctx, x, y0 + 2, 14, 14, 4);
    ctx.fill();
    text(ctx, s.name, x + 20, y0 + 10, 12, '#4a5a2a', 'left', true);
  });
}

function drawSidePanel(ctx, state, hover) {
  ctx.fillStyle = '#fff8e6';
  rr(ctx, SIDE.x, SIDE.y, SIDE.w, SIDE.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9c48f';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '🌱 TOKO BENIH — klik untuk membeli', SIDE.x + 14, SIDE.y + 18, 13, '#6b4f1d', 'left', true);
  text(ctx, 'pilih benih: 1-5', SIDE.x + SIDE.w - 14, SIDE.y + 18, 11, '#8a7a4a', 'right');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const rc = seedRowRect(i);
    const selected = state.selectedSeed === id;
    ctx.fillStyle = selected ? '#dcefb8' : hover === 'seed:' + id ? '#f2ecd4' : '#fdf6dd';
    rr(ctx, rc.x, rc.y, rc.w, rc.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#5b8c3e' : '#e0d3a8';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    text(ctx, crop.emoji + ' ' + crop.name, rc.x + 10, rc.y + 12, 14, '#3a2c14', 'left', true);
    text(ctx, crop.growDays + ' hari · ' + (isInSeason(id, state.day) ? '★ musim!' : '—'), rc.x + 10, rc.y + 28, 11, '#7a6a3a', 'left');
    text(ctx, 'x' + state.seeds[id], rc.x + rc.w - 78, rc.y + 20, 14, '#3a2c14', 'center', true);
    ctx.fillStyle = '#5b8c3e';
    rr(ctx, rc.x + rc.w - 62, rc.y + 8, 54, 24, 6);
    ctx.fill();
    text(ctx, crop.seedCost + ' 🪙', rc.x + rc.w - 35, rc.y + 20, 12, '#fff', 'center', true);
  });
  const by = SIDE.y + 330;
  text(ctx, '🧺 KERANJANG PANEN', SIDE.x + 14, by, 13, '#6b4f1d', 'left', true);
  const items = CROP_ORDER.filter((id) => state.basket[id] > 0);
  const total = basketTotal(state);
  if (items.length === 0) {
    text(ctx, 'Masih kosong — panen dulu, lalu jual.', SIDE.x + 14, by + 22, 12, '#8a7a4a', 'left');
  } else {
    text(ctx, items.map((id) => CROPS[id].emoji + ' x' + state.basket[id]).join('  ') + '  =  ' + total + ' 🪙', SIDE.x + 14, by + 22, 13, '#3a2c14', 'left', true);
  }
  const b = buttonRects();
  ctx.fillStyle = total > 0 ? '#e8912d' : '#c9bd9a';
  rr(ctx, b.sell.x, b.sell.y, b.sell.w, b.sell.h, 8);
  ctx.fill();
  text(ctx, '💰 JUAL PANEN', b.sell.x + b.sell.w / 2, b.sell.y + 20, 13, '#fff', 'center', true);
  ctx.fillStyle = '#2f6b2f';
  rr(ctx, b.endDay.x, b.endDay.y, b.endDay.w, b.endDay.h, 8);
  ctx.fill();
  text(ctx, '🌙 AKHIRI HARI ⏎', b.endDay.x + b.endDay.w / 2, b.endDay.y + 20, 13, '#fff', 'center', true);
  ctx.fillStyle = '#7ec8e8';
  rr(ctx, b.pond.x, b.pond.y, b.pond.w, b.pond.h, 8);
  ctx.fill();
  text(ctx, '💧 KOLAM — isi ulang ember (' + state.canWater + '/' + CAN_CAPACITY + ')', b.pond.x + b.pond.w / 2, b.pond.y + 22, 13, '#123a52', 'center', true);
  const tools = [
    ['toolPlant', '🌱 Tanam', state.tool === 'plant'],
    ['toolWater', '💧 Siram', state.tool === 'water'],
    ['toolHarvest', '🧺 Panen', state.tool === 'harvest'],
    ['toolShovel', '⛏ Sekop', state.tool === 'shovel'],
  ];
  for (const [key, label, active] of tools) {
    const rc = b[key];
    ctx.fillStyle = active ? '#5b8c3e' : '#e8e0c4';
    rr(ctx, rc.x, rc.y, rc.w, rc.h, 8);
    ctx.fill();
    text(ctx, label, rc.x + rc.w / 2, rc.y + 17, 12, active ? '#fff' : '#4a3a1a', 'center', true);
  }
}

function drawHUD(ctx, state) {
  ctx.fillStyle = '#2f6b2f';
  ctx.fillRect(0, 0, VIEW_W, 62);
  text(ctx, '🌻 KEBUN CERIA', 24, 31, 26, '#fff', 'left', true);
  const season = seasonOfDay(state.day);
  text(ctx, 'Hari ' + state.day + '/' + TOTAL_DAYS + ' · Musim ' + season.name, 260, 31, 15, '#dcefb8', 'left');
  text(ctx, '🪙 ' + state.coins, 560, 31, 20, '#ffd94d', 'left', true);
  text(ctx, '⚡ ' + state.energy + '/' + MAX_ENERGY, 700, 31, 16, '#fff', 'left', true);
  text(ctx, '💧 ' + state.canWater + '/' + CAN_CAPACITY, 830, 31, 16, '#bfe8ff', 'left', true);
  const pct = Math.min(1, state.earned / GOAL_COINS);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 960, 20, 180, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  rr(ctx, 960, 20, 180 * pct, 22, 11);
  ctx.fill();
  text(ctx, 'Target ' + state.earned + '/' + GOAL_COINS + ' 🪙', 1050, 31, 12, '#fff', 'center', true);
  text(ctx, state.weather === 'hujan' ? '🌧 Hujan!' : '☀️ Cerah', 1170, 31, 14, '#fff', 'left', true);
}

export function render(ctx, state, ui) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#8fbf6a';
  ctx.fillRect(0, 108, VIEW_W, 612);
  drawHUD(ctx, state);
  drawCalendar(ctx, state);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  rr(ctx, GARDEN.x - 8, GARDEN.y - 8, GARDEN.w + 16, GARDEN.h + 16, 16);
  ctx.fill();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const hov = ui.hoverPlot && ui.hoverPlot.col === c && ui.hoverPlot.row === r;
      drawPlot(ctx, state, c, r, hov);
    }
  }
  drawSidePanel(ctx, state, ui.hoverButton);
  text(ctx, state.message, 36, 668, 15, '#2c4a1e', 'left', true);
  text(ctx, 'Alat: ' + state.tool + '  ·  Spasi: akhiri hari  ·  P: jeda  ·  M: suara  ·  Panen 400 koin sebelum Hari 28 berakhir!', 36, 694, 12, '#3c5a26', 'left');
  if (state.tool === 'water' && ui.mouse.inside) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 10, 1.1);
  }
  if (state.paused && !state.over) {
    ctx.fillStyle = 'rgba(20,40,10,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, '⏸ JEDA — tekan P untuk lanjut', VIEW_W / 2, VIEW_H / 2, 30, '#fff', 'center', true);
  }
  if (state.over) {
    ctx.fillStyle = 'rgba(20,40,10,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff8e6';
    rr(ctx, 340, 180, 600, 330, 18);
    ctx.fill();
    ctx.strokeStyle = '#d9c48f';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (state.won) {
      text(ctx, '🎉 PANEN RAYA BERHASIL!', 640, 240, 32, '#2f6b2f', 'center', true);
      text(ctx, 'Kamu mengumpulkan ' + state.earned + ' koin dari hasil kebunmu.', 640, 300, 18, '#3a2c14', 'center');
    } else {
      text(ctx, '🍂 MUSIM BERAKHIR', 640, 240, 32, '#8a5a1d', 'center', true);
      text(ctx, 'Kamu mengumpulkan ' + state.earned + ' koin — target ' + GOAL_COINS + ' belum tercapai.', 640, 300, 18, '#3a2c14', 'center');
    }
    text(ctx, 'Total panen: ' + state.harvested + ' buah  ·  Skor akhir: ' + (state.earned + state.harvested * 5), 640, 340, 17, '#5b7a3a', 'center', true);
    text(ctx, 'Terima kasih sudah bermain Kebun Ceria!', 640, 380, 16, '#6b4f1d', 'center');
    text(ctx, 'Tekan R untuk bermain lagi', 640, 430, 15, '#8a7a4a', 'center', true);
  }
}
