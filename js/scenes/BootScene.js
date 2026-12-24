import { ATOMS, MENU_ATOMS } from '../data/atoms.js';
import { FORMULAS } from '../data/formulas.js';
import { BACKGROUNDS } from '../data/backgrounds.js';
import { SCALE } from '../config.js';
import { COLOR, pickBackground } from '../theme.js';
import { initAudio } from '../systems/Audio.js';
import { load } from '../systems/Storage.js';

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

  preload() {
    BACKGROUNDS.forEach(({ key }) => this.load.image(key, `assets/sprites/backgrounds/${key}.png`));
    this.load.audio('music', 'assets/audio/music.mp3');
    ['catch', 'wrong', 'complete'].forEach((key) => this.load.audio(key, `assets/audio/${key}.mp3`));
  }

  async create() {
    pickBackground(this);
    initAudio(this);
    this.registry.set('sensitivity', load().sensitivity);
    this.registry.set('formulas', validate(FORMULAS, ATOMS));
    this.createTextures();
    await document.fonts.load('20px Pixelify').catch(() => {});
    this.scene.start('Intro');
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

    Object.entries({ ...ATOMS, ...MENU_ATOMS }).forEach(([s, { color, ink }]) => {
      this.canvas(`atom-${s}`, 40 * SCALE, 40 * SCALE, (c) => {
        c.scale(2 * SCALE, 2 * SCALE); // 20×20 grid: chunky ball, full-detail letter
        // The white outline keeps dark atoms visible on any city.
        [[10, COLOR.white], [9, color]].forEach(([r, fill]) => {
          for (let y = 10 - r; y < 10 + r; y++) {
            const half = Math.round(Math.sqrt(r * r - (y - 9.5) ** 2));
            box(c, fill, 10 - half, y, half * 2, 1);
          }
        });
        c.fillStyle = ink;
        c.font = 'bold 11px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(s, 10, 11);
      });
    });

    // Pixel flowers for the opening: [petal, centre] colours from the palette.
    [['#b13e53', '#ffcd75'], ['#d98fb8', '#ffcd75'], ['#f4f4f4', '#ffcd75'],
      ['#ffcd75', '#ef7d57'], ['#ef7d57', '#ffcd75']].forEach(([petal, center], i) => {
      this.canvas(`flower-${i}`, 16, 16, (c) => {
        [[6, 1], [6, 11], [1, 6], [11, 6]].forEach(([x, y]) => box(c, petal, x, y, 4, 4)); // petals
        [[3, 3], [10, 3], [3, 10], [10, 10]].forEach(([x, y]) => box(c, petal, x, y, 3, 3));
        box(c, center, 5, 5, 6, 6);
      });
    });

    this.canvas('life', 11, 10, (c) => {
      [[1, 0, 3], [7, 0, 3], [0, 1, 5], [6, 1, 5], [0, 2, 11], [0, 3, 11], [1, 4, 9],
        [2, 5, 7], [3, 6, 5], [4, 7, 3], [5, 8, 1]].forEach(([x, y, w]) => box(c, COLOR.red, x, y, w, 1));
    });

    const speaker = (c) => {
      box(c, COLOR.white, 1, 6, 3, 4);
      box(c, COLOR.white, 4, 4, 2, 8);
      box(c, COLOR.white, 6, 2, 1, 12);
    };
    this.canvas('mute-on', 16, 16, (c) => {
      speaker(c);
      box(c, COLOR.amber, 9, 6, 1, 4);
      box(c, COLOR.amber, 11, 4, 1, 8);
    });
    this.canvas('mute-off', 16, 16, (c) => {
      speaker(c);
      for (let i = 0; i < 5; i++) {
        box(c, COLOR.red, 9 + i, 4 + i, 2, 2);
        box(c, COLOR.red, 13 - i, 4 + i, 2, 2);
      }
    });
  }
}
