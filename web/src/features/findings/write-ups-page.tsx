import { useState } from "react";

import { messageOf } from "../../api/client";
import type { WriteUp } from "../../api/types";
import { Button } from "../../ui/button";
import { count } from "../../ui/count";
import { Disclosure } from "../../ui/disclosure";
import { Field, TextInput } from "../../ui/field";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { SeverityTag } from "../../ui/severity-tag";
import { Prose } from "../text/prose";
import { FindingDialog } from "./finding-dialog";
import { useWriteUps } from "./queries";
import { inputOf, WriteUpDialog } from "./write-up-dialog";

type Open = { use: WriteUp } | { edit: WriteUp } | { copy: WriteUp } | "add" | null;

export function WriteUpsPage() {
  const writeUps = useWriteUps();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<Open>(null);
  const close = () => setOpen(null);

  const wanted = search.trim().toLowerCase();
  const shown = writeUps.data?.filter(
    ({ title, problem }) =>
      title.toLowerCase().includes(wanted) || problem.source.toLowerCase().includes(wanted),
  );

  return (
    <div className="grid gap-10">
      <PageHead
        name="Write-up library"
        title="Write-up library"
        lead="Ready texts for findings that come back again and again. Use one, then add where it is and who fixes it."
      >
        <Button look="primary" onClick={() => setOpen("add")}>
          Add your own
        </Button>
      </PageHead>
      {writeUps.isError && <Problem>{messageOf(writeUps.error)}</Problem>}
      {writeUps.isPending && <Loading what="the library" />}
      {shown && (
        <div className="grid gap-5">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <search className="grow sm:max-w-md">
              <Field label="Find a write-up">
                {(props) => (
                  <TextInput
                    {...props}
                    type="search"
                    placeholder="TLS, default password, SMB"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                )}
              </Field>
            </search>
            <p role="status" className="text-ink-soft">
              {count(shown.length, "write-up")}
            </p>
          </div>
          <ul className="border-t-2 border-ink">
            {shown.map((writeUp) => (
              <li key={writeUp.key} className="border-b border-line">
                <Entry writeUp={writeUp} onOpen={setOpen} />
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="py-10 text-lg">No write-up matches this search.</p>}
        </div>
      )}
      {open === "add" && <WriteUpDialog writeUp={null} onClose={close} />}
      {open !== null && open !== "add" && "use" in open && (
        <FindingDialog finding={null} start={inputOf(open.use)} onClose={close} />
      )}
      {open !== null && open !== "add" && "edit" in open && (
        <WriteUpDialog writeUp={open.edit} onClose={close} />
      )}
      {open !== null && open !== "add" && "copy" in open && (
        <WriteUpDialog writeUp={null} start={inputOf(open.copy)} onClose={close} />
      )}
    </div>
  );
}

function Entry({ writeUp, onOpen }: { writeUp: WriteUp; onOpen: (open: Open) => void }) {
  return (
    <Disclosure
      title={writeUp.title}
      aside={
        <>
          {writeUp.own && <span className="text-sm font-bold text-soga">Yours</span>}
          <SeverityTag severity={writeUp.severity} />
        </>
      }
    >
      {[
        { title: "What is wrong", text: writeUp.problem },
        { title: "What can happen", text: writeUp.impact },
        { title: "How to fix it", text: writeUp.fix },
        { title: "Where to read more", text: writeUp.sources },
      ].map(
        ({ title, text }) =>
          text.blocks.length > 0 && (
            <section key={title} className="grid gap-2">
              <h2 className="text-lg font-bold">{title}</h2>
              <Prose blocks={text.blocks} />
            </section>
          ),
      )}
      <div className="flex flex-wrap gap-3">
        <Button look="primary" onClick={() => onOpen({ use: writeUp })}>
          Use it for a finding
        </Button>
        <Button onClick={() => onOpen(writeUp.own ? { edit: writeUp } : { copy: writeUp })}>
          {writeUp.own ? "Edit" : "Make your own version"}
        </Button>
      </div>
    </Disclosure>
  );
}
