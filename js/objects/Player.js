import { WIDTH, PLAYER_SPEED, SENSITIVITY } from '../config.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, y) {
    super(scene, WIDTH / 2, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setScale(2);
    this.body.setSize(18, 28).setOffset(7, 2); // drawn pixels only, no margins
    this.target = null;
    this.sensitivity = scene.registry.get('sensitivity') ?? SENSITIVITY; // set in the menu
    this.keys = scene.input.keyboard.addKeys('LEFT,RIGHT,A,D');
    const follow = (p) => { this.target = p.worldX; };
    const drag = (p) => { if (p.isDown) follow(p); };
    const stop = () => { this.target = null; }; // releasing the finger or mouse stops at once
    scene.input.on('pointerdown', follow);
    scene.input.on('pointermove', drag);
    scene.input.on('pointerup', stop);
    scene.events.once('shutdown', () => {
      scene.input.off('pointerdown', follow);
      scene.input.off('pointermove', drag);
      scene.input.off('pointerup', stop);
    });
  }

  // Moves by position, not velocity, so it does not jitter on 30 or 120 Hz screens.
  move(dt) {
    const { LEFT, RIGHT, A, D } = this.keys;
    const direction = (RIGHT.isDown || D.isDown) - (LEFT.isDown || A.isDown);
    if (direction) this.target = null;
    const step = (PLAYER_SPEED * this.sensitivity * dt) / 1000;
    const delta = direction
      ? direction * step * 0.35
      : Phaser.Math.Clamp((this.target ?? this.x) - this.x, -step, step);
    const margin = this.displayWidth / 2;
    this.x = Phaser.Math.Clamp(this.x + delta, margin, WIDTH - margin);
  }
}
