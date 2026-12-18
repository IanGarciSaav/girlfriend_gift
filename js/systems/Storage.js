const CLAVE = 'regaloMariana.v1';

export function leer() {
  const base = { record: 0, vioComoJugar: false };
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE)) ?? {};
    return {
      record: Number.isFinite(datos.record) ? datos.record : base.record,
      vioComoJugar: datos.vioComoJugar === true,
    };
  } catch {
    return base; // modo privado o dato corrupto
  }
}

export function guardar(cambios) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), ...cambios }));
  } catch { /* sin almacenamiento el juego sigue funcionando */ }
}
