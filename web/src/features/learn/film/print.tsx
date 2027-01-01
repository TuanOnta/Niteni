import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

import { hasGraphicsCard, seemsToHaveGraphicsCard } from "./room";

const SVG = "http://www.w3.org/2000/svg";

/** The drawing as a file of its own, with the colours that it has on this page. */
function fileOf(drawing: SVGSVGElement, width: number, height: number): Blob {
  const copy = drawing.cloneNode(true) as SVGSVGElement;
  const copies = [...copy.querySelectorAll("*")];
  for (const [index, part] of [...drawing.querySelectorAll("*")].entries()) {
    const copied = copies[index];
    if (copied && (part instanceof SVGGeometryElement || part instanceof SVGGElement)) {
      const { fill, stroke } = getComputedStyle(part);
      copied.setAttribute("fill", fill);
      copied.setAttribute("stroke", stroke);
      copied.removeAttribute("class");
    }
  }
  copy.setAttribute("xmlns", SVG);
  copy.setAttribute("width", `${width}`);
  copy.setAttribute("height", `${height}`);
  const wavering = document.getElementById("hand-drawn");
  if (wavering) {
    copy.prepend(wavering.cloneNode(true));
  }
  return new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" });
}

async function paintOnce(drawing: SVGSVGElement, canvas: HTMLCanvasElement): Promise<void> {
  const { width, height } = canvas;
  const address = URL.createObjectURL(fileOf(drawing, width, height));
  try {
    const image = new Image();
    image.src = address;
    await image.decode();
    canvas.getContext("2d")?.drawImage(image, 0, 0, width, height);
  } finally {
    URL.revokeObjectURL(address);
  }
}

/** Waits until the browser has nothing better to do. Safari can't say when that is. */
const whenIdle = () =>
  new Promise<void>((done) => {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(() => done(), { timeout: 1000 });
    } else {
      setTimeout(done, 100);
    }
  });

/** One thing after the other, so that nobody notices any of them. */
let queue: Promise<unknown> = Promise.resolve();
export function inTurn(work: () => Promise<void>): Promise<void> {
  const turn = queue.then(whenIdle).then(work);
  queue = turn.catch(() => undefined);
  return turn;
}

/**
 * Paints a motif once, before anyone needs it, and then only moves the finished picture. The
 * motifs have thousands of fine lines. Painting one of them in the middle of a film stops
 * everything for a moment. Until its picture is ready, the motif itself is there. Without a
 * graphics card it always is, because then a browser moves a part of the page faster than a
 * canvas. `children` is the motif. It must always be the same, or it is calculated each time.
 */
export function Print({
  width,
  height,
  density,
  style,
  children,
}: {
  width: number;
  height: number;
  /** How many dots of the picture one pixel of the motif gets. */
  density: number;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const motif = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [isPainted, setIsPainted] = useState(false);
  useEffect(() => {
    let isWanted = true;
    inTurn(async () => {
      const drawing = motif.current?.querySelector("svg");
      if (isWanted && drawing && canvas.current && hasGraphicsCard()) {
        await paintOnce(drawing, canvas.current);
        setIsPainted(true);
      }
    }).catch(() => {
      // Then the motif stays. It only takes the browser longer.
    });
    return () => {
      isWanted = false;
    };
  }, []);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width,
        height,
        willChange: "transform",
        ...style,
      }}
    >
      {!isPainted && (
        <div ref={motif} style={{ width, height }}>
          {children}
        </div>
      )}
      {seemsToHaveGraphicsCard() && (
        <canvas
          ref={canvas}
          width={Math.round(width * density)}
          height={Math.round(height * density)}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width,
            height,
            ...(!isPainted && { visibility: "hidden" }),
          }}
        />
      )}
    </div>
  );
}
