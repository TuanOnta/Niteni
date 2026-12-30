import { ButtonLink } from "../ui/button";
import { PageHead } from "../ui/page-head";

export function NotFoundPage() {
  return (
    <PageHead
      name="Not found"
      title="There is nothing here"
      lead="The address may be old, or have a typo in it."
    >
      <ButtonLink to="/">Go to the overview</ButtonLink>
    </PageHead>
  );
}
