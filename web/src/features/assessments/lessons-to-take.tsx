import type { Test } from "../../api/types";
import { count } from "../../ui/count";
import { SuggestedLessons } from "../learn/suggested-lessons";

/** What an assessment can teach, shown with its last stage. */
export function LessonsToTake({ tests }: { tests: Test[] }) {
  const unchecked = tests.filter((test) => test.outcome === "unchecked").length;
  const notChecked = `${count(unchecked, "test")} ${unchecked === 1 ? "is" : "are"} not checked yet`;
  return (
    <section className="grid gap-4">
      <h3 className="font-title text-3xl">Lessons for what nobody noticed</h3>
      {tests.some((test) => test.unnoticed) ? (
        <>
          <SuggestedLessons tests={tests} />
          {unchecked > 0 && (
            <p className="text-ink-soft">{notChecked}, so more lessons may follow.</p>
          )}
        </>
      ) : (
        <p className="max-w-[62ch] text-lg text-ink-soft">
          {tests.length === 0
            ? "When a test is missed or only logged, the lessons about it show up here."
            : unchecked > 0
              ? `${notChecked}. If blue missed one or only logged it, its lessons show up here.`
              : "Blue prevented or detected every test, so no lesson is suggested."}
        </p>
      )}
    </section>
  );
}
