import { WIDTH, HEIGHT, SCALE } from '../config.js';
import { COLOR } from '../theme.js';

// Two black screens with the gift message before the menu.
// Any tap or key skips the whole opening.
const LINES = ['Mi regalo de\nnavidad para\nMariana', 'Disfrútalo,\nte quiero <3'];
const TYPE_MS = 35;   // ms per letter while the sentence appears
const ERASE_MS = 20;  // ms per letter while it disappears
const HOLD_MS = 1100; // pause with the full sentence on screen
const GAP_MS = 350;   // black pause between sentences

export class IntroScene extends Phaser.Scene {
  constructor() { super('Intro'); }

  create() {
    this.cameras.main.setZoom(SCALE).centerOn(WIDTH / 2, HEIGHT / 2);
    this.add.rectangle(0, 0, WIDTH, HEIGHT, 0x000000).setOrigin(0);
    // fixedWidth and top origin keep centered lines steady while letters are added.
    this.text = this.add.text(WIDTH / 2, 250, '', {
      fontFamily: 'Pixelify, monospace', fontSize: '28px', color: COLOR.white,
      resolution: SCALE, align: 'center', fixedWidth: 320,
    }).setOrigin(0.5, 0);
    this.sentence = 0;
    this.shown = 0;
    this.timer = null;
    this.ended = false;
    this.input.on('pointerdown', this.skip, this);
    this.input.keyboard.on('keydown', this.skip, this);
    this.events.once('shutdown', () => {
      this.input.off('pointerdown', this.skip, this);
      this.input.keyboard.off('keydown', this.skip, this);
      if (this.timer) this.timer.remove(false);
    });
    this.schedule(GAP_MS, this.start);
  }

  schedule(delay, fn) {
    if (this.timer) this.timer.remove(false);
    this.timer = this.time.delayedCall(delay, fn, [], this);
  }

  start() {
    if (this.sentence >= LINES.length) { this.end(); return; }
    this.full = LINES[this.sentence];
    this.shown = 0;
    this.text.setColor(this.sentence === 0 ? COLOR.white : COLOR.amber).setText('');
    this.type();
  }

  type() {
    this.shown += 1;
    this.text.setText(this.full.slice(0, this.shown));
    if (this.shown < this.full.length) this.schedule(TYPE_MS, this.type);
    else this.schedule(HOLD_MS, this.erase);
  }

  erase() {
    this.shown -= 1;
    this.text.setText(this.full.slice(0, this.shown));
    if (this.shown > 0) { this.schedule(ERASE_MS, this.erase); return; }
    this.sentence += 1;
    this.schedule(GAP_MS, this.start);
  }

  end() {
    if (this.ended) return;
    this.ended = true;
    this.scene.start('Menu');
  }

  skip() {
    if (this.ended) return;
    this.end();
  }
}
