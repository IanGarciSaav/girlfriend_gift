// Game settings: changing the difficulty only requires editing this file.
export const DEBUG = false;          // true: hitboxes, FPS and start round
export const START_ROUND = 1;        // only used when DEBUG = true

export const WIDTH = 360;
export const HEIGHT = 640;
export const SCALE = 3;             // canvas pixels per game unit; use 2 if a phone runs slow

export const LIVES = 3;
export const FALL_SPEED = 140;       // px/s in round 1
export const SPEED_INCREASE = 0.07;  // per round
export const MAX_SPEED = 360;
export const SPAWN_INTERVAL = 750;   // ms between atoms
export const DECOY_BASE = 0.25;      // share of decoys in round 1
export const DECOY_STEP = 0.04;
export const DECOY_CAP = 0.6;
export const MAX_DECOY_STREAK = 3;
export const POINTS_PER_ATOM = 10;   // round points = atoms in the formula × this
export const PLAYER_SPEED = 1200;
export const SENSITIVITY = 1;        // default movement multiplier; must be one of the steps
export const SENSITIVITY_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2]; // menu choices, saved per device
