// main.js — alur utama Kebun Ceria: bootstrap, klik, keyboard,
// pergantian hari (tumbuh, hujan, hama), dan kondisi menang/kalah.

import { CROPS, CROP_ORDER, TOTAL_DAYS, GOAL_COINS, seasonOfDay, growthPerDay } from './crops.js';
import {
  createState, plotAt, buySeed, plantSeed, waterPlot, harvestPlot,
  shooPest, clearPlot, refillCan, sellBasket, MAX_ENERGY, CAN_CAPACITY,
} from './state.js';
import { SoundFX } from './audio.js';
import { createInput, attachInput } from './input.js';
import { render, plotAtPoint, seedRowRect, buttonRects, VIEW_W, VIEW_H } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
const sfx = new SoundFX();
const input = createInput(canvas);

const ui = {
  hoverPlot: null,
  hoverButton: null,
  mouse: { x: -1, y: -1, inside: false },
};

function say(msg) {
  state.message = msg;
  state.messageTime = performance.now();
}

function note(ok, msg) {
  if (msg && msg.startsWith('dipanen:')) {
    sfx.harvest();
    say('Panen ' + msg.slice(8) + '! Masuk keranjang. Jual untuk dapat koin.');
    return;
  }
  if (msg && msg.startsWith('dijual:')) {
    sfx.coin();
    say('Panen terjual seharga ' + msg.slice(7) + ' koin! Total terkumpul ' + state.earned + ' koin.');
    return;
  }
  if (msg) {
    sfx.error();
    say(msg);
  }
}

function inRect(x, y, rc) {
  return rc && x >= rc.x && x <= rc.x + rc.w && y >= rc.y && y <= rc.y + rc.h;
}

function spawnPests() {
  const candidates = [];
  state.plots.forEach((p, i) => {
    if (p.crop && !p.dead && !p.pest) candidates.push(i);
  });
  const count = 1 + Math.floor(Math.random() * 3);
  for (let n = 0; n < count && candidates.length > 0; n++) {
    const pick = candidates.splice(Math.floor(Math.random() * candidates.length), 1)[0];
    state.plots[pick].pest = true;
    state.plots[pick].pestDays = 0;
  }
  if (count > 0 && candidates.length >= 0) sfx.pest();
}

function endDay() {
  if (state.over) return;
  const rainy = Math.random() < 0.25;
  state.weather = rainy ? 'hujan' : 'cerah';
  for (const plot of state.plots) {
    if (!plot.crop || plot.dead) continue;
    if (plot.pest) {
      plot.pestDays += 1;
      if (plot.pestDays >= 2) {
        plot.dead = true;
        plot.crop = null;
        plot.pest = false;
        plot.growth = 0;
      }
      continue;
    }
    const wet = rainy || plot.moisture > 0;
    plot.growth = Math.min(CROPS[plot.crop].growDays, plot.growth + growthPerDay(plot.crop, state.day, wet));
    plot.moisture = rainy ? 2 : Math.max(0, plot.moisture - 1);
  }
  state.day += 1;
  state.energy = MAX_ENERGY;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.won = state.earned >= GOAL_COINS;
    if (state.won) sfx.win();
    else sfx.lose();
    say(state.won ? 'Panen Raya berhasil!' : 'Musim berakhir.');
    return;
  }
  if (rainy) say('Hari ' + state.day + ' — hujan turun, semua tanaman tersiram gratis!');
  else say('Hari ' + state.day + ' (' + seasonOfDay(state.day).name + ') — tanaman yang disiram tumbuh. Hama mungkin datang!');
  spawnPests();
  sfx.newDay();
}

function restart() {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  state.muted = sfx.muted;
  say('Kebun baru dimulai! Pilih benih, lalu klik petak kosong.');
}

function onPlotClick(col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return;
  if (state.over) return;
  if (plot.pest && state.tool !== 'shovel') {
    note(false, shooPest(state, plot));
    if (!plot.pest) {
      sfx.pest();
      say('Hama diusir! Tanaman aman untuk sekarang.');
    }
    return;
  }
  if (state.tool === 'plant') {
    const err = plantSeed(state, plot);
    if (!err) {
      sfx.plant();
      say(CROPS[state.selectedSeed].name + ' ditanam. Siram supaya tumbuh!');
    } else note(false, err);
  } else if (state.tool === 'water') {
    const err = waterPlot(state, plot);
    if (!err) {
      sfx.water();
      say('Disiram! Tanah basah, tanaman akan tumbuh besok.');
    } else note(false, err);
  } else if (state.tool === 'harvest') {
    note(true, harvestPlot(state, plot));
  } else if (state.tool === 'shovel') {
    const err = clearPlot(state, plot);
    if (!err) {
      say('Petak dibersihkan, siap ditanami lagi.');
    } else note(false, err);
  }
}

function onClick(x, y) {
  sfx.ensure();
  if (state.over) return;
  const b = buttonRects();
  if (inRect(x, y, b.sell)) {
    note(true, sellBasket(state));
    return;
  }
  if (inRect(x, y, b.endDay)) {
    endDay();
    return;
  }
  if (inRect(x, y, b.pond)) {
    const err = refillCan(state);
    if (!err) {
      sfx.water();
      say('Ember penuh lagi (' + CAN_CAPACITY + '). Silakan menyiram!');
    } else note(false, err);
    return;
  }
  const tools = [['toolPlant', 'plant'], ['toolWater', 'water'], ['toolHarvest', 'harvest'], ['toolShovel', 'shovel']];
  for (const [key, tool] of tools) {
    if (inRect(x, y, b[key])) {
      state.tool = tool;
      say('Alat: ' + tool + '. Klik petak kebun untuk memakai.');
      return;
    }
  }
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const rc = seedRowRect(i);
    if (inRect(x, y, rc)) {
      const id = CROP_ORDER[i];
      if (x > rc.x + rc.w - 62) {
        const err = buySeed(state, id);
        if (!err) {
          sfx.coin();
          say('Beli 1 benih ' + CROPS[id].name + ' (' + CROPS[id].seedCost + ' koin).');
        } else note(false, err);
      } else {
        state.selectedSeed = id;
        state.tool = 'plant';
        say(CROPS[id].name + ' dipilih. Klik petak kosong untuk menanam.');
      }
      return;
    }
  }
  const plot = plotAtPoint(x, y);
  if (plot) onPlotClick(plot.col, plot.row);
}

function onHover(x, y) {
  ui.mouse.x = x;
  ui.mouse.y = y;
  ui.mouse.inside = x >= 0;
  ui.hoverPlot = plotAtPoint(x, y);
  const b = buttonRects();
  ui.hoverButton = null;
  if (inRect(x, y, b.sell)) ui.hoverButton = 'sell';
  else if (inRect(x, y, b.endDay)) ui.hoverButton = 'endDay';
  else if (inRect(x, y, b.pond)) ui.hoverButton = 'pond';
  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (inRect(x, y, seedRowRect(i))) ui.hoverButton = 'seed:' + CROP_ORDER[i];
  }
}

function onKey(key, e) {
  if (key === ' ') {
    e.preventDefault();
    endDay();
  } else if (key === 'p') {
    state.paused = !state.paused;
  } else if (key === 'm') {
    state.muted = !state.muted;
    sfx.muted = state.muted;
    say(state.muted ? 'Suara dimatikan.' : 'Suara dinyalakan.');
  } else if (key === 'w') {
    state.tool = 'water';
  } else if (key === 'h') {
    state.tool = 'harvest';
  } else if (key === 'x') {
    state.tool = 'shovel';
  } else if (key === 'r' && state.over) {
    restart();
  }
}

function onSelectSeed(id) {
  state.selectedSeed = id;
  state.tool = 'plant';
  say(CROPS[id].name + ' dipilih. Klik petak kosong untuk menanam.');
}

attachInput(input, { onClick, onHover, onKey, onSelectSeed });

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(state, ui, shot);

window.__kebun = { state, endDay, restart, say };

function frame() {
  if (!state.paused) render(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
