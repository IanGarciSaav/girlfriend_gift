// Lógica pura: fórmula actual, progreso y selección por ronda.
export class FormulaManager {
  constructor(formulas, eventos) {
    this.formulas = formulas;
    this.eventos = eventos;
    this.actual = null;
  }

  total(f) {
    return Object.values(f.atomos).reduce((a, b) => a + b, 0);
  }

  nuevaRonda(ronda) {
    // El tamaño máximo crece con la ronda: 2, 3, 4...
    const minimo = Math.min(...this.formulas.map((f) => this.total(f)));
    const maximo = Math.max(minimo, 1 + Math.ceil(ronda / 1.5));
    let opciones = this.formulas.filter((f) => this.total(f) <= maximo && f !== this.actual);
    if (!opciones.length) opciones = this.formulas;
    this.actual = opciones[Math.floor(Math.random() * opciones.length)];
    this.progreso = Object.fromEntries(Object.keys(this.actual.atomos).map((s) => [s, 0]));
    return this.actual;
  }

  faltantes() {
    return Object.keys(this.actual.atomos).filter((s) => this.progreso[s] < this.actual.atomos[s]);
  }

  atrapar(simbolo) {
    if (!this.faltantes().includes(simbolo)) {
      this.eventos.emit('vidaPerdida');
      return;
    }
    this.progreso[simbolo] += 1;
    this.eventos.emit('atomoAtrapado', simbolo);
    if (!this.faltantes().length) this.eventos.emit('formulaCompletada', this.actual, this.total(this.actual));
  }
}
