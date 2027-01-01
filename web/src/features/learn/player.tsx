import { type KeyboardEvent, useMemo, useRef } from "react";

import type { Film as FilmText } from "../../api/types";
import { Eye } from "../../batik/eye";
import { Button } from "../../ui/button";
import { appearanceOf } from "./film/acts";
import { type Playback, usePlayback } from "./film/clock";
import { Film } from "./film/film";
import { useFullScreen, useLessMotion, useRoom } from "./film/room";
import { HEIGHT, WIDTH, WORDS } from "./film/staging";
import { State } from "./film/state";
import { plan, stillAt, type Timeline } from "./film/timeline";
import { ACTS } from "./film/words";

/** In a picture that is smaller than this, nobody can read the words in it. */
const SMALL = 620;
/** How far the arrow keys go, in seconds. */
const STEP = 5;

/** 98.4 seconds are `1:38`. */
const clockOf = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${`${Math.floor(seconds % 60)}`.padStart(2, "0")}`;

/**
 * Shows the film of a lesson: people, things and screens play what it is about, and a voice
 * says what it means. Nothing starts by itself. Everything that is said can also be read.
 */
export function Player({ film, topic }: { film: FilmText; topic: string }) {
  const line = useMemo(() => plan(film), [film]);
  const playback = usePlayback(line);
  const whole = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [width, height] = useRoom(screen);
  const [isFull, changeFull] = useFullScreen(whole);
  const isStill = useLessMotion();
  const { now, isPlaying, hasBegun, play, pause, seek } = playback;

  const isSmall = width > 0 && width < SMALL;
  const high = isSmall ? WORDS : HEIGHT;
  const scale = isFull ? Math.min(width / WIDTH, height / high) : width / WIDTH;
  // Before someone starts it, the film shows its title.
  const shown = !hasBegun ? line.opening - 1.1 : isStill ? stillAt(line, now) : now;
  const toggle = isPlaying ? pause : play;

  function onKeyDown(event: KeyboardEvent) {
    const isOnButton = event.target instanceof HTMLButtonElement;
    const act = {
      ArrowRight: () => seek(now + STEP),
      ArrowLeft: () => seek(now - STEP),
      " ": isOnButton ? undefined : toggle,
      k: toggle,
      m: () => playback.setSilent(!playback.isSilent),
      f: changeFull,
    }[event.key];
    if (act && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      act();
    }
  }

  return (
    <div className="border-2 border-ink">
      {/* biome-ignore lint/a11y/useSemanticElements: a section can't take the keys. */}
      <div
        ref={whole}
        role="group"
        aria-label={film.title}
        onKeyDown={onKeyDown}
        className="grid bg-page fullscreen:grid-rows-[minmax(0,1fr)]"
      >
        <div
          ref={screen}
          className="cloth relative grid place-content-center overflow-hidden"
          style={isFull ? undefined : { aspectRatio: `${WIDTH} / ${high}` }}
        >
          {width > 0 && (
            <div aria-hidden="true" style={{ width: WIDTH * scale, height: high * scale }}>
              <div style={{ width: WIDTH, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
                <Film
                  line={line}
                  now={shown}
                  topic={topic}
                  density={scale * window.devicePixelRatio}
                  words={!isSmall}
                  isWaiting={!hasBegun && !isStill}
                />
              </div>
            </div>
          )}
          {/* A click on the picture does the same as the button below it. */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={toggle}
            className="absolute inset-0"
          >
            {!hasBegun && <StartSign />}
          </button>
        </div>
        {isSmall && <SmallWords line={line} now={shown} />}
        <div className="grid gap-4 px-5 pt-4 pb-5 sm:px-8">
          <Bar line={line} now={hasBegun ? now : 0} seek={seek} />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button look="primary" onClick={toggle} className="min-w-28">
              {isPlaying ? "Pause" : now >= line.end ? "Watch again" : hasBegun ? "Go on" : "Watch"}
            </Button>
            <span className="font-bold tabular-nums">
              {clockOf(hasBegun ? now : 0)} <span className="sr-only">of</span>
              <span aria-hidden="true">/</span> {clockOf(line.end)}
            </span>
            <span className="grow" />
            <SoundButton film={film} playback={playback} />
            {document.fullscreenEnabled && (
              <Button look="quiet" onClick={changeFull}>
                {isFull ? "Leave full screen" : "Full screen"}
              </Button>
            )}
          </div>
          {playback.hasFailed && (
            <p className="text-ink-soft">
              This browser can't play the voice. The film shows every word of it.
            </p>
          )}
          <Scenes line={line} now={hasBegun ? now : -1} seek={seek} />
        </div>
      </div>
      <div className="border-t-2 border-line px-5 py-4 sm:px-8">
        <Transcript film={film} />
      </div>
    </div>
  );
}

/** It lies in the heart of the flower beside the title. */
function StartSign() {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="absolute top-1/2 left-[86.7%] w-[11%] min-w-12 -translate-1/2"
    >
      <path d="M4 4H96V96H4Z" className="fill-gold stroke-on-gold" strokeWidth="5" />
      <path d="M36 26L74 50L36 74Z" className="fill-on-gold" />
    </svg>
  );
}

/** What is said, for a picture that is too small to hold it. */
function SmallWords({ line, now }: { line: Timeline; now: number }) {
  const chapter = line.chapters.findLast(({ start }) => now >= start);
  const sentence = line.sentences.findLast(({ start }) => now >= start);
  const isSeen = chapter !== undefined && now >= chapter.seen;
  const state = new State(line, now);
  const people = state.talks().flatMap(({ target, does }) => {
    const cast = line.film.cast[target];
    return cast ? [{ name: appearanceOf(cast, target, state).name, text: does.text }] : [];
  });
  return (
    <div className="grid min-h-48 content-start gap-1.5 px-5 pt-4">
      {chapter && now < line.closing && (
        <>
          <p className="text-sm font-bold text-ink-soft">
            {ACTS[chapter.scene.side].label}: {chapter.scene.label}
          </p>
          {isSeen ? (
            <p className="flex items-center gap-3 text-lg leading-snug">
              <Eye className="w-9 shrink-0" />
              {chapter.scene.evidence}
            </p>
          ) : (
            <p className="text-lg leading-snug">
              {sentence?.text}
              {people.map(({ name, text }) => (
                <span key={text} className="block">
                  <strong>{name}:</strong> "{text}"
                </span>
              ))}
            </p>
          )}
        </>
      )}
    </div>
  );
}

/** How far the film is. Each scene has its own piece of the bar. */
function Bar({ line, now, seek }: { line: Timeline; now: number; seek: (to: number) => void }) {
  const { chapters, end, closing } = line;
  const pieces = [
    { from: 0, to: line.opening, name: "title" },
    ...chapters.map(({ start, end: to, scene }) => ({ from: start, to, name: scene.label })),
    { from: closing, to: end, name: "closing" },
  ];
  const chapter = chapters.findLast(({ start }) => now >= start && now < closing);
  const share = (time: number) => `${(time / end) * 100}%`;
  return (
    <div className="relative h-6 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-soga">
      {pieces.map(({ from, to, name }) => (
        <span
          key={name}
          className="absolute top-2 h-2 border-r-3 border-page bg-line"
          style={{ left: share(from), width: share(to - from) }}
        >
          <span
            className="block h-full bg-done"
            style={{ width: `${Math.max(0, Math.min(1, (now - from) / (to - from))) * 100}%` }}
          />
        </span>
      ))}
      <span
        className="absolute top-0 h-6 w-2.5 -translate-x-1/2 border-2 border-on-gold bg-gold"
        style={{ left: share(now) }}
      />
      <input
        type="range"
        aria-label="Go to another moment"
        aria-valuetext={`${clockOf(now)}${chapter ? `, ${chapter.scene.label}` : ""}`}
        min={0}
        max={end}
        step="any"
        value={now}
        onChange={(event) => seek(event.target.valueAsNumber)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </div>
  );
}

function SoundButton({ film, playback }: { film: FilmText; playback: Playback }) {
  const { isSilent, setSilent } = playback;
  if (film.voice.length === 0) {
    return null;
  }
  return (
    <Button look="quiet" onClick={() => setSilent(!isSilent)}>
      {isSilent ? "Turn the voice on" : "Turn the voice off"}
    </Button>
  );
}

/** Every scene by its name. A click goes there. */
function Scenes({ line, now, seek }: { line: Timeline; now: number; seek: (to: number) => void }) {
  return (
    <ol className="flex flex-wrap gap-2">
      {line.chapters.map(({ scene, start, play, end }, index) => {
        const isNow = now >= start && now < end;
        return (
          <li key={scene.label}>
            <button
              type="button"
              aria-current={isNow ? "step" : undefined}
              onClick={() => seek(play - 0.05)}
              className={`flex min-h-9 items-center gap-2 border-2 px-3 py-1 text-left text-sm leading-tight font-bold ${
                isNow ? "border-on-gold bg-gold text-on-gold" : "border-line hover:border-ink"
              }`}
            >
              <span className="tabular-nums">{index + 1}</span>
              {scene.label}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** Everything that is said and seen, as text. */
function Transcript({ film }: { film: FilmText }) {
  return (
    <details>
      <summary className="font-bold underline decoration-gold decoration-2 underline-offset-4">
        Read the film
      </summary>
      <ol className="mt-4 grid max-w-[75ch] list-decimal gap-4 pl-6">
        {film.scenes.map(({ label, side, beats, evidence }) => (
          <li key={label}>
            <strong>{label}</strong>{" "}
            <span className="text-ink-soft">({ACTS[side].label.toLowerCase()})</span>
            {beats.map(({ say, do: actions }) => {
              const spoken = actions.flatMap((action) => {
                const alone = "with" in action ? action.with : action;
                return "talk" in alone ? [alone.talk] : [];
              });
              return (
                (say || spoken.length > 0) && (
                  <p key={`${say}${spoken[0]?.text}`}>
                    {say}{" "}
                    {spoken.map(({ who, text }) => (
                      <span key={text}>
                        {film.cast[who]?.name}: "{text}"{" "}
                      </span>
                    ))}
                  </p>
                )
              );
            })}
            {evidence && <p className="text-ink-soft">What can be seen: {evidence}</p>}
          </li>
        ))}
      </ol>
      {film.remember && (
        <p className="mt-4 max-w-[75ch]">
          <strong>Remember:</strong> {film.remember}
        </p>
      )}
    </details>
  );
}
