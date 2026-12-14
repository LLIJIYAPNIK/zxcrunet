"use client";

import { cn } from "@/lib/cn";

import { useUiTheme, type UiTheme } from "./UiThemeProvider";

type Option = {
  id: UiTheme;
  label: string;
  short: string;
  title: string;
};

const OPTIONS: readonly Option[] = [
  { id: "dark", label: "Тёмная", short: "Тёмная", title: "Спокойная тёмная тема для работы" },
  { id: "light", label: "Светлая", short: "Светлая", title: "Светлая тема для работы" },
  { id: "zxc", label: "ZXC", short: "ZXC", title: "Фирменная демо-тема ZXC" },
];

function ThemeGlyph({ id }: { id: UiTheme }) {
  if (id === "dark") {
    return (
      <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M12.9 10.2A5.5 5.5 0 0 1 5.8 3.1a5.5 5.5 0 1 0 7.1 7.1Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === "light") {
    return (
      <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" aria-hidden="true">
      <path d="M8 2.2 13.4 8 8 13.8 2.6 8 8 2.2Z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** 3-mode platform theme switcher (Тёмная / Светлая / ZXC). */
export function UiThemeSwitcher({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const { theme, setTheme } = useUiTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Тема интерфейса"
      className={cn(
        "inline-flex shrink-0 items-center rounded-btn border border-line-2 bg-surface/90 p-0.5",
        className,
      )}
    >
      {OPTIONS.map((opt) => {
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={opt.label}
            title={opt.title}
            onClick={() => setTheme(opt.id)}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[calc(var(--radius-btn)-2px)] px-2 text-xs font-medium tracking-[0.04em] transition-colors",
              active
                ? "bg-raised text-accent shadow-[inset_0_0_0_1px_var(--line-2)]"
                : "text-muted hover:text-ink",
              opt.id === "zxc" && "uppercase",
            )}
          >
            <ThemeGlyph id={opt.id} />
            <span className={cn(compact ? "hidden md:inline" : "hidden sm:inline")}>
              {opt.short}
            </span>
          </button>
        );
      })}
    </div>
  );
}
