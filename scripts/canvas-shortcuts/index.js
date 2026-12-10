/**
 * Canvas Shortcuts — single keys for the canvas, off until the "Enable Canvas
 * Keyboard Shortcuts" setting is on. Each can be switched off on its own in
 * the Canvas Shortcuts settings window.
 *
 * - V: the select tool of whichever control is open. Twice: Tokens > Select.
 * - P: the Drawing tools with Draw Freehand. Twice: the drawing palette, set to Information.
 * - A: the same as P, while core's Left-Click to Release Objects is on.
 * - W: the Wall tools with the basic wall tool.
 * - X: clear your targets. Twice: also release your selected tokens.
 * - Alt+X (GM): clear everyone's targets.
 *
 * They're core keybindings, so they can be rebound under Configure Controls.
 * The tool keys only act when no token is selected: with one selected, they're
 * left to core (W moves the token). X and Alt+X act either way.
 */

import CONSTANTS from "../shared/constants.js";
import { ACTIONS, KEYS, toggleKey } from "./keys.js";
import { doublePressDetector } from "./double-press.js";
import { registerSettings } from "./settings.js";

const MODULE = CONSTANTS.MODULE_NAME;
const SOCKET = `module.${MODULE}`;
const DOUBLE_PRESS_MS = 400;

const isDoublePress = doublePressDetector(DOUBLE_PRESS_MS);

function isOn(action) {
  return game.settings.get(MODULE, KEYS.ENABLED) && game.settings.get(MODULE, toggleKey(action));
}

function isTyping(event) {
  const target = event?.target;
  return Boolean(target?.closest?.("input, textarea, select, [contenteditable]"));
}

/** Whether a shortcut may act on this key press. */
function canAct(action, context, withTokens) {
  if (!isOn(action) || !canvas?.ready || !ui.controls) return false;
  if (isTyping(context.event)) return false;
  return withTokens || !canvas.tokens?.controlled.length;
}

/** First of the tool names this control has, for names that differ by version. */
function firstTool(control, names) {
  return names.find((name) => control?.tools?.[name]);
}

/** Open a control (if this user has it), optionally with one of the given tools. */
async function openControl(controlName, toolNames = []) {
  const control = ui.controls.controls[controlName];
  if (!control) return false;
  await ui.controls.activate({ control: controlName, tool: firstTool(control, toolNames) });
  return true;
}

// V ---------------------------------------------------------------------------

async function selectTool(double) {
  if (double) return openControl("tokens", ["select"]);
  const control = ui.controls.control;
  if (!firstTool(control, ["select"])) return false;
  await ui.controls.activate({ control: control.name, tool: "select" });
  return true;
}

// P ---------------------------------------------------------------------------

function openDrawingPalette() {
  const Palette = foundry.applications.sheets?.palette?.DrawingPalette;
  if (!Palette) return null;
  return Array.from(foundry.applications.instances.values()).find((app) => app instanceof Palette && app.rendered) ?? null;
}

/**
 * Set the palette's Drawing Role select to Information. Core's v14 source
 * isn't in the API docs, so find it by its field name, falling back to the
 * select that has an Information option.
 */
function chooseInformationRole(element) {
  const isInformation = (option) =>
    ["true", "information"].includes(option.value) || option.textContent.trim().toLowerCase() === "information";
  const selects = [element.querySelector('select[name="interface"]'), ...element.querySelectorAll("select")];
  const select = selects.find((s) => s && Array.from(s.options).some(isInformation));
  if (!select) return;
  const option = Array.from(select.options).find(isInformation);
  if (select.value === option.value) return;
  select.value = option.value;
  // The palette saves its defaults on change, as when picked by hand.
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

async function drawingTools(double) {
  if (!(await openControl("drawings", ["freehand"]))) return false;
  if (!double) return true;

  const open = openDrawingPalette();
  if (open) {
    chooseInformationRole(open.element);
    open.bringToFront?.();
    return true;
  }
  const hookId = Hooks.once("renderDrawingPalette", (app, element) => chooseInformationRole(element));
  await ui.controls.togglePlaceablePalette(true);
  // If the palette didn't render, don't let the hook catch a later opening.
  setTimeout(() => Hooks.off("renderDrawingPalette", hookId), 2000);
  return true;
}

// W ---------------------------------------------------------------------------

function wallTools() {
  // v14's basic wall tool is "wall"; earlier builds called it "walls".
  return openControl("walls", ["wall", "walls"]);
}

// X -----------------------------------------------------------------------------

function clearTargets(double) {
  canvas.tokens.setTargets([]);
  if (double) canvas.tokens.releaseAll();
}

// Alt+X -------------------------------------------------------------------------

/** GM only: clear our targets, and tell every other client to clear theirs. */
function clearAllTargets() {
  canvas.tokens.setTargets([]);
  game.socket.emit(SOCKET, { type: "clear-targets" });
}

function listenForClearTargets() {
  game.socket.on(SOCKET, (data) => {
    if (data?.type !== "clear-targets" || !canvas?.ready || !game.user.targets.size) return;
    canvas.tokens.setTargets([]);
  });
}

// Registration ------------------------------------------------------------------

/** Core's Left-Click to Release Objects setting. */
function leftClickReleases() {
  return game.settings.settings.has("core.leftClickRelease") && game.settings.get("core", "leftClickRelease");
}

// `needs` is the control the shortcut opens; without it (players have no Walls
// control) the key is left to core. `when` gates a shortcut on something else.
// Shortcuts with the same `group` count towards each other's double press.
// `withTokens` lets a shortcut act while tokens are selected. `restricted` is GM only.
const SHORTCUTS = [
  { action: ACTIONS.SELECT, key: "KeyV", run: selectTool },
  { action: ACTIONS.DRAW, key: "KeyP", needs: "drawings", run: drawingTools },
  {
    action: ACTIONS.DRAW_ALT,
    group: ACTIONS.DRAW,
    key: "KeyA",
    needs: "drawings",
    when: leftClickReleases,
    run: drawingTools,
  },
  { action: ACTIONS.WALLS, key: "KeyW", needs: "walls", run: wallTools },
  { action: ACTIONS.CLEAR_TARGETS, key: "KeyX", withTokens: true, run: clearTargets },
  {
    action: ACTIONS.CLEAR_ALL_TARGETS,
    key: "KeyX",
    modifiers: ["Alt"],
    withTokens: true,
    restricted: true,
    run: clearAllTargets,
  },
];

Hooks.once("init", () => {
  registerSettings(SHORTCUTS);

  for (const { action, group = action, key, modifiers = [], needs, when, withTokens, restricted, run } of SHORTCUTS) {
    game.keybindings.register(MODULE, action, {
      name: `CANVAS-SHORTCUTS.${action}-name`,
      hint: `CANVAS-SHORTCUTS.${action}-hint`,
      editable: [{ key, modifiers }],
      restricted,
      // Ahead of core, so W and A switch tools instead of panning.
      precedence: CONST.KEYBINDING_PRECEDENCE.PRIORITY,
      onDown: (context) => {
        if (!canAct(action, context, withTokens)) return false;
        if ((needs && !ui.controls.controls[needs]) || (when && !when())) return false;
        run(isDoublePress(group, Date.now()));
        return true;
      },
    });
  }
});

Hooks.once("ready", listenForClearTargets);
