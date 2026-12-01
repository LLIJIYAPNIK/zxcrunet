"use client";

import Image from "next/image";
import { useRef, useState, type DragEvent } from "react";

import { MediaField, TextField } from "@/blocks/fields";
import { VideoLinkField } from "@/blocks/media-editors";
import type { MediaRef } from "@/blocks/schemas";
import { siteErrorText } from "@/components/sites/errors";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { ru } from "@/i18n/ru";
import { parseResponse } from "@/lib/api/client";
import type { MediaItem } from "@/lib/catalog/catalog";
import { cn } from "@/lib/cn";
import { PROVIDER_NAMES } from "@/lib/embed";

const f = ru.catalog.fields;
const m = ru.builder.media;
const bf = ru.builder.fields;

type UploadResult = { id: string; url: string; width: number | null; height: number | null };

export type MediaDraft = {
  kind: "image" | "video" | "embed";
  media: MediaRef | null;
  embed: MediaItem["embed"];
  poster: MediaRef | null;
  mode: "player" | "loop";
  caption: string;
};

export function toMediaDrafts(items: readonly MediaItem[] | undefined): MediaDraft[] {
  return (items ?? []).map((item) => ({
    kind: item.kind,
    media: (item.media as MediaRef | null) ?? null,
    embed: item.embed ?? null,
    poster: (item.poster as MediaRef | null) ?? null,
    mode: item.mode ?? "player",
    caption: item.caption ?? "",
  }));
}

export function cleanMediaDrafts(items: readonly MediaDraft[]): MediaItem[] {
  const result: MediaItem[] = [];
  for (const item of items) {
    if (item.kind === "image" && item.media) {
      result.push({
        kind: "image",
        media: item.media,
        embed: null,
        poster: null,
        mode: "player",
        caption: item.caption.trim(),
      });
    } else if (item.kind === "video" && item.media) {
      result.push({
        kind: "video",
        media: item.media,
        embed: null,
        poster: item.poster,
        mode: item.mode,
        caption: item.caption.trim(),
      });
    } else if (item.kind === "embed" && item.embed) {
      result.push({
        kind: "embed",
        media: null,
        embed: item.embed,
        poster: null,
        mode: "player",
        caption: item.caption.trim(),
      });
    }
  }
  return result;
}

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm";

/**
 * Multi-file dropzone + embed adder for title galleries and post attachments.
 * Accepts images, animated GIFs, MP4/WebM clips and YouTube/VK/Rutube links.
 */
export function MediaListEditor({
  items,
  max,
  onChange,
}: {
  items: MediaDraft[];
  max: number;
  onChange: (items: MediaDraft[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const remaining = Math.max(0, max - items.length);

  async function uploadFiles(fileList: FileList | File[]) {
    const selected = Array.from(fileList).slice(0, remaining);
    if (!selected.length) return;
    setError(null);
    setProgress({ done: 0, total: selected.length });

    const uploaded: MediaDraft[] = [];
    const errors: string[] = [];

    for (let i = 0; i < selected.length; i += 1) {
      const file = selected[i];
      const isVid = file.type.startsWith("video/") || /\.(mp4|webm)$/i.test(file.name);
      const form = new FormData();
      form.append("file", file);
      form.append("purpose", isVid ? "video" : "image");
      try {
        const response = await fetch("/api/media", {
          method: "POST",
          body: form,
          credentials: "same-origin",
        });
        const result = await parseResponse<UploadResult>(response);
        if (result.ok) {
          const { id, url, width, height } = result.data;
          uploaded.push({
            kind: isVid ? "video" : "image",
            media: { id, url, width, height },
            embed: null,
            poster: null,
            mode: "player",
            caption: "",
          });
        } else {
          errors.push(`${file.name}: ${siteErrorText(result.error.code)}`);
        }
      } catch {
        errors.push(`${file.name}: ${siteErrorText("network")}`);
      }
      setProgress({ done: i + 1, total: selected.length });
    }

    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
    if (uploaded.length) onChange([...items, ...uploaded].slice(0, max));
    if (errors.length) setError(errors.join(" · "));
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (remaining > 0 && event.dataTransfer.files?.length) {
      void uploadFiles(event.dataTransfer.files);
    }
  }

  function move(from: number, to: number) {
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  }

  function update(index: number, next: MediaDraft) {
    onChange(items.map((item, i) => (i === index ? next : item)));
  }

  function remove(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  function addEmbed() {
    if (items.length >= max) return;
    onChange([
      ...items,
      { kind: "embed", media: null, embed: null, poster: null, mode: "player", caption: "" },
    ]);
  }

  return (
    <div className="flex flex-col gap-4">
      {remaining > 0 && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "flex flex-col items-start gap-3 rounded-md border border-dashed p-4 transition-colors sm:flex-row sm:items-center sm:justify-between",
            dragging ? "border-accent bg-raised" : "border-line-2 bg-bg",
          )}
        >
          <div className="flex flex-col gap-1">
            <p className="text-sm text-ink-2">{f.mediaDrop}</p>
            <span className="text-xs text-muted">{f.mediaLimit.replace("{max}", String(max))}</span>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              hidden
              multiple
              accept={ACCEPT}
              onChange={(e) => {
                if (e.target.files?.length) void uploadFiles(e.target.files);
              }}
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={!!progress}
              onClick={() => inputRef.current?.click()}
            >
              <Icon name="plus" size={16} />
              {progress
                ? f.mediaUploading
                    .replace("{done}", String(progress.done))
                    .replace("{total}", String(progress.total))
                : f.mediaPickFiles}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={!!progress}
              onClick={addEmbed}
            >
              <Icon name="play" size={14} />
              {f.mediaAddEmbed}
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-[13px] text-[#ff6b6b]">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <p className="text-sm text-muted">{f.mediaEmpty}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {items.map((item, i) => (
            <li key={i} className="flex flex-col gap-3 rounded-md border border-line bg-bg p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  {item.kind === "image" && item.media ? (
                    <Image
                      src={item.media.url}
                      alt=""
                      width={48}
                      height={48}
                      unoptimized
                      className="size-12 shrink-0 rounded-sm border border-line-2 object-cover"
                    />
                  ) : item.kind === "video" && item.media ? (
                    <video
                      src={item.media.url}
                      muted
                      playsInline
                      preload="metadata"
                      aria-hidden="true"
                      className="size-12 shrink-0 rounded-sm border border-line-2 bg-black object-cover"
                    />
                  ) : (
                    <span className="grid size-12 shrink-0 place-items-center rounded-sm border border-line-2 bg-raised text-accent">
                      <Icon name="play" size={16} />
                    </span>
                  )}
                  <span className="truncate text-sm font-medium">
                    <span className="mr-2 font-mono text-[13px] text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.caption ||
                      (item.kind === "embed"
                        ? item.embed
                          ? PROVIDER_NAMES[item.embed.provider]
                          : m.link
                        : item.kind === "video"
                          ? "Видео"
                          : "Картинка")}
                  </span>
                </div>
                <span className="flex shrink-0 items-center gap-1 text-muted">
                  <button
                    type="button"
                    aria-label={ru.builder.moveUp}
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                    className="grid size-8 place-items-center rounded-sm hover:text-ink disabled:opacity-30"
                  >
                    <Icon name="up" size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label={ru.builder.moveDown}
                    disabled={i === items.length - 1}
                    onClick={() => move(i, i + 1)}
                    className="grid size-8 place-items-center rounded-sm hover:text-ink disabled:opacity-30"
                  >
                    <Icon name="down" size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label={bf.removeItem}
                    onClick={() => remove(i)}
                    className="grid size-8 place-items-center rounded-sm hover:text-[#ffb3b3]"
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </span>
              </div>

              {item.kind === "embed" && (
                <VideoLinkField
                  value={item.embed ?? null}
                  onChange={(embed) => update(i, { ...item, embed })}
                />
              )}

              {item.kind === "video" && (
                <div className="flex flex-col gap-3">
                  <Segmented
                    label={m.mode}
                    value={item.mode}
                    onChange={(mode) => update(i, { ...item, mode })}
                    options={(["player", "loop"] as const).map((mode) => ({
                      value: mode,
                      label: m.modes[mode],
                    }))}
                  />
                  <MediaField
                    label={m.poster}
                    purpose="image"
                    value={item.poster}
                    onChange={(poster) => update(i, { ...item, poster })}
                  />
                </div>
              )}

              <TextField
                label={f.mediaCaption}
                value={item.caption}
                max={80}
                onChange={(caption) => update(i, { ...item, caption })}
              />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
