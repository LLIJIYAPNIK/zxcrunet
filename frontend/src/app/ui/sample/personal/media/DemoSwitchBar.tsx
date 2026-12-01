import Link from "next/link";

import { cn } from "@/lib/cn";

export function DemoSwitchBar({ active }: { active: "profile" | "title" }) {
  const pill =
    "inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors";
  return (
    <div className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <span className="font-mono text-xs text-muted">
          ДЕМО МЕДИА · обложки, GIF→WebP, MP4, YouTube, аудио и лайтбокс
        </span>
        <nav aria-label="Переключение демо" className="flex flex-wrap items-center gap-2">
          <Link
            href="/ui/sample/personal/media"
            className={cn(
              pill,
              active === "profile"
                ? "border-accent bg-accent text-accent-ink"
                : "border-line-2 text-ink-2 hover:border-ink hover:text-ink",
            )}
          >
            Личная страница
          </Link>
          <Link
            href="/ui/sample/personal/media/title"
            className={cn(
              pill,
              active === "title"
                ? "border-accent bg-accent text-accent-ink"
                : "border-line-2 text-ink-2 hover:border-ink hover:text-ink",
            )}
          >
            Страница тайтла (Dark Souls)
          </Link>
          <Link
            href="/app/catalog"
            className={cn(pill, "border-line-2 text-ink-2 hover:border-accent hover:text-accent")}
          >
            Открыть полки в кабинете →
          </Link>
        </nav>
      </div>
    </div>
  );
}
