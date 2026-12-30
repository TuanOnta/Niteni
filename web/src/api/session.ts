import { useSyncExternalStore } from "react";

/**
 * The session token this browser received when the passphrase was accepted.
 *
 * It is kept in local storage so that every tab shares it. It is worthless once
 * Niteni locks or stops, because the server forgets it. The passphrase itself is
 * never kept anywhere.
 */
const KEY = "niteni.session";

const listeners = new Set<() => void>();

// Only used when the browser refuses to store anything.
let fallback: string | null = null;

export function getToken(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return fallback;
  }
}

export function setToken(token: string | null): void {
  fallback = token;
  try {
    if (token === null) {
      localStorage.removeItem(KEY);
    } else {
      localStorage.setItem(KEY, token);
    }
  } catch {
    // The fallback above keeps this tab working.
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  // The storage event tells this tab when another tab locks or unlocks.
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The token, or null when this browser has no session. */
export function useToken(): string | null {
  return useSyncExternalStore(subscribe, getToken);
}
