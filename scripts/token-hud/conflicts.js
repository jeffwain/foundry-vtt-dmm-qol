/**
 * Other modules that do part of the Token HUD's job. While one is on, that
 * part of ours stands aside, and the settings explain why instead of a popup.
 */

import CONSTANTS from "../shared/constants.js";
import { KEYS } from "./keys.js";

const MODULE = CONSTANTS.MODULE_NAME;

function customDnd5eOn(key) {
  return game.settings.settings.has(`custom-dnd5e.${key}`) && game.settings.get("custom-dnd5e", key);
}

/**
 * Another module that rescales the HUD. Both patching it would double the
 * scale, so ours stands aside while one is on.
 * @returns {string|null} The localization key explaining the conflict, or null.
 */
export function scalingConflict() {
  if (game.modules.get("illandril-token-hud-scale")?.active) return "TOKEN-HUD.conflict-illandril";
  if (customDnd5eOn("token-hud-improvements")) return "TOKEN-HUD.conflict-custom-dnd5e";
  return null;
}

/**
 * Custom D&D 5e's "Toggle Status Effects on Selected" copies statuses too.
 * With both on, exhaustion would go up twice per click and both would race to
 * create the same effect, so ours stands aside. Its setting reloads on change.
 */
export function multiSelectConflict() {
  return customDnd5eOn("toggle-status-effect-on-selected-tokens");
}

const FEATURE = "token-hud-menu";
// Custom D&D 5e's Configure Interface menu holds both of its conflicting settings.
const CUSTOM_DND5E_INTERFACE = { menu: "custom-dnd5e.interface-menu" };

/**
 * Conflicts that matter with the current settings, for the GM: none while
 * the feature they'd affect is off.
 * @returns {import("../shared/settings-warnings.js").SettingsWarning[]}
 */
export function hudConflicts() {
  const get = (key) => game.settings.get(MODULE, key);
  if (!game.user.isGM || !get(KEYS.ENABLED)) return [];
  const conflicts = [];
  const scaling = scalingConflict();
  if (scaling) {
    const fix = scaling === "TOKEN-HUD.conflict-illandril" ? { app: "ModuleManagement" } : CUSTOM_DND5E_INTERFACE;
    conflicts.push({ message: scaling, feature: FEATURE, fix });
  }
  if (get(KEYS.MULTI_SELECT) && multiSelectConflict()) {
    conflicts.push({ message: "TOKEN-HUD.conflict-custom-dnd5e-multi-select", feature: FEATURE, fix: CUSTOM_DND5E_INTERFACE });
  }
  return conflicts;
}
