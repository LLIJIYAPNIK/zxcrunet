"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

export type FloatingAudioProps = {
  prompt?: string;
  title?: string;
  artist?: string;
  audioUrl?: string | null;
  accent?: string | null;
  /** Preview mode: positions inside the card instead of fixed to viewport. */
  preview?: boolean;
};

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Floating Apple Dynamic Island atmospheric music player.
 * Plays an uploaded audio file or falls back to a warm Web Audio ambient chord pad.
 */
export function FloatingAudioIsland({
  prompt = "Включи трек для атмосферы",
  title = "Midnight Velvet",
  artist = "ambient edition",
  audioUrl,
  accent,
  preview = false,
}: FloatingAudioProps) {
  const [docked, setDocked] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.72);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<{
    ctx: AudioContext;
    gain: GainNode;
    timer: ReturnType<typeof setInterval> | null;
    step: number;
  } | null>(null);

  const stopSynth = useCallback(() => {
    const s = synthRef.current;
    if (!s) return;
    if (s.timer) clearInterval(s.timer);
    s.timer = null;
    try {
      s.gain.gain.setTargetAtTime(0.0001, s.ctx.currentTime, 0.16);
    } catch {
      // Ignore closed AudioContext.
    }
  }, []);

  const startSynth = useCallback(() => {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!synthRef.current) {
      const ctx = new AC();
      const gain = ctx.createGain();
      gain.gain.value = muted ? 0 : volume * 0.24;
      gain.connect(ctx.destination);
      synthRef.current = { ctx, gain, timer: null, step: 0 };
    }
    const s = synthRef.current;
    if (s.ctx.state === "suspended") void s.ctx.resume();
    s.gain.gain.setTargetAtTime(muted ? 0 : volume * 0.24, s.ctx.currentTime, 0.2);

    const chords = [
      [146.83, 220.0, 261.63, 329.63],
      [116.54, 174.61, 220.0, 293.66],
      [196.0, 233.08, 293.66, 349.23],
      [110.0, 164.81, 220.0, 293.66],
    ];

    const playChord = () => {
      if (!synthRef.current) return;
      const { ctx, gain } = synthRef.current;
      const now = ctx.currentTime;
      const notes = chords[synthRef.current.step % chords.length];
      synthRef.current.step += 1;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(1100, now + 1.8);
      filter.frequency.exponentialRampToValueAtTime(420, now + 5.0);
      filter.connect(gain);

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.2 : 0.1, now + 1.2);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        osc.stop(now + 5.4);
      });
    };

    if (s.timer) clearInterval(s.timer);
    playChord();
    s.timer = setInterval(playChord, 4600);
  }, [muted, volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
    if (synthRef.current) {
      try {
        synthRef.current.gain.gain.setTargetAtTime(
          muted || !playing ? 0.0001 : volume * 0.24,
          synthRef.current.ctx.currentTime,
          0.12,
        );
      } catch {
        // Ignore.
      }
    }
  }, [volume, muted, playing]);

  useEffect(() => {
    return () => {
      stopSynth();
      if (synthRef.current) {
        void synthRef.current.ctx.close().catch(() => {});
        synthRef.current = null;
      }
    };
  }, [stopSynth]);

  const togglePlay = () => {
    if (!docked) setDocked(true);
    if (audioUrl && audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        void audioRef.current
          .play()
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false));
      }
      return;
    }
    if (playing) {
      stopSynth();
      setPlaying(false);
    } else {
      startSynth();
      setPlaying(true);
    }
  };

  const stopAndClose = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    stopSynth();
    setPlaying(false);
    setExpanded(false);
    setDocked(false);
  };

  const restart = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrent(0);
    }
  };

  const color = accent || "var(--accent)";
  const posWrap = preview
    ? "sticky bottom-4 z-40 ml-auto mr-4 mb-4 w-fit"
    : docked
      ? "fixed top-3.5 left-1/2 z-50 -translate-x-1/2"
      : "fixed right-5 bottom-5 z-50";

  return (
    <div className={posWrap}>
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          loop
          preload="metadata"
          className="sr-only"
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        />
      )}

      {!docked ? (
        <button
          type="button"
          onClick={togglePlay}
          className="group flex items-center gap-3 rounded-full border border-white/15 bg-[#0a090f]/90 py-2 pr-4 pl-2.5 text-left text-white shadow-[0_14px_36px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/30"
        >
          <span
            className="grid size-8 place-items-center rounded-full text-[#0b090e] shadow-sm transition-transform group-hover:scale-105"
            style={{ backgroundColor: color }}
          >
            <svg viewBox="0 0 24 24" className="ml-0.5 size-4 fill-current" aria-hidden="true">
              <path d="M8.1 5.65c0-1.02 1.12-1.64 1.98-1.1l9.38 5.85c.81.5.81 1.7 0 2.2l-9.38 5.85c-.86.54-1.98-.08-1.98-1.1V5.65Z" />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-xs font-medium text-white/95">
              {prompt || "Включи трек для атмосферы"}
            </span>
            <span className="font-mono text-[10px] tracking-[0.08em] text-white/60">
              {title || "Midnight Velvet"}
            </span>
          </span>
        </button>
      ) : (
        <div
          role="region"
          aria-label="Атмосферный аудиоплеер"
          onMouseEnter={() => setExpanded(true)}
          onMouseLeave={() => setExpanded(false)}
          className={cn(
            "overflow-hidden border border-white/15 bg-[#09080e]/95 text-white shadow-[0_18px_46px_rgba(0,0,0,0.72)] backdrop-blur-2xl transition-all duration-300",
            expanded ? "w-[min(330px,92vw)] rounded-3xl p-4" : "w-56 rounded-full px-3.5 py-2",
          )}
        >
          {!expanded ? (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className={cn("size-2 shrink-0 rounded-full", playing && "animate-pulse")}
                  style={{ backgroundColor: color }}
                />
                <span className="truncate text-xs font-medium">{title || "Ambient"}</span>
              </span>
              <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <i
                    key={i}
                    className="block w-[2px] origin-bottom rounded-full"
                    style={{
                      height: "100%",
                      backgroundColor: color,
                      animation: playing
                        ? `eq-bar 0.7s ease-in-out ${i * 120}ms infinite`
                        : undefined,
                      transform: playing ? undefined : "scaleY(0.35)",
                    }}
                  />
                ))}
              </span>
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-xl font-mono text-xs font-semibold text-[#09080e]"
                  style={{ backgroundColor: color }}
                >
                  ♪
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{title || "Midnight Velvet"}</div>
                  <div className="truncate font-mono text-[10px] tracking-wider text-white/60">
                    {artist || "ambient edition"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={stopAndClose}
                  aria-label="Остановить и свернуть"
                  className="grid size-7 place-items-center rounded-full bg-white/10 text-xs text-white/80 hover:bg-white/20"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center gap-2 font-mono text-[10px] text-white/65">
                <span>{fmtTime(current)}</span>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.5}
                  value={audioUrl ? current : 50}
                  disabled={!audioUrl}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (audioRef.current) audioRef.current.currentTime = v;
                    setCurrent(v);
                  }}
                  aria-label="Позиция трека"
                  className="h-1 flex-1 cursor-pointer accent-white"
                />
                <span>{audioUrl ? fmtTime(duration) : "LIVE"}</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {audioUrl && (
                    <button
                      type="button"
                      onClick={restart}
                      aria-label="Сначала"
                      className="grid size-8 place-items-center rounded-full bg-white/10 text-xs hover:bg-white/20"
                    >
                      ⏮
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? "Пауза" : "Воспроизвести"}
                    className="grid size-9 place-items-center rounded-full text-sm font-bold text-[#09080e]"
                    style={{ backgroundColor: color }}
                  >
                    {playing ? "❚❚" : "▶"}
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? "Включить звук" : "Выключить звук"}
                    className="grid size-7 place-items-center rounded-full bg-white/10 text-xs hover:bg-white/20"
                  >
                    {muted ? "🔇" : "🔊"}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      setMuted(false);
                      setVolume(Number(e.target.value));
                    }}
                    aria-label="Громкость"
                    className="h-1 w-20 cursor-pointer accent-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
