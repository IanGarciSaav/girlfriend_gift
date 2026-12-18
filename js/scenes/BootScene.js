import { ANCHO, ALTO } from '../config.js';
import { ATOMOS } from '../data/atomos.js';
import { FORMULAS } from '../data/formulas.js';
import { COLOR } from '../estilo.js';

export function validar(formulas, atomos) {
  return formulas.filter((f) => {
    const pares = Object.entries(f.atomos ?? {});
    const valida = pares.length > 0 && pares.every(([s, n]) => s in atomos && Number.isInteger(n) && n > 0);
    if (!valida) console.warn(`Fórmula descartada: ${f.formula}`);
    return valida;
  });
}

// Genera los gráficos provisionales. Los assets finales solo deben reemplazar estas claves.
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  async create() {
    this.registry.set('formulas', validar(FORMULAS, ATOMOS));
    this.crearTexturas();
    await document.fonts.load('20px Pixelify').catch(() => {});
    this.scene.start('Menu');
  }

  lienzo(clave, ancho, alto, dibujar) {
    const t = this.textures.createCanvas(clave, ancho, alto);
    dibujar(t.context);
    t.refresh();
  }

  crearTexturas() {
    const caja = (ctx, color, ...r) => { ctx.fillStyle = color; ctx.fillRect(...r); };

    this.lienzo('player', 32, 32, (c) => {
      caja(c, '#5d275d', 7, 2, 18, 16);      // cabello
      caja(c, '#ffcd75', 10, 6, 12, 11);     // cara
      caja(c, COLOR.noche, 12, 10, 2, 2);
      caja(c, COLOR.noche, 18, 10, 2, 2);
      caja(c, COLOR.blanco, 8, 17, 16, 11);  // bata
      caja(c, '#41a6f6', 15, 17, 2, 11);
      caja(c, COLOR.pizarra, 10, 28, 4, 4);
      caja(c, COLOR.pizarra, 18, 28, 4, 4);
    });

    Object.entries(ATOMOS).forEach(([s, { color, tinta }]) => {
      this.lienzo(`atom-${s}`, 20, 20, (c) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(10, 10, 9.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = tinta;
        c.font = 'bold 11px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(s, 10, 11);
      });
    });

    this.lienzo('vida', 11, 10, (c) => {
      [[1, 0, 3], [7, 0, 3], [0, 1, 5], [6, 1, 5], [0, 2, 11], [0, 3, 11], [1, 4, 9],
        [2, 5, 7], [3, 6, 5], [4, 7, 3], [5, 8, 1]].forEach(([x, y, w]) => caja(c, COLOR.rojo, x, y, w, 1));
    });

    // Planta química al atardecer.
    this.lienzo('fondo', ANCHO, ALTO, (c) => {
      [COLOR.noche, '#222444', COLOR.marino, '#3f3069', COLOR.ciruela]
        .forEach((color, i) => caja(c, color, 0, i * 128, ANCHO, 128));
      const s = '#14152a';
      [[10, 470, 46, 130], [64, 430, 18, 170], [96, 500, 90, 100], [200, 450, 30, 150],
        [240, 510, 60, 90], [312, 410, 16, 190]].forEach((r) => caja(c, s, ...r));
      caja(c, s, 40, 520, 290, 8);           // tuberías
      caja(c, s, 180, 480, 80, 6);
      c.fillStyle = s;
      c.beginPath();
      c.arc(141, 500, 45, Math.PI, 0);       // tanque
      c.fill();
      [[22, 490], [38, 514], [110, 540], [160, 540], [210, 470], [260, 530], [316, 430]]
        .forEach(([x, y]) => caja(c, COLOR.ambar, x, y, 5, 7));
      caja(c, COLOR.pizarra, 0, 600, ANCHO, 40);
      caja(c, COLOR.gris, 0, 600, ANCHO, 3);
    });
  }
}
