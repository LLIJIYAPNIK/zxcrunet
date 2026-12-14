import type { Metadata } from "next";
import Link from "next/link";

import { ZxcMediaShowcase } from "@/components/zxc/ZxcMediaShowcase";
import { BRAND, SERVICE_DOMAIN } from "@/config/site";

export const metadata: Metadata = {
  title: `ZXC — Игры, аниме, фильмы и сериалы`,
  description:
    "Страница в стиле zxc.guru на платформе zxcrunet: Dark Souls III, Cyberpunk 2077, Dota 2, любимые аниме, фильмы и сериалы.",
};

const NAV_LINKS = [
  { href: "#games", label: "Игры" },
  { href: "#anime", label: "Аниме" },
  { href: "#films", label: "Фильмы" },
  { href: "#series", label: "Сериалы" },
  { href: "#soundtrack", label: "Музыка" },
  { href: "#posts", label: "Рецензии" },
  { href: "#contact", label: "Контакты" },
] as const;

const DIRECTIONS = ["Игры", "Аниме", "Фильмы", "Сериалы", "1000-7"] as const;

export default function ZxcPage() {
  return (
    <div
      data-ui-theme="zxc"
      className="zxc-grain-stage min-h-full overflow-x-clip bg-black font-display font-light text-[#bd1219]"
    >
      {/* Header like zxc.guru — smoky fade over hero, zero boxy chrome */}
      <header className="absolute top-0 left-0 z-30 flex w-full items-center justify-between gap-4 bg-[linear-gradient(180deg,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.42)_68%,transparent_100%)] px-[clamp(22px,6.25vw,120px)] py-7">
        <Link
          href="/"
          aria-label={`${BRAND} — на главную`}
          className="zxc-blood-display zxc-blood-link font-display text-[clamp(22px,2.2vw,40px)] leading-none tracking-[0.04em] uppercase no-underline"
        >
          {SERVICE_DOMAIN}
        </Link>
        <nav
          aria-label="Разделы страницы"
          className="hidden items-center gap-[clamp(18px,2.6vw,44px)] md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="zxc-blood-text zxc-blood-link font-display text-[clamp(15px,1.2vw,21px)] tracking-[0.08em] uppercase no-underline"
            >
              {link.label}
            </a>
          ))}
          <span aria-hidden="true" className="font-display text-sm text-[#962b31]/75">
            /
          </span>
          <Link
            href="/ui/sample/zxc"
            className="zxc-blood-text zxc-blood-link zxc-rule-bottom pb-0.5 font-display text-[clamp(14px,1.1vw,18px)] tracking-[0.08em] uppercase no-underline"
          >
            В конструкторе ↗
          </Link>
        </nav>
      </header>

      <main>
        {/* Hero — exact zxc.guru dual-art monochrome composition */}
        <section
          id="top"
          aria-labelledby="zxc-hero-title"
          className="relative isolate grid min-h-[max(690px,min(100svh,1140px))] grid-cols-1 overflow-hidden bg-black md:grid-cols-2"
        >
          <img
            src="/zxc/hero-left.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-[-6%] -z-20 h-full w-[56%] object-cover object-center max-md:top-[8%] max-md:left-[-20%] max-md:h-auto max-md:w-[82vw] max-md:aspect-square max-md:object-contain"
          />
          <img
            src="/zxc/hero-right.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-[-6%] -z-20 h-full w-[56%] -scale-x-100 object-cover object-center max-md:top-[12%] max-md:right-[-20%] max-md:h-auto max-md:w-[82vw] max-md:aspect-square max-md:object-contain"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#000_0%,rgb(0_0_0/78%)_36%,rgb(0_0_0/14%)_76%,rgb(0_0_0/36%)_100%)] max-md:bg-[linear-gradient(180deg,rgb(0_0_0/40%)_0%,#000_58%,#000_100%)]"
          />

          <p className="zxc-blood-display pointer-events-none absolute top-[15%] left-[clamp(22px,6.25vw,120px)] m-0 font-display text-[clamp(20px,2.2vw,40px)] tracking-[0.04em]">
            0/13/0 <span className="ml-3">SF MID</span>
          </p>

          <div
            data-enter
            className="col-span-1 flex flex-col self-end px-[clamp(22px,6.25vw,120px)] pb-[14%] md:self-center md:pt-[14%] md:pr-0 md:pb-0"
          >
            <p className="zxc-blood-text mb-5 font-display text-[clamp(14px,1.2vw,22px)] tracking-[0.1em] uppercase">
              Игры · Аниме · Фильмы · Сериалы
            </p>
            <h1
              id="zxc-hero-title"
              className="zxc-blood-display m-0 font-display text-[clamp(56px,9vw,172px)] leading-[0.82] font-light tracking-[-0.025em]"
            >
              Александр <br />
              <span className="mt-[0.14em] inline-block">Кулебякин</span>
            </h1>
            <p className="zxc-blood-text mt-[clamp(22px,2.8vw,50px)] font-display text-[clamp(19px,2.2vw,40px)]">
              LLIJIYAPNIK <span className="px-2">/</span> ZXC Медиа-архив
            </p>
            <div className="mt-[clamp(30px,4.2vw,76px)] flex flex-wrap items-center gap-8">
              <a
                href="#games"
                className="zxc-blood-text zxc-blood-link group inline-flex items-center gap-4 font-display text-[clamp(16px,1.35vw,25px)] tracking-[0.06em] uppercase no-underline"
              >
                Открыть полки
                <span aria-hidden="true" className="transition-transform group-hover:translate-y-1">
                  ↓
                </span>
              </a>
              <Link
                href="/ui/sample/zxc"
                className="zxc-blood-text zxc-blood-link zxc-rule-bottom inline-flex items-center gap-2.5 pb-1 font-display text-[clamp(15px,1.2vw,21px)] tracking-[0.06em] uppercase no-underline"
              >
                Визитка в конструкторе <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          <p
            aria-hidden="true"
            className="zxc-blood-text pointer-events-none absolute right-[4%] bottom-[6%] m-0 font-display text-[clamp(12px,1vw,18px)] tracking-[0.14em] uppercase [writing-mode:vertical-rl]"
          >
            МАСТЕР СВОЕГО ПИТОНА
          </p>
        </section>

        {/* About section — exact zxc.guru editorial layout */}
        <section
          id="about"
          aria-labelledby="zxc-about-title"
          className="mx-auto grid max-w-[1680px] grid-cols-1 items-start gap-y-10 px-[clamp(22px,6.25vw,120px)] py-[clamp(80px,11vw,200px)] md:grid-cols-2 md:gap-x-[8%] md:gap-y-12"
        >
          <div className="relative z-10 md:col-start-1 md:row-start-1">
            <p className="zxc-blood-text mb-4 font-display text-[clamp(15px,1.2vw,22px)] tracking-[0.1em] uppercase">
              1000-7
            </p>
            <h2
              id="zxc-about-title"
              className="zxc-blood-display m-0 font-display text-[clamp(56px,8.5vw,160px)] leading-[0.86] font-light tracking-[-0.03em]"
            >
              Я люблю
              <br />
              DxD
            </h2>
          </div>

          <div className="relative h-[110vw] max-h-[620px] overflow-hidden md:col-start-2 md:row-span-2 md:row-start-1 md:mt-[4%] md:h-[50vw] md:max-h-[860px] md:min-h-[560px]">
            <img
              src="/zxc/about-art.png"
              alt="Чёрно-белая иллюстрация героини"
              className="h-full w-full object-cover object-[center_27%] opacity-90"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,#000_0%,transparent_36%),linear-gradient(90deg,#000_0%,transparent_30%)]"
            />
            <span className="zxc-blood-display absolute right-[5%] bottom-[5%] z-10 font-display text-[clamp(19px,2vw,34px)] tracking-[0.08em]">
              моя вайфу
            </span>
          </div>

          <div className="max-w-[640px] md:col-start-1 md:row-start-2 md:pt-8">
            <p className="zxc-blood-display mb-7 font-display text-[clamp(28px,3.2vw,58px)] leading-[1.08] font-light">
              Собираю полки,
              <br />
              потому что пересматривал любимое аниме 7 раз.
            </p>
            <p className="zxc-blood-text mb-5 font-display text-[clamp(18px,1.5vw,27px)] leading-[1.5]">
              Здесь всё, что остаётся со мной после кода: Dark Souls III до платины, ночной
              Найт-Сити в Cyberpunk 2077, бесконечные катки в Dota 2, мрачные аниме, фильмы в духе
              нео-нуар и сериалы без проходных серий.
            </p>
            <p className="zxc-blood-display mt-10 font-display text-[clamp(22px,2.4vw,42px)] leading-[1.28] font-light uppercase">
              «Как дотер не состоялся,
              <br />
              зато коллекцию собрал»
            </p>
          </div>

          <div
            aria-label="Разделы архива"
            className="col-span-full border-y border-[rgb(189_18_25/48%)] py-5 font-display text-[clamp(19px,2.1vw,38px)] leading-[1.35] tracking-[0.05em] uppercase"
          >
            {DIRECTIONS.map((dir, index) => (
              <span key={dir} className="inline-flex items-center">
                <span className="zxc-blood-text">{dir}</span>
                {index < DIRECTIONS.length - 1 && (
                  <span aria-hidden="true" className="mx-[0.5em] text-[#bd1219]/70">
                    /
                  </span>
                )}
              </span>
            ))}
          </div>
        </section>

        {/* Interactive shelves: Games (Dark Souls III, Cyberpunk 2077, Dota 2), Anime, Films, Series */}
        <ZxcMediaShowcase />

        {/* Closing Contact section — exact zxc.guru aesthetic */}
        <section
          id="contact"
          aria-labelledby="zxc-contact-title"
          className="relative isolate flex min-h-[min(100svh,1100px)] flex-col justify-center overflow-hidden border-t border-line px-[clamp(22px,6.25vw,120px)] pt-[clamp(100px,12vw,160px)] pb-10"
        >
          <img
            src="/zxc/about-art.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-[-7%] -z-20 h-full w-[54%] object-cover object-[50%_25%] opacity-80 max-md:top-auto max-md:right-[-20%] max-md:bottom-0 max-md:h-[74%] max-md:w-[86%] max-md:opacity-65"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#000_15%,rgb(0_0_0/72%)_49%,rgb(0_0_0/18%)_100%)] max-md:bg-[linear-gradient(180deg,#000_8%,rgb(0_0_0/72%)_45%,rgb(0_0_0/20%)_100%)]"
          />

          <div className="relative z-10">
            <p className="zxc-blood-text mb-5 font-display text-[clamp(15px,1.2vw,22px)] tracking-[0.1em] uppercase">
              Я абсолют
            </p>
            <h2
              id="zxc-contact-title"
              className="zxc-blood-display m-0 font-display text-[clamp(64px,10.5vw,196px)] leading-[0.86] font-light tracking-[-0.03em]"
            >
              1000-7 гуль
              <br />
              дединсайд?
            </h2>

            <div className="mt-[clamp(44px,7vw,120px)] flex flex-col gap-7">
              <a
                href="https://github.com/LLIJIYAPNIK"
                target="_blank"
                rel="noreferrer"
                className="zxc-rule-bottom group flex w-max max-w-full flex-wrap items-baseline gap-x-6 gap-y-2 pb-2.5 font-display text-[clamp(19px,2vw,36px)] no-underline"
              >
                <span className="zxc-blood-text zxc-blood-link">GitHub</span>
                <span className="zxc-blood-text zxc-blood-link uppercase">
                  github.com/LLIJIYAPNIK
                </span>
                <span
                  aria-hidden="true"
                  className="zxc-blood-text transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                >
                  ↗
                </span>
              </a>
              <a
                href="https://t.me/takahashi_ryosuki"
                target="_blank"
                rel="noreferrer"
                className="zxc-rule-bottom group flex w-max max-w-full flex-wrap items-baseline gap-x-6 gap-y-2 pb-2.5 font-display text-[clamp(19px,2vw,36px)] no-underline"
              >
                <span className="zxc-blood-text zxc-blood-link">Telegram</span>
                <span className="zxc-blood-text zxc-blood-link uppercase">
                  t.me/takahashi_ryosuki
                </span>
                <span
                  aria-hidden="true"
                  className="zxc-blood-text transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                >
                  ↗
                </span>
              </a>
              <Link
                href="/app/register"
                className="zxc-rule-bottom group flex w-max max-w-full flex-wrap items-baseline gap-x-6 gap-y-2 pb-2.5 font-display text-[clamp(19px,2vw,36px)] no-underline"
              >
                <span className="zxc-blood-text zxc-blood-link">Собрать свою на {BRAND}</span>
                <span className="zxc-blood-text zxc-blood-link uppercase">стиль zxc</span>
                <span
                  aria-hidden="true"
                  className="zxc-blood-text transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                >
                  ↗
                </span>
              </Link>
            </div>
          </div>

          <footer className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-4 pt-28 font-display text-[clamp(14px,1.15vw,21px)] tracking-[0.06em] uppercase">
            <Link href="/" className="zxc-blood-text zxc-blood-link no-underline">
              {BRAND} · {SERVICE_DOMAIN}
            </Link>
            <div className="flex flex-wrap items-center gap-6">
              <Link href="/ui/sample/zxc" className="zxc-blood-text zxc-blood-link no-underline">
                Стиль ZXC в конструкторе
              </Link>
              <span className="zxc-blood-text">zxc Александр Сергеевич</span>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
