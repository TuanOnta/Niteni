import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getFile, getJson, postForFile, sendJson, sendOnly } from "../../api/client";
import type {
  Name,
  NotesAbout,
  Report,
  ReportInput,
  Template,
  TemplateInput,
} from "../../api/types";
import { saveFile } from "../../ui/save-file";

export function useTemplates() {
  return useQuery({
    queryKey: ["reports", "templates"],
    queryFn: () => getJson<Template[]>("/reports/templates"),
  });
}

/** The names that a template can use. */
export function useNames() {
  return useQuery({
    queryKey: ["reports", "names"],
    queryFn: () => getJson<Name[]>("/reports/names"),
    staleTime: Number.POSITIVE_INFINITY,
  });
}

/** Fills a template. The old report stays on screen until the new one is ready. */
export function useReport(input: ReportInput | null) {
  return useQuery({
    queryKey: ["reports", "preview", input],
    queryFn: () => sendJson<Report>("POST", "/reports/preview", input),
    enabled: input !== null,
    placeholderData: keepPreviousData,
  });
}

export function useSaveAsPage() {
  return useMutation({
    mutationFn: async ({ input, name }: { input: ReportInput; name: string }) =>
      saveFile(await postForFile("/reports/page", input), `${fileName(name)}.html`),
  });
}

export function useSaveAsExcel() {
  return useMutation({
    mutationFn: async ({ assessment, name }: { assessment: number | null; name: string }) =>
      saveFile(
        await getFile(`/reports/excel${assessment === null ? "" : `?assessment=${assessment}`}`),
        `${fileName(name)}.xlsx`,
      ),
  });
}

/** What someone should know before everything is saved as notes. */
export function useNotesAbout() {
  return useQuery({
    queryKey: ["reports", "notes"],
    queryFn: () => getJson<NotesAbout>("/reports/notes/about"),
    staleTime: 0,
  });
}

export function useSaveNotes() {
  return useMutation({
    mutationFn: async () => saveFile(await getFile("/reports/notes"), "Niteni notes.zip"),
  });
}

/** Leaves out what some computers don't allow in the name of a file. */
export function fileName(name: string): string {
  const allowed = name
    .replaceAll(/[^\p{L}\p{N} ._-]+/gu, " ")
    .replaceAll(/\s+/g, " ")
    .replace(/^[ .]+|[ .]+$/g, "");
  return allowed.slice(0, 80).trim() || "report";
}

export function useAddTemplate() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (input: TemplateInput) => sendJson<Template>("POST", "/reports/templates", input),
    onSuccess: () => queries.invalidateQueries({ queryKey: ["reports", "templates"] }),
  });
}

export function useUpdateTemplate(key: string) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (input: TemplateInput) =>
      sendJson<Template>("PUT", `/reports/templates/${key}`, input),
    onSuccess: () => queries.invalidateQueries({ queryKey: ["reports", "templates"] }),
  });
}

export function useDeleteTemplate(key: string) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendOnly("DELETE", `/reports/templates/${key}`),
    onSuccess: () => queries.invalidateQueries({ queryKey: ["reports", "templates"] }),
  });
}
