import { flushSync } from "react-dom";

/**
 * Changes between the door and the app. The dark cloth is drawn aside until only
 * the side panel is left, and comes back when Niteni is locked. How that looks is
 * in styles.css.
 *
 * Browsers that can't do this, and people who asked for less motion, see the next
 * screen at once.
 */
export function moveDoor(door: "opens" | "closes", update: () => void): void {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !("startViewTransition" in document)) {
    update();
    return;
  }
  document.documentElement.dataset.door = door;
  document.startViewTransition(() => flushSync(update));
}
