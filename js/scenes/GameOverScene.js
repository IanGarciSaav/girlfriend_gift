import { COLOR, texto, boton } from '../estilo.js';
import { MENSAJES } from '../data/mensajes.js';
import { leer, guardar } from '../systems/Storage.js';

export class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }

  create({ puntaje }) {
    this.add.image(0, 0, 'fondo').setOrigin(0);
    const anterior = leer().record;
    const esRecord = puntaje > anterior;
    if (esRecord) guardar({ record: puntaje });

    texto(this, 180, 90, esRecord ? '¡Nuevo récord!' : 'Fin de la partida', 34, COLOR.ambar);
    texto(this, 180, 170, `${puntaje}`, 64);
    texto(this, 180, 225, `Récord: ${Math.max(puntaje, anterior)}`, 20, COLOR.gris);
    texto(this, 180, 320, Phaser.Utils.Array.GetRandom(MENSAJES[esRecord ? 'nuevoRecord' : 'alPerder']), 24);
    boton(this, 430, 'Jugar otra vez', () => this.scene.start('Game'));
    boton(this, 502, 'Menú', () => this.scene.start('Menu'), false);
  }
}
