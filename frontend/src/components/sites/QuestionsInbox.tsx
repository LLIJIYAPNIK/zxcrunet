"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useConfirm } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { ru } from "@/i18n/ru";
import { api, type Schemas, type Site } from "@/lib/api/client";
import { cn } from "@/lib/cn";

type Inbox = Schemas["QuestionInboxOut"];
type Thread = Schemas["QuestionThreadOut"];
type Filter = "all" | "pending" | "published" | "hidden";

const t = ru.builder.questions;

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Owner inbox for moderating and replying to anonymous visitor questions. */
export function QuestionsInbox({ site, initial }: { site: Site; initial: Inbox }) {
  const [inbox, setInbox] = useState<Inbox>(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const { confirm, dialog } = useConfirm();

  const reload = async (nextFilter: Filter = filter) => {
    const res = await api.get("/api/sites/{site_id}/questions", {
      path: { site_id: site.id },
      query: nextFilter === "all" ? {} : { status: nextFilter },
    });
    if (res.ok) setInbox(res.data);
  };

  const changeFilter = (next: Filter) => {
    setFilter(next);
    void reload(next);
  };

  const sendReply = async (e: FormEvent, thread: Thread) => {
    e.preventDefault();
    const text = (replyDrafts[thread.id] ?? "").trim();
    if (!text) return;
    setBusyId(thread.id);
    const res = await api.post("/api/sites/{site_id}/questions/{question_id}/reply", {
      path: { site_id: site.id, question_id: thread.id },
      body: { text, publish: true },
    });
    setBusyId(null);
    if (res.ok) {
      setReplyDrafts((prev) => ({ ...prev, [thread.id]: "" }));
      void reload();
    }
  };

  const setStatus = async (thread: Thread, status: "published" | "hidden") => {
    setBusyId(thread.id);
    const res = await api.patch("/api/sites/{site_id}/questions/{question_id}", {
      path: { site_id: site.id, question_id: thread.id },
      body: { status },
    });
    setBusyId(null);
    if (res.ok) void reload();
  };

  const remove = async (thread: Thread) => {
    const ok = await confirm({
      title: t.delete,
      text: t.deleteConfirm,
      confirmLabel: t.delete,
      danger: true,
    });
    if (!ok) return;
    setBusyId(thread.id);
    const res = await api.delete("/api/sites/{site_id}/questions/{question_id}", {
      path: { site_id: site.id, question_id: thread.id },
    });
    setBusyId(null);
    if (res.ok) void reload();
  };

  const total = inbox.counts.pending + inbox.counts.published + inbox.counts.hidden;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Link href={`/app/sites/${site.id}`} className="text-sm text-muted hover:text-ink">
            ← {site.title}
          </Link>
          <h1 className="font-display text-h2 font-medium">{t.title}</h1>
          <p className="text-sm text-ink-2">{t.lead}</p>
        </div>
        <Link
          href={`/app/sites/${site.id}/editor`}
          className="rounded-full border border-line-2 bg-surface px-4 py-2 text-sm text-ink hover:border-accent"
        >
          {ru.builder.open}
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", `${t.all} (${total})`],
            ["pending", `${t.pending} (${inbox.counts.pending})`],
            ["published", `${t.published} (${inbox.counts.published})`],
            ["hidden", `${t.hidden} (${inbox.counts.hidden})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => changeFilter(id)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              filter === id
                ? "border-accent bg-accent/15 text-ink"
                : "border-line-2 bg-surface text-ink-2 hover:border-ink-2",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {inbox.items.length === 0 ? (
        <Card className="p-8 text-center text-ink-2">{t.empty}</Card>
      ) : (
        <div className="flex flex-col gap-4">
          {inbox.items.map((thread) => (
            <Card key={thread.id} className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span className="font-mono">#{thread.number}</span>
                    <span>·</span>
                    <span>{thread.author || t.anonymous}</span>
                    <span>·</span>
                    <span>{formatDate(thread.created_at)}</span>
                  </div>
                  <p className="text-base font-medium whitespace-pre-line text-ink">
                    {thread.question}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 font-mono text-[11px]",
                    thread.status === "published"
                      ? "border-accent/50 bg-accent/15 text-accent"
                      : thread.status === "pending"
                        ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                        : "border-line-2 bg-bg text-muted",
                  )}
                >
                  {thread.status === "published"
                    ? t.published
                    : thread.status === "pending"
                      ? t.pending
                      : t.hidden}
                </span>
              </div>

              {thread.replies.length > 0 && (
                <div className="flex flex-col gap-2 border-l-2 border-accent/50 pl-3.5">
                  {thread.replies.map((r) => (
                    <div key={r.id} className="text-sm text-ink-2">
                      <p className="whitespace-pre-line">{r.text}</p>
                      <span className="text-[11px] text-muted">{formatDate(r.created_at)}</span>
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={(e) => void sendReply(e, thread)}
                className="flex flex-col gap-2 sm:flex-row"
              >
                <input
                  type="text"
                  maxLength={1200}
                  value={replyDrafts[thread.id] ?? ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [thread.id]: e.target.value }))
                  }
                  placeholder={t.replyPlaceholder}
                  className="h-10 flex-1 rounded-md border border-line-2 bg-bg px-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                />
                <Button
                  size="sm"
                  type="submit"
                  disabled={busyId === thread.id || !(replyDrafts[thread.id] ?? "").trim()}
                >
                  {t.sendReply}
                </Button>
              </form>

              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
                {thread.status !== "published" ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busyId === thread.id}
                    onClick={() => void setStatus(thread, "published")}
                  >
                    {t.publish}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busyId === thread.id}
                    onClick={() => void setStatus(thread, "hidden")}
                  >
                    {t.hide}
                  </Button>
                )}
                <button
                  type="button"
                  disabled={busyId === thread.id}
                  onClick={() => void remove(thread)}
                  className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted hover:text-[#ffb3b3]"
                >
                  <Icon name="trash" size={15} />
                  {t.delete}
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {dialog}
    </div>
  );
}
