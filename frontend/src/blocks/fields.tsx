"use client";

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Image from "next/image";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { Pattern } from "@/components/public/Pattern";
import { siteErrorText } from "@/components/sites/errors";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/Switch";
import { parseResponse } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { PATTERNS, type PatternId } from "@/lib/theme/patterns";
import { ru } from "@/i18n/ru";

import { useCatalog } from "./catalog-context";
import { isVideo, type Link, type MediaRef } from "./schemas";

const f = ru.builder.fields;

export function TextField({
  label,
  value,
  onChange,
  max = 160,
  multiline = false,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  multiline?: boolean;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      {({ id, describedBy }) =>
        multiline ? (
          <Textarea
            id={id}
            rows={3}
            value={value}
            maxLength={max}
            placeholder={placeholder}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <Input
            id={id}
            value={value}
            maxLength={max}
            placeholder={placeholder}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
          />
        )
      }
    </Field>
  );
}

export function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-3 rounded-md border border-line bg-surface pr-1 pl-3.5 text-[15px] font-medium">
      {label}
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

/** Optional link: «Добавить кнопку» until set, then label + url with «Убрать». */
export function LinkField({
  label,
  value,
  onChange,
  placeholderUrl = "https://",
}: {
  label: string;
  value: Link | null;
  onChange: (value: Link | null) => void;
  placeholderUrl?: string;
}) {
  if (!value) {
    return (
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-ink-2">{label}</span>
        <Button size="sm" variant="secondary" onClick={() => onChange({ label: "", url: "" })}>
          <Icon name="plus" size={16} />
          {f.addLink}
        </Button>
      </div>
    );
  }
  return (
    <fieldset className="flex flex-col gap-3 rounded-md border border-line p-3">
      <legend className="flex w-full items-center justify-between gap-3 px-1 text-sm font-medium text-ink-2">
        {label}
      </legend>
      <TextField
        label={f.linkLabel}
        value={value.label}
        max={80}
        onChange={(labelText) => onChange({ ...value, label: labelText })}
      />
      <TextField
        label={f.linkUrl}
        value={value.url}
        max={500}
        placeholder={placeholderUrl}
        onChange={(url) => onChange({ ...value, url: url.trim() })}
      />
      <button
        type="button"
        onClick={() => onChange(null)}
        className="self-start text-[13px] text-muted hover:text-[#ffb3b3]"
      >
        {f.removeLink}
      </button>
    </fieldset>
  );
}

export function ChipsField({
  label,
  value,
  onChange,
  max = 8,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");

  function commit() {
    const items = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length) onChange([...value, ...items].slice(0, max));
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commit();
    } else if (event.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink-2">
        {label}
      </label>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map((chip, i) => (
            <li key={`${chip}-${i}`}>
              <Chip className="pr-1.5">
                {chip}
                <button
                  type="button"
                  aria-label={`${f.removeItem}: ${chip}`}
                  onClick={() => onChange(value.filter((_, j) => j !== i))}
                  className="grid size-5 place-items-center rounded-full text-muted hover:text-ink"
                >
                  <Icon name="close" size={12} />
                </button>
              </Chip>
            </li>
          ))}
        </ul>
      )}
      {value.length < max && (
        <Input
          id={id}
          value={draft}
          maxLength={80}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={commit}
        />
      )}
      <span className="text-[13px] text-muted">{f.chipsHint}</span>
    </div>
  );
}

function SortableListItem({
  id,
  index,
  total,
  min,
  heading,
  onMoveUp,
  onMoveDown,
  onRemove,
  children,
}: {
  id: string;
  index: number;
  total: number;
  min: number;
  heading: string;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex flex-col gap-3 rounded-md border border-line bg-bg p-3 transition-shadow",
        isDragging && "relative z-20 border-accent shadow-[0_14px_34px_rgba(0,0,0,0.75)]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium">
          <button
            type="button"
            aria-label={`${ru.builder.dragHint}: ${heading}`}
            title={ru.builder.dragHint}
            className="grid size-6 shrink-0 cursor-grab touch-none place-items-center rounded-sm text-muted hover:bg-raised hover:text-ink active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <Icon name="grip" size={14} />
          </button>
          <span className="shrink-0 font-mono text-[13px] text-muted">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="truncate">{heading}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-muted">
          <button
            type="button"
            aria-label={ru.builder.moveUp}
            disabled={index === 0}
            onClick={onMoveUp}
            className="grid size-8 place-items-center rounded-sm hover:text-ink disabled:opacity-30"
          >
            <Icon name="up" size={16} />
          </button>
          <button
            type="button"
            aria-label={ru.builder.moveDown}
            disabled={index === total - 1}
            onClick={onMoveDown}
            className="grid size-8 place-items-center rounded-sm hover:text-ink disabled:opacity-30"
          >
            <Icon name="down" size={16} />
          </button>
          <button
            type="button"
            aria-label={f.removeItem}
            disabled={total <= min}
            onClick={onRemove}
            className="grid size-8 place-items-center rounded-sm hover:text-[#ffb3b3] disabled:opacity-30"
          >
            <Icon name="trash" size={16} />
          </button>
        </span>
      </div>
      {children}
    </li>
  );
}

/** A list of sub-items with drag-and-drop reorder, add, remove and move buttons. */
export function ListField<T>({
  label,
  items,
  onChange,
  make,
  max,
  min = 1,
  title,
  children,
}: {
  label: string;
  items: T[];
  onChange: (items: T[]) => void;
  make: () => T;
  max: number;
  min?: number;
  title: (item: T, index: number) => string;
  children: (item: T, update: (item: T) => void, index: number) => ReactNode;
}) {
  const prefix = useId();
  const nextSeq = useRef(items.length);
  const [keys, setKeys] = useState<string[]>(() => items.map((_, i) => `${prefix}-${i}`));

  // Keep key array length synced if parent replaces items externally (e.g. undo/redo or block switch).
  const itemKeys =
    keys.length === items.length ? keys : items.map((_, i) => keys[i] ?? `${prefix}-ext-${i}`);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return;
    setKeys(arrayMove(itemKeys, from, to));
    onChange(arrayMove(items, from, to));
  };

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = itemKeys.indexOf(String(active.id));
    const to = itemKeys.indexOf(String(over.id));
    if (from !== -1 && to !== -1) move(from, to);
  }

  function add() {
    nextSeq.current += 1;
    setKeys([...itemKeys, `${prefix}-${nextSeq.current}`]);
    onChange([...items, make()]);
  }

  function remove(index: number) {
    setKeys(itemKeys.filter((_, j) => j !== index));
    onChange(items.filter((_, j) => j !== index));
  }

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-medium text-ink-2">{label}</span>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={itemKeys} strategy={verticalListSortingStrategy}>
          <ol className="flex flex-col gap-3">
            {items.map((item, i) => (
              <SortableListItem
                key={itemKeys[i]}
                id={itemKeys[i]}
                index={i}
                total={items.length}
                min={min}
                heading={title(item, i)}
                onMoveUp={() => move(i, i - 1)}
                onMoveDown={() => move(i, i + 1)}
                onRemove={() => remove(i)}
              >
                {children(item, (next) => onChange(items.map((it, j) => (j === i ? next : it))), i)}
              </SortableListItem>
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      {items.length < max && (
        <Button size="sm" variant="secondary" className="self-start" onClick={add}>
          <Icon name="plus" size={16} />
          {f.addItem}
        </Button>
      )}
    </div>
  );
}

type UploadResult = { id: string; url: string; width: number | null; height: number | null };

const IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif";
const VIDEO_TYPES = "video/mp4,video/webm";
const AUDIO_TYPES = "audio/mpeg,audio/wav,audio/ogg,audio/flac,audio/mp4,.mp3,.wav,.ogg,.flac,.m4a";
const ACCEPT = {
  image: IMAGE_TYPES,
  resume: "application/pdf",
  video: VIDEO_TYPES,
  audio: AUDIO_TYPES,
  visual: `${IMAGE_TYPES},${VIDEO_TYPES}`,
} as const;

/**
 * Uploads to `/api/media` (multipart); the server re-encodes images to WebP and strips
 * tags from videos. `visual` takes a picture or a clip and sends it as either.
 */
export function MediaField({
  label,
  purpose,
  value,
  onChange,
  hint,
}: {
  label: string;
  purpose: "image" | "resume" | "video" | "audio" | "visual";
  value: MediaRef | null;
  onChange: (value: MediaRef | null) => void;
  hint?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    const form = new FormData();
    form.append("file", file);
    const sent =
      purpose === "visual" ? (file.type.startsWith("video/") ? "video" : "image") : purpose;
    form.append("purpose", sent);
    try {
      const response = await fetch("/api/media", {
        method: "POST",
        body: form,
        credentials: "same-origin",
      });
      const result = await parseResponse<UploadResult>(response);
      if (result.ok) {
        const { id, url, width, height } = result.data;
        onChange({ id, url, width, height });
      } else {
        setError(f.uploadError.replace("{reason}", siteErrorText(result.error.code)));
      }
    } catch {
      setError(f.uploadError.replace("{reason}", siteErrorText("network")));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-ink-2">{label}</span>
      <div className="flex items-center gap-3">
        {value &&
          (isVideo(value) ? (
            <video
              src={value.url}
              muted
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="size-14 rounded-md border border-line-2 bg-black object-cover"
            />
          ) : purpose === "audio" ? (
            <span className="grid size-14 place-items-center rounded-md border border-line-2 bg-raised text-accent">
              <Icon name="music" size={22} />
            </span>
          ) : purpose !== "resume" ? (
            <Image
              src={value.url}
              alt=""
              width={56}
              height={56}
              unoptimized
              className="size-14 rounded-full border border-line-2 object-cover"
            />
          ) : (
            <a
              href={value.url}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[13px] text-accent"
            >
              PDF
            </a>
          ))}
        <input
          ref={input}
          type="file"
          hidden
          accept={ACCEPT[purpose]}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        <Button
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy ? f.uploading : value ? f.replace : f.upload}
        </Button>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-[13px] text-muted hover:text-[#ffb3b3]"
          >
            {f.removeFile}
          </button>
        )}
      </div>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      {error && (
        <span role="alert" className="text-[13px] text-[#ff6b6b]">
          {error}
        </span>
      )}
    </div>
  );
}

export function SelectField<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: V;
  options: readonly { value: V; label: string }[];
  onChange: (value: V) => void;
}) {
  return (
    <Field label={label}>
      {({ id }) => (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as V)}
          className="h-12 rounded-md border border-line-2 bg-surface px-3 text-base text-ink"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

/** Background pattern: a grid of live previews painted with the site palette. */
export function PatternField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: PatternId;
  onChange: (value: PatternId) => void;
  hint?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium text-ink-2">{label}</legend>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {PATTERNS.map((p) => {
          const selected = p === value;
          return (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(p)}
              className={cn(
                "relative flex h-16 items-end overflow-hidden rounded-md border bg-surface p-1.5 text-left transition-[border-color,transform] duration-200 ease-neon",
                "hover:-translate-y-px active:scale-[.97]",
                selected ? "border-accent shadow-[0_0_0_1px_var(--accent)]" : "border-line-2",
              )}
            >
              <Pattern pattern={p} />
              <span className="relative rounded-sm bg-bg/80 px-1.5 py-0.5 text-[12px] leading-tight text-ink-2">
                {ru.builder.patterns[p]}
              </span>
            </button>
          );
        })}
      </div>
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </fieldset>
  );
}

/** Integer input; an empty field becomes `fallback` (or null when allowed). */
export function NumberField<N extends number | null>({
  label,
  value,
  onChange,
  min,
  max,
  fallback,
  hint,
}: {
  label: string;
  value: N;
  onChange: (value: N) => void;
  min: number;
  max?: number;
  fallback: N;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      {({ id, describedBy }) => (
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value ?? ""}
          aria-describedby={describedBy}
          onChange={(e) => {
            const raw = e.target.value;
            const n = Number.parseInt(raw, 10);
            onChange((raw === "" || Number.isNaN(n) ? fallback : n) as N);
          }}
        />
      )}
    </Field>
  );
}

/** A slider (0–100% by default) with the current value next to it. */
export function RangeField({
  label,
  value,
  onChange,
  step = 5,
  min = 0,
  max = 100,
  unit = "%",
  hint,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  unit?: string;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      {({ id, describedBy }) => (
        <span className="flex items-center gap-4">
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            aria-describedby={describedBy}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-12 min-w-0 flex-1 accent-(--accent)"
          />
          <output htmlFor={id} className="w-12 text-right font-mono text-sm text-ink-2">
            {value}
            {unit}
          </output>
        </span>
      )}
    </Field>
  );
}

/** A title from the owner's catalog (optionally only of one kind). */
export function TitlePicker({
  label,
  value,
  onChange,
  kind,
  allowEmpty = true,
}: {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  kind?: string;
  allowEmpty?: boolean;
}) {
  const index = useCatalog();
  const titles = index.catalog.titles.filter((t) => !kind || t.kind === kind);
  const kinds = ru.catalog.kindOne;
  return (
    <Field label={label} hint={titles.length ? undefined : ru.catalog.empty}>
      {({ id, describedBy }) => (
        <select
          id={id}
          value={value ?? ""}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value || null)}
          className="h-12 rounded-md border border-line-2 bg-surface px-3 text-base text-ink"
        >
          {(allowEmpty || !value) && <option value="">{ru.catalog.fields.noTitle}</option>}
          {titles.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
              {t.year ? ` (${t.year})` : ""} · {kinds[t.kind]}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
