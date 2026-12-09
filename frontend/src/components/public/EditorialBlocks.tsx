"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { AnyBlock, CardAspect, SettingsOf } from "@/blocks/schemas";
import { CWRAP, SectionHead, externalProps } from "@/blocks/ui";
import { AtmosphereLayer } from "@/components/public/AtmosphereLayer";
import { MoodboardView } from "@/components/public/MoodboardView";
import { PhotoFrame, RichText } from "@/components/public/PhotoFrame";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const ASPECT_CSS: Record<CardAspect, string> = {
  "3:4": "3 / 4",
  "4:5": "4 / 5",
  "1:1": "1 / 1",
  "4:3": "4 / 3",
  "16:9": "16 / 9",
  "9:16": "9 / 16",
};

function MarqueeLine({
  text,
  strokeColor,
  color,
}: {
  text: string;
  strokeColor?: string | null;
  color?: string | null;
}) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <span
      className="pr-12 font-display text-[clamp(56px,9.5vw,140px)] leading-[0.88] font-light tracking-[-0.03em] uppercase"
      style={{ color: color || "#ffffff" }}
    >
      {parts.map((part, i) =>
        part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
          <em
            key={i}
            className="italic"
            style={{
              color: "transparent",
              WebkitTextStroke: `1px ${strokeColor || "var(--accent)"}`,
            }}
          >
            {part.slice(1, -1)}
          </em>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </span>
  );
}

/** Double-row infinite editorial marquee backdrop (shared by Spotlight & MarqueeBanner). */
export function MarqueeBackdrop({
  line1,
  line2,
  color,
  strokeColor,
  opacity = 16,
  speed = 38,
}: {
  line1: string;
  line2: string;
  color?: string | null;
  strokeColor?: string | null;
  opacity?: number;
  speed?: number;
}) {
  if (!line1 && !line2) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 flex flex-col justify-center gap-6 overflow-hidden"
      style={{ opacity: opacity / 100 }}
    >
      {line1 && (
        <div
          className="marquee-track flex w-max whitespace-nowrap"
          style={{ "--marquee-duration": `${speed}s` } as CSSProperties}
        >
          <MarqueeLine text={line1} color={color} strokeColor={strokeColor} />
          <MarqueeLine text={line1} color={color} strokeColor={strokeColor} />
        </div>
      )}
      {line2 && (
        <div
          className="marquee-track flex w-max whitespace-nowrap"
          style={
            {
              "--marquee-duration": `${Math.round(speed * 1.15)}s`,
              animationDirection: "reverse",
            } as CSSProperties
          }
        >
          <MarqueeLine text={line2} color={color} strokeColor={strokeColor} />
          <MarqueeLine text={line2} color={color} strokeColor={strokeColor} />
        </div>
      )}
    </div>
  );
}

/** Cover Spotlight: interactive magazine cover switcher with shutter flash, cutout & autograph. */
export function SpotlightView({
  id,
  settings: s,
}: {
  id: string;
  settings: SettingsOf<"spotlight">;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [flash, setFlash] = useState(false);

  const safeIdx = s.thumbs.length ? Math.min(activeIdx, s.thumbs.length - 1) : 0;
  const active = s.thumbs[safeIdx] ?? null;

  const pickThumb = (idx: number) => {
    setActiveIdx(idx);
    setFlash(true);
    setTimeout(() => setFlash(false), 180);
  };

  return (
    <section
      id={id}
      className="relative scroll-mt-20 overflow-hidden py-16 @3xl:py-24"
      style={{
        backgroundColor: s.bg_color || undefined,
        backgroundImage: s.glow_opacity
          ? `radial-gradient(ellipse 46% 52% at 54% 52%, color-mix(in srgb, ${s.glow_color || "var(--accent)"} ${s.glow_opacity}%, transparent), transparent 68%)`
          : undefined,
      }}
    >
      {s.marquee_enabled && (
        <MarqueeBackdrop
          line1={s.marquee_line1}
          line2={s.marquee_line2}
          color={s.marquee_color}
          strokeColor={s.marquee_stroke}
          opacity={s.marquee_opacity}
          speed={s.marquee_speed}
        />
      )}

      <div
        className={cn(
          CWRAP,
          "relative z-10 grid grid-cols-1 items-center gap-10 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] @4xl:gap-16",
        )}
      >
        <div className="flex flex-col gap-5">
          {s.kicker && (
            <p
              className="inline-block w-fit -rotate-2 text-[clamp(24px,2.8vw,36px)] font-bold text-accent"
              style={{ fontFamily: "var(--ff-caveat, var(--site-display)), cursive" }}
            >
              {s.kicker}
            </p>
          )}
          <h2 className="font-display text-[clamp(44px,6.4vw,96px)] leading-[0.92] font-light tracking-[-0.03em] text-ink">
            <RichText text={s.title} accentColor={s.glow_color} />
          </h2>
          {s.subtitle && (
            <p className="max-w-[46ch] text-base leading-relaxed whitespace-pre-line text-ink-2">
              <RichText text={s.subtitle} accentColor={s.glow_color} />
            </p>
          )}

          {s.press_items.length > 0 && (
            <dl className="mt-2 flex flex-wrap gap-x-7 gap-y-3 border-t border-line pt-4 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              {s.press_items.map((item, i) => (
                <div key={i}>
                  <dt>{item.label}</dt>
                  <dd className="mt-1 font-medium text-accent">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {s.thumbs.length > 1 && (
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              {s.thumbs.map((thumb, idx) => (
                <button
                  key={`${thumb.media.id}-${idx}`}
                  type="button"
                  onClick={() => pickThumb(idx)}
                  aria-label={thumb.tag || `Обложка ${idx + 1}`}
                  aria-pressed={idx === safeIdx}
                  className={cn(
                    "relative h-[74px] w-[58px] overflow-hidden border bg-bg p-0.5 transition-all duration-200",
                    idx === safeIdx
                      ? "-translate-y-1 border-accent shadow-[0_10px_24px_rgba(0,0,0,0.6),0_0_16px_var(--glow)]"
                      : "border-line-2 opacity-70 hover:opacity-100",
                  )}
                >
                  <Image
                    src={thumb.media.url}
                    alt={thumb.tag || ""}
                    fill
                    unoptimized
                    className={cn(
                      "object-cover transition-all",
                      idx === safeIdx ? "grayscale-0" : "grayscale-[0.55]",
                    )}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-[460px]">
          <PhotoFrame
            frameStyle={s.frame_style}
            frameColor={s.frame_color}
            frameBg={s.frame_bg}
            showHud={s.show_hud}
            hudLeft={s.masthead_left || "SPECIAL ISSUE"}
            hudRight={active?.badge || s.masthead_right || "01"}
            className="w-full"
          >
            <div className="relative aspect-[4/5] w-full bg-raised">
              {active ? (
                <Image
                  src={active.media.url}
                  alt={active.tag || s.title}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-500 group-hover/frame:scale-[1.03]"
                />
              ) : (
                <div className="grid size-full place-items-center p-6 text-center text-sm text-muted">
                  Добавьте обложки в настройках блока
                </div>
              )}

              {(s.masthead_left || s.masthead_right) && (
                <div className="pointer-events-none absolute top-4 right-4 left-4 z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-white uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                  <span>{s.masthead_left}</span>
                  <span>{active?.badge || s.masthead_right}</span>
                </div>
              )}

              {flash && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 bg-white/45"
                />
              )}
            </div>
          </PhotoFrame>

          {s.cutout_image && (
            <div
              className="pointer-events-none absolute -bottom-6 -left-6 z-20 hidden -rotate-6 drop-shadow-[0_20px_36px_rgba(0,0,0,0.85)] @2xl:block"
              style={{ width: s.cutout_width }}
            >
              <Image
                src={s.cutout_image.url}
                alt=""
                width={s.cutout_width}
                height={s.cutout_width}
                unoptimized
                className="h-auto w-full object-contain"
              />
            </div>
          )}

          {(s.autograph_image || s.autograph_text || active?.tag) && (
            <div className="pointer-events-none absolute right-2 -bottom-3 z-20 -rotate-6">
              {s.autograph_image ? (
                <Image
                  src={s.autograph_image.url}
                  alt={s.autograph_text || "Автограф"}
                  width={170}
                  height={90}
                  unoptimized
                  className="h-auto w-36 object-contain"
                  style={{
                    filter: s.autograph_glow
                      ? "drop-shadow(0 0 18px var(--glow)) drop-shadow(0 2px 10px rgba(0,0,0,0.85))"
                      : "drop-shadow(0 2px 10px rgba(0,0,0,0.75))",
                  }}
                />
              ) : (
                <span
                  className="block text-[clamp(28px,3.2vw,44px)] font-bold"
                  style={{
                    fontFamily: "var(--ff-caveat, var(--site-display)), cursive",
                    color: s.autograph_color || "var(--accent)",
                    textShadow: s.autograph_glow
                      ? "0 0 24px var(--glow), 0 4px 16px rgba(0,0,0,0.9)"
                      : "0 4px 14px rgba(0,0,0,0.85)",
                  }}
                >
                  {active?.tag || s.autograph_text}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Photo-card Gallery with per-card style overrides, organic tilt and keyboard-safe lightbox. */
export function GalleryView({ id, settings: s }: { id: string; settings: SettingsOf<"gallery"> }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  if (!s.items.length) return null;

  const colClass =
    s.columns === 2
      ? "grid-cols-1 @xl:grid-cols-2"
      : s.columns === 4
        ? "grid-cols-1 @lg:grid-cols-2 @4xl:grid-cols-4"
        : "grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3";

  const active = openIdx !== null ? s.items[openIdx] : null;

  return (
    <section id={id} className="scroll-mt-20 py-14 @3xl:py-18">
      <div className={CWRAP}>
        {(s.label || s.title) && (
          <SectionHead label={s.label} title={s.title ? <RichText text={s.title} /> : undefined} />
        )}
        {s.lead && <p className="-mt-4 mb-8 max-w-2xl text-ink-2">{s.lead}</p>}

        <div className={cn("grid gap-6 @3xl:gap-8", colClass)}>
          {s.items.map((item, idx) => {
            const autoTilt = s.tilt ? [-2.4, 1.8, -1.6, 2.2][idx % 4] : 0;
            const rot = item.rotation ?? autoTilt;
            const frameStyle = item.frame_style ?? s.frame_style;
            const shape = item.shape ?? s.shape;
            const fastener = item.fastener ?? s.fastener;

            const card = (
              <PhotoFrame
                frameStyle={frameStyle}
                frameColor={item.frame_color ?? s.frame_color}
                frameBg={item.frame_bg ?? s.frame_bg}
                frameWidth={s.frame_width}
                shape={shape}
                fastener={fastener}
                fastenerColor={item.fastener_color ?? s.fastener_color}
                caption={s.show_captions ? item.caption : ""}
                captionColor={s.caption_color}
                rotation={rot}
                showHud={s.show_hud}
                className="w-full hover:z-10 hover:scale-[1.02]"
              >
                <div className="relative w-full" style={{ aspectRatio: ASPECT_CSS[s.aspect] }}>
                  <Image
                    src={item.media.url}
                    alt={item.alt || item.caption}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-500 group-hover/frame:scale-[1.03]"
                  />
                </div>
              </PhotoFrame>
            );

            return s.lightbox ? (
              <button
                key={`${item.media.id}-${idx}`}
                type="button"
                onClick={() => setOpenIdx(idx)}
                className="block cursor-zoom-in text-left"
              >
                {card}
              </button>
            ) : (
              <div key={`${item.media.id}-${idx}`}>{card}</div>
            );
          })}
        </div>
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setOpenIdx(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/92 p-6 backdrop-blur-md"
        >
          <Image
            src={active.media.url}
            alt={active.alt || active.caption}
            width={1600}
            height={1600}
            unoptimized
            className="max-h-[80vh] max-w-[92vw] rounded-md object-contain shadow-2xl"
          />
          {active.caption && <p className="text-lg text-white/90">{active.caption}</p>}
          <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
            {s.items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setOpenIdx((i) => ((i ?? 0) - 1 + s.items.length) % s.items.length)
                  }
                  className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs text-white hover:bg-white/20"
                >
                  ← Назад
                </button>
                <button
                  type="button"
                  onClick={() => setOpenIdx((i) => ((i ?? 0) + 1) % s.items.length)}
                  className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs text-white hover:bg-white/20"
                >
                  Далее →
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setOpenIdx(null)}
              className="rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-xs tracking-wider text-white uppercase hover:bg-white/25"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/** Red Carpet / Neon Runway / Gallery Wall showcase stands with optional moodboard portal modals. */
export function ShowcaseView({
  id,
  settings: s,
  allBlocks = [],
}: {
  id: string;
  settings: SettingsOf<"showcase">;
  allBlocks?: readonly AnyBlock[];
}) {
  const [openBoardId, setOpenBoardId] = useState<string | null>(null);
  if (!s.stands.length) return null;

  const linkedBoard = openBoardId
    ? allBlocks.find((b) => b.type === "moodboard" && b.id === openBoardId)
    : null;

  const isCarpet = s.style === "carpet";
  const isNeon = s.style === "neon-runway";

  return (
    <section
      id={id}
      className="relative scroll-mt-20 overflow-hidden py-16 @3xl:py-24"
      style={{
        background: isCarpet
          ? `linear-gradient(90deg, var(--bg) 0%, color-mix(in srgb, ${s.runner_color} 22%, var(--bg)) 38%, color-mix(in srgb, ${s.runner_color} 44%, var(--bg)) 50%, color-mix(in srgb, ${s.runner_color} 22%, var(--bg)) 62%, var(--bg) 100%)`
          : undefined,
      }}
    >
      {s.flashes && <AtmosphereLayer mode="flashes" contained />}

      {s.show_runner && (isCarpet || isNeon) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-[clamp(140px,22vw,280px)] -translate-x-1/2"
          style={{
            background: isNeon
              ? `linear-gradient(90deg, transparent, color-mix(in srgb, ${s.runner_color} 32%, transparent) 50%, transparent)`
              : `linear-gradient(90deg, color-mix(in srgb, ${s.runner_color} 60%, #000), ${s.runner_color} 50%, color-mix(in srgb, ${s.runner_color} 60%, #000))`,
            borderLeft: `1px solid color-mix(in srgb, ${s.runner_color} 70%, #fff)`,
            borderRight: `1px solid color-mix(in srgb, ${s.runner_color} 70%, #fff)`,
          }}
        />
      )}

      {s.show_ropes && isCarpet && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-24 left-1/2 z-0 w-[clamp(200px,28vw,370px)] -translate-x-1/2 border-x border-dashed border-white/25"
        />
      )}

      <div className={cn(CWRAP, "relative z-10")}>
        {(s.kicker || s.title) && (
          <div className="mx-auto mb-14 max-w-xl rounded-2xl border border-white/15 bg-bg/85 px-6 py-6 text-center backdrop-blur-md">
            {s.kicker && (
              <p
                className="mb-1 inline-block -rotate-2 text-[clamp(22px,2.5vw,32px)] font-bold text-accent"
                style={{ fontFamily: "var(--ff-caveat, var(--site-display)), cursive" }}
              >
                {s.kicker}
              </p>
            )}
            {s.title && (
              <h2 className="font-display text-[clamp(36px,5vw,72px)] leading-[0.95] font-light text-ink">
                <RichText text={s.title} />
              </h2>
            )}
          </div>
        )}

        <div className="flex flex-col gap-16 @3xl:gap-24">
          {s.stands.map((stand, idx) => {
            const isRight = idx % 2 === 1;
            const hasBoard = Boolean(
              stand.board_block_id &&
              allBlocks.some((b) => b.type === "moodboard" && b.id === stand.board_block_id),
            );
            const openAction = () => {
              if (hasBoard) setOpenBoardId(stand.board_block_id);
            };

            const standCard = (
              <div className="group/stand relative mx-auto w-full max-w-[390px] transition-transform duration-300 hover:-translate-y-1.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 -rotate-2 rounded-sm border border-white/15 bg-surface/90 shadow-lg transition-transform duration-300 group-hover/stand:-translate-x-2.5 group-hover/stand:translate-y-1.5 group-hover/stand:-rotate-4"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rotate-2 rounded-sm border border-white/15 bg-bg/95 shadow-lg transition-transform duration-300 group-hover/stand:translate-x-2.5 group-hover/stand:translate-y-1.5 group-hover/stand:rotate-4"
                />
                <div
                  className="relative z-10 border bg-bg/95 p-3.5 shadow-2xl"
                  style={{
                    borderColor: `color-mix(in srgb, ${stand.accent_color} 38%, transparent)`,
                  }}
                >
                  <PhotoFrame frameStyle={stand.frame_style} showHud className="w-full">
                    <div className="relative aspect-[4/5] w-full bg-raised">
                      {stand.poster ? (
                        <Image
                          src={stand.poster.url}
                          alt={stand.title}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-500 group-hover/stand:scale-105"
                        />
                      ) : (
                        <div className="grid size-full place-items-center text-xs text-muted">
                          Постер стенда
                        </div>
                      )}
                      {stand.badge && (
                        <span
                          className="absolute top-3 left-3 z-10 border border-white/20 bg-black/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] uppercase"
                          style={{ color: stand.accent_color }}
                        >
                          {stand.badge}
                        </span>
                      )}
                    </div>
                  </PhotoFrame>
                  <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase">
                    <span className="truncate text-muted">{stand.meta}</span>
                    <span style={{ color: stand.accent_color }}>{stand.cta} →</span>
                  </div>
                </div>
              </div>
            );

            return (
              <article
                key={stand.id}
                className="grid grid-cols-1 items-center gap-8 @3xl:grid-cols-[1fr_minmax(32px,6vw)_1fr]"
              >
                <div className={cn(isRight ? "@3xl:col-start-3" : "@3xl:col-start-1")}>
                  {hasBoard ? (
                    <button
                      type="button"
                      onClick={openAction}
                      className="block w-full cursor-pointer text-left"
                    >
                      {standCard}
                    </button>
                  ) : stand.link ? (
                    <a
                      href={stand.link.url}
                      className="block w-full"
                      {...externalProps(stand.link.url)}
                    >
                      {standCard}
                    </a>
                  ) : (
                    standCard
                  )}
                </div>

                <div
                  className={cn(
                    "flex flex-col gap-3",
                    isRight
                      ? "@3xl:col-start-1 @3xl:row-start-1 @3xl:items-end @3xl:text-right"
                      : "@3xl:col-start-3 @3xl:items-start",
                  )}
                >
                  {stand.kicker && (
                    <p
                      className="-rotate-2 text-[clamp(22px,2.4vw,32px)] font-bold"
                      style={{
                        fontFamily: "var(--ff-caveat, var(--site-display)), cursive",
                        color: stand.accent_color,
                      }}
                    >
                      {stand.kicker}
                    </p>
                  )}
                  <h3 className="font-display text-[clamp(34px,4.5vw,62px)] leading-[0.94] font-light text-ink">
                    <RichText text={stand.title} accentColor={stand.accent_color} />
                  </h3>
                  {hasBoard ? (
                    <button
                      type="button"
                      onClick={openAction}
                      className="mt-2 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-mono text-[11px] tracking-[0.16em] uppercase transition-transform hover:-translate-y-0.5"
                      style={{
                        borderColor: stand.accent_color,
                        color: stand.accent_color,
                        backgroundColor: `color-mix(in srgb, ${stand.accent_color} 14%, transparent)`,
                      }}
                    >
                      {stand.cta || "Открыть доску"} →
                    </button>
                  ) : stand.link ? (
                    <ButtonLink href={stand.link.url} arrow className="mt-2">
                      {stand.link.label || stand.cta}
                    </ButtonLink>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {linkedBoard && linkedBoard.type === "moodboard" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={linkedBoard.settings.title || "Доска"}
          className="fixed inset-0 z-50 bg-black/92 p-3 sm:p-5"
        >
          <MoodboardView
            data={linkedBoard.settings}
            fullscreen
            onCloseFullscreen={() => setOpenBoardId(null)}
          />
        </div>
      )}
    </section>
  );
}

/** Scroll-driven horizontal panorama ride (City Ride) with vehicle motion & lit rooftop billboard. */
export function PanoramaView({
  id,
  settings: s,
  preview = false,
}: {
  id: string;
  settings: SettingsOf<"panorama">;
  preview?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(preview ? 0.72 : 0);

  useEffect(() => {
    if (preview) return;
    const onScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      setProgress(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [preview]);

  const lit = progress >= 0.72;
  const panPercent = progress * 55;
  const vehicleLeft = 6 + progress * 44;

  return (
    <section id={id} className="relative scroll-mt-20">
      <div
        ref={trackRef}
        className="relative w-full"
        style={{ height: preview ? "440px" : `${s.scroll_height}vh` }}
      >
        <div
          className="sticky top-0 flex h-[440px] w-full items-center overflow-hidden @3xl:h-[100svh]"
          style={{ backgroundColor: s.theme_tint }}
        >
          {/* Moving wide panorama world */}
          <div
            className="absolute inset-y-0 left-0 w-[225%] will-change-transform"
            style={{ transform: `translate3d(-${panPercent.toFixed(2)}%, 0, 0)` }}
          >
            {s.panorama ? (
              <Image
                src={s.panorama.url}
                alt={s.billboard_text || "Панорама"}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div
                className="size-full"
                style={{
                  background: `radial-gradient(ellipse 50% 45% at 75% 42%, color-mix(in srgb, ${s.billboard_color} 24%, transparent), transparent 68%), linear-gradient(180deg, ${s.theme_tint} 0%, #191326 65%, #09070d 100%)`,
                }}
              />
            )}

            {/* Rooftop Billboard anchored near the destination */}
            {s.show_billboard && (
              <div
                className={cn(
                  "absolute top-[22%] left-[78%] -translate-x-1/2 rounded-lg border-2 px-7 py-5 text-center transition-all duration-500",
                  lit && "scale-105",
                )}
                style={{
                  backgroundColor: s.billboard_bg,
                  borderColor: s.billboard_color,
                  boxShadow: lit
                    ? `0 0 42px color-mix(in srgb, ${s.billboard_color} 55%, transparent), 0 18px 40px rgba(0,0,0,0.75)`
                    : "0 14px 30px rgba(0,0,0,0.65)",
                }}
              >
                {s.billboard_bulbs && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 rounded-xl border-4 border-dotted transition-opacity duration-500"
                    style={{ borderColor: s.billboard_color, opacity: lit ? 0.95 : 0.35 }}
                  />
                )}
                <p
                  className="text-[clamp(26px,3.2vw,46px)] leading-none font-bold whitespace-nowrap"
                  style={{
                    fontFamily: "var(--ff-caveat, var(--site-display)), cursive",
                    color: s.billboard_color,
                    textShadow: lit ? `0 0 22px ${s.billboard_color}` : undefined,
                  }}
                >
                  {s.billboard_text || "Let's Start"}
                </p>
                {s.billboard_cta &&
                  (s.billboard_href ? (
                    <a
                      href={s.billboard_href}
                      {...externalProps(s.billboard_href)}
                      className="mt-3 inline-block rounded-full border px-4 py-1 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors hover:bg-white/10"
                      style={{ borderColor: s.billboard_color, color: s.billboard_color }}
                    >
                      {s.billboard_cta} →
                    </a>
                  ) : (
                    <span
                      className="mt-2 inline-block font-mono text-[10px] tracking-[0.18em] uppercase opacity-80"
                      style={{ color: s.billboard_color }}
                    >
                      {s.billboard_cta}
                    </span>
                  ))}
              </div>
            )}
          </div>

          {/* Moving vehicle / foreground sprite */}
          {s.vehicle && (
            <div
              className="pointer-events-none absolute bottom-[8%] z-20 w-[clamp(180px,26vw,340px)] drop-shadow-[0_18px_28px_rgba(0,0,0,0.8)] will-change-transform"
              style={{
                left: `${vehicleLeft.toFixed(2)}%`,
                transform: `translateY(${Math.sin(progress * 28) * 2.5}px)`,
              }}
            >
              <Image
                src={s.vehicle.url}
                alt=""
                width={340}
                height={180}
                unoptimized
                className="h-auto w-full object-contain"
              />
            </div>
          )}

          {/* Edge fades */}
          {s.edge_fades && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-bg via-transparent to-bg opacity-85"
            />
          )}

          {/* Progress HUD */}
          {s.show_hud && (
            <div className="pointer-events-none absolute right-6 bottom-5 left-6 z-30 mx-auto flex max-w-xl items-center gap-3 rounded-full border border-white/15 bg-black/70 px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-white/85 uppercase backdrop-blur-md">
              <span className="shrink-0">{s.hud_start}</span>
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full transition-[width] duration-75"
                  style={{
                    width: `${Math.round(progress * 100)}%`,
                    backgroundColor: s.billboard_color,
                  }}
                />
              </div>
              <span className="shrink-0">{s.hud_end}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
