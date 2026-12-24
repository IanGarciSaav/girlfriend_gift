import { SENSITIVITY, SENSITIVITY_STEPS } from '../config.js';

const KEY = 'regaloMariana.v1'; // renaming this would erase saved records

export function load() {
  const defaults = { record: 0, sawHowTo: false, muted: false, sensitivity: SENSITIVITY };
  try {
    const data = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return {
      record: Number.isFinite(data.record) ? data.record : defaults.record,
      sawHowTo: data.sawHowTo === true,
      muted: data.muted === true,
      sensitivity: SENSITIVITY_STEPS.includes(data.sensitivity) ? data.sensitivity : defaults.sensitivity,
    };
  } catch {
    return defaults; // private mode or corrupt data
  }
}

export function save(changes) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...load(), ...changes }));
  } catch { /* the game still works without storage */ }
}
