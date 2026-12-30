import { type KeyboardEvent, useEffect, useRef, useState } from "react";

import type { Acting, Animation, Scene } from "../../api/types";
import { Eye } from "../../batik/eye";
import { dots } from "../../batik/lines";
import { Tumpal } from "../../batik/tumpal";
import { Button } from "../../ui/button";
import { ActorIcon } from "./icons";

const ACTING: Record<Acting, { label: string; chip: string; line: string; head: string }> = {
  red: {
    label: "The attacker",
    chip: "bg-ink text-page border-ink",
    line: "stroke-ink",
    head: "fill-ink",
  },
  blue: {
    label: "The defender",
    chip: "bg-gold text-on-gold border-on-gold",
    line: "stroke-gold",
    head: "fill-gold",
  },
  neutral: {
    label: "Every day",
    chip: "bg-page text-ink border-edge",
    line: "stroke-edge",
    head: "fill-edge",
  },
};

/** How high the lines may rise above the actors, in pixels. */
const SKY = 116;

/** Long enough to read a step in peace. */
const readingTime = ({ text, evidence }: Scene) => 2500 + (text.length + evidence.length) * 45;

/**
 * Something that happens step by step. A line is drawn from one actor to the next, the
 * way a batik maker draws with wax, and the text says what happens and what it leaves
 * behind.
 */
export function Player({ animation }: { animation: Animation }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { title, actors, steps } = animation;
  const step = steps[index];
  const last = steps.length - 1;

  useEffect(() => {
    if (playing && step) {
      const timer = setTimeout(() => {
        index < last ? setIndex(index + 1) : setPlaying(false);
      }, readingTime(step));
      return () => clearTimeout(timer);
    }
  }, [playing, index, last, step]);

  function go(to: number) {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(last, to)));
  }

  function onKeyDown(event: KeyboardEvent) {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (move) {
      event.preventDefault();
      go(index + move);
    }
  }

  if (!step) {
    return null;
  }
  const acting = ACTING[step.side];
  return (
    // biome-ignore lint/a11y/useSemanticElements: a section can't take the arrow keys.
    <div role="group" aria-label={title} onKeyDown={onKeyDown} className="border-2 border-ink">
      <div className="cloth px-3 pt-6 sm:px-6">
        <h2 className="font-title px-2 text-3xl">{title}</h2>
        <Stage actors={actors} step={step} name={index} />
      </div>
      <Tumpal from="cloth" point="down" motif="eye" length={26} />
      <div className="grid gap-6 px-5 pt-3 pb-6 sm:px-8">
        <div
          aria-live="polite"
          className="grid min-h-48 content-start gap-x-10 gap-y-4 md:grid-cols-[3fr_2fr]"
        >
          <div className="grid content-start justify-items-start gap-2.5">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className={`border-2 px-2.5 py-0.5 text-sm font-bold ${acting.chip}`}>
                {acting.label}
              </span>
              <span className="text-ink-soft tabular-nums">
                Step {index + 1} of {steps.length}
              </span>
            </p>
            <h3 className="font-title text-2xl">{step.label}</h3>
            <p className="max-w-[52ch] text-lg">{step.text}</p>
          </div>
          {step.evidence && (
            <div className="grid content-start gap-2 border-t-2 border-line pt-3 md:border-t-0 md:border-l-2 md:pt-0 md:pl-8">
              <h4 className="flex items-center gap-3 font-bold">
                <Eye className="w-9" />
                What can be seen
              </h4>
              <p>{step.evidence}</p>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="flex gap-3">
            <Button disabled={index === 0} onClick={() => go(index - 1)}>
              Back
            </Button>
            <Button look="primary" disabled={index === last} onClick={() => go(index + 1)}>
              Next
            </Button>
            <Button
              look="quiet"
              onClick={() => {
                if (!playing && index === last) {
                  setIndex(0);
                }
                setPlaying(!playing);
              }}
            >
              {playing ? "Pause" : "Play all"}
            </Button>
          </div>
          <ol className="flex flex-wrap gap-1">
            {steps.map(({ label }, number) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => go(number)}
                  aria-current={number === index ? "step" : undefined}
                  className={`grid size-9 place-items-center border-2 text-sm font-bold ${
                    number === index
                      ? "border-on-gold bg-gold text-on-gold"
                      : number < index
                        ? "border-done bg-done text-on-done"
                        : "border-line hover:border-ink"
                  }`}
                >
                  {number + 1}
                  <span className="sr-only">: {label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <details>
          <summary className="font-bold underline decoration-gold decoration-2 underline-offset-4">
            Read all steps
          </summary>
          <ol className="mt-4 grid list-decimal gap-3 pl-6">
            {steps.map(({ label, text, evidence, side, from, to }) => (
              <li key={label}>
                <strong>{label}</strong>. {ACTING[side].label}: {actors[from]?.name}
                {from !== to && ` to ${actors[to]?.name}`}. {text}
                {evidence && <span className="text-ink-soft"> Can be seen: {evidence}.</span>}
              </li>
            ))}
          </ol>
        </details>
      </div>
    </div>
  );
}

function Stage({
  actors,
  step,
  name,
}: {
  actors: Animation["actors"];
  step: Scene;
  /** Changes with every step, so that its line is drawn again. */
  name: number;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const width = useWidth(stage);
  const column = width / actors.length;
  const at = (place: number) => (place + 0.5) * column;
  const { line, head } = ACTING[step.side];
  const curve = curveBetween(at(step.from), at(step.to), column);

  return (
    <div ref={stage} className="relative" style={{ paddingTop: SKY }}>
      {width > 0 && (
        <svg
          key={name}
          width={width}
          height={SKY}
          className="absolute inset-x-0 top-0 overflow-visible"
          aria-hidden="true"
        >
          <path
            d={curve.path}
            pathLength={1}
            className={`fill-none motion-safe:animate-[draw_700ms_ease-out_both] ${line}`}
            strokeWidth={5}
            strokeDasharray="1 1"
          />
          <path
            d="M0 0L-19 -10.5L-13 0L-19 10.5Z"
            transform={`translate(${curve.end}) rotate(${curve.angle})`}
            className={`motion-safe:animate-[appear_200ms_560ms_both] ${head}`}
          />
        </svg>
      )}
      <ul
        className="grid pb-5"
        style={{ gridTemplateColumns: `repeat(${actors.length}, minmax(0, 1fr))` }}
      >
        {actors.map((actor, place) => {
          const acts = place === step.from || place === step.to;
          return (
            <li key={actor.name} className="grid justify-items-center gap-2 px-0.5 text-center">
              <span
                className={`relative grid size-14 place-items-center transition-opacity duration-300 sm:size-24 ${
                  acts ? "" : "opacity-45"
                }`}
              >
                <svg viewBox="-50 -50 100 100" className="absolute inset-0" aria-hidden="true">
                  <circle
                    r="47"
                    className={`fill-page ${acts ? "stroke-gold" : "stroke-edge"}`}
                    strokeWidth="3"
                  />
                  <path
                    d={dots(28, 40)}
                    className={`fill-none ${acts ? "stroke-gold" : "stroke-edge"}`}
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />
                </svg>
                <ActorIcon icon={actor.icon} className="relative size-7 sm:size-11" />
              </span>
              <span
                className={`text-xs leading-tight sm:text-base ${acts ? "font-bold" : "text-ink-soft"}`}
              >
                {actor.name}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** A bow from one actor to another, or a loop for one who acts alone. */
function curveBetween(from: number, to: number, column: number) {
  const ground = SKY - 6;
  if (from === to) {
    const wide = Math.min(column * 0.42, 62);
    return {
      path: `M${from - 14} ${ground}C${from - wide} ${ground - 96} ${from + wide} ${ground - 96} ${from + 14} ${ground}`,
      end: `${from + 14} ${ground}`,
      angle: 108,
    };
  }
  const side = Math.sign(to - from);
  const start = from + side * 12;
  const end = to - side * 12;
  const height = Math.min(ground - 8, 56 + Math.abs(to - from) * 0.16);
  const top = ground - height * 1.3;
  const lean = (end - start) * 0.22;
  return {
    path: `M${start} ${ground}C${start + lean} ${top} ${end - lean} ${top} ${end} ${ground}`,
    end: `${end} ${ground}`,
    angle: (Math.atan2(ground - top, lean) * 180) / Math.PI,
  };
}

function useWidth(target: React.RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = target.current;
    if (element) {
      const observer = new ResizeObserver(() => setWidth(element.clientWidth));
      observer.observe(element);
      return () => observer.disconnect();
    }
  }, [target]);
  return width;
}
