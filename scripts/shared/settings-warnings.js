/**
 * Things that need the user's attention: clashes with other modules and
 * missing setup. They're listed at the top of this module's page in Configure
 * Settings, and a feature's dialog can show its own at the top too.
 *
 * Each feature registers a function returning its current warnings for this
 * user. A warning's message is an i18n key. In its text, {feature} becomes a
 * link to our settings window for the feature, [text] becomes a link to the
 * window that fixes it, and any other {name} is filled from `data`.
 */

import CONSTANTS from "./constants.js";
import { escapeHTML } from "./settings-dialog.js";

const MODULE = CONSTANTS.MODULE_NAME;

/**
 * @typedef {object} SettingsWarning
 * @property {string} message  i18n key, using the placeholders above.
 * @property {string} [feature]  Our menu key, without the module prefix.
 * @property {{menu?: string, app?: string}} [fix]  A registered menu's full key, or the name of
 *   a core window in foundry.applications.sidebar.apps (ModuleManagement, ControlsConfig).
 * @property {Record<string, string>} [data]  Plain-text values for the message.
 */

/** @type {(() => SettingsWarning[])[]} */
const sources = [];

/** @param {() => SettingsWarning[]} source */
export function registerWarnings(source) {
  sources.push(source);
}

/** Open a window class, or bring it forward if it's already open. */
function openWindow(Window) {
  const open = foundry.applications.instances.get(Window.DEFAULT_OPTIONS?.id);
  if (open) open.bringToFront();
  else new Window().render(true);
}

/** The window class a fix or feature link opens, or null when there isn't one. */
function target({ menu, app } = {}) {
  if (menu) return game.settings.menus.get(menu)?.type ?? null;
  if (app) return foundry.applications.sidebar?.apps?.[app] ?? null;
  return null;
}

function linkHTML(text, attrs) {
  const data = Object.entries(attrs).map(([k, v]) => `data-${k}="${escapeHTML(v)}"`).join(" ");
  return `<a class="dmm-settings-warning-link" ${data}>${text}</a>`;
}

/** A link to a fix's window, or plain text when it isn't available. */
function fixHTML(text, fix) {
  if (!target(fix)) return text;
  return fix.menu ? linkHTML(text, { "dmm-menu": fix.menu }) : linkHTML(text, { "dmm-app": fix.app });
}

function menuName(key) {
  const name = game.settings.menus.get(key)?.name ?? key;
  return game.i18n.has(name) ? game.i18n.localize(name) : name;
}

/**
 * One warning as a banner.
 * @param {SettingsWarning} warning
 * @param {{linkFeature?: boolean}} [options]  Off inside the feature's own window.
 */
function warningHTML(warning, { linkFeature = true } = {}) {
  // Links go in before the data, so a bracket in a module's title stays text.
  let text = escapeHTML(game.i18n.localize(warning.message)).replace(/\[(.+?)\]/, (match, label) =>
    fixHTML(label, warning.fix),
  );
  if (warning.feature) {
    const key = `${MODULE}.${warning.feature}`;
    const name = escapeHTML(menuName(key));
    text = text.replace("{feature}", () => (linkFeature ? fixHTML(name, { menu: key }) : name));
  }
  text = text.replace(/\{(\w+)\}/g, (match, name) => (name in (warning.data ?? {}) ? escapeHTML(warning.data[name]) : match));
  return `<div class="notification warning"><p>${text}</p></div>`;
}

/**
 * The warning block, or "" when there are none.
 * @param {SettingsWarning[]} warnings
 * @param {{linkFeature?: boolean}} [options]
 */
export function warningsHTML(warnings, options) {
  if (!warnings.length) return "";
  return `<div class="dmm-settings-warnings">${warnings.map((w) => warningHTML(w, options)).join("")}</div>`;
}

/** Make the links inside a rendered warning block open their windows. */
export function bindWarningLinks(root) {
  for (const link of root.querySelectorAll(".dmm-settings-warning-link")) {
    link.addEventListener("click", (ev) => {
      ev.preventDefault();
      const Window = target({ menu: link.dataset.dmmMenu, app: link.dataset.dmmApp });
      if (Window) openWindow(Window);
    });
  }
}

/**
 * Put every current warning at the top of this module's Configure Settings
 * page, replacing any already there. Our menu buttons find the page, whatever
 * core calls its sections.
 * @param {ParentNode} root  The Configure Settings window.
 */
function listWarnings(root) {
  const page = root
    .querySelector(`button[data-action="openSubmenu"][data-key^="${MODULE}."]`)
    ?.closest(".form-group")?.parentElement;
  if (!page) return;
  page.querySelector(":scope > .dmm-settings-warnings")?.remove();
  const html = warningsHTML(sources.flatMap((source) => source()));
  if (!html) return;
  page.insertAdjacentHTML("afterbegin", html);
  bindWarningLinks(page.querySelector(":scope > .dmm-settings-warnings"));
}

/** Update the list in an open Configure Settings, e.g. after a setting it depends on changes. */
export function refreshWarnings() {
  const sheet = game.settings.sheet;
  if (sheet?.rendered) listWarnings(sheet.element);
}

Hooks.on("renderSettingsConfig", (app, html) => listWarnings(html));
