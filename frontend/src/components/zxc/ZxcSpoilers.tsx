"use client";

import { useState } from "react";

import { cn } from "@/lib/cn";

type SpoilerSection = {
  label?: string;
  text: string;
  spoiler?: boolean;
};

/** Interactive plot & spoilers block in zxc.guru aesthetic (blurred until clicked). */
export function ZxcSpoilers({ sections }: { sections: readonly SpoilerSection[] }) {
  const [revealed, setRevealed] = useState(false);
  const hasSpoilers = sections.some((s) => s.spoiler);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="zxc-blood-text mb-2 font-display text-sm tracking-[0.12em] uppercase">
            Сюжет и разбор
          </p>
          <h2 className="zxc-blood-display m-0 font-display text-[clamp(2.2rem,4vw,3.8rem)] leading-[0.9] font-light">
            Сюжет и спойлеры
          </h2>
        </div>
        {hasSpoilers && (
          <button
            type="button"
            aria-pressed={revealed}
            onClick={() => setRevealed((v) => !v)}
            className={cn(
              "cursor-pointer px-4 py-2 font-display text-sm tracking-[0.1em] uppercase transition-colors",
              revealed ? "zxc-btn border-accent bg-accent/25 text-[#ff5b62]" : "zxc-btn",
            )}
          >
            {revealed ? "Скрыть спойлеры" : "Показать спойлеры"}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-5">
        {sections.map((section, idx) => {
          const hidden = Boolean(section.spoiler) && !revealed;
          return (
            <div
              key={`${section.label ?? "plot"}-${idx}`}
              className={cn(
                "border border-line bg-[#060304] p-5 sm:p-6",
                section.spoiler && "border-l-2 border-l-accent/70",
              )}
            >
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="zxc-blood-text font-display text-base tracking-[0.08em] uppercase">
                  {section.label || `Фрагмент ${idx + 1}`}
                </span>
                {section.spoiler && (
                  <span className="border border-line-2 px-2 py-0.5 font-mono text-[11px] tracking-[0.1em] text-[#b83238] uppercase">
                    спойлер
                  </span>
                )}
              </div>
              <p
                className={cn(
                  "zxc-body-copy text-[19px] leading-[1.68] transition-[filter,opacity] duration-300",
                  hidden && "pointer-events-none opacity-45 blur-[6px] select-none",
                )}
                aria-hidden={hidden || undefined}
              >
                {section.text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
