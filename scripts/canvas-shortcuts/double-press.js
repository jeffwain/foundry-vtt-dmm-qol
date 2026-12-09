/**
 * Tells a single key press from a double press without waiting: the first
 * press acts at once, and a second press of the same action inside the window
 * counts as a double. A third press starts over as a single.
 *
 * @param {number} windowMs  Longest gap between the two presses of a double.
 * @returns {(action: string, now: number) => boolean}  True when this press completes a double.
 */
export function doublePressDetector(windowMs) {
  let last = null; // { action, at } of an unpaired press
  return (action, now) => {
    const isDouble = last !== null && last.action === action && now - last.at <= windowMs;
    last = isDouble ? null : { action, at: now };
    return isDouble;
  };
}
