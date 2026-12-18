import { WIDTH, HEIGHT } from '../config.js';
import { ATOMS } from '../data/atoms.js';
import { FORMULAS } from '../data/formulas.js';
import { COLOR } from '../theme.js';

export function validate(formulas, atoms) {
  return formulas.filter((f) => {
    const pairs = Object.entries(f.atoms ?? {});
    const valid = pairs.length > 0 && pairs.every(([s, n]) => s in atoms && Number.isInteger(n) && n > 0);
    if (!valid) console.warn(`Formula discarded: ${f.formula}`);
    return valid;
  });
}

// Generates the placeholder graphics. Final assets only need to replace these keys.
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  async create() {
    this.registry.set('formulas', validate(FORMULAS, ATOMS));
    this.createTextures();
    await document.fonts.load('20px Pixelify').catch(() => {});
    this.scene.start('Menu');
  }

  canvas(key, width, height, draw) {
    const t = this.textures.createCanvas(key, width, height);
    draw(t.context);
    t.refresh();
  }

  createTextures() {
    const box = (ctx, color, ...r) => { ctx.fillStyle = color; ctx.fillRect(...r); };

    this.canvas('player', 32, 32, (c) => {
      box(c, '#5d275d', 7, 2, 18, 16);      // hair
      box(c, '#ffcd75', 10, 6, 12, 11);     // face
      box(c, COLOR.night, 12, 10, 2, 2);
      box(c, COLOR.night, 18, 10, 2, 2);
      box(c, COLOR.white, 8, 17, 16, 11);   // lab coat
      box(c, '#41a6f6', 15, 17, 2, 11);
      box(c, COLOR.slate, 10, 28, 4, 4);
      box(c, COLOR.slate, 18, 28, 4, 4);
    });

    Object.entries(ATOMS).forEach(([s, { color, ink }]) => {
      this.canvas(`atom-${s}`, 20, 20, (c) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(10, 10, 9.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = ink;
        c.font = 'bold 11px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(s, 10, 11);
      });
    });

    this.canvas('life', 11, 10, (c) => {
      [[1, 0, 3], [7, 0, 3], [0, 1, 5], [6, 1, 5], [0, 2, 11], [0, 3, 11], [1, 4, 9],
        [2, 5, 7], [3, 6, 5], [4, 7, 3], [5, 8, 1]].forEach(([x, y, w]) => box(c, COLOR.red, x, y, w, 1));
    });

    // Chemical plant at dusk.
    this.canvas('background', WIDTH, HEIGHT, (c) => {
      [COLOR.night, '#222444', COLOR.navy, '#3f3069', COLOR.plum]
        .forEach((color, i) => box(c, color, 0, i * 128, WIDTH, 128));
      const s = '#14152a';
      [[10, 470, 46, 130], [64, 430, 18, 170], [96, 500, 90, 100], [200, 450, 30, 150],
        [240, 510, 60, 90], [312, 410, 16, 190]].forEach((r) => box(c, s, ...r));
      box(c, s, 40, 520, 290, 8);           // pipes
      box(c, s, 180, 480, 80, 6);
      c.fillStyle = s;
      c.beginPath();
      c.arc(141, 500, 45, Math.PI, 0);      // tank
      c.fill();
      [[22, 490], [38, 514], [110, 540], [160, 540], [210, 470], [260, 530], [316, 430]]
        .forEach(([x, y]) => box(c, COLOR.amber, x, y, 5, 7));
      box(c, COLOR.slate, 0, 600, WIDTH, 40);
      box(c, COLOR.gray, 0, 600, WIDTH, 3);
    });
  }
}
