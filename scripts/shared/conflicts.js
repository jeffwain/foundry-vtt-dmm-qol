/**
 * Conflicts with other modules, listed for the GM at the top of this module's
 * page in Configure Settings. Each feature registers a function that returns
 * its current conflicts.
 *
 * A conflict's message is an i18n key. In its text, {feature} becomes a link
 * to our settings window for the feature, and [text] becomes a link to the
 * window where the other module can be switched off.
 */

import CONSTANTS from "./constants.js";
import { escapeHTML } from "./settings-dialog.js";

const MODULE = CONSTANTS.MODULE_NAME;

/**
 * @typedef {object} Conflict
 * @property {string} message  i18n key, using the {feature} and [text] links above.
 * @property {string} feature  Our menu key, without the module prefix.
 * @property {{menu?: string, modules?: boolean}} fix  Another module's full menu key, or Manage Modules.
 */

/** @type {(() => Conflict[])[]} */
const sources = [];

/** @param {() => Conflict[]} source */
export function registerConflicts(source) {
  sources.push(source);
}

/**
 * Open a registered settings menu, or bring it forward if it's already open.
 * @returns {boolean} False when no such menu is registered.
 */
function openMenu(key) {
  const menu = game.settings.menus.get(key);
  if (!menu) return false;
  const open = foundry.applications.instances.get(menu.type.DEFAULT_OPTIONS?.id);
  if (open) open.bringToFront();
  else new menu.type().render(true);
  return true;
}

function openModuleManagement() {
  new foundry.applications.sidebar.apps.ModuleManagement().render(true);
}

function menuName(key) {
  const name = game.settings.menus.get(key)?.name ?? key;
  return game.i18n.has(name) ? game.i18n.localize(name) : name;
}

function linkHTML(text, attrs) {
  const data = Object.entries(attrs).map(([k, v]) => `data-${k}="${escapeHTML(v)}"`).join(" ");
  return `<a class="dmm-conflict-link" ${data}>${text}</a>`;
}

/**
 * One conflict as a warning banner.
 * @param {Conflict} conflict
 * @param {{linkFeature?: boolean}} [options]  Off inside the feature's own window.
 */
function conflictHTML(conflict, { linkFeature = true } = {}) {
  const featureKey = `${MODULE}.${conflict.feature}`;
  const feature = escapeHTML(menuName(featureKey));
  // A menu that isn't registered (its module is off or renamed it) stays plain text.
  const canFix = conflict.fix.modules || game.settings.menus.has(conflict.fix.menu);
  const text = escapeHTML(game.i18n.localize(conflict.message))
    .replace("{feature}", () => (linkFeature ? linkHTML(feature, { "dmm-menu": featureKey }) : feature))
    .replace(/\[(.+?)\]/, (match, label) => {
      if (!canFix) return label;
      return conflict.fix.modules ? linkHTML(label, { "dmm-modules": "" }) : linkHTML(label, { "dmm-menu": conflict.fix.menu });
    });
  return `<div class="notification warning"><p>${text}</p></div>`;
}

/**
 * The warning block for a list of conflicts, or "" when there are none.
 * @param {Conflict[]} conflicts
 * @param {{linkFeature?: boolean}} [options]
 */
export function conflictsHTML(conflicts, options) {
  if (!conflicts.length) return "";
  return `<div class="dmm-conflicts">${conflicts.map((c) => conflictHTML(c, options)).join("")}</div>`;
}

/** Make the links inside a rendered conflicts block open their windows. */
export function bindConflictLinks(root) {
  for (const link of root.querySelectorAll(".dmm-conflict-link")) {
    link.addEventListener("click", (ev) => {
      ev.preventDefault();
      if ("dmmModules" in link.dataset) openModuleManagement();
      else openMenu(link.dataset.dmmMenu);
    });
  }
}

/**
 * Put every active conflict at the top of this module's Configure Settings
 * page. Our menu buttons find the page, whatever core calls its sections.
 */
function listConflicts(root) {
  if (!game.user.isGM) return;
  const conflicts = sources.flatMap((source) => source());
  const page = root.querySelector(`button[data-action="openSubmenu"][data-key^="${MODULE}."]`)?.closest(".form-group")?.parentElement;
  if (!page || !conflicts.length || page.querySelector(":scope > .dmm-conflicts")) return;
  page.insertAdjacentHTML("afterbegin", conflictsHTML(conflicts));
  bindConflictLinks(page.querySelector(":scope > .dmm-conflicts"));
}

Hooks.on("renderSettingsConfig", (app, html) => listConflicts(html));
