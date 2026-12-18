import { COLOR, addText, addButton, addBackground } from '../theme.js';
import { SCALE } from '../config.js';
import { MENU_ATOMS } from '../data/atoms.js';
import { load } from '../systems/Storage.js';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    addBackground(this, 0.2);
    addText(this, 180, 130, 'Atrapa la\nfórmula', 52, COLOR.amber);
    Object.keys(MENU_ATOMS).forEach((s, i) => this.add.image(130 + i * 50, 245, `atom-${s}`).setScale(1 / SCALE));
    const { record, sawHowTo } = load();
    addButton(this, 340, 'Jugar', () => this.scene.start(sawHowTo ? 'Game' : 'HowTo', { play: true }));
    addButton(this, 412, '¿Cómo jugar?', () => this.scene.start('HowTo', { play: false }), false);
    if (record > 0) addText(this, 180, 566, `Récord: ${record}`, 20);
  }
}
