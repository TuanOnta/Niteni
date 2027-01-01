import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { beat, sampleFilm, scene, send } from "./sample-film";
import { State } from "./state";
import { plan, QUESTION, stillAt } from "./timeline";

const LONG = "The attacker has a stolen password, and opens the mailbox of a supplier.";

describe("a film is planned", () => {
  const voice = [
    { by: "narrator", text: "A title", from: 0, to: 2000 },
    { by: "narrator", text: LONG, from: 2000, to: 9000 },
    { by: "rina", text: "No!", from: 9000, to: 10_000 },
    { by: "rina", text: LONG, from: 10_000, to: 17_000 },
    { by: "attacker", text: "Yes.", from: 17_000, to: 18_000 },
  ];
  const line = plan(
    sampleFilm(
      [
        scene(
          ["attacker", "mail", "rina"],
          [
            beat(LONG, send("key", "attacker", "mail"), { open: "mail" }),
            beat(
              null,
              { feel: { who: "rina", as: "shocked" } },
              {
                with: { talk: { who: "rina", text: "No!" } },
              },
            ),
          ],
        ),
        scene(
          ["rina", "server", "attacker"],
          [
            beat("Short.", { time: "02:16" }, { ring: "server" }),
            // The narrator speaks, and then two others do.
            beat(
              LONG,
              { shake: "server" },
              { talk: { who: "rina", text: LONG } },
              { talk: { who: "attacker", text: "Yes." } },
            ),
          ],
        ),
      ],
      voice,
    ),
  );

  it("one thing after the other, without a hole", () => {
    const starts = line.chapters.map(({ start }) => start);
    const ends = line.chapters.map(({ end }) => end);
    expect(starts).toEqual([line.opening, ends[0]]);
    expect(line.closing).toBe(ends[1]);
    expect(line.end).toBeGreaterThan(line.keep);
  });

  it("so that nobody speaks while someone else does", () => {
    for (const [index, cue] of line.cues.entries()) {
      const next = line.cues[index + 1];
      const length = cue.line ? (cue.line.to - cue.line.from) / 1000 : 0;
      expect(cue.at + length, cue.text).toBeLessThanOrEqual(next?.at ?? line.end);
    }
  });

  it("with everything that is said, in order", () => {
    expect(line.cues.map(({ by, text }) => [by, text])).toEqual([
      ["narrator", "A title"],
      ["narrator", LONG],
      ["rina", "No!"],
      ["narrator", "What can be seen? A trace."],
      ["narrator", "Short."],
      ["narrator", LONG],
      ["rina", LONG],
      ["attacker", "Yes."],
      ["narrator", "A trace."],
      ["narrator", "Remember this."],
    ]);
  });

  it("so that words and pictures go together", () => {
    const [key, opened, feel, talk] = line.moments;
    expect(opened?.start).toBeGreaterThan((key?.start ?? 0) + (key?.length ?? 0));
    expect(talk?.start).toBe(feel?.start);
    // Seven seconds are spoken, so the second thing doesn't happen in the first two.
    expect(opened?.start).toBeGreaterThan((line.sentences[0]?.start ?? 0) + 2);
  });

  it("and some things end again", () => {
    const at = (time: number) => new State(line, time);
    const second = line.chapters[1];
    const during = (second?.play ?? 0) + 1;
    expect(at(during).last("time", "time")?.does).toBe("02:16");
    expect(at(during).last("server", "ring")).toBeDefined();
    expect(at((line.sentences[2]?.end ?? 0) + 0.1).last("server", "ring")).toBeUndefined();
    expect(at(second?.end ?? 0).last("time", "time")).toBeUndefined();
    expect(at(line.end).last("rina", "feel")?.does.as).toBe("shocked");
  });

  it("what people say can be read until the next sentence begins", () => {
    const both = line.sentences[3];
    const [start, end] = [both?.start ?? 0, both?.end ?? 0];
    const said = (time: number) => new State(line, time).talks().map(({ does }) => does.text);
    expect(said(start + 1)).toEqual([]);
    expect(said(end - 0.1)).toEqual([LONG, "Yes."]);
    expect(said(end + 0.1)).toEqual([]);
  });

  it("a screen is only made again when something happened to it", () => {
    const [first, second] = line.sentences;
    const at = (time: number) => new State(line, time);
    const opened = line.moments.find(({ kind }) => kind === "open");
    const [before, after] = [(first?.start ?? 0) + 0.01, (opened?.start ?? 0) + 0.1];
    expect(at(before).isStill("mail", at(before + 0.01))).toBe(true);
    expect(at(before).isStill("mail", at(after))).toBe(false);
    expect(at(after).isStill("mail", at(before))).toBe(false);
    expect(at(after).isStill("mail", at(after + 0.01))).toBe(false);
    expect(at(after).isStill("phone", at(after + 0.01))).toBe(true);
    const later = (second?.start ?? 0) + 0.8;
    expect(at(later).isStill("mail", at(later + 0.1))).toBe(true);
  });

  it("the same moment always gives the same still picture", () => {
    const first = line.sentences[0];
    const begin = first?.start ?? 0;
    const stills = [0, 1, 3].map((after) => stillAt(line, begin + after));
    expect(new Set(stills).size).toBe(1);
    expect(stills[0]).toBeGreaterThanOrEqual(first?.done ?? 0);
    for (let time = 0; time < line.end; time += 0.5) {
      expect(stillAt(line, time)).toBeLessThanOrEqual(line.end);
    }
  });
});

it("the voices ask the question in the words that are looked for", () => {
  const folder = join(import.meta.dirname, "../../../../../content/voices");
  const files = readdirSync(folder).filter((name) => name.endsWith(".yaml"));
  expect(files.length).toBeGreaterThan(0);
  for (const name of files) {
    expect(readFileSync(join(folder, name), "utf8"), name).toContain(`"${QUESTION}`);
  }
});

describe("what has happened until now", () => {
  const line = plan(
    sampleFilm([
      scene(["rina", "gate", "mail"], [beat("One.", { open: "gate" }, { open: "mail" })]),
      scene(["rina", "gate", "mail"], [beat("Two.", { mark: { at: "mail.a", words: null } })]),
      scene(["rina", "mail"], [beat("Three.")], { fresh: ["mail"] }),
    ]),
  );
  const atEndOf = (index: number) => new State(line, (line.chapters[index]?.end ?? 0) - 0.01);

  it("a gate falls shut behind the scene, and a mailbox stays open", () => {
    expect(atEndOf(0).doorway("gate")).toBe(1);
    expect(atEndOf(1).doorway("gate")).toBe(0);
    expect(atEndOf(1).openness("mail", 0)).toBe(1);
  });

  it("a fresh screen has forgotten everything", () => {
    expect(atEndOf(1).last("mail.a", "mark")).toBeDefined();
    expect(atEndOf(2).last("mail.a", "mark")).toBeUndefined();
    expect(atEndOf(2).openness("mail", 0)).toBe(0);
  });
});
