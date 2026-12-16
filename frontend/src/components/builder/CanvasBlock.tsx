"use client";

import { useDroppable } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import { RenderBlock, type RenderContext } from "@/blocks/renderers";
import { META, type AnyBlock } from "@/blocks/schemas";
import { Icon } from "@/components/ui/Icon";
import { ru } from "@/i18n/ru";
import { cn } from "@/lib/cn";

import { INLINE_FIELDS, type InlineFieldDef } from "./catalog";

const t = ru.builder;
const n = ru.builder.notion;

/** Thin interactive strip between blocks: hover to click `+`, or drop a block from the palette. */
export function InsertSlot({
  index,
  isPaletteDrag,
  onInsert,
}: {
  index: number;
  isPaletteDrag: boolean;
  onInsert: (index: number) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `slot:${index}`,
    data: { kind: "slot", index },
  });

  return (
    <div
      ref={setNodeRef}
      data-builder-chrome=""
      className={cn(
        "group/slot relative z-20 flex items-center justify-center transition-all",
        isPaletteDrag ? "h-8" : "h-3 hover:h-7",
        isOver && "h-12",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-4 h-[2px] transition-all",
          isOver
            ? "bg-accent shadow-[0_0_16px_var(--accent)]"
            : isPaletteDrag
              ? "bg-line-2/70"
              : "bg-transparent group-hover/slot:bg-accent/65",
        )}
      />
      {isOver ? (
        <span className="relative z-10 rounded-sm border border-accent bg-[#090506] px-3 py-1 font-mono text-[11px] tracking-[0.06em] text-accent uppercase shadow-[0_6px_24px_rgba(0,0,0,0.85)]">
          {n.dropHere}
        </span>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInsert(index);
          }}
          aria-label={n.insertHere}
          title={n.insertHere}
          className={cn(
            "relative z-10 inline-flex cursor-pointer items-center gap-1 rounded-sm border border-line-2 bg-[#090506] px-2.5 py-0.5 text-[11px] font-medium text-ink-2 transition-all hover:border-accent hover:text-ink",
            isPaletteDrag
              ? "opacity-80"
              : "pointer-events-none scale-95 opacity-0 group-hover/slot:pointer-events-auto group-hover/slot:scale-100 group-hover/slot:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100",
          )}
        >
          <Icon name="plus" size={12} className="text-accent" />
          <span>{n.insertHere}</span>
        </button>
      )}
    </div>
  );
}

/** Inline text editor bar anchored inside the selected block on the live canvas. */
function InlineQuickBar({
  block,
  fields,
  focusField,
  onPatch,
  onClose,
}: {
  block: AnyBlock;
  fields: readonly InlineFieldDef[];
  focusField: string | null;
  onPatch: (patch: Record<string, string>) => void;
  onClose: () => void;
}) {
  const firstInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const settings = block.settings as Record<string, unknown>;

  useEffect(() => {
    requestAnimationFrame(() => firstInputRef.current?.focus());
  }, [focusField]);

  const targetKey =
    focusField && fields.some((f) => f.key === focusField)
      ? focusField
      : (fields.find((f) => f.key === "title")?.key ?? fields[0]?.key);

  return (
    <div
      data-builder-chrome=""
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
      className="animate-panel-in relative z-30 mx-3 mt-2 mb-1 rounded-sm border border-accent/80 bg-[#090506]/98 p-3.5 text-ink shadow-[0_18px_50px_rgba(0,0,0,0.92)] backdrop-blur-md"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-line pb-2">
        <span className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] text-accent uppercase">
          <Icon name="pencil" size={12} />
          {n.inlineEdit} · {META[block.type].title}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-line-2 bg-raised px-2 py-0.5 text-xs text-ink hover:border-accent"
        >
          <Icon name="check" size={12} className="text-accent" />
          {n.inlineDone}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {fields.map((field) => {
          const val =
            typeof settings[field.key] === "string" ? (settings[field.key] as string) : "";
          const isTarget = field.key === targetKey;
          return (
            <label
              key={field.key}
              className={cn("flex flex-col gap-1", field.multiline && "sm:col-span-2")}
            >
              <span className="text-[11px] font-medium text-muted">{field.label}</span>
              {field.multiline ? (
                <textarea
                  ref={
                    isTarget
                      ? (el) => {
                          firstInputRef.current = el;
                        }
                      : undefined
                  }
                  rows={2}
                  value={val}
                  maxLength={field.max ?? 500}
                  placeholder={field.placeholder}
                  onChange={(e) => onPatch({ [field.key]: e.target.value })}
                  className="w-full resize-y rounded-sm border border-line-2 bg-bg px-2.5 py-1.5 font-sans text-sm text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none"
                />
              ) : (
                <input
                  ref={
                    isTarget
                      ? (el) => {
                          firstInputRef.current = el;
                        }
                      : undefined
                  }
                  type="text"
                  value={val}
                  maxLength={field.max ?? 160}
                  placeholder={field.placeholder}
                  onChange={(e) => onPatch({ [field.key]: e.target.value })}
                  className="h-8 w-full rounded-sm border border-line-2 bg-bg px-2.5 font-sans text-sm text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none"
                />
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}

export type CanvasBlockProps = {
  block: AnyBlock;
  index: number;
  total: number;
  ctx: RenderContext;
  selected: boolean;
  invalid: boolean;
  isPaletteDrag: boolean;
  /** Compact non-overlapping block bar for 390px mobile preview. */
  compact?: boolean;
  onSelect: () => void;
  onInsertAfter: () => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onToggleHidden: () => void;
  onRemove: () => void;
  onInlinePatch: (patch: Record<string, string>) => void;
};

export function CanvasBlock({
  block,
  index,
  total,
  ctx,
  selected,
  invalid,
  isPaletteDrag,
  compact = false,
  onSelect,
  onInsertAfter,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  onToggleHidden,
  onRemove,
  onInlinePatch,
}: CanvasBlockProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging, isOver } =
    useSortable({
      id: block.id,
      data: { kind: "canvas-block", blockId: block.id, index },
    });

  const [inlineOpen, setInlineOpen] = useState(false);
  const [focusField, setFocusField] = useState<string | null>(null);
  const inlineFields = INLINE_FIELDS[block.type];
  const meta = META[block.type];
  const showInline = selected && inlineOpen;

  function handleDoubleClick(event: MouseEvent) {
    if (!inlineFields?.length) return;
    event.stopPropagation();
    onSelect();
    const clickedText = (event.target as HTMLElement).textContent?.trim() ?? "";
    const settings = block.settings as Record<string, unknown>;
    const matched = inlineFields.find((f) => {
      const val = settings[f.key];
      return typeof val === "string" && val.trim() && clickedText.includes(val.trim().slice(0, 24));
    });
    setFocusField(matched?.key ?? inlineFields[0].key);
    setInlineOpen(true);
  }

  return (
    <div
      ref={setNodeRef}
      data-canvas-block={block.id}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onDoubleClick={handleDoubleClick}
      className={cn(
        "group/block relative transition-shadow",
        isDragging && "z-10 opacity-35 outline-2 outline-dashed outline-accent",
        !isDragging && selected && "z-10 shadow-[inset_0_0_0_2px_var(--accent)]",
        !isDragging && !selected && "hover:shadow-[inset_0_0_0_1px_rgba(239,35,43,0.48)]",
        invalid && "shadow-[inset_0_0_0_2px_#ff6b6b]",
        isOver && isPaletteDrag && "shadow-[inset_0_3px_0_0_var(--accent)]",
      )}
    >
      {compact ? (
        /* Compact single-row bar above the block in 390px mobile preview — zero overlap with mobile content */
        <div
          data-builder-chrome=""
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
            selected
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0 group-hover/block:grid-rows-[1fr] group-hover/block:opacity-100 focus-within:grid-rows-[1fr] focus-within:opacity-100",
          )}
        >
          <div className="overflow-hidden">
            <div className="flex items-center justify-between gap-1 border-b border-line-2 bg-[#090506]/96 px-1.5 py-1 text-xs">
              <div className="flex min-w-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={`Переместить на холсте: ${meta.title}`}
                  title={t.dragHint}
                  className="grid size-6 shrink-0 cursor-grab touch-none place-items-center rounded-[1px] text-muted hover:bg-raised hover:text-ink active:cursor-grabbing"
                  {...attributes}
                  {...listeners}
                >
                  <Icon name="grip" size={13} />
                </button>
                <span className="truncate font-mono text-[10px] tracking-[0.05em] text-ink-2 uppercase">
                  {meta.title}
                </span>
                {block.hidden && (
                  <span className="shrink-0 rounded-[1px] bg-accent/20 px-1 py-0.5 text-[9px] text-accent">
                    {n.hiddenBadge}
                  </span>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={onInsertAfter}
                  aria-label={n.insertAfter}
                  title={n.insertAfter}
                  className="grid size-6 cursor-pointer place-items-center rounded-[1px] text-muted hover:bg-raised hover:text-accent"
                >
                  <Icon name="plus" size={12} />
                </button>
                {inlineFields && inlineFields.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!selected) {
                        onSelect();
                        setFocusField(null);
                        setInlineOpen(true);
                      } else {
                        setFocusField(null);
                        setInlineOpen((v) => !v);
                      }
                    }}
                    aria-pressed={showInline}
                    title={n.inlineEdit}
                    className={cn(
                      "grid size-6 cursor-pointer place-items-center rounded-[1px]",
                      showInline
                        ? "bg-accent/20 text-accent"
                        : "text-muted hover:bg-raised hover:text-ink",
                    )}
                  >
                    <Icon name="pencil" size={12} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onDuplicate}
                  aria-label={n.duplicate}
                  title={n.duplicate}
                  className="grid size-6 cursor-pointer place-items-center rounded-[1px] text-muted hover:bg-raised hover:text-ink"
                >
                  <Icon name="copy" size={12} />
                </button>
                <button
                  type="button"
                  onClick={onToggleHidden}
                  aria-label={block.hidden ? n.showBlock : n.hideBlock}
                  title={block.hidden ? n.showBlock : n.hideBlock}
                  className={cn(
                    "grid size-6 cursor-pointer place-items-center rounded-[1px] hover:bg-raised",
                    block.hidden ? "text-accent" : "text-muted hover:text-ink",
                  )}
                >
                  <Icon name={block.hidden ? "eyeOff" : "eye"} size={12} />
                </button>
                <button
                  type="button"
                  onClick={onRemove}
                  aria-label={`${t.remove}: ${meta.title}`}
                  title={t.remove}
                  className="grid size-6 cursor-pointer place-items-center rounded-[1px] text-muted hover:bg-raised hover:text-[#ff7878]"
                >
                  <Icon name="trash" size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Notion-style left gutter handles: + and drag grip */}
          <div
            data-builder-chrome=""
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "absolute top-3 left-2 z-30 flex items-center gap-0.5 rounded-sm border border-line-2 bg-[#090506]/95 p-0.5 text-ink shadow-[0_8px_24px_rgba(0,0,0,0.8)] backdrop-blur-sm transition-[opacity,transform] duration-200 ease-out",
              selected
                ? "translate-y-0 opacity-100"
                : "-translate-y-0.5 opacity-0 group-hover/block:translate-y-0 group-hover/block:opacity-100 focus-within:translate-y-0 focus-within:opacity-100",
            )}
          >
            <button
              type="button"
              onClick={onInsertAfter}
              aria-label={n.insertAfter}
              title={n.insertAfter}
              className="grid size-7 cursor-pointer place-items-center rounded-[1px] text-muted transition-colors hover:bg-raised hover:text-accent"
            >
              <Icon name="plus" size={14} />
            </button>
            <button
              type="button"
              aria-label={`Переместить на холсте: ${meta.title}`}
              title={t.dragHint}
              className="grid size-7 cursor-grab touch-none place-items-center rounded-[1px] text-muted transition-colors hover:bg-raised hover:text-ink active:cursor-grabbing"
              {...attributes}
              {...listeners}
            >
              <Icon name="grip" size={14} />
            </button>
          </div>

          {/* Top-right floating block toolbar */}
          <div
            data-builder-chrome=""
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "absolute top-3 right-2 z-30 flex flex-wrap items-center gap-0.5 rounded-sm border border-line-2 bg-[#090506]/95 px-1.5 py-0.5 text-xs text-ink shadow-[0_8px_24px_rgba(0,0,0,0.8)] backdrop-blur-sm transition-[opacity,transform] duration-200 ease-out",
              selected
                ? "translate-y-0 opacity-100"
                : "-translate-y-0.5 opacity-0 group-hover/block:translate-y-0 group-hover/block:opacity-100 focus-within:translate-y-0 focus-within:opacity-100",
            )}
          >
            <span className="flex items-center gap-1.5 px-1.5 font-mono text-[11px] tracking-[0.05em] text-ink-2 uppercase">
              <Icon name={meta.icon} size={12} className="text-accent" />
              <span>{meta.title}</span>
              {block.hidden && (
                <span className="rounded-[1px] bg-accent/20 px-1 py-0.5 text-[10px] text-accent">
                  {n.hiddenBadge}
                </span>
              )}
              {invalid && (
                <span className="rounded-[1px] bg-[#ff6b6b]/20 px-1 py-0.5 text-[10px] text-[#ff6b6b]">
                  !
                </span>
              )}
            </span>

            <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-line" />

            {inlineFields && inlineFields.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (!selected) {
                    onSelect();
                    setFocusField(null);
                    setInlineOpen(true);
                  } else {
                    setFocusField(null);
                    setInlineOpen((v) => !v);
                  }
                }}
                aria-pressed={showInline}
                title={n.inlineEdit}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[1px] px-1.5 text-[11px] font-medium transition-colors",
                  showInline
                    ? "bg-accent/20 text-accent"
                    : "text-muted hover:bg-raised hover:text-ink",
                )}
              >
                <Icon name="pencil" size={12} />
                <span className="hidden sm:inline">{n.inlineEdit}</span>
              </button>
            )}

            <button
              type="button"
              disabled={index === 0}
              onClick={onMoveUp}
              aria-label={t.moveUp}
              title={t.moveUp}
              className="grid size-7 cursor-pointer place-items-center rounded-[1px] text-muted transition-colors hover:bg-raised hover:text-ink disabled:cursor-default disabled:opacity-30"
            >
              <Icon name="up" size={14} />
            </button>
            <button
              type="button"
              disabled={index === total - 1}
              onClick={onMoveDown}
              aria-label={t.moveDown}
              title={t.moveDown}
              className="grid size-7 cursor-pointer place-items-center rounded-[1px] text-muted transition-colors hover:bg-raised hover:text-ink disabled:cursor-default disabled:opacity-30"
            >
              <Icon name="down" size={14} />
            </button>
            <button
              type="button"
              onClick={onDuplicate}
              aria-label={n.duplicate}
              title={n.duplicate}
              className="grid size-7 cursor-pointer place-items-center rounded-[1px] text-muted transition-colors hover:bg-raised hover:text-ink"
            >
              <Icon name="copy" size={13} />
            </button>
            <button
              type="button"
              onClick={onToggleHidden}
              aria-label={block.hidden ? n.showBlock : n.hideBlock}
              title={block.hidden ? n.showBlock : n.hideBlock}
              className={cn(
                "grid size-7 cursor-pointer place-items-center rounded-[1px] transition-colors hover:bg-raised",
                block.hidden ? "text-accent" : "text-muted hover:text-ink",
              )}
            >
              <Icon name={block.hidden ? "eyeOff" : "eye"} size={14} />
            </button>
            <button
              type="button"
              onClick={onRemove}
              aria-label={`${t.remove}: ${meta.title}`}
              title={t.remove}
              className="grid size-7 cursor-pointer place-items-center rounded-[1px] text-muted transition-colors hover:bg-raised hover:text-[#ff7878]"
            >
              <Icon name="trash" size={13} />
            </button>
          </div>
        </>
      )}

      {/* Inline text editor bar */}
      {showInline && inlineFields && (
        <InlineQuickBar
          block={block}
          fields={inlineFields}
          focusField={focusField}
          onPatch={onInlinePatch}
          onClose={() => setInlineOpen(false)}
        />
      )}

      {/* Rendered block (dimmed when hidden so user still sees & controls it on canvas) */}
      <div
        className={cn(
          "relative",
          block.hidden &&
            "opacity-40 grayscale-[0.4] [background-image:repeating-linear-gradient(135deg,transparent_0_12px,rgba(189,18,25,0.08)_12px_13px)]",
        )}
      >
        <RenderBlock block={block} ctx={ctx} />
      </div>

      {/* Subtle hint on selected block (desktop only) */}
      {!compact && selected && !showInline && inlineFields && inlineFields.length > 0 && (
        <span
          data-builder-chrome=""
          className="pointer-events-none absolute right-2 bottom-1.5 z-20 rounded-[1px] bg-[#090506]/85 px-1.5 py-0.5 font-mono text-[10px] text-muted"
        >
          {n.inlineHint}
        </span>
      )}
    </div>
  );
}
