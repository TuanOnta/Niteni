import type { CSSProperties, ReactNode } from "react";

import type { Line } from "../../../api/types";
import { CLOTH, GOLD, INK, INK_SOFT, LIGHT, LINE, PALE, PAPER, SAND, SOGA } from "./colours";
import { type Columns, SIZES } from "./fit";
import { Cursor, Marked, Rolled, Sign, Struck, Typed } from "./marks";
import type { State } from "./state";
import { Portrait } from "./strokes";
import { bump, clamp, part, settle, smooth } from "./time";
import { textOf } from "./timeline";

const MONO = "ui-monospace, 'Cascadia Code', Consolas, 'DejaVu Sans Mono', monospace";

interface LineProps {
  line: Line;
  /** Its name in the film: `screen.line`. */
  target: string;
  state: State;
  /** How far everything on this screen shrinks. */
  scale: number;
  isOnDark: boolean;
  columns: Columns;
  /** Who spoke first in this conversation. They are on the left. */
  first: string;
  /** Whether it is checked at some time in the film. The sign needs room. */
  hasSign: boolean;
}

/** One line of a screen, with everything that happened to it until now. */
export function ScreenLine(props: LineProps) {
  const { line, target, state, scale, isOnDark, hasSign } = props;
  const { now } = state;
  const u = (size: number) => size * scale;

  const added = state.last(target, "add");
  const typing = state.last(target, "type");
  const clicked = state.last(target, "click");
  const mark = state.last(target, "mark");
  const words = mark?.does.words ?? null;
  const marked = smooth(state.shareOf(mark));
  const checked = state.last(target, "tick", "cross");
  const drop = state.last(target, "drop");
  const dropped = state.shareOf(drop);
  const press = clicked ? bump(part(now, clicked.start + 0.55, 0.28)) : 0;
  const isTypedLater = state.line.moments.some(
    (one) => one.kind === "type" && one.target === target,
  );
  const shown = !line.later
    ? 1
    : added
      ? settle(state.shareOf(added))
      : typing
        ? settle(part(now, typing.start, 0.3))
        : 0;

  const changes = state.all(target, "change");
  const change = changes.at(-1);
  const changed = state.shareOf(change);
  const before = changes.at(-2)?.does.to ?? textOf(line);
  const text = change?.does.to ?? textOf(line);
  /** How much of it is written, from 0 to 1. */
  const written = !isTypedLater
    ? 1
    : typing
      ? clamp((now - typing.start - 0.2) / Math.max(0.1, typing.length - 0.35))
      : 0;
  const isTyping = typing !== undefined && now < typing.start + typing.length + 0.5;

  const writing = (
    <Struck share={state.share(target, "strike")}>
      {change && changed < 1 ? (
        <Rolled from={before} to={text} share={changed} />
      ) : words ? (
        <Marked text={text} words={words} share={marked} />
      ) : (
        <Typed text={text} count={Math.round(written * text.length)} isTyping={isTyping} />
      )}
    </Struck>
  );

  const into = drop ? state.spots.get(drop.does.into) : undefined;
  const fall = into ? smooth(dropped) * (into[1] - (state.spots.get(target)?.[1] ?? 0)) : 0;
  const whole: CSSProperties = {
    position: "relative",
    opacity: Math.min(shown, 1 - smooth(part(dropped, 0.72, 0.28))),
    transform: `translateY(${(1 - shown) * 16 + fall}px) scale(${1 - press * 0.05 - smooth(dropped) * 0.35})`,
    ...(dropped > 0 && { zIndex: 4, background: PALE, color: INK }),
    ...(hasSign && { paddingRight: u(SIZES.sign) }),
  };
  const light = isOnDark ? CLOTH.mark : PALE;
  const sweep: CSSProperties =
    marked > 0 && !words
      ? {
          backgroundImage: `linear-gradient(${light}, ${light})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: `${marked * 100}% 100%`,
          boxShadow: `inset ${6 * marked}px 0 0 ${GOLD}`,
        }
      : {};
  const extras = (
    <>
      {checked && (
        <Sign
          isRight={checked.kind === "tick"}
          share={state.shareOf(checked)}
          size={u(30)}
          isOnDark={isOnDark}
        />
      )}
      {clicked && <Cursor now={now - clicked.start} />}
    </>
  );
  const parts = { ...props, u, whole, sweep, writing, extras };
  const at = { "data-spot": target };

  if ("title" in line) {
    return (
      <div {...at} className="font-title" style={{ ...whole, ...sweep, fontSize: u(SIZES.title) }}>
        {writing}
        {extras}
      </div>
    );
  }
  if ("text" in line || "small" in line) {
    const isSmall = "small" in line;
    return (
      <div
        {...at}
        style={{
          ...whole,
          ...sweep,
          fontSize: u(isSmall ? SIZES.small : SIZES.text),
          fontWeight: isSmall ? 500 : 600,
          ...(isSmall && { color: isOnDark ? "#c0a98f" : INK_SOFT }),
        }}
      >
        {writing}
        {extras}
      </div>
    );
  }
  if ("code" in line) {
    return (
      <div
        {...at}
        style={{
          ...whole,
          ...sweep,
          fontFamily: MONO,
          fontSize: u(SIZES.code),
          whiteSpace: "pre",
          padding: `${u(4)}px ${u(12)}px`,
        }}
      >
        {writing}
        {extras}
      </div>
    );
  }
  if ("row" in line) {
    return <TableRow {...parts} cells={line.row} />;
  }
  if ("pair" in line) {
    return <Pair {...parts} name={line.pair[0]} />;
  }
  if ("field" in line) {
    return <Field {...parts} name={line.field[0]} isActive={isTyping} />;
  }
  if ("button" in line) {
    const isPressed = press > 0.3;
    return (
      <div
        {...at}
        style={{
          ...whole,
          alignSelf: "flex-start",
          background: isPressed ? SOGA : INK,
          color: isPressed ? PAPER : GOLD,
          border: `2px solid ${isPressed ? SOGA : GOLD}`,
          outline: `2px solid ${INK}`,
          padding: `${u(9)}px ${u(26)}px`,
          fontSize: u(SIZES.row),
          fontWeight: 800,
          margin: `${u(3)}px 2px`,
        }}
      >
        {text}
        {extras}
      </div>
    );
  }
  if ("value" in line) {
    return (
      <div
        {...at}
        style={{
          ...whole,
          display: "grid",
          justifyItems: "center",
          alignContent: "center",
          flex: 1,
          gap: u(4),
        }}
      >
        <span style={{ fontSize: u(24), color: INK_SOFT, fontWeight: 600 }}>{line.value[0]}</span>
        <span
          className="font-title"
          style={{
            ...sweep,
            whiteSpace: "nowrap",
            fontSize: u(SIZES.value),
            lineHeight: 1,
            padding: `0 ${u(20)}px`,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {writing}
        </span>
        {extras}
      </div>
    );
  }
  if ("folder" in line) {
    return <Folder {...parts} name={line.folder[0]} isFull={change !== undefined} />;
  }
  if ("bar" in line) {
    const [old, fresh] = [Number.parseFloat(before), Number.parseFloat(text)];
    const value = old + (fresh - old) * smooth(changed);
    return <Bar {...parts} name={line.bar[0]} value={value} unit={unitOf(text)} />;
  }
  if ("cells" in line) {
    return (
      <Cells
        {...parts}
        before={before}
        after={text}
        changed={changed}
        written={written}
        words={words}
      />
    );
  }
  if ("graph" in line) {
    return <Graph {...parts} values={line.graph} written={written} words={words} marked={marked} />;
  }
  if ("said" in line) {
    return <Said {...parts} who={line.said[0]} />;
  }
  return (
    <div {...at} style={{ ...whole, display: "grid", justifyItems: "center", gap: u(8) }}>
      <Portrait looks={line.picture[0]} size={u(150)} />
      <strong style={{ fontSize: u(21), whiteSpace: "nowrap" }}>{writing}</strong>
      {extras}
    </div>
  );
}

/** What follows the number of a bar. Without anything, it means percent. */
const unitOf = (text: string) => text.replace(/^[\d.]+/, "") || " %";

interface Parts extends LineProps {
  u: (size: number) => number;
  whole: CSSProperties;
  sweep: CSSProperties;
  writing: ReactNode;
  extras: ReactNode;
}

function TableRow({
  target,
  cells,
  columns,
  u,
  whole,
  sweep,
  writing,
  extras,
  isOnDark,
}: Parts & { cells: string[] }) {
  // The first column is as wide as it has to be, and the others share the rest.
  const [first = 0, ...others] = columns.get(cells.length) ?? [];
  const shares = others.map((wide) => `minmax(0, ${Math.max(1, Math.round(wide))}fr)`);
  return (
    <div
      data-spot={target}
      style={{
        ...whole,
        ...sweep,
        display: "grid",
        gridTemplateColumns:
          cells.length > 1 ? `${first + 2}px ${shares.join(" ")}` : "minmax(0, 1fr)",
        columnGap: u(14),
        alignItems: "center",
        flex: "1 1 0",
        minHeight: u(42),
        maxHeight: u(78),
        paddingLeft: u(14),
        borderBottom: `2px solid ${isOnDark ? CLOTH.line : LINE}`,
        whiteSpace: "nowrap",
        fontSize: u(SIZES.row),
      }}
    >
      {cells.map((cell, index) => {
        const isLast = index === cells.length - 1;
        const place = `part-${index}`;
        const text = isLast ? writing : cell;
        return index === 0 ? <strong key={place}>{text}</strong> : <span key={place}>{text}</span>;
      })}
      {extras}
    </div>
  );
}

function Pair({
  target,
  name,
  u,
  whole,
  sweep,
  writing,
  extras,
  isOnDark,
}: Parts & { name: string }) {
  return (
    <div
      data-spot={target}
      style={{
        ...whole,
        ...sweep,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: u(16),
        minHeight: u(44),
        paddingLeft: u(14),
        ...(whole.paddingRight === undefined && { paddingRight: u(14) }),
        borderBottom: `2px solid ${isOnDark ? CLOTH.line : LINE}`,
        whiteSpace: "nowrap",
        fontSize: u(SIZES.row),
      }}
    >
      <span style={{ color: isOnDark ? "#c0a98f" : INK_SOFT, fontSize: u(21) }}>{name}</span>
      <strong style={{ fontVariantNumeric: "tabular-nums" }}>{writing}</strong>
      {extras}
    </div>
  );
}

function Field({
  target,
  name,
  isActive,
  u,
  whole,
  sweep,
  writing,
  extras,
}: Parts & { name: string; isActive: boolean }) {
  return (
    <div data-spot={target} style={{ ...whole, display: "grid", gap: u(3) }}>
      <span style={{ fontSize: u(18), color: INK_SOFT, fontWeight: 600 }}>{name}</span>
      <span
        style={{
          ...sweep,
          border: `2px solid ${isActive ? SOGA : INK}`,
          boxShadow: isActive ? `0 0 0 4px ${GOLD}` : sweep.boxShadow,
          padding: `${u(8)}px ${u(14)}px`,
          fontSize: u(SIZES.row),
          fontWeight: 700,
          whiteSpace: "nowrap",
        }}
      >
        {writing}
      </span>
      {extras}
    </div>
  );
}

function Folder({
  target,
  name,
  isFull,
  u,
  whole,
  writing,
  extras,
}: Parts & { name: string; isFull: boolean }) {
  return (
    <div
      data-spot={target}
      style={{
        ...whole,
        display: "flex",
        alignItems: "center",
        gap: u(12),
        marginTop: "auto",
        padding: `${u(8)}px ${u(14)}px`,
        background: SAND,
        fontSize: u(21),
        fontWeight: 700,
        color: isFull ? INK : INK_SOFT,
        outline: isFull ? `3px solid ${GOLD}` : "none",
        whiteSpace: "nowrap",
      }}
    >
      <svg width={u(30)} height={u(24)} viewBox="0 0 30 24" aria-hidden="true">
        <path d="M1 3H11L14 7H29V23H1Z" fill={SOGA} />
      </svg>
      {name}
      <span style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums" }}>{writing}</span>
      {extras}
    </div>
  );
}

function Bar({
  target,
  name,
  value,
  unit,
  u,
  whole,
  sweep,
  extras,
  isOnDark,
}: Parts & { name: string; value: number; unit: string }) {
  return (
    <div
      data-spot={target}
      style={{ ...whole, ...sweep, display: "grid", gap: u(5), paddingBlock: u(2) }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: u(21),
          fontWeight: 600,
          whiteSpace: "nowrap",
        }}
      >
        <span>{name}</span>
        <strong
          style={{ fontVariantNumeric: "tabular-nums" }}
        >{`${Math.round(value)}${unit}`}</strong>
      </div>
      <div style={{ height: u(18), background: isOnDark ? CLOTH.line : LINE }}>
        <div
          style={{
            height: "100%",
            width: `${clamp(value, 0, 100)}%`,
            background: isOnDark ? GOLD : SOGA,
          }}
        />
      </div>
      {extras}
    </div>
  );
}

function Cells({
  target,
  before,
  after,
  changed,
  written,
  words,
  u,
  whole,
  sweep,
  extras,
  isOnDark,
}: Parts & {
  before: string;
  after: string;
  changed: number;
  written: number;
  words: string | null;
}) {
  const [old, fresh] = [before.split(" "), after.split(" ")];
  const count = Math.max(old.length, fresh.length);
  const lit = new Set(words?.split(" "));
  return (
    <div
      data-spot={target}
      style={{
        ...whole,
        ...sweep,
        display: "grid",
        gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
        gap: u(4),
        paddingBlock: u(2),
      }}
    >
      {Array.from({ length: count }, (_, index) => {
        const p = smooth(clamp(changed * 1.8 - (index / count) * 0.8));
        const [a, b] = [old[index] ?? "", fresh[index] ?? ""];
        const isTurning = a !== b && changed > 0;
        const sign = isTurning && p >= 0.5 ? b : changed > 0 && a !== b ? a : isTurning ? a : b;
        const isThere = written * count > index + 0.5;
        const isLit = isThere && (lit.has(sign) || (isTurning && p >= 0.5));
        const place = `cell-${index}`;
        return (
          <span
            key={place}
            style={{
              height: u(42),
              display: "grid",
              placeContent: "center",
              border: `2px solid ${isOnDark ? "#957b62" : INK}`,
              background: isLit ? GOLD : isOnDark ? CLOTH.raised : PAPER,
              color: isLit ? INK : undefined,
              fontSize: u(22),
              fontWeight: 700,
              transform: isTurning ? `scaleY(${Math.abs(1 - p * 2)})` : undefined,
            }}
          >
            {isThere && sign !== "." ? sign : "\u00a0"}
          </span>
        );
      })}
      {extras}
    </div>
  );
}

function Graph({
  target,
  values,
  written,
  words,
  marked,
  u,
  whole,
  extras,
  isOnDark,
}: Parts & { values: number[]; written: number; words: string | null; marked: number }) {
  const most = Math.max(...values, 1);
  const lit = new Set(words?.split(" ").map(Number));
  return (
    <div
      data-spot={target}
      style={{
        ...whole,
        display: "flex",
        alignItems: "flex-end",
        gap: u(values.length > 24 ? 3 : 6),
        height: u(124),
        borderBottom: `3px solid ${isOnDark ? "#957b62" : INK}`,
      }}
    >
      {values.map((value, index) => {
        const grown = settle(clamp(written * values.length * 1.15 - index));
        const place = `column-${index}`;
        const isLit = lit.has(value) && marked > 0.3;
        return (
          <span
            key={place}
            style={{
              flex: 1,
              height: `${Math.max(2, (value / most) * 100) * grown}%`,
              background: isLit ? GOLD : isOnDark ? "#dda15e" : SOGA,
              outline: isLit && !isOnDark ? `2px solid ${INK}` : undefined,
            }}
          />
        );
      })}
      {extras}
    </div>
  );
}

function Said({ target, who, first, u, whole, sweep, writing, extras }: Parts & { who: string }) {
  const isFirst = who === first;
  return (
    <div
      data-spot={target}
      style={{
        ...whole,
        alignSelf: isFirst ? "flex-start" : "flex-end",
        maxWidth: "84%",
        background: isFirst ? SAND : CLOTH.raised,
        color: isFirst ? INK : LIGHT,
        borderLeft: isFirst ? `5px solid ${SOGA}` : undefined,
        borderRight: isFirst ? undefined : `5px solid ${GOLD}`,
        paddingBlock: u(7),
        paddingLeft: u(15),
        paddingRight: whole.paddingRight ?? u(15),
      }}
    >
      <div style={{ fontSize: u(16), fontWeight: 700, color: isFirst ? INK_SOFT : "#d9c4a5" }}>
        {who}
      </div>
      <div
        style={{
          ...sweep,
          color: sweep.backgroundImage ? INK : undefined,
          fontSize: u(23),
          fontWeight: 600,
        }}
      >
        {writing}
      </div>
      {extras}
    </div>
  );
}
