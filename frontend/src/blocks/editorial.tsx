import Image from "next/image";

import { AskBlock } from "@/components/public/AskBlock";
import {
  GalleryView,
  MarqueeBackdrop,
  PanoramaView,
  ShowcaseView,
  SpotlightView,
} from "@/components/public/EditorialBlocks";
import { PhotoFrame, RichText } from "@/components/public/PhotoFrame";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

import type { CardAspect } from "./schemas";
import { CWRAP, type BlockProps as Props } from "./ui";

const ASPECT_CSS: Record<CardAspect, string> = {
  "3:4": "3 / 4",
  "4:5": "4 / 5",
  "1:1": "1 / 1",
  "4:3": "4 / 3",
  "16:9": "16 / 9",
  "9:16": "9 / 16",
};

function Spotlight({ id, settings }: Props<"spotlight">) {
  return <SpotlightView id={id} settings={settings} />;
}

function Gallery({ id, settings }: Props<"gallery">) {
  return <GalleryView id={id} settings={settings} />;
}

function Split({ id, settings: s }: Props<"split">) {
  const reversed = s.layout === "image-left";
  return (
    <section id={id} className="scroll-mt-20 py-14 @3xl:py-20">
      <div
        className={cn(CWRAP, "grid grid-cols-1 items-center gap-10 @3xl:grid-cols-2 @3xl:gap-16")}
      >
        <div className={cn("flex flex-col gap-5", reversed && "@3xl:order-2")}>
          {s.kicker && (
            <p
              className="text-[clamp(24px,2.6vw,34px)] font-bold"
              style={{
                fontFamily: "var(--ff-caveat, var(--site-display)), cursive",
                color: s.accent_color || "var(--accent)",
              }}
            >
              {s.kicker}
            </p>
          )}
          <h2 className="font-display text-[clamp(36px,4.8vw,68px)] leading-[0.95] font-light text-ink">
            <RichText text={s.title} accentColor={s.accent_color} />
          </h2>
          {s.body && (
            <p className="max-w-[50ch] text-base leading-relaxed whitespace-pre-line text-ink-2">
              <RichText text={s.body} accentColor={s.accent_color} />
            </p>
          )}
          {s.button?.label && (
            <div className="pt-2">
              <ButtonLink href={s.button.url} arrow>
                {s.button.label}
              </ButtonLink>
            </div>
          )}
        </div>

        <div className={cn("mx-auto w-full max-w-[520px]", reversed && "@3xl:order-1")}>
          <PhotoFrame
            frameStyle={s.frame_style}
            frameColor={s.frame_color}
            frameBg={s.frame_bg}
            frameWidth={s.frame_width}
            shape={s.shape}
            fastener={s.fastener}
            fastenerColor={s.fastener_color}
            showHud={s.show_hud}
            hudLeft={s.hud_left}
            hudRight={s.hud_right}
            className="w-full"
          >
            <div
              className="relative w-full bg-raised"
              style={{ aspectRatio: ASPECT_CSS[s.aspect] }}
            >
              {s.media ? (
                <Image
                  src={s.media.url}
                  alt={s.title}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-500 group-hover/frame:scale-[1.03]"
                />
              ) : (
                <div className="grid size-full place-items-center text-sm text-muted">
                  Загрузите фото
                </div>
              )}
            </div>
          </PhotoFrame>
        </div>
      </div>
    </section>
  );
}

function MarqueeBanner({ id, settings: s }: Props<"marquee_banner">) {
  const alignClass =
    s.align === "left"
      ? "items-start text-left"
      : s.align === "right"
        ? "items-end text-right"
        : "items-center text-center";

  return (
    <section
      id={id}
      className="relative scroll-mt-20 overflow-hidden py-20 @3xl:py-28"
      style={{ backgroundColor: s.bg_color || undefined }}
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
      <div className={cn(CWRAP, "relative z-10 flex max-w-4xl flex-col gap-5", alignClass)}>
        {s.kicker && (
          <p
            className="text-[clamp(24px,2.8vw,36px)] font-bold"
            style={{
              fontFamily: "var(--ff-caveat, var(--site-display)), cursive",
              color: s.accent_color || "var(--accent)",
            }}
          >
            {s.kicker}
          </p>
        )}
        <h2 className="font-display text-[clamp(32px,4.6vw,64px)] leading-[1.04] font-light text-ink">
          <RichText text={s.title} accentColor={s.accent_color} />
        </h2>
        {s.sub && (
          <p className="font-mono text-[11px] tracking-[0.22em] text-muted uppercase">{s.sub}</p>
        )}
        {s.button?.label && (
          <div className="pt-2">
            <ButtonLink href={s.button.url} arrow>
              {s.button.label}
            </ButtonLink>
          </div>
        )}
      </div>
    </section>
  );
}

function Showcase({ id, settings, ctx }: Props<"showcase">) {
  return <ShowcaseView id={id} settings={settings} allBlocks={ctx.blocks} />;
}

function Panorama({ id, settings, ctx }: Props<"panorama">) {
  return <PanoramaView id={id} settings={settings} preview={ctx.preview} />;
}

function Ask({ id, settings, ctx }: Props<"ask">) {
  return (
    <AskBlock
      id={id}
      settings={settings}
      siteTitle={ctx.siteTitle}
      host={ctx.host}
      live={ctx.live}
      preview={ctx.preview}
    />
  );
}

export const EDITORIAL_RENDERERS = {
  spotlight: Spotlight,
  gallery: Gallery,
  split: Split,
  marquee_banner: MarqueeBanner,
  showcase: Showcase,
  panorama: Panorama,
  ask: Ask,
};
