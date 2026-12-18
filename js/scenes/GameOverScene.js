import { COLOR, addText, addButton, addBackground } from '../theme.js';
import { MESSAGES } from '../data/messages.js';
import { load, save } from '../systems/Storage.js';

export class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }

  create({ score }) {
    addBackground(this, 0.2);
    const previous = load().record;
    const isRecord = score > previous;
    if (isRecord) save({ record: score });

    addText(this, 180, 90, isRecord ? '¡Nuevo récord!' : 'Fin de la partida', 34, COLOR.amber);
    addText(this, 180, 170, `${score}`, 64);
    addText(this, 180, 225, `Récord: ${Math.max(score, previous)}`, 20);
    addText(this, 180, 320, Phaser.Utils.Array.GetRandom(MESSAGES[isRecord ? 'newRecord' : 'lose']), 24);
    addButton(this, 430, 'Jugar otra vez', () => this.scene.start('Game'));
    addButton(this, 502, 'Menú', () => this.scene.start('Menu'), false);
  }
}
