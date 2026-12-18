import { COLOR, texto, boton } from '../estilo.js';
import { leer } from '../systems/Storage.js';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    this.add.image(0, 0, 'fondo').setOrigin(0);
    texto(this, 180, 130, 'Atrapa la\nfórmula', 52, COLOR.ambar);
    ['H', 'H', 'O'].forEach((s, i) => this.add.image(130 + i * 50, 245, `atom-${s}`).setScale(2));
    const { record, vioComoJugar } = leer();
    boton(this, 340, 'Jugar', () => this.scene.start(vioComoJugar ? 'Game' : 'HowTo', { jugar: true }));
    boton(this, 412, '¿Cómo jugar?', () => this.scene.start('HowTo', { jugar: false }), false);
    if (record > 0) texto(this, 180, 566, `Récord: ${record}`, 20);
  }
}
