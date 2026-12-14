import Link from "next/link";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/brand/Wordmark";
import { UiThemeSwitcher } from "@/components/theme/UiThemeSwitcher";
import { ru } from "@/i18n/ru";

type AuthShellProps = {
  title: string;
  lead?: string;
  children: ReactNode;
  footer?: ReactNode;
};

/** Centered card for login, registration and password pages. */
export function AuthShell({ title, lead, children, footer }: AuthShellProps) {
  return (
    <main className="wrap flex flex-1 flex-col items-center justify-center bg-bg py-12">
      <div className="flex w-full max-w-[440px] flex-col gap-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" aria-label={ru.auth.toHome} className="w-max no-underline">
            <Wordmark blood />
          </Link>
          <UiThemeSwitcher compact />
        </div>
        <div className="flex flex-col gap-6 rounded-lg border border-line-2 bg-surface p-6 shadow-[var(--ui-card-shadow)] sm:p-8">
          <div className="flex flex-col gap-2">
            <h1 className="zxc-blood-display font-display text-[36px] leading-none font-normal tracking-[-0.02em]">
              {title}
            </h1>
            {lead && <p className="text-ink-2">{lead}</p>}
          </div>
          {children}
        </div>
        {footer && <div className="text-center text-sm text-muted">{footer}</div>}
      </div>
    </main>
  );
}

export function FormMessage({ tone, children }: { tone: "error" | "ok"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={
        tone === "error"
          ? "rounded-md border border-[#e03e4b]/40 bg-[#e03e4b]/10 px-3.5 py-3 text-sm text-[#e03e4b]"
          : "rounded-md border border-[color-mix(in_srgb,var(--accent)_40%,transparent)] bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] px-3.5 py-3 text-sm text-ink"
      }
    >
      {children}
    </p>
  );
}
