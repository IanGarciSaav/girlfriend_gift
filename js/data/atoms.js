// Molecular model colors (CPK convention), using the game palette.
export const ATOMS = {
  H: { color: '#f4f4f4', ink: '#1a1c2c' },
  O: { color: '#b13e53', ink: '#f4f4f4' },
  C: { color: '#566c86', ink: '#f4f4f4' },
  N: { color: '#3b5dc9', ink: '#f4f4f4' },
  Na: { color: '#5d275d', ink: '#f4f4f4' },
  Cl: { color: '#a7f070', ink: '#1a1c2c' },
  Ca: { color: '#257179', ink: '#f4f4f4' },
};

// Shown only on the menu. Anything in ATOMS also falls during the game.
export const MENU_ATOMS = {
  I: { color: '#5d275d', ink: '#f4f4f4' },
  Lv: { color: '#b13e53', ink: '#f4f4f4' },
  U: { color: '#257179', ink: '#f4f4f4' },
};
