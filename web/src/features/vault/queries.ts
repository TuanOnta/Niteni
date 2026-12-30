import { type QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getFile, getJson, sendForm, sendJson, sendOnly } from "../../api/client";
import { setToken, useToken } from "../../api/session";
import type { PassphraseInput, SessionStarted, VaultStatus } from "../../api/types";
import { moveDoor } from "../../app/door-transition";
import { saveFile } from "../../ui/save-file";

/** The token is part of the key, so locking in one tab locks every tab. */
const statusKey = (token: string | null) => ["vault", token];

/** Whether there is a database, and whether this browser may read it. */
export function useVaultStatus() {
  const token = useToken();
  return useQuery({
    queryKey: statusKey(token),
    queryFn: () => getJson<VaultStatus>("/vault"),
    staleTime: 0,
  });
}

/** Starts or ends a session. Waits for the next screen's data, so nothing flashes. */
async function continueWith(queries: QueryClient, token: string | null) {
  const status = await getJson<VaultStatus>("/vault", token);
  moveDoor(token === null ? "closes" : "opens", () => {
    // Nothing that was read stays behind in this tab's memory.
    queries.removeQueries();
    queries.setQueryData(statusKey(token), status);
    setToken(token);
  });
}

export function useCreateVault() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (input: PassphraseInput) =>
      sendJson<SessionStarted>("POST", "/vault/create", input),
    onSuccess: ({ token }) => continueWith(queries, token),
  });
}

export function useUnlockVault() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (input: PassphraseInput) =>
      sendJson<SessionStarted>("POST", "/vault/unlock", input),
    onSuccess: ({ token }) => continueWith(queries, token),
  });
}

export function useRestoreVault() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: ({ passphrase, file }: { passphrase: string; file: File }) => {
      const form = new FormData();
      // The server checks the passphrase first, so it has to come first.
      form.append("passphrase", passphrase);
      form.append("file", file);
      return sendForm<SessionStarted>("/vault/restore", form);
    },
    onSuccess: ({ token }) => continueWith(queries, token),
  });
}

export function useLockVault() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendOnly("POST", "/vault/lock"),
    onSuccess: () => continueWith(queries, null),
  });
}

/** Saves an encrypted copy of everything to the browser's download folder. */
export function useDownloadBackup() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: async () => saveFile(await getFile("/vault/backup"), backupName(new Date())),
    // Today may still be asking for one.
    onSuccess: () => queries.invalidateQueries({ queryKey: ["work"] }),
  });
}

export function backupName(now: Date): string {
  const two = (value: number) => String(value).padStart(2, "0");
  const day = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  return `niteni-backup-${day}-${two(now.getHours())}${two(now.getMinutes())}.niteni`;
}
