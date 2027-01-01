import { type RefObject, useLayoutEffect, useState, useSyncExternalStore } from "react";

/** How much room something has on the screen, in pixels. It is known before anything is shown. */
export function useRoom(target: RefObject<HTMLElement | null>): readonly [number, number] {
  const [room, setRoom] = useState<readonly [number, number]>([0, 0]);
  useLayoutEffect(() => {
    const element = target.current;
    if (element) {
      const measure = () => setRoom([element.clientWidth, element.clientHeight]);
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      return () => observer.disconnect();
    }
  }, [target]);
  return room;
}

/** Nobody knows it until somebody asks. */
let card: boolean | undefined;

/**
 * Whether a graphics card draws this page. Virtual machines often have none. Then the processor
 * does everything, and each layer that lies over another one costs it time. The first answer
 * can take a browser a quarter of a second, so only ask while nothing else happens.
 */
export function hasGraphicsCard(): boolean {
  if (card === undefined) {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    card = gl !== null;
  }
  return card;
}

/** The same without asking. Until somebody has asked, there seems to be one. */
export const seemsToHaveGraphicsCard = () => card ?? true;

const LESS_MOTION = "(prefers-reduced-motion: reduce)";

/** Whether someone asked their computer for less movement. */
export function useLessMotion(): boolean {
  return useSyncExternalStore(
    (changed) => {
      const wish = matchMedia(LESS_MOTION);
      wish.addEventListener("change", changed);
      return () => wish.removeEventListener("change", changed);
    },
    () => matchMedia(LESS_MOTION).matches,
  );
}

/** Whether something fills the whole screen, and how to change that. */
export function useFullScreen(target: RefObject<HTMLElement | null>): [boolean, () => void] {
  const isFull = useSyncExternalStore(
    (changed) => {
      document.addEventListener("fullscreenchange", changed);
      return () => document.removeEventListener("fullscreenchange", changed);
    },
    () => document.fullscreenElement !== null && document.fullscreenElement === target.current,
  );
  return [
    isFull,
    () => {
      // A browser may refuse. Then the film stays as large as it is.
      const change = isFull ? document.exitFullscreen() : target.current?.requestFullscreen();
      change?.catch(() => undefined);
    },
  ];
}
