import type { Port } from "../../api/types";

/** The ports of one host. What isn't open is only mentioned. */
export function PortList({ ports }: { ports: Port[] }) {
  const open = ports.filter((port) => port.state === "open");
  const others = ports.filter((port) => port.state !== "open");
  return (
    <div className="grid gap-1.5">
      {open.length === 0 && <p className="text-ink-soft">No open port was found.</p>}
      <ul className="grid gap-1.5">
        {open.map((port) => (
          <li key={`${port.number}/${port.protocol}`} className="flex flex-wrap gap-x-3">
            <span className="w-24 shrink-0 font-bold tabular-nums">
              {port.number}/{port.protocol}
            </span>
            <span className="min-w-0 wrap-anywhere">
              {[port.service, port.product].filter(Boolean).join(", ") || "unknown service"}
              {port.tls.length > 0 && <Versions tls={port.tls} weakest={port.weakest} />}
            </span>
          </li>
        ))}
      </ul>
      {others.length > 0 && (
        <p className="text-sm text-ink-soft">
          {others.map((port) => `${port.number}/${port.protocol} ${port.state}`).join(", ")}
        </p>
      )}
    </div>
  );
}

const GOOD = new Set(["TLS 1.2", "TLS 1.3"]);

function Versions({ tls, weakest }: { tls: string[]; weakest: string | null }) {
  return (
    <span className="ml-3 inline-flex flex-wrap gap-1.5 align-middle">
      {tls.map((version) => (
        <span
          key={version}
          className={`border-2 px-1.5 text-sm font-bold ${
            GOOD.has(version) ? "border-line" : "border-on-gold bg-gold text-on-gold"
          }`}
        >
          {version}
          {!GOOD.has(version) && <span className="sr-only"> (too old)</span>}
        </span>
      ))}
      {weakest && weakest > "B" && (
        <span className="border-2 border-on-gold bg-gold px-1.5 text-sm font-bold text-on-gold">
          Weak ciphers
        </span>
      )}
    </span>
  );
}
