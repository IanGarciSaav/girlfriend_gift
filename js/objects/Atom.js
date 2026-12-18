import { HEIGHT, SCALE } from '../config.js';

export class Atom extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, group, x, symbol, speed) {
    super(scene, x, 140, `atom-${symbol}`);
    this.symbol = symbol;
    scene.add.existing(this);
    group.add(this);
    this.setScale(1 / SCALE).setVelocityY(speed);
    this.body.setCircle(this.width / 2);
  }

  preUpdate(t, dt) {
    super.preUpdate(t, dt);
    if (this.y > HEIGHT + this.displayHeight) this.destroy(); // letting it fall has no penalty
  }
}
