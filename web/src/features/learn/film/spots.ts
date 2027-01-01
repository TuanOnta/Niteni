import { type RefObject, useLayoutEffect, useRef, useState } from "react";

import type { Place } from "./staging";
import type { Spots } from "./state";
import { ownerOf, type Timeline } from "./timeline";

/** Where the middle of an element is on its page, and how high it is. */
function spotOf(element: HTMLElement, page: HTMLElement): readonly [number, number, number] {
  let [x, y] = [element.offsetWidth / 2, element.offsetHeight / 2];
  for (let one: HTMLElement | null = element; one && one !== page; ) {
    x += one.offsetLeft;
    y += one.offsetTop;
    one = one.offsetParent instanceof HTMLElement ? one.offsetParent : null;
  }
  return [x, y, element.offsetHeight];
}

/** Changes whenever the lines on a screen could be somewhere else than before. */
function layoutOf({ film, moments }: Timeline, now: number, set: Map<string, Place>): string {
  const begun = moments.filter(
    ({ target, start }) => start <= now && film.screens[ownerOf(target)] !== undefined,
  );
  const isBusy = begun.some(({ start, length }) => now < start + length + 0.1);
  const sizes = [...set].map(([name, { width, height }]) => `${name} ${width} ${height}`);
  return `${film.key} ${begun.length} ${isBusy ? now : ""} ${sizes}`;
}

/**
 * Where the lines of every screen are. What flies to a line has to know that. Measuring makes
 * the browser stop and think, so it is only done when something could have moved.
 */
export function useSpots(
  root: RefObject<HTMLDivElement | null>,
  line: Timeline,
  now: number,
  set: Map<string, Place>,
): Spots {
  const spots = useRef(new Map<string, readonly [number, number, number]>());
  const measured = useRef("");
  const [, lookAgain] = useState(0);
  const layout = layoutOf(line, now, set);
  useLayoutEffect(() => {
    if (measured.current === layout) {
      return;
    }
    measured.current = layout;
    let isNew = false;
    for (const page of root.current?.querySelectorAll<HTMLElement>("[data-page]") ?? []) {
      for (const element of page.querySelectorAll<HTMLElement>("[data-spot]")) {
        const name = element.dataset.spot ?? "";
        const spot = spotOf(element, page);
        const known = spots.current.get(name);
        if (!known || Math.hypot(known[0] - spot[0], known[1] - spot[1]) > 0.5) {
          spots.current.set(name, spot);
          isNew = true;
        }
      }
    }
    if (isNew) {
      lookAgain((count) => count + 1);
    }
  }, [layout, root]);
  return spots.current;
}
