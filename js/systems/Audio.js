import { load, save } from './Storage.js';

const MUSIC_VOLUME = 0.35;
const SFX_VOLUME = 0.6;

// Phaser shares one sound manager between scenes, so music keeps playing across screens.
// Phaser fades its mute gain, so its mute value lags; this flag is the source of truth.
let muted = false;

export function initAudio(scene) {
  muted = load().muted === true;
  scene.sound.mute = muted;
}

export function startMusic(scene) {
  const music = scene.sound.get('music') ?? scene.sound.add('music', { loop: true, volume: MUSIC_VOLUME });
  if (!music.isPlaying) music.play();
}

export function playSfx(scene, key) {
  scene.sound.play(key, { volume: SFX_VOLUME });
}

export function isMuted() {
  return muted;
}

export function toggleMute(scene) {
  muted = !muted;
  scene.sound.mute = muted;
  save({ muted });
  return muted;
}
