import type { Action, Film, Line, Scene } from "../../../api/types";

type Without<L> = L extends unknown ? Omit<L, "id" | "later"> : never;
/** What a line shows, without its name. */
export type Shows = Without<Line>;

const NO_FLAGS = { times: null, locked: false, refused: false, keep: false };

export const send = (what: string, from: string, to: string, more = {}): Action => ({
  send: { what, from, to, ...NO_FLAGS, ...more },
});

export const line = (id: string | null, shows: Shows, later = false) =>
  ({ id, later, ...shows }) as Line;

export const scene = (
  stage: string[],
  beats: Scene["beats"],
  more: Partial<Scene> = {},
): Scene => ({
  side: "neutral",
  label: "A scene",
  evidence: "A trace",
  unaware: null,
  fresh: [],
  stage,
  beats,
  ...more,
});

export const beat = (say: string | null, ...actions: Action[]): Scene["beats"][number] => ({
  say,
  look: null,
  do: actions,
});

/** A film for tests. Two people, a few things, and two screens. */
export const sampleFilm = (scenes: Scene[], voice: Film["voice"] = []): Film => ({
  key: "sample",
  title: "A title",
  remember: "Remember this.",
  cast: {
    attacker: { name: "Attacker", looks: "hood" },
    rina: { name: "Rina", looks: "bun" },
    gate: { name: "Firewall", looks: "gate" },
    server: { name: "Server", looks: "server" },
    laptop: { name: "Laptop", looks: "laptop" },
  },
  screens: {
    mail: {
      kind: "mail",
      title: "Mailbox",
      locked: true,
      lines: [
        line("a", { row: ["Rina", "We pay on 30 March"] }),
        line("b", { pair: ["Account", "3301 4471"] }, true),
      ],
    },
    phone: {
      kind: "phone",
      title: "09:41",
      locked: false,
      lines: [line("a", { text: "Is this you?" })],
    },
    list: { kind: "board", title: "A list", locked: false, lines: [] },
    log: { kind: "code", title: "A log", locked: false, lines: [line("a", { code: "09:14 ok" })] },
  },
  scenes,
  voice,
});
