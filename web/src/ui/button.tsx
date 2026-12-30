import type { ComponentProps } from "react";
import { Link } from "react-router";

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 text-[0.9375rem] leading-tight " +
  "font-bold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60";

const LOOK = {
  primary:
    "border-2 border-on-gold bg-gold px-5 py-2.5 text-on-gold " +
    "enabled:hover:border-gold enabled:hover:bg-on-gold enabled:hover:text-gold",
  secondary:
    "border-2 border-ink bg-page px-5 py-2.5 text-ink " +
    "enabled:hover:bg-ink enabled:hover:text-page",
  quiet:
    "text-ink underline decoration-2 underline-offset-[0.35em] decoration-gold enabled:hover:decoration-ink",
};

type Look = keyof typeof LOOK;

export function Button({
  look = "secondary",
  busy = false,
  disabled,
  className = "",
  ...rest
}: ComponentProps<"button"> & { look?: Look; busy?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || busy}
      aria-busy={busy}
      className={`${BASE} ${LOOK[look]} ${className}`}
    />
  );
}

/** A link that looks like a button, for moving to another page. */
export function ButtonLink({
  look = "secondary",
  className = "",
  ...rest
}: ComponentProps<typeof Link> & { look?: Look }) {
  const hover = LOOK[look].replaceAll("enabled:hover:", "hover:");
  return <Link {...rest} className={`${BASE} ${hover} ${className}`} />;
}
