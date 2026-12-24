import { COLOR, toNumber, addText, addButton, addBackground, addMuteButton } from '../theme.js';
import { SCALE, SENSITIVITY, SENSITIVITY_STEPS } from '../config.js';
import { MENU_ATOMS } from '../data/atoms.js';
import { load, save } from '../systems/Storage.js';
import { startMusic } from '../systems/Audio.js';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    addBackground(this, 0.2);
    addText(this, 180, 130, 'Atrapa la\nfórmula', 52, COLOR.amber);
    Object.keys(MENU_ATOMS).forEach((s, i) => this.add.image(130 + i * 50, 245, `atom-${s}`).setScale(1 / SCALE));
    const { record, sawHowTo, sensitivity } = load();
    addMuteButton(this);
    addButton(this, 340, 'Jugar', () => {
      startMusic(this);
      this.scene.start(sawHowTo ? 'Game' : 'HowTo', { play: true });
    });
    addButton(this, 412, '¿Cómo jugar?', () => this.scene.start('HowTo', { play: false }), false);
    this.addSensitivity(sensitivity);
    if (record > 0) addText(this, 180, 566, `Récord: ${record}`, 20);
  }

  // Left and right arrows cycle through the steps; the value is saved for next time.
  addSensitivity(saved) {
    let step = SENSITIVITY_STEPS.indexOf(saved);
    if (step < 0) step = Math.max(0, SENSITIVITY_STEPS.indexOf(SENSITIVITY));
    this.registry.set('sensitivity', SENSITIVITY_STEPS[step]);
    const label = addText(this, 180, 464, '', 20);
    const show = () => label.setText(`Sensibilidad: ${SENSITIVITY_STEPS[step]}x`);
    const arrow = (x, symbol, dir) => {
      this.add.rectangle(x, 492, 44, 44, toNumber(COLOR.slate))
        .setStrokeStyle(2, toNumber(COLOR.gray))
        .setInteractive({ useHandCursor: true })
        .on('pointerup', () => {
          step = (step + dir + SENSITIVITY_STEPS.length) % SENSITIVITY_STEPS.length;
          this.registry.set('sensitivity', SENSITIVITY_STEPS[step]);
          save({ sensitivity: SENSITIVITY_STEPS[step] });
          show();
        });
      addText(this, x, 492, symbol, 20);
    };
    arrow(54, '◀', -1);
    arrow(306, '▶', 1);
    show();
  }
}
