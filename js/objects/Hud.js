import { COLOR, toNumber, addText } from '../theme.js';
import { ATOMS } from '../data/atoms.js';
import { LIVES, WIDTH } from '../config.js';

// Pixelify's H looks like a W, so formulas and symbols use the atoms' font.
const plain = (text) => text.setFontFamily('monospace').setFontStyle('bold');

// Target formula drawn as periodic table tiles that fill up as atoms are caught.
export class Hud {
  constructor(scene) {
    this.scene = scene;
    scene.add.rectangle(0, 0, WIDTH, 120, toNumber(COLOR.night), 0.65).setOrigin(0); // readable on pale skies
    this.score = addText(scene, 12, 18, '', 20).setOrigin(0, 0.5);
    this.round = addText(scene, 180, 18, '', 16, COLOR.gray);
    this.hearts = Array.from({ length: LIVES }, (_, i) => scene.add.image(342 - i * 26, 18, 'life').setScale(2));
    this.formula = plain(addText(scene, 180, 48, '', 30, COLOR.amber));
    this.tiles = scene.add.container(0, 0);
  }

  update({ score, round, lives, manager }) {
    this.score.setText(`${score}`);
    this.round.setText(`Ronda ${round}`);
    this.hearts.forEach((h, i) => h.setVisible(i < lives));
    this.formula.setText(manager.current.formula);
    this.tiles.removeAll(true);
    const symbols = Object.keys(manager.current.atoms);
    symbols.forEach((s, i) => {
      const x = 180 + (i - (symbols.length - 1) / 2) * 62;
      const caught = manager.progress[s];
      const needed = manager.current.atoms[s];
      const frame = this.scene.add.rectangle(x, 90, 54, 46, toNumber(COLOR.night))
        .setStrokeStyle(2, toNumber(caught === needed ? COLOR.amber : COLOR.gray));
      const height = (46 * caught) / needed;
      const fill = this.scene.add.rectangle(x, 113 - height / 2, 54, height, toNumber(ATOMS[s].color), 0.55);
      this.tiles.add([frame, fill,
        plain(addText(this.scene, x, 82, s, 20)), addText(this.scene, x, 102, `${caught}/${needed}`, 14)]);
    });
  }
}
