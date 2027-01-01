import type { Cell, Matrix, Tactic, Technique } from "../../api/types";

/** A technique together with its sub-techniques. */
export interface Family {
  technique: Technique;
  children: Technique[];
}

/** What an attacker wants to reach, with every way to reach it. */
export interface Goal {
  tactic: Tactic;
  families: Family[];
}

/** `T1552.001` belongs to `T1552`. */
export function parentId(id: string): string {
  return id.split(".")[0] ?? id;
}

/** "Unsecured Credentials: Credentials In Files" for a sub-technique. */
export function fullName(matrix: Matrix, id: string): string {
  const find = (wanted: string) => matrix.techniques.find((technique) => technique.id === wanted);
  const name = find(id)?.name ?? id;
  const parent = parentId(id);
  return parent === id ? name : `${find(parent)?.name ?? parent}: ${name}`;
}

/** The page MITRE keeps for a technique. */
export function mitreUrl(id: string): string {
  return `https://attack.mitre.org/techniques/${id.replace(".", "/")}/`;
}

export type FindCell = (technique: string, tactic: string) => Cell | undefined;

/** Finds the coloured cells quickly: one technique can belong to several goals. */
export function cellFinder(cells: Cell[]): FindCell {
  const known = new Map(cells.map((cell) => [`${cell.technique} ${cell.tactic}`, cell]));
  return (technique, tactic) => known.get(`${technique} ${tactic}`);
}

export interface GoalFilter {
  /** Keeps a technique when its ID or name matches, or one of its sub-techniques does. */
  search?: string;
  /** Keeps only cells that this accepts. */
  keep?: (technique: string, tactic: string) => boolean;
}

/** Puts the techniques under their goals, in MITRE's order. Empty goals are dropped. */
export function buildGoals(matrix: Matrix, { search = "", keep }: GoalFilter = {}): Goal[] {
  const children = new Map<string, Technique[]>();
  const parents: Technique[] = [];
  for (const technique of matrix.techniques) {
    const parent = parentId(technique.id);
    if (parent === technique.id) {
      parents.push(technique);
    } else {
      children.set(parent, [...(children.get(parent) ?? []), technique]);
    }
  }

  const wanted = search.trim().toLowerCase();
  const matches = ({ id, name }: Technique) =>
    id.toLowerCase().includes(wanted) || name.toLowerCase().includes(wanted);

  const families = parents
    .map((technique) => ({ technique, children: children.get(technique.id) ?? [] }))
    .filter((family) => matches(family.technique) || family.children.some(matches))
    .sort((a, b) => a.technique.name.localeCompare(b.technique.name, "en"));

  return matrix.tactics
    .map((tactic) => ({
      tactic,
      families: families.filter(
        ({ technique }) =>
          technique.tactics.includes(tactic.id) && (keep?.(technique.id, tactic.id) ?? true),
      ),
    }))
    .filter((goal) => goal.families.length > 0);
}

/** Techniques and sub-techniques that match, the best matches first. */
export function searchTechniques(matrix: Matrix, search: string): Technique[] {
  const wanted = search.trim().toLowerCase();
  if (wanted === "") {
    return [];
  }
  const rank = ({ id, name }: Technique) => {
    const lower = name.toLowerCase();
    if (id.toLowerCase() === wanted || lower === wanted) {
      return 0;
    }
    if (id.toLowerCase().startsWith(wanted) || lower.startsWith(wanted)) {
      return 1;
    }
    return lower.includes(wanted) ? 2 : 3;
  };
  return matrix.techniques
    .map((technique) => ({ technique, rank: rank(technique) }))
    .filter((found) => found.rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .map((found) => found.technique);
}
