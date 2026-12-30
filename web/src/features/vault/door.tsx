import type { ReactNode } from "react";

import { Flower } from "../../batik/flower";
import { Ground } from "../../batik/ground";
import { Mark } from "../../batik/mark";
import { Tumpal } from "../../batik/tumpal";
import { usePageName } from "../../ui/page-head";

/** The screen in front of the app: the flower on dark cloth, and a form beside it. */
export function Door({
  title,
  lead,
  petals,
  filled,
  turned = 0,
  children,
}: {
  title: string;
  lead: ReactNode;
  petals?: number;
  filled?: number;
  /** How many characters were typed. The flower turns with them, like a dial. */
  turned?: number;
  children: ReactNode;
}) {
  usePageName(title);
  return (
    <div className="grid min-h-dvh grid-rows-[13rem_1fr] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-1">
      <div className="cloth relative overflow-hidden lg:sticky lg:top-0 lg:h-dvh">
        <Ground className="absolute inset-0" />
        <div
          style={{ rotate: `${turned * 15}deg` }}
          className="absolute top-1/2 left-1/2 size-[44rem] -translate-x-1/2 -translate-y-1/2 transition-[rotate] duration-500 ease-out will-change-transform motion-reduce:rotate-none! lg:left-[42%] lg:size-[74rem]"
        >
          <Flower petals={petals} filled={filled} className="size-full" />
        </div>
      </div>
      <main className="relative grid content-center px-6 pt-16 pb-12 sm:px-12 lg:py-12 lg:pl-20">
        <Tumpal
          from="page"
          point="left"
          motif="shoot"
          length={104}
          className="absolute right-full hidden lg:block"
        />
        <Tumpal
          from="page"
          point="up"
          motif="shoot"
          length={52}
          className="absolute bottom-full lg:hidden"
        />
        <div className="grid w-full max-w-lg gap-8">
          <p className="flex items-center gap-4">
            <Mark className="size-14" />
            <span className="font-title text-3xl">Niteni</span>
          </p>
          <div className="grid gap-4">
            <h1 className="font-title text-5xl sm:text-6xl">{title}</h1>
            <p className="text-lg text-ink-soft">{lead}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
