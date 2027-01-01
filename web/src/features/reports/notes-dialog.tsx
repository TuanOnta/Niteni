import { messageOf } from "../../api/client";
import { Button } from "../../ui/button";
import { count } from "../../ui/count";
import { Dialog } from "../../ui/dialog";
import { Loading, Problem } from "../../ui/notice";
import { useNotesAbout, useSaveNotes } from "./queries";

/** Says what the notes are and that nobody protects them, before they are saved. */
export function NotesDialog({ onClose }: { onClose: () => void }) {
  const about = useNotesAbout();
  const save = useSaveNotes();
  const problem = about.error ?? save.error;
  return (
    <Dialog title="Save everything as notes" onClose={onClose}>
      <p>
        You get one zip file with a note for every assessment, finding, detection, query and
        follow-up, for each day of your work log, and for your own words about lessons. The notes
        are linked with each other. Unpack them into an Obsidian vault, or open them with any
        editor.
      </p>
      <div className="grid gap-2 border-l-4 border-gold pl-4">
        <p className="text-lg font-bold">These files are not encrypted</p>
        <p>
          Everyone who can open the folder can read what is weak, and where. Keep it on an encrypted
          disk, and out of folders that are copied to a cloud. Delete it when you no longer need it.
        </p>
      </div>
      {about.isPending && <Loading what="your notes" />}
      {about.data && about.data.secrets.length > 0 && (
        <Problem>
          The notes seem to contain {about.data.secrets.join(" and ")}. Hide it where you wrote it
          down, before you save them.
        </Problem>
      )}
      {problem && <Problem>{messageOf(problem)}</Problem>}
      {about.data && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button
            look="primary"
            busy={save.isPending}
            onClick={() => save.mutate(undefined, { onSuccess: onClose })}
          >
            Save {count(about.data.files, "note")}
          </Button>
          <Button onClick={onClose}>Cancel</Button>
        </div>
      )}
      <p className="text-sm text-ink-soft">
        Files that prove something and the original scans stay in Niteni. For a copy that you can
        restore, download a backup instead.
      </p>
    </Dialog>
  );
}
