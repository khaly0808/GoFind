// Gives every person their own stable color for the initial-letter avatar.
// The same name always gets the same color, on every page.
// Every color keeps white text readable (contrast of at least 4.5 to 1).

export const AVATAR_COLORS = [
  "#214be8", // blue
  "#0f766e", // teal
  "#c2410c", // orange
  "#7c3aed", // violet
  "#be185d", // rose
  "#0369a1", // sky
  "#15803d", // green
  "#4338ca", // indigo
  "#a21caf", // fuchsia
  "#b91c1c", // red
  "#0e7490", // cyan
  "#a16207", // gold
  "#4d7c0f", // olive
  "#9a3412", // brown
  "#334155", // slate
  "#db2777", // pink
];

// FNV-1a hash: spreads similar names across the palette, so neighbours rarely match
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Pass the person's name. Pass their id as the second argument if you want the
// color to stay the same even when they rename themselves.
export function avatarColor(name = "", seed = "") {
  const key = (seed || name).toString().trim().toLowerCase() || "?";
  return AVATAR_COLORS[hash(key) % AVATAR_COLORS.length];
}
