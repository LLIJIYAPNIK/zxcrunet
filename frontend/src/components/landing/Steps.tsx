import { ru } from "@/i18n/ru";

import { SectionHead } from "./SectionHead";

export function Steps() {
  const t = ru.steps;
  return (
    <section id="steps" aria-labelledby="steps-title" className="wrap scroll-mt-20 py-20 lg:py-28">
      <SectionHead id="steps-title" label={t.label} title={t.title} />
      <ol className="border-t border-line-2">
        {t.items.map((item, i) => (
          <li
            key={item.title}
            className="grid gap-3 border-b border-line-2 py-8 sm:grid-cols-[64px_minmax(0,4fr)_minmax(0,7fr)] sm:items-baseline sm:gap-8"
          >
            <span className="zxc-blood-display font-display text-2xl tracking-[0.06em]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <b className="zxc-blood-display font-display text-[clamp(1.7rem,2.6vw,2.5rem)] leading-[0.95] font-light">
              {item.title}
            </b>
            <p className="zxc-blood-text font-display text-[clamp(1.1rem,1.4vw,1.4rem)] leading-[1.45] font-light">
              {item.text}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
