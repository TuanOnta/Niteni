import { type CSSProperties, memo, useMemo } from "react";

import type { Line, Screen as Page } from "../../../api/types";
import { CLOTH, GOLD, INK, LIGHT, LINE, PALE, PAPER, SOGA } from "./colours";
import { columnsOf, roomOf, SIZES, scaleFor } from "./fit";
import { ScreenLine } from "./lines";
import type { State } from "./state";
import { bump, clamp, mix, part, settle, smooth } from "./time";
import { textOf } from "./timeline";

/** The name of a line in a film. Lines without one are counted. */
const nameOf = (screen: string, line: Line, index: number) => `${screen}.${line.id ?? index}`;

interface ScreenProps {
  name: string;
  page: Page;
  width: number;
  height: number;
  state: State;
}

/**
 * A screen as it stands on the stage: what is on it, and what happened to it until now. It is
 * only made again when something happens to it. Otherwise it just moves with the camera.
 */
export const Screen = memo(
  Written,
  (before, after) =>
    before.name === after.name &&
    before.page === after.page &&
    before.width === after.width &&
    before.height === after.height &&
    before.state.isStill(after.name, after.state),
);

function Written({ name, page, width, height, state }: ScreenProps) {
  const { moments } = state.line;
  const { scale, signs, columns } = useMemo(() => {
    const signs = new Set(
      moments.filter(({ kind }) => kind === "tick" || kind === "cross").map(({ target }) => target),
    );
    const longest = (line: Line) => {
      const target = `${name}.${line.id}`;
      const later = moments.flatMap((one) =>
        one.kind === "change" && one.target === target ? [(one.does as { to: string }).to] : [],
      );
      return [textOf(line), ...later].reduce((a, b) => (b.length > a.length ? b : a));
    };
    const hasSign = (line: Line) => signs.has(`${name}.${line.id}`);
    const scale = scaleFor(page, width, height, longest, hasSign);
    return { scale, signs, columns: columnsOf(page.lines, scale, longest) };
  }, [moments, name, page, width, height]);

  const isDark = page.kind === "code";
  const { side } = roomOf(page, width, height);
  const first = page.lines.flatMap((line) => ("said" in line ? [line.said[0]] : []))[0] ?? "";
  const stamp = state.last(name, "stamp");
  const count = state.last(name, "count");
  const reading = state.last(name, "read");
  const open = state.openness(name, page.locked ? 0 : 1);
  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        overflow: "hidden",
        background: isDark ? INK : PAPER,
        color: isDark ? LIGHT : INK,
        lineHeight: 1.22,
        display: "grid",
        gridTemplateRows: "auto minmax(0, 1fr)",
        gridTemplateColumns: "minmax(0, 1fr)",
      }}
    >
      <Head page={page} />
      <div
        style={{
          position: "relative",
          padding: `${page.kind === "paper" ? 6 : 18 * Math.min(1, scale)}px ${side}px 16px`,
          display: "flex",
          flexDirection: "column",
          gap: SIZES.gap * scale,
          minHeight: 0,
          minWidth: 0,
        }}
      >
        {page.lines.map((line, index) => {
          const target = nameOf(name, line, index);
          return (
            <ScreenLine
              key={target}
              line={line}
              target={target}
              state={state}
              scale={scale}
              isOnDark={isDark}
              columns={columns}
              first={first}
              hasSign={signs.has(target)}
            />
          );
        })}
      </div>
      {reading && <Reader name={name} page={page} state={state} share={state.shareOf(reading)} />}
      {count && <Count {...count.does} share={state.shareOf(count)} />}
      {stamp && <Stamp text={stamp.does.text} share={state.shareOf(stamp)} width={width} />}
      {open < 1 && <Cover open={open} />}
    </div>
  );
}

const Head = memo(function Head({ page: { kind, title } }: { page: Page }) {
  if (kind === "paper") {
    return (
      <div style={{ padding: "26px 40px 10px", height: 104 }}>
        <div
          className="font-title"
          style={{ fontSize: title.length > 24 ? 28 : 36, whiteSpace: "nowrap" }}
        >
          {title}
        </div>
        <div style={{ height: 5, width: 74, background: GOLD, marginTop: 10 }} />
        <svg
          width="56"
          height="56"
          viewBox="0 0 56 56"
          style={{ position: "absolute", right: 0, top: 0 }}
          aria-hidden="true"
        >
          <path d="M0 0H56V56Z" fill={SOGA} />
          <path d="M0 0L56 56H0Z" fill={LINE} />
        </svg>
      </div>
    );
  }
  if (kind === "phone") {
    return (
      <div
        style={{
          height: 44,
          background: INK,
          color: LIGHT,
          display: "grid",
          placeContent: "center",
          fontWeight: 700,
          fontSize: title.length > 18 ? 16 : 19,
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </div>
    );
  }
  return (
    <div
      style={{
        background: kind === "code" ? CLOTH.raised : INK,
        color: LIGHT,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "0 22px",
        height: 54,
        fontWeight: 700,
        fontSize: title.length > 30 ? 18 : 22,
        whiteSpace: "nowrap",
      }}
    >
      {kind === "mail" && (
        <svg width="32" height="26" viewBox="0 0 42 32" aria-hidden="true">
          <path d="M0 1H42V31H0Z" fill={LIGHT} />
          <path d="M0 1H42L21 19ZM0 5L12 16L0 27ZM42 5L30 16L42 27Z" fill={INK} />
        </svg>
      )}
      {kind === "chat" && (
        <svg width="30" height="28" viewBox="0 0 30 28" aria-hidden="true">
          <path d="M1 1H29V20H13L6 27V20H1Z" fill={LIGHT} />
          <path d="M7 7H23V9H7ZM7 12H18V14H7Z" fill={INK} />
        </svg>
      )}
      {kind === "code" && (
        <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true">
          <path d="M2 3L10 11L2 19M13 19H24" fill="none" stroke={GOLD} strokeWidth="3.5" />
        </svg>
      )}
      {kind === "page" ? (
        <span
          style={{
            flex: 1,
            background: CLOTH.raised,
            padding: "5px 14px",
            fontWeight: 500,
            fontSize: title.length > 30 ? 17 : 20,
            color: "#e9d3b0",
          }}
        >
          {title}
        </span>
      ) : (
        title
      )}
    </div>
  );
});

/** A frame goes from line to line, as far as someone has read. */
function Reader({
  name,
  page,
  state,
  share,
}: {
  name: string;
  page: Page;
  state: State;
  share: number;
}) {
  const spots = page.lines.flatMap((line, index) => {
    const spot = state.spots.get(nameOf(name, line, index));
    return spot && (!line.later || state.last(nameOf(name, line, index), "add", "type"))
      ? [spot]
      : [];
  });
  const at = Math.min(spots.length - 1, share * spots.length);
  const row = Math.floor(at);
  const [here, next] = [spots[row], spots[Math.min(spots.length - 1, row + 1)]];
  if (!here || !next) {
    return null;
  }
  const p = smooth(clamp((at - row) * 3 - 2));
  const high = mix(here[2], next[2], p) + 8;
  return (
    <div
      style={{
        position: "absolute",
        left: 12,
        right: 12,
        top: mix(here[1], next[1], p) - high / 2,
        height: high,
        border: `4px solid ${GOLD}`,
        opacity: Math.min(1, bump(share) * 5),
      }}
    />
  );
}

/** A stamp comes down on the lower right, where it hides the least. */
function Stamp({ text, share, width }: { text: string; share: number; width: number }) {
  const size = Math.min(66, (width * 0.72) / (text.length * 0.62 + 1));
  return (
    <div
      className="font-title"
      style={{
        position: "absolute",
        right: 36,
        bottom: 34,
        fontSize: size,
        border: `${size * 0.12}px solid ${SOGA}`,
        outline: `3px solid ${SOGA}`,
        outlineOffset: 5,
        color: SOGA,
        background: "rgb(255 252 246 / 0.94)",
        padding: `${size * 0.14}px ${size * 0.42}px ${size * 0.2}px`,
        opacity: clamp(share * 4),
        transform: `rotate(-8deg) scale(${mix(2.3, 1, settle(share))})`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
}

/** 4000 becomes 4,000. */
export const written = (value: number) => Math.round(value).toLocaleString("en");

function Count({
  text,
  from,
  to,
  share,
}: {
  text: string;
  from: number;
  to: number;
  share: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        right: 0,
        top: 0,
        height: 54,
        display: "flex",
        alignItems: "center",
        background: GOLD,
        color: INK,
        padding: "0 20px",
        fontWeight: 800,
        fontSize: 25,
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
        transform: `translateX(${(1 - settle(clamp(share * 6))) * 100}%)`,
      }}
    >
      {text} {written(mix(from, to, smooth(share)))}
    </div>
  );
}

/** Dark cloth over a closed screen. It is drawn aside when the screen opens. */
function Cover({ open }: { open: number }) {
  const apart = smooth(part(open, 0.42, 0.58)) * 101;
  const half = (side: -1 | 1): CSSProperties => ({
    position: "absolute",
    top: 0,
    bottom: 0,
    width: "50.2%",
    [side < 0 ? "left" : "right"]: 0,
    background: CLOTH.deep,
    transform: `translateX(${side * apart}%)`,
    borderRight: side < 0 ? "2px solid #4b2d19" : undefined,
  });
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={half(-1)} />
      <div style={half(1)} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeContent: "center",
          opacity: 1 - part(open, 0.3, 0.2),
        }}
      >
        <svg width="110" height="126" viewBox="0 0 110 126" aria-hidden="true">
          <path
            d="M26 62V42A29 29 0 0 1 84 42V62"
            fill="none"
            stroke={LIGHT}
            strokeWidth="11"
            transform={`translate(0 ${-smooth(clamp(open * 3.4)) * 20})`}
          />
          <path d="M8 58H102V122H8Z" fill={GOLD} />
          <circle cx="55" cy="84" r="9" fill={INK} />
          <path d="M51 86H59V106H51Z" fill={INK} />
        </svg>
      </div>
      <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 0 1px ${PALE}22` }} />
    </div>
  );
}
