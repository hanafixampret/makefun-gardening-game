// shots.js — keadaan demo deterministik untuk screenshot.
// Dipakai lewat ?shot=start|mid|harvest|end supaya setiap screenshot
// menampilkan kebun pada tahap yang berbeda, dari kode game yang sama.

import { CROPS } from './crops.js';

function setPlot(state, col, row, cropId, growth, moisture, pest = false) {
  const plot = state.plots[row * 6 + col];
  plot.crop = cropId;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.pest = pest;
  plot.pestDays = pest ? 1 : 0;
  plot.dead = false;
}

export const SHOT_NAMES = ['start', 'mid', 'harvest', 'end'];

export function shotLabel(name) {
  if (name === 'start') return 'Hari pertama — kebun baru dibuka';
  if (name === 'mid') return 'Musim Panas — menyiram dengan kaleng di tangan';
  if (name === 'harvest') return 'Musim Gugur — panen raya labu dan tomat';
  if (name === 'end') return 'Hari ke-28 — festival panen, target tercapai';
  return 'Kebun Ceria';
}

export function applyShot(state, ui, name) {
  if (name === 'start') {
    state.day = 1;
    state.weather = 'cerah';
    state.tool = 'plant';
    state.selectedSeed = 'wortel';
    setPlot(state, 0, 0, 'wortel', 0, 1);
    setPlot(state, 1, 0, 'wortel', 1, 2);
    setPlot(state, 2, 0, 'tomat', 1, 2);
    setPlot(state, 0, 1, 'tomat', 0, 0);
    state.message = 'Hari pertama musim Semi — tanam benih wortel dan tomatmu!';
    return true;
  }
  if (name === 'mid') {
    state.day = 9;
    state.coins = 86;
    state.earned = 74;
    state.energy = 14;
    state.canWater = 6;
    state.weather = 'cerah';
    state.tool = 'water';
    state.selectedSeed = 'tomat';
    setPlot(state, 0, 0, 'wortel', 2, 2);
    setPlot(state, 1, 0, 'wortel', 1, 1);
    setPlot(state, 2, 0, 'tomat', 2, 2);
    setPlot(state, 3, 0, 'tomat', 3, 1);
    setPlot(state, 4, 0, 'cabai', 2, 2);
    setPlot(state, 5, 0, 'cabai', 1, 0);
    setPlot(state, 0, 1, 'tomat', 3, 2);
    setPlot(state, 1, 1, 'labu', 2, 1);
    setPlot(state, 2, 1, 'labu', 1, 2);
    setPlot(state, 3, 1, 'stroberi', 2, 2);
    setPlot(state, 4, 1, 'stroberi', 1, 0, true);
    setPlot(state, 0, 2, 'wortel', 2, 0);
    setPlot(state, 1, 2, 'cabai', 3, 1);
    setPlot(state, 2, 2, 'tomat', 1, 2);
    state.seeds = { wortel: 4, tomat: 3, cabai: 2, labu: 2, stroberi: 1 };
    state.basket = { wortel: 2, tomat: 1, cabai: 0, labu: 0, stroberi: 0 };
    ui.hoverPlot = { col: 3, row: 0 };
    ui.mouse = { x: 560, y: 210, inside: true };
    state.message = 'Musim Panas — tomat dan cabai tumbuh dua kali lebih cepat. Siram yang kering!';
    return true;
  }
  if (name === 'harvest') {
    state.day = 16;
    state.coins = 148;
    state.earned = 212;
    state.energy = 17;
    state.canWater = 8;
    state.weather = 'cerah';
    state.tool = 'harvest';
    state.selectedSeed = 'labu';
    setPlot(state, 0, 0, 'labu', 4, 1);
    setPlot(state, 1, 0, 'labu', 4, 2);
    setPlot(state, 2, 0, 'tomat', 3, 1);
    setPlot(state, 3, 0, 'tomat', 3, 2);
    setPlot(state, 4, 0, 'stroberi', 5, 1);
    setPlot(state, 5, 0, 'stroberi', 4, 2);
    setPlot(state, 0, 1, 'cabai', 3, 2);
    setPlot(state, 1, 1, 'cabai', 2, 1);
    setPlot(state, 2, 1, 'labu', 3, 2);
    setPlot(state, 3, 1, 'wortel', 2, 0);
    setPlot(state, 4, 1, 'tomat', 2, 2);
    setPlot(state, 0, 2, 'wortel', 2, 1);
    setPlot(state, 1, 2, 'stroberi', 5, 0);
    state.seeds = { wortel: 2, tomat: 2, cabai: 1, labu: 3, stroberi: 0 };
    state.basket = { wortel: 3, tomat: 4, cabai: 2, labu: 1, stroberi: 2 };
    state.harvested = 19;
    state.message = 'Musim Gugur — labu matang! Panen semuanya lalu jual di pasar.';
    return true;
  }
  if (name === 'end') {
    state.day = 28;
    state.coins = 210;
    state.earned = 430;
    state.harvested = 34;
    state.energy = 9;
    state.canWater = 10;
    state.weather = 'cerah';
    state.tool = 'harvest';
    setPlot(state, 0, 0, 'labu', 4, 1);
    setPlot(state, 1, 0, 'tomat', 3, 2);
    setPlot(state, 2, 0, 'stroberi', 5, 1);
    setPlot(state, 0, 1, 'wortel', 2, 2);
    state.over = true;
    state.won = true;
    state.message = 'Panen Raya berhasil — target 400 koin tercapai!';
    return true;
  }
  return false;
}
