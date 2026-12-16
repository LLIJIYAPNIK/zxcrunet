import Link from "next/link";

import { ru } from "@/i18n/ru";

import { SectionHead } from "./SectionHead";

type Side = (typeof ru.sides)["business"] | (typeof ru.sides)["personal"];

function SideCard({
  side,
  image,
  meta,
  href,
  cta,
  secondaryHref,
  secondaryCta,
  offset = false,
}: {
  side: Side;
  image: string;
  meta: string;
  href: string;
  cta: string;
  secondaryHref?: string;
  secondaryCta?: string;
  offset?: boolean;
}) {
  return (
    <article className={`group flex min-w-0 flex-col ${offset ? "md:mt-16" : ""}`}>
      <Link href={href} className="zxc-art-frame block aspect-[1.22] w-full border border-line">
        <img src={image} alt="" className="h-full w-full object-cover" />
      </Link>
      <div className="flex items-center justify-between gap-3 pt-4 font-display text-sm tracking-[0.06em] uppercase">
        <span className="zxc-blood-text">{meta}</span>
        <span className="font-mono text-xs text-accent">{side.address}</span>
      </div>
      <h3 className="mt-3 font-display text-[clamp(2.2rem,4vw,4rem)] leading-[0.95] font-light">
        <Link href={href} className="zxc-blood-display zxc-blood-link">
          {side.title}
        </Link>
      </h3>
      <p className="zxc-blood-text mt-3 max-w-[34em] font-display text-[clamp(1.1rem,1.4vw,1.45rem)] leading-[1.45] font-light">
        {side.text}
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-y-1 border-y border-line py-3 font-display text-[clamp(1rem,1.2vw,1.25rem)] tracking-[0.05em] uppercase">
        {side.blocks.map((block, index) => (
          <span key={block} className="inline-flex items-center">
            <span className="zxc-blood-text">{block}</span>
            {index < side.blocks.length - 1 && (
              <span aria-hidden="true" className="mx-2.5 text-accent/60">
                /
              </span>
            )}
          </span>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link
          href={href}
          className="zxc-blood-text zxc-blood-link inline-flex w-max items-center gap-2.5 font-display text-base tracking-[0.08em] uppercase"
        >
          {cta}
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5"
          >
            ↗
          </span>
        </Link>
        {secondaryHref && secondaryCta && (
          <Link
            href={secondaryHref}
            className="zxc-blood-text zxc-blood-link inline-flex w-max items-center gap-2 font-display text-sm tracking-[0.08em] uppercase opacity-80 hover:opacity-100"
          >
            {secondaryCta}
            <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
    </article>
  );
}

export function Sides() {
  const t = ru.sides;
  return (
    <section id="sides" aria-labelledby="sides-title" className="wrap scroll-mt-20 py-20 lg:py-28">
      <SectionHead id="sides-title" label={t.label} title={t.title} titleMuted={t.titleMuted} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-14 md:grid-cols-2 md:gap-12 lg:gap-16">
        <SideCard
          side={t.business}
          image="/zxc/art-01.jpg"
          meta="01 · Профиль / работа"
          href="/business"
          cta="Смотреть классическую бизнес-визитку"
          secondaryHref="/ui/sample"
          secondaryCta="Неоновый вариант"
        />
        <SideCard
          side={t.personal}
          image="/zxc/art-04.jpg"
          meta="02 · Книги / кино / игры"
          href="/personal"
          cta="Открыть классическую личную"
          secondaryHref="/zxc"
          secondaryCta="В стиле ZXC"
          offset
        />
      </div>
    </section>
  );
}
