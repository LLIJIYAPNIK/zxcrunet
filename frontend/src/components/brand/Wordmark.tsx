import { BRAND } from "@/config/site";
import { cn } from "@/lib/cn";

/** Sharp obsidian-and-crimson horizon mark in zxc.guru aesthetic. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-sm border border-line-2 bg-black shadow-[0_0_16px_-4px_var(--glow)]",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none">
        <path
          d="M5 17a7 7 0 0 1 14 0"
          stroke="var(--accent)"
          strokeWidth="2.2"
          strokeLinecap="square"
        />
      </svg>
    </span>
  );
}

type WordmarkProps = {
  className?: string;
  /** Pure typographic blood-textured Cormorant Unicase wordmark like zxc.guru's header mark. */
  blood?: boolean;
};

/** The zxcrunet label: clean typographic Cormorant Unicase wordmark (or mark + wordmark for showcase). */
export function Wordmark({ className, blood = false }: WordmarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      {!blood && <BrandMark />}
      <span
        className={cn(
          "font-display text-[28px] leading-none font-light tracking-[0.06em]",
          blood && "zxc-blood-display text-[clamp(24px,2.1vw,34px)]",
        )}
      >
        {BRAND}
      </span>
    </span>
  );
}
