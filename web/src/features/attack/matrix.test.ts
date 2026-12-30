import { describe, expect, it } from "vitest";

import type { Matrix } from "../../api/types";
import { buildColumns, cellFinder, fullName, mitreUrl, searchTechniques } from "./matrix";

const MATRIX: Matrix = {
  version: "0.0",
  tactics: [
    { id: "TA1", name: "Initial Access" },
    { id: "TA2", name: "Credential Access" },
    { id: "TA3", name: "Impact" },
  ],
  techniques: [
    { id: "T1078", name: "Valid Accounts", tactics: ["TA1"] },
    { id: "T1110", name: "Brute Force", tactics: ["TA2"] },
    { id: "T1552", name: "Unsecured Credentials", tactics: ["TA1", "TA2"] },
    { id: "T1552.001", name: "Credentials In Files", tactics: ["TA2"] },
  ],
};

const names = (columns: ReturnType<typeof buildColumns>) =>
  columns.map(({ tactic, families }) => [
    tactic.name,
    ...families.map(({ technique }) => technique.name),
  ]);

describe("buildColumns", () => {
  it("puts a technique under each of its tactics and drops empty ones", () => {
    expect(names(buildColumns(MATRIX))).toEqual([
      ["Initial Access", "Unsecured Credentials", "Valid Accounts"],
      ["Credential Access", "Brute Force", "Unsecured Credentials"],
    ]);
  });

  it("finds a technique through its sub-techniques", () => {
    for (const search of ["in files", "t1552.001", " UNSECURED "]) {
      expect(names(buildColumns(MATRIX, { search }))).toEqual([
        ["Initial Access", "Unsecured Credentials"],
        ["Credential Access", "Unsecured Credentials"],
      ]);
    }
    expect(buildColumns(MATRIX, { search: "nothing like this" })).toEqual([]);
  });

  it("can keep only the cells that were tested", () => {
    const find = cellFinder([{ technique: "T1552", tactic: "TA2", outcome: "missed", tests: 1 }]);
    const keep = (technique: string, tactic: string) => find(technique, tactic) !== undefined;
    // The same technique in another column was not tested.
    expect(names(buildColumns(MATRIX, { keep }))).toEqual([
      ["Credential Access", "Unsecured Credentials"],
    ]);
  });
});

describe("searchTechniques", () => {
  it("shows the best match first", () => {
    const found = (search: string) => searchTechniques(MATRIX, search).map(({ id }) => id);
    expect(found("credentials")).toEqual(["T1552.001", "T1552"]);
    expect(found("T1552")).toEqual(["T1552", "T1552.001"]);
    expect(found("  ")).toEqual([]);
  });
});

it("names a sub-technique together with its parent", () => {
  expect(fullName(MATRIX, "T1552.001")).toBe("Unsecured Credentials: Credentials In Files");
  expect(fullName(MATRIX, "T1110")).toBe("Brute Force");
  expect(fullName(MATRIX, "T9999")).toBe("T9999");
});

it("links to MITRE's own page", () => {
  expect(mitreUrl("T1552.001")).toBe("https://attack.mitre.org/techniques/T1552/001/");
});
