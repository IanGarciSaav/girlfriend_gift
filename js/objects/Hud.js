import { COLOR, num, texto } from '../estilo.js';
import { ATOMOS } from '../data/atomos.js';
import { VIDAS } from '../config.js';

// Fórmula objetivo como casillas de tabla periódica que se llenan al atrapar.
export class Hud {
  constructor(escena) {
    this.escena = escena;
    this.puntos = texto(escena, 12, 18, '', 20).setOrigin(0, 0.5);
    this.ronda = texto(escena, 180, 18, '', 16, COLOR.gris);
    this.vidas = Array.from({ length: VIDAS }, (_, i) => escena.add.image(342 - i * 26, 18, 'vida').setScale(2));
    this.formula = texto(escena, 180, 48, '', 30, COLOR.ambar);
    this.casillas = escena.add.container(0, 0);
  }

  actualizar({ puntaje, ronda, vidas, gestor }) {
    this.puntos.setText(`${puntaje}`);
    this.ronda.setText(`Ronda ${ronda}`);
    this.vidas.forEach((v, i) => v.setVisible(i < vidas));
    this.formula.setText(gestor.actual.formula);
    this.casillas.removeAll(true);
    const simbolos = Object.keys(gestor.actual.atomos);
    simbolos.forEach((s, i) => {
      const x = 180 + (i - (simbolos.length - 1) / 2) * 62;
      const llevo = gestor.progreso[s];
      const total = gestor.actual.atomos[s];
      const marco = this.escena.add.rectangle(x, 90, 54, 46, num(COLOR.noche))
        .setStrokeStyle(2, num(llevo === total ? COLOR.ambar : COLOR.gris));
      const alto = (46 * llevo) / total;
      const relleno = this.escena.add.rectangle(x, 113 - alto / 2, 54, alto, num(ATOMOS[s].color), 0.55);
      this.casillas.add([marco, relleno,
        texto(this.escena, x, 82, s, 20), texto(this.escena, x, 102, `${llevo}/${total}`, 14)]);
    });
  }
}
