import { SHOOT, Shoot } from "./shoot";

/**
 * Niteni's mark: an N, cut out by two tumpal. One comes from below and one from
 * above, like the two ends of a cloth, and like the two sides of an assessment.
 *
 * Use `plain` under 40 pixels, where the leaves would only make it blurry.
 */
export function Mark({ plain = false, className }: { plain?: boolean; className?: string }) {
  const ends = ["translate(31 96) scale(0.9)", "translate(65 0) rotate(180) scale(0.9)"];
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <path d="M0 0H96V96H0Z" className="fill-gold" />
      {ends.map((transform) => (
        <g key={transform} transform={transform}>
          {plain ? (
            <path d={SHOOT} className="fill-on-gold" />
          ) : (
            <Shoot shape="fill-on-gold" leaves="fill-gold" />
          )}
        </g>
      ))}
    </svg>
  );
}
