import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { messageOf } from "../../api/client";
import type { Finding } from "../../api/types";
import { Button } from "../../ui/button";
import { Fact, Facts } from "../../ui/facts";
import { DeleteDialog } from "../../ui/form-dialog";
import { TextLink } from "../../ui/link";
import { readableDay } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { SeverityTag } from "../../ui/severity-tag";
import { AttentionNote, StatusTag } from "../../ui/status-tag";
import { fullName } from "../attack/matrix";
import { useMatrix } from "../attack/queries";
import { EvidenceSection } from "../evidence/evidence-section";
import { FollowUpsAbout } from "../follow-ups/follow-ups-about";
import { TextSection } from "../text/text-section";
import { FindingDialog } from "./finding-dialog";
import { FindingHistory } from "./finding-history";
import { useDeleteFinding, useFinding } from "./queries";
import { WriteUpDialog } from "./write-up-dialog";

export function FindingPage() {
  const finding = useFinding(Number(useParams().id));
  if (finding.isPending) {
    return <Loading what="this finding" />;
  }
  return finding.isError ? (
    <Problem>{messageOf(finding.error)}</Problem>
  ) : (
    <Details key={finding.data.id} finding={finding.data} />
  );
}

function Details({ finding }: { finding: Finding }) {
  const navigate = useNavigate();
  const matrix = useMatrix();
  const remove = useDeleteFinding(finding.id);
  const [open, setOpen] = useState<"edit" | "delete" | "write-up" | null>(null);
  const { technique, assessment, assets, attention } = finding;

  return (
    <div className="grid gap-12">
      <PageHead name="Finding" title={finding.title}>
        <Button onClick={() => setOpen("edit")}>Edit</Button>
        <Button look="quiet" onClick={() => setOpen("write-up")}>
          Save as a write-up
        </Button>
        <Button look="quiet" onClick={() => setOpen("delete")}>
          Delete
        </Button>
      </PageHead>

      <div className="grid gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <SeverityTag severity={finding.severity} />
          <StatusTag status={finding.status} />
          {attention && finding.status !== "retest" && <AttentionNote attention={attention} />}
        </div>
        <Facts>
          <Fact name="Who fixes it">
            <Owner name={finding.owner} />
          </Fact>
          <Fact name="Due">{finding.due ? readableDay(finding.due) : "No date yet"}</Fact>
          <Fact name="Technique">
            {technique && matrix.data
              ? `${fullName(matrix.data, technique)} (${technique})`
              : (technique ?? "None")}
          </Fact>
          <Fact name="Found in">
            {assessment ? (
              <TextLink to={`/assessments/${assessment.id}`}>{assessment.name}</TextLink>
            ) : (
              "No assessment"
            )}
          </Fact>
          <Fact name="On" wide>
            {assets.length === 0 && "Not written down"}
            <ul className="flex max-h-64 flex-wrap gap-x-6 gap-y-2 overflow-y-auto">
              {assets.map((name) => (
                <li key={name} className="min-w-0 font-bold wrap-anywhere">
                  {name}
                </li>
              ))}
            </ul>
          </Fact>
        </Facts>
      </div>

      <div className="grid items-start gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid gap-10">
          <TextSection title="What is wrong" text={finding.problem} />
          <TextSection title="What can happen" text={finding.impact} />
          <TextSection title="How to see it" text={finding.proof} />
          <section className="grid gap-4">
            <h2 className="font-title text-3xl">Proof</h2>
            <EvidenceSection of={{ finding: finding.id }} files={finding.evidence} />
          </section>
          <TextSection title="How to fix it" text={finding.fix} />
          <TextSection title="Where to read more" text={finding.sources} />
          <FollowUpsAbout finding={finding.id} person={finding.owner ?? ""} />
        </div>
        <FindingHistory finding={finding} />
      </div>

      {open === "edit" && <FindingDialog finding={finding} onClose={() => setOpen(null)} />}
      {open === "write-up" && (
        <WriteUpDialog
          writeUp={null}
          start={{
            title: finding.title,
            severity: finding.severity,
            technique: technique ?? "",
            problem: finding.problem.source,
            impact: finding.impact.source,
            fix: finding.fix.source,
            sources: finding.sources.source,
          }}
          onClose={() => setOpen(null)}
        />
      )}
      {open === "delete" && (
        <DeleteDialog
          title="Delete this finding?"
          busy={remove.isPending}
          error={remove.error}
          onDelete={() => remove.mutate(undefined, { onSuccess: () => navigate("/findings") })}
          onClose={() => setOpen(null)}
        >
          Its history and its files are deleted too. Do this only when it was a mistake. When it is
          fixed, add a retest instead.
        </DeleteDialog>
      )}
    </div>
  );
}

/** Who fixes it. Says so when that is nobody. */
function Owner({ name }: { name: string | null }) {
  return name === null ? (
    <span className="bg-gold px-2.5 py-1 text-sm font-bold whitespace-nowrap text-on-gold">
      Needs an owner
    </span>
  ) : (
    <span className="wrap-anywhere">{name}</span>
  );
}
