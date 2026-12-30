import type { Icon } from "../../api/types";
import { petal, ring } from "../../batik/lines";

/**
 * Everyone on the stage of an animation, 48 wide and 48 high. The first shape is the
 * body, and the second one lies on top of it.
 */
const SHAPES: Record<Icon, readonly [body: string, detail: string]> = {
  camera: [
    "M4 14H14L18 8H30L34 14H44V40H4Z",
    "M24 18a9 9 0 1 0 0.01 0ZM24 23a4 4 0 1 1-0.01 0ZM36 17h4v3h-4Z",
  ],
  car: [
    "M3 30L6 22L11 20L16 11H33L39 20L45 23V34H3Z",
    "M18 14H24V20H15ZM27 14H31.5L35 20H27ZM12 29a5 5 0 1 0 0.01 0ZM36 29a5 5 0 1 0 0.01 0Z",
  ],
  chip: [
    "M12 12H36V36H12ZM15 4H19V12H15ZM22 4H26V12H22ZM29 4H33V12H29ZM15 36H19V44H15ZM22 36H26V44H22ZM29 36H33V44H29ZM4 15H12V19H4ZM4 22H12V26H4ZM4 29H12V33H4ZM36 15H44V19H36ZM36 22H44V26H36ZM36 29H44V33H36Z",
    "M18 18H30V30H18Z",
  ],
  cloud: [
    "M13 38A9.5 9.5 0 0 1 12 19A13 13 0 0 1 36.5 17A10.5 10.5 0 0 1 36 38Z",
    "M22.5 34V27H18L24 20L30 27H25.5V34Z",
  ],
  coin: [
    "M24 4a20 20 0 1 0 0.01 0Z",
    "M24 9a15 15 0 1 0 0.01 0ZM24 12a12 12 0 1 1-0.01 0ZM21 17H28V20H23V23H28V32H20V29H25V26H20V17Z",
  ],
  database: [
    "M6 11C6 2 42 2 42 11V37C42 46 6 46 6 37Z",
    "M9 11C9 6 39 6 39 11C39 16 9 16 9 11ZM6 19C10 26 38 26 42 19V22C38 29 10 29 6 22ZM6 29C10 36 38 36 42 29V32C38 39 10 39 6 32Z",
  ],
  document: ["M9 3H29L39 13V45H9Z", "M29 3V13H39ZM15 20H33V23H15ZM15 27H33V30H15ZM15 34H27V37H15Z"],
  factory: [
    "M4 44V20L16 27V20L28 27V20L40 27V6H45V44Z",
    "M10 32H16V38H10ZM21 32H27V38H21ZM32 32H38V38H32Z",
  ],
  gear: [`${ring(8, [petal(8, 23, 6)])}M0 -16a16 16 0 1 0 0.01 0Z`, "M0 -7a7 7 0 1 0 0.01 0Z"],
  key: [
    "M15 12a12 12 0 1 0 8 20.9L25 30H30V25H35V20H40L45 15V4H34L21 17A12 12 0 0 0 15 12Z",
    "M12 26a4.5 4.5 0 1 0 0.01 0Z",
  ],
  laptop: ["M8 8H40V33H8ZM2 35H46L42 42H6Z", "M12 12H36V29H12Z"],
  mail: ["M3 10H45V39H3Z", "M3 10H45L24 28ZM3 14L15 25L3 36ZM45 14L33 25L45 36Z"],
  phone: ["M12 2H36V46H12Z", "M15 8H33V37H15ZM21 40H27V43H21Z"],
  radio: [
    "M21 20H27L33 45H15ZM24 10a5 5 0 1 0 0.01 0Z",
    "M8 4L11 7A12 12 0 0 0 11 24L8 27A16 16 0 0 1 8 4ZM40 4L37 7A12 12 0 0 1 37 24L40 27A16 16 0 0 0 40 4Z",
  ],
  robot: [
    "M22 3H26V9H41V34H7V9H22ZM14 36H34V45H14ZM2 16H5V27H2ZM43 16H46V27H43Z",
    "M16 16a4 4 0 1 0 0.01 0ZM32 16a4 4 0 1 0 0.01 0ZM17 27H31V30H17Z",
  ],
  server: [
    "M6 5H42V17H6ZM6 19H42V31H6ZM6 33H42V45H6Z",
    "M11 9.5H15V12.5H11ZM18 9.5H22V12.5H18ZM11 23.5H15V26.5H11ZM18 23.5H22V26.5H18ZM11 37.5H15V40.5H11ZM18 37.5H22V40.5H18Z",
  ],
  shield: [
    "M24 2L43 8V23C43 34 35 42 24 46C13 42 5 34 5 23V8Z",
    "M11 24C17 15 31 15 37 24C31 33 17 33 11 24ZM24 19.5a4.5 4.5 0 1 1-0.01 0Z",
  ],
  skull: [
    "M24 3C11 3 5 12 5 22C5 29 8 33 13 35V44H35V35C40 33 43 29 43 22C43 12 37 3 24 3Z",
    "M16 17a5.5 5.5 0 1 0 0.01 0ZM32 17a5.5 5.5 0 1 0 0.01 0ZM24 28L27 34H21ZM19 38H21V44H19ZM23 38H25V44H23ZM27 38H29V44H27Z",
  ],
  user: [
    "M24 3a10.5 10.5 0 1 0 0.01 0ZM4 45C4 31 12 26 24 26C36 26 44 31 44 45Z",
    "M24 30L29 36L24 45L19 36Z",
  ],
};

export function ActorIcon({ icon, className }: { icon: Icon; className?: string }) {
  const [body, detail] = SHAPES[icon];
  // The gear is drawn around its own middle.
  const middle = icon === "gear" ? "translate(24 24)" : undefined;
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <g transform={middle}>
        <path d={body} className="fill-ink" />
        <path d={detail} className="fill-page" fillRule="evenodd" />
      </g>
    </svg>
  );
}
