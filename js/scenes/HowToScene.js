import { COLOR, texto, boton } from '../estilo.js';
import { guardar } from '../systems/Storage.js';

export class HowToScene extends Phaser.Scene {
  constructor() { super('HowTo'); }

  create({ jugar }) {
    this.add.image(0, 0, 'fondo').setOrigin(0);
    texto(this, 180, 50, '¿Cómo jugar?', 34, COLOR.ambar);
    this.add.image(120, 125, 'atom-H').setScale(2);
    this.add.image(235, 160, 'atom-O').setScale(2);
    this.add.image(180, 230, 'player').setScale(3);
    texto(this, 180, 230, '◀              ▶', 24, COLOR.gris);
    texto(this, 180, 320, 'Muévete con el dedo, las flechas o A y D.', 20);
    texto(this, 180, 390, 'Atrapa los átomos de la fórmula.', 20);
    texto(this, 180, 450, 'Evita los demás: cada uno cuesta una vida.', 20);
    boton(this, 560, jugar ? 'Jugar' : 'Volver', () => {
      guardar({ vioComoJugar: true });
      this.scene.start(jugar ? 'Game' : 'Menu');
    });
  }
}
