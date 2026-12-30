import { expect, it } from "vitest";

import { fromField, toField } from "./moment";

it("keeps the same moment on the way to a field and back", () => {
  const moment = new Date("2026-12-29T08:15:00Z");
  expect(toField(moment)).toMatch(/^2026-12-\d\dT\d\d:15$/);
  expect(fromField(toField(moment))).toBe("2026-12-29T08:15:00.000Z");
});

it("leaves an empty field empty", () => {
  expect(fromField("")).toBe("");
  expect(fromField("soon")).toBe("");
});
