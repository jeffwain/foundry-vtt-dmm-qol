/** Setting and keybinding keys for the Canvas Shortcuts feature. */

export const KEYS = {
  ENABLED: "canvas-shortcuts-enabled",
};

export const ACTIONS = {
  SELECT: "canvas-shortcut-select",
  DRAW: "canvas-shortcut-draw",
  DRAW_ALT: "canvas-shortcut-draw-alt",
  WALLS: "canvas-shortcut-walls",
  CLEAR_TARGETS: "canvas-shortcut-clear-targets",
  CLEAR_ALL_TARGETS: "canvas-shortcut-clear-all-targets",
};

/** The setting that turns one shortcut on or off. */
export function toggleKey(action) {
  return `${action}-on`;
}

/**
 * Other modules' shortcuts shown in the Canvas Shortcuts window when the
 * module is active, since they do the same job as X and Alt+X.
 */
export const RELATED_MODULES = [
  { id: "smarttarget", actions: ["clearAllTargets"] },
  { id: "monks-little-details", actions: ["release-targets"] },
];
