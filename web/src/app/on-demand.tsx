import { Component, type ComponentType, lazy, type ReactNode } from "react";

import { Button } from "../ui/button";
import { Problem } from "../ui/notice";

/** A page that is loaded when someone opens it for the first time. */
export function onDemand<Name extends string>(
  name: Name,
  load: () => Promise<Record<Name, ComponentType>>,
) {
  return lazy(async () => ({ default: (await load())[name] }));
}

interface Props {
  /** The address of the page. Another page gets a new chance. */
  at: string;
  children: ReactNode;
}

/** Explains a page that can't be loaded, for example because Niteni was stopped. */
export class PageBoundary extends Component<Props, { at: string; failed: boolean }> {
  override state = { at: this.props.at, failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps({ at }: Props, state: { at: string }) {
    return at === state.at ? null : { at, failed: false };
  }

  override render() {
    if (!this.state.failed) {
      return this.props.children;
    }
    return (
      <div className="grid max-w-lg justify-items-start gap-4">
        <Problem>
          This page can't be shown. If you stopped Niteni, start it again. Then try once more.
        </Problem>
        <Button onClick={() => location.reload()}>Try again</Button>
      </div>
    );
  }
}
