import * as C from '../config.js';
import { COLOR, num, texto } from '../estilo.js';
import { ATOMOS } from '../data/atomos.js';
import { Atom } from '../objects/Atom.js';
import { Player } from '../objects/Player.js';
import { Hud } from '../objects/Hud.js';
import { FormulaManager } from '../systems/FormulaManager.js';
import { Spawner } from '../systems/Spawner.js';

const EVENTOS = ['atomoAtrapado', 'formulaCompletada', 'vidaPerdida', 'juegoTerminado'];

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    this.add.image(0, 0, 'fondo').setOrigin(0);
    this.ronda = C.DEBUG ? C.RONDA_INICIAL : 1;
    this.vidas = C.VIDAS;
    this.puntaje = 0;
    this.gestor = new FormulaManager(this.registry.get('formulas'), this.events);
    this.spawner = new Spawner(Object.keys(ATOMOS));
    this.gestor.nuevaRonda(this.ronda);

    this.player = new Player(this, 568);
    this.atomos = this.physics.add.group();
    this.physics.add.overlap(this.player, this.atomos, (_, atomo) => {
      const { simbolo } = atomo;
      atomo.destroy();
      if (this.vidas > 0) this.gestor.atrapar(simbolo);
    });
    this.hud = new Hud(this);
    this.aviso = texto(this, 180, 230, '', 30, COLOR.ambar);
    if (C.DEBUG) this.fps = texto(this, 320, 624, '', 14);

    this.events.on('atomoAtrapado', () => this.refrescar());
    this.events.on('formulaCompletada', (f, total) => this.completar(f, total));
    this.events.on('vidaPerdida', () => this.perderVida());
    this.events.on('juegoTerminado', (puntaje) => this.scene.start('GameOver', { puntaje }));

    this.reloj = this.time.addEvent({ delay: C.INTERVALO_ATOMOS, loop: true, callback: () => this.soltar() });
    this.crearPausa();
    this.events.once('shutdown', () => EVENTOS.forEach((e) => this.events.off(e)));
    this.refrescar();
  }

  soltar() {
    const simbolo = this.spawner.siguiente(this.ronda, this.gestor.faltantes());
    const x = Phaser.Math.Between(24, C.ANCHO - 24);
    new Atom(this, this.atomos, x, simbolo, this.spawner.velocidad(this.ronda));
  }

  completar(formula, total) {
    this.puntaje += total * C.PUNTOS_POR_ATOMO;
    this.atomos.clear(true, true); // lo que seguía cayendo no puede costar una vida
    this.aviso.setText(`¡${formula.nombre}!`);
    this.time.delayedCall(1200, () => this.aviso.setText(''));
    this.ronda += 1;
    this.gestor.nuevaRonda(this.ronda);
    this.refrescar();
  }

  perderVida() {
    this.vidas -= 1;
    this.cameras.main.shake(150, 0.01);
    this.refrescar();
    if (this.vidas <= 0) this.events.emit('juegoTerminado', this.puntaje);
  }

  refrescar() {
    this.hud.actualizar(this);
  }

  // Pausa al ocultar la pestaña o perder el foco; se reanuda con un toque o una tecla.
  crearPausa() {
    const velo = this.add.rectangle(0, 0, C.ANCHO, C.ALTO, num(COLOR.noche), 0.8).setOrigin(0);
    const rotulo = texto(this, 180, 320, 'En pausa\ntoca para continuar', 28);
    const capa = this.add.container(0, 0, [velo, rotulo]).setDepth(10).setVisible(false);
    const pausar = (si) => {
      capa.setVisible(si);
      this.physics.world[si ? 'pause' : 'resume']();
      this.reloj.paused = si;
      if (si) this.input.keyboard.resetKeys();
      this.player.destino = null;
    };
    const ocultar = () => pausar(true);
    const seguir = () => { if (capa.visible) pausar(false); };
    const { HIDDEN, BLUR } = Phaser.Core.Events;
    this.game.events.on(HIDDEN, ocultar).on(BLUR, ocultar);
    this.input.on('pointerup', seguir);
    this.input.keyboard.on('keydown', seguir);
    this.events.once('shutdown', () => this.game.events.off(HIDDEN, ocultar).off(BLUR, ocultar));
  }

  update(t, dt) {
    if (!this.physics.world.isPaused) this.player.mover(dt);
    if (this.fps) this.fps.setText(`${Math.round(this.game.loop.actualFps)} FPS`);
  }
}
