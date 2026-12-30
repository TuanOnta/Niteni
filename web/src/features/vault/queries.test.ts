import { expect, it } from "vitest";

import { backupName } from "./queries";

it("names backups so that they sort by time and say nothing about the content", () => {
  expect(backupName(new Date(2026, 0, 5, 7, 3))).toBe("niteni-backup-2026-01-05-0703.niteni");
});
