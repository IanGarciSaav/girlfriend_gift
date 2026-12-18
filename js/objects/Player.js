import { ANCHO, VELOCIDAD_JUGADOR } from '../config.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(escena, y) {
    super(escena, ANCHO / 2, y, 'player');
    escena.add.existing(this);
    escena.physics.add.existing(this);
    this.setScale(2);
    this.body.setSize(18, 28).setOffset(7, 2); // solo el dibujo, sin márgenes
    this.destino = null;
    this.teclas = escena.input.keyboard.addKeys('LEFT,RIGHT,A,D');
    const seguir = (p) => { this.destino = p.worldX; };
    escena.input.on('pointerdown', seguir);
    escena.input.on('pointermove', (p) => { if (p.isDown) seguir(p); });
  }

  // Se mueve por posición, no por velocidad: así no vibra con pantallas de 30 o 120 Hz.
  mover(dt) {
    const { LEFT, RIGHT, A, D } = this.teclas;
    const direccion = (RIGHT.isDown || D.isDown) - (LEFT.isDown || A.isDown);
    if (direccion) this.destino = null;
    const paso = (VELOCIDAD_JUGADOR * dt) / 1000;
    const avance = direccion
      ? direccion * paso * 0.35
      : Phaser.Math.Clamp((this.destino ?? this.x) - this.x, -paso, paso);
    const margen = this.displayWidth / 2;
    this.x = Phaser.Math.Clamp(this.x + avance, margen, ANCHO - margen);
  }
}
