import { COLOR, addText, addButton, addBackground, addMuteButton } from '../theme.js';
import { MESSAGES } from '../data/messages.js';
import { load, save } from '../systems/Storage.js';
import { startMusic } from '../systems/Audio.js';
import { HEIGHT } from '../config.js';

export class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }

  create({ score }) {
    addBackground(this, 0.2);
    addMuteButton(this);
    const previous = load().record;
    const isRecord = score > previous;
    if (isRecord) save({ record: score });

    addText(this, 180, 90, isRecord ? '¡Nuevo récord!' : 'Fin de la partida', 34, COLOR.amber);
    addText(this, 180, 170, `${score}`, 64);
    addText(this, 180, 225, `Récord: ${Math.max(score, previous)}`, 20);
    addText(this, 180, HEIGHT - 320, Phaser.Utils.Array.GetRandom(MESSAGES[isRecord ? 'newRecord' : 'lose']), 24);
    addButton(this, HEIGHT - 210, 'Jugar otra vez', () => {
      startMusic(this);
      this.scene.start('Game');
    });
    addButton(this, HEIGHT - 138, 'Menú', () => this.scene.start('Menu'), false);
  }
}
