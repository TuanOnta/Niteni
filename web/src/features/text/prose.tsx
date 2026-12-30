import type { ReactNode } from "react";

import type { Block, Inline, Tag, TagCount } from "../../api/types";
import { WebLink } from "../../ui/link";
import { OutcomeTag } from "../../ui/outcome-tag";
import { SeverityTag } from "../../ui/severity-tag";
import { StatusTag } from "../../ui/status-tag";
import { EvidencePicture } from "../evidence/evidence-picture";

/**
 * Text with structure, as the server read it from Markdown. Everything becomes an
 * ordinary element here, so nothing that someone wrote can ever run.
 *
 * `level` is the level of the largest heading, so that it fits below the page's own.
 * `large` is for whole documents, whose headings have to hold more together.
 */
export function Prose({
  blocks,
  level = 3,
  large = false,
}: {
  blocks: Block[];
  level?: number;
  large?: boolean;
}) {
  return (
    <div
      className={`grid gap-4 wrap-anywhere print:block print:*:mb-4 ${large ? "" : "max-w-[70ch]"}`}
    >
      <Blocks blocks={blocks} level={level} large={large} />
    </div>
  );
}

function Blocks({
  blocks,
  level,
  large = false,
}: {
  blocks: Block[];
  level: number;
  large?: boolean;
}) {
  return blocks.map((block, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes its order.
    <OneBlock key={index} block={block} level={level} large={large} />
  ));
}

const HEADINGS = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;

/** From the largest heading to the smallest. A document starts one step higher. */
const SIZES = [
  "font-title text-5xl",
  "font-title text-3xl border-t-2 border-ink pt-5 mt-6",
  "font-title text-2xl mt-4",
  "text-xl font-bold mt-3",
  "text-lg font-bold mt-2",
  "font-bold",
];

function OneBlock({
  block,
  level,
  large,
}: {
  block: Block;
  level: number;
  large: boolean;
}): ReactNode {
  switch (block.type) {
    case "heading": {
      const depth = Math.min(level + block.level - 1, 6);
      const Heading = HEADINGS[depth - 1] ?? "h6";
      const size = SIZES[Math.min(block.level + (large ? -1 : 1), SIZES.length - 1)];
      return (
        <Heading className={`break-after-avoid first:mt-0 ${size}`}>
          <Inlines inlines={block.text} />
        </Heading>
      );
    }
    case "paragraph":
      return (
        <p>
          <Inlines inlines={block.text} />
        </p>
      );
    case "list": {
      const items = block.items.map((item, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes its order.
        <li key={index} className="pl-1 marker:font-bold marker:text-soga">
          <div className="grid gap-2">
            <Blocks blocks={item} level={level} />
          </div>
        </li>
      ));
      return block.start === null ? (
        <ul className="grid list-[square] gap-2 pl-6">{items}</ul>
      ) : (
        <ol start={block.start} className="grid list-decimal gap-2 pl-6">
          {items}
        </ol>
      );
    }
    case "quote":
      return (
        <blockquote className="grid gap-3 border-l-4 border-gold pl-5">
          <Blocks blocks={block.blocks} level={level} />
        </blockquote>
      );
    case "code":
      return <CodeBlock code={block.code} />;
    case "table":
      return <Table head={block.head} rows={block.rows} />;
    case "rule":
      return <hr className="border-t-2 border-line" />;
    case "counts":
      return <Counts counts={block.counts} />;
  }
}

/** How many there are of each. The longest bar fills the row. */
function Counts({ counts }: { counts: TagCount[] }) {
  const most = Math.max(...counts.map(({ count }) => count), 1);
  return (
    <table className="w-full max-w-3xl text-left">
      <tbody>
        {counts.map(({ tag, count }) => (
          <tr key={tag.value}>
            <th scope="row" className="w-44 py-1.5 pr-4">
              <TagOf tag={tag} />
            </th>
            <td className="py-1.5">
              <span className="block h-6 bg-soga" style={{ width: `${(count / most) * 100}%` }} />
            </td>
            <td className="w-16 py-1.5 pl-4 text-lg font-bold tabular-nums">{count}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TagOf({ tag }: { tag: Tag }) {
  switch (tag.kind) {
    case "severity":
      return <SeverityTag severity={tag.value} />;
    case "status":
      return <StatusTag status={tag.value} />;
    case "outcome":
      return <OutcomeTag outcome={tag.value} />;
  }
}

/** Code, exactly as it was written. Long lines can be scrolled. */
export function CodeBlock({ code }: { code: string }) {
  return (
    <pre
      // biome-ignore lint/a11y/noNoninteractiveTabindex: it scrolls, so the keyboard must reach it.
      tabIndex={0}
      className="cloth overflow-x-auto px-4 py-3 font-mono text-[0.9375rem] leading-relaxed"
    >
      <code>{code}</code>
    </pre>
  );
}

function Table({ head, rows }: { head: Inline[][]; rows: Inline[][][] }) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: it scrolls, so the keyboard must reach it.
    <div tabIndex={0} className="overflow-x-auto">
      <table className="w-full border-collapse text-left wrap-break-word">
        <thead className="border-b-2 border-ink">
          <tr>
            {head.map((cell, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes its order.
              <th key={index} scope="col" className="py-2 pr-6 align-bottom font-bold">
                <Inlines inlines={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes its order.
            <tr key={index} className="break-inside-avoid border-b border-line align-top">
              {row.map((cell, column) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes its order.
                <td key={column} className="py-2 pr-6">
                  <Inlines inlines={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Inlines({ inlines }: { inlines: Inline[] }) {
  // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes its order.
  return inlines.map((inline, index) => <OneInline key={index} inline={inline} />);
}

function OneInline({ inline }: { inline: Inline }): ReactNode {
  switch (inline.type) {
    case "text":
      return inline.text;
    case "strong":
      return (
        <strong className="font-bold">
          <Inlines inlines={inline.text} />
        </strong>
      );
    case "emphasis":
      return (
        <em>
          <Inlines inlines={inline.text} />
        </em>
      );
    case "code":
      return <code className="bg-pane px-1.5 py-0.5 font-mono text-[0.9em]">{inline.code}</code>;
    case "link":
      return (
        <WebLink href={inline.href}>
          <Inlines inlines={inline.text} />
        </WebLink>
      );
    case "picture":
      return <EvidencePicture id={inline.evidence} description={inline.description} />;
    case "break":
      return <br />;
    case "tag":
      return (
        <span className="mr-1.5 inline-block align-middle">
          <TagOf tag={inline.tag} />
        </span>
      );
  }
}
