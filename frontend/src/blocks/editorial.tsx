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
  if (s.layout === "zxc-about") {
    return (
      <section id={id} className="scroll-mt-20 py-16 @3xl:py-28">
        <div
          className={cn(
            CWRAP,
            "grid grid-cols-1 items-start gap-y-10 @3xl:grid-cols-2 @3xl:gap-x-[8%] @3xl:gap-y-12",
          )}
        >
          <div className="relative z-10 @3xl:col-start-1 @3xl:row-start-1">
            {s.kicker && (
              <p className="zxc-blood-text mb-4 font-display text-[clamp(14px,1.2cqi,20px)] tracking-[0.12em] uppercase">
                {s.kicker}
              </p>
            )}
            <h2 className="zxc-blood-display m-0 font-display text-[clamp(48px,7.8cqi,138px)] leading-[0.86] font-light tracking-[-0.03em] whitespace-pre-line">
              {s.title}
            </h2>
          </div>

          <div className="relative aspect-[4/5] w-full max-h-[620px] overflow-hidden bg-[#080506] @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1 @3xl:mt-4 @3xl:aspect-auto @3xl:h-[520px] @3xl:max-h-[780px]">
            {s.media ? (
              <Image
                src={s.media.url}
                alt={s.title}
                fill
                unoptimized
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-cover object-[center_27%] opacity-90"
              />
            ) : (
              <div className="grid size-full place-items-center text-sm text-muted">
                Загрузите ч/б иллюстрацию
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,#000_0%,transparent_36%),linear-gradient(90deg,#000_0%,transparent_30%)]"
            />
            {s.caption && (
              <span className="zxc-blood-display absolute right-[5%] bottom-[5%] z-10 font-display text-[clamp(18px,1.8cqi,32px)] tracking-[0.08em]">
                {s.caption}
              </span>
            )}
          </div>

          <div className="max-w-[640px] @3xl:col-start-1 @3xl:row-start-2 @3xl:pt-4">
            {s.lead && (
              <p className="zxc-blood-display mb-6 font-display text-[clamp(26px,3cqi,50px)] leading-[1.08] font-light whitespace-pre-line">
                {s.lead}
              </p>
            )}
            {s.body && (
              <p className="font-editorial text-[20px] leading-[1.66] whitespace-pre-line text-ink-2">
                {s.body}
              </p>
            )}
            {s.quote && (
              <p className="zxc-blood-display mt-8 font-display text-[clamp(20px,2.2cqi,38px)] leading-[1.28] font-light whitespace-pre-line uppercase">
                «{s.quote}»
              </p>
            )}
            {s.button?.label && (
              <div className="pt-6">
                <ButtonLink href={s.button.url} arrow>
                  {s.button.label}
                </ButtonLink>
              </div>
            )}
          </div>

          {s.tags.length > 0 && (
            <div className="col-span-full border-y border-line-2 py-4 font-display text-[clamp(18px,2cqi,34px)] leading-[1.35] tracking-[0.05em] uppercase">
              {s.tags.map((tag, idx) => (
                <span key={`${tag}-${idx}`} className="inline-flex items-center">
                  <span className="zxc-blood-text">{tag}</span>
                  {idx < s.tags.length - 1 && (
                    <span aria-hidden="true" className="mx-[0.45em] text-accent/65">
                      /
                    </span>
                  )}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  const reversed = s.layout === "image-left";
  return (
    <section id={id} className="scroll-mt-20 py-14 @3xl:py-20">
      <div
        className={cn(CWRAP, "grid grid-cols-1 items-center gap-10 @3xl:grid-cols-2 @3xl:gap-16")}
      >
        <div className={cn("flex flex-col gap-5", reversed && "@3xl:order-2")}>
          {s.kicker && (
            <p
              className="text-[clamp(20px,2.6cqi,34px)] font-bold"
              style={{
                fontFamily: "var(--ff-caveat, var(--site-display)), cursive",
                color: s.accent_color || "var(--accent)",
              }}
            >
              {s.kicker}
            </p>
          )}
          <h2 className="font-display text-[clamp(28px,4.8cqi,68px)] leading-[0.95] font-light text-ink">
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
            className="text-[clamp(20px,2.8cqi,36px)] font-bold"
            style={{
              fontFamily: "var(--ff-caveat, var(--site-display)), cursive",
              color: s.accent_color || "var(--accent)",
            }}
          >
            {s.kicker}
          </p>
        )}
        <h2 className="font-display text-[clamp(26px,4.6cqi,64px)] leading-[1.04] font-light text-ink">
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
      demoThreads={ctx.demoThreads}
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
