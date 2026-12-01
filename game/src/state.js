// state.js — model keadaan Kebun Ceria: petak, dompet, energi, musim, hama.
// Semua aturan ekonomi dan pergantian hari tinggal di sini supaya main.js
// hanya mengatur alur, dan render.js hanya menggambar.

import { CROPS, CROP_ORDER, TOTAL_DAYS, GOAL_COINS, growthPerDay } from './crops.js';

export const COLS = 6;
export const ROWS = 4;
export const MAX_ENERGY = 20;
export const CAN_CAPACITY = 10;

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, pest: false, pestDays: 0, dead: false };
}

export function createState() {
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i++) plots.push(emptyPlot());
  return {
    day: 1,
    coins: 40,
    earned: 0,
    harvested: 0,
    energy: MAX_ENERGY,
    canWater: CAN_CAPACITY,
    seeds: { wortel: 3, tomat: 2, cabai: 0, labu: 0, stroberi: 0 },
    basket: { wortel: 0, tomat: 0, cabai: 0, labu: 0, stroberi: 0 },
    plots,
    tool: 'plant',
    selectedSeed: 'wortel',
    weather: 'cerah',
    message: 'Selamat datang di Kebun Ceria! Pilih benih, lalu klik petak kosong.',
    messageTime: 0,
    over: false,
    won: false,
    paused: false,
    muted: false,
    rainTomorrow: false,
    log: [],
  };
}

export function plotAt(state, col, row) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
  return state.plots[row * COLS + col];
}

export function canAfford(state, cost) {
  return state.coins >= cost;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return 'Benih tidak dikenal.';
  if (state.coins < crop.seedCost) return 'Koin tidak cukup untuk ' + crop.name + '.';
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  return null;
}

export function plantSeed(state, plot) {
  if (state.over) return 'Permainan sudah selesai.';
  if (!plot || plot.crop || plot.dead) return 'Petak ini tidak bisa ditanami.';
  const seed = state.selectedSeed;
  if (state.seeds[seed] <= 0) return 'Benih ' + CROPS[seed].name + ' habis — beli dulu di toko benih.';
  if (state.energy < 1) return 'Energi habis. Akhiri hari untuk istirahat.';
  state.seeds[seed] -= 1;
  plot.crop = seed;
  plot.growth = 0;
  plot.moisture = 0;
  state.energy -= 1;
  return null;
}

export function waterPlot(state, plot) {
  if (state.over) return 'Permainan sudah selesai.';
  if (!plot || !plot.crop || plot.dead) return 'Tidak ada tanaman untuk disiram.';
  if (state.canWater <= 0) return 'Ember kosong! Klik kolam untuk mengisi ulang.';
  if (state.energy < 1) return 'Energi habis. Akhiri hari untuk istirahat.';
  if (plot.moisture >= 2) return 'Tanah petak ini sudah basah kuyup.';
  plot.moisture = 2;
  state.canWater -= 1;
  state.energy -= 1;
  return null;
}

export function harvestPlot(state, plot) {
  if (state.over) return 'Permainan sudah selesai.';
  if (!plot || !plot.crop || plot.dead) return 'Tidak ada yang bisa dipanen.';
  const crop = CROPS[plot.crop];
  if (plot.growth < crop.growDays) return crop.name + ' belum matang — tunggu ' + (crop.growDays - plot.growth) + ' hari lagi.';
  if (plot.pest) return 'Usir dulu hamanya sebelum memanen!';
  if (state.energy < 1) return 'Energi habis. Akhiri hari untuk istirahat.';
  state.basket[plot.crop] += 1;
  state.harvested += 1;
  state.energy -= 1;
  const name = crop.name;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0;
  return 'dipanen:' + name;
}

export function shooPest(state, plot) {
  if (!plot || !plot.pest) return 'Tidak ada hama di sini.';
  if (state.energy < 1) return 'Energi habis. Akhiri hari untuk istirahat.';
  plot.pest = false;
  plot.pestDays = 0;
  state.energy -= 1;
  return null;
}

export function clearPlot(state, plot) {
  if (!plot || !plot.dead) return 'Petak ini tidak perlu dibersihkan.';
  if (state.energy < 1) return 'Energi habis. Akhiri hari untuk istirahat.';
  plot.dead = false;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0;
  plot.pest = false;
  plot.pestDays = 0;
  state.energy -= 1;
  return null;
}

export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) return 'Ember sudah penuh.';
  state.canWater = CAN_CAPACITY;
  return null;
}

export function basketTotal(state) {
  let total = 0;
  for (const id of CROP_ORDER) total += state.basket[id] * CROPS[id].sellPrice;
  return total;
}

export function basketCount(state) {
  let n = 0;
  for (const id of CROP_ORDER) n += state.basket[id];
  return n;
}

export function sellBasket(state) {
  const total = basketTotal(state);
  if (total <= 0) return 'Keranjang panen masih kosong.';
  state.coins += total;
  state.earned += total;
  for (const id of CROP_ORDER) state.basket[id] = 0;
  return 'dijual:' + total;
}

export function seasonProgress(state) {
  return { day: state.day, total: TOTAL_DAYS, goal: GOAL_COINS };
}

export function ripeCount(state) {
  let n = 0;
  for (const plot of state.plots) {
    if (plot.crop && !plot.dead && plot.growth >= CROPS[plot.crop].growDays) n += 1;
  }
  return n;
}

export function scoreOf(state) {
  return state.earned + state.harvested * 5;
}

export function plantedCount(state) {
  return state.plots.filter((p) => p.crop && !p.dead).length;
}
