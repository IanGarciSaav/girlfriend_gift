import * as C from '../config.js';

// Decides which atom falls and how fast.
export class Spawner {
  constructor(symbols) {
    this.symbols = symbols;
    this.streak = 0; // consecutive decoys
  }

  speed(round) {
    return Math.min(C.MAX_SPEED, C.FALL_SPEED * (1 + C.SPEED_INCREASE) ** (round - 1));
  }

  next(round, missing) {
    const decoys = this.symbols.filter((s) => !missing.includes(s));
    const share = Math.min(C.DECOY_CAP, C.DECOY_BASE + C.DECOY_STEP * (round - 1));
    const isDecoy = decoys.length > 0 && this.streak < C.MAX_DECOY_STREAK && Math.random() < share;
    this.streak = isDecoy ? this.streak + 1 : 0;
    const pool = isDecoy ? decoys : missing;
    return pool[Math.floor(Math.random() * pool.length)];
  }
}
