import { describe, expect, it } from "vitest";

import { onScreen } from "./camera";
import { beat, sampleFilm, scene } from "./sample-film";
import { cameraAt, setOf, sightsOf, standing, WIDTH, WORDS } from "./staging";
import { plan } from "./timeline";

const STAGES = [
  ["rina"],
  ["attacker", "server"],
  ["attacker", "gate", "server"],
  ["attacker", "laptop", "gate", "server"],
  ["attacker", "laptop", "gate", "server", "rina"],
  ["mail"],
  ["attacker", "mail"],
  ["attacker", "mail", "rina"],
  ["attacker", "phone", "rina"],
  ["attacker", "mail", "list"],
  ["attacker", "mail", "list", "rina"],
  ["attacker", "laptop", "mail", "gate"],
  ["mail", "list", "log"],
  ["attacker", "mail", "list", "log", "rina"],
];

describe.each(STAGES)("a stage with %s and %s and %s", (...names) => {
  const stage = names.filter((name) => name !== undefined);
  const film = sampleFilm([
    scene(stage, [beat("One."), beat("Two.")]),
    scene(["rina"], [beat("A.")]),
  ]);
  const set = setOf(film, scene(stage, []));
  const line = plan(film);
  /** How much room everything needs to its left and right, in units. */
  const halves = [...set.values()].map(({ width, size }) => (width > 0 ? width / 2 : size * 0.5));
  const middles = [...set.values()].map(({ at }) => at[0]);

  it("has them in this order, and nobody stands in front of anyone", () => {
    expect([...set.keys()]).toEqual(stage);
    for (const [index, x] of middles.entries()) {
      const next = middles[index + 1];
      if (next !== undefined) {
        expect(next - x).toBeGreaterThan((halves[index] ?? 0) + (halves[index + 1] ?? 0));
      }
    }
  });

  it("is whole in the picture at the end of a scene", () => {
    const chapter = line.chapters[0];
    const camera = cameraAt(sightsOf(line), (chapter?.end ?? 0) - 0.1);
    for (const [name, place] of standing(line, (chapter?.end ?? 0) - 0.1)) {
      const half = place.width > 0 ? place.width / 2 : place.size * 0.5;
      const [left] = onScreen(camera, [place.at[0] - half, 0, place.at[2]]);
      const [right, foot] = onScreen(camera, [place.at[0] + half, 0, place.at[2]]);
      expect(left, name).toBeGreaterThan(-1);
      expect(right, name).toBeLessThan(WIDTH + 1);
      expect(foot, name).toBeLessThan(WORDS + 20);
    }
  });
});

describe("those who come and go", () => {
  const film = sampleFilm([
    scene(["attacker", "server"], [beat("One.", { leave: "attacker" })]),
    scene(["rina", "server", "gate"], [beat("Two.", { enter: "gate" })]),
  ]);
  const line = plan(film);
  const [first, second] = line.chapters;
  const at = (time: number) => standing(line, time);

  it("aren't there before, and not after", () => {
    expect(at((first?.start ?? 0) + 0.05).has("server")).toBe(false);
    expect([...at(first?.play ?? 0).keys()]).toEqual(["attacker", "server"]);
    expect([...at((first?.end ?? 0) - 0.1).keys()]).toEqual(["server"]);
    expect([...at(second?.play ?? 0).keys()]).toEqual(["rina", "server"]);
    expect([...at((second?.end ?? 0) - 0.1).keys()]).toEqual(["rina", "server", "gate"]);
    expect(at(line.closing + 1).size).toBe(0);
  });

  it("and those who stay only walk over to their new place", () => {
    const before = at((first?.end ?? 0) - 0.1).get("server")?.at[0] ?? 0;
    const after = at((second?.end ?? 0) - 0.1).get("server")?.at[0] ?? 0;
    const half = at((second?.start ?? 0) + 0.58).get("server")?.at[0] ?? 0;
    expect(half).toBeLessThan(Math.max(before, after));
    expect(half).toBeGreaterThan(Math.min(before, after));
  });
});
