/**
 * Wrap a method through libWrapper when it's on, so it can order our wrapper
 * with other modules' instead of warning about an unmanaged patch. Without
 * libWrapper, patch the method in place with the same calling convention.
 *
 * @param {string} moduleId
 * @param {string} target  Dotted path from globalThis, as libWrapper takes it.
 * @param {(wrapped: Function, ...args: any[]) => any} fn  Called with `this` as the instance.
 * @param {"WRAPPER"|"MIXED"} [type]  MIXED when fn may return without calling wrapped.
 * @param {object} [root]  For tests.
 */
export function wrapMethod(moduleId, target, fn, type = "WRAPPER", root = globalThis) {
  if (root.libWrapper) {
    root.libWrapper.register(moduleId, target, fn, type);
    return;
  }
  const dot = target.lastIndexOf(".");
  const owner = target.slice(0, dot).split(".").reduce((obj, key) => obj?.[key], root);
  const name = target.slice(dot + 1);
  const original = owner[name];
  owner[name] = function (...args) {
    return fn.call(this, original.bind(this), ...args);
  };
}
