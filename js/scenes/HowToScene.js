import { COLOR, addText, addButton, addBackground } from '../theme.js';
import { SCALE } from '../config.js';
import { save } from '../systems/Storage.js';

export class HowToScene extends Phaser.Scene {
  constructor() { super('HowTo'); }

  create({ play }) {
    addBackground(this, 0.2);
    addText(this, 180, 50, '¿Cómo jugar?', 34, COLOR.amber);
    this.add.image(120, 125, 'atom-H').setScale(1 / SCALE);
    this.add.image(235, 160, 'atom-O').setScale(1 / SCALE);
    this.add.image(180, 230, 'player').setScale(3);
    addText(this, 180, 230, '◀              ▶', 24, COLOR.gray);
    addText(this, 180, 320, 'Muévete con el dedo, las flechas o A y D.', 20);
    addText(this, 180, 390, 'Atrapa los átomos de la fórmula.', 20);
    addText(this, 180, 450, 'Evita los demás: cada uno cuesta una vida.', 20);
    addButton(this, 560, play ? 'Jugar' : 'Volver', () => {
      save({ sawHowTo: true });
      this.scene.start(play ? 'Game' : 'Menu');
    });
  }
}
