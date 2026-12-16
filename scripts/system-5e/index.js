/**
 * 5e System — settings that change how the dnd5e system itself behaves, shown
 * together in one Configure 5e System menu.
 *
 * Hide Alignment puts a class on <body>; system-5e.css hides the alignment
 * field on dnd5e and Tidy actor sheets while it's there. Hiding with CSS
 * leaves the data alone and switches live, without re-rendering open sheets.
 */

import CONSTANTS from "../shared/constants.js";
import SettingsGroupDialog from "../shared/settings-dialog.js";
import { KEYS } from "./keys.js";
import { KEYS as ACTIVITY_DEFAULTS_KEYS } from "../activity-defaults/keys.js";

const MODULE = CONSTANTS.MODULE_NAME;
const HIDE_ALIGNMENT_CLASS = "dmm-hide-alignment";

class System5eConfig extends SettingsGroupDialog {
	static MODULE = MODULE;
	static SETTING_KEYS = [
		KEYS.HIDE_ALIGNMENT,
		ACTIVITY_DEFAULTS_KEYS.TEMPLATE_UNCHECKED,
	];
	static DEFAULT_OPTIONS = {
		id: "dmm-system-5e",
		classes: ["dmm-quality-of-life"],
		window: { title: "SYSTEM-5E.name", icon: "fa-solid fa-dice-d20" },
	};
}

function applyHideAlignment(hidden) {
	document.body.classList.toggle(HIDE_ALIGNMENT_CLASS, Boolean(hidden));
}

Hooks.once("init", () => {
	game.settings.register(MODULE, KEYS.HIDE_ALIGNMENT, {
		name: "SYSTEM-5E.hide-alignment-name",
		hint: "SYSTEM-5E.hide-alignment-hint",
		scope: "world",
		config: false,
		type: Boolean,
		default: false,
		onChange: applyHideAlignment,
	});

	game.settings.registerMenu(MODULE, "system-5e-menu", {
		name: "SYSTEM-5E.name",
		label: "SYSTEM-5E.label",
		hint: "SYSTEM-5E.hint",
		icon: "fa-solid fa-dice-d20",
		type: System5eConfig,
		// Both settings are world scope.
		restricted: true,
	});
});

Hooks.once("ready", () => applyHideAlignment(game.settings.get(MODULE, KEYS.HIDE_ALIGNMENT)));

// dnd5e's biography characteristics carry no field name when the sheet is
// view-only, so tag the alignment row here for the stylesheet to find.
Hooks.on("renderCharacterActorSheet", (app, html) => {
	const label = game.i18n.localize("DND5E.Alignment");
	for (const row of html.querySelectorAll(".characteristics > li")) {
		const isAlignment = row.querySelector('[name="system.details.alignment"]')
			|| row.querySelector(".label")?.textContent.trim() === label;
		if (isAlignment) row.classList.add("dmm-alignment-row");
	}
});
