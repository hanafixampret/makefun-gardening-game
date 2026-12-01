// crops.js — definisi tanaman dan musim Kebun Ceria.
// Setiap tanaman punya jadwal panen sendiri: yang cepat murah, yang lama mahal,
// dan setiap musim memberi bonus pertumbuhan untuk dua tanaman pilihannya.

export const CROPS = {
  wortel: {
    id: 'wortel', name: 'Wortel', emoji: '🥕', seedCost: 3, sellPrice: 8,
    growDays: 2, season: 'semi', color: '#e8702a', leaf: '#3f9e4d',
    blurb: 'Cepat panen, cocok untuk awal musim.',
  },
  tomat: {
    id: 'tomat', name: 'Tomat', emoji: '🍅', seedCost: 6, sellPrice: 16,
    growDays: 3, season: 'panas', color: '#d9382b', leaf: '#2f7d3a',
    blurb: 'Buah merah segar, favorit musim panas.',
  },
  cabai: {
    id: 'cabai', name: 'Cabai', emoji: '🌶️', seedCost: 8, sellPrice: 22,
    growDays: 3, season: 'panas', color: '#c22e1f', leaf: '#357c2e',
    blurb: 'Pedasnya laku keras di pasar.',
  },
  labu: {
    id: 'labu', name: 'Labu', emoji: '🎃', seedCost: 10, sellPrice: 30,
    growDays: 4, season: 'gugur', color: '#e8912d', leaf: '#4a7d2f',
    blurb: 'Besar dan berat, panen musim gugur.',
  },
  stroberi: {
    id: 'stroberi', name: 'Stroberi', emoji: '🍓', seedCost: 14, sellPrice: 45,
    growDays: 5, season: 'semi', color: '#e33e6b', leaf: '#2e8b47',
    blurb: 'Manis dan mahal, butuh kesabaran.',
  },
};

export const CROP_ORDER = ['wortel', 'tomat', 'cabai', 'labu', 'stroberi'];

export const SEASONS = [
  { id: 'semi', name: 'Semi', days: 7, color: '#7ec850', sky: '#bfe8a8', bonus: ['wortel', 'stroberi'] },
  { id: 'panas', name: 'Panas', days: 7, color: '#f2b234', sky: '#ffe9a8', bonus: ['tomat', 'cabai'] },
  { id: 'gugur', name: 'Gugur', days: 7, color: '#d97b2f', sky: '#f6c89a', bonus: ['labu', 'wortel'] },
  { id: 'dingin', name: 'Dingin', days: 7, color: '#7fb3d9', sky: '#cfe4f2', bonus: ['labu', 'tomat'] },
];

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const GOAL_COINS = 400;

export function seasonOfDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function isInSeason(cropId, day) {
  return seasonOfDay(day).bonus.includes(cropId);
}

export function growthPerDay(cropId, day, watered) {
  if (!watered) return 0;
  return isInSeason(cropId, day) ? 2 : 1;
}

export function cropStage(crop, growth) {
  if (growth >= crop.growDays) return 3;
  if (growth >= Math.ceil(crop.growDays * 0.66)) return 2;
  if (growth >= 1) return 1;
  return 0;
}

export function sellValueOf(cropId, count) {
  return CROPS[cropId].sellPrice * count;
}

export function seasonBonusList(day) {
  return seasonOfDay(day).bonus.map((id) => CROPS[id].name);
}

export function daysLeft(day) {
  return Math.max(0, TOTAL_DAYS - day + 1);
}
