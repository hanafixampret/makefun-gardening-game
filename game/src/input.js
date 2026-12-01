// input.js — mouse dan keyboard Kebun Ceria.
// Satu alat aktif (tanam / siram / panen / sekop), dipilih lewat klik tombol,
// tombol angka 1-5 untuk benih, dan jalan pintas keyboard untuk aksi cepat.

import { CROP_ORDER } from './crops.js';

export function createInput(canvas) {
  return {
    canvas,
    mouse: { x: -1, y: -1, inside: false },
    hoverPlot: null,
    hoverButton: null,
    onPlotClick: null,
    onButtonClick: null,
    onKey: null,
  };
}

export function attachInput(input, handlers) {
  const { canvas } = input;
  input.onPlotClick = handlers.onPlotClick;
  input.onButtonClick = handlers.onButtonClick;
  input.onKey = handlers.onKey;

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
    input.mouse.inside = true;
    if (handlers.onHover) handlers.onHover(input.mouse.x, input.mouse.y);
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouse.inside = false;
    if (handlers.onHover) handlers.onHover(-1, -1);
  });
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    if (handlers.onClick) handlers.onClick(x, y);
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    if (key >= '1' && key <= '5') {
      const idx = Number(key) - 1;
      if (idx < CROP_ORDER.length && handlers.onSelectSeed) {
        handlers.onSelectSeed(CROP_ORDER[idx]);
        e.preventDefault();
        return;
      }
    }
    if (handlers.onKey) handlers.onKey(key, e);
  });
}

export function toolKeyFor(tool) {
  if (tool === 'plant') return '1-5 / klik benih';
  if (tool === 'water') return 'W';
  if (tool === 'harvest') return 'H';
  if (tool === 'shovel') return 'X';
  return '';
}

export function describeTool(tool, seedName) {
  if (tool === 'plant') return 'Menanam ' + seedName + ' — klik petak kosong';
  if (tool === 'water') return 'Menyiram — klik tanaman yang haus';
  if (tool === 'harvest') return 'Memanen — klik tanaman yang sudah matang';
  if (tool === 'shovel') return 'Sekop — klik petak layu untuk membersihkan';
  return '';
}
