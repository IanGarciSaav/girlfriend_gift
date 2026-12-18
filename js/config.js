// Ajustes del juego: cambiar la dificultad solo requiere editar este archivo.
export const DEBUG = false;          // true: colisiones, FPS y ronda inicial
export const RONDA_INICIAL = 1;      // solo se usa con DEBUG = true

export const ANCHO = 360;
export const ALTO = 640;

export const VIDAS = 3;
export const VELOCIDAD_CAIDA = 140;  // px/s en la ronda 1
export const AUMENTO_POR_RONDA = 0.07;
export const VELOCIDAD_MAXIMA = 360;
export const INTERVALO_ATOMOS = 750; // ms entre átomos
export const SENUELOS_BASE = 0.25;   // proporción de señuelos en la ronda 1
export const SENUELOS_PASO = 0.04;
export const SENUELOS_TOPE = 0.6;
export const MAX_SENUELOS_SEGUIDOS = 3;
export const PUNTOS_POR_ATOMO = 10;  // puntos de ronda = átomos de la fórmula × esto
export const VELOCIDAD_JUGADOR = 1200;
