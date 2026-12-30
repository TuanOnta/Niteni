import { useEffect, useState } from "react";

import { messageOf } from "../../api/client";
import type { Evidence } from "../../api/types";
import { Button } from "../../ui/button";
import { Dialog } from "../../ui/dialog";
import { DeleteDialog } from "../../ui/form-dialog";
import { readable } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { saveFile } from "../../ui/save-file";
import { readableSize } from "../../ui/size";
import { EvidencePicture } from "./evidence-picture";
import { useDeleteEvidence, useEvidenceContent } from "./queries";

/** Shows one file, as far as that is safe, and what is known about it. */
export function EvidenceDialog({ file, onClose }: { file: Evidence; onClose: () => void }) {
  const content = useEvidenceContent(file.id);
  const remove = useDeleteEvidence();
  const [deleting, setDeleting] = useState(false);

  if (deleting) {
    return (
      <DeleteDialog
        title={`Delete ${file.name}?`}
        busy={remove.isPending}
        error={remove.error}
        onDelete={() => remove.mutate(file.id, { onSuccess: onClose })}
        onClose={() => setDeleting(false)}
      >
        Only a backup can bring it back.
      </DeleteDialog>
    );
  }

  return (
    <Dialog
      title={file.name}
      onClose={onClose}
      dark={
        <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="text-ink-soft">Added</dt>
          <dd>
            {readable(file.added_at)}, {readableSize(file.size)}
          </dd>
          <dt className="text-ink-soft">SHA-256</dt>
          <dd className="font-mono wrap-anywhere">{file.sha256}</dd>
        </dl>
      }
    >
      {file.kind === "picture" && (
        <>
          <EvidencePicture id={file.id} description={file.name} />
          <p className="text-sm text-ink-soft wrap-anywhere">
            To show it inside a text, write{" "}
            <code className="text-ink">
              ![{file.name}](evidence:{file.id})
            </code>
            .
          </p>
        </>
      )}
      {file.kind === "text" && content.data && <Text content={content.data} />}
      {file.kind === "other" && <p>This kind of file can only be opened in another program.</p>}
      {content.isPending && <Loading what={file.name} />}
      {content.isError && <Problem>{messageOf(content.error)}</Problem>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-1">
          <Button
            className="justify-self-start"
            disabled={!content.data}
            onClick={() => content.data && saveFile(content.data, file.name)}
          >
            Download
          </Button>
          <p className="text-sm text-ink-soft">The copy you download is not encrypted.</p>
        </div>
        <Button look="quiet" onClick={() => setDeleting(true)}>
          Delete
        </Button>
      </div>
    </Dialog>
  );
}

function Text({ content }: { content: Blob }) {
  const [text, setText] = useState("");
  useEffect(() => {
    let current = true;
    content.text().then((loaded) => current && setText(loaded));
    return () => {
      current = false;
    };
  }, [content]);
  return (
    <pre
      // biome-ignore lint/a11y/noNoninteractiveTabindex: it scrolls, so the keyboard must reach it.
      tabIndex={0}
      className="max-h-[50dvh] overflow-auto bg-pane p-4 font-mono text-sm leading-relaxed"
    >
      {text}
    </pre>
  );
}
