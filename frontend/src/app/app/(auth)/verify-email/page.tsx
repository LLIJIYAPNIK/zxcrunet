import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmailStatus } from "@/components/auth/forms";
import { ru } from "@/i18n/ru";
import { safeNext } from "@/lib/auth/next";
import { getMe } from "@/lib/auth/session";

const t = ru.auth.verify;

export const metadata: Metadata = { title: t.title, robots: { index: false } };

type VerifySearchParams = { token?: string; next?: string };

async function VerifyEmailLoader({ searchParams }: { searchParams: Promise<VerifySearchParams> }) {
  const [{ token, next }, me] = await Promise.all([searchParams, getMe()]);
  if (!token && me?.user.email_verified) {
    redirect(safeNext(next ?? null));
  }
  if (!token && !me) {
    redirect("/app/login");
  }
  return (
    <VerifyEmailStatus
      pendingEmail={me && !me.user.email_verified ? me.user.email : null}
      isSignedIn={Boolean(me)}
    />
  );
}

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<VerifySearchParams>;
}) {
  return (
    <AuthShell title={t.title}>
      <Suspense fallback={<p className="text-ink-2">{t.checking}</p>}>
        <VerifyEmailLoader searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
