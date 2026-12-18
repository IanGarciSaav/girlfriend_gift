import * as C from '../config.js';

// Decide qué átomo cae y a qué velocidad.
export class Spawner {
  constructor(simbolos) {
    this.simbolos = simbolos;
    this.seguidos = 0; // señuelos consecutivos
  }

  velocidad(ronda) {
    return Math.min(C.VELOCIDAD_MAXIMA, C.VELOCIDAD_CAIDA * (1 + C.AUMENTO_POR_RONDA) ** (ronda - 1));
  }

  siguiente(ronda, faltantes) {
    const senuelos = this.simbolos.filter((s) => !faltantes.includes(s));
    const proporcion = Math.min(C.SENUELOS_TOPE, C.SENUELOS_BASE + C.SENUELOS_PASO * (ronda - 1));
    const esSenuelo = senuelos.length > 0 && this.seguidos < C.MAX_SENUELOS_SEGUIDOS && Math.random() < proporcion;
    this.seguidos = esSenuelo ? this.seguidos + 1 : 0;
    const lista = esSenuelo ? senuelos : faltantes;
    return lista[Math.floor(Math.random() * lista.length)];
  }
}
