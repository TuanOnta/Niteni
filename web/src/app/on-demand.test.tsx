import { act, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";

import { onDemand, PageBoundary } from "./on-demand";

test("a page that can't be loaded says what to do, and the next page gets a new chance", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const logged = vi.spyOn(console, "error").mockImplementation(() => {});
  const box = document.createElement("div");
  const root = createRoot(box);
  const Stopped = onDemand("Stopped", () => Promise.reject(new Error("Niteni was stopped")));

  await act(async () =>
    root.render(
      <PageBoundary at="/stopped">
        <Suspense>
          <Stopped />
        </Suspense>
      </PageBoundary>,
    ),
  );
  expect(box.textContent).toContain("If you stopped Niteni, start it again.");

  await act(async () => root.render(<PageBoundary at="/fine">Fine</PageBoundary>));
  expect(box.textContent).toBe("Fine");
  logged.mockRestore();
});

test("a page on demand is loaded once, by its name", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const load = vi.fn(async () => ({ Hello: () => "Hello", Other: () => "Other" }));
  const Hello = onDemand("Hello", load);
  expect(load).not.toHaveBeenCalled();

  const box = document.createElement("div");
  const root = createRoot(box);
  for (const at of ["/hello", "/hello/again"]) {
    await act(async () =>
      root.render(
        <PageBoundary at={at}>
          <Suspense>
            <Hello />
          </Suspense>
        </PageBoundary>,
      ),
    );
    expect(box.textContent).toBe("Hello");
  }
  expect(load).toHaveBeenCalledTimes(1);
});
