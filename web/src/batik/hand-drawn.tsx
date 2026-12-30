/**
 * Makes lines waver a little, the way hot wax flows from a canting. The motifs use
 * it with `filter="url(#hand-drawn)"`, so it has to be on the page once.
 */
export function HandDrawn() {
  return (
    <svg className="absolute size-0" aria-hidden="true">
      <filter id="hand-drawn" x="-2%" y="-2%" width="104%" height="104%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G" />
        <feGaussianBlur stdDeviation="0.35" />
      </filter>
    </svg>
  );
}
