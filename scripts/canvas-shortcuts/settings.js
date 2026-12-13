/**
 * Canvas Shortcuts settings. Per user: a master switch plus one switch for
 * each shortcut, in their own Configure Settings window. Each shortcut's label
 * shows its current keys, and active modules with their own target shortcuts
 * (SmartTarget, Monk's Little Details) are listed below. Any that share a key
 * with one of ours are listed as warnings at the top.
 */

import CONSTANTS from "../shared/constants.js";
import SettingsGroupDialog, { escapeHTML } from "../shared/settings-dialog.js";
import { relatedShortcuts } from "./bindings.js";
import { KEYS, RELATED_MODULES, toggleKey } from "./keys.js";
import { registerWarnings, warningsHTML, bindWarningLinks } from "../shared/settings-warnings.js";

const MODULE = CONSTANTS.MODULE_NAME;

/** Set by registerSettings: the shortcut list from index.js. */
let shortcuts = [];

function humanize(binding) {
  const ControlsConfig = foundry.applications.sidebar?.apps?.ControlsConfig;
  return ControlsConfig?.humanizeBinding(binding) ?? binding.key;
}

function keysHTML(bindings) {
  if (!bindings?.length) return `<kbd disabled>${escapeHTML(game.i18n.localize("CANVAS-SHORTCUTS.unbound"))}</kbd>`;
  return bindings.map((binding) => `<kbd>${escapeHTML(humanize(binding))}</kbd>`).join(" ");
}

/** The shortcuts this user can use: GM-only ones and missing controls are left out. */
function usableShortcuts() {
  return shortcuts.filter(
    ({ restricted, needs }) => (!restricted || game.user.isGM) && (!needs || ui.controls?.controls?.[needs]),
  );
}

/**
 * Other modules' target shortcuts, each with any of the given shortcuts of
 * ours that share its key.
 * @param {{action: string}[]} list  Our shortcuts to compare.
 */
function relatedRows(list) {
  const ours = list.map(({ action }) => ({
    name: game.i18n.localize(`CANVAS-SHORTCUTS.${action}-name`),
    bindings: game.keybindings.get(MODULE, action),
  }));
  return relatedShortcuts(RELATED_MODULES, ours, {
    activeModule: (id) => {
      const mod = game.modules.get(id);
      return mod?.active ? { title: mod.title } : null;
    },
    shortcut: (id, action) => {
      const registered = game.keybindings.actions.get(`${id}.${action}`);
      if (!registered) return null;
      return { name: game.i18n.localize(registered.name), bindings: game.keybindings.get(id, action) };
    },
  });
}

/** A warning for each shortcut of ours that's on and shares a key with another module's. */
function shortcutClashes() {
  if (!game.settings.get(MODULE, KEYS.ENABLED)) return [];
  const on = usableShortcuts().filter(({ action }) => game.settings.get(MODULE, toggleKey(action)));
  return relatedRows(on).flatMap((row) =>
    row.clashes.map((ours) => ({
      message: "CANVAS-SHORTCUTS.clash-warning",
      fix: { app: "ControlsConfig" },
      data: { ours, module: row.module, theirs: row.name },
    })),
  );
}

class CanvasShortcutsSettings extends SettingsGroupDialog {
  static MODULE = MODULE;
  static DEFAULT_OPTIONS = {
    id: "dmm-canvas-shortcuts-settings",
    classes: ["dmm-quality-of-life"],
    window: { title: "CANVAS-SHORTCUTS.name", icon: "fa-solid fa-keyboard" },
  };

  get settingKeys() {
    return [KEYS.ENABLED, ...usableShortcuts().map(({ action }) => toggleKey(action))];
  }

  _labelHTML(key, cfg) {
    const label = super._labelHTML(key, cfg);
    const shortcut = shortcuts.find(({ action }) => toggleKey(action) === key);
    if (!shortcut) return label;
    return `${label} ${keysHTML(game.keybindings.get(MODULE, shortcut.action))}`;
  }

  _headerHTML() {
    return warningsHTML(shortcutClashes());
  }

  async _replaceHTML(result, content) {
    await super._replaceHTML(result, content);
    bindWarningLinks(content);
  }

  /** Other modules' target shortcuts, so overlaps with ours are easy to spot. */
  _extraHTML() {
    const rows = relatedRows(usableShortcuts());
    if (!rows.length) return "";

    const items = rows
      .map(
        (row) => `
			<div class="form-group">
				<label>${escapeHTML(row.module)}: ${escapeHTML(row.name)} ${keysHTML(row.bindings)}</label>
			</div>`,
      )
      .join("");
    return `
			<fieldset>
				<legend>${escapeHTML(game.i18n.localize("CANVAS-SHORTCUTS.related-legend"))}</legend>
				<p class="hint">${escapeHTML(game.i18n.localize("CANVAS-SHORTCUTS.related-hint"))}</p>
				${items}
			</fieldset>`;
  }
}

/** @param {{action: string, restricted?: boolean, needs?: string}[]} list  The shortcuts, in display order. */
export function registerSettings(list) {
  shortcuts = list;
  registerWarnings(shortcutClashes);

  game.settings.registerMenu(MODULE, "canvas-shortcuts-menu", {
    name: "CANVAS-SHORTCUTS.name",
    label: "CANVAS-SHORTCUTS.label",
    hint: "CANVAS-SHORTCUTS.hint",
    icon: "fa-solid fa-keyboard",
    type: CanvasShortcutsSettings,
    restricted: false,
  });

  game.settings.register(MODULE, KEYS.ENABLED, {
    name: "CANVAS-SHORTCUTS.enabled-name",
    hint: "CANVAS-SHORTCUTS.enabled-hint",
    scope: "client",
    config: false,
    type: Boolean,
    default: false,
  });

  for (const { action } of list) {
    game.settings.register(MODULE, toggleKey(action), {
      name: `CANVAS-SHORTCUTS.${action}-name`,
      hint: `CANVAS-SHORTCUTS.${action}-hint`,
      scope: "client",
      config: false,
      type: Boolean,
      default: true,
    });
  }
}
