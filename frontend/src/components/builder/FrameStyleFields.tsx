"use client";

import { useState } from "react";

import { NumberField, RangeField, SelectField, TextField } from "@/blocks/fields";
import {
  FASTENERS,
  FRAME_STYLES,
  FRAME_SWATCHES,
  MEDIA_SHAPES,
  type Fastener,
  type FrameStyle,
  type MediaShape,
} from "@/components/public/PhotoFrame";
import { ColorPicker } from "@/components/theme/ColorPicker";
import { ru } from "@/i18n/ru";
import { cn } from "@/lib/cn";

const s = ru.builder.studio;
const c = ru.builder.collage;

const QUICK_COLORS = [
  "#ffe2e3",
  "#ebc1c2",
  "#f6f2ea",
  "#14131a",
  "#c81422",
  "#e7c882",
  "#5ab9fc",
  "#82f5b2",
  "#b8d3f8",
  "#d48cff",
] as const;

const SHAPE_RADIUS: Record<MediaShape, string> = {
  rect: "2px",
  rounded: "8px",
  circle: "50%",
  arch: "99px 99px 3px 3px",
  oval: "50% / 44%",
  pill: "999px",
  blob: "62% 38% 54% 46% / 44% 58% 42% 56%",
};

function OptionalColorField({
  label,
  value,
  fallback,
  onChange,
}: {
  label: string;
  value: string | null | undefined;
  fallback: string;
  onChange: (value: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-ink-2">{label}</span>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs text-muted hover:text-ink"
          >
            {c.colorReset}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {QUICK_COLORS.map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={`${label}: ${hex}`}
            onClick={() => onChange(hex)}
            className={cn(
              "size-6 rounded-full border transition-transform hover:scale-110",
              value?.toLowerCase() === hex
                ? "border-accent ring-2 ring-accent/50"
                : "border-white/25",
            )}
            style={{ backgroundColor: hex }}
          />
        ))}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-full border border-line-2 bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-2 hover:border-accent"
        >
          {value ?? "Свой"}
        </button>
      </div>
      {open && (
        <ColorPicker label={label} value={value ?? fallback} onChange={(hex) => onChange(hex)} />
      )}
    </div>
  );
}

export type FrameStyleValue = {
  frame_style?: FrameStyle | null;
  frame_color?: string | null;
  frame_bg?: string | null;
  frame_width?: number;
  shape?: MediaShape;
  fastener?: Fastener;
  fastener_color?: string | null;
  caption?: string;
  caption_color?: string | null;
  rotation?: number;
};

/**
 * Shared visual picker for photo/video card frame styles, shapes, fasteners, custom colours & tilt.
 */
export function FrameStyleFields({
  value,
  onChange,
  allowNoneFrame = false,
  showCaption = true,
  showRotation = true,
  showFastener = true,
}: {
  value: FrameStyleValue;
  onChange: (patch: Partial<FrameStyleValue>) => void;
  allowNoneFrame?: boolean;
  showCaption?: boolean;
  showRotation?: boolean;
  showFastener?: boolean;
}) {
  const activeFrame = value.frame_style ?? null;
  const activeShape = value.shape ?? "rect";

  return (
    <div className="flex flex-col gap-4 rounded-md border border-line bg-surface/60 p-3.5">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-2">{c.frameStyle}</span>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {allowNoneFrame && (
            <button
              type="button"
              onClick={() => onChange({ frame_style: null })}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-md border p-2 text-center text-[11px] transition-colors",
                activeFrame === null
                  ? "border-accent bg-accent/15 text-ink"
                  : "border-line-2 bg-bg/60 text-ink-2 hover:border-ink-2",
              )}
            >
              <span className="block h-6 w-9 rounded-sm border border-dashed border-line-2" />
              <span className="line-clamp-1">{c.frameDefault}</span>
            </button>
          )}
          {FRAME_STYLES.map((styleId) => {
            const sw = FRAME_SWATCHES[styleId];
            return (
              <button
                key={styleId}
                type="button"
                onClick={() => onChange({ frame_style: styleId })}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-md border p-2 text-center text-[11px] transition-colors",
                  activeFrame === styleId
                    ? "border-accent bg-accent/15 text-ink"
                    : "border-line-2 bg-bg/60 text-ink-2 hover:border-ink-2",
                )}
              >
                <span
                  aria-hidden="true"
                  className="block h-6 w-9 rounded-[3px]"
                  style={{ background: sw.bg, border: sw.border }}
                />
                <span className="line-clamp-1">{s.frames[styleId]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-2">{c.shape}</span>
        <div className="grid grid-cols-4 gap-1.5">
          {MEDIA_SHAPES.map((shapeId) => (
            <button
              key={shapeId}
              type="button"
              onClick={() => onChange({ shape: shapeId })}
              className={cn(
                "flex flex-col items-center gap-1 rounded-md border p-1.5 text-[11px] transition-colors",
                activeShape === shapeId
                  ? "border-accent bg-accent/15 text-ink"
                  : "border-line-2 bg-bg/60 text-ink-2 hover:border-ink-2",
              )}
            >
              <span
                aria-hidden="true"
                className="block h-4.5 w-6 border-[1.5px] border-current"
                style={{ borderRadius: SHAPE_RADIUS[shapeId] }}
              />
              <span className="truncate">{s.shapes[shapeId]}</span>
            </button>
          ))}
        </div>
      </div>

      <OptionalColorField
        label={c.frameColor}
        value={value.frame_color}
        fallback="#ffe2e3"
        onChange={(frame_color) => onChange({ frame_color })}
      />

      <OptionalColorField
        label={c.frameBg}
        value={value.frame_bg}
        fallback="#f6f2ea"
        onChange={(frame_bg) => onChange({ frame_bg })}
      />

      {(activeFrame === "line" || activeFrame === "neon-glow") && (
        <NumberField
          label={c.frameWidth}
          value={value.frame_width ?? 2}
          min={1}
          max={12}
          fallback={2}
          onChange={(frame_width) => onChange({ frame_width })}
        />
      )}

      {showFastener && (
        <>
          <SelectField
            label={c.fastener}
            value={value.fastener ?? "none"}
            options={FASTENERS.map((id) => ({ value: id, label: s.fasteners[id] }))}
            onChange={(fastener) => onChange({ fastener })}
          />
          {value.fastener && value.fastener !== "none" && (
            <OptionalColorField
              label={c.fastenerColor}
              value={value.fastener_color}
              fallback="#e63946"
              onChange={(fastener_color) => onChange({ fastener_color })}
            />
          )}
        </>
      )}

      {showCaption && (
        <>
          <TextField
            label={c.caption}
            value={value.caption ?? ""}
            max={80}
            onChange={(caption) => onChange({ caption })}
          />
          {value.caption && (
            <OptionalColorField
              label={c.captionColor}
              value={value.caption_color}
              fallback="#1e191c"
              onChange={(caption_color) => onChange({ caption_color })}
            />
          )}
        </>
      )}

      {showRotation && (
        <RangeField
          label={c.rotation}
          value={value.rotation ?? 0}
          min={-30}
          max={30}
          unit="°"
          onChange={(rotation) => onChange({ rotation })}
        />
      )}
    </div>
  );
}
