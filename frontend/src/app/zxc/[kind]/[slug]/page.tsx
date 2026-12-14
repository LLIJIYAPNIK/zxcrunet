import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ZxcSpoilers } from "@/components/zxc/ZxcSpoilers";
import { BRAND, SERVICE_DOMAIN } from "@/config/site";
import {
  ZXC_COLLECTION,
  ZXC_KIND_META,
  findZxcById,
  findZxcItem,
  zxcNeighbors,
} from "@/data/zxc-collection";
import { KIND_PATH, formatDate } from "@/lib/catalog/catalog";

type Params = { kind: string; slug: string };

export function generateStaticParams(): Params[] {
  return ZXC_COLLECTION.map((item) => ({
    kind: KIND_PATH[item.kind],
    slug: item.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { kind, slug } = await params;
  const item = findZxcItem(kind, slug);
  if (!item) return { title: "Не найдено" };
  return {
    title: `${item.title} — ZXC архив`,
    description: item.summary,
  };
}

export default function ZxcTitleDetailPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <ZxcTitleDetailContent params={params} />
    </Suspense>
  );
}

async function ZxcTitleDetailContent({ params }: { params: Promise<Params> }) {
  const { kind, slug } = await params;
  const item = findZxcItem(kind, slug);
  if (!item) notFound();

  const meta = ZXC_KIND_META[item.kind];
  const d = item.details;
  const { prev, next } = zxcNeighbors(item);

  const stats: [string, string][] = [
    ["Оценка", item.rating],
    ["Статус", item.status],
    [item.kind === "game" ? "Наиграно" : "Прогресс", item.metric],
    ["Год", item.year],
  ].filter((pair): pair is [string, string] => Boolean(pair[1]));

  return (
    <div
      data-ui-theme="zxc"
      className="zxc-grain-stage min-h-full overflow-x-clip bg-black text-[#d94b52]"
    >
      {/* Top editorial bar with smoky backdrop & blood-crimson breadcrumbs */}
      <header className="zxc-rule-bottom sticky top-0 z-30 bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-[clamp(20px,5vw,96px)] py-4">
          <nav
            aria-label="Навигация"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[clamp(14px,1.2vw,18px)] tracking-[0.06em] uppercase"
          >
            <Link href="/" className="zxc-blood-display zxc-blood-link no-underline">
              {SERVICE_DOMAIN}
            </Link>
            <span aria-hidden="true" className="text-[#962b31]">
              /
            </span>
            <Link href="/zxc" className="zxc-blood-text zxc-blood-link no-underline">
              zxc
            </Link>
            <span aria-hidden="true" className="text-[#962b31]">
              /
            </span>
            <Link href={`/zxc#${meta.id}`} className="zxc-blood-text zxc-blood-link no-underline">
              {meta.label}
            </Link>
            <span aria-hidden="true" className="text-[#962b31]">
              /
            </span>
            <span className="zxc-muted-copy">{item.title}</span>
          </nav>

          <Link
            href={item.sampleHref}
            className="zxc-blood-text zxc-blood-link zxc-rule-bottom pb-0.5 font-display text-sm tracking-[0.1em] uppercase no-underline"
          >
            Вид в конструкторе ↗
          </Link>
        </div>
      </header>

      <main>
        {/* Dramatic monochrome hero */}
        <section className="relative isolate overflow-hidden border-b border-line bg-black">
          <img
            src={item.image}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 -z-20 h-full w-full object-cover object-center opacity-35 grayscale md:w-[62%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#000_0%,#000_32%,rgb(0_0_0/72%)_65%,rgb(0_0_0/35%)_100%)] max-md:bg-[linear-gradient(180deg,rgb(0_0_0/48%)_0%,#000_62%,#000_100%)]"
          />

          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-end gap-10 px-[clamp(20px,5vw,96px)] py-14 md:grid-cols-[minmax(0,1.25fr)_minmax(0,380px)] md:py-24">
            <div data-enter className="flex flex-col gap-5">
              <p className="zxc-blood-text m-0 font-display text-[clamp(14px,1.2vw,20px)] tracking-[0.12em] uppercase">
                {meta.label} · {item.creator}
              </p>
              <h1 className="zxc-blood-display m-0 font-display text-[clamp(44px,7.5vw,124px)] leading-[0.86] font-light tracking-[-0.03em] break-words">
                {item.title}
              </h1>
              <p className="zxc-blood-text max-w-[34em] font-display text-[clamp(1.15rem,1.6vw,1.7rem)] leading-[1.4] font-light">
                {item.summary}
              </p>

              {item.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-y-1 pt-1 font-display text-sm tracking-[0.1em] uppercase">
                  {item.tags.map((tag, idx) => (
                    <span key={tag} className="inline-flex items-center">
                      <span className="zxc-blood-text">{tag}</span>
                      {idx < item.tags.length - 1 && (
                        <span aria-hidden="true" className="mx-2.5 text-accent/55">
                          /
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              )}

              {(item.place || item.favoritePart) && (
                <div className="flex flex-wrap gap-x-8 gap-y-2 pt-2 font-mono text-xs tracking-[0.06em] text-accent/85 uppercase">
                  {item.place && <span>Платформа / формат: {item.place}</span>}
                  {item.favoritePart && <span>Любимое: {item.favoritePart}</span>}
                </div>
              )}
            </div>

            <div className="zxc-art-frame aspect-[4/5] w-full max-w-[360px] border border-line-2 md:justify-self-end">
              <img
                src={item.image}
                alt={`${item.title} — обложка`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* KPI strip */}
          <div className="border-t border-line bg-black/70">
            <dl className="mx-auto grid max-w-[1440px] grid-cols-2 divide-line px-[clamp(20px,5vw,96px)] sm:grid-cols-4 sm:divide-x">
              {stats.map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1.5 py-5 pr-4 sm:px-6 sm:first:pl-0">
                  <dt className="font-mono text-[11px] tracking-[0.14em] text-accent/75 uppercase">
                    {label}
                  </dt>
                  <dd className="zxc-blood-display m-0 font-display text-[clamp(1.6rem,2.4vw,2.3rem)] leading-none font-light">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Author essay + Criteria */}
        <section className="mx-auto max-w-[1440px] px-[clamp(20px,5vw,96px)] py-16 md:py-24">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
            <div>
              <p className="zxc-blood-text mb-3 font-display text-sm tracking-[0.12em] uppercase">
                Отзыв автора · LLIJIYAPNIK
              </p>
              <h2 className="zxc-blood-display mb-8 font-display text-[clamp(2.4rem,4.4vw,4.2rem)] leading-[0.88] font-light">
                Заметки и впечатления
              </h2>
              <div className="zxc-body-copy flex flex-col gap-5 text-[20px] leading-[1.72]">
                {item.essay.map((paragraph, idx) => (
                  <p key={idx} className="m-0">
                    {paragraph}
                  </p>
                ))}
              </div>

              {item.posts.length > 0 && (
                <div className="mt-12 flex flex-col gap-5 border-t border-line pt-10">
                  <p className="zxc-blood-text m-0 font-display text-sm tracking-[0.12em] uppercase">
                    Посты в ленте об этом тайтле
                  </p>
                  {item.posts.map((post) => (
                    <article key={post.id} className="border border-line-2 bg-[#070304] p-6">
                      <p className="mb-2 font-mono text-xs tracking-[0.1em] text-[#962b31] uppercase">
                        {post.kind === "review" ? "Рецензия" : "Заметка"} ·{" "}
                        {formatDate(post.published_on)}
                      </p>
                      <h3 className="zxc-blood-display m-0 font-display text-[clamp(1.6rem,2.4vw,2.4rem)] leading-[1.02] font-light">
                        {post.heading}
                      </h3>
                      <p className="zxc-body-copy mt-3 text-[19px] leading-[1.68]">{post.body}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Criteria & Extras */}
            <div className="flex flex-col gap-10">
              {d.criteria.length > 0 && (
                <div className="border border-line bg-[#060304] p-6 sm:p-8">
                  <p className="zxc-blood-text mb-2 font-display text-sm tracking-[0.12em] uppercase">
                    Разбор по пунктам
                  </p>
                  <h2 className="zxc-blood-display mb-6 font-display text-[clamp(2rem,3vw,3rem)] leading-[0.9] font-light">
                    Оценка по критериям
                  </h2>
                  <div className="flex flex-col gap-5">
                    {d.criteria.map((cr) => (
                      <div key={cr.name} className="flex flex-col gap-2">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="font-display text-lg tracking-[0.04em] text-[#d94b52] uppercase">
                            {cr.name}
                          </span>
                          <span className="font-mono text-sm text-[#e3242b]">{cr.score} / 10</span>
                        </div>
                        <div className="grid grid-cols-10 gap-1" aria-hidden="true">
                          {Array.from({ length: 10 }, (_, i) => (
                            <span
                              key={i}
                              className={
                                i < cr.score
                                  ? "h-2 bg-accent shadow-[0_0_8px_var(--glow)]"
                                  : "h-2 border border-line bg-black"
                              }
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {d.extras.length > 0 && (
                <div className="border border-line bg-[#060304] p-6 sm:p-8">
                  <p className="zxc-blood-text mb-2 font-display text-sm tracking-[0.12em] uppercase">
                    Дополнения / спешлы
                  </p>
                  <ul className="m-0 flex list-none flex-col gap-3 p-0">
                    {d.extras.map((ex) => (
                      <li
                        key={ex.name}
                        className="flex items-center justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0"
                      >
                        <span className="font-display text-xl text-[#d94b52]">{ex.name}</span>
                        <span className="font-mono text-xs text-[#962b31] uppercase">
                          {ex.done ? "Пройдено" : "В планах"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Plot & Spoilers */}
        {d.plot.length > 0 && (
          <section className="border-t border-line">
            <div className="mx-auto max-w-[1440px] px-[clamp(20px,5vw,96px)] py-16 md:py-20">
              <ZxcSpoilers sections={d.plot} />
            </div>
          </section>
        )}

        {/* Characters & Bosses */}
        {(d.characters.length > 0 || d.bosses.length > 0) && (
          <section className="border-t border-line">
            <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-14 px-[clamp(20px,5vw,96px)] py-16 lg:grid-cols-2 lg:gap-16 md:py-20">
              {d.characters.length > 0 && (
                <div>
                  <p className="zxc-blood-text mb-2 font-display text-sm tracking-[0.12em] uppercase">
                    Действующие лица
                  </p>
                  <h2 className="zxc-blood-display mb-8 font-display text-[clamp(2.2rem,3.6vw,3.4rem)] leading-[0.9] font-light">
                    Персонажи
                  </h2>
                  <ul className="m-0 flex list-none flex-col border-t border-line p-0">
                    {d.characters.map((ch) => (
                      <li
                        key={ch.name}
                        className="flex items-start justify-between gap-4 border-b border-line py-4"
                      >
                        <div>
                          <b className="zxc-blood-display block font-display text-2xl leading-tight font-light">
                            {ch.name}
                          </b>
                          {ch.role && (
                            <span className="zxc-body-copy mt-1 block text-[17px] opacity-90">
                              {ch.role}
                            </span>
                          )}
                        </div>
                        {ch.favorite && (
                          <span className="shrink-0 border border-accent px-2.5 py-0.5 font-mono text-[11px] text-accent uppercase">
                            любимый
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {d.bosses.length > 0 && (
                <div>
                  <p className="zxc-blood-text mb-2 font-display text-sm tracking-[0.12em] uppercase">
                    Испытания и дуэли
                  </p>
                  <h2 className="zxc-blood-display mb-8 font-display text-[clamp(2.2rem,3.6vw,3.4rem)] leading-[0.9] font-light">
                    Боссы
                  </h2>
                  <ul className="m-0 flex list-none flex-col border-t border-line p-0">
                    {d.bosses.map((boss) => (
                      <li
                        key={boss.name}
                        className="flex items-start justify-between gap-4 border-b border-line py-4"
                      >
                        <div>
                          <b className="zxc-blood-display block font-display text-2xl leading-tight font-light">
                            {boss.name}
                          </b>
                          {boss.note && (
                            <span className="zxc-body-copy mt-1 block text-[17px] opacity-90">
                              {boss.note}
                            </span>
                          )}
                        </div>
                        <span
                          className={
                            boss.defeated
                              ? "shrink-0 border border-accent/70 bg-accent/15 px-2.5 py-0.5 font-mono text-[11px] text-accent uppercase"
                              : "shrink-0 border border-line-2 px-2.5 py-0.5 font-mono text-[11px] text-[#962b31] uppercase"
                          }
                        >
                          {boss.defeated ? "побеждён" : "в процессе"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Soundtrack & Related titles */}
        {(d.tracks.length > 0 || d.related.length > 0) && (
          <section className="border-t border-line">
            <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-14 px-[clamp(20px,5vw,96px)] py-16 lg:grid-cols-2 lg:gap-16 md:py-20">
              {d.tracks.length > 0 && (
                <div>
                  <p className="zxc-blood-text mb-2 font-display text-sm tracking-[0.12em] uppercase">
                    Звук и атмосфера
                  </p>
                  <h2 className="zxc-blood-display mb-8 font-display text-[clamp(2.2rem,3.6vw,3.4rem)] leading-[0.9] font-light">
                    Саундтрек
                  </h2>
                  <ol className="m-0 list-none border-t border-line p-0">
                    {d.tracks.map((tr, i) => (
                      <li
                        key={tr.title}
                        className="grid grid-cols-[36px_minmax(0,1fr)_auto] items-baseline gap-4 border-b border-line py-4"
                      >
                        <span className="font-mono text-xs text-accent">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <b className="zxc-blood-display block font-display text-xl leading-tight font-light">
                            {tr.title}
                          </b>
                          {tr.artist && (
                            <span className="zxc-body-copy block text-[17px] opacity-85">
                              {tr.artist}
                            </span>
                          )}
                        </div>
                        {tr.part && (
                          <span className="font-mono text-xs text-accent/75 uppercase">
                            {tr.part}
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {d.related.length > 0 && (
                <div>
                  <p className="zxc-blood-text mb-2 font-display text-sm tracking-[0.12em] uppercase">
                    Перейти дальше
                  </p>
                  <h2 className="zxc-blood-display mb-8 font-display text-[clamp(2.2rem,3.6vw,3.4rem)] leading-[0.9] font-light">
                    Связанные тайтлы
                  </h2>
                  <div className="flex flex-col gap-4">
                    {d.related.map((rel, i) => {
                      const target = findZxcById(rel.title_id);
                      if (!target) return null;
                      return (
                        <Link
                          key={i}
                          href={target.href}
                          className="group flex items-center gap-4 border border-line bg-[#060304] p-4 no-underline transition-colors hover:border-accent"
                        >
                          <div className="zxc-art-frame h-20 w-16 shrink-0 border border-line">
                            <img src={target.image} alt="" className="h-full w-full object-cover" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="font-mono text-[11px] text-accent/80 uppercase">
                              {ZXC_KIND_META[target.kind].label} · {target.rating}
                            </span>
                            <b className="zxc-blood-display mt-0.5 block font-display text-2xl leading-tight font-light">
                              {target.title}
                            </b>
                            {rel.note && (
                              <span className="zxc-body-copy mt-1 block text-[17px] opacity-90">
                                {rel.note}
                              </span>
                            )}
                          </div>
                          <span
                            aria-hidden="true"
                            className="zxc-blood-text shrink-0 font-display text-xl transition-transform group-hover:translate-x-1"
                          >
                            ↗
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Prev / All / Next navigation */}
        <nav aria-label="Соседние тайтлы" className="border-t border-line-2 bg-black">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-[clamp(20px,5vw,96px)] py-10 sm:grid-cols-3 sm:items-center">
            <Link href={prev.href} className="group flex flex-col gap-1 no-underline">
              <span className="font-mono text-xs text-accent/75 uppercase">← Предыдущий</span>
              <span className="zxc-blood-display zxc-blood-link font-display text-2xl font-light">
                {prev.title}
              </span>
            </Link>

            <Link
              href={`/zxc#${meta.id}`}
              className="zxc-blood-text zxc-blood-link zxc-rule-bottom w-max pb-1 font-display text-base tracking-[0.1em] uppercase no-underline sm:justify-self-center"
            >
              Назад к полке «{meta.label}»
            </Link>

            <Link
              href={next.href}
              className="group flex flex-col gap-1 no-underline sm:items-end sm:text-right"
            >
              <span className="font-mono text-xs text-accent/75 uppercase">Следующий →</span>
              <span className="zxc-blood-display zxc-blood-link font-display text-2xl font-light">
                {next.title}
              </span>
            </Link>
          </div>
        </nav>
      </main>

      <footer className="border-t border-line bg-black">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-[clamp(20px,5vw,96px)] py-7 font-display text-sm tracking-[0.08em] uppercase">
          <Link href="/" className="zxc-blood-text zxc-blood-link no-underline">
            {BRAND} · {SERVICE_DOMAIN}
          </Link>
          <Link href="/zxc" className="zxc-blood-text zxc-blood-link no-underline">
            Все полки zxc
          </Link>
        </div>
      </footer>
    </div>
  );
}
