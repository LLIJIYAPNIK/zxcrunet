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
        <div className="wrap flex h-16 items-center justify-between gap-4 sm:h-[76px]">
          <span className="flex items-center gap-4">
            <Link href="/admin" aria-label={t.title} className="zxc-blood-link no-underline">
              <Wordmark blood />
            </Link>
            <Chip variant="accent">{t.title}</Chip>
          </span>
          <div className="flex items-center gap-4 sm:gap-6">
            <UiThemeSwitcher compact />
            <Link
              href="/app"
              className="zxc-blood-text zxc-blood-link font-display text-[15px] tracking-[0.1em] uppercase no-underline"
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
