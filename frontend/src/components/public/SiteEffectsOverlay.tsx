"use client";

import { useState } from "react";

import { AtmosphereLayer, type ParticleMode } from "@/components/public/AtmosphereLayer";
import { FloatingAudioIsland } from "@/components/public/FloatingAudioIsland";
import type { Schemas } from "@/lib/api/client";

type Effects = Schemas["ThemeEffectsOut"];

/**
 * Client-side atmospheric particles, cursor spotlight, toggle button & Dynamic Island audio player
 * driven by `site.theme.effects`. Keeps PublicSite a Server Component.
 */
export function SiteEffectsOverlay({
  effects,
  accent,
  preview = false,
}: {
  effects?: Effects | null;
  accent?: string;
  preview?: boolean;
}) {
  const [paused, setPaused] = useState(false);

  if (!effects) return null;
  const particles = (effects.particles ?? "none") as ParticleMode;
  const hasVisualFx = particles !== "none" || Boolean(effects.cursor_spotlight);
  const hasMusic = Boolean(effects.music_enabled);

  if (!hasVisualFx && !hasMusic) return null;

  return (
    <>
      {hasVisualFx && (
        <>
          <AtmosphereLayer
            mode={particles}
            spotlight={Boolean(effects.cursor_spotlight)}
            paused={paused}
            contained={preview}
            accentColor={accent}
          />
          {!preview && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/75 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] text-white/90 uppercase backdrop-blur-md transition-colors hover:border-white/35"
            >
              <span
                className="size-2 rounded-full transition-opacity"
                style={{
                  backgroundColor: accent || "var(--accent)",
                  opacity: paused ? 0.25 : 1,
                }}
              />
              {paused ? "Эффекты выкл" : "Эффекты"}
            </button>
          )}
        </>
      )}

      {hasMusic && (
        <FloatingAudioIsland
          prompt={effects.music_prompt || "Включи трек для атмосферы"}
          title={effects.music_title || "Midnight Velvet"}
          artist={effects.music_artist || "ambient edition"}
          audioUrl={effects.music_audio_url}
          accent={effects.music_accent || accent}
          preview={preview}
        />
      )}
    </>
  );
}
