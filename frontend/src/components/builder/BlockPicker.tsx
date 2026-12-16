"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { META, type BlockType } from "@/blocks/schemas";
import { Icon } from "@/components/ui/Icon";
import { ru } from "@/i18n/ru";
import { cn } from "@/lib/cn";

import { BLOCK_CATEGORIES, filterBlockTypes, type BlockCategory } from "./catalog";

const t = ru.builder;
const n = ru.builder.notion;

export function BlockPicker({
  open,
  siteKind,
  onPick,
  onClose,
}: {
  open: boolean;
  siteKind: "business" | "personal";
  onPick: (type: BlockType) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<BlockCategory>("all");
  const [activeIndex, setActiveIndex] = useState(0);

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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  function closePicker() {
    setQuery("");
    setCategory("all");
    setActiveIndex(0);
    onClose();
  }

  function pickType(type: BlockType) {
    setQuery("");
    setCategory("all");
    setActiveIndex(0);
    onPick(type);
  }

  const safeIndex = items.length ? Math.min(activeIndex, items.length - 1) : 0;

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (items.length) setActiveIndex((i) => (i + 1) % items.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (items.length) setActiveIndex((i) => (i - 1 + items.length) % items.length);
    } else if (event.key === "Enter" && items[safeIndex]) {
      event.preventDefault();
      pickType(items[safeIndex]);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="library-title"
      onCancel={(e) => {
        e.preventDefault();
        closePicker();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) closePicker();
      }}
      className="m-auto w-[min(740px,calc(100vw-24px))] rounded-md border border-line-2 bg-surface p-0 text-ink shadow-[0_32px_90px_rgba(0,0,0,0.92)] transition-[opacity,transform] duration-200 ease-out backdrop:bg-black/75 backdrop:backdrop-blur-[3px] starting:scale-[0.97] starting:opacity-0"
    >
      <div className="flex max-h-[82vh] flex-col" onKeyDown={onKeyDown}>
        {/* Header + Search */}
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <h2 id="library-title" className="font-display text-xl font-medium tracking-[0.04em]">
                {t.library}
              </h2>
              <p className="text-xs text-muted">{t.libraryLead}</p>
            </div>
            <button
              type="button"
              aria-label={t.close}
              onClick={closePicker}
              className="grid size-8 shrink-0 place-items-center rounded-sm text-muted hover:bg-raised hover:text-ink"
            >
              <Icon name="close" size={16} />
            </button>
          </div>

          <div className="relative flex items-center">
            <Icon
              name="search"
              size={16}
              className="pointer-events-none absolute left-3 text-muted"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              placeholder={n.searchPlaceholder}
              className="h-10 w-full rounded-sm border border-line-2 bg-bg pr-3 pl-9 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t.library}>
            {availableCategories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(cat);
                    setActiveIndex(0);
                  }}
                  className={cn(
                    "cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border-accent bg-accent/15 text-ink"
                      : "border-line bg-bg text-muted hover:border-line-2 hover:text-ink",
                  )}
                >
                  {n.categories[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results */}
        <div className="overflow-y-auto p-4 sm:p-5">
          {items.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">{n.noResults}</p>
          ) : (
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {items.map((type, index) => {
                const meta = META[type];
                const highlighted = index === safeIndex;
                return (
                  <li key={type}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => pickType(type)}
                      className={cn(
                        "flex h-full w-full cursor-pointer items-start gap-3 rounded-sm border p-3.5 text-left transition-all",
                        highlighted
                          ? "border-accent bg-raised shadow-[inset_0_0_0_1px_rgba(239,35,43,0.25)]"
                          : "border-line bg-bg hover:border-line-2 hover:bg-raised/60",
                      )}
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-sm border border-line bg-surface text-accent">
                        <Icon name={meta.icon} size={16} />
                      </span>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <b className="text-sm font-medium text-ink">{meta.title}</b>
                        <span className="line-clamp-2 text-xs leading-relaxed text-muted">
                          {meta.description}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}
