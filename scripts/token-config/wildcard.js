/**
 * Pure helper for wildcard token art. Kept free of Foundry globals so it can
 * be tested with node.
 */

/**
 * Swap the filename in an image path for "*" so wildcard mode picks from every
 * file in that folder. Paths that already contain a wildcard are kept.
 * @param {string} src
 * @returns {string}
 */
export function folderWildcard(src) {
  if (!src || src.includes("*")) return src;
  return `${src.slice(0, src.lastIndexOf("/") + 1)}*`;
}
