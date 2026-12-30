import { expect, test } from "vitest";

import { headline } from "./today-page";

const todo = (urgent: boolean) => ({ attention: { text: "", urgent } });

test("the headline counts only what can't wait", () => {
  expect(headline([])).toBe("Nothing needs you");
  expect(headline([todo(false)])).toBe("Nothing is urgent");
  expect(headline([todo(true), todo(false)])).toBe("1 thing can't wait");
  expect(headline([todo(true), todo(true)])).toBe("2 things can't wait");
});
