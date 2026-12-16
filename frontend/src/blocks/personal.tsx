/**
 * Renders of the personal blocks (reference «Профиль · личное»). Blocks keep presentation;
 * the content comes from `ctx.catalog`. Pure components: server and editor preview alike.
 */
import Image from "next/image";
import type { ReactNode } from "react";

import { MediaGallery } from "@/components/catalog/MediaGallery";
import { CoverArt, Segments, Thumb, TitleCard } from "@/components/catalog/pieces";
import { ShelfBrowser } from "@/components/catalog/ShelfBrowser";
import { SoundtrackPlayer, type SoundtrackTrack } from "@/components/catalog/SoundtrackPlayer";
import { Pattern } from "@/components/public/Pattern";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/cn";
import {
  KIND_PATH,
  favoriteCharacters,
  finishedByMonth,
  formatDate,
  genreCounts,
  initials,
  nowPlaying,
  progressText,
  progressValue,
  sortTitles,
  statusText,
  titleHref,
  works,
  yearsText,
  type CatalogIndex,
  type MediaItem,
  type Title,
} from "@/lib/catalog/catalog";
import { ru } from "@/i18n/ru";

import type { AnyBlock } from "./schemas";
import {
  CARD,
  CWRAP,
  Cover,
  LIFT,
  SectionHead,
  SmartLink,
  accentLink,
  externalProps,
  type BlockProps as Props,
} from "./ui";

const c = ru.catalog;
const SECTION = "scroll-mt-20 pt-16 pb-6 @3xl:pt-24";

/** Shelf content of a kind: works that are on the shelf. */
function shelfOf(index: CatalogIndex, kind: Title["kind"]): Title[] {
  return works(index.ofKind(kind)).filter((t) => t.entry);
}

/** Shown in the editor preview only, where an empty block would just vanish. */
function EmptyHint({ id, label }: { id: string; label: string }) {
  return (
    <section id={id} className={cn(CWRAP, "py-8")} data-empty-hint>
      <p className="rounded-lg border border-dashed border-line-2 p-6 text-ink-2">
        <b className="font-medium text-ink">{label}.</b> {c.blocks.emptyShelf}
      </p>
    </section>
  );
}

function TitleAnchor({
  title,
  basePath = "",
  className,
  children,
}: {
  title: Title;
  basePath?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={titleHref(title, basePath)} className={className}>
      {children}
    </a>
  );
}

// --- profile ---------------------------------------------------------------------------

function Profile({ id, settings: s, ctx }: Props<"profile">) {
  if (s.layout === "zxc") {
    const leftArt = s.art_left ?? s.cover;
    const rightArt = s.art_right ?? s.cover;
    return (
      <header
        id={id}
        className="relative isolate grid min-h-[520px] grid-cols-1 overflow-hidden border-b border-line bg-black @3xl:min-h-[min(86svh,980px)] @3xl:grid-cols-2"
      >
        {leftArt && (
          <div className="pointer-events-none absolute top-0 left-[-6%] -z-20 h-full w-[56%] @max-3xl:top-[6%] @max-3xl:left-[-18%] @max-3xl:h-auto @max-3xl:w-[78cqi] @max-3xl:aspect-square">
            <Image
              src={leftArt.url}
              alt=""
              fill
              unoptimized
              sizes="56vw"
              className="object-cover object-center opacity-85"
            />
          </div>
        )}
        {rightArt && (
          <div
            className={cn(
              "pointer-events-none absolute top-0 right-[-6%] -z-20 h-full w-[56%] @max-3xl:top-[10%] @max-3xl:right-[-18%] @max-3xl:h-auto @max-3xl:w-[78cqi] @max-3xl:aspect-square",
              s.mirror_right && "-scale-x-100",
            )}
          >
            <Image
              src={rightArt.url}
              alt=""
              fill
              unoptimized
              sizes="56vw"
              className="object-cover object-center opacity-85"
            />
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#000_0%,rgb(0_0_0/78%)_38%,rgb(0_0_0/18%)_74%,rgb(0_0_0/42%)_100%)] @max-3xl:bg-[linear-gradient(180deg,rgb(0_0_0/42%)_0%,#000_56%,#000_100%)]"
        />

        {s.index_text && (
          <p className="zxc-blood-display pointer-events-none absolute top-[10%] left-4 m-0 font-display text-[clamp(18px,2.1cqi,36px)] tracking-[0.05em] @3xl:left-10 @7xl:left-20">
            {s.index_text}
          </p>
        )}

        <div
          data-enter
          className={cn(
            CWRAP,
            "col-span-full flex flex-col justify-end py-20 pt-28 @3xl:col-span-1 @3xl:justify-center @3xl:py-28",
          )}
        >
          {s.eyebrow && (
            <p className="zxc-blood-text mb-4 font-display text-[clamp(13px,1.2cqi,20px)] tracking-[0.12em] uppercase">
              {s.eyebrow}
            </p>
          )}
          <h1 className="zxc-blood-display m-0 font-display text-[clamp(44px,8cqi,148px)] leading-[0.84] font-light tracking-[-0.025em] whitespace-pre-line">
            {s.title}
          </h1>
          {s.role_line && (
            <p className="zxc-blood-text mt-6 font-display text-[clamp(18px,2cqi,34px)] tracking-[0.04em]">
              {s.role_line}
            </p>
          )}
          {s.lead && (
            <p className="mt-4 max-w-[36em] font-editorial text-[19px] leading-[1.6] whitespace-pre-line text-ink-2">
              {s.lead}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-6">
            {s.cta?.label && (
              <SmartLink
                link={s.cta}
                className="zxc-blood-text zxc-blood-link zxc-rule-bottom inline-flex items-center gap-3 pb-1 font-display text-[clamp(15px,1.3cqi,22px)] tracking-[0.08em] uppercase"
              />
            )}
            {s.mood && (
              <span className="inline-flex h-9 items-center gap-2 border border-line-2 bg-black/80 px-3.5 font-mono text-xs tracking-[0.08em] text-accent uppercase">
                <i className="size-1.5 bg-accent" aria-hidden="true" />
                {s.mood}
              </span>
            )}
          </div>
        </div>

        {s.side_note && (
          <p
            aria-hidden="true"
            className="zxc-blood-text pointer-events-none absolute right-4 bottom-6 m-0 hidden font-display text-xs tracking-[0.16em] uppercase [writing-mode:vertical-rl] @3xl:block @7xl:right-8"
          >
            {s.side_note}
          </p>
        )}
      </header>
    );
  }

  return (
    <header id={id}>
      <div className="relative h-[180px] overflow-hidden bg-raised @3xl:h-[300px]">
        {s.cover ? (
          <Cover media={s.cover} sizes="100vw" className="object-[50%_40%]" />
        ) : (
          <Pattern pattern={s.pattern ?? "glow"} fade="top" />
        )}
      </div>
      <div className={CWRAP}>
        <div
          className="relative flex flex-col items-start gap-5 @3xl:flex-row @3xl:gap-8"
          data-enter
        >
          <span className="-mt-14 size-28 shrink-0 rounded-full border-2 border-accent bg-bg p-1 shadow-[0_0_28px_var(--glow)] @3xl:-mt-[72px] @3xl:size-[156px] @3xl:p-[5px]">
            {s.avatar ? (
              <span className="relative block size-full overflow-hidden rounded-full">
                <Cover media={s.avatar} sizes="156px" />
              </span>
            ) : (
              <span className="grid size-full place-items-center rounded-full bg-raised font-display text-[28px] font-medium text-accent @3xl:text-[40px]">
                {initials(ctx.siteTitle)}
              </span>
            )}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-3 @3xl:pt-7">
            <h1 className="font-display text-ch2xl font-medium">{s.title}</h1>
            {s.lead && (
              <p className="max-w-[40em] text-[17px] whitespace-pre-line text-ink-2">{s.lead}</p>
            )}
          </div>
          {s.mood && (
            <span className="inline-flex h-10 items-center gap-2.5 rounded-full border border-line-2 px-4 text-sm font-medium whitespace-nowrap @3xl:mt-8">
              <i className="size-2 rounded-full bg-accent" aria-hidden="true" />
              {s.mood}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

// --- now -------------------------------------------------------------------------------

const TONES = ["accent", "second", "ink"] as const;

function Now({ id, settings: s, ctx }: Props<"now">) {
  const items = nowPlaying(ctx.catalog.catalog, s.kinds, s.limit);
  if (!items.length) return ctx.preview ? <EmptyHint id={id} label={c.blocks.now} /> : null;
  return (
    <section id={id} aria-label={s.label || c.blocks.now} className={cn(CWRAP, "pt-10 @3xl:pt-14")}>
      {s.label && <span className="label mb-4 block">{s.label}</span>}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-3 @3xl:gap-6">
        {items.map((t, i) => {
          const value = progressValue(t);
          return (
            <TitleAnchor
              key={t.id}
              title={t}
              basePath={ctx.basePath}
              className={cn(CARD, LIFT, "flex items-center gap-4 p-5 @lg:p-6")}
            >
              {t.cover && <Thumb title={t} className="h-[76px] w-[56px]" />}
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className={cn("label", i === 0 && "text-accent")}>
                  {statusText(t.kind, "active")}
                </span>
                <b className="truncate font-display text-lg leading-snug font-medium">{t.name}</b>
                <ProgressBar
                  value={value ?? (t.kind === "game" ? 0.5 : 0)}
                  tone={TONES[i % TONES.length]}
                  label={progressText(t) || t.name}
                  className="mt-1"
                />
                {progressText(t) && <span className="label">{progressText(t)}</span>}
              </span>
            </TitleAnchor>
          );
        })}
      </div>
    </section>
  );
}

// --- shelf -----------------------------------------------------------------------------

function ShelfHead({ s, kindTitle }: { s: Props<"shelf">["settings"]; kindTitle: string }) {
  return (
    <SectionHead
      label={s.label}
      title={s.title || kindTitle}
      aside={s.all_link ? <SmartLink link={s.all_link} className={accentLink} /> : undefined}
    />
  );
}

function Bento({
  items,
  index,
  basePath = "",
}: {
  items: Title[];
  index: CatalogIndex;
  basePath?: string;
}) {
  // The biggest series first, as a tall card with its parts; then what is in progress.
  const seriesIds = [...new Set(items.map((t) => t.series_id).filter(Boolean))] as string[];
  const series = seriesIds
    .map((sid) => index.get(sid))
    .filter((t): t is Title => !!t)
    .sort((a, b) => index.parts(b).length - index.parts(a).length)[0];
  const parts = series ? index.parts(series) : [];
  const active = items.find((t) => t.entry?.status === "active" && t.series_id !== series?.id);
  const rest = items.filter((t) => t !== active && (!series || t.series_id !== series.id));
  const hours = items.reduce((sum, t) => sum + (t.entry?.hours ?? 0), 0);
  const genres = genreCounts(items).slice(0, 3);
  const cell = cn(CARD, "relative flex flex-col gap-1.5 overflow-hidden p-6");

  return (
    <div className="grid auto-rows-[minmax(176px,auto)] grid-cols-2 gap-4 @4xl:grid-cols-4 @4xl:gap-6">
      {series && (
        <TitleAnchor
          title={series}
          basePath={basePath}
          className={cn(cell, LIFT, "col-span-2 row-span-2 min-h-[376px]")}
        >
          <span className="relative -mx-6 -mt-6 mb-4 min-h-[180px] flex-1 overflow-hidden">
            <CoverArt title={series} bare sizes="(min-width: 1024px) 50vw, 100vw" />
          </span>
          <span className="label">
            {c.shelf.series} · {c.shelf.parts.replace("{n}", String(parts.length))}
          </span>
          <b className="font-display text-[32px] leading-tight font-medium tracking-[-0.02em]">
            {series.name}
          </b>
          <span className="mt-2 flex flex-wrap gap-2">
            {parts.map((p) => (
              <Chip key={p.id} variant={p.entry?.status === "done" ? "fill" : "default"}>
                {[p.part_label, p.year].filter(Boolean).join(" · ") || p.name}
              </Chip>
            ))}
          </span>
        </TitleAnchor>
      )}
      {active && (
        <TitleAnchor
          title={active}
          basePath={basePath}
          className={cn(cell, LIFT, "group/b col-span-2")}
        >
          {active.cover && (
            <>
              <CoverArt
                title={active}
                bare
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="transition-transform duration-500 ease-neon group-hover/b:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/75 to-bg/25"
              />
            </>
          )}
          <span className="label relative z-[1] text-accent">
            {statusText(active.kind, "active")}
          </span>
          <b className="relative z-[1] font-display text-xl leading-tight font-medium">
            {active.name}
          </b>
          {progressText(active) && (
            <span className={cn("relative z-[1]", active.cover ? "text-ink-2" : "text-muted")}>
              {progressText(active)}
            </span>
          )}
          <ProgressBar
            value={progressValue(active) ?? 0.5}
            label={progressText(active) || active.name}
            className="relative z-[1] mt-auto"
          />
        </TitleAnchor>
      )}
      {rest.slice(0, 4).map((t) => (
        <TitleAnchor key={t.id} title={t} basePath={basePath} className={cn(cell, LIFT, "group/b")}>
          {t.cover && (
            <>
              <CoverArt
                title={t}
                bare
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="transition-transform duration-500 ease-neon group-hover/b:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/70 to-bg/20"
              />
            </>
          )}
          <b className="relative z-[1] font-display text-xl leading-tight font-medium">{t.name}</b>
          <span className={cn("relative z-[1] mt-auto", t.cover ? "text-ink-2" : "text-muted")}>
            {t.genres[0] ?? yearsText(t)}
          </span>
        </TitleAnchor>
      ))}
      {hours > 0 && (
        <div className={cell}>
          <span className="label">{c.shelf.forYear}</span>
          <span className="mt-auto font-display text-[44px] leading-none font-medium tracking-[-0.03em]">
            {hours}
            <small className="text-xl text-muted"> {c.shelf.hoursUnit}</small>
          </span>
        </div>
      )}
      {genres.length > 1 && (
        <div className={cn(cell, "col-span-2")}>
          <span className="label">{c.shelf.genres}</span>
          <span className="mt-auto mb-3 flex h-2.5 gap-[3px] overflow-hidden rounded-full">
            {genres.map((g, i) => (
              <i
                key={g.genre}
                style={{ flex: g.count }}
                className={["bg-accent", "bg-ink-2", "bg-muted"][i]}
              />
            ))}
          </span>
          <span className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2">
            {genres.map((g, i) => (
              <span key={g.genre} className="flex items-center gap-2">
                <i
                  className={cn("size-2 rounded-full", ["bg-accent", "bg-ink-2", "bg-muted"][i])}
                />
                {g.genre} · {g.count}
              </span>
            ))}
          </span>
        </div>
      )}
    </div>
  );
}

/** The thinnest spine still fits a 13px vertical line of text with some air around it. */
export const SPINE_MIN_WIDTH = 40;

/** Deterministic height and width for a spine, from the title id. */
export function spineSize(t: Title): { height: number; width: number } {
  let hash = 0;
  for (const ch of t.id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  // `>>>`, not `>>`: a signed shift made big hashes negative and spines too thin to read.
  return { height: 220 + (hash % 80), width: SPINE_MIN_WIDTH + ((hash >>> 8) % 26) };
}

function Spines({ items, basePath = "" }: { items: Title[]; basePath?: string }) {
  return (
    <div className="flex h-[300px] items-end gap-1.5 overflow-x-auto border-b-[3px] border-line-2">
      {items.map((t) => {
        const size = spineSize(t);
        return (
          <TitleAnchor
            key={t.id}
            title={t}
            basePath={basePath}
            className={cn(
              "flex shrink-0 items-center justify-center rounded-t-[4px] border border-b-0 border-line bg-raised transition-transform duration-200 ease-neon hover:-translate-y-1.5",
              t.entry?.favorite && "border-t-4 border-t-accent",
              t.entry?.status === "active" && "border-t-4 border-t-second",
            )}
          >
            <span
              title={t.name}
              style={{ height: size.height, width: size.width }}
              className="flex items-center justify-center overflow-hidden"
            >
              <span className="max-h-full rotate-180 truncate py-3 text-[13px] font-medium text-ink-2 [writing-mode:vertical-rl]">
                {t.name}
              </span>
            </span>
          </TitleAnchor>
        );
      })}
    </div>
  );
}

function Tickets({ items, basePath = "" }: { items: Title[]; basePath?: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-2 @3xl:gap-6">
      {items.map((t) => {
        const place = t.entry?.details.place ?? "";
        return (
          <TitleAnchor
            key={t.id}
            title={t}
            basePath={basePath}
            className="group/tk grid min-h-[168px] grid-cols-[minmax(0,1fr)_96px] overflow-hidden rounded-lg border border-line bg-surface transition-[transform,border-color] duration-200 ease-neon hover:-translate-y-0.5 hover:border-line-2 @lg:grid-cols-[minmax(0,1fr)_120px]"
          >
            <span
              className={cn(
                "flex min-w-0 items-stretch border-l-4",
                t.entry?.favorite ? "border-l-accent" : "border-l-line-2",
              )}
            >
              {t.cover && (
                <span className="relative w-20 shrink-0 overflow-hidden bg-raised @lg:w-28">
                  <CoverArt
                    title={t}
                    bare
                    sizes="112px"
                    className="transition-transform duration-500 ease-neon group-hover/tk:scale-[1.04]"
                  />
                </span>
              )}
              <span className="flex min-w-0 flex-1 flex-col gap-1.5 p-5 @lg:p-6">
                <span className="label">
                  {place || statusText(t.kind, t.entry?.status ?? "done")}
                </span>
                <b className="font-display text-[22px] leading-tight font-medium">{t.name}</b>
                <span className="text-muted">
                  {[t.creator, yearsText(t)].filter(Boolean).join(" · ")}
                </span>
              </span>
            </span>
            <span className="relative flex flex-col items-center justify-center gap-1 border-l border-dashed border-line-2 before:absolute before:-top-[9px] before:-left-[9px] before:size-4 before:rounded-full before:bg-bg after:absolute after:-bottom-[9px] after:-left-[9px] after:size-4 after:rounded-full after:bg-bg">
              <span className="label">{c.shelf.score}</span>
              <span className="font-display text-[34px] leading-none font-medium tracking-[-0.03em]">
                {t.entry?.rating ?? "—"}
              </span>
            </span>
          </TitleAnchor>
        );
      })}
    </div>
  );
}

function Tracker({ items, basePath = "" }: { items: Title[]; basePath?: string }) {
  return (
    <div className="flex flex-col gap-4">
      {items.map((t) => {
        const total = t.entry?.progress_total ?? 0;
        const done = t.entry?.progress ?? (t.entry?.status === "done" ? total : 0);
        return (
          <TitleAnchor
            key={t.id}
            title={t}
            basePath={basePath}
            className={cn(CARD, LIFT, "flex items-center gap-4 p-5 @lg:p-6")}
          >
            {t.cover && <Thumb title={t} className="h-[76px] w-[54px]" />}
            <span className="flex min-w-0 flex-1 flex-col gap-3">
              <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <b className="font-display text-xl leading-snug font-medium">{t.name}</b>
                <span className="label">
                  {[yearsText(t), progressText(t)].filter(Boolean).join(" · ")}
                </span>
              </span>
              {total > 0 && (
                <Segments total={total} done={done} current={t.entry?.status === "active"} />
              )}
            </span>
          </TitleAnchor>
        );
      })}
    </div>
  );
}

function ZxcShelf({ items, basePath = "" }: { items: Title[]; basePath?: string }) {
  return (
    <div className="grid grid-cols-1 items-start gap-x-[6%] gap-y-14 @3xl:grid-cols-2 @3xl:gap-y-20">
      {items.map((t, idx) => {
        const offset = idx % 2 === 1;
        const aspect = idx === 0 ? "aspect-[1.06]" : offset ? "aspect-[1.18]" : "aspect-[1.22]";
        const metric =
          t.kind === "game" && t.entry?.hours
            ? `${t.entry.hours.toLocaleString("ru-RU")} ч`
            : progressText(t) || yearsText(t);
        const rating = t.entry?.rating ? `${t.entry.rating} / 10` : "";
        const status = t.entry ? statusText(t.kind, t.entry.status) : "";

        return (
          <article key={t.id} className={cn("group flex min-w-0 flex-col", offset && "@3xl:mt-16")}>
            <TitleAnchor
              title={t}
              basePath={basePath}
              className="block w-full text-left no-underline"
            >
              <div className={cn("zxc-art-frame w-full border border-line", aspect)}>
                <CoverArt title={t} bare sizes="(min-width: 1024px) 46vw, 100vw" />
                {rating && (
                  <span className="absolute top-3.5 right-3.5 z-10 border border-line-2 bg-black/85 px-2.5 py-1 font-mono text-xs tracking-[0.08em] text-accent">
                    {rating}
                  </span>
                )}
                {status && (
                  <span className="absolute bottom-3.5 left-3.5 z-10 border border-line bg-black/80 px-2.5 py-1 font-display text-xs tracking-[0.12em] text-accent uppercase">
                    {status}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 font-display text-sm tracking-[0.06em] uppercase">
                <span className="zxc-blood-text">
                  {[t.creator, yearsText(t)].filter(Boolean).join(" · ")}
                </span>
                {metric && <span className="font-mono text-xs text-accent/90">{metric}</span>}
              </div>

              <h3 className="zxc-blood-display zxc-blood-link mt-2.5 font-display text-[clamp(1.9rem,3.6cqi,3.6rem)] leading-[0.94] font-light break-words">
                {t.name}
              </h3>
            </TitleAnchor>

            {t.description && (
              <p className="mt-3 max-w-[34em] font-editorial text-[19px] leading-[1.6] text-ink-2">
                {t.description}
              </p>
            )}

            {t.genres.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-y-1 font-display text-xs tracking-[0.1em] uppercase">
                {t.genres.map((g, gi) => (
                  <span key={g} className="inline-flex items-center">
                    <span className="zxc-blood-text opacity-85">{g}</span>
                    {gi < t.genres.length - 1 && (
                      <span aria-hidden="true" className="mx-2 text-accent/55">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-4 border-t border-line/70 pt-3.5">
              <TitleAnchor
                title={t}
                basePath={basePath}
                className="zxc-blood-text zxc-blood-link zxc-rule-bottom inline-flex items-center gap-2 pb-1 font-display text-base tracking-[0.08em] uppercase"
              >
                Читать отзыв автора
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </TitleAnchor>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function titleMetric(t: Title): string {
  if (t.kind === "game" && t.entry?.hours) {
    return `${t.entry.hours.toLocaleString("ru-RU")} ч`;
  }
  return progressText(t) || yearsText(t);
}

function MagazineShelf({ items, basePath = "" }: { items: Title[]; basePath?: string }) {
  const [lead, ...rest] = items;
  if (!lead) return null;
  const leadRating = lead.entry?.rating ? `${lead.entry.rating} / 10` : "";
  const leadStatus = lead.entry ? statusText(lead.kind, lead.entry.status) : "";
  const leadMetric = titleMetric(lead);
  const restGrid =
    rest.length <= 2
      ? "grid-cols-1 @2xl:grid-cols-2"
      : rest.length === 3
        ? "grid-cols-1 @2xl:grid-cols-2 @4xl:grid-cols-3"
        : "grid-cols-2 @3xl:grid-cols-2 @5xl:grid-cols-4";

  return (
    <div className="flex flex-col gap-6 @3xl:gap-8">
      <article className="group grid grid-cols-1 overflow-hidden rounded-lg border border-line bg-surface @4xl:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
        <TitleAnchor
          title={lead}
          basePath={basePath}
          className="zxc-art-frame relative block aspect-[16/10] w-full overflow-hidden bg-raised no-underline @4xl:aspect-auto @4xl:min-h-[380px]"
        >
          <CoverArt title={lead} bare sizes="(min-width: 1024px) 52vw, 100vw" />
          <span className="absolute top-3.5 left-3.5 z-10 border border-line bg-black/80 px-2.5 py-1 font-mono text-xs tracking-[0.14em] text-accent">
            01
          </span>
          {leadRating && (
            <span className="absolute top-3.5 right-3.5 z-10 border border-line-2 bg-black/85 px-2.5 py-1 font-mono text-xs tracking-[0.08em] text-accent">
              {leadRating}
            </span>
          )}
          {leadStatus && (
            <span className="absolute bottom-3.5 left-3.5 z-10 border border-line bg-black/80 px-2.5 py-1 font-display text-xs tracking-[0.12em] text-accent uppercase">
              {leadStatus}
            </span>
          )}
        </TitleAnchor>

        <div className="flex min-w-0 flex-col justify-between gap-5 p-6 @3xl:p-9">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 font-display text-xs tracking-[0.1em] uppercase">
              <span className="text-muted">
                {[lead.creator, yearsText(lead)].filter(Boolean).join(" · ")}
              </span>
              {leadMetric && <span className="font-mono text-xs text-accent">{leadMetric}</span>}
            </div>

            <TitleAnchor title={lead} basePath={basePath} className="block no-underline">
              <h3 className="font-display text-[clamp(2rem,3.6cqi,3.4rem)] leading-[0.94] font-light break-words transition-opacity group-hover:opacity-90">
                {lead.name}
              </h3>
            </TitleAnchor>

            {lead.description && (
              <p className="max-w-[34em] font-editorial text-[19px] leading-[1.6] text-ink-2">
                {lead.description}
              </p>
            )}

            {lead.genres.length > 0 && (
              <div className="mt-1 flex flex-wrap items-center gap-y-1 font-display text-xs tracking-[0.1em] text-muted uppercase">
                {lead.genres.map((g, gi) => (
                  <span key={g} className="inline-flex items-center">
                    <span>{g}</span>
                    {gi < lead.genres.length - 1 && (
                      <span aria-hidden="true" className="mx-2 text-accent/55">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-line pt-4">
            <TitleAnchor
              title={lead}
              basePath={basePath}
              className="zxc-rule-bottom inline-flex items-center gap-2 pb-1 font-display text-base tracking-[0.08em] text-accent uppercase no-underline"
            >
              Читать отзыв автора
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </TitleAnchor>
          </div>
        </div>
      </article>

      {rest.length > 0 && (
        <div className={cn("grid gap-4 @3xl:gap-6", restGrid)}>
          {rest.map((t, idx) => {
            const rating = t.entry?.rating ? `${t.entry.rating} / 10` : "";
            const status = t.entry ? statusText(t.kind, t.entry.status) : "";
            return (
              <article
                key={t.id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-line-2"
              >
                <TitleAnchor
                  title={t}
                  basePath={basePath}
                  className="zxc-art-frame relative block aspect-[3/4] w-full overflow-hidden bg-raised no-underline"
                >
                  <CoverArt title={t} bare sizes="(min-width: 1024px) 24vw, 50vw" />
                  <span className="absolute top-3 left-3 z-10 border border-line bg-black/80 px-2 py-0.5 font-mono text-[11px] tracking-[0.12em] text-accent">
                    {String(idx + 2).padStart(2, "0")}
                  </span>
                  {rating && (
                    <span className="absolute top-3 right-3 z-10 border border-line-2 bg-black/85 px-2 py-0.5 font-mono text-[11px] text-accent">
                      {rating}
                    </span>
                  )}
                  {status && (
                    <span className="absolute bottom-3 left-3 z-10 border border-line bg-black/80 px-2 py-0.5 font-display text-[11px] tracking-[0.1em] text-accent uppercase">
                      {status}
                    </span>
                  )}
                </TitleAnchor>

                <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 @3xl:p-5">
                  <span className="truncate font-display text-xs tracking-[0.08em] text-muted uppercase">
                    {[t.creator, yearsText(t)].filter(Boolean).join(" · ")}
                  </span>
                  <TitleAnchor title={t} basePath={basePath} className="block no-underline">
                    <h3 className="font-display text-[clamp(1.3rem,1.9cqi,1.75rem)] leading-[1.02] font-light break-words">
                      {t.name}
                    </h3>
                  </TitleAnchor>
                  {t.description && (
                    <p className="line-clamp-3 font-editorial text-[16px] leading-[1.55] text-ink-2">
                      {t.description}
                    </p>
                  )}
                  <div className="mt-auto border-t border-line/70 pt-3">
                    <TitleAnchor
                      title={t}
                      basePath={basePath}
                      className="inline-flex items-center gap-1.5 font-display text-xs tracking-[0.1em] text-accent uppercase no-underline"
                    >
                      Разбор
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        ↗
                      </span>
                    </TitleAnchor>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StripShelf({ items, basePath = "" }: { items: Title[]; basePath?: string }) {
  return (
    <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-2 @3xl:gap-8">
      {items.map((t, idx) => {
        const rating = t.entry?.rating ? `${t.entry.rating} / 10` : "";
        const status = t.entry ? statusText(t.kind, t.entry.status) : "";
        const metric = titleMetric(t);
        return (
          <article
            key={t.id}
            className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-line-2"
          >
            <TitleAnchor
              title={t}
              basePath={basePath}
              className="zxc-art-frame relative block aspect-[16/9] w-full overflow-hidden bg-raised no-underline"
            >
              <CoverArt title={t} bare sizes="(min-width: 1024px) 48vw, 100vw" />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/92 via-black/42 to-black/18"
              />
              <span className="absolute top-3.5 left-3.5 z-10 border border-line bg-black/80 px-2.5 py-0.5 font-mono text-xs tracking-[0.14em] text-accent">
                {String(idx + 1).padStart(2, "0")}
              </span>
              {rating && (
                <span className="absolute top-3.5 right-3.5 z-10 border border-line-2 bg-black/85 px-2.5 py-0.5 font-mono text-xs tracking-[0.08em] text-accent">
                  {rating}
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-4 @3xl:p-5">
                <span className="min-w-0">
                  <span className="block truncate font-mono text-[11px] tracking-[0.1em] text-accent/90 uppercase">
                    {[status, t.creator, yearsText(t)].filter(Boolean).join(" · ")}
                  </span>
                  <h3 className="mt-1 font-display text-[clamp(1.5rem,2.5cqi,2.35rem)] leading-[0.98] font-light break-words">
                    {t.name}
                  </h3>
                </span>
                <span
                  aria-hidden="true"
                  className="shrink-0 font-display text-xl text-accent transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </span>
            </TitleAnchor>

            <div className="flex min-w-0 flex-1 flex-col gap-3 border-t border-line p-4 @3xl:p-5">
              {t.description && (
                <p className="line-clamp-2 font-editorial text-[17px] leading-[1.58] text-ink-2">
                  {t.description}
                </p>
              )}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs">
                {t.genres.length > 0 ? (
                  <span className="font-display tracking-[0.1em] text-muted uppercase">
                    {t.genres.join(" / ")}
                  </span>
                ) : (
                  <span />
                )}
                {metric && <span className="font-mono text-accent/85">{metric}</span>}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function LedgerShelf({ items, basePath = "" }: { items: Title[]; basePath?: string }) {
  return (
    <ol className="border-t border-line">
      {items.map((t, idx) => {
        const rating = t.entry?.rating ? `${t.entry.rating} / 10` : "—";
        const status = t.entry ? statusText(t.kind, t.entry.status) : "";
        const metric = titleMetric(t);
        return (
          <li key={t.id} className="border-b border-line">
            <TitleAnchor
              title={t}
              basePath={basePath}
              className="group grid grid-cols-[32px_52px_minmax(0,1fr)_auto] items-center gap-3.5 py-4 no-underline transition-colors hover:bg-surface/60 @3xl:grid-cols-[48px_64px_minmax(0,1.5fr)_minmax(0,0.75fr)_auto_auto] @3xl:gap-6 @3xl:px-2 @3xl:py-5"
            >
              <span className="font-mono text-xs tracking-[0.14em] text-accent">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="zxc-art-frame block h-[68px] w-[52px] shrink-0 border border-line @3xl:h-[82px] @3xl:w-[64px]">
                {t.cover ? (
                  <CoverArt title={t} bare sizes="64px" />
                ) : (
                  <Thumb title={t} className="size-full rounded-none" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-xs tracking-[0.08em] text-muted uppercase">
                  {[t.creator, yearsText(t)].filter(Boolean).join(" · ")}
                </span>
                <h3 className="mt-1 font-display text-[clamp(1.35rem,2.2cqi,2rem)] leading-[1.02] font-light break-words">
                  {t.name}
                </h3>
                {t.description && (
                  <span className="mt-1 hidden line-clamp-1 font-editorial text-[16px] text-ink-2 @3xl:block">
                    {t.description}
                  </span>
                )}
              </span>
              <span className="hidden min-w-0 flex-col items-start gap-1 @3xl:flex">
                {status && (
                  <span className="font-display text-xs tracking-[0.1em] text-accent uppercase">
                    {status}
                  </span>
                )}
                {metric && <span className="font-mono text-xs text-muted">{metric}</span>}
              </span>
              <span className="shrink-0 font-mono text-xs tracking-[0.08em] text-accent @3xl:text-sm">
                {rating}
              </span>
              <span
                aria-hidden="true"
                className="hidden shrink-0 font-display text-xl text-accent transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5 @3xl:inline"
              >
                ↗
              </span>
            </TitleAnchor>
          </li>
        );
      })}
    </ol>
  );
}

const CARD_GRID_COLS: Record<2 | 3 | 4, string> = {
  2: "grid-cols-1 @2xl:grid-cols-2",
  3: "grid-cols-2 @3xl:grid-cols-3",
  4: "grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4",
};

function Shelf({ id, settings: s, ctx }: Props<"shelf">) {
  const kindTitle = c.kinds[s.kind];
  const all = shelfOf(ctx.catalog, s.kind);
  if (!all.length) return ctx.preview ? <EmptyHint id={id} label={kindTitle} /> : null;
  const items = sortTitles(all, "recent").slice(0, s.limit);

  let body: ReactNode;
  if (s.controls) {
    const series = Object.fromEntries(
      all
        .map((t) => ctx.catalog.series(t))
        .filter((t): t is Title => !!t)
        .map((t) => [t.id, t]),
    );
    body = (
      <ShelfBrowser
        kind={s.kind}
        titles={all}
        series={series}
        storageKey={`zxc-shelf:${ctx.address}:${id}`}
        basePath={ctx.basePath}
      />
    );
  } else if (s.style === "zxc") {
    body = <ZxcShelf items={items} basePath={ctx.basePath} />;
  } else if (s.style === "magazine") {
    body = <MagazineShelf items={items} basePath={ctx.basePath} />;
  } else if (s.style === "strip") {
    body = <StripShelf items={items} basePath={ctx.basePath} />;
  } else if (s.style === "ledger") {
    body = <LedgerShelf items={items} basePath={ctx.basePath} />;
  } else if (s.style === "bento") {
    body = <Bento items={items} index={ctx.catalog} basePath={ctx.basePath} />;
  } else if (s.style === "spines") {
    body = <Spines items={items} basePath={ctx.basePath} />;
  } else if (s.style === "tickets") {
    body = <Tickets items={items} basePath={ctx.basePath} />;
  } else if (s.style === "tracker") {
    body = <Tracker items={items} basePath={ctx.basePath} />;
  } else {
    const cols = CARD_GRID_COLS[s.columns ?? 4];
    body = (
      <div className={cn("grid gap-4 @3xl:gap-6", cols)}>
        {items.map((t) => (
          <TitleCard key={t.id} title={t} href={titleHref(t, ctx.basePath)} />
        ))}
      </div>
    );
  }

  return (
    <section id={id} className={cn(CWRAP, SECTION)} data-shelf={KIND_PATH[s.kind]}>
      <ShelfHead s={s} kindTitle={kindTitle} />
      {s.lead && <p className="-mt-4 mb-8 max-w-[36em] text-[17px] text-ink-2">{s.lead}</p>}
      {body}
    </section>
  );
}

// --- characters ------------------------------------------------------------------------

function Characters({ id, settings: s, ctx }: Props<"characters">) {
  const people = favoriteCharacters(ctx.catalog.catalog);
  if (!people.length)
    return ctx.preview ? <EmptyHint id={id} label={s.title || c.blocks.characters} /> : null;
  return (
    <section id={id} aria-label={s.title || c.blocks.characters} className={cn(CWRAP, SECTION)}>
      <SectionHead label={s.label} title={s.title} />
      <div className="grid grid-cols-2 gap-6 @2xl:grid-cols-3 @4xl:grid-cols-4 @6xl:grid-cols-6">
        {people.map((p, i) => (
          <TitleAnchor
            key={`${p.title.id}-${p.name}`}
            title={p.title}
            basePath={ctx.basePath}
            className="group/r flex flex-col items-center gap-1.5 text-center"
          >
            <span
              className={cn(
                "mb-2.5 size-24 rounded-full border-2 p-1 transition-transform duration-200 ease-neon group-hover/r:-translate-y-0.5 @3xl:size-[132px]",
                i % 2 ? "border-line-2" : "border-accent",
              )}
            >
              <span className="relative grid size-full place-items-center overflow-hidden rounded-full bg-raised font-display text-2xl font-medium @3xl:text-[30px]">
                {p.avatar ? (
                  <Image
                    src={p.avatar.url}
                    alt=""
                    fill
                    sizes="132px"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  initials(p.name)
                )}
              </span>
            </span>
            <b className="font-medium">{p.name}</b>
            <span className="label">{p.title.name}</span>
          </TitleAnchor>
        ))}
      </div>
    </section>
  );
}

// --- top -------------------------------------------------------------------------------

function Top({ id, settings: s, ctx }: Props<"top">) {
  const items = s.items.map((tid) => ctx.catalog.get(tid)).filter((t): t is Title => !!t);
  if (!items.length) return ctx.preview ? <EmptyHint id={id} label={s.title || "Топ"} /> : null;
  return (
    <section id={id} className={cn(CWRAP, SECTION)}>
      <SectionHead label={s.label} title={s.title} />
      <ol className="border-t border-line">
        {items.map((t, i) => (
          <li key={t.id}>
            <TitleAnchor
              title={t}
              basePath={ctx.basePath}
              className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-4 border-b border-line py-5 transition-[padding] duration-200 ease-neon hover:pl-2 @3xl:grid-cols-[120px_minmax(0,1fr)_auto] @3xl:gap-6"
            >
              <span className="font-display text-[40px] leading-none font-medium tracking-[-0.04em] text-accent @3xl:text-[64px]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex min-w-0 items-center gap-4">
                {t.cover && <Thumb title={t} className="h-16 w-12 @3xl:h-20 @3xl:w-14" />}
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <b className="font-display text-xl leading-tight font-medium @3xl:text-2xl">
                    {t.name}
                  </b>
                  <span className="text-muted">
                    {[t.creator, yearsText(t)].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </span>
              {t.entry && (
                <Chip
                  variant={t.entry.favorite ? "fill" : "default"}
                  className="col-start-2 w-max @3xl:col-start-auto"
                >
                  {t.entry.favorite ? c.fields.favorite : statusText(t.kind, t.entry.status)}
                </Chip>
              )}
            </TitleAnchor>
          </li>
        ))}
      </ol>
    </section>
  );
}

// --- challenge -------------------------------------------------------------------------

function Challenge({ id, settings: s, ctx }: Props<"challenge">) {
  const months = finishedByMonth(ctx.catalog.catalog, s.kind, s.year);
  const total = months.reduce((a, b) => a + b, 0);
  const perMonth = s.goal / 12;
  return (
    <section id={id} className={cn(CWRAP, "pt-10 pb-6")}>
      <div className={cn(CARD, "max-w-xl p-7")}>
        <span className="label">{s.label || `${s.year}`}</span>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-display text-cstat font-medium">{total}</span>
          <span className="text-muted">
            {c.blocks.challengeOf.replace("{goal}", String(s.goal))} ·{" "}
            {c.kinds[s.kind].toLowerCase()} · {s.year}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-12 gap-1" role="img" aria-label={c.blocks.months}>
          {months.map((n, i) => (
            <i
              key={i}
              title={`${c.blocks.monthNames[i]}: ${n}`}
              className={cn(
                "h-7 rounded-[4px]",
                n >= Math.max(1, perMonth)
                  ? "bg-accent"
                  : n > 0
                    ? "bg-[color-mix(in_srgb,var(--accent)_45%,transparent)]"
                    : "bg-line",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// --- quotes ----------------------------------------------------------------------------

function Quotes({ id, settings: s, ctx }: Props<"quotes">) {
  if (s.layout === "editorial") {
    return (
      <section id={id} aria-label={s.title || "Цитаты"} className={cn(CWRAP, SECTION)}>
        {(s.label || s.title) && <SectionHead label={s.label} title={s.title} />}
        <div className="divide-y divide-line border-y border-line">
          {s.items.map((q, i) => {
            const title = ctx.catalog.get(q.title_id);
            return (
              <figure key={i} className="flex flex-col gap-5 py-10 @3xl:py-14">
                <blockquote className="max-w-[28em] font-display text-[clamp(1.75rem,3.4cqi,3.1rem)] leading-[1.15] font-light tracking-[-0.02em] whitespace-pre-line text-ink">
                  <span aria-hidden="true" className="mr-2 text-accent">
                    «
                  </span>
                  {q.text}
                  <span aria-hidden="true" className="ml-1 text-accent">
                    »
                  </span>
                </blockquote>
                {(q.source || title) && (
                  <figcaption className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.14em] text-muted uppercase">
                    <span aria-hidden="true" className="inline-block h-px w-8 bg-accent/60" />
                    {title ? (
                      <TitleAnchor
                        title={title}
                        basePath={ctx.basePath}
                        className="text-accent no-underline transition-opacity hover:opacity-80"
                      >
                        {q.source || title.name} ↗
                      </TitleAnchor>
                    ) : (
                      <span>{q.source}</span>
                    )}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section id={id} aria-label={s.title || "Цитаты"} className={cn(CWRAP, SECTION)}>
      <SectionHead label={s.label} title={s.title} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @4xl:grid-cols-2 @4xl:gap-6">
        {s.items.map((q, i) => {
          const title = ctx.catalog.get(q.title_id);
          return (
            <figure key={i} className={cn(CARD, "p-7")}>
              <div
                className="h-9 font-display text-[64px] leading-none font-medium text-accent"
                aria-hidden="true"
              >
                “
              </div>
              <blockquote className="mt-3 font-display text-[22px] leading-[1.45] font-medium tracking-[-0.01em] whitespace-pre-line">
                {q.text}
              </blockquote>
              {(q.source || title) && (
                <figcaption className="mt-4 text-[15px] text-muted italic">
                  {title ? (
                    <TitleAnchor title={title} basePath={ctx.basePath} className="hover:text-ink">
                      {q.source || title.name}
                    </TitleAnchor>
                  ) : (
                    q.source
                  )}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </section>
  );
}

// --- playlist --------------------------------------------------------------------------

function Playlist({ id, settings: s, ctx }: Props<"playlist">) {
  const layout = s.layout ?? "deck";
  const tracks: SoundtrackTrack[] = s.items.map((t, i) => {
    const title = ctx.catalog.get(t.title_id);
    return {
      id: `${id}-${i}`,
      track: t.track,
      artist: t.artist,
      src: t.audio?.url ?? t.audio_url ?? null,
      coverUrl: t.cover?.url ?? title?.cover?.url ?? null,
      duration: t.duration,
      externalUrl: t.url,
      titleName: title?.name ?? null,
      titleHref: title ? titleHref(title, ctx.basePath) : null,
    };
  });

  if (layout === "list") {
    return (
      <section id={id} aria-label={s.title || "Плейлист"} className={cn(CWRAP, SECTION)}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 @4xl:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] @4xl:gap-6">
          <div>
            {s.label && <span className="label">{s.label}</span>}
            {s.title && <h2 className="mt-3 font-display text-ch2 font-medium">{s.title}</h2>}
            {s.lead && <p className="mt-4 text-ink-2">{s.lead}</p>}
          </div>
          <SoundtrackPlayer tracks={tracks} layout="list" />
        </div>
      </section>
    );
  }

  return (
    <section id={id} aria-label={s.title || "Плеер саундтреков"} className={cn(CWRAP, SECTION)}>
      {(s.label || s.title) && <SectionHead label={s.label} title={s.title} />}
      {s.lead && <p className="-mt-4 mb-8 max-w-[38em] text-[17px] text-ink-2">{s.lead}</p>}
      <SoundtrackPlayer tracks={tracks} layout={layout} />
    </section>
  );
}

// --- posts -----------------------------------------------------------------------------

function Posts({ id, settings: s, ctx }: Props<"posts">) {
  const posts = ctx.catalog.catalog.posts
    .filter((p) => s.kind === "all" || p.kind === s.kind)
    .slice(0, s.limit);
  if (!posts.length) return ctx.preview ? <EmptyHint id={id} label={s.title || c.posts} /> : null;

  if (s.layout === "editorial") {
    const [lead, ...rest] = posts;
    return (
      <section id={id} className={cn(CWRAP, SECTION, "pb-16")}>
        <SectionHead label={s.label} title={s.title} />
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 @4xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] @4xl:gap-8">
          <PostCard
            post={lead}
            title={ctx.catalog.get(lead.title_id)}
            large
            basePath={ctx.basePath}
          />
          {rest.length > 0 && (
            <div className="flex flex-col border-t border-line">
              {rest.map((p) => {
                const title = ctx.catalog.get(p.title_id);
                return (
                  <article key={p.id} className="flex flex-col gap-2.5 border-b border-line py-5">
                    <span className="label">
                      <b className="font-medium text-accent">{c.postKinds[p.kind]}</b> ·{" "}
                      {formatDate(p.published_on)}
                    </span>
                    <h3 className="font-display text-[clamp(1.3rem,1.9cqi,1.75rem)] leading-[1.08] font-medium">
                      {p.heading}
                    </h3>
                    {p.body && (
                      <p className="line-clamp-3 font-editorial text-[17px] leading-[1.58] whitespace-pre-line text-ink-2">
                        {p.body}
                      </p>
                    )}
                    {title && (
                      <TitleAnchor
                        title={title}
                        basePath={ctx.basePath}
                        className="group mt-1 inline-flex w-max max-w-full items-center gap-2.5 font-display text-sm tracking-[0.08em] text-accent uppercase no-underline"
                      >
                        <span className="truncate">{title.name}</span>
                        <span
                          aria-hidden="true"
                          className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        >
                          ↗
                        </span>
                      </TitleAnchor>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (s.layout === "list") {
    return (
      <section id={id} className={cn(CWRAP, SECTION, "pb-16")}>
        <SectionHead label={s.label} title={s.title} />
        <div className="border-t border-line">
          {posts.map((p) => {
            const title = ctx.catalog.get(p.title_id);
            return (
              <article
                key={p.id}
                className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 border-b border-line py-6 @3xl:grid-cols-[160px_minmax(0,1fr)_auto] @3xl:gap-8"
              >
                <span className="label pt-1">
                  <b className="font-medium text-accent">{c.postKinds[p.kind]}</b>
                  <span className="block text-muted">{formatDate(p.published_on)}</span>
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-2xl leading-tight font-medium">{p.heading}</h3>
                  {p.body && (
                    <p className="mt-2 font-editorial text-[17px] leading-[1.6] whitespace-pre-line text-ink-2">
                      {p.body}
                    </p>
                  )}
                </div>
                {title && (
                  <TitleAnchor
                    title={title}
                    basePath={ctx.basePath}
                    className="group mt-1 inline-flex shrink-0 items-center gap-2.5 rounded-md border border-line bg-surface px-3.5 py-2 text-sm no-underline transition-colors hover:border-line-2"
                  >
                    <Thumb title={title} className="size-8" />
                    <span className="max-w-[160px] truncate font-medium text-ink">
                      {title.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </TitleAnchor>
                )}
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section id={id} className={cn(CWRAP, SECTION, "pb-16")}>
      <SectionHead label={s.label} title={s.title} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @4xl:grid-cols-2 @4xl:gap-6">
        {posts.map((p) => (
          <PostCard
            key={p.id}
            post={p}
            title={ctx.catalog.get(p.title_id)}
            basePath={ctx.basePath}
          />
        ))}
      </div>
    </section>
  );
}

export function PostCard({
  post,
  title,
  large = false,
  basePath = "",
}: {
  post: {
    kind: "review" | "note";
    heading: string;
    body: string;
    published_on: string;
    media?: MediaItem[];
  };
  title?: Title;
  large?: boolean;
  basePath?: string;
}) {
  return (
    <article className={cn(CARD, "flex flex-col gap-3 p-6 @lg:p-8")}>
      <span className="label">
        <b className="font-medium text-accent">{c.postKinds[post.kind]}</b> ·{" "}
        {formatDate(post.published_on)}
      </span>
      <h3
        className={cn("font-display font-medium", large ? "text-[32px] leading-tight" : "text-h3")}
      >
        {post.heading}
      </h3>
      {post.body && <p className="whitespace-pre-line text-ink-2">{post.body}</p>}
      {post.media && post.media.length > 0 && (
        <div className="mt-2">
          <MediaGallery items={post.media} variant="post" />
        </div>
      )}
      {title && (
        <TitleAnchor
          title={title}
          basePath={basePath}
          className="mt-3 flex items-center gap-3.5 rounded-md border border-line bg-raised p-2.5 transition-colors hover:border-line-2"
        >
          <Thumb title={title} className="size-14" />
          <span className="min-w-0 flex-1">
            <b className="block truncate font-medium">{title.name}</b>
            <span className="text-muted">
              {[c.kindOne[title.kind].toLowerCase(), yearsText(title)].filter(Boolean).join(" · ")}
            </span>
          </span>
          <span className={cn(accentLink, "mr-2")}>{c.blocks.open}</span>
        </TitleAnchor>
      )}
    </article>
  );
}

type PersonalType = Extract<
  AnyBlock["type"],
  "profile" | "now" | "shelf" | "characters" | "top" | "challenge" | "quotes" | "playlist" | "posts"
>;

export const PERSONAL_RENDERERS: { [T in PersonalType]: (props: Props<T>) => ReactNode } = {
  profile: Profile,
  now: Now,
  shelf: Shelf,
  characters: Characters,
  top: Top,
  challenge: Challenge,
  quotes: Quotes,
  playlist: Playlist,
  posts: Posts,
};
