import { TextLink } from "../../ui/link";
import { useCvesOfAsset } from "./queries";
import { StateTag } from "./tags";

/** The vulnerabilities that someone linked to an asset. Nothing when there are none. */
export function CvesOfAsset({ asset }: { asset: number }) {
  const { data } = useCvesOfAsset(asset);
  return data && data.length > 0 ? (
    <section className="grid gap-6">
      <h2 className="font-title text-4xl">CVEs</h2>
      <ul className="border-t-2 border-ink">
        {data.map(({ cve, title, state, note }) => (
          <li
            key={cve.id}
            className="grid items-start gap-x-6 gap-y-2 border-b border-line py-4 md:grid-cols-[10rem_1fr]"
          >
            <span>
              <StateTag state={state} />
            </span>
            <div className="grid min-w-0 gap-1">
              <p className="wrap-anywhere">
                <TextLink to={`/cves/${cve.id}`} className="text-lg">
                  {cve.name}
                </TextLink>{" "}
                {title}
              </p>
              {note && <p className="text-ink-soft whitespace-pre-line wrap-anywhere">{note}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  ) : null;
}
