import type { Report } from "../../api/types";
import { Prose } from "../text/prose";

/** The report as it will look on paper. */
export function Sheet({ report }: { report: Report }) {
  return (
    <article
      aria-label="Report"
      className="max-w-5xl border-2 border-line border-t-8 border-t-ink px-6 py-8 sm:px-12 sm:py-12 print:max-w-none print:border-0 print:p-0"
    >
      <Prose blocks={report.blocks} level={2} large />
    </article>
  );
}
