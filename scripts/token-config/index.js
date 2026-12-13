/**
 * Token Config — adds a "Prototype" button to a placed token's settings
 * header that swaps the window for the actor's prototype token settings.
 *
 * Core has no hook for frame buttons, so the button is added to the header on
 * render, left of the controls menu.
 */

import CONSTANTS from "../shared/constants.js";
import { KEYS } from "./keys.js";

const MODULE = CONSTANTS.MODULE_NAME;
const BUTTON_CLASS = "dmm-prototype-button";

/** The world actor behind a placed token, if this user may edit its prototype. */
function prototypeActor(token) {
  const actor = token?.baseActor;
  // Same check PrototypeTokenConfig uses for isVisible.
  if (!actor?.isOwner || !game.user.can("TOKEN_CONFIGURE")) return null;
  return actor;
}

function switchToPrototype(app, actor) {
  const { left, top } = app.position;
  new CONFIG.Token.prototypeSheetClass({
    prototype: actor.prototypeToken,
    position: { left, top },
  }).render({ force: true });
  app.close();
}

function addButton(app) {
  const header = app.window?.header;
  if (!header || header.querySelector(`.${BUTTON_CLASS}`)) return;
  if (!game.settings.get(MODULE, KEYS.PROTOTYPE_BUTTON)) return;
  const actor = prototypeActor(app.document);
  if (!actor) return;

  const label = game.i18n.localize("TOKEN-CONFIG.prototype-label");
  const button = document.createElement("button");
  button.type = "button";
  button.className = `header-control ${BUTTON_CLASS}`;
  button.dataset.tooltip = game.i18n.localize("TOKEN-CONFIG.prototype-tooltip");
  button.innerHTML = `<i class="fa-solid fa-arrow-right-arrow-left" inert></i><span>${label}</span>`;
  button.addEventListener("click", (event) => {
    event.preventDefault();
    switchToPrototype(app, actor);
  });

  const anchor = app.window.controls ?? app.window.close;
  if (anchor) anchor.before(button);
  else header.append(button);
}

Hooks.once("init", () => {
  game.settings.register(MODULE, KEYS.PROTOTYPE_BUTTON, {
    name: "TOKEN-CONFIG.prototype-button-name",
    hint: "TOKEN-CONFIG.prototype-button-hint",
    scope: "client",
    config: true,
    type: Boolean,
    default: true,
  });
});

// Fires for TokenConfig and its subclasses, not PrototypeTokenConfig.
Hooks.on("renderTokenConfig", (app) => addButton(app));
