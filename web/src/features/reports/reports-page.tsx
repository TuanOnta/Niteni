import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { messageOf } from "../../api/client";
import type { ReportInput, Template } from "../../api/types";
import { Button, ButtonLink } from "../../ui/button";
import { Field, Select } from "../../ui/field";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { useAssessments } from "../assessments/queries";
import { NotesDialog } from "./notes-dialog";
import { useAddTemplate, useReport, useSaveAsExcel, useSaveAsPage, useTemplates } from "./queries";
import { Sheet } from "./sheet";

/** Chooses what to report on, shows it, and saves it as a file. */
export function ReportsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const templates = useTemplates();
  const assessments = useAssessments();
  const copy = useAddTemplate();
  const [asNotes, setAsNotes] = useState(false);

  const assessment = Number(params.get("assessment")) || null;
  const about = assessment === null ? "findings" : "assessment";
  const fitting = templates.data?.filter((template) => template.about === about) ?? [];
  const template =
    fitting.find(({ key }) => key === params.get("template")) ??
    fitting.find(({ key }) => key === "full-report") ??
    fitting[0];

  const choose = (change: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(change)) {
      value ? next.set(name, value) : next.delete(name);
    }
    setParams(next, { replace: true });
  };
  const editPath = (key: string) =>
    `/reports/templates/${key}${assessment === null ? "" : `?assessment=${assessment}`}`;

  function makeCopy({ name, about, body }: Template) {
    copy.mutate(
      { name: `${name}, my version`, about, body },
      { onSuccess: ({ key }) => navigate(editPath(key)) },
    );
  }

  const problem = templates.error ?? assessments.error ?? copy.error;
  return (
    <div className="grid gap-10 print:block">
      <div className="print:hidden">
        <PageHead
          name="Reports"
          title="Reports"
          lead="Made from what you wrote down, and from nothing else. The same records always give the same report."
        >
          <Button onClick={() => setAsNotes(true)}>Save everything as notes</Button>
        </PageHead>
        {asNotes && <NotesDialog onClose={() => setAsNotes(false)} />}
      </div>
      {problem && <Problem>{messageOf(problem)}</Problem>}
      <div className="grid items-end gap-x-6 gap-y-5 md:grid-cols-2 print:hidden">
        <Field label="Report on">
          {(props) => (
            <Select
              {...props}
              value={assessment ?? ""}
              onChange={(event) => choose({ assessment: event.target.value, template: "" })}
            >
              <option value="">All findings</option>
              {assessments.data?.map(({ id, title }) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Template">
          {(props) => (
            <Select
              {...props}
              value={template?.key ?? ""}
              onChange={(event) => choose({ template: event.target.value })}
            >
              {fitting.map(({ key, name }) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {template && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 md:col-span-2">
            {template.text && <p className="text-ink-soft">{template.text}</p>}
            {template.own ? (
              <ButtonLink look="quiet" to={editPath(template.key)}>
                Edit this template
              </ButtonLink>
            ) : (
              <Button look="quiet" busy={copy.isPending} onClick={() => makeCopy(template)}>
                Make your own version
              </Button>
            )}
          </div>
        )}
      </div>
      {template ? (
        <Result input={{ body: template.body, assessment }} />
      ) : (
        templates.isPending && <Loading what="the templates" />
      )}
    </div>
  );
}

function Result({ input }: { input: ReportInput }) {
  const report = useReport(input);
  const page = useSaveAsPage();
  const excel = useSaveAsExcel();
  const problem = page.error ?? excel.error;

  if (report.isError) {
    return <Problem>{messageOf(report.error)}</Problem>;
  }
  if (!report.data) {
    return <Loading what="the report" />;
  }
  const { title, secrets } = report.data;
  return (
    <div className="grid gap-6 print:block">
      <div className="grid gap-4 border-y-2 border-ink py-5 print:hidden">
        <div className="flex flex-wrap gap-3">
          <Button look="primary" onClick={() => window.print()}>
            Save as PDF
          </Button>
          <Button busy={page.isPending} onClick={() => page.mutate({ input, name: title })}>
            Save as a web page
          </Button>
          <Button
            busy={excel.isPending}
            onClick={() => excel.mutate({ assessment: input.assessment, name: title })}
          >
            Save as Excel
          </Button>
        </div>
        <p className="max-w-[80ch] text-sm text-ink-soft">
          For a PDF, choose "Save as PDF" as the printer in the window that opens. Files that you
          save are not encrypted. Keep them somewhere safe, and delete them when they are no longer
          needed.
        </p>
        {secrets.length > 0 && (
          <Problem>
            This report seems to contain {secrets.join(" and ")}. Hide it in the finding or the test
            before you give the report to anyone.
          </Problem>
        )}
        {problem && <Problem>{messageOf(problem)}</Problem>}
      </div>
      <Sheet report={report.data} />
    </div>
  );
}
