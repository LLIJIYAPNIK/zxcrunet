import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { Wordmark } from "@/components/brand/Wordmark";
import { ru } from "@/i18n/ru";

/** Header + main for cabinet pages; children read the session, so they stream in. */
export function CabinetShell({
  children,
  workspace = false,
}: {
  children: ReactNode;
  /** Full-bleed edge-to-edge workspace mode (used by the Notion-style site editor). */
  workspace?: boolean;
}) {
  return (
    <div
      className={
        workspace
          ? "flex min-h-dvh flex-1 flex-col bg-bg text-ink md:h-dvh md:overflow-hidden"
          : "flex min-h-full flex-1 flex-col bg-bg text-ink"
      }
    >
      <header className="zxc-rule-bottom shrink-0 bg-[var(--ui-header-bg)] backdrop-blur-md">
        <div
          className={
            workspace
              ? "flex h-13 items-center justify-between gap-2 px-4 sm:gap-4"
              : "wrap flex h-16 items-center justify-between gap-2 sm:h-[76px] sm:gap-4"
          }
        >
          <Link
            href="/app"
            aria-label={ru.cabinet.title}
            className="zxc-blood-link shrink-0 no-underline"
          >
            <Wordmark blood />
          </Link>
          <div className="flex shrink-0 items-center gap-4 font-display text-xs tracking-[0.06em] whitespace-nowrap uppercase sm:gap-6 sm:text-[15px] sm:tracking-[0.1em]">
            <Link href="/zxc" className="zxc-blood-text zxc-blood-link no-underline max-sm:hidden">
              {ru.nav.zxcShowcase}
            </Link>
            <Link
              href="/"
              className="zxc-blood-text zxc-blood-link opacity-80 no-underline hover:opacity-100"
            >
              {ru.auth.toHome}
            </Link>
          </div>
        </div>
      </header>
      <main
        className={
          workspace
            ? "flex min-h-0 flex-1 flex-col md:overflow-hidden"
            : "animate-page-in wrap flex-1 py-10 lg:py-14"
        }
      >
        <Suspense
          fallback={
            <p className={workspace ? "p-6 text-ink-2" : "text-ink-2"}>{ru.cabinet.loading}</p>
          }
        >
          {children}
        </Suspense>
      </main>
    </div>
  );
}
