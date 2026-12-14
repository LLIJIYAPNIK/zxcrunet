"use client";

import Link from "next/link";
import { useState } from "react";

import { SoundtrackPlayer, type SoundtrackTrack } from "@/components/catalog/SoundtrackPlayer";
import {
  ZXC_COLLECTION,
  ZXC_KINDS,
  ZXC_KIND_META,
  ZXC_POSTS,
  type ZxcMediaItem,
  type ZxcMediaKind,
} from "@/data/zxc-collection";
import { formatDate } from "@/lib/catalog/catalog";
import { cn } from "@/lib/cn";

const ZXC_SOUNDTRACKS: readonly SoundtrackTrack[] = [
  {
    id: "zxc-ost-1",
    track: "Slave Knight Gael (Ember Preview)",
    artist: "Yuka Kitamura · Dark Souls III",
    src: "/zxc/audio/gael-ember.mp3",
    coverUrl: "/zxc/art-14.jpg",
    duration: "0:16",
    titleName: "Dark Souls III",
    titleHref: "/zxc/games/dark-souls-iii",
  },
  {
    id: "zxc-ost-2",
    track: "Night City Rain (Synthwave Preview)",
    artist: "Cyberpunk 2077 · OST",
    src: "/zxc/audio/night-city-rain.mp3",
    coverUrl: "/zxc/art-11.jpg",
    duration: "0:16",
    titleName: "Cyberpunk 2077",
    titleHref: "/zxc/games/cyberpunk-2077",
  },
  {
    id: "zxc-ost-3",
    track: "Unravel · Ash Piano (Preview)",
    artist: "Tokyo Ghoul · OST",
    src: "/zxc/audio/unravel-ash.mp3",
    coverUrl: "/zxc/art-02.jpg",
    duration: "0:16",
    titleName: "Tokyo Ghoul",
    titleHref: "/zxc/anime/tokyo-ghoul",
  },
  {
    id: "zxc-ost-4",
    track: "Gats · Eclipse Elegy (Preview)",
    artist: "Susumu Hirasawa · Berserk",
    src: "/zxc/audio/gats-eclipse.mp3",
    coverUrl: "/zxc/art-12.jpg",
    duration: "0:16",
    titleName: "Berserk",
    titleHref: "/zxc/anime/berserk-1997",
  },
  {
    id: "zxc-ost-5",
    track: "Nightcall · Midnight Pulse (Preview)",
    artist: "Kavinsky · Драйв",
    src: "/zxc/audio/nightcall-drive.mp3",
    coverUrl: "/zxc/art-10.jpg",
    duration: "0:16",
    titleName: "Драйв",
    titleHref: "/zxc/films/drive",
  },
];

function MediaCard({
  item,
  layout = "default",
}: {
  item: ZxcMediaItem;
  layout?: "feature" | "wide" | "default";
}) {
  const aspectClass =
    layout === "feature" ? "aspect-[1.06]" : layout === "wide" ? "aspect-[1.2]" : "aspect-[1.22]";

  const depthHints = [
    item.details.criteria.length ? `${item.details.criteria.length} критериев` : "",
    item.details.bosses.length ? `${item.details.bosses.length} боссов` : "",
    item.details.plot.some((p) => p.spoiler) ? "спойлеры" : "",
    item.details.tracks.length ? "OST" : "",
  ].filter(Boolean);

  return (
    <article className={cn("group flex min-w-0 flex-col", layout === "wide" && "md:mt-16")}>
      <Link
        href={item.href}
        className="group/link block w-full text-left no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <div className={cn("zxc-art-frame w-full border border-line", aspectClass)}>
          <img
            src={item.image}
            alt={`${item.title} — чёрно-белая иллюстрация`}
            className="h-full w-full object-cover"
          />
          <span className="absolute top-4 right-4 z-10 border border-line-2 bg-black/85 px-3 py-1 font-mono text-xs tracking-[0.08em] text-accent">
            {item.rating}
          </span>
          <span className="absolute bottom-4 left-4 z-10 border border-line bg-black/80 px-2.5 py-1 font-display text-xs tracking-[0.12em] text-accent uppercase">
            {item.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 font-display text-[clamp(0.85rem,1vw,1.1rem)] tracking-[0.06em] uppercase">
          <span className="zxc-blood-text">
            {item.creator} · {item.year}
          </span>
          <span className="font-mono text-xs text-accent/90">{item.metric}</span>
        </div>

        <h3 className="zxc-blood-display zxc-blood-link mt-3 font-display text-[clamp(2rem,3.8vw,4.2rem)] leading-[0.94] font-light break-words">
          {item.title}
        </h3>
      </Link>

      <p className="zxc-body-copy mt-3 max-w-[34em] text-[19px] leading-[1.62]">{item.summary}</p>

      <div className="mt-4 flex flex-wrap items-center gap-y-1 font-display text-xs tracking-[0.1em] uppercase">
        {item.tags.map((tag, idx) => (
          <span key={tag} className="inline-flex items-center">
            <span className="zxc-blood-text opacity-85">{tag}</span>
            {idx < item.tags.length - 1 && (
              <span aria-hidden="true" className="mx-2 text-accent/55">
                /
              </span>
            )}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line/70 pt-4">
        <Link
          href={item.href}
          className="zxc-blood-text zxc-blood-link zxc-rule-bottom inline-flex items-center gap-2.5 pb-1 font-display text-[clamp(0.95rem,1.15vw,1.25rem)] tracking-[0.08em] uppercase no-underline"
        >
          Читать отзыв автора
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5"
          >
            ↗
          </span>
        </Link>
        {depthHints.length > 0 && (
          <span className="font-mono text-[11px] tracking-[0.06em] text-accent/70 uppercase">
            {depthHints.join(" · ")}
          </span>
        )}
      </div>
    </article>
  );
}

function MagazineGrid({ items }: { items: ZxcMediaItem[] }) {
  const [lead, ...rest] = items;
  if (!lead) return null;

  return (
    <div className="flex flex-col gap-8">
      <article className="group grid grid-cols-1 overflow-hidden border border-line bg-[#050203] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Link
          href={lead.href}
          className="zxc-art-frame relative block aspect-[16/10] w-full no-underline lg:aspect-auto lg:min-h-[420px]"
        >
          <img
            src={lead.image}
            alt={`${lead.title} — чёрно-белая иллюстрация`}
            className="h-full w-full object-cover"
          />
          <span className="absolute top-4 left-4 z-10 border border-line bg-black/85 px-2.5 py-1 font-mono text-xs tracking-[0.14em] text-accent">
            01
          </span>
          <span className="absolute top-4 right-4 z-10 border border-line-2 bg-black/85 px-3 py-1 font-mono text-xs tracking-[0.08em] text-accent">
            {lead.rating}
          </span>
          <span className="absolute bottom-4 left-4 z-10 border border-line bg-black/80 px-2.5 py-1 font-display text-xs tracking-[0.12em] text-accent uppercase">
            {lead.status}
          </span>
        </Link>

        <div className="flex min-w-0 flex-col justify-between gap-6 p-6 sm:p-10">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-display text-xs tracking-[0.1em] uppercase">
              <span className="zxc-blood-text">
                {lead.creator} · {lead.year}
              </span>
              <span className="font-mono text-xs text-accent/90">{lead.metric}</span>
            </div>
            <Link href={lead.href} className="block no-underline">
              <h3 className="zxc-blood-display zxc-blood-link m-0 font-display text-[clamp(2.2rem,4vw,4rem)] leading-[0.92] font-light break-words">
                {lead.title}
              </h3>
            </Link>
            <p className="zxc-body-copy m-0 max-w-[34em] text-[20px] leading-[1.64]">
              {lead.summary}
            </p>
            <div className="flex flex-wrap items-center gap-y-1 font-display text-xs tracking-[0.1em] uppercase">
              {lead.tags.map((tag, idx) => (
                <span key={tag} className="inline-flex items-center">
                  <span className="zxc-muted-copy">{tag}</span>
                  {idx < lead.tags.length - 1 && (
                    <span aria-hidden="true" className="mx-2 text-accent/55">
                      /
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-line/70 pt-5">
            <Link
              href={lead.href}
              className="zxc-blood-text zxc-blood-link zxc-rule-bottom inline-flex items-center gap-2.5 pb-1 font-display text-base tracking-[0.08em] uppercase no-underline"
            >
              Читать отзыв автора
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </Link>
          </div>
        </div>
      </article>

      {rest.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {rest.map((item, idx) => (
            <article
              key={item.id}
              className="group flex min-w-0 flex-col border border-line bg-[#050203] transition-colors hover:border-line-2"
            >
              <Link href={item.href} className="zxc-art-frame relative block aspect-[3/4] w-full">
                <img
                  src={item.image}
                  alt={`${item.title} — чёрно-белая иллюстрация`}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3 z-10 border border-line bg-black/80 px-2 py-0.5 font-mono text-[11px] tracking-[0.12em] text-accent">
                  {String(idx + 2).padStart(2, "0")}
                </span>
                <span className="absolute top-3 right-3 z-10 border border-line-2 bg-black/85 px-2 py-0.5 font-mono text-[11px] text-accent">
                  {item.rating}
                </span>
              </Link>
              <div className="flex flex-1 flex-col gap-2.5 p-5">
                <span className="zxc-muted-copy truncate font-display text-xs tracking-[0.08em] uppercase">
                  {item.creator} · {item.year}
                </span>
                <Link href={item.href} className="block no-underline">
                  <h3 className="zxc-blood-display zxc-blood-link m-0 font-display text-[clamp(1.45rem,1.9vw,1.95rem)] leading-[1.02] font-light break-words">
                    {item.title}
                  </h3>
                </Link>
                <p className="zxc-body-copy m-0 line-clamp-3 text-[16px] leading-[1.58]">
                  {item.summary}
                </p>
                <div className="mt-auto border-t border-line/70 pt-3">
                  <Link
                    href={item.href}
                    className="zxc-blood-text zxc-blood-link inline-flex items-center gap-1.5 font-display text-xs tracking-[0.1em] uppercase no-underline"
                  >
                    Разбор
                    <span
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function CinemaStripGrid({ items }: { items: ZxcMediaItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-9">
      {items.map((item, idx) => (
        <article
          key={item.id}
          className="group flex min-w-0 flex-col border border-line bg-[#050203] transition-colors hover:border-line-2"
        >
          <Link
            href={item.href}
            className="zxc-art-frame relative block aspect-[16/9] w-full no-underline"
          >
            <img
              src={item.image}
              alt={`${item.title} — кадр`}
              className="h-full w-full object-cover"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/92 via-black/44 to-black/18"
            />
            <span className="absolute top-4 left-4 z-10 border border-line bg-black/80 px-2.5 py-0.5 font-mono text-xs tracking-[0.14em] text-accent">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <span className="absolute top-4 right-4 z-10 border border-line-2 bg-black/85 px-2.5 py-0.5 font-mono text-xs tracking-[0.08em] text-accent">
              {item.rating}
            </span>
            <span className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-5">
              <span className="min-w-0">
                <span className="block truncate font-mono text-[11px] tracking-[0.1em] text-accent/90 uppercase">
                  {item.status} · {item.creator} · {item.year}
                </span>
                <h3 className="zxc-blood-display m-0 mt-1 font-display text-[clamp(1.7rem,2.7vw,2.6rem)] leading-[0.98] font-light break-words">
                  {item.title}
                </h3>
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 font-display text-xl text-accent transition-transform group-hover:translate-x-1 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </span>
          </Link>

          <div className="flex flex-1 flex-col gap-3 border-t border-line p-5">
            <p className="zxc-body-copy m-0 line-clamp-2 text-[17px] leading-[1.6]">
              {item.summary}
            </p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="zxc-muted-copy font-display tracking-[0.1em] uppercase">
                {item.tags.join(" / ")}
              </span>
              <span className="font-mono text-accent/85">{item.metric}</span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function LedgerGrid({ items }: { items: ZxcMediaItem[] }) {
  return (
    <ol className="border-t border-line">
      {items.map((item, idx) => (
        <li key={item.id} className="border-b border-line">
          <Link
            href={item.href}
            className="group grid grid-cols-[32px_52px_minmax(0,1fr)_auto] items-center gap-4 py-5 no-underline transition-colors hover:bg-[#080304] md:grid-cols-[52px_68px_minmax(0,1.5fr)_minmax(0,0.75fr)_auto_auto] md:gap-6 md:px-3"
          >
            <span className="font-mono text-xs tracking-[0.14em] text-accent">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <span className="zxc-art-frame block h-[68px] w-[52px] shrink-0 border border-line md:h-[84px] md:w-[68px]">
              <img
                src={item.image}
                alt={`${item.title} — постер`}
                className="h-full w-full object-cover"
              />
            </span>
            <span className="min-w-0">
              <span className="zxc-muted-copy block truncate font-display text-xs tracking-[0.08em] uppercase">
                {item.creator} · {item.year}
              </span>
              <h3 className="zxc-blood-display zxc-blood-link m-0 mt-1 font-display text-[clamp(1.5rem,2.4vw,2.3rem)] leading-[1.02] font-light break-words">
                {item.title}
              </h3>
              <span className="zxc-body-copy mt-1 hidden line-clamp-1 text-[16px] md:block">
                {item.summary}
              </span>
            </span>
            <span className="hidden min-w-0 flex-col items-start gap-1 md:flex">
              <span className="font-display text-xs tracking-[0.1em] text-accent uppercase">
                {item.status}
              </span>
              <span className="zxc-muted-copy font-mono text-xs">{item.metric}</span>
            </span>
            <span className="shrink-0 font-mono text-xs tracking-[0.08em] text-accent md:text-sm">
              {item.rating}
            </span>
            <span
              aria-hidden="true"
              className="hidden shrink-0 font-display text-xl text-accent transition-transform group-hover:translate-x-1 group-hover:-translate-y-0.5 md:inline"
            >
              ↗
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function ZxcMediaShowcase() {
  const [filter, setFilter] = useState<ZxcMediaKind | "all">("all");
  const visibleKinds = filter === "all" ? ZXC_KINDS : [filter];
  const [leadPost, ...restPosts] = ZXC_POSTS;

  return (
    <div id="collection" className="scroll-mt-20">
      {/* Sticky editorial filter bar */}
      <div className="sticky top-0 z-20 border-y border-line-2 bg-black/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-4 px-[clamp(22px,6.25vw,120px)] py-4">
          <div
            role="tablist"
            aria-label="Разделы коллекции"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === "all"}
              onClick={() => setFilter("all")}
              className={cn(
                "zxc-blood-text zxc-blood-link cursor-pointer pb-1 font-display text-[clamp(1rem,1.25vw,1.35rem)] tracking-[0.08em] uppercase transition-opacity",
                filter === "all" ? "zxc-rule-bottom opacity-100" : "opacity-65 hover:opacity-100",
              )}
            >
              Все ({ZXC_COLLECTION.length})
            </button>
            {ZXC_KINDS.map((kind) => {
              const count = ZXC_COLLECTION.filter((i) => i.kind === kind).length;
              const active = filter === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(kind)}
                  className={cn(
                    "zxc-blood-text zxc-blood-link cursor-pointer pb-1 font-display text-[clamp(1rem,1.25vw,1.35rem)] tracking-[0.08em] uppercase transition-opacity",
                    active ? "zxc-rule-bottom opacity-100" : "opacity-65 hover:opacity-100",
                  )}
                >
                  {ZXC_KIND_META[kind].label} ({count})
                </button>
              );
            })}
          </div>
          <span className="font-mono text-xs tracking-[0.12em] text-accent/80 uppercase">
            клик по тайтлу → полный разбор
          </span>
        </div>
      </div>

      {/* Rendered category sections — each shelf uses its own distinct grid rhythm */}
      {visibleKinds.map((kind, sectionIndex) => {
        const meta = ZXC_KIND_META[kind];
        const items = ZXC_COLLECTION.filter((item) => item.kind === kind);

        return (
          <section
            key={kind}
            id={meta.id}
            aria-labelledby={`${meta.id}-title`}
            className={cn(
              "mx-auto max-w-[1680px] scroll-mt-24 px-[clamp(22px,6.25vw,120px)] py-[clamp(72px,9vw,150px)]",
              sectionIndex > 0 && "border-t border-line",
            )}
          >
            <div className="mb-[clamp(48px,7vw,120px)] grid grid-cols-1 items-end gap-6 md:grid-cols-2 md:gap-[8%]">
              <p className="zxc-blood-text col-span-full m-0 font-display text-[clamp(0.95rem,1.2vw,1.35rem)] tracking-[0.1em] uppercase">
                {meta.eyebrow}
              </p>
              <h2
                id={`${meta.id}-title`}
                className="zxc-blood-display m-0 font-display text-[clamp(3.6rem,8.5vw,9.5rem)] leading-[0.86] font-light tracking-[-0.03em]"
              >
                {meta.title}
              </h2>
              <p className="zxc-body-copy m-0 max-w-[30em] text-[clamp(1.15rem,1.5vw,1.55rem)] leading-[1.5]">
                {meta.intro}
              </p>
            </div>

            {kind === "game" && (
              <div className="grid grid-cols-1 items-start gap-x-[7%] gap-y-[clamp(64px,8vw,140px)] md:grid-cols-2">
                {items.map((item, idx) => (
                  <MediaCard
                    key={item.id}
                    item={item}
                    layout={idx === 0 ? "feature" : idx === 1 ? "wide" : "default"}
                  />
                ))}
              </div>
            )}
            {kind === "anime" && <MagazineGrid items={items} />}
            {kind === "film" && <CinemaStripGrid items={items} />}
            {kind === "series" && <LedgerGrid items={items} />}
          </section>
        );
      })}

      {/* Live Soundtrack Player section */}
      <section
        id="soundtrack"
        aria-labelledby="zxc-soundtrack-title"
        className="mx-auto max-w-[1680px] scroll-mt-24 border-t border-line px-[clamp(22px,6.25vw,120px)] py-[clamp(72px,9vw,140px)]"
      >
        <div className="mb-[clamp(44px,6vw,96px)] grid grid-cols-1 items-end gap-6 md:grid-cols-2 md:gap-[8%]">
          <p className="zxc-blood-text col-span-full m-0 font-display text-[clamp(0.95rem,1.2vw,1.35rem)] tracking-[0.1em] uppercase">
            Саундтрек ночи · Плеер OST
          </p>
          <h2
            id="zxc-soundtrack-title"
            className="zxc-blood-display m-0 font-display text-[clamp(3.2rem,7.5vw,8rem)] leading-[0.86] font-light tracking-[-0.03em]"
          >
            Музыка
          </h2>
          <p className="zxc-body-copy m-0 max-w-[30em] text-[clamp(1.15rem,1.5vw,1.55rem)] leading-[1.5]">
            Атмосферные превью саундтреков из полок — можно включать прямо на странице, перематывать
            по волне, менять громкость и переходить к разбору тайтла.
          </p>
        </div>

        <div className="@container">
          <SoundtrackPlayer tracks={ZXC_SOUNDTRACKS} layout="deck" />
        </div>
      </section>

      {/* Author posts & essays section in editorial lead + column layout */}
      <section
        id="posts"
        aria-labelledby="zxc-posts-title"
        className="mx-auto max-w-[1680px] scroll-mt-24 border-t border-line px-[clamp(22px,6.25vw,120px)] py-[clamp(72px,9vw,140px)]"
      >
        <div className="mb-[clamp(44px,6vw,96px)] grid grid-cols-1 items-end gap-6 md:grid-cols-2 md:gap-[8%]">
          <p className="zxc-blood-text col-span-full m-0 font-display text-[clamp(0.95rem,1.2vw,1.35rem)] tracking-[0.1em] uppercase">
            Лента автора · Мысли и разборы
          </p>
          <h2
            id="zxc-posts-title"
            className="zxc-blood-display m-0 font-display text-[clamp(3.2rem,7.5vw,8rem)] leading-[0.86] font-light tracking-[-0.03em]"
          >
            Рецензии
          </h2>
          <p className="zxc-body-copy m-0 max-w-[30em] text-[clamp(1.15rem,1.5vw,1.55rem)] leading-[1.5]">
            Короткие эссе и заметки с привязкой к полкам — из каждого поста можно провалиться прямо
            в карточку тайтла.
          </p>
        </div>

        {leadPost && (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
            <article className="flex flex-col justify-between gap-6 border border-line bg-[#060304] p-7 sm:p-10">
              <div>
                <p className="mb-3 flex items-center gap-3 font-mono text-xs tracking-[0.1em] text-accent/85 uppercase">
                  <span>{leadPost.kind === "review" ? "Рецензия" : "Заметка"}</span>
                  <span aria-hidden="true">/</span>
                  <span>{formatDate(leadPost.published_on)}</span>
                </p>
                <h3 className="zxc-blood-display m-0 font-display text-[clamp(2rem,3vw,3.1rem)] leading-[0.98] font-light">
                  {leadPost.heading}
                </h3>
                <p className="zxc-body-copy mt-5 text-[20px] leading-[1.68]">{leadPost.body}</p>
              </div>

              {leadPost.item && (
                <Link
                  href={leadPost.item.href}
                  className="group mt-2 flex items-center gap-4 border-t border-line pt-5 no-underline transition-colors hover:border-accent"
                >
                  <div className="zxc-art-frame size-16 shrink-0 border border-line">
                    <img src={leadPost.item.image} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="zxc-blood-display block truncate font-display text-2xl leading-tight font-light">
                      {leadPost.item.title}
                    </span>
                    <span className="font-mono text-xs text-accent/75">
                      {ZXC_KIND_META[leadPost.item.kind].label} · {leadPost.item.rating}
                    </span>
                  </div>
                  <span className="zxc-blood-text zxc-blood-link shrink-0 font-display text-sm tracking-[0.1em] uppercase transition-transform group-hover:translate-x-1">
                    Открыть ↗
                  </span>
                </Link>
              )}
            </article>

            <div className="flex flex-col border-t border-line">
              {restPosts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col gap-3 border-b border-line py-6 first:pt-5"
                >
                  <p className="m-0 flex items-center gap-3 font-mono text-xs tracking-[0.1em] text-accent/85 uppercase">
                    <span>{post.kind === "review" ? "Рецензия" : "Заметка"}</span>
                    <span aria-hidden="true">/</span>
                    <span>{formatDate(post.published_on)}</span>
                  </p>
                  <h3 className="zxc-blood-display m-0 font-display text-[clamp(1.45rem,2vw,2rem)] leading-[1.06] font-light">
                    {post.heading}
                  </h3>
                  <p className="zxc-body-copy m-0 line-clamp-3 text-[17px] leading-[1.6]">
                    {post.body}
                  </p>
                  {post.item && (
                    <Link
                      href={post.item.href}
                      className="group mt-1 inline-flex w-max max-w-full items-center gap-2 font-display text-sm tracking-[0.1em] text-accent uppercase no-underline"
                    >
                      <span className="zxc-blood-text zxc-blood-link truncate">
                        {post.item.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        ↗
                      </span>
                    </Link>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
