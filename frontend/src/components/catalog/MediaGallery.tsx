"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

import { LoopVideo } from "@/components/public/LoopVideo";
import { Icon } from "@/components/ui/Icon";
import { ru } from "@/i18n/ru";
import type { MediaItem } from "@/lib/catalog/catalog";
import { cn } from "@/lib/cn";
import { PROVIDER_NAMES, embedSrc } from "@/lib/embed";

const p = ru.catalog.page;

function itemKey(item: MediaItem, index: number): string {
  if (item.kind === "embed" && item.embed) {
    return `embed-${item.embed.provider}-${item.embed.id}-${index}`;
  }
  return `${item.kind}-${item.media?.id ?? index}-${index}`;
}

function Lightbox({
  items,
  index,
  onClose,
  onChange,
}: {
  items: MediaItem[];
  index: number;
  onClose: () => void;
  onChange: (next: number) => void;
}) {
  const total = items.length;
  const item = items[index];
  const prev = useCallback(() => onChange((index - 1 + total) % total), [index, total, onChange]);
  const next = useCallback(() => onChange((index + 1) % total), [index, total, onChange]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft" && total > 1) prev();
      else if (event.key === "ArrowRight" && total > 1) next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, prev, next, total]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.caption || p.screenshots}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-sm sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mb-3 flex w-full max-w-6xl items-center justify-between gap-4 text-sm text-white/80">
        <span className="font-mono">
          {index + 1} / {total}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={p.lightboxClose}
          className="grid size-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white/40 hover:bg-white/20"
        >
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="relative flex max-h-[80vh] w-full max-w-6xl flex-1 items-center justify-center">
        {total > 1 && (
          <button
            type="button"
            onClick={prev}
            aria-label={p.lightboxPrev}
            className="absolute left-0 z-10 grid size-11 -translate-x-1 place-items-center rounded-full border border-white/20 bg-black/60 text-white transition-colors hover:border-white/50 hover:bg-black/80 sm:left-2"
          >
            <Icon name="arrow" size={18} className="rotate-180" />
          </button>
        )}

        <div className="flex max-h-[80vh] max-w-full items-center justify-center overflow-hidden">
          {item.kind === "image" && item.media && (
            // Plain <img> renders native dimensions cleanly inside the flex lightbox.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.media.url}
              alt={item.caption || ""}
              className="max-h-[78vh] max-w-[90vw] rounded-lg object-contain"
            />
          )}
          {item.kind === "video" && item.media && (
            <video
              key={item.media.url}
              src={item.media.url}
              poster={item.poster?.url}
              controls
              autoPlay
              playsInline
              className="max-h-[78vh] max-w-[90vw] rounded-lg bg-black"
            />
          )}
          {item.kind === "embed" && item.embed && (
            <div className="aspect-video w-[min(90vw,1080px)] overflow-hidden rounded-lg bg-black">
              <iframe
                key={`${item.embed.provider}-${item.embed.id}`}
                src={embedSrc(item.embed)}
                title={item.caption || PROVIDER_NAMES[item.embed.provider]}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="size-full border-0"
              />
            </div>
          )}
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={next}
            aria-label={p.lightboxNext}
            className="absolute right-0 z-10 grid size-11 translate-x-1 place-items-center rounded-full border border-white/20 bg-black/60 text-white transition-colors hover:border-white/50 hover:bg-black/80 sm:right-2"
          >
            <Icon name="arrow" size={18} />
          </button>
        )}
      </div>

      {item.caption && (
        <p className="mt-3 max-w-2xl text-center text-[15px] text-white/90">{item.caption}</p>
      )}
    </div>
  );
}

/**
 * Interactive gallery for images (including animated WebP/GIF), MP4/WebM clips and video embeds.
 * Clicking any visual tile opens a full-screen lightbox with keyboard navigation.
 */
export function MediaGallery({
  items,
  variant = "title",
}: {
  items: MediaItem[];
  variant?: "title" | "post";
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  if (!items.length) return null;

  const isPost = variant === "post";
  const single = items.length === 1;

  return (
    <>
      <div
        className={cn(
          isPost
            ? single
              ? "grid grid-cols-1"
              : "grid grid-cols-2 gap-2"
            : single
              ? "grid grid-cols-1"
              : "grid auto-rows-[160px] grid-cols-2 gap-1.5 @3xl:auto-rows-[230px] @3xl:grid-cols-4",
        )}
      >
        {items.map((item, i) => {
          const span =
            isPost || single
              ? item.kind === "embed" && !single
                ? "col-span-2 aspect-video"
                : single
                  ? "aspect-video max-h-[480px]"
                  : "aspect-[16/10]"
              : item.kind === "embed"
                ? "col-span-2 row-span-1 @3xl:row-span-2"
                : i % 6 === 0 && items.length >= 3
                  ? "col-span-2 row-span-2"
                  : i % 6 === 3 && items.length >= 5
                    ? "col-span-2"
                    : "";

          if (item.kind === "embed" && item.embed) {
            return (
              <figure
                key={itemKey(item, i)}
                className={cn(
                  "group/m relative overflow-hidden rounded-md border border-line bg-black",
                  span,
                )}
              >
                <iframe
                  src={embedSrc(item.embed)}
                  title={item.caption || PROVIDER_NAMES[item.embed.provider]}
                  loading="lazy"
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="absolute inset-0 size-full border-0"
                />
                <button
                  type="button"
                  onClick={() => setOpenIndex(i)}
                  aria-label={p.openFullscreen}
                  className="absolute top-2.5 right-2.5 z-10 grid size-8 place-items-center rounded-full border border-white/25 bg-black/65 text-white opacity-0 transition-opacity group-hover/m:opacity-100 focus-visible:opacity-100"
                >
                  <Icon name="external" size={14} />
                </button>
                {item.caption && (
                  <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pt-6 pb-2 text-xs text-white">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          if (item.kind === "video" && item.media) {
            return (
              <button
                key={itemKey(item, i)}
                type="button"
                onClick={() => setOpenIndex(i)}
                aria-label={item.caption || p.openFullscreen}
                className={cn(
                  "group/m relative block w-full overflow-hidden rounded-md border border-line bg-black text-left focus-visible:outline-2 focus-visible:outline-accent",
                  span,
                )}
              >
                {item.mode === "loop" ? (
                  <LoopVideo
                    src={item.media.url}
                    poster={item.poster?.url}
                    label={item.caption || ""}
                    className="absolute inset-0 size-full object-cover"
                  />
                ) : item.poster ? (
                  <Image
                    src={item.poster.url}
                    alt={item.caption || ""}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    unoptimized
                    className="object-cover transition-transform duration-500 ease-neon group-hover/m:scale-[1.03]"
                  />
                ) : (
                  <video
                    src={item.media.url}
                    muted
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                    className="absolute inset-0 size-full object-cover"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 grid place-items-center bg-black/20 transition-colors group-hover/m:bg-black/35"
                >
                  <span className="grid size-12 place-items-center rounded-full border border-white/30 bg-black/65 text-white shadow-lg transition-transform group-hover/m:scale-105">
                    <Icon name="play" size={18} className="ml-0.5" />
                  </span>
                </span>
                {item.caption && (
                  <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-3 pt-6 pb-2 text-xs text-white">
                    {item.caption}
                  </span>
                )}
              </button>
            );
          }

          if (item.kind === "image" && item.media) {
            return (
              <button
                key={itemKey(item, i)}
                type="button"
                onClick={() => setOpenIndex(i)}
                aria-label={item.caption || p.openFullscreen}
                className={cn(
                  "group/m relative block w-full overflow-hidden rounded-md border border-line bg-raised text-left focus-visible:outline-2 focus-visible:outline-accent",
                  span,
                )}
              >
                <Image
                  src={item.media.url}
                  alt={item.caption || ""}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  unoptimized
                  className="object-cover transition-transform duration-500 ease-neon group-hover/m:scale-[1.03]"
                />
                {item.caption && (
                  <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-3 pt-6 pb-2 text-xs text-white">
                    {item.caption}
                  </span>
                )}
              </button>
            );
          }

          return null;
        })}
      </div>

      {openIndex !== null && (
        <Lightbox
          items={items}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onChange={setOpenIndex}
        />
      )}
    </>
  );
}
