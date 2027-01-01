import type { Looks } from "../../../api/types";
import {
  arc,
  type Body,
  ball,
  board,
  circle,
  curve,
  type Figure,
  type Flat,
  figure,
  hole,
  inOrder,
  mark,
  markBall,
  paint,
  put,
  rectangle,
  turned,
} from "./bodies";
import type { Person } from "./people";
import type { Material, Piece, Solid, Stand } from "./solid";
import type { Point } from "./space";
import { mix } from "./time";

/** Everything in a film that isn't a person. */
export type Thing = Exclude<Looks, Person>;

/** A body in the material of its thing, or in another one. */
type Part = Body | readonly [Material, Body];

interface Making {
  of: Material;
  /** How large it is beside a person. */
  size: number;
  /** Small things stand on a table, and clouds hang in the air. */
  on: "floor" | "table" | "air";
  /** `open` runs from 0 to 1, for everything with a door or a lid. */
  make: (open: number) => Part[];
}

const QUARTER = Math.PI / 2;

const block = (width: number, height: number, depth: number, to: Point = [0, 0, 0]) =>
  put(board(rectangle(width, height), depth), to);

/** Leans and spins several bodies together, around the middle of their foot. */
const together = (parts: Part[], angles: { leaning?: number; spinning?: number }): Part[] =>
  parts.map(
    (part): Part =>
      "walls" in part ? put(part, [0, 0, 0], angles) : [part[0], put(part[1], [0, 0, 0], angles)],
  );

/** A straight piece of wood from one point to another. */
function stick([x, y]: Flat, [a, b]: Flat, width: number): Flat[] {
  const half = width / 2 / (Math.hypot(a - x, b - y) || 1);
  const [u, v] = [-(b - y) * half, (a - x) * half];
  return [
    [x + u, y + v],
    [x - u, y - v],
    [a - u, b - v],
    [a + u, b + v],
  ];
}

/** An eye, lying on its side. It is the sign of Niteni. */
function eye([x, y]: Flat, width: number, depth: number) {
  const [left, right]: [Flat, Flat] = [
    [x - width / 2, y],
    [x + width / 2, y],
  ];
  const high = width * 0.36;
  const lid = [
    ...curve(left, [x - width / 5, y - high], [x + width / 5, y - high], right),
    ...curve(right, [x + width / 5, y + high], [x - width / 5, y + high], left),
  ];
  return [mark(lid, depth), mark(circle([x, y], width * 0.17), depth + 0.001, false)];
}

/** A round plate that faces the reader. */
const disc = (radius: number, thickness: number, [x, y, z]: Point, sides = 28) =>
  put(
    turned(
      [
        [radius - 0.03, 0],
        [radius, 0.03],
        [radius, thickness - 0.03],
        [radius - 0.03, thickness],
      ],
      sides,
    ),
    [x, y, z],
    { leaning: QUARTER },
  );

const pole = (radius: number, height: number, to: Point, sides = 10) =>
  put(
    turned(
      [
        [radius, 0],
        [radius, height],
      ],
      sides,
    ),
    to,
  );

/** What everything looks like, about 1.7 high and 1.4 wide. */
const MADE: Record<Thing, Making> = {
  bank: {
    of: "cream",
    size: 1.55,
    on: "floor",
    make: () => [
      block(1.56, 0.14, 1),
      ["wood", block(1.24, 0.8, 0.34, [0, 0.14, -0.24])],
      ...[-0.57, -0.19, 0.19, 0.57].map((x) =>
        put(
          turned(
            [
              [0.11, 0],
              [0.085, 0.8],
            ],
            10,
          ),
          [x, 0.14, 0.3],
        ),
      ),
      block(1.5, 0.14, 0.94, [0, 0.94, 0]),
      board(
        [
          [-0.82, 1.08],
          [0.82, 1.08],
          [0, 1.62],
        ],
        0.94,
        mark(circle([0, 1.26], 0.1), 0.471),
      ),
    ],
  },
  bell: {
    of: "gold",
    size: 1.02,
    on: "table",
    make: () => [
      put(ball(0.13, 10), [0, 0.1, 0]),
      turned([
        [0.6, 0.12],
        [0.64, 0.18],
        [0.6, 0.26],
      ]),
      turned([
        [0.54, 0.26],
        [0.47, 0.66],
        [0.36, 0.94],
        [0.2, 1.12],
        [0.08, 1.18],
      ]),
      [
        "wood",
        put(
          turned(
            [
              [0.07, 0],
              [0.11, 0.2],
              [0.09, 0.4],
              [0.04, 0.48],
            ],
            12,
          ),
          [0, 1.18, 0],
        ),
      ],
    ],
  },
  bird: {
    of: "gold",
    size: 1.02,
    on: "table",
    make: () => [
      ["wood", pole(0.34, 0.06, [0, 0, 0], 16)],
      ["wood", pole(0.05, 0.3, [0, 0.06, 0], 8)],
      ["wood", block(1.16, 0.09, 0.14, [0, 0.36, 0])],
      put(ball(0.4), [0, 0.83, 0]),
      put(
        paint(
          ball(0.27, 14),
          markBall(circle([-0.12, 0.05], 0.05, 10), 0.27),
          markBall(circle([0.12, 0.05], 0.05, 10), 0.27),
        ),
        [0, 1.36, 0.06],
      ),
      [
        "soga",
        put(
          turned(
            [
              [0.08, 0],
              [0.01, 0.2],
            ],
            8,
          ),
          [0, 1.32, 0.31],
          { leaning: QUARTER },
        ),
      ],
      ["soga", put(board(rectangle(0.16, 0.5), 0.06), [0, 0.72, -0.34], { leaning: -2.3 })],
    ],
  },
  book: {
    of: "soga",
    size: 1.08,
    on: "table",
    make: () =>
      together(
        [
          block(1.08, 1.42, 0.05, [0, 0, -0.17]),
          ["cream", block(1, 1.36, 0.28, [0.02, 0.03, 0])],
          put(
            board(
              rectangle(1.08, 1.42),
              0.05,
              mark(rectangle(0.86, 1.2, [0, 0.11]), 0.026),
              mark(rectangle(0.78, 1.12, [0, 0.15]), 0.027, false),
              ...eye([0, 0.82], 0.56, 0.028),
              mark(rectangle(0.5, 0.07, [0, 0.38]), 0.028),
            ),
            [0, 0, 0.17],
          ),
        ],
        { leaning: -0.1, spinning: -0.42 },
      ),
  },
  box: {
    of: "soga",
    size: 1.4,
    on: "floor",
    make: (open) => {
      const lid = (side: 1 | -1) =>
        put(board(rectangle(1.24, 0.53), 0.05), [0, 0.9, side * 0.53], {
          leaning: side * mix(-QUARTER, 0.75, open),
        });
      return [
        board(
          rectangle(1.24, 0.88),
          1.06,
          mark(rectangle(0.2, 0.88), 0.531, false),
          mark(rectangle(0.34, 0.2, [0.38, 0.14]), 0.531),
          ...[-0.46, -0.34, -0.22].map((x) => mark(rectangle(0.05, 0.2, [x, 0.14]), 0.531)),
        ),
        ...(open > 0.05 ? [["night", block(1.1, 0.02, 0.94, [0, 0.875, 0])] as const] : []),
        lid(1),
        lid(-1),
      ];
    },
  },
  bucket: {
    of: "copper",
    size: 1.25,
    on: "floor",
    make: () => [
      [
        "wood",
        put(
          board([...arc([0, 0], 0.66, 0, 180, 14), ...arc([0, 0], 0.58, 180, 0, 14)], 0.06),
          [0, 1.04, -0.02],
          { leaning: -0.5 },
        ),
      ],
      turned([
        [0.42, 0],
        [0.45, 0.04],
        [0.63, 1],
      ]),
      turned([
        [0.66, 1],
        [0.69, 1.05],
        [0.66, 1.12],
      ]),
      ["night", pole(0.56, 0.015, [0, 1.115, 0], 20)],
    ],
  },
  bug: {
    of: "copper",
    size: 1.05,
    on: "table",
    make: () => {
      const leg = (side: 1 | -1, y: number, rise: number) =>
        board(stick([side * 0.3, y], [side * 0.78, y + rise], 0.09), 0.1);
      const shell = circle([0, 0], 1, 20).map(([x, y]): Flat => [x * 0.45, y * 0.56 + 0.62]);
      return [
        ...([1, -1] as const).flatMap((side) => [
          leg(side, 0.34, -0.28),
          leg(side, 0.64, 0),
          leg(side, 0.92, 0.26),
          board(stick([side * 0.1, 1.42], [side * 0.34, 1.74], 0.06), 0.08),
        ]),
        ["wood", board(circle([0, 1.26], 0.25, 14), 0.3)],
        board(
          shell,
          0.44,
          mark(stick([0, 0.08], [0, 1.16], 0.05), 0.221),
          ...[-0.22, 0.22].flatMap((x) => [
            mark(circle([x, 0.44], 0.09, 10), 0.221),
            mark(circle([x, 0.82], 0.09, 10), 0.221),
          ]),
        ),
      ];
    },
  },
  button: {
    of: "gold",
    size: 1.1,
    on: "table",
    make: () => [
      ["wood", board(rectangle(1.2, 0.34), 1, mark(rectangle(0.9, 0.08, [0, 0.13]), 0.501))],
      ["cream", pole(0.44, 0.08, [0, 0.34, 0], 22)],
      ["cream", pole(0.2, 0.2, [0, 0.42, 0], 14)],
      turned(
        [
          [0.42, 0.62],
          [0.48, 0.7],
          [0.46, 0.84],
          [0.34, 0.95],
          [0.12, 1],
        ],
        24,
      ),
    ],
  },
  camera: {
    of: "copper",
    size: 1.1,
    on: "table",
    make: () => [
      ["wood", block(0.3, 0.4, 0.3)],
      board(rectangle(1.3, 0.85, [0, 0.4]), 0.5, mark(rectangle(0.16, 0.12, [0.48, 1.03]), 0.251)),
      board(rectangle(0.5, 0.2, [0, 1.25]), 0.4),
      paint(
        put(
          turned([
            [0.36, 0],
            [0.33, 0.34],
          ]),
          [0, 0.8, 0.25],
          { leaning: QUARTER },
        ),
        mark(circle([0, 0.8], 0.24), 0.591),
        mark(circle([-0.08, 0.88], 0.06), 0.592, false),
      ),
    ],
  },
  car: {
    of: "soga",
    size: 1.32,
    on: "floor",
    make: () => {
      const wheel = (x: number, z: number): Part => [
        "dark",
        paint(
          put(
            turned([
              [0.25, 0],
              [0.25, 0.14],
            ]),
            [x, 0.25, z],
            { leaning: QUARTER },
          ),
          mark(circle([x, 0.25], 0.12), z + 0.141, false),
        ),
      ];
      const window = (corners: Flat[]) => mark(corners, 0.391);
      const body = board(
        [
          [-0.95, 0.25],
          [0.95, 0.25],
          [0.95, 0.62],
          [0.68, 0.72],
          [0.4, 1.12],
          [-0.3, 1.12],
          [-0.55, 0.72],
          [-0.88, 0.62],
        ],
        0.78,
        window([
          [-0.42, 0.74],
          [0, 0.74],
          [0, 1.03],
          [-0.24, 1.03],
        ]),
        window([
          [0.1, 0.74],
          [0.52, 0.74],
          [0.34, 1.03],
          [0.1, 1.03],
        ]),
      );
      return together(
        [body, wheel(-0.52, 0.39), wheel(0.56, 0.39), wheel(-0.52, -0.53), wheel(0.56, -0.53)],
        { spinning: -0.5 },
      );
    },
  },
  card: {
    of: "cream",
    size: 1,
    on: "table",
    make: () => [
      put(
        board(
          rectangle(1.5, 0.96, [0, 0.16]),
          0.07,
          mark(rectangle(1.5, 0.16, [0, 0.86]), 0.036),
          mark(rectangle(0.3, 0.24, [-0.48, 0.5]), 0.036),
          mark(rectangle(0.2, 0.05, [-0.48, 0.6]), 0.037, false),
          mark(rectangle(0.66, 0.07, [0.24, 0.62]), 0.036),
          mark(rectangle(1.1, 0.07, [0, 0.28]), 0.036),
        ),
        [0, 0, 0.05],
        { leaning: -0.16 },
      ),
    ],
  },
  chip: {
    of: "copper",
    size: 1.12,
    on: "table",
    make: () => {
      const [body, pin, long] = [0.52, 0.09, 0.16];
      // The pins of one side, from left to right. The other sides are the same, turned.
      const side = [-0.32, 0, 0.32].flatMap((x): Flat[] => [
        [x - pin, -body],
        [x - pin, -body - long],
        [x + pin, -body - long],
        [x + pin, -body],
      ]);
      const outline = [0, 1, 2, 3].flatMap((quarter) =>
        [[-body, -body] as const, ...side].map(([x, y]): Flat => {
          const [cos, sin] = [[1, 0, -1, 0][quarter] ?? 0, [0, 1, 0, -1][quarter] ?? 0];
          return [x * cos - y * sin, x * sin + y * cos + 0.86];
        }),
      );
      return [
        put(
          board(
            outline,
            0.2,
            mark(rectangle(0.62, 0.62, [0, 0.55]), 0.101),
            mark(circle([-0.18, 1.04], 0.06), 0.102, false),
          ),
          [0, 0, 0.3],
          { leaning: -0.35 },
        ),
      ];
    },
  },
  clock: {
    of: "gold",
    size: 1.02,
    on: "table",
    make: () => {
      const middle: Flat = [0, 0.84];
      const ticks = Array.from({ length: 12 }, (_, hour) => {
        const way = (radius: number): Flat => [
          radius * Math.sin((hour * Math.PI) / 6),
          0.84 + radius * Math.cos((hour * Math.PI) / 6),
        ];
        return mark(stick(way(0.5), way(0.58), hour % 3 === 0 ? 0.08 : 0.04), 0.125);
      });
      return [
        ["wood", board(stick([-0.3, 0.26], [-0.5, 0], 0.13), 0.14)],
        ["wood", board(stick([0.3, 0.26], [0.5, 0], 0.13), 0.14)],
        disc(0.78, 0.2, [0, 0.84, -0.1]),
        [
          "cream",
          paint(
            disc(0.66, 0.06, [0, 0.84, 0.1]),
            ...ticks.map((tick) => ({
              ...tick,
              offset: 0.16,
              corners: tick.corners.map(([x, y]): Point => [x, y, 0.161]),
            })),
            mark(stick(middle, [0.02, 1.3], 0.07), 0.162),
            mark(stick(middle, [0.3, 1.02], 0.08), 0.163),
            mark(circle(middle, 0.07, 10), 0.164),
          ),
        ],
      ];
    },
  },
  cloud: {
    of: "cream",
    size: 1.5,
    on: "air",
    make: () => [
      put(ball(0.54), [0, 1.08, 0]),
      put(ball(0.4), [-0.56, 0.86, 0.02]),
      put(ball(0.42), [0.54, 0.88, 0]),
      put(ball(0.36), [-0.2, 0.76, 0.3]),
      put(ball(0.36), [0.26, 0.76, 0.28]),
    ],
  },
  coin: {
    of: "gold",
    size: 1,
    on: "table",
    make: () => {
      const sign: Flat[] = [
        [-0.2, 0.46],
        [0.24, 0.46],
        [0.24, 0.9],
        [-0.06, 0.9],
        [-0.06, 1.02],
        [0.24, 1.02],
        [0.24, 1.18],
        [-0.22, 1.18],
        [-0.22, 0.74],
        [0.08, 0.74],
        [0.08, 0.62],
        [-0.2, 0.62],
      ];
      return [
        paint(
          disc(0.78, 0.18, [0, 0.82, -0.09]),
          mark(circle([0, 0.82], 0.62, 28), 0.091),
          mark(circle([0, 0.82], 0.55, 28), 0.092, false),
          mark(sign, 0.093),
        ),
      ];
    },
  },
  cookie: {
    of: "copper",
    size: 1,
    on: "table",
    make: () => [
      paint(
        disc(0.76, 0.2, [0, 0.82, -0.1], 20),
        ...(
          [
            [-0.3, 1.14, 0.11],
            [0.22, 1.22, 0.09],
            [0.4, 0.84, 0.12],
            [-0.06, 0.86, 0.1],
            [-0.44, 0.7, 0.09],
            [0.16, 0.46, 0.11],
            [-0.24, 0.4, 0.07],
          ] as const
        ).map(([x, y, size]) => mark(circle([x, y], size, 9), 0.101)),
      ),
    ],
  },
  crowd: {
    of: "soga",
    size: 1.5,
    on: "floor",
    make: () =>
      (
        [
          [-0.62, -0.34, "wood"],
          [0.02, -0.4, "copper"],
          [0.64, -0.32, "wood"],
          [-0.34, 0.24, "soga"],
          [0.34, 0.28, "gold"],
        ] as const
      ).flatMap(([x, z, of]): Part[] => [
        [
          of,
          put(
            turned(
              [
                [0.27, 0],
                [0.29, 0.06],
                [0.27, 0.44],
                [0.18, 0.66],
                [0.07, 0.74],
              ],
              14,
            ),
            [x, 0, z],
          ),
        ],
        ["skin", put(ball(0.19, 12), [x, 0.92, z])],
      ]),
  },
  database: {
    of: "soga",
    size: 1.34,
    on: "floor",
    make: () =>
      [0, 0.53, 1.06].map((height) =>
        put(
          turned(
            [
              [0.6, 0],
              [0.66, 0.05],
              [0.66, 0.38],
              [0.6, 0.43],
            ],
            24,
          ),
          [0, height, 0],
        ),
      ),
  },
  document: {
    of: "cream",
    size: 1.06,
    on: "table",
    make: () => {
      const sheet: Flat[] = [
        [-0.52, 0],
        [0.52, 0],
        [0.52, 1.16],
        [0.24, 1.46],
        [-0.52, 1.46],
      ];
      const line = (width: number, y: number) =>
        mark(rectangle(width, 0.08, [-0.32 + width / 2, y]), 0.051);
      const fold = mark(
        [
          [0.24, 1.46],
          [0.24, 1.16],
          [0.52, 1.16],
        ],
        0.051,
      );
      const leaning = -0.16;
      return [
        put(board(sheet, 0.08), [0.2, 0.02, -0.12], { leaning }),
        put(
          board(
            sheet,
            0.1,
            fold,
            line(0.36, 1.1),
            line(0.64, 0.86),
            line(0.64, 0.62),
            line(0.5, 0.38),
          ),
          [-0.06, 0.02, 0.16],
          { leaning },
        ),
      ];
    },
  },
  door: {
    of: "soga",
    size: 1.72,
    on: "floor",
    make: (open) => [
      ["night", block(0.96, 1.66, 0.03, [0, 0, -0.13])],
      ["wood", block(0.15, 1.8, 0.3, [-0.56, 0, 0])],
      ["wood", block(0.15, 1.8, 0.3, [0.56, 0, 0])],
      ["wood", block(0.97, 0.15, 0.3, [0, 1.65, 0])],
      put(
        board(
          rectangle(0.94, 1.63, [0.47, 0]),
          0.09,
          mark(rectangle(0.62, 0.56, [0.47, 0.92]), 0.046),
          mark(rectangle(0.54, 0.48, [0.47, 0.96]), 0.047, false),
          mark(rectangle(0.62, 0.56, [0.47, 0.18]), 0.046),
          mark(rectangle(0.54, 0.48, [0.47, 0.22]), 0.047, false),
          mark(circle([0.84, 0.84], 0.06, 10), 0.048),
        ),
        [-0.47, 0, 0.12],
        { spinning: -1.35 * open },
      ),
    ],
  },
  factory: {
    of: "soga",
    size: 1.5,
    on: "floor",
    make: () => {
      const tooth = (x: number) =>
        board(
          [
            [x, 0.62],
            [x + 0.36, 0.62],
            [x, 0.98],
          ],
          0.9,
        );
      const window = (x: number) => mark(rectangle(0.22, 0.2, [x, 0.2]), 0.451);
      return [
        board(rectangle(1.5, 0.62), 0.9, window(-0.5), window(-0.12), window(0.26)),
        tooth(-0.75),
        tooth(-0.39),
        tooth(-0.03),
        [
          "copper",
          put(
            turned([
              [0.17, 0],
              [0.12, 1.06],
            ]),
            [0.54, 0.62, 0],
          ),
        ],
      ];
    },
  },
  gate: {
    of: "copper",
    size: 1.72,
    on: "floor",
    make: (open) => {
      const tower = (x: number): Part[] => [
        block(0.46, 1.5, 0.62, [x, 0, 0]),
        ...[-0.15, 0.15].map((aside) => block(0.15, 0.2, 0.62, [x + aside, 1.5, 0])),
      ];
      const leaf = (side: 1 | -1): Part => [
        "wood",
        put(
          board(
            rectangle(0.45, 1.08, [-side * 0.225, 0]),
            0.07,
            ...[0.2, 0.52, 0.84].map((y) => mark(rectangle(0.45, 0.05, [-side * 0.225, y]), 0.036)),
            mark(circle([-side * 0.38, 0.6], 0.04, 8), 0.037, false),
          ),
          [side * 0.45, 0, 0.22],
          { spinning: side * 1.4 * open },
        ),
      ];
      return [
        ["night", block(0.9, 1.1, 0.03, [0, 0, -0.27])],
        ...tower(-0.68),
        ...tower(0.68),
        board(rectangle(0.9, 0.34, [0, 1.1]), 0.5, ...eye([0, 1.27], 0.5, 0.251)),
        ...[-0.3, 0, 0.3].map((x) => block(0.15, 0.14, 0.5, [x, 1.44, 0])),
        leaf(-1),
        leaf(1),
      ];
    },
  },
  gear: {
    of: "copper",
    size: 1.3,
    on: "floor",
    make: () => {
      const teeth = Array.from({ length: 8 }, (_, tooth) => {
        const middle = tooth * 45 + 22.5;
        return [
          ...arc([0, 0.82], 0.56, middle - 22, middle - 11, 2),
          ...arc([0, 0.82], 0.8, middle - 7, middle + 7, 2),
          ...arc([0, 0.82], 0.56, middle + 11, middle + 22, 2),
        ];
      }).flat();
      return [board(teeth, 0.36, ...hole(circle([0, 0.82], 0.24), 0.36))];
    },
  },
  key: {
    of: "gold",
    size: 1,
    on: "table",
    make: () => {
      const outline: Flat[] = [
        ...arc([0, 1.28], 0.42, -72, 252, 20),
        [-0.13, 0],
        [0.13, 0],
        [0.13, 0.12],
        [0.46, 0.12],
        [0.46, 0.3],
        [0.13, 0.3],
        [0.13, 0.42],
        [0.36, 0.42],
        [0.36, 0.6],
        [0.13, 0.6],
      ];
      return [board(outline, 0.2, ...hole(circle([0, 1.32], 0.17), 0.2))];
    },
  },
  laptop: {
    of: "cream",
    size: 1.2,
    on: "table",
    make: () => {
      const lines = [0.7, 0.54, 0.38].map((y, line) =>
        mark(rectangle([0.7, 0.9, 0.5][line] ?? 0, 0.06, [-0.12, y]), 0.042, false),
      );
      return [
        put(
          board(
            rectangle(1.5, 1, [0, -0.5]),
            0.1,
            mark(rectangle(1.26, 0.44, [0, -0.06]), 0.051),
            mark(rectangle(0.4, 0.22, [0, -0.4]), 0.051),
          ),
          [0, 0.05, 0.2],
          { leaning: -QUARTER },
        ),
        put(
          board(rectangle(1.5, 1), 0.08, mark(rectangle(1.26, 0.8, [0, 0.1]), 0.041), ...lines),
          [0, 0.1, -0.26],
          { leaning: -0.24 },
        ),
      ];
    },
  },
  lock: {
    of: "gold",
    size: 1.06,
    on: "table",
    make: (open) => {
      const rise = open * 0.22;
      const bow = board(
        [
          ...arc([0, 0.86 + rise], 0.36, 0, 180, 12),
          [-0.36, 0.6 + rise],
          [-0.22, 0.6 + rise],
          ...arc([0, 0.86 + rise], 0.22, 180, 0, 12),
          [0.22, 0.6 + rise],
          [0.36, 0.6 + rise],
        ],
        0.14,
      );
      return [
        ["cream", bow],
        board(
          rectangle(1.06, 0.78),
          0.34,
          mark(circle([0, 0.46], 0.11), 0.171),
          mark(rectangle(0.1, 0.26, [0, 0.18]), 0.171),
        ),
      ];
    },
  },
  magnifier: {
    of: "gold",
    size: 1.06,
    on: "table",
    make: () => {
      const middle: Flat = [-0.14, 1.1];
      return [
        ["wood", board(stick([0.24, 0.66], [0.62, 0.02], 0.2), 0.18)],
        board(
          circle(middle, 0.56, 24),
          0.14,
          mark(circle(middle, 0.42, 24), 0.071),
          mark(circle([-0.28, 1.24], 0.1, 12), 0.072, false),
        ),
      ];
    },
  },
  mail: {
    of: "cream",
    size: 1,
    on: "table",
    make: () => {
      const flap: Flat[] = [
        [-0.75, 1.24],
        [0, 0.62],
        [0.75, 1.24],
        [0.75, 1.14],
        [0, 0.52],
        [-0.75, 1.14],
      ];
      return [
        put(
          board(rectangle(1.5, 1.04, [0, 0.2]), 0.16, mark(flap.toReversed(), 0.081)),
          [0, 0, 0.1],
          { leaning: -0.14 },
        ),
      ];
    },
  },
  office: {
    of: "cream",
    size: 1.62,
    on: "floor",
    make: () => {
      const windows = (x: number, columns: number[], rows: number[], depth: number) =>
        columns.flatMap((aside) =>
          rows.map((y) => mark(rectangle(0.14, 0.17, [x + aside, y]), depth)),
        );
      return [
        [
          "copper",
          put(
            board(rectangle(0.62, 0.9), 0.6, ...windows(0, [-0.15, 0.15], [0.18, 0.5], 0.301)),
            [0.6, 0, 0],
          ),
        ],
        board(
          rectangle(0.92, 1.62, [-0.2, 0]),
          0.74,
          ...windows(-0.2, [-0.27, 0, 0.27], [0.44, 0.76, 1.08], 0.371),
          mark(rectangle(0.24, 0.28, [-0.2, 0]), 0.371),
        ),
        ["copper", block(1, 0.09, 0.82, [-0.2, 1.62, 0])],
      ];
    },
  },
  phone: {
    of: "cream",
    size: 1.06,
    on: "table",
    make: () => [
      put(
        board(
          rectangle(0.86, 1.62, [0, 0.02]),
          0.14,
          mark(rectangle(0.7, 1.2, [0, 0.27]), 0.071),
          mark(rectangle(0.24, 0.07, [0, 0.11]), 0.071),
        ),
        [0, 0, 0.12],
        { leaning: -0.14 },
      ),
    ],
  },
  pump: {
    of: "copper",
    size: 1.4,
    on: "floor",
    make: () => [
      ["wood", block(1.6, 0.14, 0.9)],
      ["wood", block(0.5, 0.2, 0.5, [-0.12, 0.14, -0.1])],
      put(board(rectangle(0.34, 0.62), 0.34), [0.3, 0.98, -0.02]),
      ["soga", block(0.5, 0.1, 0.46, [0.3, 1.56, -0.02])],
      ["soga", put(board(rectangle(0.36, 0.3), 0.34), [0.66, 0.5, -0.02])],
      paint(
        disc(0.54, 0.34, [-0.12, 0.84, -0.1], 24),
        mark(circle([-0.12, 0.84], 0.28, 20), 0.241),
        mark(circle([-0.12, 0.84], 0.2, 20), 0.242, false),
        ...Array.from({ length: 6 }, (_, bolt) => {
          const angle = (bolt * Math.PI) / 3;
          return mark(
            circle([-0.12 + 0.41 * Math.cos(angle), 0.84 + 0.41 * Math.sin(angle)], 0.045, 8),
            0.241,
          );
        }),
      ),
    ],
  },
  radio: {
    of: "copper",
    size: 1.45,
    on: "floor",
    make: () => {
      const wave = (radius: number, side: number): Part => {
        const [from, to] = side > 0 ? [-42, 42] : [138, 222];
        return [
          "gold",
          board(
            [
              ...arc([0, 1.45], radius + 0.06, from, to, 8),
              ...arc([0, 1.45], radius - 0.06, from, to, 8).toReversed(),
            ],
            0.12,
          ),
        ];
      };
      return [
        turned([
          [0.42, 0],
          [0.4, 0.08],
          [0.07, 1.3],
        ]),
        put(ball(0.17, 12), [0, 1.45, 0]),
        ...[0.42, 0.7].flatMap((radius) => [wave(radius, -1), wave(radius, 1)]),
      ];
    },
  },
  robot: {
    of: "copper",
    size: 1.42,
    on: "floor",
    make: () => {
      const eyeAt = (x: number) => mark(circle([x, 1.16], 0.13), 0.361);
      return [
        ["soga", board(rectangle(0.9, 0.52), 0.6, ...eye([0, 0.26], 0.4, 0.301))],
        board(
          rectangle(1.16, 0.84, [0, 0.62]),
          0.72,
          eyeAt(-0.27),
          eyeAt(0.27),
          mark(rectangle(0.5, 0.1, [0, 0.76]), 0.361),
        ),
        ["soga", board(rectangle(0.12, 0.34, [-0.66, 0.86]), 0.3)],
        ["soga", board(rectangle(0.12, 0.34, [0.66, 0.86]), 0.3)],
        pole(0.05, 0.22, [0, 1.46, 0], 8),
        ["gold", put(ball(0.12, 10), [0, 1.8, 0])],
      ];
    },
  },
  router: {
    of: "cream",
    size: 1.2,
    on: "table",
    make: () => {
      const antenna = (x: number, spinning: number) =>
        put(
          board(stick([0, 0], [Math.sin(spinning) * 0.95, Math.cos(spinning) * 0.95], 0.1), 0.1),
          [x, 0.3, -0.24],
        );
      return [
        antenna(-0.5, -0.2),
        antenna(0.5, 0.2),
        board(
          rectangle(1.42, 0.34),
          0.72,
          ...[-0.5, -0.32, -0.14].map((x) => mark(rectangle(0.09, 0.09, [x, 0.13]), 0.361)),
          mark(rectangle(0.5, 0.06, [0.34, 0.14]), 0.361),
        ),
      ];
    },
  },
  safe: {
    of: "copper",
    size: 1.4,
    on: "floor",
    make: (open) => {
      const wheel = [0, 1, 2].map((spoke) => {
        const angle = (spoke * Math.PI) / 3 + 0.3;
        const way = (side: number): Flat => [
          0.52 + side * 0.24 * Math.cos(angle),
          0.56 + side * 0.24 * Math.sin(angle),
        ];
        return mark(stick(way(-1), way(1), 0.06), 0.063);
      });
      return [
        ["wood", block(0.24, 0.1, 0.9, [-0.45, 0, 0])],
        ["wood", block(0.24, 0.1, 0.9, [0.45, 0, 0])],
        put(
          board(rectangle(1.36, 1.38), 1, mark(rectangle(1.06, 1.1, [0, 0.14]), 0.501)),
          [0, 0.1, 0],
        ),
        [
          "gold",
          put(
            board(
              rectangle(1.04, 1.08, [0.52, 0]),
              0.1,
              mark(circle([0.52, 0.56], 0.32, 20), 0.061),
              mark(circle([0.52, 0.56], 0.26, 20), 0.062, false),
              ...wheel,
              mark(circle([0.52, 0.56], 0.08, 10), 0.064),
            ),
            [-0.52, 0.25, 0.57],
            { spinning: -1.75 * open },
          ),
        ],
      ];
    },
  },
  scales: {
    of: "gold",
    size: 1.06,
    on: "table",
    make: () => {
      const bowl = (x: number, y: number): Part[] => [
        ["wood", board(stick([x, 1.48], [x - 0.26, y + 0.16], 0.03), 0.03)],
        ["wood", board(stick([x, 1.48], [x + 0.26, y + 0.16], 0.03), 0.03)],
        put(
          turned(
            [
              [0.1, 0],
              [0.24, 0.05],
              [0.31, 0.16],
            ],
            16,
          ),
          [x, y, 0],
        ),
      ];
      return [
        ["wood", pole(0.42, 0.1, [0, 0, 0], 20)],
        ["wood", pole(0.06, 1.44, [0, 0.1, 0], 10)],
        board(stick([-0.68, 1.5], [0.68, 1.5], 0.09), 0.1),
        put(ball(0.1, 10), [0, 1.62, 0]),
        ...bowl(-0.6, 0.72),
        ...bowl(0.6, 0.72),
      ];
    },
  },
  server: {
    of: "copper",
    size: 1.36,
    on: "floor",
    make: () =>
      [0, 0.58, 1.16].map((y) =>
        board(
          rectangle(1.16, 0.5, [0, y]),
          0.9,
          mark(rectangle(0.14, 0.14, [-0.4, y + 0.18]), 0.451),
          mark(rectangle(0.14, 0.14, [-0.18, y + 0.18]), 0.451),
          mark(rectangle(0.4, 0.06, [0.26, y + 0.28]), 0.451),
          mark(rectangle(0.4, 0.06, [0.26, y + 0.16]), 0.451),
        ),
      ),
  },
  shield: {
    of: "gold",
    size: 1.3,
    on: "floor",
    make: () => {
      const outline: Flat[] = [
        ...curve([0, 0], [0.42, 0.16], [0.72, 0.46], [0.72, 0.9]),
        [0.72, 1.46],
        [0, 1.7],
        [-0.72, 1.46],
        ...curve([-0.72, 0.9], [-0.72, 0.46], [-0.42, 0.16], [0, 0]),
      ];
      return [board(outline, 0.26, ...eye([0, 0.96], 1, 0.131))];
    },
  },
  skull: {
    of: "cream",
    size: 1.15,
    on: "table",
    make: () => {
      const head = 0.7;
      const tooth = (x: number) => mark(rectangle(0.07, 0.22, [x, 0.1]), 0.321);
      return [
        put(board(rectangle(0.78, 0.5), 0.64, tooth(-0.2), tooth(0), tooth(0.2)), [0, 0, 0.16]),
        put(
          paint(
            ball(head, 20),
            markBall(circle([-0.27, -0.02], 0.19), head),
            markBall(circle([0.27, -0.02], 0.19), head),
            markBall(
              [
                [-0.09, -0.36],
                [0.09, -0.36],
                [0, -0.18],
              ],
              head,
            ),
          ),
          [0, 1.08, 0],
        ),
      ];
    },
  },
  ticket: {
    of: "gold",
    size: 1,
    on: "table",
    make: () => {
      const outline: Flat[] = [
        [-0.78, 0.2],
        [0.78, 0.2],
        ...arc([0.78, 0.66], 0.14, 270, 90, 6),
        [0.78, 1.12],
        [-0.78, 1.12],
        ...arc([-0.78, 0.66], 0.14, 90, -90, 6),
      ];
      return [
        put(
          board(
            outline,
            0.07,
            ...[0.28, 0.48, 0.68, 0.88].map((y) => mark(rectangle(0.04, 0.12, [0.36, y]), 0.036)),
            ...eye([-0.18, 0.72], 0.62, 0.036),
            mark(rectangle(0.56, 0.06, [-0.18, 0.34]), 0.036),
          ),
          [0, 0, 0.05],
          { leaning: -0.16 },
        ),
      ];
    },
  },
  usb: {
    of: "soga",
    size: 1,
    on: "table",
    make: () => [
      put(board(rectangle(0.56, 1, [0, 0]), 0.24, ...eye([0, 0.5], 0.36, 0.121)), [0, 0, 0.05], {
        leaning: -0.1,
      }),
      [
        "cream",
        put(
          board(
            rectangle(0.38, 0.42, [0, 1]),
            0.14,
            mark(rectangle(0.09, 0.09, [-0.09, 1.2]), 0.071),
            mark(rectangle(0.09, 0.09, [0.09, 1.2]), 0.071),
          ),
          [0, 0, 0.05],
          { leaning: -0.1 },
        ),
      ],
    ],
  },
  user: {
    of: "copper",
    size: 1.3,
    on: "floor",
    make: () => [
      turned([
        [0.6, 0],
        [0.64, 0.1],
        [0.6, 0.5],
        [0.42, 0.84],
        [0.14, 0.98],
      ]),
      put(ball(0.38), [0, 1.32, 0]),
    ],
  },
};

export const THINGS = Object.keys(MADE) as Thing[];

export const isThing = (name: string): name is Thing => Object.hasOwn(MADE, name);

export const sizeOf = (thing: Thing) => MADE[thing].size;
export const placeOf = (thing: Thing) => MADE[thing].on;

interface Made {
  figure: Figure;
  materials: ReadonlyMap<Body, Material>;
}

const ready = new Map<string, Made>();

/** A door moves in this many small steps. Each of them is carved only once. */
const OPENING = 24;

/** Things are made when someone looks at them for the first time. */
export function madeOf(thing: Thing, open = 0): Made {
  const step = Math.round(open * OPENING);
  const key = `${thing} ${step}`;
  let made = ready.get(key);
  if (!made) {
    const { of, make } = MADE[thing];
    const parts = make(step / OPENING).map((one): readonly [Material, Body] =>
      "walls" in one ? [of, one] : one,
    );
    made = {
      figure: figure(...parts.map(([, body]) => body)),
      materials: new Map(parts.map(([material, body]) => [body, material])),
    };
    ready.set(key, made);
  }
  return made;
}

/** The pieces of a thing in the order in which they are painted, all gold when it is carried. */
export function piecesOf(thing: Thing, eye: Point, { open = 0, isCarried = false } = {}): Piece[] {
  const { figure, materials } = madeOf(thing, open);
  const isGold = isCarried && thing !== "skull" && thing !== "bug";
  return inOrder(figure, eye).map((body) => ({
    body,
    of: isGold ? "gold" : (materials.get(body) ?? MADE[thing].of),
  }));
}

/** What small things stand on, one unit high. */
const TABLE: Piece[] = (
  [
    ["wood", 0, 0.48, 0.08],
    ["soga", 0.08, 0.13, 0.78],
    ["wood", 0.86, 0.66, 0.14],
  ] as const
).map(([of, height, radius, thick]) => ({
  of,
  body: put(
    turned(
      [
        [radius, 0],
        [radius, thick],
      ],
      22,
    ),
    [0, height, 0],
  ),
}));
export const table = (stand: Stand): Solid => ({ pieces: TABLE, stand, reach: [0.7, 1] });
