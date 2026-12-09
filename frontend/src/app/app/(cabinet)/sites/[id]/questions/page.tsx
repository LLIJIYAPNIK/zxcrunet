import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CabinetShell } from "@/components/cabinet/CabinetShell";
import { QuestionsInbox } from "@/components/sites/QuestionsInbox";
import { ru } from "@/i18n/ru";
import type { Schemas, Site } from "@/lib/api/client";
import { requireData } from "@/lib/auth/session";

export const metadata: Metadata = { title: ru.builder.questions.title, robots: { index: false } };

type Params = PageProps<"/app/sites/[id]/questions">["params"];
type Inbox = Schemas["QuestionInboxOut"];

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  const next = `/app/sites/${id}/questions`;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [site, inbox] = await Promise.all([
    requireData<Site>(`/api/sites/${encodeURIComponent(id)}`, next),
    requireData<Inbox>(`/api/sites/${encodeURIComponent(id)}/questions`, next),
  ]);
  if (!site || !inbox) notFound();
  return <QuestionsInbox site={site} initial={inbox} />;
}

export default function SiteQuestionsPage({ params }: { params: Params }) {
  return (
    <CabinetShell>
      <Content params={params} />
    </CabinetShell>
  );
}
