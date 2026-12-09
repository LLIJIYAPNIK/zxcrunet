"use client";

import Image from "next/image";
import { useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";

import { AudioPlayer } from "@/blocks/AudioPlayer";
import type { BoardSurface, NoteTone } from "@/blocks/schemas";
import { AtmosphereLayer, type ParticleMode } from "@/components/public/AtmosphereLayer";
import { DecorArt, type DecorKind } from "@/components/public/DecorArt";
import { LoopVideo } from "@/components/public/LoopVideo";
import {
  FastenerBadge,
  PhotoFrame,
  RichText,
  type Fastener,
  type FrameStyle,
  type MediaShape,
} from "@/components/public/PhotoFrame";
import { cn } from "@/lib/cn";
import { fontVar, type FontId } from "@/lib/theme/fonts";

export type MoodboardItemData = {
  id: string;
  kind: "photo" | "video" | "note" | "text" | "audio" | "decor";
  x: number;
  y: number;
  w: number;
  rot: number;
  z: number;
  media: { id: string; url: string; width?: number | null; height?: number | null } | null;
  aspect: "3:4" | "4:5" | "1:1" | "4:3" | "16:9" | "9:16";
  frame_style: FrameStyle;
  frame_color: string | null;
  frame_bg: string | null;
  frame_width: number;
  shape: MediaShape;
  fastener: Fastener;
  fastener_color: string | null;
  caption: string;
  caption_color: string | null;
  muted: boolean;
  text: string;
  note_tone: NoteTone;
  note_bg: string | null;
  note_color: string | null;
  text_font: FontId | null;
  text_size: number;
  text_color: string | null;
  align: "left" | "center" | "right";
  audio_file: { id: string; url: string } | null;
  audio_url: string | null;
  audio_title: string;
  audio_artist: string;
  audio_skin: "default" | "vinyl" | "apple-glass" | "scarlet" | "cassette";
  audio_color: string | null;
  audio_background: string | null;
  decor_kind: DecorKind;
  decor_color: string | null;
  flip_x: boolean;
};

export type MoodboardFrameData = {
  id: string;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  material: "dark" | "cork" | "chalkboard" | "glass" | "whiteboard" | "wiregrid" | "velvet";
  color: string | null;
};

export type MoodboardStringData = {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  sag: number;
  style: "string" | "dashed" | "arrow";
};

export type MoodboardGarlandData = {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  sag: number;
  style: "edison" | "g40" | "fairy" | "rose" | "neon";
  color: string | null;
  brightness: number;
  flicker: boolean;
};

export type MoodboardStrokeData = {
  id: string;
  layer: "under" | "over";
  tool: "chalk" | "pen" | "marker";
  color: string;
  width: number;
  glow: number;
  points: [number, number][];
};

export type MoodboardData = {
  label: string;
  title: string;
  height: number;
  surface: BoardSurface;
  grid_style: "dots" | "lines" | "none";
  bg_color: string | null;
  bg_image: { id: string; url: string } | null;
  bg_video: { id: string; url: string } | null;
  bg_opacity: number;
  bg_blur: number;
  particles: ParticleMode;
  show_minimap: boolean;
  allow_zoom: boolean;
  items: MoodboardItemData[];
  frames: MoodboardFrameData[];
  strings: MoodboardStringData[];
  garlands: MoodboardGarlandData[];
  strokes: MoodboardStrokeData[];
};

const ASPECT_CSS: Record<MoodboardItemData["aspect"], string> = {
  "3:4": "3 / 4",
  "4:5": "4 / 5",
  "1:1": "1 / 1",
  "4:3": "4 / 3",
  "16:9": "16 / 9",
  "9:16": "9 / 16",
};

const NOTE_PALETTE: Record<NoteTone, { bg: string; ink: string }> = {
  cream: { bg: "#f2ead8", ink: "#251d18" },
  rose: { bg: "#efc5c8", ink: "#241216" },
  amber: { bg: "#fae0a8", ink: "#261c0f" },
  sage: { bg: "#cde4d2", ink: "#14261a" },
  lavender: { bg: "#dfd3f5", ink: "#1e162e" },
  dark: { bg: "#1c1824", ink: "#f7eef2" },
  custom: { bg: "#f2ead8", ink: "#251d18" },
};

const FRAME_MAT_CLASS: Record<MoodboardFrameData["material"], string> = {
  dark: "mb-surface--dark-dots border-white/15",
  cork: "mb-surface--cork border-[#d6a772]/45",
  chalkboard: "mb-surface--chalkboard border-white/20",
  glass: "mb-surface--glass border-white/30",
  whiteboard: "mb-surface--whiteboard border-black/15",
  wiregrid: "mb-surface--wiregrid border-[#ebc1c2]/35",
  velvet: "mb-surface--velvet border-[#ffd4be]/35",
};

function quadPoint(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  t: number,
) {
  const u = 1 - t;
  return {
    x: u * u * x1 + 2 * u * t * cx + t * t * x2,
    y: u * u * y1 + 2 * u * t * cy + t * t * y2,
  };
}

function GarlandSvg({ g }: { g: MoodboardGarlandData }) {
  const mx = (g.x1 + g.x2) / 2;
  const my = (g.y1 + g.y2) / 2 + g.sag;
  const dist = Math.hypot(g.x2 - g.x1, g.y2 - g.y1);
  const spacing = g.style === "fairy" ? 36 : 84;
  const count = Math.max(3, Math.min(28, Math.floor(dist / spacing)));
  const bulbColor =
    g.color ||
    (g.style === "rose"
      ? "#f6c0ce"
      : g.style === "neon"
        ? "#5ab9fc"
        : g.style === "fairy"
          ? "#fff6d1"
          : "#ffd884");
  const r = g.style === "fairy" ? 3.5 : g.style === "g40" ? 9 : 7.5;
  const glowR = (g.style === "fairy" ? 14 : 26) * (g.brightness / 100);

  return (
    <g>
      <path
        d={`M ${g.x1} ${g.y1} Q ${mx} ${my} ${g.x2} ${g.y2}`}
        fill="none"
        stroke="rgba(20,16,18,0.82)"
        strokeWidth={g.style === "fairy" ? 1.4 : 2.6}
      />
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const pt = quadPoint(g.x1, g.y1, mx, my, g.x2, g.y2, t);
        return (
          <g
            key={i}
            transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`}
            style={
              g.flicker
                ? { animation: `bulb-flicker ${2.6 + (i % 4) * 0.5}s ease-in-out infinite` }
                : undefined
            }
          >
            {g.style !== "fairy" && (
              <>
                <line x1="0" y1="0" x2="0" y2="9" stroke="#181512" strokeWidth="1.8" />
                <rect x="-3.5" y="7" width="7" height="6" rx="1.2" fill="#241f1e" />
              </>
            )}
            <circle
              cx="0"
              cy={g.style === "fairy" ? 2 : 20}
              r={glowR}
              fill={bulbColor}
              opacity="0.22"
            />
            <circle
              cx="0"
              cy={g.style === "fairy" ? 2 : 20}
              r={r}
              fill={bulbColor}
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="0.9"
            />
          </g>
        );
      })}
    </g>
  );
}

function StringSvg({ s }: { s: MoodboardStringData }) {
  const mx = (s.x1 + s.x2) / 2;
  const my = (s.y1 + s.y2) / 2 + s.sag;
  return (
    <g>
      <path
        d={`M ${s.x1} ${s.y1} Q ${mx} ${my} ${s.x2} ${s.y2}`}
        fill="none"
        stroke={s.color}
        strokeWidth="2.4"
        strokeDasharray={s.style === "dashed" ? "7 6" : undefined}
        strokeLinecap="round"
        opacity="0.9"
      />
      <circle cx={s.x1} cy={s.y1} r="4.5" fill={s.color} stroke="#fff" strokeWidth="1.2" />
      <circle cx={s.x2} cy={s.y2} r="4.5" fill={s.color} stroke="#fff" strokeWidth="1.2" />
    </g>
  );
}

function StrokesLayer({ strokes }: { strokes: MoodboardStrokeData[] }) {
  if (!strokes.length) return null;
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      {strokes.map((st) => {
        const d = st.points
          .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
          .join(" ");
        return (
          <path
            key={st.id}
            d={d}
            fill="none"
            stroke={st.color}
            strokeWidth={st.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={st.tool === "marker" ? 0.6 : 0.94}
            style={
              st.tool === "chalk" && st.glow > 0
                ? { filter: `drop-shadow(0 0 ${st.glow}px ${st.color})` }
                : undefined
            }
          />
        );
      })}
    </svg>
  );
}

/**
 * Interactive Miro-style free-form moodboard viewer.
 * Supports pan, zoom, minimap, fullscreen modal, photo lightbox, draggable sticky notes,
 * 13 surfaces, zones, garlands, red strings, vector strokes and atmospheric particles.
 */
export function MoodboardView({
  data,
  fullscreen = false,
  onCloseFullscreen,
}: {
  data: MoodboardData;
  fullscreen?: boolean;
  onCloseFullscreen?: () => void;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panning, setPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lightbox, setLightbox] = useState<{ url: string; caption: string } | null>(null);
  // Guests can playfully nudge sticky notes locally without saving.
  const [noteOffsets, setNoteOffsets] = useState<Record<string, { dx: number; dy: number }>>({});

  const bounds = useMemo(() => {
    const xs = [
      ...data.items.flatMap((i) => [i.x, i.x + i.w]),
      ...data.frames.flatMap((f) => [f.x, f.x + f.w]),
    ];
    const ys = [
      ...data.items.flatMap((i) => [i.y, i.y + i.w * 1.2]),
      ...data.frames.flatMap((f) => [f.y, f.y + f.h]),
    ];
    return {
      minX: xs.length ? Math.min(0, ...xs) : 0,
      minY: ys.length ? Math.min(0, ...ys) : 0,
      maxX: xs.length ? Math.max(1200, Math.max(...xs) + 120) : 1200,
      maxY: ys.length ? Math.max(700, Math.max(...ys) + 120) : 700,
    };
  }, [data.items, data.frames]);

  const onCanvasPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!data.allow_zoom || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[data-mb-interactive]")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setPanning(true);
    panStart.current = { x: e.clientX, y: e.clientY, ox: pan.x, oy: pan.y };
  };

  const onCanvasPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!panning) return;
    setPan({
      x: panStart.current.ox + (e.clientX - panStart.current.x),
      y: panStart.current.oy + (e.clientY - panStart.current.y),
    });
  };

  const onCanvasPointerUp = () => setPanning(false);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const gridStyle: CSSProperties =
    data.grid_style === "dots"
      ? {
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.12) 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }
      : data.grid_style === "lines"
        ? {
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.07) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }
        : {};

  const underStrokes = data.strokes.filter((s) => s.layer === "under");
  const overStrokes = data.strokes.filter((s) => s.layer === "over");

  const boardBody = (
    <div
      ref={viewportRef}
      onPointerDown={onCanvasPointerDown}
      onPointerMove={onCanvasPointerMove}
      onPointerUp={onCanvasPointerUp}
      onPointerCancel={onCanvasPointerUp}
      className={cn(
        "relative w-full overflow-hidden rounded-xl border border-line-2 shadow-2xl select-none",
        `mb-surface--${data.surface}`,
        data.allow_zoom && (panning ? "cursor-grabbing" : "cursor-grab"),
      )}
      style={{
        height: fullscreen ? "100%" : `${data.height}px`,
        backgroundColor: data.bg_color || undefined,
      }}
    >
      {/* Optional photo or video backdrop */}
      {data.bg_image && (
        <Image
          src={data.bg_image.url}
          alt=""
          fill
          unoptimized
          className="pointer-events-none object-cover"
          style={{
            opacity: data.bg_opacity / 100,
            filter: data.bg_blur ? `blur(${data.bg_blur}px)` : undefined,
          }}
        />
      )}
      {data.bg_video && (
        <LoopVideo
          src={data.bg_video.url}
          label=""
          className="pointer-events-none absolute inset-0 size-full object-cover"
        />
      )}

      {/* Grid texture */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={gridStyle} />

      {/* Atmospheric particles inside the board */}
      {data.particles !== "none" && <AtmosphereLayer mode={data.particles} contained />}

      {/* World transform container */}
      <div
        className="absolute top-0 left-0 origin-top-left will-change-transform"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          width: bounds.maxX,
          height: bounds.maxY,
        }}
      >
        {/* Background zones / frames */}
        {data.frames.map((frame) => (
          <div
            key={frame.id}
            className={cn(
              "absolute rounded-xl border p-3 shadow-lg",
              FRAME_MAT_CLASS[frame.material],
            )}
            style={{
              left: frame.x,
              top: frame.y,
              width: frame.w,
              height: frame.h,
              backgroundColor: frame.color || undefined,
            }}
          >
            {frame.title && (
              <span className="inline-block rounded-full border border-white/15 bg-black/45 px-2.5 py-0.5 font-mono text-[10px] tracking-widest text-white/90 uppercase backdrop-blur-sm">
                {frame.title}
              </span>
            )}
          </div>
        ))}

        {/* Under strokes */}
        <StrokesLayer strokes={underStrokes} />

        {/* Strings & Garlands SVG overlay */}
        {(data.strings.length > 0 || data.garlands.length > 0) && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible"
          >
            {data.strings.map((s) => (
              <StringSvg key={s.id} s={s} />
            ))}
            {data.garlands.map((g) => (
              <GarlandSvg key={g.id} g={g} />
            ))}
          </svg>
        )}

        {/* Board Items */}
        {data.items.map((item) => {
          const offset = noteOffsets[item.id] ?? { dx: 0, dy: 0 };
          const x = item.x + offset.dx;
          const y = item.y + offset.dy;
          const baseStyle: CSSProperties = {
            position: "absolute",
            left: 0,
            top: 0,
            width: item.w,
            zIndex: item.z,
            transform: `translate3d(${x}px, ${y}px, 0) rotate(${item.rot}deg)`,
          };

          if (item.kind === "photo") {
            return (
              <div key={item.id} style={baseStyle} data-mb-interactive="">
                <button
                  type="button"
                  onClick={() =>
                    item.media && setLightbox({ url: item.media.url, caption: item.caption })
                  }
                  className="block w-full cursor-zoom-in text-left"
                >
                  <PhotoFrame
                    frameStyle={item.frame_style}
                    frameColor={item.frame_color}
                    frameBg={item.frame_bg}
                    frameWidth={item.frame_width}
                    shape={item.shape}
                    fastener={item.fastener}
                    fastenerColor={item.fastener_color}
                    caption={item.caption}
                    captionColor={item.caption_color}
                  >
                    <div
                      className="relative w-full"
                      style={{ aspectRatio: ASPECT_CSS[item.aspect] }}
                    >
                      {item.media ? (
                        <Image
                          src={item.media.url}
                          alt={item.caption || ""}
                          fill
                          unoptimized
                          className="object-cover"
                          draggable={false}
                        />
                      ) : (
                        <div className="grid size-full place-items-center bg-black/40 text-xs text-white/50">
                          Нет фото
                        </div>
                      )}
                    </div>
                  </PhotoFrame>
                </button>
              </div>
            );
          }

          if (item.kind === "video") {
            return (
              <div key={item.id} style={baseStyle} data-mb-interactive="">
                <PhotoFrame
                  frameStyle={item.frame_style}
                  frameColor={item.frame_color}
                  frameBg={item.frame_bg}
                  frameWidth={item.frame_width}
                  shape={item.shape}
                  fastener={item.fastener}
                  fastenerColor={item.fastener_color}
                  caption={item.caption}
                  captionColor={item.caption_color}
                >
                  <div className="relative w-full" style={{ aspectRatio: ASPECT_CSS[item.aspect] }}>
                    {item.media ? (
                      <video
                        src={item.media.url}
                        muted={item.muted}
                        loop
                        playsInline
                        autoPlay
                        controls
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="grid size-full place-items-center bg-black/40 text-xs text-white/50">
                        Нет видео
                      </div>
                    )}
                  </div>
                </PhotoFrame>
              </div>
            );
          }

          if (item.kind === "note") {
            const pal = NOTE_PALETTE[item.note_tone] ?? NOTE_PALETTE.rose;
            const bg = item.note_tone === "custom" && item.note_bg ? item.note_bg : pal.bg;
            const ink = item.note_tone === "custom" && item.note_color ? item.note_color : pal.ink;
            return (
              <div
                key={item.id}
                style={baseStyle}
                data-mb-interactive=""
                onPointerDown={(e) => {
                  e.stopPropagation();
                  const el = e.currentTarget;
                  el.setPointerCapture(e.pointerId);
                  const sx = e.clientX;
                  const sy = e.clientY;
                  const startOff = noteOffsets[item.id] ?? { dx: 0, dy: 0 };
                  const onMove = (ev: globalThis.PointerEvent) => {
                    setNoteOffsets((prev) => ({
                      ...prev,
                      [item.id]: {
                        dx: startOff.dx + (ev.clientX - sx) / zoom,
                        dy: startOff.dy + (ev.clientY - sy) / zoom,
                      },
                    }));
                  };
                  const onUp = () => {
                    el.removeEventListener("pointermove", onMove);
                    el.removeEventListener("pointerup", onUp);
                  };
                  el.addEventListener("pointermove", onMove);
                  el.addEventListener("pointerup", onUp);
                }}
                className="relative cursor-grab rounded-[3px] p-4 shadow-[0_14px_32px_rgba(0,0,0,0.45)] active:cursor-grabbing"
              >
                <div
                  className="absolute inset-0 -z-10 rounded-[3px] border border-black/10"
                  style={{ backgroundColor: bg }}
                />
                <FastenerBadge kind={item.fastener} color={item.fastener_color} />
                <p
                  className="text-[19px] leading-snug whitespace-pre-line"
                  style={{
                    color: ink,
                    fontFamily: item.text_font
                      ? `${fontVar(item.text_font)}, cursive`
                      : "var(--ff-caveat, var(--site-display)), cursive",
                  }}
                >
                  {item.text || "Заметка"}
                </p>
              </div>
            );
          }

          if (item.kind === "text") {
            return (
              <div key={item.id} style={baseStyle} className="pointer-events-none">
                <p
                  className={cn(
                    "leading-tight whitespace-pre-line",
                    item.align === "center"
                      ? "text-center"
                      : item.align === "right"
                        ? "text-right"
                        : "text-left",
                  )}
                  style={{
                    fontFamily: item.text_font
                      ? `${fontVar(item.text_font)}, serif`
                      : "var(--site-display), serif",
                    fontSize: `${item.text_size}px`,
                    color: item.text_color || "inherit",
                  }}
                >
                  <RichText text={item.text} />
                </p>
              </div>
            );
          }

          if (item.kind === "audio") {
            const src = item.audio_file?.url ?? item.audio_url ?? "";
            return (
              <div key={item.id} style={baseStyle} data-mb-interactive="">
                <div className="overflow-hidden rounded-2xl shadow-2xl">
                  <AudioPlayer
                    src={src}
                    title={item.audio_title || "Трек"}
                    artist={item.audio_artist || "Мудборд"}
                    color={item.audio_color || "#ffe2e3"}
                    background={item.audio_background || "#15121d"}
                    animation="vinyl"
                    progressStyle="line"
                    skin={item.audio_skin}
                  />
                </div>
              </div>
            );
          }

          return (
            <div key={item.id} style={baseStyle} className="pointer-events-none">
              <DecorArt
                kind={item.decor_kind}
                color={item.decor_color}
                customUrl={item.media?.url}
                flipX={item.flip_x}
              />
            </div>
          );
        })}

        {/* Over strokes */}
        <div className="pointer-events-none absolute inset-0 z-30">
          <StrokesLayer strokes={overStrokes} />
        </div>
      </div>

      {/* Controls toolbar */}
      <div
        data-mb-interactive=""
        className="absolute right-3 bottom-3 z-40 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/75 px-2.5 py-1.5 font-mono text-[11px] text-white backdrop-blur-md"
      >
        {data.allow_zoom && (
          <>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))}
              aria-label="Уменьшить"
              className="grid size-6 place-items-center rounded-full hover:bg-white/15"
            >
              −
            </button>
            <span className="min-w-10 text-center">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
              aria-label="Увеличить"
              className="grid size-6 place-items-center rounded-full hover:bg-white/15"
            >
              +
            </button>
            <button
              type="button"
              onClick={resetView}
              className="rounded-full px-2 py-0.5 hover:bg-white/15"
            >
              100%
            </button>
          </>
        )}
        {fullscreen && onCloseFullscreen ? (
          <button
            type="button"
            onClick={onCloseFullscreen}
            className="rounded-full bg-white/15 px-2.5 py-0.5 hover:bg-white/25"
          >
            Закрыть ✕
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            aria-label="На весь экран"
            className="rounded-full px-2 py-0.5 hover:bg-white/15"
          >
            ⛶
          </button>
        )}
      </div>

      {/* Minimap */}
      {data.show_minimap && data.items.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 z-40 hidden h-20 w-32 overflow-hidden rounded-lg border border-white/15 bg-black/65 p-1 backdrop-blur-md sm:block"
        >
          <div className="relative size-full">
            {data.items.map((item) => {
              const rx = ((item.x - bounds.minX) / Math.max(1, bounds.maxX - bounds.minX)) * 100;
              const ry = ((item.y - bounds.minY) / Math.max(1, bounds.maxY - bounds.minY)) * 100;
              return (
                <span
                  key={item.id}
                  className="absolute block rounded-[1px]"
                  style={{
                    left: `${Math.max(0, Math.min(92, rx))}%`,
                    top: `${Math.max(0, Math.min(90, ry))}%`,
                    width: "8px",
                    height: "6px",
                    backgroundColor:
                      item.kind === "note"
                        ? "#ebc1c2"
                        : item.kind === "photo"
                          ? "#ffffff"
                          : "var(--accent)",
                  }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Photo lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          data-mb-interactive=""
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-black/90 p-6 backdrop-blur-md"
        >
          <Image
            src={lightbox.url}
            alt={lightbox.caption}
            width={1400}
            height={1400}
            unoptimized
            className="max-h-[82vh] max-w-[92vw] rounded-md object-contain shadow-2xl"
          />
          {lightbox.caption && <p className="text-lg text-white/90">{lightbox.caption}</p>}
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs tracking-widest text-white uppercase hover:bg-white/20"
          >
            Закрыть
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {boardBody}
      {isFullscreen && !fullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={data.title || "Мудборд"}
          className="fixed inset-0 z-50 bg-black/90 p-3 sm:p-5"
        >
          <MoodboardView data={data} fullscreen onCloseFullscreen={() => setIsFullscreen(false)} />
        </div>
      )}
    </>
  );
}
