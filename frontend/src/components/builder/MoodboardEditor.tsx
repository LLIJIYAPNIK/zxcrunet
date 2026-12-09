"use client";

import { useRef, useState, type PointerEvent } from "react";

import {
  MediaField,
  NumberField,
  RangeField,
  SelectField,
  TextField,
  ToggleField,
} from "@/blocks/fields";
import {
  AUDIO_SKINS,
  BOARD_SURFACES,
  CARD_ASPECTS,
  GARLAND_STYLES,
  GRID_STYLES,
  NOTE_TONES,
  PARTICLE_MODES,
  STRING_STYLES,
  STROKE_LAYERS,
  STROKE_TOOLS,
} from "@/blocks/schemas";
import { DrawingStudio } from "@/components/builder/DrawingStudio";
import { FontPicker } from "@/components/builder/FontPicker";
import { FrameStyleFields } from "@/components/builder/FrameStyleFields";
import { DECOR_CATALOG, type DecorKind } from "@/components/public/DecorArt";
import type {
  MoodboardData,
  MoodboardFrameData,
  MoodboardGarlandData,
  MoodboardItemData,
  MoodboardStringData,
  MoodboardStrokeData,
} from "@/components/public/MoodboardView";
import { ColorPicker } from "@/components/theme/ColorPicker";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { ru } from "@/i18n/ru";
import { cn } from "@/lib/cn";
import { FONT_IDS } from "@/lib/theme/fonts";

const s = ru.builder.studio;
const c = ru.builder.collage;

const VIRTUAL_W = 1200;
const VIRTUAL_H = 720;

function uid(prefix: string): string {
  return `${prefix}${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
}

type LayoutPresetId = "editorial" | "filmstrip" | "moodboard" | "cascade" | "gallery" | "orbit";

const LAYOUT_PRESETS: readonly { id: LayoutPresetId; label: string }[] = [
  { id: "editorial", label: "Журнал (Vogue)" },
  { id: "filmstrip", label: "Киноплёнка 35mm" },
  { id: "moodboard", label: "Мудборд-россыпь" },
  { id: "cascade", label: "Полароидный каскад" },
  { id: "gallery", label: "Галерейная стена" },
  { id: "orbit", label: "Виниловая орбита" },
];

function applyLayoutPreset(
  items: MoodboardItemData[],
  preset: LayoutPresetId,
): MoodboardItemData[] {
  return items.map((item, idx) => {
    if (preset === "gallery") {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      return { ...item, x: 60 + col * 275, y: 60 + row * 310, w: 245, rot: 0, z: idx + 2 };
    }
    if (preset === "filmstrip") {
      return {
        ...item,
        x: 40 + idx * 240,
        y: 190 + (idx % 2 === 0 ? -18 : 18),
        w: 220,
        rot: idx % 2 === 0 ? -2.5 : 2.5,
        z: idx + 2,
      };
    }
    if (preset === "cascade") {
      return {
        ...item,
        x: 70 + idx * 140,
        y: 55 + idx * 82,
        w: 240,
        rot: -5 + (idx % 3) * 4,
        z: idx + 2,
      };
    }
    if (preset === "orbit") {
      if (idx === 0) return { ...item, x: 460, y: 180, w: 290, rot: 0, z: 10 };
      const angle = ((idx - 1) / Math.max(1, items.length - 1)) * Math.PI * 2;
      return {
        ...item,
        x: Math.round(480 + Math.cos(angle) * 360),
        y: Math.round(230 + Math.sin(angle) * 210),
        w: 205,
        rot: Math.round(Math.sin(angle) * 7),
        z: idx + 2,
      };
    }
    if (preset === "editorial") {
      if (idx === 0) return { ...item, x: 60, y: 60, w: 380, rot: -1.5, z: 4 };
      const col = (idx - 1) % 2;
      const row = Math.floor((idx - 1) / 2);
      return {
        ...item,
        x: 500 + col * 310,
        y: 70 + row * 280,
        w: 255,
        rot: col === 0 ? 2 : -2.5,
        z: idx + 2,
      };
    }
    // moodboard scatter
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const tilt = [-4, 3, -2, 4.5, -3, 2.5][idx % 6];
    return {
      ...item,
      x: 80 + col * 350 + (row % 2) * 45,
      y: 65 + row * 270 + (col % 2) * 30,
      w: idx === 0 ? 290 : 235,
      rot: tilt,
      z: idx + 2,
    };
  });
}

function makeItem(kind: MoodboardItemData["kind"], count: number): MoodboardItemData {
  const offset = (count % 6) * 45;
  return {
    id: uid("mb"),
    kind,
    x: 90 + offset,
    y: 80 + offset,
    w: kind === "decor" ? 160 : kind === "audio" ? 290 : 240,
    rot: kind === "note" ? -3 : kind === "photo" ? (count % 2 ? 2.5 : -2.5) : 0,
    z: count + 2,
    media: null,
    aspect: kind === "video" ? "16:9" : "3:4",
    frame_style: kind === "video" ? "polaroid-noir" : "polaroid",
    frame_color: null,
    frame_bg: null,
    frame_width: 2,
    shape: "rect",
    fastener: "tape-top",
    fastener_color: null,
    caption: kind === "photo" ? "Новый кадр" : "",
    caption_color: null,
    muted: true,
    text: kind === "note" ? "Идея дня ♡" : kind === "text" ? "Заголовок *доски*" : "",
    note_tone: "rose",
    note_bg: null,
    note_color: null,
    text_font: null,
    text_size: 32,
    text_color: null,
    align: "left",
    audio_file: null,
    audio_url: null,
    audio_title: "Midnight Track",
    audio_artist: "artist",
    audio_skin: "vinyl",
    audio_color: "#ffe2e3",
    audio_background: "#15121d",
    decor_kind: "sticker-sparkles",
    decor_color: "#ebc1c2",
    flip_x: false,
  };
}

type ToolMode = "select" | "draw" | "string" | "garland";

/**
 * Visual Moodboard Studio editor inside the zxcrunet builder:
 * drag, resize, rotate items; draw freehand strokes; connect red strings & bulb garlands;
 * manage zones, 13 surfaces, particles, custom stickers and 6 one-click layout presets.
 */
export function MoodboardEditor({
  value: v,
  onChange,
}: {
  value: MoodboardData;
  onChange: (value: MoodboardData) => void;
}) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(v.items[0]?.id ?? null);
  const [tool, setTool] = useState<ToolMode>("select");
  const [pendingPt, setPendingPt] = useState<{ x: number; y: number } | null>(null);
  const [drawColor, setDrawColor] = useState("#ffe2e3");
  const [drawWidth, setDrawWidth] = useState(5);
  const [drawTool, setDrawTool] = useState<MoodboardStrokeData["tool"]>("chalk");
  const [drawLayer, setDrawLayer] = useState<MoodboardStrokeData["layer"]>("over");
  const [stringColor, setStringColor] = useState("#e63946");
  const [stringStyle, setStringStyle] = useState<MoodboardStringData["style"]>("string");
  const [garlandStyle, setGarlandStyle] = useState<MoodboardGarlandData["style"]>("edison");
  const [drawModalOpen, setDrawModalOpen] = useState(false);
  const [tab, setTab] = useState<"item" | "surface" | "layers">("item");

  const [undoStack, setUndoStack] = useState<MoodboardData[]>([]);
  const activeStroke = useRef<[number, number][] | null>(null);

  const commit = (next: MoodboardData) => {
    setUndoStack((prev) => [...prev.slice(-24), v]);
    onChange(next);
  };

  const set = (patch: Partial<MoodboardData>) => commit({ ...v, ...patch });

  const undo = () => {
    const prev = undoStack[undoStack.length - 1];
    if (!prev) return;
    setUndoStack((stack) => stack.slice(0, -1));
    onChange(prev);
  };

  const selected = v.items.find((i) => i.id === selectedId) ?? null;

  const updateItem = (id: string, patch: Partial<MoodboardItemData>) => {
    onChange({
      ...v,
      items: v.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    });
  };

  const addItem = (kind: MoodboardItemData["kind"]) => {
    const item = makeItem(kind, v.items.length);
    commit({ ...v, items: [...v.items, item] });
    setSelectedId(item.id);
    setTab("item");
    setTool("select");
  };

  const addFrame = () => {
    const frame: MoodboardFrameData = {
      id: uid("fr"),
      title: `Зона ${v.frames.length + 1}`,
      x: 60 + v.frames.length * 40,
      y: 60 + v.frames.length * 40,
      w: 500,
      h: 360,
      material: "cork",
      color: null,
    };
    commit({ ...v, frames: [...v.frames, frame] });
    setTab("layers");
  };

  const toVirtual = (e: PointerEvent<HTMLDivElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * VIRTUAL_W),
      y: Math.round(((e.clientY - rect.top) / rect.height) * VIRTUAL_H),
    };
  };

  const onCanvasDown = (e: PointerEvent<HTMLDivElement>) => {
    const pt = toVirtual(e);
    if (tool === "draw") {
      e.currentTarget.setPointerCapture(e.pointerId);
      activeStroke.current = [[pt.x, pt.y]];
      return;
    }
    if (tool === "string" || tool === "garland") {
      if (!pendingPt) {
        setPendingPt(pt);
      } else {
        if (tool === "string") {
          const st: MoodboardStringData = {
            id: uid("st"),
            x1: pendingPt.x,
            y1: pendingPt.y,
            x2: pt.x,
            y2: pt.y,
            color: stringColor,
            sag: 34,
            style: stringStyle,
          };
          commit({ ...v, strings: [...v.strings, st] });
        } else {
          const gar: MoodboardGarlandData = {
            id: uid("gr"),
            x1: pendingPt.x,
            y1: pendingPt.y,
            x2: pt.x,
            y2: pt.y,
            sag: 64,
            style: garlandStyle,
            color: null,
            brightness: 100,
            flicker: true,
          };
          commit({ ...v, garlands: [...v.garlands, gar] });
        }
        setPendingPt(null);
      }
    }
  };

  const onCanvasMove = (e: PointerEvent<HTMLDivElement>) => {
    if (tool !== "draw" || !activeStroke.current) return;
    const pt = toVirtual(e);
    const prev = activeStroke.current[activeStroke.current.length - 1];
    if (Math.hypot(pt.x - prev[0], pt.y - prev[1]) > 8) {
      activeStroke.current.push([pt.x, pt.y]);
    }
  };

  const onCanvasUp = () => {
    if (tool === "draw" && activeStroke.current && activeStroke.current.length >= 2) {
      const stroke: MoodboardStrokeData = {
        id: uid("sk"),
        layer: drawLayer,
        tool: drawTool,
        color: drawColor,
        width: drawWidth,
        glow: drawTool === "chalk" ? 10 : 0,
        points: activeStroke.current.slice(0, 250),
      };
      commit({ ...v, strokes: [...v.strokes, stroke] });
    }
    activeStroke.current = null;
  };

  const startItemDrag = (
    e: PointerEvent<HTMLElement>,
    item: MoodboardItemData,
    mode: "move" | "resize" | "rotate",
  ) => {
    if (tool !== "select") return;
    e.stopPropagation();
    setSelectedId(item.id);
    setTab("item");
    const rect = canvasRef.current!.getBoundingClientRect();
    const scaleX = VIRTUAL_W / rect.width;
    const scaleY = VIRTUAL_H / rect.height;
    const sx = e.clientX;
    const sy = e.clientY;
    const ox = item.x;
    const oy = item.y;
    const ow = item.w;
    const orot = item.rot;
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    const onMove = (ev: globalThis.PointerEvent) => {
      const dx = (ev.clientX - sx) * scaleX;
      const dy = (ev.clientY - sy) * scaleY;
      if (mode === "move") {
        updateItem(item.id, { x: Math.round(ox + dx), y: Math.round(oy + dy) });
      } else if (mode === "resize") {
        updateItem(item.id, { w: Math.max(60, Math.min(900, Math.round(ow + dx))) });
      } else {
        updateItem(item.id, { rot: Math.max(-180, Math.min(180, Math.round(orot + dx * 0.45))) });
      }
    };
    const onUp = () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerup", onUp);
    };
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", onUp);
  };

  return (
    <div className="flex flex-col gap-5">
      <TextField
        label={ru.builder.fields.label}
        value={v.label}
        max={80}
        onChange={(label) => set({ label })}
      />
      <TextField
        label={ru.builder.fields.title}
        value={v.title}
        onChange={(title) => set({ title })}
      />

      {/* Quick Add Toolbar */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["photo", "+ Фото"],
            ["video", "+ Видео"],
            ["note", "+ Стикер"],
            ["text", "+ Текст"],
            ["audio", "+ Аудио"],
            ["decor", "+ Декор"],
          ] as const
        ).map(([kind, label]) => (
          <Button key={kind} size="sm" variant="secondary" onClick={() => addItem(kind)}>
            {label}
          </Button>
        ))}
        <Button size="sm" variant="secondary" onClick={addFrame}>
          + Зона
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setDrawModalOpen(true)}>
          ✎ Нарисовать стикер
        </Button>
      </div>

      {/* Mode Bar: Select / Draw / String / Garland + Undo */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          label="Инструмент холста"
          value={tool}
          onChange={(next) => {
            setTool(next);
            setPendingPt(null);
          }}
          options={[
            { value: "select", label: "Выбор" },
            { value: "draw", label: "Рисовать" },
            { value: "string", label: "Нить" },
            { value: "garland", label: "Гирлянда" },
          ]}
        />
        <Button size="sm" variant="secondary" disabled={!undoStack.length} onClick={undo}>
          Отменить
        </Button>
      </div>

      {tool === "draw" && (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-bg p-3 text-xs">
          <SelectField
            label="Кисть"
            value={drawTool}
            options={STROKE_TOOLS.map((t) => ({ value: t, label: t }))}
            onChange={setDrawTool}
          />
          <SelectField
            label="Слой"
            value={drawLayer}
            options={STROKE_LAYERS.map((l) => ({
              value: l,
              label: l === "over" ? "Поверх карточек" : "Под карточками",
            }))}
            onChange={setDrawLayer}
          />
          <NumberField
            label="Толщина"
            value={drawWidth}
            min={1}
            max={36}
            fallback={5}
            onChange={setDrawWidth}
          />
          <label className="flex items-center gap-2 text-ink-2">
            Цвет
            <input
              type="color"
              value={drawColor}
              onChange={(e) => setDrawColor(e.target.value)}
              className="size-8 cursor-pointer rounded border border-line-2 bg-transparent"
            />
          </label>
        </div>
      )}

      {tool === "string" && (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-bg p-3 text-xs text-ink-2">
          <span>
            {pendingPt
              ? "Кликните вторую точку на холсте, чтобы натянуть нить."
              : "Кликните первую точку на холсте."}
          </span>
          <SelectField
            label="Вид нити"
            value={stringStyle}
            options={STRING_STYLES.map((st) => ({ value: st, label: st }))}
            onChange={setStringStyle}
          />
          <input
            type="color"
            value={stringColor}
            onChange={(e) => setStringColor(e.target.value)}
            aria-label="Цвет нити"
            className="size-8 cursor-pointer rounded border border-line-2 bg-transparent"
          />
        </div>
      )}

      {tool === "garland" && (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-bg p-3 text-xs text-ink-2">
          <span>
            {pendingPt
              ? "Кликните вторую точку, чтобы повесить гирлянду."
              : "Кликните первую точку на холсте."}
          </span>
          <SelectField
            label="Лампочки"
            value={garlandStyle}
            options={GARLAND_STYLES.map((g) => ({ value: g, label: g }))}
            onChange={setGarlandStyle}
          />
        </div>
      )}

      {/* Interactive Miniature Canvas */}
      <div
        ref={canvasRef}
        onPointerDown={onCanvasDown}
        onPointerMove={onCanvasMove}
        onPointerUp={onCanvasUp}
        className={cn(
          "relative aspect-[5/3] w-full overflow-hidden rounded-lg border border-line-2 select-none",
          `mb-surface--${v.surface}`,
          tool === "draw" ? "cursor-crosshair" : "cursor-default",
        )}
        style={{ backgroundColor: v.bg_color || undefined }}
      >
        {/* Frames preview */}
        {v.frames.map((fr) => (
          <div
            key={fr.id}
            className="pointer-events-none absolute rounded border border-dashed border-white/35 bg-white/5"
            style={{
              left: `${(fr.x / VIRTUAL_W) * 100}%`,
              top: `${(fr.y / VIRTUAL_H) * 100}%`,
              width: `${(fr.w / VIRTUAL_W) * 100}%`,
              height: `${(fr.h / VIRTUAL_H) * 100}%`,
            }}
          />
        ))}

        {/* Strings & garlands mini preview */}
        <svg
          viewBox={`0 0 ${VIRTUAL_W} ${VIRTUAL_H}`}
          className="pointer-events-none absolute inset-0 size-full"
        >
          {v.strings.map((st) => (
            <path
              key={st.id}
              d={`M ${st.x1} ${st.y1} Q ${(st.x1 + st.x2) / 2} ${(st.y1 + st.y2) / 2 + st.sag} ${st.x2} ${st.y2}`}
              fill="none"
              stroke={st.color}
              strokeWidth="4"
            />
          ))}
          {v.garlands.map((g) => (
            <path
              key={g.id}
              d={`M ${g.x1} ${g.y1} Q ${(g.x1 + g.x2) / 2} ${(g.y1 + g.y2) / 2 + g.sag} ${g.x2} ${g.y2}`}
              fill="none"
              stroke="#ffd884"
              strokeWidth="4"
              strokeDasharray="10 10"
            />
          ))}
          {v.strokes.map((sk) => (
            <path
              key={sk.id}
              d={sk.points.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ")}
              fill="none"
              stroke={sk.color}
              strokeWidth={sk.width}
              strokeLinecap="round"
            />
          ))}
        </svg>

        {/* Items */}
        {v.items.map((item) => {
          const active = item.id === selectedId;
          return (
            <div
              key={item.id}
              onPointerDown={(e) => startItemDrag(e, item, "move")}
              className={cn(
                "absolute cursor-grab rounded border bg-raised/90 p-1.5 text-[10px] text-ink shadow-md active:cursor-grabbing",
                active
                  ? "border-accent ring-2 ring-accent/50"
                  : "border-white/25 hover:border-white/60",
              )}
              style={{
                left: `${(item.x / VIRTUAL_W) * 100}%`,
                top: `${(item.y / VIRTUAL_H) * 100}%`,
                width: `${(item.w / VIRTUAL_W) * 100}%`,
                minHeight: "36px",
                zIndex: item.z + (active ? 50 : 0),
                transform: `rotate(${item.rot}deg)`,
              }}
            >
              <div className="truncate font-mono text-[9px] text-accent uppercase">{item.kind}</div>
              <div className="truncate text-[10px]">
                {item.caption || item.text || item.audio_title || item.decor_kind}
              </div>
              {active && (
                <>
                  <button
                    type="button"
                    aria-label="Повернуть"
                    onPointerDown={(e) => startItemDrag(e, item, "rotate")}
                    className="absolute -top-4 left-1/2 size-3.5 -translate-x-1/2 cursor-ew-resize rounded-full border border-white bg-accent"
                  />
                  <button
                    type="button"
                    aria-label="Размер"
                    onPointerDown={(e) => startItemDrag(e, item, "resize")}
                    className="absolute -right-1.5 -bottom-1.5 size-3.5 cursor-nwse-resize rounded-sm border border-white bg-accent"
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Layout Presets */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-ink-2">Пресеты раскладки</span>
        <div className="flex flex-wrap gap-1.5">
          {LAYOUT_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => set({ items: applyLayoutPreset(v.items, p.id) })}
              className="rounded-full border border-line-2 bg-surface px-2.5 py-1 text-xs text-ink-2 hover:border-accent hover:text-ink"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-tabs: Selected Item | Surface | Layers & Extras */}
      <Segmented
        label="Раздел настроек доски"
        value={tab}
        onChange={setTab}
        options={[
          { value: "item", label: "Элемент" },
          { value: "surface", label: "Поверхность" },
          { value: "layers", label: "Слои и нити" },
        ]}
      />

      {tab === "item" && selected && (
        <div className="flex flex-col gap-4 rounded-lg border border-line bg-bg p-4">
          <div className="flex items-center justify-between">
            <b className="text-sm font-medium uppercase">{selected.kind}</b>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => updateItem(selected.id, { z: Math.max(0, selected.z - 1) })}
                className="rounded border border-line-2 px-2 py-0.5 text-xs hover:border-accent"
              >
                Ниже
              </button>
              <button
                type="button"
                onClick={() => updateItem(selected.id, { z: Math.min(200, selected.z + 1) })}
                className="rounded border border-line-2 px-2 py-0.5 text-xs hover:border-accent"
              >
                Выше
              </button>
              <button
                type="button"
                onClick={() => {
                  commit({ ...v, items: v.items.filter((i) => i.id !== selected.id) });
                  setSelectedId(null);
                }}
                aria-label="Удалить элемент"
                className="ml-1 grid size-7 place-items-center rounded text-muted hover:text-[#ffb3b3]"
              >
                <Icon name="trash" size={15} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <NumberField
              label="Ширина"
              value={Math.round(selected.w)}
              min={48}
              max={1200}
              fallback={240}
              onChange={(w) => updateItem(selected.id, { w })}
            />
            <NumberField
              label="Наклон °"
              value={Math.round(selected.rot)}
              min={-180}
              max={180}
              fallback={0}
              onChange={(rot) => updateItem(selected.id, { rot })}
            />
            <NumberField
              label="Слой Z"
              value={selected.z}
              min={0}
              max={200}
              fallback={2}
              onChange={(z) => updateItem(selected.id, { z })}
            />
          </div>

          {(selected.kind === "photo" || selected.kind === "video") && (
            <>
              <MediaField
                label={selected.kind === "video" ? "Видео" : "Фото"}
                purpose={selected.kind === "video" ? "video" : "image"}
                value={selected.media}
                onChange={(media) => updateItem(selected.id, { media })}
              />
              <SelectField
                label="Пропорции"
                value={selected.aspect}
                options={CARD_ASPECTS.map((a) => ({ value: a, label: a }))}
                onChange={(aspect) => updateItem(selected.id, { aspect })}
              />
              <FrameStyleFields
                value={{
                  frame_style: selected.frame_style,
                  frame_color: selected.frame_color,
                  frame_bg: selected.frame_bg,
                  frame_width: selected.frame_width,
                  shape: selected.shape,
                  fastener: selected.fastener,
                  fastener_color: selected.fastener_color,
                  caption: selected.caption,
                  caption_color: selected.caption_color,
                  rotation: Math.round(selected.rot),
                }}
                onChange={(patch) =>
                  updateItem(selected.id, {
                    ...(patch.frame_style ? { frame_style: patch.frame_style } : {}),
                    ...(patch.frame_color !== undefined ? { frame_color: patch.frame_color } : {}),
                    ...(patch.frame_bg !== undefined ? { frame_bg: patch.frame_bg } : {}),
                    ...(patch.frame_width !== undefined ? { frame_width: patch.frame_width } : {}),
                    ...(patch.shape ? { shape: patch.shape } : {}),
                    ...(patch.fastener ? { fastener: patch.fastener } : {}),
                    ...(patch.fastener_color !== undefined
                      ? { fastener_color: patch.fastener_color }
                      : {}),
                    ...(patch.caption !== undefined ? { caption: patch.caption } : {}),
                    ...(patch.caption_color !== undefined
                      ? { caption_color: patch.caption_color }
                      : {}),
                    ...(patch.rotation !== undefined ? { rot: patch.rotation } : {}),
                  })
                }
              />
            </>
          )}

          {selected.kind === "note" && (
            <>
              <TextField
                label="Текст стикера"
                value={selected.text}
                multiline
                max={600}
                onChange={(text) => updateItem(selected.id, { text })}
              />
              <SelectField
                label="Цвет стикера"
                value={selected.note_tone}
                options={NOTE_TONES.map((nt) => ({ value: nt, label: s.noteTones[nt] }))}
                onChange={(note_tone) => updateItem(selected.id, { note_tone })}
              />
              {selected.note_tone === "custom" && (
                <>
                  <ColorPicker
                    label="Фон стикера"
                    value={selected.note_bg ?? "#efc5c8"}
                    onChange={(note_bg) => updateItem(selected.id, { note_bg })}
                  />
                  <ColorPicker
                    label="Цвет текста"
                    value={selected.note_color ?? "#1f1418"}
                    onChange={(note_color) => updateItem(selected.id, { note_color })}
                  />
                </>
              )}
              <FontPicker
                label="Шрифт"
                value={selected.text_font ?? ""}
                fonts={FONT_IDS}
                inheritLabel="Рукописный (Caveat)"
                inheritFont="caveat"
                onChange={(text_font) => updateItem(selected.id, { text_font: text_font || null })}
              />
            </>
          )}

          {selected.kind === "text" && (
            <>
              <TextField
                label="Текст (*курсив акцент*)"
                value={selected.text}
                multiline
                max={600}
                onChange={(text) => updateItem(selected.id, { text })}
              />
              <FontPicker
                label="Шрифт"
                value={selected.text_font ?? ""}
                fonts={FONT_IDS}
                inheritLabel="Шрифт визитки"
                inheritFont="cormorant"
                onChange={(text_font) => updateItem(selected.id, { text_font: text_font || null })}
              />
              <NumberField
                label="Размер, px"
                value={selected.text_size}
                min={10}
                max={120}
                fallback={32}
                onChange={(text_size) => updateItem(selected.id, { text_size })}
              />
              <ColorPicker
                label="Цвет текста"
                value={selected.text_color ?? "#ffffff"}
                onChange={(text_color) => updateItem(selected.id, { text_color })}
              />
            </>
          )}

          {selected.kind === "audio" && (
            <>
              <MediaField
                label={c.audioFile}
                purpose="audio"
                value={selected.audio_file}
                onChange={(audio_file) => updateItem(selected.id, { audio_file })}
              />
              <TextField
                label={c.audioTitle}
                value={selected.audio_title}
                max={80}
                onChange={(audio_title) => updateItem(selected.id, { audio_title })}
              />
              <TextField
                label={c.audioArtist}
                value={selected.audio_artist}
                max={80}
                onChange={(audio_artist) => updateItem(selected.id, { audio_artist })}
              />
              <SelectField
                label={c.audioSkin}
                value={selected.audio_skin}
                options={AUDIO_SKINS.map((sk) => ({ value: sk, label: c.audioSkins[sk] }))}
                onChange={(audio_skin) => updateItem(selected.id, { audio_skin })}
              />
              <ColorPicker
                label={c.audioColor}
                value={selected.audio_color ?? "#ffe2e3"}
                onChange={(audio_color) => updateItem(selected.id, { audio_color })}
              />
            </>
          )}

          {selected.kind === "decor" && (
            <>
              <SelectField
                label="Элемент декора"
                value={selected.decor_kind}
                options={[
                  ...DECOR_CATALOG.map((d) => ({ value: d.id as DecorKind, label: d.label })),
                  { value: "custom" as DecorKind, label: "Свой стикер (картинка / рисунок)" },
                ]}
                onChange={(decor_kind) => updateItem(selected.id, { decor_kind })}
              />
              {selected.decor_kind === "custom" ? (
                <MediaField
                  label="Картинка стикера (PNG/WebP)"
                  purpose="image"
                  value={selected.media}
                  onChange={(media) => updateItem(selected.id, { media })}
                />
              ) : (
                <ColorPicker
                  label="Цвет акцента декора"
                  value={selected.decor_color ?? "#ebc1c2"}
                  onChange={(decor_color) => updateItem(selected.id, { decor_color })}
                />
              )}
              <ToggleField
                label="Отразить по горизонтали"
                checked={selected.flip_x}
                onChange={(flip_x) => updateItem(selected.id, { flip_x })}
              />
            </>
          )}
        </div>
      )}

      {tab === "surface" && (
        <div className="flex flex-col gap-4 rounded-lg border border-line bg-bg p-4">
          <SelectField
            label="Материал / поверхность доски"
            value={v.surface}
            options={BOARD_SURFACES.map((id) => ({ value: id, label: s.surfaces[id] }))}
            onChange={(surface) => set({ surface })}
          />
          <Segmented
            label="Сетка"
            value={v.grid_style}
            onChange={(grid_style) => set({ grid_style })}
            options={GRID_STYLES.map((g) => ({
              value: g,
              label: g === "dots" ? "Точки" : g === "lines" ? "Линии" : "Нет",
            }))}
          />
          <SelectField
            label={ru.builder.design.particles}
            value={v.particles}
            options={PARTICLE_MODES.map((p) => ({
              value: p,
              label: ru.builder.design.particleModes[p],
            }))}
            onChange={(particles) => set({ particles })}
          />
          <RangeField
            label="Высота доски"
            value={v.height}
            min={360}
            max={1100}
            unit="px"
            onChange={(height) => set({ height })}
          />
          <MediaField
            label="Фоновое фото доски"
            purpose="image"
            value={v.bg_image}
            onChange={(bg_image) => set({ bg_image })}
          />
          {v.bg_image && (
            <>
              <RangeField
                label="Прозрачность фото"
                value={v.bg_opacity}
                min={10}
                max={100}
                unit="%"
                onChange={(bg_opacity) => set({ bg_opacity })}
              />
              <RangeField
                label="Размытие фото"
                value={v.bg_blur}
                min={0}
                max={32}
                unit="px"
                onChange={(bg_blur) => set({ bg_blur })}
              />
            </>
          )}
          <ToggleField
            label="Показывать миникарту"
            checked={v.show_minimap}
            onChange={(show_minimap) => set({ show_minimap })}
          />
          <ToggleField
            label="Разрешить зум и перетаскивание холста"
            checked={v.allow_zoom}
            onChange={(allow_zoom) => set({ allow_zoom })}
          />
        </div>
      )}

      {tab === "layers" && (
        <div className="flex flex-col gap-3 rounded-lg border border-line bg-bg p-4 text-sm">
          <div className="flex items-center justify-between">
            <span>Зоны ({v.frames.length})</span>
            {v.frames.length > 0 && (
              <button
                type="button"
                onClick={() => set({ frames: [] })}
                className="text-xs text-muted hover:text-[#ffb3b3]"
              >
                Очистить зоны
              </button>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span>Нити ({v.strings.length})</span>
            {v.strings.length > 0 && (
              <button
                type="button"
                onClick={() => set({ strings: [] })}
                className="text-xs text-muted hover:text-[#ffb3b3]"
              >
                Очистить нити
              </button>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span>Гирлянды ({v.garlands.length})</span>
            {v.garlands.length > 0 && (
              <button
                type="button"
                onClick={() => set({ garlands: [] })}
                className="text-xs text-muted hover:text-[#ffb3b3]"
              >
                Очистить гирлянды
              </button>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span>Штрихи рисования ({v.strokes.length})</span>
            {v.strokes.length > 0 && (
              <button
                type="button"
                onClick={() => set({ strokes: [] })}
                className="text-xs text-muted hover:text-[#ffb3b3]"
              >
                Стереть рисунки
              </button>
            )}
          </div>
        </div>
      )}

      <DrawingStudio
        open={drawModalOpen}
        title="Нарисовать стикер для доски"
        onClose={() => setDrawModalOpen(false)}
        onSave={(media) => {
          const item = makeItem("decor", v.items.length);
          item.decor_kind = "custom";
          item.media = media;
          item.w = 200;
          commit({ ...v, items: [...v.items, item] });
          setSelectedId(item.id);
        }}
      />
    </div>
  );
}
