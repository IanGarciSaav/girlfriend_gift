import { ALTO } from '../config.js';

export class Atom extends Phaser.Physics.Arcade.Sprite {
  constructor(escena, grupo, x, simbolo, velocidad) {
    super(escena, x, 140, `atom-${simbolo}`);
    this.simbolo = simbolo;
    escena.add.existing(this);
    grupo.add(this);
    this.setScale(2).setVelocityY(velocidad);
    this.body.setCircle(this.width / 2);
  }

  preUpdate(t, dt) {
    super.preUpdate(t, dt);
    if (this.y > ALTO + this.displayHeight) this.destroy(); // dejarlo caer no penaliza
  }
}
