import { useDeferredValue, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";

import { ApiProblem, messageOf } from "../../api/client";
import type { ReportAbout, Template, TemplateInput } from "../../api/types";
import { Button, ButtonLink } from "../../ui/button";
import { Field, Select, TextArea, TextInput } from "../../ui/field";
import { DeleteDialog } from "../../ui/form-dialog";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { useAssessments } from "../assessments/queries";
import { useDeleteTemplate, useNames, useReport, useTemplates, useUpdateTemplate } from "./queries";
import { Sheet } from "./sheet";

export function TemplatePage() {
  const { key } = useParams();
  const templates = useTemplates();
  if (templates.isPending) {
    return <Loading what="this template" />;
  }
  if (templates.isError) {
    return <Problem>{messageOf(templates.error)}</Problem>;
  }
  const template = templates.data.find((template) => template.own && template.key === key);
  return template ? (
    <Editor key={template.key} template={template} />
  ) : (
    <Problem>This template no longer exists.</Problem>
  );
}

/** Text on one side, the finished report on the other. Changes are saved by themselves. */
function Editor({ template }: { template: Template }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const assessments = useAssessments();
  const [input, setInput] = useState<TemplateInput>({
    name: template.name,
    about: template.about,
    body: template.body,
  });
  const [example, setExample] = useState(params.get("assessment") ?? "");
  const [deleting, setDeleting] = useState(false);
  const save = useAutoSave(template.key, input);
  const remove = useDeleteTemplate(template.key);

  const set = (change: Partial<TemplateInput>) => setInput({ ...input, ...change });
  const fields = save.error instanceof ApiProblem ? save.error.fields : {};
  const chosen = Number(example) || (assessments.data?.[0]?.id ?? null);
  const assessment = input.about === "assessment" ? chosen : null;
  const back = `/reports?template=${template.key}${assessment === null ? "" : `&assessment=${assessment}`}`;

  return (
    <div className="grid gap-8">
      <PageHead name="Edit template" title="Edit template">
        <ButtonLink look="primary" to={back}>
          Use it
        </ButtonLink>
        <Button look="quiet" onClick={() => setDeleting(true)}>
          Delete
        </Button>
      </PageHead>
      <div className="grid gap-x-6 gap-y-5 md:grid-cols-3">
        <Field label="Name" error={fields.name}>
          {(props) => (
            <TextInput
              {...props}
              value={input.name}
              onChange={(event) => set({ name: event.target.value })}
            />
          )}
        </Field>
        <Field label="Made for">
          {(props) => (
            <Select
              {...props}
              value={input.about}
              onChange={(event) => set({ about: event.target.value as ReportAbout })}
            >
              <option value="assessment">One assessment</option>
              <option value="findings">All findings</option>
            </Select>
          )}
        </Field>
        {input.about === "assessment" && (
          <Field label="Shown with">
            {(props) => (
              <Select
                {...props}
                value={chosen ?? ""}
                onChange={(event) => setExample(event.target.value)}
              >
                {assessments.data?.length === 0 && <option value="">No assessment yet</option>}
                {assessments.data?.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
      </div>
      <div className="grid items-start gap-8 xl:grid-cols-2">
        <div className="grid gap-6">
          <Field
            label="Template"
            hint="Markdown, with values in double braces. Changes are saved by themselves."
            error={fields.body}
          >
            {(props) => (
              <TextArea
                {...props}
                rows={28}
                value={input.body}
                onChange={(event) => set({ body: event.target.value })}
                className="font-mono text-sm leading-relaxed"
              />
            )}
          </Field>
          <p role="status" className="text-sm text-ink-soft">
            {save.isPending ? "Saving" : save.isError ? messageOf(save.error) : "Saved"}
          </p>
          <Names about={input.about} />
        </div>
        <Preview body={input.body} assessment={assessment} />
      </div>
      {deleting && (
        <DeleteDialog
          title="Delete this template?"
          busy={remove.isPending}
          error={remove.error}
          onDelete={() => remove.mutate(undefined, { onSuccess: () => navigate("/reports") })}
          onClose={() => setDeleting(false)}
        >
          The records stay. Only the template goes away.
        </DeleteDialog>
      )}
    </div>
  );
}

function Preview({ body, assessment }: { body: string; assessment: number | null }) {
  const report = useReport({ body: useDeferredValue(body), assessment });
  return (
    <section className="grid gap-4" aria-label="Preview">
      {report.isError && (
        <Problem>
          {report.error instanceof ApiProblem && report.error.fields.body
            ? report.error.fields.body
            : messageOf(report.error)}
        </Problem>
      )}
      {report.data && <Sheet report={report.data} />}
    </section>
  );
}

/** Saves shortly after the last change, and once more when the page is left. */
function useAutoSave(key: string, input: TemplateInput) {
  const save = useUpdateTemplate(key);
  const { mutate } = save;
  const waiting = useRef<TemplateInput | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    waiting.current = input;
    const timer = setTimeout(() => {
      waiting.current = null;
      mutate(input);
    }, 700);
    return () => clearTimeout(timer);
  }, [input, mutate]);

  useEffect(
    () => () => {
      if (waiting.current) {
        mutate(waiting.current);
      }
    },
    [mutate],
  );
  return save;
}

/** What can be written between the braces. */
function Names({ about }: { about: ReportAbout }) {
  const names = useNames();
  return (
    <details className="border-2 border-line p-4">
      <summary className="font-bold">Which values can I use?</summary>
      <div className="mt-4 grid gap-4 text-sm">
        <p>
          Write <code>{"{{ assessment.title }}"}</code> to show a value. Go through a list with{" "}
          <code>{"{% for finding in findings %}"}</code> and <code>{"{% endfor %}"}</code>, and ask
          with <code>{"{% if finding.owner %}"}</code> and <code>{"{% endif %}"}</code>.
        </p>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
          {names.data
            ?.filter(({ only }) => only === null || only === about)
            .map(({ name, text }) => (
              <div key={name} className="contents">
                <dt className="font-mono font-bold">{name}</dt>
                <dd className="mb-2 text-ink-soft sm:mb-0">{text}</dd>
              </div>
            ))}
        </dl>
      </div>
    </details>
  );
}
