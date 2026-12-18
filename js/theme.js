// Sweetie 16 palette (Lospec) and text styles shared by every screen.
export const COLOR = {
  night: '#1a1c2c', plum: '#5d275d', red: '#b13e53', amber: '#ffcd75',
  green: '#38b764', navy: '#29366f', white: '#f4f4f4', gray: '#94b0c2', slate: '#333c57',
};

export const toNumber = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;

export function addText(scene, x, y, content, size = 20, color = COLOR.white) {
  return scene.add.text(x, y, content, {
    fontFamily: 'Pixelify, monospace', fontSize: `${size}px`, color,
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
