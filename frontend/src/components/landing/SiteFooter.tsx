import Link from "next/link";

import { Wordmark } from "@/components/brand/Wordmark";
import { ru } from "@/i18n/ru";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-bg">
      <div className="wrap flex flex-col gap-5 py-9 text-sm sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="zxc-blood-link w-max">
          <Wordmark blood />
        </Link>
        <div className="flex flex-wrap items-center gap-6 font-display text-base tracking-[0.08em] uppercase">
          <Link href="/zxc" className="zxc-blood-text zxc-blood-link">
            {ru.nav.zxcShowcase}
          </Link>
          <Link href="/misawq" className="zxc-blood-text zxc-blood-link">
            {ru.nav.misawqShowcase}
          </Link>
          <Link href="/ui/sample/zxc" className="zxc-blood-text zxc-blood-link">
            Стиль zxc
          </Link>
          <Link href="/ui/sample/misawq" className="zxc-blood-text zxc-blood-link">
            Стиль misawq
          </Link>
          <Link href="/ui" className="zxc-blood-text zxc-blood-link">
            {ru.footer.showcase}
          </Link>
          <span className="zxc-blood-text opacity-80">{ru.footer.rights}</span>
        </div>
      </div>
    </footer>
  );
}
