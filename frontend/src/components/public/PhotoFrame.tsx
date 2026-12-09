import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/cn";

export const FRAME_STYLES = [
  "frameless",
  "clean",
  "line",
  "polaroid",
  "polaroid-noir",
  "polaroid-color",
  "gilded",
  "film-35mm",
  "velvet",
  "acrylic-glass",
  "silver-chrome",
  "torn-paper",
  "vhs-crt",
  "neon-glow",
] as const;
export type FrameStyle = (typeof FRAME_STYLES)[number];

export const MEDIA_SHAPES = [
  "rect",
  "rounded",
  "circle",
  "arch",
  "oval",
  "pill",
  "blob",
] as const;
export type MediaShape = (typeof MEDIA_SHAPES)[number];

export const FASTENERS = [
  "none",
  "tape-top",
  "tape-left",
  "tape-right",
  "tape-rose",
  "tape-black",
  "tape-stripe",
  "tape-corners",
  "pin-red",
  "pin-rose",
  "pin-gold",
  "pin-black",
  "pin-white",
  "pin-mint",
  "mag-round-rose",
  "mag-round-black",
  "mag-round-gold",
  "mag-heart",
  "mag-star",
  "mag-moon",
  "mag-vinyl",
  "mag-flower",
  "mag-bow",
  "clip-wood",
  "clip-gold",
  "clip-silver",
] as const;
export type Fastener = (typeof FASTENERS)[number];

export const FRAME_SWATCHES: Record<FrameStyle, { bg: string; border: string }> = {
  frameless: { bg: "transparent", border: "1px dashed rgba(255,255,255,0.3)" },
  clean: { bg: "#0d0c11", border: "1px solid rgba(255,255,255,0.25)" },
  line: { bg: "#0e0d14", border: "2.5px solid #ffe2e3" },
  "neon-glow": { bg: "#08090e", border: "2px solid #5ab9fc" },
  polaroid: { bg: "#f6f2ea", border: "1px solid #d7cfc2" },
  "polaroid-noir": { bg: "#14131a", border: "1px solid rgba(255,226,227,0.4)" },
  "polaroid-color": { bg: "#ebc1c2", border: "1px solid rgba(255,255,255,0.4)" },
  gilded: { bg: "linear-gradient(135deg,#e7c882,#8d6321,#f3dca0)", border: "2px solid #f7e3b0" },
  "film-35mm": {
    bg: "repeating-linear-gradient(90deg,#fff 0 4px,#111 4px 8px)",
    border: "1px solid #f6b256",
  },
  velvet: { bg: "linear-gradient(135deg,#d41c2c,#5e070f)", border: "1px solid #ffd4be" },
  "acrylic-glass": {
    bg: "linear-gradient(135deg,rgba(255,255,255,0.45),rgba(255,226,227,0.12))",
    border: "1px solid rgba(255,255,255,0.65)",
  },
  "silver-chrome": {
    bg: "linear-gradient(135deg,#f1f4f9,#838b98,#ffffff)",
    border: "1px solid #ffffff",
  },
  "torn-paper": { bg: "#f5efe3", border: "2px dashed #b9aa92" },
  "vhs-crt": { bg: "#1c1b23", border: "1.5px solid #ff4757" },
};

const PIN_COLORS: Record<string, string> = {
  "pin-red": "#e63946",
  "pin-rose": "#f2a0b0",
  "pin-gold": "#e7c882",
  "pin-black": "#1e1d24",
  "pin-white": "#f5f3ef",
  "pin-mint": "#82e6c2",
};

const MAG_ROUND_COLORS: Record<string, string> = {
  "mag-round-rose": "#f2a0b0",
  "mag-round-black": "#222029",
  "mag-round-gold": "#e7c882",
};

/** Renders a realistic pin, tape strip, magnet or clip anchored to a card's top edge. */
export function FastenerBadge({
  kind = "none",
  color,
}: {
  kind?: Fastener;
  color?: string | null;
}) {
  if (!kind || kind === "none") return null;

  if (kind.startsWith("tape-")) {
    const isCorners = kind === "tape-corners";
    const bg =
      color ||
      (kind === "tape-rose"
        ? "rgba(235, 193, 194, 0.56)"
        : kind === "tape-black"
          ? "rgba(22, 20, 26, 0.82)"
          : kind === "tape-stripe"
            ? "repeating-linear-gradient(45deg, rgba(255,244,230,0.62) 0 5px, rgba(235,193,194,0.48) 5px 10px)"
            : "rgba(248, 240, 224, 0.44)");
    if (isCorners) {
      return (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 -left-3 z-20 h-4 w-11 -rotate-45 border border-white/20 shadow-sm backdrop-blur-[2px]"
            style={{ background: bg }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 -right-3 z-20 h-4 w-11 rotate-45 border border-white/20 shadow-sm backdrop-blur-[2px]"
            style={{ background: bg }}
          />
        </>
      );
    }
    const pos =
      kind === "tape-left"
        ? "-top-2.5 left-4 -rotate-12"
        : kind === "tape-right"
          ? "-top-2.5 right-4 rotate-12"
          : "-top-2.5 left-1/2 -translate-x-1/2 -rotate-2";
    return (
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute z-20 h-5 w-16 border border-white/20 shadow-sm backdrop-blur-[2px]",
          pos,
        )}
        style={{ background: bg }}
      />
    );
  }

  if (kind.startsWith("pin-")) {
    const fill = color || PIN_COLORS[kind] || "#e63946";
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 z-20 size-4.5 -translate-x-1/2 rounded-full border border-white/45 shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
        style={{
          background: `radial-gradient(circle at 32% 30%, #ffffff 0%, ${fill} 45%, color-mix(in srgb, ${fill} 55%, #000) 100%)`,
        }}
      />
    );
  }

  if (kind.startsWith("mag-round-")) {
    const fill = color || MAG_ROUND_COLORS[kind] || "#f2a0b0";
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 left-1/2 z-20 size-5.5 -translate-x-1/2 rounded-full border border-white/45 shadow-[0_5px_12px_rgba(0,0,0,0.6)]"
        style={{
          background: `radial-gradient(circle at 35% 32%, color-mix(in srgb, ${fill} 75%, #fff), ${fill} 65%, color-mix(in srgb, ${fill} 55%, #000))`,
        }}
      />
    );
  }

  const c = color || undefined;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-4 left-1/2 z-20 block size-8 -translate-x-1/2 drop-shadow-[0_4px_8px_rgba(0,0,0,0.55)]"
    >
      {kind === "mag-heart" && (
        <svg viewBox="0 0 36 36" className="size-full">
          <path
            d="M18 31s-12-7.4-13.5-15C3.4 10.6 7.4 6 12.2 6c2.7 0 4.8 1.5 5.8 3.6C19 7.5 21.1 6 23.8 6 28.6 6 32.6 10.6 31.5 16 30 23.6 18 31 18 31z"
            fill={c || "#f2a0b0"}
            stroke="rgba(255,255,255,0.6)"
            strokeWidth="1.2"
          />
        </svg>
      )}
      {kind === "mag-star" && (
        <svg viewBox="0 0 36 36" className="size-full">
          <path
            d="M18 3l4.6 9.3 10.2 1.5-7.4 7.2 1.8 10.2L18 26.4 8.8 31.2l1.8-10.2-7.4-7.2 10.2-1.5z"
            fill={c || "#eab95a"}
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="1.1"
          />
        </svg>
      )}
      {kind === "mag-moon" && (
        <svg viewBox="0 0 36 36" className="size-full">
          <path
            d="M23.5 5.5A13 13 0 1 0 30.5 24 10.5 10.5 0 0 1 23.5 5.5z"
            fill={c || "#f3dfc1"}
            stroke="#fff7e8"
            strokeWidth="1.2"
          />
        </svg>
      )}
      {kind === "mag-vinyl" && (
        <svg viewBox="0 0 36 36" className="size-full">
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="#18171d"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1.2"
          />
          <circle cx="18" cy="18" r="10.5" fill="none" stroke="rgba(255,255,255,0.14)" />
          <circle cx="18" cy="18" r="5.5" fill={c || "#ebc1c2"} />
          <circle cx="18" cy="18" r="1.6" fill="#141318" />
        </svg>
      )}
      {kind === "mag-flower" && (
        <svg viewBox="0 0 36 36" className="size-full">
          <g fill={c || "#f6c4cc"} stroke="rgba(255,255,255,0.5)" strokeWidth="0.8">
            <circle cx="18" cy="9" r="6" />
            <circle cx="26.5" cy="15" r="6" />
            <circle cx="23.2" cy="25" r="6" />
            <circle cx="12.8" cy="25" r="6" />
            <circle cx="9.5" cy="15" r="6" />
          </g>
          <circle cx="18" cy="18" r="5" fill="#f5d27a" />
        </svg>
      )}
      {kind === "mag-bow" && (
        <svg viewBox="0 0 40 28" className="size-full">
          <path
            d="M20 14C13 5 4 5 4 14s9 9 16 0c7 9 16 9 16 0s-9-9-16 0z"
            fill={c || "#f0b6c0"}
            stroke="#ffe5ea"
            strokeWidth="1.2"
          />
          <path
            d="M18 16l-6 10M22 16l6 10"
            stroke={c || "#f0b6c0"}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="20" cy="14" r="3.2" fill="#ffe5ea" />
        </svg>
      )}
      {kind === "clip-wood" && (
        <svg viewBox="0 0 24 46" className="mx-auto h-9 w-5">
          <rect
            x="4"
            y="2"
            width="16"
            height="42"
            rx="3"
            fill={c || "#c99762"}
            stroke="#7d562d"
            strokeWidth="1.4"
          />
          <line x1="4" y1="22" x2="20" y2="22" stroke="#5f3f1e" strokeWidth="2.4" />
          <rect x="7" y="19" width="10" height="6" rx="1.5" fill="#b7bec8" stroke="#666e7a" />
        </svg>
      )}
      {(kind === "clip-gold" || kind === "clip-silver") && (
        <svg viewBox="0 0 28 44" className="mx-auto h-9 w-5.5">
          <path
            d="M9 12v20a5 5 0 0 0 10 0V10a7.5 7.5 0 0 0-15 0v22a9.5 9.5 0 0 0 19 0V14"
            fill="none"
            stroke={c || (kind === "clip-gold" ? "#e9c87a" : "#d8dde6")}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  );
}

const CAPTIONLESS_FRAMES: ReadonlySet<FrameStyle> = new Set([
  "frameless",
  "clean",
  "line",
  "neon-glow",
]);
const CURVED_SHAPES: ReadonlySet<MediaShape> = new Set(["circle", "oval", "pill", "blob"]);

export type PhotoFrameProps = {
  frameStyle?: FrameStyle | null;
  frameColor?: string | null;
  frameBg?: string | null;
  frameWidth?: number;
  shape?: MediaShape;
  fastener?: Fastener;
  fastenerColor?: string | null;
  caption?: string;
  captionColor?: string | null;
  rotation?: number;
  showHud?: boolean;
  hudLeft?: string;
  hudRight?: string;
  className?: string;
  mediaClassName?: string;
  children: ReactNode;
};

/**
 * Stylized photo/video frame with 14 frame looks, 7 shapes, 26 fasteners and custom colours.
 * Shared across Collage, Moodboard, Gallery, Split, Spotlight, Showcase and Ask.
 */
export function PhotoFrame({
  frameStyle = "clean",
  frameColor,
  frameBg,
  frameWidth = 2,
  shape = "rect",
  fastener = "none",
  fastenerColor,
  caption,
  captionColor,
  rotation = 0,
  showHud = false,
  hudLeft = "REC · 35MM",
  hudRight = "ISO 1600",
  className,
  mediaClassName,
  children,
}: PhotoFrameProps) {
  const effectiveFrame = frameStyle ?? "clean";
  const showCaption =
    Boolean(caption) && !CAPTIONLESS_FRAMES.has(effectiveFrame) && !CURVED_SHAPES.has(shape);

  const style: CSSProperties = {
    ...(frameColor ? ({ "--frame-color": frameColor } as CSSProperties) : {}),
    ...(frameBg ? ({ "--frame-bg": frameBg } as CSSProperties) : {}),
    ...(frameWidth ? ({ "--frame-w": `${frameWidth}px` } as CSSProperties) : {}),
    ...(captionColor ? ({ "--caption-color": captionColor } as CSSProperties) : {}),
    ...(rotation ? { transform: `rotate(${rotation}deg)` } : {}),
  };

  return (
    <div
      className={cn("photo-card group/frame", className)}
      data-frame={effectiveFrame}
      data-shape={shape}
      style={style}
    >
      <FastenerBadge kind={fastener} color={fastenerColor} />
      <div className={cn("photo-card__media relative min-h-0 flex-1 overflow-hidden", mediaClassName)}>
        {children}
        {showHud && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 z-10 border border-white/35 opacity-0 transition-opacity duration-200 group-hover/frame:opacity-100"
          >
            <div className="flex items-center justify-between px-2.5 pt-1.5 font-mono text-[9px] tracking-[0.16em] text-white uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-accent" />
                {hudLeft}
              </span>
              <span>{hudRight}</span>
            </div>
          </div>
        )}
      </div>
      {showCaption && (
        <div
          className={cn(
            "pointer-events-none absolute right-3 bottom-2 left-3 truncate text-center leading-tight",
            effectiveFrame === "film-35mm" || effectiveFrame === "vhs-crt"
              ? "font-mono text-[10px] tracking-[0.12em] uppercase"
              : "text-[17px]",
          )}
          style={{
            fontFamily:
              effectiveFrame === "film-35mm" || effectiveFrame === "vhs-crt"
                ? undefined
                : "var(--ff-caveat, var(--site-display)), cursive",
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
}

/**
 * Safe inline markup for editorial headlines: `*accent italic*` and `**strong**`.
 * Produces React nodes without dangerouslySetInnerHTML.
 */
export function RichText({ text, accentColor }: { text: string; accentColor?: string | null }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={idx} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
          return (
            <em
              key={idx}
              className="italic"
              style={{ color: accentColor || "var(--accent)" }}
            >
              {part.slice(1, -1)}
            </em>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}
