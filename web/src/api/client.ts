import { getToken, setToken } from "./session";
import type { ErrorBody, ErrorCode } from "./types";

/** A request that failed, with a message that can be shown as it is. */
export class ApiProblem extends Error {
  readonly code: ErrorCode | "offline";
  readonly fields: Readonly<Record<string, string>>;

  constructor(code: ErrorCode | "offline", message: string, fields: ErrorBody["fields"] = []) {
    super(message);
    this.name = "ApiProblem";
    this.code = code;
    this.fields = Object.fromEntries(fields.map((field) => [field.field, field.message]));
  }
}

type Method = "GET" | "POST" | "PUT" | "DELETE";

/** Sends a request to Niteni's own server. Every failure is an `ApiProblem`. */
export async function send(
  method: Method,
  path: string,
  body?: unknown,
  token = getToken(),
): Promise<Response> {
  const headers = new Headers();
  if (token !== null) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const request: RequestInit = { method, headers };
  if (body instanceof FormData) {
    request.body = body;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    request.body = JSON.stringify(body);
  }

  const response = await fetch(`/api${path}`, request).catch(() => {
    throw new ApiProblem("offline", "Niteni isn't running. Start it again, then try once more.");
  });
  if (response.ok) {
    return response;
  }

  const problem = await readProblem(response);
  if (problem.code === "locked" && getToken() === token) {
    setToken(null);
  }
  throw problem;
}

async function readProblem(response: Response): Promise<ApiProblem> {
  try {
    const body: ErrorBody = await response.json();
    return new ApiProblem(body.code, body.message, body.fields);
  } catch {
    return new ApiProblem("unexpected", "Niteni gave an answer that this page can't read.");
  }
}

/** `token` is only needed to ask on behalf of a session that hasn't started yet. */
export async function getJson<T>(path: string, token?: string | null): Promise<T> {
  return (await send("GET", path, undefined, token)).json();
}

export async function getFile(path: string): Promise<Blob> {
  return (await send("GET", path)).blob();
}

/** For files that depend on more than an address can say. */
export async function postForFile(path: string, body: unknown): Promise<Blob> {
  return (await send("POST", path, body)).blob();
}

export async function sendJson<T>(
  method: "POST" | "PUT" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  return (await send(method, path, body)).json();
}

/** Sends a form with files in it. */
export async function sendForm<T>(path: string, form: FormData): Promise<T> {
  return (await send("POST", path, form)).json();
}

/** For requests that answer with nothing. */
export async function sendOnly(method: "POST" | "DELETE", path: string): Promise<void> {
  await send(method, path);
}

/** What to tell someone about any error. */
export function messageOf(error: unknown): string {
  return error instanceof ApiProblem ? error.message : "Something went wrong on this page.";
}
