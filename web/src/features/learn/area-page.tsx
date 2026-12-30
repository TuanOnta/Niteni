import { useParams } from "react-router";

import { messageOf } from "../../api/client";
import { TextLink, WebLink } from "../../ui/link";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { Prose } from "../text/prose";
import { LessonList } from "./lesson-list";
import { useArea } from "./queries";

/** One area: its lessons, what to look up, and something that really happened. */
export function AreaPage() {
  const { key = "" } = useParams();
  const area = useArea(key);
  if (area.isPending) {
    return <Loading what="this area" />;
  }
  if (area.isError) {
    return <Problem>{messageOf(area.error)}</Problem>;
  }
  const { summary, cheat_sheet, words, case: happened, sources } = area.data;
  return (
    <div className="grid gap-14">
      <div className="grid gap-5">
        <p>
          <TextLink to="/learn">Learn</TextLink>
        </p>
        <PageHead name={summary.title} title={summary.title} lead={summary.about} />
      </div>
      <section className="grid gap-5">
        <h2 className="font-title text-4xl">Lessons</h2>
        <LessonList lessons={summary.lessons} />
      </section>
      <section className="grid gap-5">
        <h2 className="font-title text-4xl">Cheat sheet</h2>
        <Prose blocks={cheat_sheet} large />
      </section>
      <section className="grid gap-5">
        <h2 className="font-title text-4xl">What really happened</h2>
        <Prose blocks={happened} />
        <ul className="grid gap-2">
          {sources.map(({ name, url }) => (
            <li key={url}>
              <WebLink href={url}>{name}</WebLink>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-5">
        <h2 className="font-title text-4xl">Words</h2>
        <Prose blocks={words} large />
      </section>
    </div>
  );
}
