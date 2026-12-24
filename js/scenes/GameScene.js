import * as C from '../config.js';
import { COLOR, toNumber, addText, addBackground, pickBackground, addMuteButton } from '../theme.js';
import { ATOMS } from '../data/atoms.js';
import { Atom } from '../objects/Atom.js';
import { Player } from '../objects/Player.js';
import { Hud } from '../objects/Hud.js';
import { FormulaManager } from '../systems/FormulaManager.js';
import { Spawner } from '../systems/Spawner.js';
import { playSfx } from '../systems/Audio.js';

const EVENTS = ['atomCaught', 'formulaCompleted', 'lifeLost', 'gameFinished'];

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    pickBackground(this);
    addBackground(this);
    this.round = C.DEBUG ? C.START_ROUND : 1;
    this.lives = C.LIVES;
    this.score = 0;
    this.manager = new FormulaManager(this.registry.get('formulas'), this.events);
    this.spawner = new Spawner(Object.keys(ATOMS));
    this.manager.newRound(this.round);

    this.player = new Player(this, C.HEIGHT - 72);
    this.atoms = this.physics.add.group();
    this.physics.add.overlap(this.player, this.atoms, (_, atom) => {
      const { symbol } = atom;
      atom.destroy();
      if (this.lives > 0) this.manager.catchAtom(symbol);
    });
    this.hud = new Hud(this);
    addMuteButton(this, 330, 84);
    this.banner = addText(this, 180, 230, '', 30, COLOR.amber);
    if (C.DEBUG) this.fps = addText(this, 320, C.HEIGHT - 16, '', 14);

    this.events.on('atomCaught', () => { playSfx(this, 'catch'); this.refresh(); });
    this.events.on('formulaCompleted', (f, size) => this.completeFormula(f, size));
    this.events.on('lifeLost', () => { playSfx(this, 'wrong'); this.loseLife(); });
    this.events.on('gameFinished', (score) => this.scene.start('GameOver', { score }));

    this.spawnTimer = this.time.addEvent({ delay: C.SPAWN_INTERVAL, loop: true, callback: () => this.dropAtom() });
    this.createPause();
    this.events.once('shutdown', () => EVENTS.forEach((e) => this.events.off(e)));
    this.refresh();
  }

  dropAtom() {
    const symbol = this.spawner.next(this.round, this.manager.missing());
    const x = Phaser.Math.Between(24, C.WIDTH - 24);
    new Atom(this, this.atoms, x, symbol, this.spawner.speed(this.round));
  }

  completeFormula(formula, size) {
    playSfx(this, 'complete');
    this.score += size * C.POINTS_PER_ATOM;
    this.atoms.clear(true, true); // atoms still falling must not cost a life
    this.banner.setText(`¡${formula.name}!`);
    this.time.delayedCall(1200, () => this.banner.setText(''));
    this.round += 1;
    this.manager.newRound(this.round);
    this.refresh();
  }

  loseLife() {
    this.lives -= 1;
    // Phaser multiplies the shake by the zoom twice.
    this.cameras.main.shake(150, 0.01 / C.SCALE ** 2);
    this.refresh();
    if (this.lives <= 0) this.events.emit('gameFinished', this.score);
  }

  refresh() {
    this.hud.update(this);
  }

  // Pauses when the tab is hidden or loses focus; a tap or a key resumes.
  createPause() {
    const veil = this.add.rectangle(0, 0, C.WIDTH, C.HEIGHT, toNumber(COLOR.night), 0.8).setOrigin(0);
    const sign = addText(this, 180, C.HEIGHT / 2, 'En pausa\ntoca para continuar', 28);
    const layer = this.add.container(0, 0, [veil, sign]).setDepth(10).setVisible(false);
    const setPaused = (paused) => {
      layer.setVisible(paused);
      this.physics.world[paused ? 'pause' : 'resume']();
      this.spawnTimer.paused = paused;
      if (paused) this.input.keyboard.resetKeys();
      this.player.target = null;
    };
    const pause = () => setPaused(true);
    const resume = () => { if (layer.visible) setPaused(false); };
    const { HIDDEN, BLUR } = Phaser.Core.Events;
    this.game.events.on(HIDDEN, pause).on(BLUR, pause);
    this.input.on('pointerup', resume);
    this.input.keyboard.on('keydown', resume);
    this.events.once('shutdown', () => this.game.events.off(HIDDEN, pause).off(BLUR, pause));
  }

  update(t, dt) {
    if (!this.physics.world.isPaused) this.player.move(dt);
    if (this.fps) this.fps.setText(`${Math.round(this.game.loop.actualFps)} FPS`);
  }
}
