"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";

import { CatalogProvider } from "@/blocks/catalog-context";
import { EDITORS } from "@/blocks/editors";
import {
  META,
  cleanAppearance,
  defaultSettings,
  validateBlock,
  type AnyBlock,
  type BlockType,
} from "@/blocks/schemas";
import { FormMessage } from "@/components/auth/AuthShell";
import { PublicSite } from "@/components/public/PublicSite";
import { siteErrorText } from "@/components/sites/errors";
import { Button } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/components/ui/Toast";
import { siteUrl } from "@/config/site";
import { ru } from "@/i18n/ru";
import { api, type Site } from "@/lib/api/client";
import { EMPTY_CATALOG, type Catalog } from "@/lib/catalog/catalog";
import { cn } from "@/lib/cn";
import { lookFonts } from "@/lib/theme/styles";

import { AppearanceEditor } from "./AppearanceEditor";
import { BlockPalette } from "./BlockPalette";
import { BlockPicker } from "./BlockPicker";
import { CanvasBlock, InsertSlot } from "./CanvasBlock";
import { cloneBlock } from "./catalog";
import { DesignPanel, type Theme } from "./DesignPanel";

const t = ru.builder;
const n = ru.builder.notion;

type SaveState = "idle" | "pending" | "saving" | "saved" | "error" | "invalid";
type ActiveDrag =
  { kind: "canvas-block"; block: AnyBlock } | { kind: "palette"; blockType: BlockType } | null;

const MAX_HISTORY = 50;

function newId(): string {
  return crypto.randomUUID();
}

function titleOf(block: AnyBlock): string {
  return META[block.type]?.title ?? block.type;
}

function summaryOf(block: AnyBlock): string {
  const summary = META[block.type]?.summary as ((s: unknown) => string) | undefined;
  try {
    return summary?.(block.settings) ?? "";
  } catch {
    return "";
  }
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

// --- outline row (left sidebar) ---------------------------------------------------

type OutlineRowProps = {
  block: AnyBlock;
  selected: boolean;
  invalid: boolean;
  onSelect: () => void;
  onToggle: (visible: boolean) => void;
  onRemove: () => void;
};

function OutlineRow({ block, selected, invalid, onSelect, onToggle, onRemove }: OutlineRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });
  const title = titleOf(block);
  const meta = META[block.type];

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex min-h-12 items-center gap-1.5 rounded-sm border bg-bg py-1.5 pr-1.5 pl-1 transition-colors",
        selected ? "border-accent bg-raised/80" : "border-line hover:border-line-2",
        invalid && "border-[#ff6b6b]/80",
        isDragging && "relative z-20 border-accent shadow-[0_12px_32px_rgba(0,0,0,0.75)]",
      )}
    >
      <button
        type="button"
        aria-label={`${t.dragHint}: ${title}`}
        className="grid h-9 w-6 shrink-0 cursor-grab touch-none place-items-center text-muted hover:text-ink active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <Icon name="grip" size={14} />
      </button>
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left leading-tight"
      >
        <Icon name={meta.icon} size={14} className="shrink-0 text-accent/85" />
        <span className="flex min-w-0 flex-1 flex-col">
          <b
            className={cn(
              "truncate text-[13px] font-medium",
              block.hidden && "text-muted line-through",
            )}
          >
            {title}
          </b>
          <span className="truncate text-[11px] text-muted">{summaryOf(block)}</span>
        </span>
      </button>
      <Switch
        checked={!block.hidden}
        onChange={onToggle}
        label={t.visible.replace("{block}", title)}
      />
      <button
        type="button"
        aria-label={`${t.remove}: ${title}`}
        onClick={onRemove}
        className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-[1px] text-muted hover:bg-raised hover:text-[#ff7878]"
      >
        <Icon name="trash" size={14} />
      </button>
    </li>
  );
}

// --- empty canvas dropzone --------------------------------------------------------

function EmptyCanvasDropzone({
  siteKind,
  isPaletteDrag,
  onQuickAdd,
  onOpenPicker,
}: {
  siteKind: "business" | "personal";
  isPaletteDrag: boolean;
  onQuickAdd: (type: BlockType) => void;
  onOpenPicker: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: "empty-canvas",
    data: { kind: "empty-canvas" },
  });

  const starters: BlockType[] =
    siteKind === "personal"
      ? ["profile", "split", "shelf", "playlist"]
      : ["hero", "facts", "projects", "contacts"];

  return (
    <div
      ref={setNodeRef}
      data-builder-chrome=""
      className="flex flex-1 items-center justify-center p-6 sm:p-12"
    >
      <div
        className={cn(
          "flex w-full max-w-xl flex-col items-center gap-5 rounded-sm border border-dashed p-8 text-center transition-all",
          isOver
            ? "border-accent bg-accent/10 shadow-[0_0_40px_rgba(239,35,43,0.22)]"
            : isPaletteDrag
              ? "border-accent/60 bg-surface/80"
              : "border-line-2 bg-surface/70",
        )}
      >
        <div className="grid size-12 place-items-center rounded-sm border border-line-2 bg-bg text-accent">
          <Icon name="plus" size={22} />
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="font-display text-xl font-medium text-ink">
            {isOver ? n.dropHere : t.empty}
          </p>
          <p className="text-sm text-muted">{n.emptyDrop}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {starters.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onQuickAdd(type)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-line-2 bg-bg px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-raised"
            >
              <Icon name={META[type].icon} size={14} className="text-accent" />
              {META[type].title}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onOpenPicker}
          className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-accent/60 bg-accent/15 px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent/25"
        >
          <Icon name="search" size={14} className="text-accent" />
          <span>{t.library}</span>
          <kbd className="rounded-[1px] border border-line-2 bg-bg px-1.5 py-0.5 font-mono text-[10px] text-muted">
            /
          </kbd>
        </button>
      </div>
    </div>
  );
}

// --- collision detection (prefer drop slots when dragging from palette) -----------

const workspaceCollision: CollisionDetection = (args) => {
  const activeKind = args.active.data.current?.kind;
  if (activeKind === "palette") {
    const pointer = pointerWithin(args);
    if (pointer.length > 0) {
      const slot = pointer.find((c) => String(c.id).startsWith("slot:"));
      return slot ? [slot] : pointer;
    }
  }
  return closestCenter(args);
};

// --- main builder -----------------------------------------------------------------

type BuilderProps = {
  initial: Site;
  emailVerified: boolean;
  /** The owner's catalog (personal sites): preview content and title pickers. */
  catalog?: Catalog;
};

export function Builder({ initial, emailVerified, catalog = EMPTY_CATALOG }: BuilderProps) {
  const [site, setSite] = useState(initial);
  const { confirm, dialog } = useConfirm();
  const { toast, toasts } = useToast();
  const [pageId, setPageId] = useState(initial.pages[0]?.id ?? "");
  const [blocksByPage, setBlocksByPage] = useState<Record<string, AnyBlock[]>>(() =>
    Object.fromEntries(initial.pages.map((p) => [p.id, p.blocks as unknown as AnyBlock[]])),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [mobilePane, setMobilePane] = useState<"canvas" | "blocks" | "inspector">("canvas");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [cleanPreview, setCleanPreview] = useState(false);
  const [panel, setPanel] = useState<"blocks" | "design">("blocks");
  const [blocksTab, setBlocksTab] = useState<"outline" | "palette">("outline");
  const [pickerState, setPickerState] = useState<{ open: boolean; insertIndex: number | null }>({
    open: false,
    insertIndex: null,
  });
  const [activeDrag, setActiveDrag] = useState<ActiveDrag>(null);

  // Undo / Redo stacks (reset on page switch)
  const [past, setPast] = useState<AnyBlock[][]>([]);
  const [future, setFuture] = useState<AnyBlock[][]>([]);
  const lastEditMeta = useRef<{ blockId: string | null; at: number }>({ blockId: null, at: 0 });

  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [invalidId, setInvalidId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirty = useRef<Set<string>>(new Set());
  const inspectorRef = useRef<HTMLElement>(null);

  const blocks = useMemo(() => blocksByPage[pageId] ?? [], [blocksByPage, pageId]);
  const page = site.pages.find((p) => p.id === pageId) ?? site.pages[0];
  const selected = blocks.find((b) => b.id === selectedId) ?? null;

  const outlineSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const canvasSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  // --- saving -------------------------------------------------------------------

  const blocksByPageRef = useRef(blocksByPage);
  useEffect(() => {
    blocksByPageRef.current = blocksByPage;
  }, [blocksByPage]);

  const flush = useCallback(async (): Promise<boolean> => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const pages = [...dirty.current];
    if (!pages.length) return true;
    for (const id of pages) {
      const list = blocksByPageRef.current[id] ?? [];
      const broken = list.find((b) => validateBlock(b));
      if (broken) {
        setInvalidId(broken.id);
        setSaveState("invalid");
        return false;
      }
    }
    setInvalidId(null);
    setSaveState("saving");
    for (const id of pages) {
      const list = blocksByPageRef.current[id] ?? [];
      const result = await api.put("/api/sites/{site_id}/pages/{page_id}/blocks", {
        path: { site_id: site.id, page_id: id },
        body: {
          blocks: list.map((b) => ({
            id: b.id,
            type: b.type,
            version: b.version,
            hidden: b.hidden,
            settings: b.settings as Record<string, unknown>,
            appearance: b.appearance ?? null,
          })),
        },
      });
      if (!result.ok) {
        setSaveState("error");
        setNotice(siteErrorText(result.error.code));
        return false;
      }
      dirty.current.delete(id);
    }
    const fresh = await api.get("/api/sites/{site_id}", { path: { site_id: site.id } });
    if (fresh.ok) setSite((prev) => ({ ...fresh.data, theme: prev.theme }));
    setSaveState("saved");
    return true;
  }, [site.id]);

  const scheduleSave = useCallback(() => {
    dirty.current.add(pageId);
    setSaveState("pending");
    setNotice(null);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 800);
  }, [pageId, flush]);

  const update = useCallback(
    (next: AnyBlock[], opts?: { coalesceBlockId?: string }) => {
      const prevBlocks = blocksByPageRef.current[pageId] ?? [];
      const now = Date.now();
      const shouldCoalesce =
        Boolean(opts?.coalesceBlockId) &&
        lastEditMeta.current.blockId === opts?.coalesceBlockId &&
        now - lastEditMeta.current.at < 700;

      if (!shouldCoalesce) {
        setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), prevBlocks]);
      }
      lastEditMeta.current = { blockId: opts?.coalesceBlockId ?? null, at: now };
      setFuture([]);
      setBlocksByPage((all) => ({ ...all, [pageId]: next }));
      scheduleSave();
    },
    [pageId, scheduleSave],
  );

  const undo = useCallback(() => {
    setPast((p) => {
      if (!p.length) return p;
      const previous = p[p.length - 1];
      const current = blocksByPageRef.current[pageId] ?? [];
      setFuture((f) => [current, ...f.slice(0, MAX_HISTORY - 1)]);
      setBlocksByPage((all) => ({ ...all, [pageId]: previous }));
      lastEditMeta.current = { blockId: null, at: 0 };
      scheduleSave();
      toast(n.toasts.undone, "info");
      return p.slice(0, -1);
    });
  }, [pageId, scheduleSave, toast]);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (!f.length) return f;
      const [next, ...rest] = f;
      const current = blocksByPageRef.current[pageId] ?? [];
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), current]);
      setBlocksByPage((all) => ({ ...all, [pageId]: next }));
      lastEditMeta.current = { blockId: null, at: 0 };
      scheduleSave();
      toast(n.toasts.redone, "info");
      return rest;
    });
  }, [pageId, scheduleSave, toast]);

  // --- design: style, palette, fonts --------------------------------------------

  const themePatch = useRef<Partial<Theme>>({});
  const themeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveTheme = useCallback(async (): Promise<boolean> => {
    if (themeTimer.current) clearTimeout(themeTimer.current);
    themeTimer.current = null;
    const patch = themePatch.current;
    if (!Object.keys(patch).length) return true;
    themePatch.current = {};
    setSaveState("saving");
    const result = await api.patch("/api/sites/{site_id}", {
      path: { site_id: site.id },
      body: patch,
    });
    if (!result.ok) {
      setSaveState("error");
      setNotice(siteErrorText(result.error.code));
      return false;
    }
    setSite((prev) => ({ ...result.data, theme: prev.theme }));
    setSaveState("saved");
    return true;
  }, [site.id]);

  function changeTheme(patch: Partial<Theme>) {
    const full: Partial<Theme> =
      "accent" in patch || "second" in patch
        ? { accent: site.theme.accent, second: site.theme.second, ...patch }
        : patch;
    setSite((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        ...full,
        ...(full.effects ? { effects: { ...prev.theme.effects, ...full.effects } } : {}),
      },
    }));
    themePatch.current = {
      ...themePatch.current,
      ...full,
      ...(full.effects ? { effects: { ...themePatch.current.effects, ...full.effects } } : {}),
    };
    setSaveState("pending");
    setNotice(null);
    if (themeTimer.current) clearTimeout(themeTimer.current);
    themeTimer.current = setTimeout(() => void saveTheme(), 700);
  }

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current.size || Object.keys(themePatch.current).length) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  // --- keyboard shortcuts (/, Ctrl+Z, Ctrl+Shift+Z, Esc) ------------------------

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (pickerState.open) return;
      const mod = event.ctrlKey || event.metaKey;

      if (mod && event.key.toLowerCase() === "z" && !isEditableElement(event.target)) {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && event.key.toLowerCase() === "y" && !isEditableElement(event.target)) {
        event.preventDefault();
        redo();
        return;
      }
      if (event.key === "/" && !mod && !event.altKey && !isEditableElement(event.target)) {
        event.preventDefault();
        const selIdx = selectedId ? blocks.findIndex((b) => b.id === selectedId) : -1;
        setPickerState({
          open: true,
          insertIndex: selIdx >= 0 ? selIdx + 1 : blocks.length,
        });
        return;
      }
      if (event.key === "Escape" && !isEditableElement(event.target)) {
        if (cleanPreview) {
          setCleanPreview(false);
          return;
        }
        if (selectedId) setSelectedId(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pickerState.open, selectedId, cleanPreview, blocks, undo, redo]);

  // --- block actions ------------------------------------------------------------

  const insertBlockAt = useCallback(
    (type: BlockType, index: number | null = null) => {
      const block = {
        id: newId(),
        type,
        version: 1,
        hidden: false,
        settings: defaultSettings(type, site.title),
      } as AnyBlock;
      const current = blocksByPageRef.current[pageId] ?? [];
      const at = index === null ? current.length : Math.max(0, Math.min(index, current.length));
      const next = [...current.slice(0, at), block, ...current.slice(at)];
      update(next);
      setSelectedId(block.id);
      setPickerState({ open: false, insertIndex: null });
      requestAnimationFrame(() => {
        document
          .querySelector(`[data-canvas-block="${block.id}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    },
    [pageId, site.title, update],
  );

  function duplicateBlock(block: AnyBlock) {
    const idx = blocks.findIndex((b) => b.id === block.id);
    if (idx === -1) return;
    const copy = cloneBlock(block);
    const next = [...blocks.slice(0, idx + 1), copy, ...blocks.slice(idx + 1)];
    update(next);
    setSelectedId(copy.id);
    toast(n.toasts.duplicated.replace("{block}", titleOf(block)));
  }

  function moveBlockBy(blockId: string, delta: -1 | 1) {
    const idx = blocks.findIndex((b) => b.id === blockId);
    const target = idx + delta;
    if (idx === -1 || target < 0 || target >= blocks.length) return;
    update(arrayMove(blocks, idx, target));
  }

  async function removeBlock(block: AnyBlock) {
    const ok = await confirm({
      title: t.removeConfirm.replace("{block}", titleOf(block)),
      text: t.removeConfirmText,
      confirmLabel: ru.dialog.remove,
      danger: true,
    });
    if (!ok) return;
    update(blocks.filter((b) => b.id !== block.id));
    setSelectedId((id) => (id === block.id ? null : id));
    toast(n.toasts.removed.replace("{block}", titleOf(block)), "info");
  }

  async function copyPublicLink() {
    try {
      await navigator.clipboard?.writeText(siteUrl(site.host));
      toast(n.toasts.linkCopied);
    } catch {
      // Ignore clipboard denials in restricted contexts.
    }
  }

  function selectAndScroll(blockId: string) {
    setSelectedId(blockId);
    document
      .querySelector(`[data-canvas-block="${blockId}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // --- drag handlers ------------------------------------------------------------

  function onOutlineDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = blocks.findIndex((b) => b.id === active.id);
    const to = blocks.findIndex((b) => b.id === over.id);
    if (from !== -1 && to !== -1) update(arrayMove(blocks, from, to));
  }

  function onWorkspaceDragStart(event: DragStartEvent) {
    const data = event.active.data.current;
    if (data?.kind === "palette" && data.blockType) {
      setActiveDrag({ kind: "palette", blockType: data.blockType as BlockType });
      return;
    }
    const found = blocks.find((b) => b.id === event.active.id);
    if (found) setActiveDrag({ kind: "canvas-block", block: found });
  }

  function onWorkspaceDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveDrag(null);
    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    // 1. Dragging a new block from the left palette onto the canvas
    if (activeData?.kind === "palette" && activeData.blockType) {
      const type = activeData.blockType as BlockType;
      if (overData?.kind === "slot" && typeof overData.index === "number") {
        insertBlockAt(type, overData.index);
      } else if (overData?.kind === "empty-canvas") {
        insertBlockAt(type, 0);
      } else if (overData?.kind === "canvas-block") {
        const idx = blocks.findIndex((b) => b.id === over.id);
        insertBlockAt(type, idx >= 0 ? idx : blocks.length);
      }
      return;
    }

    // 2. Reordering an existing canvas block
    if (active.id === over.id) return;
    const from = blocks.findIndex((b) => b.id === active.id);
    if (from === -1) return;

    if (overData?.kind === "slot" && typeof overData.index === "number") {
      const targetSlot = overData.index;
      const to = targetSlot > from ? targetSlot - 1 : targetSlot;
      if (from !== to && to >= 0 && to < blocks.length) {
        update(arrayMove(blocks, from, to));
      }
      return;
    }

    const to = blocks.findIndex((b) => b.id === over.id);
    if (to !== -1 && from !== to) {
      update(arrayMove(blocks, from, to));
    }
  }

  // --- publish ------------------------------------------------------------------

  async function publish() {
    if (!(await saveTheme()) || !(await flush())) return;
    const result = await api.post("/api/sites/{site_id}/publish", { path: { site_id: site.id } });
    if (result.ok) {
      setSite(result.data);
      setNotice(null);
      toast(n.toasts.published);
    } else {
      setNotice(siteErrorText(result.error.code));
      toast(siteErrorText(result.error.code), "error");
    }
  }

  // --- derived preview data -----------------------------------------------------

  const content = {
    kind: site.kind,
    title: site.title,
    theme: site.theme,
    seo: { title: site.seo_title, description: site.seo_description },
    pages: site.pages.map((p) => ({
      path: p.path,
      title: p.title,
      blocks: (blocksByPage[p.id] ?? []) as unknown as Record<string, unknown>[],
    })),
  };
  const previewPage = content.pages.find((p) => p.path === page?.path) ?? content.pages[0];
  const stopLinks = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest("a")) event.preventDefault();
  };

  const live = site.status === "published";
  const changes = site.unpublished_changes;
  const statusText =
    saveState === "saving" || saveState === "pending"
      ? t.saving
      : saveState === "error"
        ? t.saveError
        : saveState === "invalid"
          ? t.invalid.replace(
              "{block}",
              titleOf(blocks.find((b) => b.id === invalidId) ?? blocks[0]),
            )
          : t.saved;

  const SelectedEditor = selected
    ? (EDITORS[selected.type] as (p: {
        value: unknown;
        onChange: (v: unknown) => void;
      }) => React.ReactNode)
    : null;
  const selectedError = selected ? validateBlock(selected) : null;
  const isPaletteDrag = activeDrag?.kind === "palette";

  // Keep right inspector scrolled to top whenever a different block is selected.
  useEffect(() => {
    inspectorRef.current?.querySelector("[data-inspector-scroll]")?.scrollTo({ top: 0 });
  }, [selectedId]);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-bg text-ink md:overflow-hidden">
      {dialog}
      {toasts}

      {/* Top Notion-style Workspace Bar */}
      <div className="z-30 flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-line bg-surface/95 px-3 py-2 backdrop-blur-md sm:gap-3 sm:px-4">
        {/* Left: back + title + status */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              if (cleanPreview) {
                setCleanPreview(false);
                setSidebarOpen(true);
              } else {
                setSidebarOpen((v) => !v);
              }
            }}
            aria-pressed={sidebarOpen && !cleanPreview}
            aria-label={n.toggleSidebar}
            title={n.toggleSidebar}
            className={cn(
              "hidden size-8 shrink-0 cursor-pointer place-items-center rounded-sm border transition-colors md:grid",
              sidebarOpen && !cleanPreview
                ? "border-line-2 bg-raised text-ink"
                : "border-line bg-bg text-muted hover:text-ink",
            )}
          >
            <Icon name="panelLeft" size={16} />
          </button>

          <Link
            href={`/app/sites/${site.id}`}
            className="shrink-0 text-xs font-medium text-ink-2 hover:text-ink sm:text-sm"
          >
            ← {t.back}
          </Link>

          <span aria-hidden="true" className="hidden h-4 w-px bg-line sm:inline-block" />

          <div className="flex min-w-0 flex-col">
            <div className="flex items-center gap-2">
              <b className="truncate font-display text-base leading-none font-medium sm:text-lg">
                {site.title}
              </b>
              {site.pages.length > 1 && (
                <select
                  aria-label={t.page}
                  value={pageId}
                  onChange={(e) => {
                    void flush();
                    setPageId(e.target.value);
                    setSelectedId(null);
                    setPast([]);
                    setFuture([]);
                  }}
                  className="h-7 rounded-sm border border-line-2 bg-bg px-2 text-xs text-ink"
                >
                  {site.pages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <span
              className="mt-0.5 text-[11px] tracking-[0.06em] text-muted uppercase"
              role="status"
              aria-live="polite"
            >
              {live ? ru.sites.status.published : t.draft}
              {live && (
                <>
                  {" · "}
                  <b className="font-medium text-ink">
                    {changes > 0 ? t.changes.replace("{n}", String(changes)) : t.noChanges}
                  </b>
                </>
              )}
              {" · "}
              <span
                className={cn(
                  saveState === "invalid" || saveState === "error" ? "text-[#ff6b6b]" : "",
                )}
              >
                {statusText}
              </span>
            </span>
          </div>
        </div>

        {/* Center: device + undo/redo + quick slash insert */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label={t.preview}
            className="flex items-center gap-0.5 rounded-sm border border-line bg-bg p-0.5"
          >
            {(["desktop", "mobile"] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={device === d}
                aria-label={d === "desktop" ? t.desktop : t.mobile}
                title={d === "desktop" ? t.desktop : t.mobile}
                onClick={() => setDevice(d)}
                className={cn(
                  "grid h-7 w-9 cursor-pointer place-items-center rounded-[1px] transition-colors",
                  device === d
                    ? "bg-raised text-accent shadow-[inset_0_0_0_1px_var(--line-2)]"
                    : "text-muted hover:text-ink",
                )}
              >
                <Icon name={d === "desktop" ? "monitor" : "smartphone"} size={15} />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-0.5 rounded-sm border border-line bg-bg p-0.5">
            <button
              type="button"
              disabled={past.length === 0}
              onClick={undo}
              aria-label={n.undo}
              title={n.undo}
              className="grid size-7 cursor-pointer place-items-center rounded-[1px] text-muted transition-colors hover:bg-raised hover:text-ink disabled:cursor-default disabled:opacity-30"
            >
              <Icon name="undo" size={14} />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={redo}
              aria-label={n.redo}
              title={n.redo}
              className="grid size-7 cursor-pointer place-items-center rounded-[1px] text-muted transition-colors hover:bg-raised hover:text-ink disabled:cursor-default disabled:opacity-30"
            >
              <Icon name="redo" size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCleanPreview((v) => !v)}
            aria-pressed={cleanPreview}
            aria-label={cleanPreview ? n.exitCleanPreview : n.cleanPreview}
            title={cleanPreview ? n.exitCleanPreview : n.cleanPreview}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium transition-colors",
              cleanPreview
                ? "border-accent bg-accent/20 text-accent shadow-[0_0_18px_-6px_var(--glow)]"
                : "border-line-2 bg-bg text-ink-2 hover:border-accent hover:text-ink",
            )}
          >
            <Icon name={cleanPreview ? "eyeOff" : "eye"} size={13} />
            <span className="hidden lg:inline">
              {cleanPreview ? n.exitCleanPreview : n.cleanPreview}
            </span>
          </button>

          {!cleanPreview && (
            <button
              type="button"
              onClick={() =>
                setPickerState({
                  open: true,
                  insertIndex: selectedId
                    ? blocks.findIndex((b) => b.id === selectedId) + 1
                    : blocks.length,
                })
              }
              aria-label={n.slashHint}
              title={n.slashHint}
              className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-line-2 bg-bg px-2.5 text-xs font-medium text-ink-2 transition-colors hover:border-accent hover:text-ink sm:inline-flex"
            >
              <Icon name="plus" size={13} className="text-accent" />
              <span>Блок</span>
              <kbd className="rounded-[1px] border border-line bg-surface px-1 font-mono text-[10px] text-muted">
                /
              </kbd>
            </button>
          )}
        </div>

        {/* Right: catalog link + copy link + publish */}
        <div className="flex items-center gap-2 sm:gap-3">
          {site.kind === "personal" && (
            <Link
              href="/app/catalog"
              className="hidden text-xs font-medium text-accent hover:text-ink xl:inline"
            >
              {t.personal.catalogLink}
            </Link>
          )}
          {live && (
            <button
              type="button"
              onClick={() => void copyPublicLink()}
              aria-label={n.copyLink}
              title={`${n.copyLink}: ${site.host}`}
              className="grid size-8 cursor-pointer place-items-center rounded-sm border border-line-2 bg-bg text-muted transition-colors hover:border-accent hover:text-ink"
            >
              <Icon name="copy" size={14} />
            </button>
          )}
          <Button
            size="sm"
            onClick={publish}
            arrow
            disabled={site.status === "suspended" || saveState === "saving"}
          >
            {t.publish}
          </Button>
        </div>
      </div>

      {/* Global error / verification notice */}
      {(notice || (!emailVerified && !live)) && (
        <div className="border-b border-line bg-surface px-4 py-2">
          <FormMessage tone="error">{notice ?? ru.sites.publish.needVerified}</FormMessage>
        </div>
      )}

      {/* Mobile pane tabs (phones only; tablets 768px+ get the multi-pane workspace) */}
      <div className="shrink-0 border-b border-line bg-surface px-3 py-2 md:hidden">
        <Segmented
          label={t.title}
          value={mobilePane}
          onChange={setMobilePane}
          options={[
            { value: "canvas", label: t.preview },
            { value: "blocks", label: t.blocks },
            ...(selected ? [{ value: "inspector" as const, label: titleOf(selected) }] : []),
          ]}
        />
      </div>

      {/* Main 3-Pane Notion Workspace wrapped in unified DnDContext (palette -> canvas & canvas sort) */}
      <DndContext
        sensors={canvasSensors}
        collisionDetection={workspaceCollision}
        onDragStart={onWorkspaceDragStart}
        onDragEnd={onWorkspaceDragEnd}
      >
        <div className="flex min-h-0 flex-1 md:overflow-hidden">
          {/* LEFT SIDEBAR: Structure Outline / Draggable Palette / Site Design (smooth animated collapse) */}
          <aside
            className={cn(
              "flex min-h-0 shrink-0 flex-col overflow-hidden bg-surface transition-[width,opacity,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-full",
              sidebarOpen && !cleanPreview
                ? "w-full border-r border-line opacity-100 md:w-[248px] lg:w-[296px] xl:w-[324px] 2xl:w-[356px]"
                : "pointer-events-none w-0 border-r-0 opacity-0",
              mobilePane !== "blocks" && "max-md:hidden",
            )}
          >
            <div className="flex h-full min-h-0 w-full flex-col md:w-[248px] lg:w-[296px] xl:w-[324px] 2xl:w-[356px]">
              <div className="shrink-0 border-b border-line p-3">
                <Segmented
                  label={t.design.title}
                  value={panel}
                  onChange={setPanel}
                  options={[
                    { value: "blocks", label: t.blocks },
                    { value: "design", label: t.design.open },
                  ]}
                />
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3">
                {panel === "design" ? (
                  <DesignPanel theme={site.theme} onChange={changeTheme} />
                ) : (
                  <div className="flex min-h-0 flex-1 flex-col gap-3">
                    {/* Outline vs Draggable Palette sub-tabs */}
                    <div className="grid grid-cols-2 gap-1 rounded-sm border border-line bg-bg p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setBlocksTab("outline")}
                        className={cn(
                          "cursor-pointer rounded-[1px] py-1.5 font-medium transition-colors",
                          blocksTab === "outline"
                            ? "bg-raised text-ink shadow-[inset_0_0_0_1px_var(--line-2)]"
                            : "text-muted hover:text-ink",
                        )}
                      >
                        {n.outline} ({blocks.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setBlocksTab("palette")}
                        className={cn(
                          "cursor-pointer rounded-[1px] py-1.5 font-medium transition-colors",
                          blocksTab === "palette"
                            ? "bg-raised text-ink shadow-[inset_0_0_0_1px_var(--line-2)]"
                            : "text-muted hover:text-ink",
                        )}
                      >
                        {n.palette}
                      </button>
                    </div>

                    {blocksTab === "palette" ? (
                      <BlockPalette
                        siteKind={site.kind}
                        onAdd={(type) => insertBlockAt(type, blocks.length)}
                      />
                    ) : (
                      <>
                        {blocks.length === 0 && (
                          <p className="rounded-sm border border-dashed border-line p-3 text-xs text-muted">
                            {n.outlineEmpty}
                          </p>
                        )}
                        <DndContext
                          sensors={outlineSensors}
                          collisionDetection={closestCenter}
                          onDragEnd={onOutlineDragEnd}
                        >
                          <SortableContext
                            items={blocks.map((b) => b.id)}
                            strategy={verticalListSortingStrategy}
                          >
                            <ul className="flex flex-col gap-1.5" aria-label={t.blocks}>
                              {blocks.map((block) => (
                                <OutlineRow
                                  key={block.id}
                                  block={block}
                                  selected={block.id === selectedId}
                                  invalid={block.id === invalidId}
                                  onSelect={() => {
                                    if (block.id === selectedId) {
                                      setSelectedId(null);
                                    } else {
                                      selectAndScroll(block.id);
                                      setMobilePane("inspector");
                                    }
                                  }}
                                  onToggle={(visible) =>
                                    update(
                                      blocks.map((b) =>
                                        b.id === block.id ? { ...b, hidden: !visible } : b,
                                      ),
                                    )
                                  }
                                  onRemove={() => void removeBlock(block)}
                                />
                              ))}
                            </ul>
                          </SortableContext>
                        </DndContext>

                        <button
                          type="button"
                          onClick={() => setPickerState({ open: true, insertIndex: blocks.length })}
                          className="mt-1 flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-line-2 text-xs font-medium text-ink-2 transition-colors hover:border-accent hover:bg-raised hover:text-accent"
                        >
                          <Icon name="plus" size={15} />
                          {t.addBlock}
                        </button>

                        {!selected && blocks.length > 0 && (
                          <p className="mt-1 text-xs leading-relaxed text-muted">{t.selectHint}</p>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* CENTER LIVE CANVAS: real WYSIWYG site with Notion handles & drop slots */}
          <div
            onClick={() => setSelectedId(null)}
            className={cn(
              "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-[#040203] [background-image:radial-gradient(rgba(189,18,25,0.16)_1px,transparent_1px)] [background-size:20px_20px] md:h-full",
              mobilePane !== "canvas" && "max-md:hidden",
            )}
          >
            <div
              className={cn(
                "flex min-h-full w-full flex-1 flex-col transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                device === "mobile"
                  ? "items-center justify-start px-3 py-5 sm:py-7"
                  : "p-0 sm:p-4 2xl:p-6",
              )}
            >
              <div
                onClickCapture={stopLinks}
                data-testid="builder-preview"
                className={cn(
                  "mx-auto flex flex-col border bg-bg shadow-[0_24px_90px_rgba(0,0,0,0.95)] transition-[width,max-width,border-radius,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  device === "mobile"
                    ? "w-[390px] max-w-full overflow-hidden rounded-[34px] border-[3px] border-line-2 shadow-[0_32px_100px_rgba(0,0,0,0.96),0_0_0_1px_rgba(189,18,25,0.22)] md:h-[min(812px,calc(100dvh-168px))]"
                    : "min-h-full w-full max-w-[1320px] flex-1 overflow-x-clip rounded-sm border-line-2",
                )}
              >
                {device === "mobile" && (
                  <div
                    data-builder-chrome=""
                    onClick={(e) => e.stopPropagation()}
                    className="flex shrink-0 flex-col items-center gap-1.5 border-b border-line bg-[#070405] px-4 pt-2.5 pb-2"
                  >
                    <span aria-hidden="true" className="h-1 w-14 rounded-full bg-line-2/80" />
                    <div className="flex w-full items-center justify-between gap-2 font-mono text-[10px] text-muted">
                      <span className="truncate text-ink-2">{site.host}</span>
                      <span className="shrink-0 rounded-[1px] border border-line bg-bg px-1.5 py-0.5 text-[9px] text-accent">
                        390px
                      </span>
                    </div>
                  </div>
                )}
                <div
                  className={cn(
                    "flex flex-1 flex-col",
                    device === "mobile" && "min-h-0 overflow-x-clip overflow-y-auto",
                  )}
                >
                  {previewPage && (
                    <PublicSite
                      slug={site.slug}
                      content={content}
                      page={previewPage}
                      catalog={catalog}
                      preview
                      renderBlocks={
                        cleanPreview
                          ? undefined
                          : (pageBlocks, ctx) =>
                              pageBlocks.length === 0 ? (
                                <EmptyCanvasDropzone
                                  siteKind={site.kind}
                                  isPaletteDrag={isPaletteDrag}
                                  onQuickAdd={(type) => insertBlockAt(type, 0)}
                                  onOpenPicker={() =>
                                    setPickerState({ open: true, insertIndex: 0 })
                                  }
                                />
                              ) : (
                                <SortableContext
                                  items={pageBlocks.map((b) => b.id)}
                                  strategy={verticalListSortingStrategy}
                                >
                                  <div className="flex flex-1 flex-col pb-8">
                                    <InsertSlot
                                      index={0}
                                      isPaletteDrag={isPaletteDrag}
                                      onInsert={(idx) =>
                                        setPickerState({ open: true, insertIndex: idx })
                                      }
                                    />
                                    {pageBlocks.map((block, index) => (
                                      <div key={block.id} className="flex flex-col">
                                        <CanvasBlock
                                          block={block}
                                          index={index}
                                          total={pageBlocks.length}
                                          ctx={ctx}
                                          selected={block.id === selectedId}
                                          invalid={block.id === invalidId}
                                          isPaletteDrag={isPaletteDrag}
                                          compact={device === "mobile"}
                                          onSelect={() => setSelectedId(block.id)}
                                          onInsertAfter={() =>
                                            setPickerState({ open: true, insertIndex: index + 1 })
                                          }
                                          onDuplicate={() => duplicateBlock(block)}
                                          onMoveUp={() => moveBlockBy(block.id, -1)}
                                          onMoveDown={() => moveBlockBy(block.id, 1)}
                                          onToggleHidden={() =>
                                            update(
                                              blocks.map((b) =>
                                                b.id === block.id ? { ...b, hidden: !b.hidden } : b,
                                              ),
                                            )
                                          }
                                          onRemove={() => void removeBlock(block)}
                                          onInlinePatch={(patch) =>
                                            update(
                                              blocks.map((b) =>
                                                b.id === block.id
                                                  ? ({
                                                      ...b,
                                                      settings: {
                                                        ...(b.settings as Record<string, unknown>),
                                                        ...patch,
                                                      },
                                                    } as AnyBlock)
                                                  : b,
                                              ),
                                              { coalesceBlockId: block.id },
                                            )
                                          }
                                        />
                                        <InsertSlot
                                          index={index + 1}
                                          isPaletteDrag={isPaletteDrag}
                                          onInsert={(idx) =>
                                            setPickerState({ open: true, insertIndex: idx })
                                          }
                                        />
                                      </div>
                                    ))}

                                    {/* Bottom Notion-style quick append trigger */}
                                    <div
                                      data-builder-chrome=""
                                      className="mx-auto mt-4 flex items-center justify-center px-4"
                                    >
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setPickerState({
                                            open: true,
                                            insertIndex: pageBlocks.length,
                                          });
                                        }}
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-dashed border-line-2 bg-surface/80 px-4 py-2 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-ink"
                                      >
                                        <Icon name="plus" size={14} className="text-accent" />
                                        <span>{n.insertHere}</span>
                                        <kbd className="rounded-[1px] border border-line bg-bg px-1.5 py-0.5 font-mono text-[10px] text-muted">
                                          /
                                        </kbd>
                                      </button>
                                    </div>
                                  </div>
                                </SortableContext>
                              )
                      }
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT CONTEXTUAL INSPECTOR: pinned to right edge, slides in smoothly */}
          {!cleanPreview && selected && SelectedEditor && (
            <section
              ref={inspectorRef}
              aria-label={titleOf(selected)}
              className={cn(
                "animate-inspector-in flex min-h-0 w-full shrink-0 flex-col border-l border-line bg-surface md:h-full md:w-[292px] lg:w-[356px] xl:w-[400px] 2xl:w-[436px]",
                mobilePane !== "inspector" && "max-md:hidden",
              )}
            >
              {/* Sticky Inspector Header */}
              <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="grid size-7 shrink-0 place-items-center rounded-sm border border-line bg-bg text-accent">
                    <Icon name={META[selected.type].icon} size={14} />
                  </span>
                  <h2 className="truncate font-display text-lg font-medium">{titleOf(selected)}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => duplicateBlock(selected)}
                    aria-label={n.duplicate}
                    title={n.duplicate}
                    className="grid size-8 cursor-pointer place-items-center rounded-sm text-muted hover:bg-raised hover:text-ink"
                  >
                    <Icon name="copy" size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label={t.close}
                    title={t.close}
                    onClick={() => {
                      setSelectedId(null);
                      setMobilePane("canvas");
                    }}
                    className="grid size-8 cursor-pointer place-items-center rounded-sm text-muted hover:bg-raised hover:text-ink"
                  >
                    <Icon name="close" size={16} />
                  </button>
                </div>
              </div>

              {/* Quick section jump inside inspector */}
              <div className="flex items-center gap-1 border-b border-line bg-bg/60 px-4 py-1.5 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    inspectorRef.current
                      ?.querySelector("[data-inspector-scroll]")
                      ?.scrollTo({ top: 0, behavior: "smooth" })
                  }
                  className="cursor-pointer rounded-[1px] px-2 py-1 font-medium text-ink-2 hover:bg-raised hover:text-ink"
                >
                  {n.inspectorContent}
                </button>
                <span aria-hidden="true" className="text-muted/50">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() =>
                    inspectorRef.current
                      ?.querySelector("[data-inspector-appearance]")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[1px] px-2 py-1 font-medium text-ink-2 hover:bg-raised hover:text-ink"
                >
                  <Icon name="sliders" size={12} className="text-accent" />
                  {n.inspectorAppearance}
                </button>
              </div>

              {/* Inspector Body (Content + Appearance) */}
              <div
                data-inspector-scroll=""
                className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4"
              >
                {selectedError && (
                  <FormMessage tone="error">
                    {selectedError.issues
                      .slice(0, 3)
                      .map((i) => i.message)
                      .join(" · ")}
                  </FormMessage>
                )}

                <CatalogProvider catalog={catalog}>
                  <SelectedEditor
                    value={selected.settings}
                    onChange={(settings) =>
                      update(
                        blocks.map((b) =>
                          b.id === selected.id ? ({ ...b, settings } as AnyBlock) : b,
                        ),
                        { coalesceBlockId: selected.id },
                      )
                    }
                  />
                </CatalogProvider>

                <div data-inspector-appearance="" className="border-t border-line pt-5">
                  <AppearanceEditor
                    value={selected.appearance}
                    siteFonts={lookFonts(site.theme)}
                    onChange={(appearance) =>
                      update(
                        blocks.map((b) =>
                          b.id === selected.id
                            ? ({ ...b, appearance: cleanAppearance(appearance) } as AnyBlock)
                            : b,
                        ),
                      )
                    }
                  />
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Crisp Blood-Dark Drag Overlay */}
        <DragOverlay dropAnimation={null}>
          {activeDrag && (
            <div className="flex w-64 items-center gap-2.5 rounded-sm border border-accent bg-[#090506]/95 px-3 py-2.5 text-ink shadow-[0_20px_60px_rgba(0,0,0,0.9),0_0_24px_rgba(239,35,43,0.28)]">
              <span className="grid size-7 shrink-0 place-items-center rounded-[1px] border border-accent/50 bg-surface text-accent">
                <Icon
                  name={
                    activeDrag.kind === "palette"
                      ? META[activeDrag.blockType].icon
                      : META[activeDrag.block.type].icon
                  }
                  size={14}
                />
              </span>
              <span className="flex min-w-0 flex-col">
                <b className="truncate text-sm font-medium">
                  {activeDrag.kind === "palette"
                    ? META[activeDrag.blockType].title
                    : titleOf(activeDrag.block)}
                </b>
                <span className="truncate text-xs text-muted">
                  {activeDrag.kind === "palette"
                    ? META[activeDrag.blockType].description
                    : summaryOf(activeDrag.block)}
                </span>
              </span>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {/* Notion-style Searchable Block Picker / Slash Command Modal */}
      <BlockPicker
        open={pickerState.open}
        siteKind={site.kind}
        onPick={(type) => insertBlockAt(type, pickerState.insertIndex)}
        onClose={() => setPickerState({ open: false, insertIndex: null })}
      />
    </div>
  );
}
