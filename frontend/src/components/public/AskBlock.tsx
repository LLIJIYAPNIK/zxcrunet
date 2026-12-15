"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";

import type { PhoneTheme, SettingsOf } from "@/blocks/schemas";
import { CWRAP, type DemoAskThread } from "@/blocks/ui";
import { PhotoFrame, RichText } from "@/components/public/PhotoFrame";
import { ru } from "@/i18n/ru";
import { cn } from "@/lib/cn";

type Reply = {
  id: string;
  text: string;
  created_at: string;
};

type Thread = {
  id: string;
  number: number;
  author: string;
  question: string;
  created_at: string;
  replies: Reply[];
};

const PREVIEW_THREADS: Thread[] = [
  {
    id: "demo-1",
    number: 2,
    author: "ночной гость",
    question: "Что сейчас в твоём плейлисте на репите?",
    created_at: new Date(Date.now() - 3600_000 * 2).toISOString(),
    replies: [
      {
        id: "r-1",
        text: "Тёмный синт, нео-соул и всё, под что ночные фонари выглядят как киноплёнка ✦",
        created_at: new Date(Date.now() - 3600_000).toISOString(),
      },
    ],
  },
  {
    id: "demo-2",
    number: 1,
    author: "",
    question: "Как собрать визитку, которая правда запоминается?",
    created_at: new Date(Date.now() - 86400_000).toISOString(),
    replies: [
      {
        id: "r-2",
        text: "Свой свет, честные кадры, любимая палитра и немного интерактивных деталей.",
        created_at: new Date(Date.now() - 80000_000).toISOString(),
      },
    ],
  },
];

const PHONE_STYLES: Record<
  PhoneTheme,
  { bezel: string; screen: string; card: string; text: string; muted: string; light: boolean }
> = {
  obsidian: {
    bezel: "bg-gradient-to-b from-[#2c2a33] via-[#131217] to-[#0a0a0d] border-white/20",
    screen: "bg-[#09090d]",
    card: "bg-white/[0.06] border-white/10",
    text: "text-white",
    muted: "text-white/55",
    light: false,
  },
  titanium: {
    bezel: "bg-gradient-to-b from-[#66646a] via-[#3a383f] to-[#232227] border-white/30",
    screen: "bg-[#0e0f14]",
    card: "bg-white/[0.07] border-white/12",
    text: "text-white",
    muted: "text-white/60",
    light: false,
  },
  "rose-gold": {
    bezel: "bg-gradient-to-b from-[#f0c7ca] via-[#c78c94] to-[#87525b] border-[#ffe6e8]/50",
    screen: "bg-[#120b10]",
    card: "bg-[#ebc1c2]/10 border-[#ebc1c2]/20",
    text: "text-[#fff5f6]",
    muted: "text-[#f2d0d4]/65",
    light: false,
  },
  silver: {
    bezel: "bg-gradient-to-b from-[#f1f3f7] via-[#cfd4de] to-[#989fab] border-white/80",
    screen: "bg-[#f8f9fb]",
    card: "bg-black/[0.04] border-black/10",
    text: "text-[#14151a]",
    muted: "text-[#14151a]/55",
    light: true,
  },
  midnight: {
    bezel: "bg-gradient-to-b from-[#283654] via-[#141c30] to-[#0a0f1c] border-[#8cb4ff]/30",
    screen: "bg-[#080d19]",
    card: "bg-[#8cb4ff]/[0.08] border-[#8cb4ff]/15",
    text: "text-[#f2f6ff]",
    muted: "text-[#c4d4f5]/60",
    light: false,
  },
  cream: {
    bezel: "bg-gradient-to-b from-[#f5ede0] via-[#dfd2be] to-[#bba990] border-white/70",
    screen: "bg-[#faf5ec]",
    card: "bg-[#2a1f18]/[0.05] border-[#2a1f18]/12",
    text: "text-[#221914]",
    muted: "text-[#221914]/55",
    light: true,
  },
};

function fmtTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

function playChime(kind: "send" | "tap", enabled: boolean) {
  if (!enabled) return;
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (kind === "send") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.035);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.02, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    setTimeout(() => void ctx.close().catch(() => {}), 300);
  } catch {
    // Ignore audio restrictions.
  }
}

/**
 * Interactive iPhone Anonymous Ask Inbox & Submission Form.
 * Loads published Q&A threads via `GET /api/public/questions?host=...`
 * and submits new visitor questions via `POST /api/public/events/questions`.
 */
export function AskBlock({
  id,
  settings: s,
  siteTitle,
  host,
  live = false,
  preview = false,
  demoThreads,
}: {
  id: string;
  settings: SettingsOf<"ask">;
  siteTitle: string;
  host?: string;
  live?: boolean;
  preview?: boolean;
  demoThreads?: readonly DemoAskThread[];
}) {
  const qText = ru.builder.questions;
  const [threads, setThreads] = useState<Thread[]>(
    !live ? (demoThreads?.length ? [...demoThreads] : PREVIEW_THREADS) : [],
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [author, setAuthor] = useState("");
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [islandText, setIslandText] = useState<string | null>(null);
  const [sound, setSound] = useState(s.sound_enabled);
  const [clock, setClock] = useState("21:42");
  const islandTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const updateClock = () =>
      setClock(new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }));
    updateClock();
    const timer = setInterval(updateClock, 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!live) return;
    const effectiveHost = host || (typeof window !== "undefined" ? window.location.host : "");
    if (!effectiveHost) return;
    let cancelled = false;
    fetch(`/api/public/questions?host=${encodeURIComponent(effectiveHost)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { items?: Thread[] } | null) => {
        if (!cancelled && data?.items) setThreads(data.items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [live, host]);

  const pulseIsland = (msg: string) => {
    setIslandText(msg);
    if (islandTimer.current) clearTimeout(islandTimer.current);
    islandTimer.current = setTimeout(() => setIslandText(null), 3000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = question.trim();
    if (!clean) return;
    setFeedback(null);

    if (!live) {
      playChime("send", sound);
      if (!preview) {
        const nowIso = new Date().toISOString();
        const nextNum = Math.max(0, ...threads.map((t) => t.number)) + 1;
        const created: Thread = {
          id: `demo-local-${Date.now()}`,
          number: nextNum,
          author: author.trim(),
          question: clean,
          created_at: nowIso,
          replies: [],
        };
        setThreads((prev) => [created, ...prev]);
        setActiveId(created.id);
        pulseIsland("Доставлено (демо) ✓");
      } else {
        pulseIsland("Отправлено (превью)");
      }
      setFeedback({ tone: "ok", text: qText.submitted });
      setQuestion("");
      setAuthor("");
      return;
    }

    const effectiveHost = host || window.location.host;
    setSending(true);
    try {
      const res = await fetch("/api/public/events/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host: effectiveHost, author: author.trim(), question: clean }),
      });
      if (res.ok) {
        playChime("send", sound);
        pulseIsland("Доставлено ✓");
        setFeedback({ tone: "ok", text: qText.submitted });
        setQuestion("");
        setAuthor("");
      } else {
        setFeedback({ tone: "err", text: qText.submitError });
      }
    } catch {
      setFeedback({ tone: "err", text: qText.submitError });
    } finally {
      setSending(false);
    }
  };

  const phone = PHONE_STYLES[s.phone_theme] ?? PHONE_STYLES.obsidian;
  const accent = s.accent_color || "var(--accent)";
  const bubbleOut = s.bubble_out_color || accent;
  const bubbleIn = s.bubble_in_color || (phone.light ? "#e7e8ec" : "#25242c");
  const activeThread = threads.find((t) => t.id === activeId) ?? null;
  const owner = s.owner_name || siteTitle || "Автор";

  return (
    <section id={id} className="relative scroll-mt-20 overflow-hidden py-16 @3xl:py-24">
      <div className={CWRAP}>
        {(s.kicker || s.title || s.subtitle) && (
          <div className="mx-auto mb-12 max-w-2xl text-center">
            {s.kicker && (
              <p
                className="mb-1 inline-block -rotate-2 text-[clamp(24px,2.6vw,34px)] font-bold"
                style={{
                  fontFamily: "var(--ff-caveat, var(--site-display)), cursive",
                  color: accent,
                }}
              >
                {s.kicker}
              </p>
            )}
            {s.title && (
              <h2 className="font-display text-[clamp(36px,5.2vw,74px)] leading-[0.95] font-light text-ink">
                <RichText text={s.title} accentColor={s.accent_color} />
              </h2>
            )}
            {s.subtitle && (
              <p className="mt-3 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
                {s.subtitle}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 items-center gap-12 @4xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)] @4xl:gap-16">
          {/* Interactive iPhone Mockup */}
          <div className="relative mx-auto w-full max-w-[340px]">
            <div
              className={cn(
                "relative rounded-[46px] border-[3px] p-3 shadow-[0_32px_72px_rgba(0,0,0,0.72)]",
                phone.bezel,
              )}
            >
              <div
                className={cn(
                  "relative flex h-[580px] flex-col overflow-hidden rounded-[36px]",
                  phone.screen,
                  phone.text,
                )}
              >
                {/* Status Bar & Dynamic Island */}
                <div className="relative flex items-center justify-between px-6 pt-3 pb-2 font-mono text-[11px] font-semibold">
                  <span>{clock}</span>
                  <div
                    className={cn(
                      "flex h-6 items-center justify-center rounded-full bg-black px-3 text-[10px] text-white transition-all duration-300",
                      islandText ? "min-w-36" : "w-24",
                    )}
                  >
                    {islandText ? (
                      <span className="truncate font-sans font-medium" style={{ color: accent }}>
                        {islandText}
                      </span>
                    ) : (
                      <span className="size-2 rounded-full bg-white/15" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSound((v) => !v)}
                    aria-label={sound ? "Выключить звуки" : "Включить звуки"}
                    className="opacity-70 hover:opacity-100"
                  >
                    {sound ? "♪" : "×"}
                  </button>
                </div>

                {/* Screen Content: Inbox vs Thread */}
                {!activeThread ? (
                  <div className="flex min-h-0 flex-1 flex-col px-4 pt-2 pb-4">
                    <div className="mb-3 flex items-baseline justify-between px-1">
                      <h3 className="text-xl font-bold tracking-tight">
                        {s.inbox_title || "Сообщения"}
                      </h3>
                      <span className={cn("font-mono text-[10px]", phone.muted)}>
                        {threads.length}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
                      {threads.length === 0 ? (
                        <div
                          className={cn(
                            "my-auto rounded-2xl border p-5 text-center text-xs leading-relaxed",
                            phone.card,
                            phone.muted,
                          )}
                        >
                          Пока нет опубликованных диалогов. Задай первый вопрос в форме рядом!
                        </div>
                      ) : (
                        threads.map((th) => {
                          const sender = th.author || qText.anonymous;
                          const initial = th.author ? th.author.charAt(0).toUpperCase() : "?";
                          const lastReply = th.replies[th.replies.length - 1];
                          return (
                            <button
                              key={th.id}
                              type="button"
                              onClick={() => {
                                playChime("tap", sound);
                                setActiveId(th.id);
                              }}
                              className={cn(
                                "flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-transform hover:scale-[1.01]",
                                phone.card,
                              )}
                            >
                              <span
                                className="grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold text-[#09080d]"
                                style={{ backgroundColor: accent }}
                              >
                                {initial}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center justify-between gap-2">
                                  <b className="truncate text-xs font-semibold">{sender}</b>
                                  <span className={cn("font-mono text-[10px]", phone.muted)}>
                                    {fmtTime(th.created_at)}
                                  </span>
                                </span>
                                <span className="mt-0.5 line-clamp-2 block text-xs opacity-90">
                                  {th.question}
                                </span>
                                {lastReply && (
                                  <span
                                    className={cn(
                                      "mt-1 line-clamp-1 block text-[11px]",
                                      phone.muted,
                                    )}
                                  >
                                    {owner}: {lastReply.text}
                                  </span>
                                )}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>

                    {s.phone_note && (
                      <p className={cn("pt-2 text-center text-[11px]", phone.muted)}>
                        {s.phone_note}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex min-h-0 flex-1 flex-col px-4 pt-1 pb-4">
                    <div className="mb-3 flex items-center gap-2 border-b border-current/10 pb-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          playChime("tap", sound);
                          setActiveId(null);
                        }}
                        className="rounded-full px-2 py-1 text-xs font-medium"
                        style={{ color: accent }}
                      >
                        ← Назад
                      </button>
                      <span className="truncate text-xs font-semibold">
                        {activeThread.author || qText.anonymous}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-3 overflow-y-auto py-1">
                      <div
                        className="max-w-[85%] self-start rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs leading-relaxed shadow-sm"
                        style={{
                          backgroundColor: bubbleIn,
                          color: phone.light ? "#18181b" : "#faf5f6",
                        }}
                      >
                        {activeThread.question}
                      </div>

                      {activeThread.replies.map((rep) => (
                        <div
                          key={rep.id}
                          className="max-w-[85%] self-end rounded-2xl rounded-br-sm px-3.5 py-2.5 text-xs leading-relaxed text-[#0b090f] shadow-sm"
                          style={{ backgroundColor: bubbleOut }}
                        >
                          <span className="mb-0.5 block font-mono text-[9px] font-bold uppercase opacity-70">
                            {owner}
                          </span>
                          {rep.text}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Home Indicator */}
                <div className="mx-auto mb-2 h-1 w-28 rounded-full bg-current opacity-25" />
              </div>
            </div>
          </div>

          {/* Right Column: Desk Artifacts + Submission Form */}
          <div className="flex flex-col gap-6">
            {s.show_artifacts && (
              <div className="flex flex-wrap items-center gap-5">
                {s.polaroid_media && (
                  <div className="w-36 -rotate-3">
                    <PhotoFrame
                      frameStyle={s.polaroid_style}
                      caption={s.polaroid_tag}
                      fastener="tape-top"
                    >
                      <div className="relative aspect-[4/5] w-full">
                        <Image
                          src={s.polaroid_media.url}
                          alt={s.polaroid_tag || ""}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    </PhotoFrame>
                  </div>
                )}
                <div className="relative rotate-2 rounded-md border border-[#c2b092]/60 bg-[#efe4d0] px-5 py-3.5 text-[#26191d] shadow-xl">
                  <div className="border border-dashed border-[#8a3245]/60 px-3 py-2">
                    <span className="block font-mono text-[9px] tracking-[0.22em] text-[#8a3245] uppercase">
                      {s.ticket_eyebrow}
                    </span>
                    <strong className="font-display text-xl italic">{s.ticket_title}</strong>
                    <span className="mt-0.5 block font-mono text-[9px] tracking-[0.16em] text-[#6b5d62] uppercase">
                      {s.ticket_sub}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {s.chalk_lead && (
              <p
                className="text-[clamp(26px,3vw,38px)] leading-none font-bold whitespace-pre-line"
                style={{
                  fontFamily: "var(--ff-caveat, var(--site-display)), cursive",
                  color: accent,
                }}
              >
                {s.chalk_lead}
              </p>
            )}

            {s.allow_submissions && (
              <form
                onSubmit={(e) => void handleSubmit(e)}
                className="flex flex-col gap-4 rounded-2xl border border-line bg-surface/90 p-5 shadow-xl backdrop-blur-md @3xl:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-medium text-ink">{s.form_title}</h3>
                  {s.form_badge && (
                    <span
                      className="rounded-full border px-3 py-0.5 font-mono text-[10px] tracking-[0.14em] uppercase"
                      style={{ borderColor: accent, color: accent }}
                    >
                      {s.form_badge}
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  maxLength={60}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder={s.alias_placeholder}
                  className="h-11 rounded-lg border border-line-2 bg-bg px-3.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                />

                <textarea
                  rows={4}
                  required
                  maxLength={800}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={s.question_placeholder}
                  className="rounded-lg border border-line-2 bg-bg p-3.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                />

                {s.prompts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {s.prompts.map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          playChime("tap", sound);
                          setQuestion(p);
                        }}
                        className="rounded-full border border-line-2 bg-bg/70 px-3 py-1 text-xs text-ink-2 transition-colors hover:border-accent hover:text-ink"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}

                {feedback && (
                  <p
                    className={cn(
                      "text-sm",
                      feedback.tone === "ok" ? "text-accent" : "text-[#ffb3b3]",
                    )}
                  >
                    {feedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sending || !question.trim()}
                  className="self-start rounded-full px-6 py-2.5 text-sm font-medium text-[#09080e] transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                  style={{ backgroundColor: accent }}
                >
                  {sending ? "Отправляем…" : s.submit_label || "Отправить"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
