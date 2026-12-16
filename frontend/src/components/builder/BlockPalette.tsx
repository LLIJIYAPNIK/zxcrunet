"use client";

import { useDraggable } from "@dnd-kit/core";
import { useMemo, useState } from "react";

import { META, type BlockType } from "@/blocks/schemas";
import { Icon } from "@/components/ui/Icon";
import { ru } from "@/i18n/ru";
import { cn } from "@/lib/cn";

import { BLOCK_CATEGORIES, filterBlockTypes, type BlockCategory } from "./catalog";

const n = ru.builder.notion;

function DraggablePaletteItem({
  type,
  onClickAdd,
}: {
  type: BlockType;
  onClickAdd: (type: BlockType) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:${type}`,
    data: { kind: "palette", blockType: type },
  });
  const meta = META[type];

  return (
    <li ref={setNodeRef} className={cn(isDragging && "opacity-40")}>
      <button
        type="button"
        onClick={() => onClickAdd(type)}
        title={`${meta.title} — ${meta.description}`}
        className="group flex w-full cursor-grab items-center gap-2.5 rounded-sm border border-line bg-bg px-2.5 py-2 text-left transition-all hover:border-accent/70 hover:bg-raised active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-[1px] border border-line bg-surface text-accent transition-colors group-hover:border-accent/50">
          <Icon name={meta.icon} size={14} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[13px] font-medium text-ink">{meta.title}</span>
          <span className="truncate text-[11px] text-muted">{meta.description}</span>
        </span>
        <Icon name="grip" size={13} className="shrink-0 text-muted/60 group-hover:text-ink-2" />
      </button>
    </li>
  );
}

export function BlockPalette({
  siteKind,
  onAdd,
}: {
  siteKind: "business" | "personal";
  onAdd: (type: BlockType) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<BlockCategory>("all");

  const availableCategories = useMemo(
    () =>
      BLOCK_CATEGORIES.filter(
        (cat) => cat === "all" || filterBlockTypes(siteKind, "", cat).length > 0,
      ),
    [siteKind],
  );

  const items = useMemo(
    () => filterBlockTypes(siteKind, query, category),
    [siteKind, query, category],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <p className="text-xs leading-snug text-muted">{n.paletteHint}</p>
      <div className="relative flex items-center">
        <Icon
          name="search"
          size={14}
          className="pointer-events-none absolute left-2.5 text-muted"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Найти блок…"
          className="h-8 w-full rounded-sm border border-line-2 bg-bg pr-2.5 pl-8 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </div>
      <div className="flex flex-wrap gap-1">
        {availableCategories.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "cursor-pointer rounded-[1px] border px-2 py-0.5 text-[11px] font-medium transition-colors",
                active
                  ? "border-accent bg-accent/15 text-ink"
                  : "border-line bg-bg text-muted hover:text-ink",
              )}
            >
              {n.categories[cat]}
            </button>
          );
        })}
      </div>
      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-muted">{n.noResults}</p>
      ) : (
        <ul className="flex flex-col gap-1.5 pb-4">
          {items.map((type) => (
            <DraggablePaletteItem key={type} type={type} onClickAdd={onAdd} />
          ))}
        </ul>
      )}
    </div>
  );
}
