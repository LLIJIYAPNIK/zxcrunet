import Link from "next/link";

import { SERVICE_DOMAIN } from "@/config/site";
import { cn } from "@/lib/cn";
import { ru } from "@/i18n/ru";

/** Monochrome zxc.guru-styled preview card on the landing hero. */
export function VCard({ className }: { className?: string }) {
  const d = ru.demo;
  return (
    <Link
      href="/zxc"
      data-ui-theme="zxc"
      className={cn(
        "group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-lg border border-line-2 bg-black/92 p-6 sm:p-8",
        "shadow-[0_0_0_1px_color-mix(in_srgb,var(--accent)_28%,transparent),0_28px_80px_-24px_var(--glow)]",
        "transition-[transform,border-color] duration-300 ease-neon hover:-translate-y-0.5 hover:border-accent",
        className,
      )}
    >
      <img
        src="/zxc/about-art.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-full w-[58%] object-cover object-top opacity-35 grayscale transition-all duration-500 group-hover:scale-[1.03] group-hover:opacity-50 group-hover:grayscale-[0.55]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#000_22%,rgb(0_0_0/75%)_58%,rgb(0_0_0/18%)_100%)]"
      />

      <div className="relative flex items-center justify-between gap-4 border-b border-line pb-4">
        <span className="zxc-blood-text font-display text-xs tracking-[0.14em] uppercase">
          0/13/0 · ZXC STYLE
        </span>
        <span className="inline-flex items-center gap-2 font-mono text-xs text-accent">
          <span className="size-1.5 bg-accent" aria-hidden="true" />
          {d.online}
        </span>
      </div>

      <div className="relative my-6 flex flex-col gap-2">
        <p className="zxc-blood-display font-display text-[clamp(2rem,3vw,2.8rem)] leading-[0.9] font-light tracking-[-0.02em]">
          LLIJIYAPNIK
        </p>
        <p className="zxc-blood-text font-display text-lg tracking-[0.04em]">
          Dark Souls III / Cyberpunk 2077 / Dota 2
        </p>
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="truncate font-mono text-[13px] text-accent">zxc.{SERVICE_DOMAIN}</span>
        <span className="zxc-blood-text inline-flex items-center gap-2 font-display text-sm tracking-[0.1em] uppercase transition-transform group-hover:translate-x-1">
          Открыть витрину <span aria-hidden="true">↗</span>
        </span>
      </div>
    </Link>
  );
}
