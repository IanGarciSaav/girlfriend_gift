import { WIDTH, HEIGHT, SCALE } from '../config.js';
import { COLOR } from '../theme.js';

// Opening: two black screens with the gift message, then a flowers animation.
// Any tap or key skips the whole opening.
const LINES = ['Mi regalo de\nnavidad para\nMariana', 'Disfrútalo,\nte quiero <3'];
const TYPE_MS = 35;   // ms per letter while the sentence appears
const ERASE_MS = 20;  // ms per letter while it disappears
const HOLD_MS = 1100; // pause with the full sentence on screen
const GAP_MS = 350;   // pause between screens
const STEM_COLOR = 0x38b764;
const LEAF_COLOR = 0x257179;
const PETAL_COUNT = 12;
// Five flowers; textures come from BootScene (flower-0 to flower-4).
const FLOWERS = [
  { x: 51, height: 210, tex: 1, petal: 0xd98fb8 },
  { x: 114, height: 260, tex: 0, petal: 0xb13e53 },
  { x: 180, height: 300, tex: 2, petal: 0xf4f4f4 },
  { x: 246, height: 260, tex: 3, petal: 0xffcd75 },
  { x: 309, height: 210, tex: 4, petal: 0xef7d57 },
];
const BLOOM_ORDER = [2, 1, 3, 0, 4]; // centre flower first
const BLOOM_STEP = 150;              // ms between flowers
const PETALS_MS = BLOOM_STEP * 4 + 1100; // petals start after the last bloom
const FLOWERS_HOLD_MS = 3300;        // time before fading out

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
    if (this.sentence >= LINES.length) { this.startFlowers(); return; }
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

  startFlowers() {
    this.flowers = this.add.container(0, 0);
    BLOOM_ORDER.forEach((index, step) => {
      const { x, height, tex } = FLOWERS[index];
      const top = HEIGHT - height;
      const delay = step * BLOOM_STEP;
      const stem = this.add.rectangle(x, HEIGHT, 6, height, STEM_COLOR)
        .setOrigin(0.5, 1).setScale(1, 0);
      const leafL = this.add.rectangle(x - 9, top + height * 0.45, 15, 6, LEAF_COLOR)
        .setAngle(-35).setScale(0);
      const leafR = this.add.rectangle(x + 9, top + height * 0.62, 15, 6, LEAF_COLOR)
        .setAngle(35).setScale(0);
      const head = this.add.image(x, top, `flower-${tex}`).setScale(0).setAngle(-5);
      this.flowers.add([stem, leafL, leafR, head]);
      this.tweens.add({ targets: stem, scaleY: 1, duration: 650, delay, ease: 'Cubic.easeOut' });
      const leaves = { targets: [leafL, leafR], scale: 1, duration: 250, delay: delay + 400, ease: 'Back.easeOut' };
      this.tweens.add(leaves);
      this.tweens.add({
        targets: head, scale: 3, duration: 420, delay: delay + 500, ease: 'Back.easeOut',
      });
      this.tweens.add({
        targets: head, angle: 5, duration: 1500, delay: delay + 950,
        yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    });
    this.schedule(PETALS_MS, this.startPetals);
    this.schedule(FLOWERS_HOLD_MS, this.fadeFlowers);
  }

  startPetals() {
    for (let i = 0; i < PETAL_COUNT; i++) {
      const { x, height, petal } = Phaser.Utils.Array.GetRandom(FLOWERS);
      const top = HEIGHT - height - 10;
      const p = this.add.rectangle(x + Phaser.Math.Between(-18, 18), top, 6, 6, petal).setAngle(45);
      this.flowers.add(p);
      this.tweens.add({
        targets: p, y: top + 220, x: p.x + Phaser.Math.Between(-30, 30),
        angle: 225, alpha: 0, duration: Phaser.Math.Between(1800, 2600),
        delay: i * 140, repeat: -1, ease: 'Sine.easeIn',
      });
    }
  }

  fadeFlowers() {
    this.tweens.add({
      targets: this.flowers, alpha: 0, duration: 600, ease: 'Sine.easeIn',
      onComplete: () => this.schedule(GAP_MS, this.end),
    });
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
