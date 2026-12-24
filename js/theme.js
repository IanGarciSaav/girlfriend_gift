import { WIDTH, HEIGHT, SCALE } from './config.js';
import { BACKGROUNDS } from './data/backgrounds.js';
import { isMuted, toggleMute } from './systems/Audio.js';

// Sweetie 16 palette (Lospec) and text styles shared by every screen.
export const COLOR = {
  night: '#1a1c2c', plum: '#5d275d', red: '#b13e53', amber: '#ffcd75',
  green: '#38b764', navy: '#29366f', white: '#f4f4f4', gray: '#94b0c2', slate: '#333c57',
};

export const toNumber = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;

export function addText(scene, x, y, content, size = 20, color = COLOR.white) {
  return scene.add.text(x, y, content, {
    fontFamily: 'Pixelify, monospace', fontSize: `${size}px`, color, resolution: SCALE,
    align: 'center', wordWrap: { width: 320 },
  }).setOrigin(0.5);
}

// 240×56 button: larger than the 44×44 px touch target on a 360 px wide screen.
export function addButton(scene, y, label, onPress, primary = true) {
  const box = scene.add.rectangle(180, y, 240, 56, toNumber(primary ? COLOR.amber : COLOR.slate))
    .setStrokeStyle(4, toNumber(COLOR.night))
    .setInteractive({ useHandCursor: true })
    .on('pointerup', onPress);
  addText(scene, 180, y, label, 24, primary ? COLOR.night : COLOR.white);
  return box;
}

// 44×44 touch target with the speaker icon on top.
export function addMuteButton(scene, x = 332, y = 28) {
  const box = scene.add.rectangle(x, y, 44, 44, toNumber(COLOR.night), 0.55)
    .setStrokeStyle(2, toNumber(COLOR.gray))
    .setInteractive({ useHandCursor: true });
  const icon = scene.add.image(x, y, isMuted() ? 'mute-off' : 'mute-on').setScale(2);
  box.on('pointerup', () => icon.setTexture(toggleMute(scene) ? 'mute-off' : 'mute-on'));
  return box;
}

// Picks a city different from the current one; every scene draws whatever is picked.
export function pickBackground(scene) {
  const current = scene.registry.get('background');
  scene.registry.set('background', Phaser.Utils.Array.GetRandom(BACKGROUNDS.filter((b) => b !== current)));
}

// Every scene calls this first: it also zooms the camera so positions stay in 360×640 units.
// dim: extra darkness for screens full of text.
export function addBackground(scene, dim = 0) {
  scene.cameras.main.setZoom(SCALE).centerOn(WIDTH / 2, HEIGHT / 2);
  const { key, offsetX, veil } = scene.registry.get('background');
  // The city is 324 px tall: scale 2 covers 640 units; tall phones need 3 to reach the top.
  const s = HEIGHT > 648 ? 3 : 2;
  scene.add.image(-offsetX * s, HEIGHT, key).setOrigin(0, 1).setScale(s);
  scene.add.rectangle(0, 0, WIDTH, HEIGHT, toNumber(COLOR.night), veil + dim).setOrigin(0);
  // Rooftop ledge, so she does not float.
  scene.add.rectangle(0, HEIGHT - 40, WIDTH, 40, toNumber(COLOR.slate)).setOrigin(0);
  scene.add.rectangle(0, HEIGHT - 40, WIDTH, 3, toNumber(COLOR.gray)).setOrigin(0);
}
