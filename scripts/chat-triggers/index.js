/**
 * Chat Triggers — resolves enrichers in the Trigger (and Materials) lines of
 * dnd5e chat cards.
 *
 * dnd5e enriches a card's description but stores the activation condition as
 * plain text and escapes it in the template, so a monster trigger like
 * "When the [[lookup @name lowercase]]{monster} takes fire damage" shows the
 * raw syntax. This enriches it at render with the same roll data dnd5e uses
 * for the description.
 */

import CONSTANTS from "../shared/constants.js";
import { hasEnricher } from "./enrich.js";

/** Roll data and relative document, matching dnd5e's getCardData. */
function enrichmentOptions(message) {
  const activity = message.getAssociatedActivity?.();
  const item = activity?.item ?? message.getAssociatedItem?.();
  const source = activity ?? item ?? message.getAssociatedActor?.();
  return { rollData: source?.getRollData?.() ?? {}, relativeTo: item ?? source };
}

async function enrichSupplements(message, html) {
  const lines = [...html.querySelectorAll(".supplement")].filter((line) => {
    const label = line.querySelector(":scope > strong");
    return label && hasEnricher(line.textContent.slice(label.textContent.length));
  });
  if (!lines.length) return;

  const options = enrichmentOptions(message);
  const { TextEditor } = foundry.applications.ux;
  for (const line of lines) {
    const label = line.querySelector(":scope > strong");
    // textContent undoes the template's escaping, giving the stored text back.
    const raw = line.textContent.slice(label.textContent.length).trim();
    const enriched = await TextEditor.implementation.enrichHTML(raw, options);
    line.replaceChildren(label, " ");
    line.insertAdjacentHTML("beforeend", enriched);
  }
}

Hooks.on("dnd5e.renderChatMessage", (message, html) => {
  enrichSupplements(message, html).catch((err) => console.error(`${CONSTANTS.MODULE_NAME} | Could not enrich chat card trigger`, err));
});
