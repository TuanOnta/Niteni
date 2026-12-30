import { petal, ring } from "./lines";

const LID = ring(1, [petal(-50, 50, 26)]);

/** One eye, lying on its side. It marks a moment when someone looked. */
export function Eye({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-52 -30 104 60" className={className} aria-hidden="true">
      <path d={LID} transform="rotate(90)" className="fill-gold" />
      <circle r="13" className="fill-on-gold" />
    </svg>
  );
}
