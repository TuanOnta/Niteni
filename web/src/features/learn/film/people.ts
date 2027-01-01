import type { Gesture, Mood } from "../../../api/types";
import {
  arc,
  type Body,
  ball,
  board,
  circle,
  type Face,
  type Flat,
  mark,
  markBall,
  put,
  rectangle,
  turned,
} from "./bodies";
import type { Material, Piece } from "./solid";
import { type Point, plus, spin } from "./space";
import { clamp, mix } from "./time";

export const PEOPLE = ["bun", "curls", "elder", "helmet", "hood", "long", "short", "veil"] as const;
export type Person = (typeof PEOPLE)[number];

export const isPerson = (looks: string): looks is Person =>
  (PEOPLE as readonly string[]).includes(looks);

/** Where a hand is. The point lies on the right side. The left side mirrors it. */
export const HANDS: Record<Gesture | "carry", Point> = {
  rest: [0.53, 0.46, 0.12],
  point: [0.9, 1.2, 0.2],
  give: [0.5, 0.98, 0.62],
  call: [0.42, 1.36, 0.2],
  up: [0.72, 1.62, 0.1],
  chin: [0.2, 1.06, 0.42],
  carry: [0.66, 0.84, 0.4],
};

/** What a face shows: how far the mouth goes up, how wide the eyes are, how the brows lie. */
export const MOODS: Record<Mood, readonly [smile: number, eyes: number, brows: number]> = {
  calm: [0.45, 1, 0],
  happy: [1.5, 0.94, -0.25],
  worried: [-0.9, 1.05, -1],
  shocked: [-0.3, 1.42, -0.3],
  angry: [-0.8, 0.62, 1],
};

/** What someone does right now. Hands are between two gestures while they move. */
export interface Pose {
  left: Point;
  right: Point;
  /** From 0, open, to 1, closed. */
  blink: number;
  /** Where the eyes look: -1 is left, 1 is right. */
  gaze: number;
  /** See `MOODS`. */
  mood: readonly [smile: number, eyes: number, brows: number];
  /** From 0, closed, to 1, wide open. */
  mouth: number;
  /** How much of the phone is at the ear, and on which side. */
  phone: readonly [share: number, side: -1 | 1];
}

const HEAD: Point = [0, 1.42, 0];

/** How much room people take to all sides, with a hand that points, and how high they are. */
export const REACH = [1.16, 2.1] as const;

const skirt = turned(
  [
    [0.5, 0],
    [0.55, 0.05],
    [0.54, 0.26],
    [0.49, 0.5],
  ],
  22,
);
const shirt = turned(
  [
    [0.485, 0.5],
    [0.46, 0.68],
    [0.38, 0.9],
    [0.22, 1.06],
    [0.13, 1.12],
  ],
  22,
);
const robe = turned(
  [
    [0.54, 0],
    [0.6, 0.05],
    [0.58, 0.3],
    [0.5, 0.66],
    [0.38, 0.94],
    [0.2, 1.1],
  ],
  22,
);
const drape = turned(
  [
    [0.47, 0.7],
    [0.44, 0.84],
    [0.36, 1.02],
    [0.26, 1.16],
  ],
  22,
);

/** Small diamonds around a skirt, like the dots on a batik cloth. */
const pattern = [0.14, 0.31].flatMap((height, row) =>
  Array.from({ length: 12 }, (_, step): Face => {
    const angle = ((step + row / 2) * Math.PI) / 6;
    const radius = row === 0 ? 0.556 : 0.545;
    const corners = (
      [
        [0, -0.045],
        [0.035, 0],
        [0, 0.045],
        [-0.035, 0],
      ] as const
    ).map(([x, y]) => spin([x, height + y, radius], angle));
    return { corners, normal: spin([0, 0, 1], angle), offset: radius, isDark: true };
  }),
);

const head = (radius: number) => put(ball(radius, 22), HEAD);

/** Something painted on the face. The outline is smooth, although the head has corners. */
function onFace(outline: readonly Flat[], radius: number): Face {
  const face = markBall(outline, radius);
  return {
    ...face,
    corners: face.corners.map((corner) => plus(corner, HEAD)),
    offset: face.offset + face.normal[1] * HEAD[1] + face.normal[2] * HEAD[2],
  };
}

const oval = (width: number, high: number, low: number, y = 0): Flat[] => [
  ...arc([0, 0], 1, 0, 180, 16).map(([x, h]): Flat => [x * width, y + h * high]),
  ...arc([0, 0], 1, 180, 360, 16)
    .slice(1, -1)
    .map(([x, h]): Flat => [x * width, y + h * low]),
];

interface Look {
  hair: Material;
  /** The part of the head that shows the face. */
  outline: Flat[];
  radius: number;
  shirt: Material;
  glasses?: true;
}

const LOOKS: Record<Person, Look> = {
  hood: { hair: "robe", outline: oval(0.25, 0.27, 0.29, -0.02), radius: 0.41, shirt: "robe" },
  bun: { hair: "hair", outline: oval(0.285, 0.17, 0.33), radius: 0.37, shirt: "gold" },
  short: {
    hair: "dark",
    outline: oval(0.325, 0.2, 0.34, 0.01),
    radius: 0.365,
    shirt: "cream",
    glasses: true,
  },
  curls: { hair: "dark", outline: oval(0.28, 0.16, 0.33), radius: 0.38, shirt: "soga" },
  veil: { hair: "gold", outline: oval(0.24, 0.24, 0.29, -0.01), radius: 0.39, shirt: "cream" },
  long: { hair: "auburn", outline: oval(0.27, 0.2, 0.33, -0.01), radius: 0.375, shirt: "cream" },
  elder: { hair: "ash", outline: oval(0.31, 0.27, 0.34, 0.01), radius: 0.362, shirt: "robe" },
  helmet: { hair: "dark", outline: oval(0.31, 0.16, 0.34, -0.02), radius: 0.36, shirt: "copper" },
};

/** An arm: thicker at the shoulder than at the hand. */
function arm(from: Point, to: Point): Body {
  const way = plus(to, from, -1);
  const length = Math.hypot(...way) || 1;
  const axis = plus([0, 0, 0], way, 1 / length);
  const aside: Point = Math.abs(axis[2]) < 0.9 ? [axis[1], -axis[0], 0] : [1, 0, 0];
  const u = plus([0, 0, 0], aside, 1 / (Math.hypot(...aside) || 1));
  const v: Point = [
    axis[1] * u[2] - axis[2] * u[1],
    axis[2] * u[0] - axis[0] * u[2],
    axis[0] * u[1] - axis[1] * u[0],
  ];
  const sides = 9;
  const around = (angle: number, radius: number) =>
    plus(plus([0, 0, 0], u, Math.cos(angle) * radius), v, Math.sin(angle) * radius);
  const ring = (along: number, radius: number) =>
    Array.from({ length: sides }, (_, side) =>
      plus(plus(from, way, along), around((side * 2 * Math.PI) / sides, radius)),
    );
  const rings = [ring(-0.06, 0.08), ring(0.05, 0.125), ring(0.9, 0.1)];
  const walls = rings.slice(1).flatMap((high, index) => {
    const low = rings[index] ?? high;
    return low.map((corner, side): Face => {
      const next = (side + 1) % sides;
      const normal = around(((side + 0.5) * 2 * Math.PI) / sides, 1);
      return {
        corners: [corner, high[side] ?? corner, high[next] ?? corner, low[next] ?? corner],
        normal,
        offset: normal[0] * corner[0] + normal[1] * corner[1] + normal[2] * corner[2],
        isDark: false,
      };
    });
  });
  return { walls, ends: [], marks: [], middle: plus(from, way, 0.5) };
}

const hand = ball(0.118, 10);
const phone = board(
  rectangle(0.19, 0.42, [0, -0.21]),
  0.07,
  mark(rectangle(0.14, 0.3, [0, -0.15]), 0.036),
);

/** A hood is higher than a head, and comes to a point. */
const hood = put(
  turned(
    [
      [0.24, -0.34],
      [0.36, -0.2],
      [0.41, -0.02],
      [0.4, 0.14],
      [0.33, 0.3],
      [0.2, 0.44],
      [0.05, 0.55],
    ],
    22,
  ),
  HEAD,
);

const HEADS = Object.fromEntries(
  PEOPLE.map((person) => [person, person === "hood" ? hood : head(LOOKS[person].radius)]),
) as Record<Person, Body>;
const SKINS = Object.fromEntries(
  PEOPLE.map((person) => [person, head(LOOKS[person].radius + 0.004)]),
) as Record<Person, Body>;
const FACES = Object.fromEntries(
  PEOPLE.map((person) => [person, onFace(LOOKS[person].outline, LOOKS[person].radius + 0.004)]),
) as Record<Person, Face>;

const bun = put(ball(0.15, 12), [0, 1.8, -0.12]);
const curls = (
  [
    [-0.27, 1.62, 0.02],
    [0.27, 1.62, 0.02],
    [0, 1.76, 0.02],
    [-0.16, 1.72, 0.1],
    [0.16, 1.72, 0.1],
  ] as const
).map((place) => put(ball(0.15, 10), place));
const longHair = put(
  turned(
    [
      [0.3, 0],
      [0.38, 0.12],
      [0.4, 0.5],
      [0.34, 0.72],
    ],
    18,
  ),
  [0, 0.8, -0.1],
);
const cap = [
  put(
    turned(
      [
        [0.47, 0],
        [0.49, 0.03],
        [0.45, 0.07],
      ],
      22,
    ),
    [0, 1.53, 0.03],
  ),
  put(
    turned(
      [
        [0.395, 0],
        [0.37, 0.16],
        [0.26, 0.29],
        [0.1, 0.35],
      ],
      22,
    ),
    [0, 1.59, 0],
  ),
];
const beard = onFace(
  [
    ...arc([0, -0.1], 0.3, 180, 360, 14).map(([x, y]): Flat => [x, y * 0.72 - 0.06]),
    [0.17, -0.12],
    [0, -0.09],
    [-0.17, -0.12],
  ],
  LOOKS.elder.radius + 0.006,
);
const beardOn = head(LOOKS.elder.radius + 0.005);

/** Everything that moves in a face. */
function featuresOf(person: Person, { blink, gaze, mood, mouth }: Pose): Face[] {
  const { radius, glasses } = LOOKS[person];
  const isHooded = person === "hood";
  const [smile, wide, brows] = mood;
  const eye = (side: -1 | 1) => {
    const open = mix((isHooded ? 0.062 : 0.05) * wide, 0.008, blink);
    const width = (isHooded ? 0.05 : 0.042) * Math.sqrt(wide);
    const [x, y] = [side * 0.118 + gaze * 0.055, isHooded ? -0.01 : -0.02];
    const outline = circle([0, 0], 1, 12).map(([a, b]): Flat => [x + a * width, y + b * open]);
    return onFace(outline, radius + 0.006);
  };
  if (isHooded) {
    return [eye(-1), eye(1)];
  }
  const curve = (width: number, bend: number, thick: number, [x, y]: Flat, slope = 0): Flat[] => {
    const steps = Array.from({ length: 9 }, (_, step) => (step / 4 - 1) * width);
    const middle = (way: number) => y + bend * ((way / width) ** 2 - 0.5) + slope * way;
    return [
      ...steps.map((way): Flat => [x + way, middle(way) - thick]),
      ...steps.toReversed().map((way): Flat => [x + way, middle(way) + thick]),
    ];
  };
  const at: Flat = [gaze * 0.03, -0.18];
  const lips =
    mouth > 0.08
      ? circle([0, 0], 1, 12).map(
          ([x, y]): Flat => [at[0] + x * 0.052, at[1] + y * mix(0.014, 0.055, mouth)],
        )
      : curve(0.068, smile * 0.034, 0.011, at);
  const brow = (side: -1 | 1) => {
    const place: Flat = [side * 0.122 + gaze * 0.045, 0.085 + Math.max(0, wide - 1) * 0.1];
    return onFace(curve(0.055, -0.012, 0.011, place, side * brows * 0.3), radius + 0.006);
  };
  // Glasses are two rings: a dark disc, and a light one in it.
  const ring = (side: -1 | 1) => {
    const middle: Flat = [side * 0.135 + gaze * 0.03, -0.02];
    return [
      onFace(circle(middle, 0.108, 16), radius + 0.005),
      { ...onFace(circle(middle, 0.084, 16), radius + 0.0055), isDark: false },
    ];
  };
  return [
    ...(glasses ? [...ring(-1), ...ring(1)] : [brow(-1), brow(1)]),
    eye(-1),
    eye(1),
    onFace(lips, radius + 0.0065),
  ];
}

/** Someone, put together in the order in which they are painted when they are turned so far. */
export function person(looks: Person, pose: Pose, turn: number): Piece[] {
  const { hair, shirt: cloth } = LOOKS[looks];
  const isHooded = looks === "hood";
  const limb = (side: -1 | 1, [x, y, z]: Point): { order: number; pieces: Piece[] } => {
    const to: Point = [side * x, y, z];
    const near = spin(to, turn)[2];
    const pieces: Piece[] = [
      { body: arm([side * 0.37, 0.9, 0.03], to), of: cloth },
      { body: hand, at: to, of: isHooded ? "dark" : "skin" },
    ];
    if (pose.phone[0] > 0.02 && side === pose.phone[1]) {
      const held = put(phone, plus(to, [0, 0.08, -0.02]), { spinning: side * 1.1 });
      pieces.splice(1, 0, { body: held, of: "gold" });
    }
    // Behind the body, beside it, or before the face.
    return { order: near < 0 ? 0 : y > 1 && near > 0.1 ? 2 : 1, pieces };
  };
  const arms = [limb(-1, pose.left), limb(1, pose.right)];
  const armsAt = (order: number) =>
    arms.filter((one) => one.order === order).flatMap(({ pieces }) => pieces);

  const trunk: Piece[] = isHooded
    ? [{ body: robe, of: "robe" }]
    : [
        { body: { ...skirt, marks: pattern }, of: "soga", marks: "eye" },
        { body: shirt, of: cloth },
      ];
  const face: Piece[] = [
    { body: HEADS[looks], of: hair },
    ...(looks === "curls" ? curls.map((body): Piece => ({ body, of: hair })) : []),
    { body: SKINS[looks], of: isHooded ? "night" : "skin", inside: FACES[looks] },
    ...(looks === "elder" ? [{ body: beardOn, of: hair, inside: beard } as const] : []),
    {
      body: { walls: [], ends: [], marks: featuresOf(looks, pose), middle: HEAD },
      of: "skin",
      marks: isHooded ? "eye" : "ink",
    },
    ...(looks === "helmet" ? cap.map((body): Piece => ({ body, of: "gold" })) : []),
  ];
  return [
    ...(looks === "long" ? [{ body: longHair, of: hair } as const] : []),
    ...armsAt(0),
    ...trunk,
    ...(looks === "veil" ? [{ body: drape, of: hair } as const] : []),
    ...armsAt(1),
    ...(looks === "bun" ? [{ body: bun, of: hair } as const] : []),
    ...face,
    ...armsAt(2),
  ];
}

/** Between two places of a hand. */
export const reach = (from: Point, to: Point, share: number): Point => {
  const p = clamp(share);
  const swing = Math.sin(Math.PI * p) * 0.12;
  return [mix(from[0], to[0], p) + swing, mix(from[1], to[1], p), mix(from[2], to[2], p) + swing];
};
