/**
 * Pure helper for chat card triggers. Kept free of Foundry globals so it can
 * be tested with node.
 */

// [[...]] inline rolls and dnd5e enrichers, @Type[...] links, &Reference[...].
const ENRICHER = /\[\[|@\w+\[|&\w+\[/;

/** Whether text has enricher syntax worth running through enrichHTML. */
export function hasEnricher(text) {
  return Boolean(text) && ENRICHER.test(text);
}
