import Link from "next/link";

import { SERVICE_DOMAIN } from "@/config/site";
import { ru } from "@/i18n/ru";

import { VCard } from "./VCard";

export function Hero() {
  const t = ru.hero;
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[calc(100svh-76px)] items-center overflow-hidden border-b border-line bg-bg"
    >
      {/* Dual monochrome zxc.guru backdrop illustrations */}
      <img
        src="/zxc/hero-left.png"
        alt=""
        aria-hidden="true"
        className="zxc-hero-art pointer-events-none absolute top-0 left-0 -z-20 h-full w-[54%] object-cover object-center opacity-55 transition-opacity duration-300 max-md:w-[75%] max-md:opacity-45"
      />
      <img
        src="/zxc/hero-right.png"
        alt=""
        aria-hidden="true"
        className="zxc-hero-art pointer-events-none absolute top-0 right-0 -z-20 h-full w-[54%] -scale-x-100 object-cover object-center opacity-60 transition-opacity duration-300 max-md:w-[75%] max-md:opacity-40"
      />
      <div
        aria-hidden="true"
        className="zxc-hero-scrim pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#000_0%,rgb(0_0_0/84%)_38%,rgb(0_0_0/48%)_72%,rgb(0_0_0/70%)_100%)] transition-opacity duration-300 max-md:bg-[linear-gradient(180deg,rgb(0_0_0/50%)_0%,#000_56%,#000_100%)]"
      />

      <div className="wrap relative grid grid-cols-[minmax(0,1fr)] items-center gap-12 py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,480px)] lg:gap-16 lg:py-24">
        <div className="flex flex-col gap-6" data-enter>
          <p className="zxc-blood-display m-0 font-display text-[clamp(1.1rem,1.6vw,1.6rem)] tracking-[0.06em] uppercase">
            1000-7 <span className="ml-3 opacity-80">{SERVICE_DOMAIN}</span>
          </p>
          <span className="zxc-blood-text font-display text-[clamp(0.95rem,1.2vw,1.25rem)] tracking-[0.1em] uppercase">
            {t.label}
          </span>
          <h1
            id="hero-title"
            className="zxc-blood-display font-display text-[clamp(3.1rem,7.2vw,6.8rem)] leading-[0.84] font-light tracking-[-0.025em]"
          >
            {t.titleStart}
            <br />
            <span className="mt-1 inline-block">{t.titleAccent}</span>
          </h1>
          <p className="zxc-blood-text max-w-[30em] font-display text-[clamp(1.2rem,1.75vw,1.75rem)] leading-[1.35] font-light">
            {t.leadStart}{" "}
            <span className="font-mono text-[0.82em] whitespace-nowrap text-accent [-webkit-text-fill-color:var(--accent)]">
              {t.addressPlaceholder}.{SERVICE_DOMAIN}
            </span>
            . {t.leadEnd}
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-3">
            <Link
              href="/app/register"
              className="zxc-btn inline-flex h-12 items-center gap-2.5 px-6 font-display text-lg tracking-[0.08em] uppercase no-underline"
            >
              {t.primary}
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/zxc"
              className="zxc-blood-text zxc-blood-link zxc-rule-bottom inline-flex h-11 items-center gap-2.5 px-1 font-display text-lg tracking-[0.08em] uppercase no-underline transition-transform hover:translate-x-0.5"
            >
              {ru.nav.zxcShowcase}
              <span aria-hidden="true">↗</span>
            </Link>
            <a
              href="#steps"
              className="zxc-blood-text zxc-blood-link inline-flex h-11 items-center gap-2 px-2 font-display text-base tracking-[0.08em] uppercase no-underline opacity-80 hover:opacity-100"
            >
              {t.secondary}
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <div data-enter className="min-w-0">
          <VCard />
        </div>
      </div>

      <p
        aria-hidden="true"
        className="zxc-blood-text pointer-events-none absolute right-5 bottom-6 hidden font-display text-xs tracking-[0.18em] uppercase [writing-mode:vertical-rl] xl:block"
      >
        ZXCRUNET · ПЛАТФОРМА ВИЗИТОК · 1000-7
      </p>
    </section>
  );
}
