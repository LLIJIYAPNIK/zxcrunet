import { Input } from "@/components/ui/Field";
import { SERVICE_DOMAIN } from "@/config/site";
import { ru } from "@/i18n/ru";

/** Final call to action: type the desired subdomain and go to registration. */
export function Claim() {
  const t = ru.claim;
  return (
    <section
      aria-labelledby="claim-title"
      className="relative isolate overflow-hidden border-t border-line py-24 lg:py-36"
    >
      <img
        src="/zxc/about-art.png"
        alt=""
        aria-hidden="true"
        className="zxc-claim-art pointer-events-none absolute top-0 right-0 -z-20 h-full w-[48%] object-cover object-[50%_22%] opacity-65 transition-opacity duration-300 max-md:top-auto max-md:bottom-0 max-md:h-[68%] max-md:w-[82%] max-md:opacity-45"
      />
      <div
        aria-hidden="true"
        className="zxc-claim-scrim pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#000_20%,rgb(0_0_0/78%)_54%,rgb(0_0_0/26%)_100%)] transition-opacity duration-300 max-md:bg-[linear-gradient(180deg,#000_12%,rgb(0_0_0/78%)_52%,rgb(0_0_0/30%)_100%)]"
      />

      <div className="wrap relative grid grid-cols-[minmax(0,1fr)] items-end gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-16">
        <div className="flex flex-col gap-4">
          <span className="zxc-blood-text font-display text-base tracking-[0.12em] uppercase">
            Я абсолют · zxc.ru.net
          </span>
          <h2
            id="claim-title"
            className="zxc-blood-display font-display text-[clamp(3.2rem,8vw,7rem)] leading-[0.84] font-light tracking-[-0.03em]"
          >
            {t.title}
          </h2>
          <p className="zxc-blood-text max-w-[26em] font-display text-[clamp(1.2rem,1.6vw,1.6rem)] leading-[1.4] font-light">
            {t.text}
          </p>
        </div>
        <form action="/app/register" method="get" className="flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="claim-slug">
            {t.inputLabel}
          </label>
          <Input
            id="claim-slug"
            name="slug"
            suffix={`.${SERVICE_DOMAIN}`}
            placeholder={ru.hero.addressPlaceholder}
            autoComplete="off"
            spellCheck={false}
            pattern="[a-z0-9-]{3,32}"
            className="min-w-0 flex-1 border-line-2 bg-surface"
          />
          <button
            type="submit"
            className="zxc-btn inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 px-6 font-display text-lg tracking-[0.08em] uppercase"
          >
            {t.submit}
            <span aria-hidden="true">→</span>
          </button>
        </form>
      </div>
    </section>
  );
}
