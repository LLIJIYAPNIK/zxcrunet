/**
 * Block renders: pure components (no hooks), used by the public site (server) and by the
 * editor preview (client). Layout follows the nearest `@container`, not the viewport.
 */
import Image from "next/image";
import type { ReactNode } from "react";

import { LoopVideo } from "@/components/public/LoopVideo";
import { MoodboardView } from "@/components/public/MoodboardView";
import { PhotoFrame, RichText } from "@/components/public/PhotoFrame";
import { ProfileCard } from "@/components/public/ProfileCard";
import { ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ru } from "@/i18n/ru";
import { cn } from "@/lib/cn";

import { SectionFrame } from "./appearance";
import { COLLAGE_RENDERERS } from "./collage";
import { EDITORIAL_RENDERERS } from "./editorial";
import { MEDIA_RENDERERS } from "./media";
import { PERSONAL_RENDERERS } from "./personal";
import {
  anchorId,
  isVideo,
  type AnyBlock,
  type CardAspect,
  type ContactKind,
  type MediaRef,
  type SettingsOf,
} from "./schemas";
import {
  CWRAP,
  Cover,
  SectionHead,
  SmartLink,
  accentLink,
  externalProps,
  type BlockProps as Props,
  type RenderContext,
} from "./ui";

export { CWRAP, type RenderContext };

function HeroText({ s, center = false }: { s: SettingsOf<"hero">; center?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-6", center && "items-center text-center")} data-enter>
      {s.label && <span className="label">{s.label}</span>}
      <h1 className="font-display text-ch1 font-medium">{s.title}</h1>
      {s.lead && <p className="max-w-[32em] text-clead whitespace-pre-line text-ink-2">{s.lead}</p>}
      {(s.primary || s.secondary) && (
        <div className={cn("flex flex-wrap gap-3 pt-1", center && "justify-center")}>
          {s.primary && (
            <ButtonLink href={s.primary.url} arrow>
              {s.primary.label}
            </ButtonLink>
          )}
          {s.secondary && (
            <ButtonLink href={s.secondary.url} variant="secondary">
              {s.secondary.label}
            </ButtonLink>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Scrapbook layouts for 1–6 pictures on a 6×6 board: [x, y, w, h, tilt°].
 * Pieces overlap a little and lean, later ones on top.
 */
const BOARDS: Record<number, [number, number, number, number, number][]> = {
  1: [[0, 0, 6, 6, 0]],
  2: [
    [0, 0, 4, 5, -2],
    [3, 2, 3, 4, 3],
  ],
  3: [
    [0, 0, 4, 4, -2],
    [4, 0, 2, 3, 2],
    [2, 3, 4, 3, -1],
  ],
  4: [
    [0, 0, 3, 4, -2],
    [3, 0, 3, 3, 2],
    [0, 4, 2, 2, 1],
    [2, 3, 4, 3, -1],
  ],
  5: [
    [0, 0, 3, 3, -2],
    [3, 0, 3, 4, 2],
    [0, 3, 2, 3, 1],
    [2, 3, 2, 3, -3],
    [4, 4, 2, 2, 2],
  ],
  6: [
    [0, 0, 2, 3, -2],
    [2, 0, 4, 3, 1],
    [0, 3, 3, 3, 2],
    [3, 3, 3, 2, -1],
    [3, 5, 2, 1, 0],
    [5, 5, 1, 1, 3],
  ],
};

function HeroCollage({ media }: { media: SettingsOf<"hero">["media"] }) {
  const board = BOARDS[media.length] ?? [];
  return (
    <div
      data-hero-collage=""
      className="grid aspect-square w-full grid-cols-6 grid-rows-6 gap-2 @5xl:gap-3"
    >
      {media.map((item, i) => {
        const [x, y, w, h, tilt] = board[i];
        return (
          <div
            key={item.id}
            className="relative overflow-hidden rounded-md border border-line-2 bg-raised shadow-[0_18px_40px_-18px_rgba(0,0,0,.7)]"
            style={{
              gridColumn: `${x + 1} / span ${w}`,
              gridRow: `${y + 1} / span ${h}`,
              transform: tilt ? `rotate(${tilt}deg)` : undefined,
              zIndex: i + 1,
            }}
          >
            {isVideo(item) ? (
              <LoopVideo src={item.url} className="absolute inset-0 size-full" />
            ) : (
              <Image
                src={item.url}
                alt=""
                fill
                unoptimized
                sizes="(min-width: 1024px) 300px, 50vw"
                className="object-cover"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

const HERO_ASPECT_CSS: Record<CardAspect, string> = {
  "3:4": "3 / 4",
  "4:5": "4 / 5",
  "1:1": "1 / 1",
  "4:3": "4 / 3",
  "16:9": "16 / 9",
  "9:16": "9 / 16",
};

function HeroVisual({
  media,
  objectPosition,
  className,
  priority = true,
  sizes = "100vw",
}: {
  media: MediaRef;
  objectPosition?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  if (isVideo(media)) {
    return <LoopVideo src={media.url} className={cn("absolute inset-0 size-full", className)} />;
  }
  return (
    <Image
      src={media.url}
      alt=""
      fill
      unoptimized
      priority={priority}
      sizes={sizes}
      className={cn("object-cover", className)}
      style={objectPosition ? { objectPosition } : undefined}
    />
  );
}

function Hero({ id, settings: s, ctx }: Props<"hero">) {
  const name = s.card_name || ctx.siteTitle;
  const objectPosition = `${s.bg_pos_x}% ${s.bg_pos_y}%`;

  if (s.layout === "fullscreen") {
    const center = s.align === "center";
    const shade = `rgba(0, 0, 0, ${s.dim / 100})`;
    const desktopBg = s.background;
    const mobileBg = s.background_mobile ?? s.background;
    const hasSplitBg = Boolean(s.background && s.background_mobile);
    return (
      <header
        id={id}
        data-hero="fullscreen"
        className="relative isolate flex min-h-[480px] items-center overflow-hidden pt-20 pb-16 @3xl:min-h-[min(92svh,60rem)] @3xl:pt-28 @3xl:pb-20"
      >
        {(desktopBg || mobileBg) && (
          <span aria-hidden="true" className="absolute inset-0 -z-10">
            {hasSplitBg && desktopBg && mobileBg ? (
              <>
                <span className="absolute inset-0 hidden @3xl:block">
                  <HeroVisual media={desktopBg} objectPosition={objectPosition} />
                </span>
                <span className="absolute inset-0 @3xl:hidden">
                  <HeroVisual media={mobileBg} objectPosition={objectPosition} />
                </span>
              </>
            ) : (
              (desktopBg || mobileBg) && (
                <HeroVisual media={(desktopBg || mobileBg)!} objectPosition={objectPosition} />
              )
            )}
            <span
              className="absolute inset-0"
              style={{ background: `linear-gradient(${shade}, ${shade})` }}
            />
          </span>
        )}
        <div className={cn(CWRAP, center ? "flex justify-center" : "")}>
          <div className={cn(center ? "max-w-[52rem]" : "max-w-[44rem]")}>
            <HeroText s={s} center={center} />
          </div>
        </div>
      </header>
    );
  }

  if (s.layout === "editorial") {
    const desktopBg = s.background;
    const mobileBg = s.background_mobile ?? s.background;
    const hasSplitBg = Boolean(s.background && s.background_mobile);
    const accent = s.accent_color || "var(--accent)";
    const pos = s.note_position;
    const isCenter = pos === "center" || pos === "bottom-center";
    const isRight = pos === "bottom-right";
    const isShortSub = Boolean(s.lead) && s.lead.length <= 64 && !s.lead.includes("\n");
    const alignClass =
      pos === "center"
        ? "my-auto items-center text-center"
        : pos === "bottom-center"
          ? "mt-auto items-center text-center"
          : pos === "bottom-right"
            ? "mt-auto items-end text-right"
            : "mt-auto items-start text-left";
    const vignetteGradient =
      pos === "bottom-right"
        ? "radial-gradient(ellipse 68% 58% at 88% 92%, rgba(0,0,0,0.68) 0%, transparent 72%)"
        : pos === "bottom-center"
          ? "radial-gradient(ellipse 72% 52% at 50% 94%, rgba(0,0,0,0.66) 0%, transparent 74%)"
          : pos === "center"
            ? "radial-gradient(ellipse 68% 54% at 50% 50%, rgba(0,0,0,0.58) 0%, transparent 74%)"
            : "radial-gradient(ellipse 68% 58% at 12% 92%, rgba(0,0,0,0.68) 0%, transparent 72%)";

    return (
      <header
        id={id}
        data-hero="editorial"
        className="relative isolate flex min-h-[500px] flex-col overflow-hidden bg-bg @3xl:min-h-[min(94svh,64rem)]"
      >
        {(desktopBg || mobileBg) && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20">
            {hasSplitBg && desktopBg && mobileBg ? (
              <>
                <span className="absolute inset-0 hidden @3xl:block">
                  <HeroVisual media={desktopBg} objectPosition={objectPosition} />
                </span>
                <span className="absolute inset-0 @3xl:hidden">
                  <HeroVisual media={mobileBg} objectPosition={objectPosition} />
                </span>
              </>
            ) : (
              (desktopBg || mobileBg) && (
                <HeroVisual media={(desktopBg || mobileBg)!} objectPosition={objectPosition} />
              )
            )}
          </span>
        )}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          {s.dim > 0 && (
            <span
              className="absolute inset-0"
              style={{ backgroundColor: `rgba(0, 0, 0, ${s.dim / 100})` }}
            />
          )}
          <span className="absolute inset-0" style={{ background: vignetteGradient }} />
          {s.edge_fade && (
            <span
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0.16) 66%, var(--bg) 100%)",
              }}
            />
          )}
        </span>

        <div
          className={cn(
            CWRAP,
            "flex flex-1 flex-col pt-28 pb-12 @3xl:pt-32 @3xl:pb-16",
            alignClass,
          )}
        >
          <div
            data-enter
            className={cn(
              "flex max-w-[44rem] flex-col gap-3.5 @3xl:gap-4",
              isCenter && "items-center",
              isRight && "items-end",
            )}
          >
            {s.chalk_tag && (
              <p
                className="m-0 -rotate-1 text-[clamp(1.25rem,2.4cqi,1.95rem)] leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]"
                style={{
                  fontFamily: "var(--ff-caveat, var(--site-display)), cursive",
                  color: accent,
                }}
              >
                {s.chalk_tag}
              </p>
            )}
            {s.label && (
              <span className="font-mono text-[11px] tracking-[0.22em] text-white/75 uppercase">
                {s.label}
              </span>
            )}
            <h1 className="m-0 font-display text-[clamp(2.5rem,6.4cqi,5.5rem)] leading-[0.98] font-light tracking-[-0.02em] whitespace-pre-line text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
              <RichText text={s.title} accentColor={s.accent_color} />
            </h1>
            {s.lead &&
              (isShortSub ? (
                <p className="m-0 font-mono text-[11px] tracking-[0.22em] text-white/75 uppercase @3xl:text-xs">
                  {s.lead}
                </p>
              ) : (
                <p className="m-0 max-w-[34em] text-clead whitespace-pre-line text-white/85">
                  {s.lead}
                </p>
              ))}
            {(s.primary || s.secondary) && (
              <div
                className={cn(
                  "flex flex-wrap gap-3 pt-2",
                  isCenter && "justify-center",
                  isRight && "justify-end",
                )}
              >
                {s.primary && (
                  <ButtonLink href={s.primary.url} arrow>
                    {s.primary.label}
                  </ButtonLink>
                )}
                {s.secondary && (
                  <ButtonLink href={s.secondary.url} variant="secondary">
                    {s.secondary.label}
                  </ButtonLink>
                )}
              </div>
            )}
          </div>
        </div>

        {s.scroll_label && (
          <a
            href={s.scroll_href || "#"}
            className={cn(
              "group absolute bottom-10 z-10 hidden flex-col items-center gap-3 text-white/75 no-underline transition-colors hover:text-white @3xl:flex",
              isRight ? "left-8" : "right-8",
            )}
          >
            <span className="font-mono text-[11px] tracking-[0.24em] uppercase [writing-mode:vertical-rl]">
              {s.scroll_label}
            </span>
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full transition-transform duration-300 group-hover:scale-125"
              style={{ backgroundColor: accent, boxShadow: `0 0 12px ${accent}` }}
            />
            <span
              aria-hidden="true"
              className="h-14 w-px bg-gradient-to-b from-white/75 to-transparent transition-all duration-300 group-hover:h-16"
            />
          </a>
        )}
      </header>
    );
  }

  if (s.layout === "dual-art") {
    const leftArt = s.art_left ?? s.background;
    const rightArt = s.art_right ?? s.art_left ?? s.background;
    const accent = s.accent_color || "var(--accent)";
    const extraShade = s.dim > 0 ? `rgba(0, 0, 0, ${Math.min(0.85, s.dim / 140)})` : null;

    return (
      <header
        id={id}
        data-hero="dual-art"
        className="relative isolate grid min-h-[520px] grid-cols-1 overflow-hidden border-b border-line bg-black @3xl:min-h-[min(94svh,64rem)] @3xl:grid-cols-2"
      >
        {leftArt && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-[-6%] -z-20 h-full w-[56%] @max-3xl:top-[6%] @max-3xl:left-[-18%] @max-3xl:aspect-square @max-3xl:h-auto @max-3xl:w-[78cqi]"
          >
            <HeroVisual
              media={leftArt}
              objectPosition={objectPosition}
              sizes="56vw"
              className="opacity-85"
            />
          </div>
        )}
        {rightArt && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 right-[-6%] -z-20 h-full w-[56%] @max-3xl:top-[10%] @max-3xl:right-[-18%] @max-3xl:aspect-square @max-3xl:h-auto @max-3xl:w-[78cqi]",
              s.mirror_right && "-scale-x-100",
            )}
          >
            <HeroVisual
              media={rightArt}
              objectPosition={objectPosition}
              sizes="56vw"
              className="opacity-85"
            />
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#000_0%,rgb(0_0_0/78%)_38%,rgb(0_0_0/18%)_74%,rgb(0_0_0/42%)_100%)] @max-3xl:bg-[linear-gradient(180deg,rgb(0_0_0/42%)_0%,#000_56%,#000_100%)]"
        />
        {extraShade && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{ backgroundColor: extraShade }}
          />
        )}

        {s.top_badge && (
          <p
            className={cn(
              "pointer-events-none absolute top-20 left-4 m-0 font-display text-[clamp(18px,2.1cqi,36px)] tracking-[0.05em] @3xl:top-24 @3xl:left-10 @7xl:left-20",
              !s.accent_color && "zxc-blood-display text-accent",
            )}
            style={s.accent_color ? { color: accent } : undefined}
          >
            {s.top_badge}
          </p>
        )}

        <div
          data-enter
          className={cn(
            CWRAP,
            "col-span-full flex flex-col justify-end pt-36 pb-16 @3xl:col-span-1 @3xl:justify-center @3xl:py-28",
          )}
        >
          {s.label && (
            <p
              className={cn(
                "mb-4 font-display text-[clamp(13px,1.2cqi,20px)] tracking-[0.12em] uppercase",
                !s.accent_color && "zxc-blood-text text-accent",
              )}
              style={s.accent_color ? { color: accent } : undefined}
            >
              {s.label}
            </p>
          )}
          <h1 className="zxc-blood-display m-0 font-display text-[clamp(44px,8cqi,140px)] leading-[0.86] font-light tracking-[-0.025em] whitespace-pre-line text-white">
            <RichText text={s.title} accentColor={s.accent_color} />
          </h1>
          {s.lead && (
            <p className="mt-5 max-w-[36em] text-clead whitespace-pre-line text-ink-2">{s.lead}</p>
          )}
          {(s.primary || s.secondary) && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {s.primary && (
                <ButtonLink href={s.primary.url} arrow>
                  {s.primary.label}
                </ButtonLink>
              )}
              {s.secondary && (
                <ButtonLink href={s.secondary.url} variant="secondary">
                  {s.secondary.label}
                </ButtonLink>
              )}
            </div>
          )}
        </div>

        {s.side_note && (
          <p
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute right-4 bottom-8 m-0 hidden font-display text-xs tracking-[0.16em] uppercase [writing-mode:vertical-rl] @3xl:block @7xl:right-8",
              !s.accent_color && "zxc-blood-text text-ink-2",
            )}
            style={s.accent_color ? { color: accent } : undefined}
          >
            {s.side_note}
          </p>
        )}
      </header>
    );
  }

  if (s.layout === "poster") {
    const poster = s.background ?? s.avatar;
    return (
      <header
        id={id}
        data-hero="poster"
        className={cn(
          CWRAP,
          "grid grid-cols-[minmax(0,1fr)] items-center gap-10 py-14 @3xl:py-20 @5xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] @5xl:gap-16 @5xl:py-24",
        )}
      >
        <div className="flex flex-col gap-6" data-enter>
          {s.label && <span className="label">{s.label}</span>}
          <h1 className="font-display text-[clamp(2.4rem,5.4cqi,4.75rem)] leading-[1.02] font-medium tracking-[-0.02em] whitespace-pre-line">
            <RichText text={s.title} accentColor={s.accent_color} />
          </h1>
          {s.lead && (
            <p className="max-w-[34em] text-clead whitespace-pre-line text-ink-2">{s.lead}</p>
          )}
          {(s.primary || s.secondary) && (
            <div className="flex flex-wrap gap-3 pt-1">
              {s.primary && (
                <ButtonLink href={s.primary.url} arrow>
                  {s.primary.label}
                </ButtonLink>
              )}
              {s.secondary && (
                <ButtonLink href={s.secondary.url} variant="secondary">
                  {s.secondary.label}
                </ButtonLink>
              )}
            </div>
          )}
        </div>

        <div className="mx-auto w-full max-w-[30rem] @5xl:mx-0 @5xl:justify-self-end">
          <PhotoFrame
            frameStyle={s.poster_frame}
            shape={s.poster_shape}
            fastener={s.poster_fastener}
            caption={s.poster_caption || undefined}
            frameColor={s.accent_color ?? undefined}
            className="w-full"
          >
            <div
              className="relative w-full overflow-hidden bg-raised"
              style={{ aspectRatio: HERO_ASPECT_CSS[s.poster_aspect] }}
            >
              {poster ? (
                <HeroVisual
                  media={poster}
                  objectPosition={objectPosition}
                  sizes="(min-width: 1024px) 480px, 92vw"
                />
              ) : (
                <div className="grid size-full place-items-center p-8 text-center font-mono text-xs tracking-[0.16em] text-muted uppercase">
                  {ctx.siteTitle || "POSTER"}
                </div>
              )}
            </div>
          </PhotoFrame>
        </div>
      </header>
    );
  }

  const side =
    s.layout === "collage" ? (
      s.media.length ? (
        <HeroCollage media={s.media} />
      ) : null
    ) : name ? (
      <ProfileCard
        name={name}
        role={s.card_role}
        address={ctx.address}
        chips={s.chips}
        avatarUrl={s.avatar?.url}
        pattern={s.pattern}
      />
    ) : null;

  return (
    <header
      id={id}
      data-hero={s.layout}
      className={cn(
        CWRAP,
        "grid grid-cols-[minmax(0,1fr)] items-center gap-12 py-16 @5xl:grid-cols-[minmax(0,1fr)_520px] @5xl:gap-16 @5xl:py-24",
      )}
    >
      <HeroText s={s} />
      {side}
    </header>
  );
}

/** Desktop columns per fact count: rows stay balanced (6 → 3 + 3, 9 → 3 × 3). */
const FACT_COLUMNS: Record<number, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 3,
  7: 4,
  8: 4,
  9: 3,
  10: 5,
};
const GRID_COLS: Record<number, string> = {
  1: "@4xl:grid-cols-1",
  2: "@4xl:grid-cols-2",
  3: "@4xl:grid-cols-3",
  4: "@4xl:grid-cols-4",
  5: "@4xl:grid-cols-5",
};

function Facts({ id, settings: s }: Props<"facts">) {
  const n = s.items.length;
  const cols = FACT_COLUMNS[n] ?? 4;
  return (
    <section id={id} aria-label="Факты" className={CWRAP}>
      {/* Cells draw their top and left lines; the outer ones hide under the wrapper. */}
      <div className="overflow-hidden border-y border-line">
        <div className={cn("-mt-px grid", n > 1 ? "grid-cols-2" : "grid-cols-1", GRID_COLS[cols])}>
          {s.items.map((item, i) => (
            <div
              key={i}
              className={cn(
                "flex flex-col gap-3 border-t border-line py-6 pr-4 @4xl:py-8 @4xl:pr-6",
                i % 2 ? "border-l pl-4" : "pl-0",
                i % cols ? "@4xl:border-l @4xl:pl-6" : "@4xl:border-l-0 @4xl:pl-0",
                n % 2 === 1 && i === n - 1 && "@max-4xl:col-span-2",
              )}
            >
              <span className="font-display text-cstat font-medium">{item.value}</span>
              <span className="max-w-[16em] text-ink-2">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Experience({ id, settings: s }: Props<"experience">) {
  const last = s.items.length - 1;
  return (
    <section id={id} className={cn(CWRAP, "scroll-mt-20 pt-20 pb-14 @3xl:pt-24 @3xl:pb-18")}>
      <SectionHead label={s.label} title={s.title} />
      <ol>
        {s.items.map((item, i) => (
          <li
            key={i}
            className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-x-5 pb-10 last:pb-0 @3xl:gap-x-8"
          >
            {i < last && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-12 bottom-2 left-5 w-px -translate-x-1/2",
                  item.current ? "bg-linear-to-b from-accent to-line-2" : "bg-line-2",
                )}
              />
            )}
            <span
              className={cn(
                "grid size-10 place-items-center rounded-full border font-mono text-[13px]",
                item.current
                  ? "border-accent bg-accent text-accent-ink shadow-[0_0_0_5px_color-mix(in_srgb,var(--accent)_16%,transparent),0_0_28px_var(--glow)]"
                  : "border-line-2 bg-surface text-ink-2",
              )}
            >
              {i + 1}
            </span>
            <div className="grid gap-2 pt-1.5 @3xl:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] @3xl:gap-6">
              <div className="flex flex-col items-start gap-1.5">
                <b className="font-display text-xl leading-snug font-medium">{item.title}</b>
                {item.current && (
                  <span className="label text-accent">{ru.builder.fields.current}</span>
                )}
              </div>
              {item.text && (
                <p className="whitespace-pre-line text-ink-2 @3xl:pt-0.5">{item.text}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Projects({ id, settings: s }: Props<"projects">) {
  if (s.layout === "zxc") {
    return (
      <section id={id} className={cn(CWRAP, "scroll-mt-20 pt-10 pb-16 @3xl:pb-20")}>
        <SectionHead
          label={s.label}
          title={s.title}
          aside={s.all_link ? <SmartLink link={s.all_link} className={accentLink} /> : undefined}
        />
        <div className="grid grid-cols-1 items-start gap-x-[6%] gap-y-12 @3xl:grid-cols-2 @3xl:gap-y-16">
          {s.items.map((p, i) => {
            const offset = i % 2 === 1;
            return (
              <article
                key={i}
                className={cn(
                  "group flex min-w-0 flex-col gap-4 border-t border-line pt-6",
                  offset && "@3xl:mt-14",
                )}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-xs tracking-[0.12em] uppercase">
                  <span className="text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {p.label && <span className="text-muted">{p.label}</span>}
                </div>
                <h3 className="font-display text-[clamp(1.85rem,3cqi,2.85rem)] leading-[0.96] font-light break-words">
                  {p.title}
                </h3>
                {p.text && (
                  <p className="max-w-[34em] font-editorial text-[18px] leading-[1.6] whitespace-pre-line text-ink-2">
                    {p.text}
                  </p>
                )}
                {p.tags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-y-1 font-display text-xs tracking-[0.1em] text-muted uppercase">
                    {p.tags.map((tag, t) => (
                      <span key={`${tag}-${t}`} className="inline-flex items-center">
                        <span>{tag}</span>
                        {t < p.tags.length - 1 && (
                          <span aria-hidden="true" className="mx-2 text-accent/55">
                            /
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                )}
                {p.link && (
                  <div className="pt-2">
                    <a
                      href={p.link.url}
                      {...externalProps(p.link.url)}
                      className="zxc-rule-bottom inline-flex items-center gap-2 pb-1 font-display text-base tracking-[0.08em] text-accent uppercase no-underline"
                    >
                      {p.link.label}
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5"
                      >
                        ↗
                      </span>
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  if (s.layout === "list") {
    return (
      <section id={id} className={cn(CWRAP, "scroll-mt-20 pt-6 pb-14 @3xl:pb-18")}>
        <SectionHead
          label={s.label}
          title={s.title}
          aside={s.all_link ? <SmartLink link={s.all_link} className={accentLink} /> : undefined}
        />
        <ol className="border-t border-line">
          {s.items.map((p, i) => (
            <li
              key={i}
              className="group grid grid-cols-[minmax(0,1fr)] items-baseline gap-3 border-b border-line py-5 @3xl:grid-cols-[48px_minmax(0,1fr)_minmax(0,1.2fr)_auto] @3xl:gap-6"
            >
              <span className="font-mono text-xs tracking-[0.14em] text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                {p.label && <span className="label block">{p.label}</span>}
                <h3 className="font-display text-2xl leading-tight font-medium">{p.title}</h3>
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                {p.text && <p className="whitespace-pre-line text-ink-2">{p.text}</p>}
                {p.tags.length > 0 && (
                  <span className="font-mono text-xs tracking-[0.08em] text-muted uppercase">
                    {p.tags.join(" · ")}
                  </span>
                )}
              </div>
              {p.link && (
                <a
                  href={p.link.url}
                  {...externalProps(p.link.url)}
                  className={cn(accentLink, "shrink-0 whitespace-nowrap")}
                >
                  {p.link.label} ↗
                </a>
              )}
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section id={id} className={cn(CWRAP, "scroll-mt-20 pt-6 pb-14 @3xl:pb-18")}>
      <SectionHead
        label={s.label}
        title={s.title}
        aside={s.all_link ? <SmartLink link={s.all_link} className={accentLink} /> : undefined}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 @3xl:grid-cols-2 @5xl:grid-cols-3">
        {s.items.map((p, i) => {
          const body = (
            <>
              {p.label && <span className="label">{p.label}</span>}
              <h3 className="font-display text-h3 font-medium">{p.title}</h3>
              {p.text && <p className="whitespace-pre-line text-ink-2">{p.text}</p>}
              {p.tags.length > 0 && (
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  {p.tags.map((tag, t) => (
                    <Chip key={`${tag}-${t}`}>{tag}</Chip>
                  ))}
                </div>
              )}
              {p.link && (
                <span
                  className={cn(
                    "flex items-center gap-2.5 border-t border-line pt-5 font-medium",
                    !p.tags.length && "mt-auto",
                  )}
                >
                  <Icon name={/github\.com/i.test(p.link.url) ? "github" : "external"} size={20} />
                  {p.link.label}
                </span>
              )}
            </>
          );
          const card =
            "flex flex-col gap-4 rounded-lg @3xl:min-h-[300px] border border-line bg-surface p-6 shadow-[inset_0_1px_0_rgba(255,255,255,.05)] @lg:p-8";
          return p.link ? (
            <a
              key={i}
              href={p.link.url}
              {...externalProps(p.link.url)}
              className={cn(
                card,
                "transition-[transform,border-color,box-shadow] duration-200 ease-neon hover:-translate-y-0.5 hover:border-line-2 hover:shadow-[inset_0_1px_0_rgba(255,255,255,.05),0_12px_32px_rgba(0,0,0,.35)]",
              )}
            >
              {body}
            </a>
          ) : (
            <div key={i} className={card}>
              {body}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Interests({ id, settings: s }: Props<"interests">) {
  return (
    <section id={id} aria-label={s.label || "Интересы"} className={CWRAP}>
      <div className="flex flex-col gap-4 border-y border-line py-8 @3xl:flex-row @3xl:items-center @3xl:gap-6 @3xl:py-10">
        {s.label && <span className="label shrink-0 @3xl:w-[120px]">{s.label}</span>}
        <div className="flex flex-wrap gap-2">
          {s.items.map((item, i) => (
            <Chip key={`${item}-${i}`} className="h-10 px-[18px] text-[15px]">
              {item}
            </Chip>
          ))}
        </div>
      </div>
    </section>
  );
}

function StackBlock({ id, settings: s }: Props<"stack">) {
  return (
    <section id={id} className={cn(CWRAP, "scroll-mt-20 pt-6 pb-14 @3xl:pb-18")}>
      <SectionHead label={s.label} title={s.title} />
      <ul className="grid grid-cols-[minmax(0,1fr)] border-t border-line @3xl:grid-cols-2 @3xl:gap-x-12">
        {s.items.map((skill, i) => (
          <li key={`${skill.name}-${i}`} className="flex flex-col gap-3 border-b border-line py-5">
            <div className="flex items-start justify-between gap-4">
              <span className="flex min-w-0 flex-col gap-0.5">
                <b className="text-lg font-medium">{skill.name}</b>
                {skill.note && <span className="text-sm text-muted">{skill.note}</span>}
              </span>
              {skill.grade && (
                <span className="shrink-0 rounded-full border border-[color-mix(in_srgb,var(--accent)_45%,transparent)] px-2.5 py-1 font-mono text-[12px] tracking-wide text-accent uppercase">
                  {ru.builder.grades[skill.grade]}
                </span>
              )}
            </div>
            {skill.level > 0 && (
              <div className="flex items-center gap-3">
                <span
                  role="meter"
                  aria-label={skill.name}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={skill.level}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-raised"
                >
                  <span
                    style={{ width: `${skill.level}%` }}
                    className="block h-full rounded-full bg-accent shadow-[0_0_12px_var(--glow)]"
                  />
                </span>
                <span className="w-10 text-right font-mono text-[13px] text-muted">
                  {skill.level}%
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

const CONTACT_ICON: Record<ContactKind, IconName> = {
  telegram: "send",
  github: "github",
  email: "mail",
  phone: "phone",
  vk: "link",
  linkedin: "linkedin",
  website: "globe",
};

function Contacts({ id, settings: s }: Props<"contacts">) {
  if (s.layout === "zxc") {
    return (
      <section
        id={id}
        className="relative isolate flex min-h-[420px] scroll-mt-20 flex-col justify-center overflow-hidden border-t border-line py-16 @3xl:min-h-[min(78svh,880px)] @3xl:py-28"
      >
        {s.background && (
          <div className="pointer-events-none absolute top-0 right-[-7%] -z-20 h-full w-[54%] opacity-75 @max-3xl:top-auto @max-3xl:right-[-18%] @max-3xl:bottom-0 @max-3xl:h-[72%] @max-3xl:w-[84%] @max-3xl:opacity-60">
            <Cover media={s.background} sizes="54vw" className="object-[50%_25%]" />
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#000_18%,rgb(0_0_0/74%)_50%,rgb(0_0_0/22%)_100%)] @max-3xl:bg-[linear-gradient(180deg,#000_10%,rgb(0_0_0/76%)_48%,rgb(0_0_0/26%)_100%)]"
        />
        <div className={cn(CWRAP, "relative z-10")}>
          {s.eyebrow && (
            <p className="zxc-blood-text mb-4 font-display text-[clamp(14px,1.2cqi,20px)] tracking-[0.12em] uppercase">
              {s.eyebrow}
            </p>
          )}
          <h2 className="zxc-blood-display m-0 font-display text-[clamp(52px,9cqi,164px)] leading-[0.86] font-light tracking-[-0.03em] whitespace-pre-line">
            {s.title}
            {s.title_muted && <span className="opacity-70"> {s.title_muted}</span>}
          </h2>
          <div className="mt-12 flex flex-col gap-6 @3xl:mt-20">
            {s.items.map((c, i) => (
              <a
                key={i}
                href={c.url}
                {...externalProps(c.url)}
                className="zxc-rule-bottom group/c flex w-max max-w-full flex-wrap items-baseline gap-x-6 gap-y-2 pb-2.5 font-display text-[clamp(18px,2cqi,34px)] no-underline"
              >
                <span className="zxc-blood-text zxc-blood-link">{c.label}</span>
                <span className="zxc-blood-text zxc-blood-link uppercase">{c.value}</span>
                <span
                  aria-hidden="true"
                  className="zxc-blood-text transition-transform group-hover/c:translate-x-1 group-hover/c:-translate-y-1"
                >
                  ↗
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={id} className={cn(CWRAP, "scroll-mt-20 pt-20 pb-16 @3xl:pt-24 @3xl:pb-18")}>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl:gap-16">
        <h2 className="font-display text-ch2xl font-medium">
          {s.title}
          {s.title_muted && <span className="text-muted"> {s.title_muted}</span>}
        </h2>
        <div className="flex flex-col">
          {s.items.map((c, i) => (
            <a
              key={i}
              href={c.url}
              {...externalProps(c.url)}
              className="group/c flex min-h-20 items-center gap-4 border-b border-line py-4 transition-[padding] duration-200 ease-neon first:border-t hover:pl-2"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#eef1f6] text-[#0a0d14]">
                <Icon name={CONTACT_ICON[c.kind]} size={22} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="label">{c.label}</span>
                <b className="truncate text-lg font-medium">{c.value}</b>
              </span>
              <Icon
                name="external"
                className="text-muted transition-[transform,color] duration-200 ease-neon group-hover/c:translate-x-0.5 group-hover/c:-translate-y-0.5 group-hover/c:text-accent"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Resume({ id, settings: s }: Props<"resume">) {
  if (!s.file) return null;
  return (
    <section id={id} className={CWRAP}>
      <div className="flex items-center gap-3 border-t border-line py-8">
        <Icon name="download" size={18} className="text-accent" />
        <a href={s.file.url} download className={accentLink}>
          {s.label}
        </a>
        <span className="font-mono text-[13px] text-muted">PDF</span>
      </div>
    </section>
  );
}

function Moodboard({ id, settings: s }: Props<"moodboard">) {
  return (
    <section id={id} className="scroll-mt-20 py-14 @3xl:py-18">
      <div className={CWRAP}>
        {(s.label || s.title) && <SectionHead label={s.label} title={s.title || undefined} />}
        <MoodboardView data={s} />
      </div>
    </section>
  );
}

const RENDERERS: { [T in AnyBlock["type"]]: (props: Props<T>) => ReactNode } = {
  hero: Hero,
  facts: Facts,
  experience: Experience,
  projects: Projects,
  interests: Interests,
  stack: StackBlock,
  contacts: Contacts,
  resume: Resume,
  moodboard: Moodboard,
  ...PERSONAL_RENDERERS,
  ...MEDIA_RENDERERS,
  ...COLLAGE_RENDERERS,
  ...EDITORIAL_RENDERERS,
};

/** Renders a single block wrapped in its SectionFrame. */
export function RenderBlock({ block, ctx }: { block: AnyBlock; ctx: RenderContext }) {
  const Render = RENDERERS[block.type] as (props: Props<typeof block.type>) => ReactNode;
  if (!Render) return null;
  return (
    <SectionFrame appearance={block.appearance}>
      <Render id={anchorId(block)} settings={block.settings} ctx={ctx} />
    </SectionFrame>
  );
}

/** Renders visible blocks; a block that fails to render never breaks the page. */
export function Blocks({ blocks, ctx }: { blocks: readonly AnyBlock[]; ctx: RenderContext }) {
  const fullCtx: RenderContext = { ...ctx, blocks };
  return (
    <>
      {blocks
        .filter((b) => !b.hidden)
        .map((block) => (
          <RenderBlock key={block.id} block={block} ctx={fullCtx} />
        ))}
    </>
  );
}
