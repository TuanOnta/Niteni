import { type DragEvent, useEffect, useRef, useState } from "react";

import { messageOf } from "../../api/client";
import type { Evidence } from "../../api/types";
import { Button } from "../../ui/button";
import { Problem } from "../../ui/notice";
import { readableSize } from "../../ui/size";
import { EvidenceDialog } from "./evidence-dialog";
import { EvidencePicture } from "./evidence-picture";
import { type EvidenceOf, useAddEvidence } from "./queries";

/** The files that prove something. New ones can be chosen, dropped or pasted. */
export function EvidenceSection({ of, files }: { of: EvidenceOf; files: Evidence[] }) {
  const add = useAddEvidence(of);
  const [open, setOpen] = useState<Evidence | null>(null);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  usePastedPictures((pictures) => add.mutate(pictures));

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    if (event.dataTransfer.files.length > 0) {
      add.mutate([...event.dataTransfer.files]);
    }
  }

  return (
    <div className="grid gap-5">
      {files.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((file) => (
            <li key={file.id}>
              <button
                type="button"
                onClick={() => setOpen(file)}
                className="group grid w-full border-2 border-line text-left hover:border-ink"
              >
                <span className="grid h-40 place-items-center overflow-hidden bg-pane">
                  {file.kind === "picture" ? (
                    <EvidencePicture
                      id={file.id}
                      description={file.name}
                      className="h-40 w-full object-cover object-top"
                    />
                  ) : (
                    <Sheet lines={file.kind === "text"} />
                  )}
                </span>
                <span className="grid border-t-2 border-line px-3.5 py-2.5 group-hover:border-ink">
                  <span className="font-bold wrap-anywhere">{file.name}</span>
                  <span className="text-sm text-ink-soft">{readableSize(file.size)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the button inside does the same. */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={`flex flex-wrap items-center gap-x-6 gap-y-3 border-2 border-dashed px-5 py-4 ${
          over ? "border-ink bg-gold-soft" : "border-edge"
        }`}
      >
        <Button busy={add.isPending} onClick={() => input.current?.click()}>
          {add.isPending ? "Adding" : "Add files"}
        </Button>
        <p className="min-w-0 grow basis-60 text-ink-soft">
          Or drop them here. A screenshot can be pasted with Ctrl+V. They are saved inside the
          encrypted database.
        </p>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          aria-label="Files that prove it"
          onChange={(event) => {
            const chosen = [...(event.target.files ?? [])];
            event.target.value = "";
            if (chosen.length > 0) {
              add.mutate(chosen);
            }
          }}
        />
      </div>
      {add.isError && <Problem>{messageOf(add.error)}</Problem>}
      {open && <EvidenceDialog file={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

/** Stands for a file that isn't a picture. */
function Sheet({ lines }: { lines: boolean }) {
  return (
    <svg viewBox="0 0 48 60" className="h-20" aria-hidden="true">
      <path d="M2 2H32L46 16V58H2Z" className="fill-page stroke-edge" strokeWidth="2.5" />
      <path d="M32 2V16H46" className="fill-none stroke-edge" strokeWidth="2.5" />
      {lines && <path d="M11 27H37M11 36H37M11 45H28" className="stroke-soga" strokeWidth="2.5" />}
    </svg>
  );
}

/** Screenshots from the clipboard have no name of their own, so they get the time. */
function usePastedPictures(onPaste: (pictures: File[]) => void) {
  const latest = useRef(onPaste);
  latest.current = onPaste;
  useEffect(() => {
    const listener = (event: ClipboardEvent) => {
      const pictures = [...(event.clipboardData?.files ?? [])].filter((file) =>
        file.type.startsWith("image/"),
      );
      if (pictures.length === 0 || document.querySelector("dialog[open]")) {
        return;
      }
      event.preventDefault();
      latest.current(pictures.map((file) => new File([file], pastedName(file, new Date()))));
    };
    document.addEventListener("paste", listener);
    return () => document.removeEventListener("paste", listener);
  }, []);
}

export function pastedName(file: File, now: Date): string {
  const two = (value: number) => String(value).padStart(2, "0");
  const day = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  const time = `${two(now.getHours())}${two(now.getMinutes())}${two(now.getSeconds())}`;
  return `screenshot-${day}-${time}.${file.type.split("/")[1] ?? "png"}`;
}
