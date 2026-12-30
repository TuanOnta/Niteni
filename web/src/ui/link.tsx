import type { ComponentProps } from "react";
import { Link } from "react-router";

const LOOK =
  "font-bold underline decoration-gold decoration-2 underline-offset-4 hover:decoration-ink";

/** A link to another page of Niteni. */
export function TextLink({ className = "", ...rest }: ComponentProps<typeof Link>) {
  return <Link {...rest} className={`${LOOK} ${className}`} />;
}

/** A link to a website. It opens in a new tab, and doesn't say where it was clicked. */
export function WebLink({ className = "", ...rest }: ComponentProps<"a"> & { href: string }) {
  return (
    <a
      {...rest}
      target="_blank"
      rel="noreferrer"
      className={`${LOOK} wrap-anywhere ${className}`}
    />
  );
}
