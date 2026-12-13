/**
 * Token HUD — replaces Illandril's Token HUD Scale for v14.
 *
 * Scales the placeable HUDs partway with zoom and keeps their parts outside the
 * token (scale.js), pins HUD menus inside the visible canvas (palettes.js),
 * gives the GM a hover HP tab that opens the HUD (hover.js), copies status
 * and movement changes to every selected token (multi-select.js), and adds a
 * Clear button, a reduce-level shortcut and a hint to the status menu
 * (status-menu.js). Conflicts with other modules are listed in the settings
 * (conflicts.js).
 */

import { registerSettings, getHudSettings } from "./settings.js";
import { scalingConflict, multiSelectConflict, hudConflicts } from "./conflicts.js";
import { registerWarnings } from "../shared/settings-warnings.js";
import { startScaling, writeHudVars, rerenderOpenHuds } from "./scale.js";
import { startPalettes } from "./palettes.js";
import { startHover } from "./hover.js";
import { startMultiSelect } from "./multi-select.js";
import { startStatusMenu } from "./status-menu.js";

function refreshAll() {
  writeHudVars();
  rerenderOpenHuds();
}

Hooks.once("init", () => registerSettings(refreshAll));
registerWarnings(hudConflicts);

Hooks.once("ready", () => {
  if (!getHudSettings().enabled) return;

  if (!scalingConflict()) startScaling();
  startPalettes();
  startHover();
  if (!multiSelectConflict()) startMultiSelect(() => getHudSettings().multiSelect);
  startStatusMenu();
});
