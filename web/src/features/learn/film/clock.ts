import { useCallback, useEffect, useRef, useState } from "react";

import { clamp } from "./time";
import type { Timeline } from "./timeline";
import { Voice } from "./voice";

const KEY = "niteni.film";

function isSoundOff(): boolean {
  try {
    return localStorage.getItem(KEY) === "silent";
  } catch {
    // Storage can be switched off. Then every film starts with its voice.
    return false;
  }
}

export interface Playback {
  /** How far the film is, in seconds. */
  now: number;
  isPlaying: boolean;
  /** Whether it was ever started. Before that, its title is shown. */
  hasBegun: boolean;
  isSilent: boolean;
  /** The browser couldn't play the voice. */
  hasFailed: boolean;
  play: () => void;
  pause: () => void;
  seek: (to: number) => void;
  setSilent: (silent: boolean) => void;
}

/** Lets the time of a film run, and its voice with it. */
export function usePlayback(line: Timeline): Playback {
  const [now, setNow] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasBegun, setHasBegun] = useState(false);
  const [isSilent, setIsSilent] = useState(isSoundOff);
  const [hasFailed, setHasFailed] = useState(false);
  const voice = useRef<Voice | null>(null);
  /** When the film would have begun, if nobody had ever stopped it. */
  const start = useRef(0);
  const clock = useCallback(() => (performance.now() - start.current) / 1000, []);
  const wait = useRef(0);

  const fallSilent = () => {
    clearTimeout(wait.current);
    voice.current?.stop();
  };
  /** Speaks from now on. A browser only allows that right after a click. */
  const speak = async () => {
    fallSilent();
    if (line.film.voice.length === 0) {
      return;
    }
    try {
      voice.current ??= new Voice(line.film.key);
      await voice.current.speak(line.cues, clock);
    } catch {
      setHasFailed(true);
    }
  };

  useEffect(
    () => () => {
      clearTimeout(wait.current);
      voice.current?.close();
      voice.current = null;
    },
    [],
  );

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    let next = requestAnimationFrame(function draw() {
      const time = clock();
      setNow(Math.min(time, line.end));
      if (time >= line.end) {
        setIsPlaying(false);
      } else {
        next = requestAnimationFrame(draw);
      }
    });
    return () => cancelAnimationFrame(next);
  }, [isPlaying, line, clock]);

  return {
    now,
    isPlaying,
    hasBegun,
    isSilent,
    hasFailed,
    play: () => {
      const from = now >= line.end ? 0 : now;
      start.current = performance.now() - from * 1000;
      setNow(from);
      setHasBegun(true);
      setIsPlaying(true);
      if (!isSilent) {
        speak();
      }
    },
    pause: () => {
      setIsPlaying(false);
      fallSilent();
    },
    seek: (to) => {
      const time = clamp(to, 0, line.end);
      start.current = performance.now() - time * 1000;
      setNow(time);
      setHasBegun(true);
      if (isPlaying && !isSilent) {
        // Who pulls the bar back and forth only hears the place where they let go.
        fallSilent();
        wait.current = window.setTimeout(speak, 150);
      }
    },
    setSilent: (silent) => {
      setIsSilent(silent);
      try {
        silent ? localStorage.setItem(KEY, "silent") : localStorage.removeItem(KEY);
      } catch {
        // The choice still works until the page is closed.
      }
      if (silent) {
        fallSilent();
      } else if (isPlaying) {
        speak();
      }
    },
  };
}
