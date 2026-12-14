"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

import type { PlaylistLayout } from "@/blocks/schemas";
import { Icon } from "@/components/ui/Icon";
import { ru } from "@/i18n/ru";
import { initials } from "@/lib/catalog/catalog";
import { cn } from "@/lib/cn";

const PLAY_EVENT = "zxc-track-play";

const WAVE_BARS = [
  28, 46, 68, 40, 82, 56, 94, 48, 72, 34, 88, 60, 100, 44, 76, 36, 90, 62, 42, 84, 52, 96, 66, 38,
  78, 50, 92, 40, 70, 30, 86, 58, 98, 46, 74, 38,
] as const;

export type SoundtrackTrack = {
  id: string;
  track: string;
  artist?: string;
  src?: string | null;
  coverUrl?: string | null;
  duration?: string;
  externalUrl?: string | null;
  titleName?: string | null;
  titleHref?: string | null;
};

type RepeatMode = "off" | "all" | "one";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
}

function externalLinkProps(url: string) {
  return /^https?:\/\//i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

function EqBars({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="inline-flex h-4 items-end gap-[2.5px] text-accent">
      {[55, 100, 70, 88].map((pct, idx) => (
        <span
          key={idx}
          className={cn(
            "w-[2.5px] rounded-full bg-current transition-all duration-300",
            active && "animate-pulse",
          )}
          style={{
            height: active ? `${pct}%` : "28%",
            animationDelay: `${idx * 110}ms`,
            animationDuration: "650ms",
          }}
        />
      ))}
    </span>
  );
}

/**
 * Full-featured soundtrack player for both the constructor `playlist` block
 * and the `/zxc` showcase. Supports `deck`, `vinyl`, and `list` layouts.
 */
export function SoundtrackPlayer({
  tracks,
  layout = "deck",
  className,
}: {
  tracks: readonly SoundtrackTrack[];
  layout?: PlaylistLayout;
  className?: string;
}) {
  const instanceId = useId();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const firstPlayable = useMemo(() => {
    const idx = tracks.findIndex((t) => Boolean(t.src));
    return idx >= 0 ? idx : 0;
  }, [tracks]);

  const [activeIndex, setActiveIndex] = useState(firstPlayable);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.82);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const pendingPlayRef = useRef(false);

  const safeIndex = Math.min(activeIndex, Math.max(0, tracks.length - 1));
  const activeTrack = tracks[safeIndex];
  const activeSrc = activeTrack?.src ?? null;
  const playableIndices = useMemo(() => tracks.flatMap((t, i) => (t.src ? [i] : [])), [tracks]);

  // Pause when another player on the page begins playing
  useEffect(() => {
    const onOtherPlay = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail !== instanceId && audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
    };
    window.addEventListener(PLAY_EVENT, onOtherPlay);
    return () => window.removeEventListener(PLAY_EVENT, onOtherPlay);
  }, [instanceId]);

  // Sync audio element volume & mute
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = muted ? 0 : volume;
    el.muted = muted;
  }, [volume, muted]);

  const safePlay = useCallback((el: HTMLAudioElement) => {
    try {
      const result = el.play();
      if (result && typeof result.catch === "function") {
        void result.catch(() => setPlaying(false));
      }
    } catch {
      setPlaying(false);
    }
  }, []);

  // Start playback when track switches after user clicked another track or prev/next
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (!activeSrc) {
      el.pause();
      return;
    }
    if (pendingPlayRef.current) {
      pendingPlayRef.current = false;
      window.dispatchEvent(new CustomEvent<string>(PLAY_EVENT, { detail: instanceId }));
      el.currentTime = 0;
      safePlay(el);
    }
  }, [activeSrc, safeIndex, instanceId, safePlay]);

  const selectTrack = useCallback(
    (index: number, autoPlay: boolean) => {
      const target = tracks[index];
      if (!target) return;
      if (index === safeIndex) {
        const el = audioRef.current;
        if (!el || !target.src) return;
        if (el.paused) {
          window.dispatchEvent(new CustomEvent<string>(PLAY_EVENT, { detail: instanceId }));
          safePlay(el);
        } else if (autoPlay) {
          el.pause();
        }
        return;
      }
      setCurrent(0);
      setDuration(0);
      pendingPlayRef.current = autoPlay && Boolean(target.src);
      if (!target.src) setPlaying(false);
      setActiveIndex(index);
    },
    [tracks, safeIndex, instanceId, safePlay],
  );

  const togglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el || !activeSrc) return;
    if (el.paused) {
      window.dispatchEvent(new CustomEvent<string>(PLAY_EVENT, { detail: instanceId }));
      safePlay(el);
    } else {
      el.pause();
    }
  }, [activeSrc, instanceId, safePlay]);

  const stepTrack = useCallback(
    (dir: 1 | -1) => {
      if (playableIndices.length === 0) return;
      if (shuffle && playableIndices.length > 1) {
        const candidates = playableIndices.filter((i) => i !== safeIndex);
        const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? safeIndex;
        selectTrack(pick, true);
        return;
      }
      const pos = playableIndices.indexOf(safeIndex);
      const nextPos =
        pos === -1 ? 0 : (pos + dir + playableIndices.length) % playableIndices.length;
      selectTrack(playableIndices[nextPos], true);
    },
    [playableIndices, shuffle, safeIndex, selectTrack],
  );

  const handleEnded = useCallback(() => {
    const el = audioRef.current;
    if (repeat === "one" && el) {
      el.currentTime = 0;
      safePlay(el);
      return;
    }
    if (playableIndices.length > 1) {
      const pos = playableIndices.indexOf(safeIndex);
      const isLast = pos === playableIndices.length - 1;
      if (!isLast || repeat === "all" || shuffle) {
        stepTrack(1);
        return;
      }
    } else if (repeat === "all" && el) {
      el.currentTime = 0;
      safePlay(el);
      return;
    }
    setPlaying(false);
    setCurrent(0);
  }, [repeat, playableIndices, safeIndex, shuffle, stepTrack, safePlay]);

  function seek(next: number) {
    const el = audioRef.current;
    if (!el || !Number.isFinite(duration) || duration <= 0) return;
    try {
      el.currentTime = next;
    } catch {
      return;
    }
    setCurrent(next);
  }

  function cycleRepeat() {
    setRepeat((prev) => (prev === "off" ? "all" : prev === "all" ? "one" : "off"));
  }

  if (!tracks.length || !activeTrack) return null;

  const progressRatio = duration > 0 ? Math.min(1, current / duration) : 0;
  const displayDuration = duration > 0 ? formatTime(duration) : activeTrack.duration || "0:00";

  const audioEl = (
    <audio
      ref={audioRef}
      src={activeSrc ?? undefined}
      preload="metadata"
      className="sr-only"
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onEnded={handleEnded}
      onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
      onLoadedMetadata={(e) => {
        if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
      }}
      onDurationChange={(e) => {
        if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
      }}
    />
  );

  // --- Compact list layout ---------------------------------------------------------
  if (layout === "list") {
    return (
      <div className={cn("min-w-0", className)} data-playlist-layout="list">
        {audioEl}
        <ol className="border-t border-line">
          {tracks.map((t, i) => {
            const isCurrent = i === safeIndex;
            const isPlayingRow = isCurrent && playing;
            const canPlay = Boolean(t.src);
            const btnClass =
              "grid size-11 shrink-0 place-items-center rounded-full border transition-[border-color,color,background-color,transform] duration-200 ease-neon";
            return (
              <li
                key={t.id}
                className={cn(
                  "grid grid-cols-[44px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 border-b border-line py-3 @lg:grid-cols-[44px_minmax(0,1fr)_auto]",
                  isCurrent && canPlay && "bg-surface/60 px-2 -mx-2",
                )}
              >
                {canPlay ? (
                  <button
                    type="button"
                    onClick={() => selectTrack(i, true)}
                    aria-label={(isPlayingRow
                      ? ru.catalog.page.pauseTrack
                      : ru.catalog.page.playTrack
                    ).replace("{track}", t.track)}
                    aria-pressed={isPlayingRow}
                    className={cn(
                      btnClass,
                      "cursor-pointer active:scale-95",
                      isPlayingRow
                        ? "border-accent bg-accent text-accent-ink"
                        : "border-line-2 hover:border-accent hover:text-accent",
                    )}
                  >
                    {isPlayingRow ? (
                      <span aria-hidden="true" className="flex gap-0.5">
                        <span className="h-3.5 w-1 rounded-sm bg-current" />
                        <span className="h-3.5 w-1 rounded-sm bg-current" />
                      </span>
                    ) : (
                      <Icon name="play" size={16} className="ml-0.5" />
                    )}
                  </button>
                ) : t.externalUrl ? (
                  <a
                    href={t.externalUrl}
                    {...externalLinkProps(t.externalUrl)}
                    aria-label={ru.catalog.blocks.listen.replace("{track}", t.track)}
                    className={cn(btnClass, "border-line-2 hover:border-accent hover:text-accent")}
                  >
                    <Icon name="play" size={16} className="ml-0.5" />
                  </a>
                ) : (
                  <span className={cn(btnClass, "border-line font-mono text-[13px] text-muted")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                )}

                <span className="min-w-0">
                  <b className="block truncate font-medium text-ink">{t.track}</b>
                  {t.artist && (
                    <span className="block truncate text-sm text-muted">{t.artist}</span>
                  )}
                </span>

                <span className="col-start-2 flex flex-wrap items-center gap-2 @lg:col-start-auto">
                  {t.duration && (
                    <span className="font-mono text-xs text-muted tabular-nums">{t.duration}</span>
                  )}
                  {t.titleName && t.titleHref && (
                    <a
                      href={t.titleHref}
                      className="flex h-8 w-max items-center rounded-full border border-line-2 px-3.5 text-sm text-ink-2 no-underline transition-colors hover:border-accent hover:text-ink"
                    >
                      {t.titleName}
                    </a>
                  )}
                  {canPlay && t.externalUrl && (
                    <a
                      href={t.externalUrl}
                      {...externalLinkProps(t.externalUrl)}
                      aria-label={ru.catalog.blocks.listen.replace("{track}", t.track)}
                      className="grid size-8 place-items-center rounded-full border border-line-2 text-muted transition-colors hover:border-accent hover:text-accent"
                    >
                      <Icon name="external" size={14} />
                    </a>
                  )}
                </span>

                {isCurrent && canPlay && (playing || current > 0) && (
                  <div className="col-span-full mt-1 flex items-center gap-2.5 pl-14 font-mono text-xs text-muted">
                    <span className="w-9 text-right tabular-nums">{formatTime(current)}</span>
                    <div className="relative h-4 flex-1">
                      <span className="absolute top-1/2 right-0 left-0 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-line">
                        <span
                          className="block h-full bg-accent"
                          style={{ width: `${progressRatio * 100}%` }}
                        />
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={duration || 1}
                        step={0.1}
                        value={Math.min(current, duration || 1)}
                        aria-label={`Перемотка: ${t.track}`}
                        onChange={(e) => seek(Number(e.currentTarget.value))}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      />
                    </div>
                    <span className="w-9 tabular-nums">{displayDuration}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  // --- Full Soundtrack Deck / Vinyl layouts ---------------------------------------
  const isVinyl = layout === "vinyl";

  return (
    <div
      data-playlist-layout={layout}
      className={cn(
        "grid grid-cols-1 overflow-hidden rounded-lg border border-line bg-surface shadow-[var(--ui-card-inset)] @4xl:grid-cols-[minmax(0,370px)_minmax(0,1fr)]",
        className,
      )}
    >
      {audioEl}

      {/* Left: Deck / Vinyl player */}
      <div className="flex flex-col justify-between gap-5 border-b border-line bg-bg/40 p-6 @4xl:border-r @4xl:border-b-0 @4xl:p-7">
        {/* Status strip */}
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
            <EqBars active={playing} />
            {playing ? "Сейчас играет" : isVinyl ? "Винил · OST" : "Плеер · OST"}
          </span>
          <span className="font-mono text-xs tracking-[0.1em] text-muted tabular-nums">
            {String(safeIndex + 1).padStart(2, "0")} / {String(tracks.length).padStart(2, "0")}
          </span>
        </div>

        {/* Cover or Spinning Vinyl */}
        {isVinyl ? (
          <div className="relative mx-auto my-1 flex aspect-square w-full max-w-[236px] items-center justify-center">
            <div
              className="relative flex size-full items-center justify-center rounded-full border border-line-2 bg-[radial-gradient(circle_at_center,#1b171b_0_26%,#09080b_27%_34%,#141117_35%_36%,#08070a_37%_48%,#151218_49%_50%,#070609_51%_64%,#16131a_65%_66%,#09080c_67%_100%)] shadow-[0_18px_46px_-14px_rgba(0,0,0,0.85)] animate-spin [animation-duration:8s]"
              style={{ animationPlayState: playing ? "running" : "paused" }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-full bg-[conic-gradient(from_40deg,transparent_0deg,rgba(255,255,255,0.08)_36deg,transparent_80deg,transparent_180deg,rgba(255,255,255,0.06)_215deg,transparent_260deg)]"
              />
              <span className="relative z-10 grid size-[42%] place-items-center overflow-hidden rounded-full border-2 border-accent/70 bg-raised shadow-inner">
                {activeTrack.coverUrl ? (
                  <Image
                    src={activeTrack.coverUrl}
                    alt=""
                    fill
                    sizes="120px"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <span className="font-display text-lg font-medium text-accent">
                    {initials(activeTrack.track)}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className="relative z-10 size-3 rounded-full border border-line-2 bg-bg"
                />
              </span>
            </div>
            {/* Tonearm indicator */}
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-2 right-2 h-24 w-1.5 origin-top rounded-full bg-gradient-to-b from-line-2 via-muted to-accent transition-transform duration-500 ease-neon",
                playing ? "rotate-[24deg]" : "rotate-[6deg] opacity-60",
              )}
            />
          </div>
        ) : (
          <div className="zxc-art-frame relative mx-auto aspect-square w-full max-w-[248px] overflow-hidden rounded-md border border-line bg-raised @4xl:max-w-none">
            {activeTrack.coverUrl ? (
              <Image
                src={activeTrack.coverUrl}
                alt=""
                fill
                sizes="(min-width: 1024px) 320px, 248px"
                unoptimized
                className="object-cover"
              />
            ) : (
              <span className="grid size-full place-items-center bg-[radial-gradient(120%_90%_at_100%_0%,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_65%)] font-display text-5xl font-light text-accent">
                {initials(activeTrack.track)}
              </span>
            )}
            <span className="absolute right-3 bottom-3 z-10 border border-line-2 bg-black/80 px-2.5 py-0.5 font-mono text-[11px] text-accent tabular-nums">
              {displayDuration}
            </span>
          </div>
        )}

        {/* Track info */}
        <div className="min-w-0">
          <h3 className="truncate font-display text-[clamp(1.35rem,2.1cqi,1.85rem)] leading-[1.08] font-medium text-ink">
            {activeTrack.track}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <span className="truncate text-sm text-muted">{activeTrack.artist || "Саундтрек"}</span>
            {activeTrack.titleName && activeTrack.titleHref && (
              <a
                href={activeTrack.titleHref}
                className="inline-flex items-center gap-1 font-mono text-xs text-accent no-underline transition-opacity hover:opacity-80"
              >
                {activeTrack.titleName} ↗
              </a>
            )}
          </div>
        </div>

        {/* Waveform progress scrubber */}
        <div className="flex flex-col gap-1.5">
          <div className="relative h-9 w-full">
            <div aria-hidden="true" className="flex h-full items-center justify-between gap-[3px]">
              {WAVE_BARS.map((heightPct, idx) => {
                const filled = idx / WAVE_BARS.length <= progressRatio && (playing || current > 0);
                return (
                  <span
                    key={idx}
                    className={cn(
                      "min-w-[2px] flex-1 rounded-full transition-colors duration-150",
                      filled ? "bg-accent" : "bg-line-2",
                    )}
                    style={{ height: `${heightPct}%` }}
                  />
                );
              })}
            </div>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              disabled={!activeSrc}
              value={Math.min(current, duration || 1)}
              aria-label={`Позиция трека ${activeTrack.track}`}
              aria-valuetext={`${formatTime(current)} из ${displayDuration}`}
              onChange={(e) => seek(Number(e.currentTarget.value))}
              className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px] text-muted tabular-nums">
            <span>{formatTime(current)}</span>
            <span>{displayDuration}</span>
          </div>
        </div>

        {/* Transport buttons */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShuffle((v) => !v)}
            aria-label="Перемешать треки"
            aria-pressed={shuffle}
            title="Перемешать"
            className={cn(
              "grid size-9 cursor-pointer place-items-center rounded-sm border transition-colors",
              shuffle
                ? "border-accent bg-accent/15 text-accent"
                : "border-transparent text-muted hover:text-ink",
            )}
          >
            <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
              <path
                d="M3 6h3.2c1.2 0 2.2.6 2.9 1.6l2.8 4.8c.7 1 1.7 1.6 2.9 1.6H17m0 0-2.5-2.5M17 14l-2.5 2.5M3 14h3.2c.8 0 1.6-.3 2.2-.9M17 6h-2.2c-1 0-1.9.4-2.5 1.1M17 6l-2.5-2.5M17 6l-2.5 2.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => stepTrack(-1)}
              disabled={playableIndices.length < 2}
              aria-label="Предыдущий трек"
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-line-2 text-ink-2 transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
                <rect x="4" y="4.5" width="2" height="11" rx="0.5" />
                <path d="M15.5 4.8a.6.6 0 0 1 .5.6v9.2a.6.6 0 0 1-.95.48L8.1 10.48a.6.6 0 0 1 0-.96l6.95-4.6a.6.6 0 0 1 .45-.12Z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={togglePlay}
              disabled={!activeSrc}
              aria-label={(playing
                ? ru.catalog.page.pauseTrack
                : ru.catalog.page.playTrack
              ).replace("{track}", activeTrack.track)}
              aria-pressed={playing}
              className="grid size-12 cursor-pointer place-items-center rounded-full bg-accent text-accent-ink shadow-[0_0_24px_-4px_var(--glow)] transition-transform duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {playing ? (
                <span aria-hidden="true" className="flex gap-1">
                  <span className="h-4 w-1.5 rounded-xs bg-current" />
                  <span className="h-4 w-1.5 rounded-xs bg-current" />
                </span>
              ) : (
                <Icon name="play" size={18} className="ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => stepTrack(1)}
              disabled={playableIndices.length < 2}
              aria-label="Следующий трек"
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-line-2 text-ink-2 transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
                <rect x="14" y="4.5" width="2" height="11" rx="0.5" />
                <path d="M4.5 4.8a.6.6 0 0 0-.5.6v9.2a.6.6 0 0 0 .95.48l6.95-4.6a.6.6 0 0 0 0-.96L4.95 4.92a.6.6 0 0 0-.45-.12Z" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={cycleRepeat}
            aria-label={
              repeat === "one"
                ? "Повтор одного трека"
                : repeat === "all"
                  ? "Повтор плейлиста"
                  : "Повтор выключен"
            }
            aria-pressed={repeat !== "off"}
            title={
              repeat === "one"
                ? "Повтор трека"
                : repeat === "all"
                  ? "Повтор плейлиста"
                  : "Без повтора"
            }
            className={cn(
              "relative grid size-9 cursor-pointer place-items-center rounded-sm border transition-colors",
              repeat !== "off"
                ? "border-accent bg-accent/15 text-accent"
                : "border-transparent text-muted hover:text-ink",
            )}
          >
            <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
              <path
                d="M15 4.5 17.5 7 15 9.5M4.5 9.5V8a2 2 0 0 1 2-2h11M5 15.5 2.5 13 5 10.5M15.5 10.5V12a2 2 0 0 1-2 2h-11"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {repeat === "one" && (
              <span className="absolute -top-1 -right-1 grid size-3.5 place-items-center rounded-full bg-accent font-mono text-[9px] font-bold text-accent-ink">
                1
              </span>
            )}
          </button>
        </div>

        {/* Volume + external streaming link */}
        <div className="flex items-center gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Включить звук" : "Выключить звук"}
            aria-pressed={muted}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-sm text-muted transition-colors hover:text-ink"
          >
            <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
              <path
                d="M3.5 8v4h3.2l4.3 3.5V4.5L6.7 8H3.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {muted || volume === 0 ? (
                <path
                  d="m14 8 3.5 4M17.5 8 14 12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M14 7.5a3.5 3.5 0 0 1 0 5M16.2 5.5a6.2 6.2 0 0 1 0 9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={muted ? 0 : volume}
            aria-label="Громкость"
            onChange={(e) => {
              const next = Number(e.currentTarget.value);
              setVolume(next);
              if (next > 0 && muted) setMuted(false);
            }}
            className="h-1 flex-1 cursor-pointer accent-[var(--accent)]"
          />
          {activeTrack.externalUrl && (
            <a
              href={activeTrack.externalUrl}
              {...externalLinkProps(activeTrack.externalUrl)}
              className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] tracking-[0.06em] text-accent uppercase no-underline transition-opacity hover:opacity-80"
            >
              Стриминг ↗
            </a>
          )}
        </div>
      </div>

      {/* Right: Interactive tracklist */}
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">
          <span>Треклист · {tracks.length}</span>
          <span>
            {playableIndices.length > 0 ? "нажмите на трек, чтобы включить" : "только ссылки"}
          </span>
        </div>
        <ol className="flex-1 divide-y divide-line">
          {tracks.map((t, i) => {
            const isCurrent = i === safeIndex;
            const isPlayingRow = isCurrent && playing;
            const canPlay = Boolean(t.src);
            return (
              <li
                key={t.id}
                aria-current={isCurrent ? "true" : undefined}
                className={cn(
                  "group relative flex items-center gap-3.5 px-5 py-3.5 transition-colors",
                  isCurrent
                    ? "bg-raised/75 before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-accent"
                    : "hover:bg-raised/40",
                )}
              >
                <button
                  type="button"
                  onClick={() => selectTrack(i, true)}
                  aria-label={
                    canPlay
                      ? (isPlayingRow
                          ? ru.catalog.page.pauseTrack
                          : ru.catalog.page.playTrack
                        ).replace("{track}", t.track)
                      : `Выбрать трек «${t.track}»`
                  }
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
                >
                  <span className="flex w-7 shrink-0 items-center justify-center font-mono text-xs text-muted">
                    {isPlayingRow ? (
                      <EqBars active />
                    ) : (
                      <span className={cn(isCurrent && "text-accent")}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    )}
                  </span>

                  <span className="zxc-art-frame relative block size-11 shrink-0 overflow-hidden rounded-sm border border-line bg-raised">
                    {t.coverUrl ? (
                      <Image
                        src={t.coverUrl}
                        alt=""
                        fill
                        sizes="44px"
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <span className="grid size-full place-items-center font-display text-xs text-muted">
                        {initials(t.track)}
                      </span>
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <b
                      className={cn(
                        "block truncate text-[15px] font-medium transition-colors",
                        isCurrent ? "text-accent" : "text-ink group-hover:text-accent",
                      )}
                    >
                      {t.track}
                    </b>
                    <span className="block truncate text-[13px] text-muted">
                      {[t.artist, !canPlay && "без аудиофайла"].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-2.5">
                  {t.titleName && t.titleHref && (
                    <a
                      href={t.titleHref}
                      className="hidden h-7 items-center rounded-sm border border-line-2 px-2.5 text-xs text-ink-2 no-underline transition-colors hover:border-accent hover:text-ink @2xl:inline-flex"
                    >
                      {t.titleName}
                    </a>
                  )}
                  {t.duration && (
                    <span className="font-mono text-xs text-muted tabular-nums">{t.duration}</span>
                  )}
                  {t.externalUrl && (
                    <a
                      href={t.externalUrl}
                      {...externalLinkProps(t.externalUrl)}
                      aria-label={ru.catalog.blocks.listen.replace("{track}", t.track)}
                      className="grid size-8 place-items-center rounded-sm border border-line-2 text-muted transition-colors hover:border-accent hover:text-accent"
                    >
                      <Icon name="external" size={14} />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
