import { Suspense, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";

import { messageOf } from "../api/client";
import { Flower } from "../batik/flower";
import { Ground } from "../batik/ground";
import { Mark } from "../batik/mark";
import { EyeTooth, Tumpal } from "../batik/tumpal";
import { useDownloadBackup, useLockVault } from "../features/vault/queries";
import { Button } from "../ui/button";
import { Select } from "../ui/field";
import { TextLink } from "../ui/link";
import { Loading, Problem } from "../ui/notice";
import { PageBoundary } from "./on-demand";
import { setTheme, type Theme, useTheme } from "./theme";

/** One row of the menu, and so one tooth beside it. */
const ROW = 44;

/** A tooth with an eye is 1.36 times as wide as it is long. */
const TOOTH = ROW / 1.36;

// Only pages that work are listed, and incident mode, which says that it is coming.
const PAGES: { to: string; label: string; note?: string }[] = [
  { to: "/", label: "Today" },
  { to: "/assessments", label: "Assessments" },
  { to: "/findings", label: "Findings" },
  { to: "/assets", label: "Assets" },
  { to: "/scans", label: "Scans" },
  { to: "/cves", label: "CVEs" },
  { to: "/attack", label: "ATT&CK" },
  { to: "/detections", label: "Detections" },
  { to: "/reports", label: "Reports" },
  { to: "/learn", label: "Learn" },
  { to: "/incident", label: "Incident mode", note: "Soon" },
];

/** What every page shares: a side panel of dark cloth, and the page beside it. */
export function Shell({ version, file }: { version: string; file: string | null }) {
  const main = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useFocusOnNavigation(pathname, main);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)] print:block">
      <a
        href="#main"
        className="sr-only z-20 bg-gold px-5 py-3 font-bold text-on-gold focus:not-sr-only focus:absolute"
      >
        Skip to the content
      </a>
      <SidePanel key={pathname} />
      <div className="grid grid-rows-[1fr_auto] px-5 sm:px-8 lg:pr-12 lg:pl-20 print:block print:p-0">
        <main
          ref={main}
          id="main"
          tabIndex={-1}
          className="min-w-0 pt-16 pb-12 outline-none lg:py-14 print:p-0"
        >
          <PageBoundary at={pathname}>
            <Suspense fallback={<Loading what="this page" />}>
              <Outlet />
            </Suspense>
          </PageBoundary>
        </main>
        <Footer version={version} file={file} />
      </div>
    </div>
  );
}

function Footer({ version, file }: { version: string; file: string | null }) {
  const theme = useTheme();
  return (
    <footer className="print:hidden flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-line py-5 text-sm">
      <p className="min-w-0 grow basis-80 text-ink-soft wrap-anywhere">
        Niteni {version}. Everything stays on this computer
        {file && (
          <>
            , encrypted in <span className="text-ink">{file}</span>
          </>
        )}
        .
      </p>
      <TextLink to="/style-guide">Style guide</TextLink>
      <div className="flex items-center gap-3">
        <label htmlFor="theme" className="font-bold">
          Theme
        </label>
        <Select
          id="theme"
          value={theme}
          onChange={(event) => setTheme(event.target.value as Theme)}
        >
          <option value="system">Same as my computer</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </Select>
      </div>
    </footer>
  );
}

function SidePanel() {
  const [open, setOpen] = useState(false);
  return (
    // On very low screens it moves with the page, so that its end can be reached.
    <header className="print:hidden cloth relative z-10 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:[@media(height<40rem)]:static lg:[@media(height<40rem)]:h-auto">
      <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:h-33 lg:px-6 lg:py-0">
        <NavLink to="/" className="flex items-center gap-3.5">
          <Mark className="size-12" />
          <span className="font-title text-[1.75rem]">Niteni</span>
        </NavLink>
        <Button
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
          className="lg:hidden"
        >
          Menu
        </Button>
      </div>
      <div id="menu" className={`pb-6 lg:block lg:pb-3 ${open ? "" : "hidden"}`}>
        <nav aria-label="Pages">
          {PAGES.map(({ to, label, note }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className="relative flex h-11 items-center px-5 text-lg font-bold hover:text-gold sm:px-8 lg:px-6 aria-[current=page]:bg-gold aria-[current=page]:text-on-gold"
            >
              {({ isActive }) => (
                <>
                  {label}
                  {note && <span className="ml-auto text-sm font-normal">{note}</span>}
                  {isActive && <Pointer />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <Tools />
      </div>
      <div className="relative hidden min-h-0 grow overflow-hidden border-t-2 border-gold lg:block">
        <Ground className="absolute inset-0" />
        <Flower className="absolute top-9 left-1/2 w-[38rem] max-w-none -translate-x-1/2" />
      </div>
      <Tumpal
        from="cloth"
        point="right"
        motif="eye"
        length={TOOTH}
        className="absolute top-0 left-full hidden lg:block"
      />
      <Tumpal
        from="cloth"
        point="down"
        motif="eye"
        length={30}
        className="absolute top-full lg:hidden"
      />
    </header>
  );
}

/** The tooth beside the current page is dyed gold, and looks at that page. */
function Pointer() {
  return (
    <svg
      viewBox={`0 0 ${TOOTH} ${ROW}`}
      width={TOOTH}
      height={ROW}
      className="absolute top-0 left-full z-10 hidden lg:block"
      aria-hidden="true"
    >
      <g transform={`translate(0 ${ROW / 2}) rotate(90) scale(${TOOTH / 100})`}>
        <EyeTooth from="gold" />
      </g>
    </svg>
  );
}

function Tools() {
  const lock = useLockVault();
  const backup = useDownloadBackup();
  const problem = lock.error ?? backup.error;
  return (
    <div className="mt-5 grid justify-items-start gap-3 px-5 sm:px-8 lg:mt-3 lg:gap-1 lg:px-6">
      <Button busy={lock.isPending} onClick={() => lock.mutate()} className="w-full">
        <Padlock />
        Lock
      </Button>
      <Button look="quiet" busy={backup.isPending} onClick={() => backup.mutate()}>
        Download a backup
      </Button>
      {problem && <Problem>{messageOf(problem)}</Problem>}
    </div>
  );
}

function Padlock() {
  return (
    <svg viewBox="0 0 16 18" className="h-4 w-3.5" aria-hidden="true">
      <rect x="1" y="8" width="14" height="9.5" fill="currentColor" />
      <path d="M4 8V5.5a4 4 0 0 1 8 0V8" stroke="currentColor" strokeWidth="2.4" fill="none" />
    </svg>
  );
}

/** Tells screen readers that the page changed, by moving the focus to it. */
function useFocusOnNavigation(pathname: string, target: React.RefObject<HTMLElement | null>) {
  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current !== pathname) {
      previous.current = pathname;
      window.scrollTo(0, 0);
      target.current?.focus({ preventScroll: true });
    }
  }, [pathname, target]);
}
