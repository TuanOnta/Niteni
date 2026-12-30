import { Flower } from "../../batik/flower";
import { TextLink } from "../../ui/link";
import { PageHead } from "../../ui/page-head";

/** Says that incident mode is coming, and what helps until then. */
export function IncidentPage() {
  return (
    <div className="grid items-center gap-x-12 gap-y-10 xl:grid-cols-[1fr_26rem]">
      <div className="grid gap-10">
        <PageHead
          name="Incident mode"
          title="Incident mode is coming soon"
          lead="It is meant for the day when something really happens. It does nothing yet."
        />
        <section className="grid gap-4">
          <h2 className="font-title text-3xl">Until then</h2>
          <ul className="grid max-w-[62ch] gap-4 text-lg">
            <li>
              Read <TextLink to="/learn/incident-response">Incident response</TextLink> on a quiet
              day. It explains the first hour: who leads, who writes, and why you look around before
              you clean.
            </li>
            <li>
              Read <TextLink to="/learn/ransomware-response">Ransomware response</TextLink> while
              your backups still work.
            </li>
            <li>
              When it happens, keep notes in the <TextLink to="/work-log">work log</TextLink>.
            </li>
          </ul>
        </section>
      </div>
      <Flower part="heart" filled={0} className="w-64 justify-self-center xl:w-full" />
    </div>
  );
}
