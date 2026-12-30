import type { Prose as ProseText } from "../../api/types";
import { Prose } from "./prose";

/** A part of a page that someone wrote. Nothing is shown when it is empty. */
export function TextSection({ title, text }: { title: string; text: ProseText }) {
  return text.blocks.length > 0 ? (
    <section className="grid gap-4">
      <h2 className="font-title text-3xl">{title}</h2>
      <Prose blocks={text.blocks} />
    </section>
  ) : null;
}
