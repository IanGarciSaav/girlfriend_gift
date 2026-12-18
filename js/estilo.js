// Paleta Sweetie 16 (Lospec) y estilos de texto compartidos por todas las pantallas.
export const COLOR = {
  noche: '#1a1c2c', ciruela: '#5d275d', rojo: '#b13e53', ambar: '#ffcd75',
  verde: '#38b764', marino: '#29366f', blanco: '#f4f4f4', gris: '#94b0c2', pizarra: '#333c57',
};

export const num = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;

export function texto(escena, x, y, contenido, tam = 20, color = COLOR.blanco) {
  return escena.add.text(x, y, contenido, {
    fontFamily: 'Pixelify, monospace', fontSize: `${tam}px`, color,
    align: 'center', wordWrap: { width: 320 },
  }).setOrigin(0.5);
}

// Botón de 240×56: supera los 44×44 px táctiles en una pantalla de 360 px de ancho.
export function boton(escena, y, etiqueta, alPulsar, principal = true) {
  const fondo = escena.add.rectangle(180, y, 240, 56, num(principal ? COLOR.ambar : COLOR.pizarra))
    .setStrokeStyle(4, num(COLOR.noche))
    .setInteractive({ useHandCursor: true })
    .on('pointerup', alPulsar);
  texto(escena, 180, y, etiqueta, 24, principal ? COLOR.noche : COLOR.blanco);
  return fondo;
}
