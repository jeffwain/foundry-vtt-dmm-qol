/**
 * Token Config — tweaks to the token settings windows:
 * - a "Prototype" button in a placed token's settings header that swaps the
 *   window for the actor's prototype token settings. Core has no hook for
 *   frame buttons, so it's added to the header on render.
 * - ticking Randomize Wildcard Images in the prototype settings turns the
 *   image path into its folder plus "*", so every image there is used.
 */

import { folderWildcard } from "./wildcard.js";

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

/**
 * Rewrite the image path when Randomize Wildcard Images is ticked. Listens in
 * the capture phase so the new path is in the form before core's change
 * handler reads it for the preview.
 */
function watchRandomImg(app) {
  const form = app.form;
  if (!form || form.dataset.dmmWildcardWatch) return;
  form.dataset.dmmWildcardWatch = "true";
  form.addEventListener("change", (event) => {
    if (event.target.name !== "randomImg" || !event.target.checked) return;
    const input = form.elements["texture.src"];
    if (!input) return;
    const wildcard = folderWildcard(input.value);
    if (wildcard !== input.value) input.value = wildcard;
  }, { capture: true });
}

// Fires for TokenConfig and its subclasses, not PrototypeTokenConfig.
Hooks.on("renderTokenConfig", (app) => addButton(app));
Hooks.on("renderPrototypeTokenConfig", (app) => watchRandomImg(app));
