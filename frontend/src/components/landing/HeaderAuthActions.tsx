"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ru } from "@/i18n/ru";
import { api, type Me } from "@/lib/api/client";

/**
 * Auth-aware actions in the landing header:
 * - Renders login / register by default (keeps `/` static-friendly).
 * - When an active session exists, switches to a direct «Кабинет» link so
 *   signed-in users navigating back to `/` never feel logged out.
 */
export function HeaderAuthActions() {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    let active = true;
    void api.get("/api/auth/me").then((res) => {
      if (active && res.ok) setMe(res.data);
    });
    return () => {
      active = false;
    };
  }, []);

  if (me) {
    return (
      <Link
        href={me.user.email_verified ? "/app" : "/app/verify-email"}
        title={me.user.email}
        className="zxc-btn inline-flex h-10 shrink-0 items-center gap-1.5 px-4 font-display text-[14px] tracking-[0.08em] whitespace-nowrap uppercase no-underline"
      >
        <span>{ru.cabinet.title}</span>
        <span aria-hidden="true">→</span>
      </Link>
    );
  }

  return (
    <>
      <Link
        href="/app/login"
        className="zxc-blood-text zxc-blood-link font-display text-[15px] tracking-[0.07em] whitespace-nowrap uppercase no-underline max-sm:hidden"
      >
        {ru.nav.login}
      </Link>
      <Link
        href="/app/register"
        className="zxc-btn inline-flex h-10 shrink-0 items-center px-4 font-display text-[14px] tracking-[0.08em] whitespace-nowrap uppercase no-underline"
      >
        {ru.nav.create}
      </Link>
    </>
  );
}
