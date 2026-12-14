"use client";

import { PalettePicker } from "@/components/theme/PalettePicker";
import { useNeon } from "@/components/theme/NeonProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ru } from "@/i18n/ru";

import { SectionHead } from "./SectionHead";

export function PaletteSection() {
  const { choice, palette, setChoice } = useNeon();
  const t = ru.palette;
  const d = ru.demo;
  const tokens = [
    ["--neon", palette.accent],
    ["--neon-2", palette.second],
    ["--bg", palette.bg],
    ["--surface", palette.surface],
    ["--raised", palette.raised],
    ["--on-neon", palette.accentInk],
  ] as const;

  return (
    <section
      id="palette"
      aria-labelledby="palette-title"
      className="wrap grid scroll-mt-20 grid-cols-[minmax(0,1fr)] gap-10 py-20 lg:grid-cols-[minmax(0,1fr)_600px] lg:gap-16 lg:py-28"
    >
      <div className="flex flex-col">
        <SectionHead id="palette-title" label={t.label} title={t.title} />
        <p className="zxc-blood-text -mt-4 mb-8 max-w-[32em] font-display text-[clamp(1.15rem,1.45vw,1.5rem)] leading-[1.45] font-light">
          {t.text}
        </p>
        <PalettePicker value={choice} onChange={setChoice} look="zxc" />
        <p className="zxc-blood-text mt-6 font-display text-base tracking-[0.04em]">{t.tryIt}</p>
      </div>

      <Card className="flex flex-col gap-6 self-start border-line-2 bg-surface">
        <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
          <h3 className="zxc-blood-display font-display text-2xl font-light tracking-[0.02em]">
            {t.tokensLabel}
          </h3>
          <span className="font-mono text-xs text-accent">zxc.tokens</span>
        </div>
        <dl className="grid gap-x-6 sm:grid-cols-2">
          {tokens.map(([name, value]) => (
            <div key={name} className="flex items-center gap-3 border-b border-line py-2.5">
              <span
                aria-hidden="true"
                className="size-6 shrink-0 border border-line-2"
                style={{ background: value }}
              />
              <dt className="flex-1 font-mono text-[13px] text-ink-2">{name}</dt>
              <dd className="font-mono text-[13px] text-muted">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-5 border border-line bg-bg p-5 sm:flex-row sm:items-center">
          <Avatar initials={d.initials} size={72} glow />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <b className="zxc-blood-display font-display text-2xl leading-none font-light">
              {d.name}
            </b>
            <span className="zxc-muted-copy font-display text-base">{d.role}</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <Chip variant="accent">{d.chips[0]}</Chip>
              <Chip variant="accent">{d.chips[1]}</Chip>
              <Chip className="!border-second !text-second">{d.chips[2]}</Chip>
            </div>
          </div>
          <span
            aria-hidden="true"
            className="zxc-btn inline-flex h-10 shrink-0 items-center justify-center px-5 font-display text-sm tracking-[0.08em] uppercase"
          >
            {d.write}
          </span>
        </div>
      </Card>
    </section>
  );
}
