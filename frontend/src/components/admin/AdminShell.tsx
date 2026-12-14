import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { Wordmark } from "@/components/brand/Wordmark";
import { UiThemeSwitcher } from "@/components/theme/UiThemeSwitcher";
import { Chip } from "@/components/ui/Chip";
import { ru } from "@/i18n/ru";

import { AdminNav, NavTabs } from "./AdminNav";

const t = ru.admin;

/** Header, section tabs and main of the admin panel; pages stream in under Suspense. */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-bg text-ink">
      <header className="zxc-rule-bottom bg-[var(--ui-header-bg)] backdrop-blur-md">
        <div className="wrap flex h-16 items-center justify-between gap-2 sm:h-[76px] sm:gap-4">
          <span className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link
              href="/admin"
              aria-label={t.title}
              className="zxc-blood-link shrink-0 no-underline"
            >
              <Wordmark blood />
            </Link>
            <Chip variant="accent" className="hidden sm:inline-flex">
              {t.title}
            </Chip>
          </span>
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-6">
            <UiThemeSwitcher compact />
            <Link
              href="/app"
              className="zxc-blood-text zxc-blood-link font-display text-xs tracking-[0.06em] whitespace-nowrap uppercase no-underline sm:text-[15px] sm:tracking-[0.1em]"
            >
              {t.toCabinet}
            </Link>
          </div>
        </div>
        <Suspense fallback={<NavTabs pathname="" />}>
          <AdminNav />
        </Suspense>
      </header>
      <main className="wrap flex-1 py-8 lg:py-12">
        <Suspense fallback={<p className="text-ink-2">{t.loading}</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
