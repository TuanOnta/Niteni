import { expect, it, vi } from "vitest";

import { ApiProblem, getJson, messageOf, sendJson } from "./client";
import { getToken, setToken } from "./session";

function answer(status: number, body: unknown) {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(body, { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

async function problemOf(promise: Promise<unknown>): Promise<ApiProblem> {
  const error = await promise.catch((error: unknown) => error);
  expect(error).toBeInstanceOf(ApiProblem);
  return error as ApiProblem;
}

it("sends the session in a header, never in the address", async () => {
  setToken("secret");
  const fetch = answer(200, []);
  await getJson("/findings");
  const [address, request] = fetch.mock.calls[0] ?? [];
  expect(address).toBe("/api/findings");
  expect(new Headers(request?.headers).get("authorization")).toBe("Bearer secret");
});

it("forgets the session once the server says that Niteni is locked", async () => {
  setToken("old");
  answer(401, { code: "locked", message: "Niteni is locked.", fields: [] });
  await problemOf(getJson("/findings"));
  expect(getToken()).toBeNull();
});

it("keeps a session that started while an old request was on its way", async () => {
  setToken("new");
  answer(401, { code: "locked", message: "Niteni is locked.", fields: [] });
  await problemOf(getJson("/findings", "old"));
  expect(getToken()).toBe("new");
});

it("hands over which fields to fix", async () => {
  const fields = [{ field: "title", message: "Say in one line what is wrong." }];
  answer(422, { code: "invalid", message: "Some fields need fixing.", fields });
  const problem = await problemOf(sendJson("POST", "/findings", {}));
  expect(problem.fields.title).toBe("Say in one line what is wrong.");
});

it("explains what to do when the server is gone or answers nonsense", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("failed")));
  expect((await problemOf(getJson("/findings"))).code).toBe("offline");

  vi.stubGlobal("fetch", async () => new Response("<html>", { status: 502 }));
  expect((await problemOf(getJson("/findings"))).code).toBe("unexpected");
  expect(messageOf(new Error("internal detail"))).not.toContain("internal detail");
});
