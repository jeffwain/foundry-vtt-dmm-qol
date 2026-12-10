/**
 * Pure helpers for showing key bindings in the Canvas Shortcuts window. Kept
 * free of Foundry globals so they can be tested with node.
 */

/** Whether two bindings are the same key with the same modifiers. */
export function sameBinding(a, b) {
  if (a.key !== b.key) return false;
  const left = new Set(a.modifiers ?? []);
  const right = new Set(b.modifiers ?? []);
  return left.size === right.size && [...left].every((modifier) => right.has(modifier));
}

/**
 * The other modules' shortcuts to list, each with any of ours bound to the
 * same key.
 *
 * @param {{id: string, actions: string[]}[]} related  Modules to look for.
 * @param {{name: string, bindings: object[]}[]} ours  Our shortcuts and their bindings.
 * @param {object} lookup
 * @param {(id: string) => ({title: string} | null)} lookup.activeModule  An active module, or null.
 * @param {(id: string, action: string) => ({name: string, bindings: object[]} | null)} lookup.shortcut
 *   A registered shortcut, or null.
 * @returns {{module: string, name: string, bindings: object[], clashes: string[]}[]}
 */
export function relatedShortcuts(related, ours, { activeModule, shortcut }) {
  const rows = [];
  for (const { id, actions } of related) {
    const mod = activeModule(id);
    if (!mod) continue;
    for (const action of actions) {
      const found = shortcut(id, action);
      if (!found) continue;
      const clashes = ours
        .filter((own) => own.bindings.some((mine) => found.bindings.some((theirs) => sameBinding(mine, theirs))))
        .map((own) => own.name);
      rows.push({ module: mod.title, name: found.name, bindings: found.bindings, clashes });
    }
  }
  return rows;
}
