import Link from "next/link";

import { Wordmark } from "@/components/brand/Wordmark";
import { ru } from "@/i18n/ru";

import { HeaderAuthActions } from "./HeaderAuthActions";

const LINKS = [
  { href: "#sides", label: ru.nav.sides },
  { href: "#palette", label: ru.nav.palette },
  { href: "#domains", label: ru.nav.domains },
  { href: "#steps", label: ru.nav.steps },
];

export function SiteHeader() {
  return (
    <header className="ui-landing-header sticky top-0 z-30 backdrop-blur-[6px]">
      <div className="wrap flex h-18 items-center justify-between gap-4 sm:h-[82px]">
        <Link
          href="/"
          aria-label="zxcrunet — на главную"
          className="zxc-blood-link shrink-0 no-underline"
        >
          <Wordmark blood />
        </Link>

        <nav aria-label={ru.nav.label} className="hidden lg:block">
          <ul className="flex items-center gap-4 whitespace-nowrap xl:gap-5">
            {LINKS.map((link) => (
              <li key={link.href} className="hidden xl:block">
                <a
                  href={link.href}
                  className="zxc-blood-text zxc-blood-link relative py-2 font-display text-[15px] tracking-[0.07em] whitespace-nowrap uppercase no-underline transition-opacity after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 after:ease-neon hover:after:scale-x-100"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li aria-hidden="true" className="hidden font-display text-sm text-muted/70 xl:block">
              /
            </li>
            <li>
              <Link
                href="/business"
                className="zxc-blood-text zxc-blood-link relative inline-flex items-center gap-1 py-2 font-display text-[15px] tracking-[0.07em] whitespace-nowrap uppercase no-underline after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 after:ease-neon hover:after:scale-x-100"
              >
                {ru.nav.businessShowcase}
                <span aria-hidden="true">↗</span>
              </Link>
            </li>
            <li>
              <Link
                href="/personal"
                className="zxc-blood-text zxc-blood-link relative inline-flex items-center gap-1 py-2 font-display text-[15px] tracking-[0.07em] whitespace-nowrap uppercase no-underline after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 after:ease-neon hover:after:scale-x-100"
              >
                {ru.nav.personalShowcase}
                <span aria-hidden="true">↗</span>
              </Link>
            </li>
            <li>
              <Link
                href="/zxc"
                className="zxc-blood-text zxc-blood-link zxc-rule-bottom inline-flex items-center gap-1.5 pb-1 font-display text-[15px] tracking-[0.07em] whitespace-nowrap uppercase no-underline"
              >
                {ru.nav.zxcShowcase}
                <span aria-hidden="true">↗</span>
              </Link>
            </li>
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
          <Link
            href="/business"
            className="zxc-blood-text zxc-blood-link hidden items-center gap-1 font-display text-sm tracking-[0.08em] whitespace-nowrap uppercase no-underline md:inline-flex lg:hidden"
          >
            {ru.nav.businessShowcase}
            <span aria-hidden="true">↗</span>
          </Link>
          <Link
            href="/personal"
            className="zxc-blood-text zxc-blood-link hidden items-center gap-1 font-display text-sm tracking-[0.08em] whitespace-nowrap uppercase no-underline md:inline-flex lg:hidden"
          >
            {ru.nav.personalShowcase}
            <span aria-hidden="true">↗</span>
          </Link>
          <Link
            href="/zxc"
            className="zxc-blood-text zxc-blood-link inline-flex items-center gap-1 font-display text-sm tracking-[0.08em] whitespace-nowrap uppercase no-underline lg:hidden"
          >
            zxc
            <span aria-hidden="true">↗</span>
          </Link>
          <HeaderAuthActions />
        </div>
      </div>
    </header>
  );
}
