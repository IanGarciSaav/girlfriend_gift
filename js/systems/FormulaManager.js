// Pure logic: current formula, progress and selection per round.
export class FormulaManager {
  constructor(formulas, events) {
    this.formulas = formulas;
    this.events = events;
    this.current = null;
  }

  size(f) {
    return Object.values(f.atoms).reduce((a, b) => a + b, 0);
  }

  newRound(round) {
    // The largest allowed size grows with the round: 2, 3, 4...
    const smallest = Math.min(...this.formulas.map((f) => this.size(f)));
    const largest = Math.max(smallest, 1 + Math.ceil(round / 1.5));
    let options = this.formulas.filter((f) => this.size(f) <= largest && f !== this.current);
    if (!options.length) options = this.formulas;
    this.current = options[Math.floor(Math.random() * options.length)];
    this.progress = Object.fromEntries(Object.keys(this.current.atoms).map((s) => [s, 0]));
    return this.current;
  }

  missing() {
    return Object.keys(this.current.atoms).filter((s) => this.progress[s] < this.current.atoms[s]);
  }

  catchAtom(symbol) {
    if (!this.missing().includes(symbol)) {
      this.events.emit('lifeLost');
      return;
    }
    this.progress[symbol] += 1;
    this.events.emit('atomCaught', symbol);
    if (!this.missing().length) this.events.emit('formulaCompleted', this.current, this.size(this.current));
  }
}
