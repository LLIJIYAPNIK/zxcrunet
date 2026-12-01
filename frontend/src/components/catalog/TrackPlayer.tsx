"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { ru } from "@/i18n/ru";
import { cn } from "@/lib/cn";

const PLAY_EVENT = "zxc-track-play";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
}

/**
 * Compact inline audio player for soundtrack & playlist rows.
 * Only one track plays at a time across the page.
 */
export function TrackPlayButton({
  src,
  title,
  size = "md",
}: {
  src: string;
  title: string;
  size?: "sm" | "md";
}) {
  const instanceId = useId();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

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

  function toggle() {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      window.dispatchEvent(new CustomEvent<string>(PLAY_EVENT, { detail: instanceId }));
      void el.play().catch(() => setPlaying(false));
    } else {
      el.pause();
    }
  }

  function seek(next: number) {
    const el = audioRef.current;
    if (!el || !Number.isFinite(duration) || duration <= 0) return;
    el.currentTime = next;
    setCurrent(next);
  }

  const label = (playing ? ru.catalog.page.pauseTrack : ru.catalog.page.playTrack).replace(
    "{track}",
    title,
  );
  const played = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;

  return (
    <div className="contents">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        className="sr-only"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrent(0);
        }}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
        }}
        onDurationChange={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
        }}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-pressed={playing}
        className={cn(
          "grid shrink-0 place-items-center rounded-full border transition-[border-color,color,background-color,transform] duration-200 ease-neon active:scale-95",
          size === "sm" ? "size-9" : "size-11",
          playing
            ? "border-accent bg-accent text-accent-ink"
            : "border-line-2 hover:border-accent hover:text-accent",
        )}
      >
        {playing ? (
          <span aria-hidden="true" className="flex gap-0.5">
            <span className="h-3.5 w-1 rounded-sm bg-current" />
            <span className="h-3.5 w-1 rounded-sm bg-current" />
          </span>
        ) : (
          <Icon name="play" size={size === "sm" ? 14 : 16} className="ml-0.5" />
        )}
      </button>
      {(playing || current > 0) && (
        <div className="col-span-full mt-1 flex items-center gap-2.5 pl-12 text-xs font-mono text-muted">
          <span className="w-9 text-right tabular-nums">{formatTime(current)}</span>
          <div className="relative h-4 flex-1">
            <span className="absolute top-1/2 right-0 left-0 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-line">
              <span className="block h-full bg-accent" style={{ width: `${played}%` }} />
            </span>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={Math.min(current, duration || 1)}
              aria-label={title}
              onChange={(e) => seek(Number(e.currentTarget.value))}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
          <span className="w-9 tabular-nums">{formatTime(duration)}</span>
        </div>
      )}
    </div>
  );
}
