"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { FormMessage } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Segmented } from "@/components/ui/Segmented";
import { api } from "@/lib/api/client";
import { sanitizeSlug } from "@/lib/sites/slug";
import { ru } from "@/i18n/ru";

import { siteErrorText } from "./errors";
import { SlugField, type SlugState } from "./SlugField";

const t = ru.sites;
type Kind = "business" | "personal";
type StarterTemplate = "blank" | "zxc";

function buildZxcStarterBlocks(siteTitle: string) {
  const gamesBlockId = crypto.randomUUID();
  return [
    {
      id: crypto.randomUUID(),
      type: "profile" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "zxc",
        index_text: "0/13/0 SF MID",
        eyebrow: "Игры · Аниме · Фильмы · Сериалы",
        title: siteTitle,
        role_line: "Личный медиа-архив · ZXC",
        lead: "Добавь левый и правый ч/б арты в настройках этого блока, а тайтлы — в разделе «Каталог».",
        mood: "1000-7",
        side_note: "ZXCRUNET · 1000-7",
        mirror_right: true,
        cta: { label: "Открыть полки ↓", url: `#b-${gamesBlockId}` },
        pattern: "diagonal",
      },
    },
    {
      id: crypto.randomUUID(),
      type: "split" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "zxc-about",
        kicker: "1000-7",
        title: "О себе",
        lead: "Короткий манифест о том, во что играешь и что пересматриваешь ночью.",
        body: "Загрузи ч/б иллюстрацию справа, поменяй цитату и список направлений снизу.",
        quote: "Свой вкус, своя эстетика",
        caption: "арт профиля",
        tags: ["Игры", "Аниме", "Фильмы", "Сериалы"],
      },
    },
    {
      id: gamesBlockId,
      type: "shelf" as const,
      version: 1,
      hidden: false,
      settings: {
        kind: "game",
        style: "zxc",
        label: "01 · Полка",
        title: "Игры",
        lead: "Добавь игры в каталоге — они появятся здесь в асимметричной сетке.",
        controls: false,
        limit: 12,
      },
    },
    {
      id: crypto.randomUUID(),
      type: "shelf" as const,
      version: 1,
      hidden: false,
      settings: {
        kind: "anime",
        style: "magazine",
        label: "02 · Полка",
        title: "Аниме",
        controls: false,
        limit: 12,
      },
    },
    {
      id: crypto.randomUUID(),
      type: "shelf" as const,
      version: 1,
      hidden: false,
      settings: {
        kind: "film",
        style: "strip",
        label: "03 · Полка",
        title: "Фильмы",
        controls: false,
        limit: 8,
      },
    },
    {
      id: crypto.randomUUID(),
      type: "shelf" as const,
      version: 1,
      hidden: false,
      settings: {
        kind: "series",
        style: "ledger",
        label: "04 · Полка",
        title: "Сериалы",
        controls: false,
        limit: 8,
      },
    },
    {
      id: crypto.randomUUID(),
      type: "playlist" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "deck",
        label: "Саундтрек",
        title: "Музыка ночи",
        lead: "Загрузи MP3/WAV/OGG саундтреки в настройках этого блока или вставь прямую ссылку на аудио.",
        items: [
          {
            track: "Slave Knight Gael",
            artist: "Yuka Kitamura",
            duration: "3:42",
          },
          {
            track: "Unravel",
            artist: "TK from Ling Tosite Sigure",
            duration: "3:58",
          },
        ],
      },
    },
    {
      id: crypto.randomUUID(),
      type: "posts" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "editorial",
        label: "Лента",
        title: "Рецензии и заметки",
        kind: "all",
        limit: 6,
      },
    },
    {
      id: crypto.randomUUID(),
      type: "contacts" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "zxc",
        eyebrow: "Я абсолют",
        title: "Связаться",
        items: [
          {
            kind: "telegram",
            label: "Telegram",
            value: "t.me/username",
            url: "https://t.me/username",
          },
          {
            kind: "github",
            label: "GitHub",
            value: "github.com/username",
            url: "https://github.com/username",
          },
        ],
      },
    },
  ];
}

export function NewSiteForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [kind, setKind] = useState<Kind>(
    params.get("kind") === "personal" ? "personal" : "business",
  );
  const [template, setTemplate] = useState<StarterTemplate>(
    params.get("template") === "blank" ? "blank" : "zxc",
  );
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState(sanitizeSlug(params.get("slug") ?? ""));
  const [slugState, setSlugState] = useState<SlugState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError(t.errors.title_required);
      return;
    }
    setPending(true);
    const result = await api.post("/api/sites", { body: { kind, slug, title } });
    if (!result.ok) {
      setPending(false);
      if (result.status === 401) router.replace("/app/login?next=/app/sites/new");
      setError(siteErrorText(result.error.code));
      return;
    }

    if (kind === "personal" && template === "zxc") {
      const siteId = result.data.id;
      const homePage = result.data.pages[0];
      await api.patch("/api/sites/{site_id}", {
        path: { site_id: siteId },
        body: {
          style: "zxc",
          accent: "#ef232b",
          second: "#d94b52",
          heading_font: "cormorant-unicase",
          body_font: "cormorant",
        },
      });
      if (homePage) {
        await api.put("/api/sites/{site_id}/pages/{page_id}/blocks", {
          path: { site_id: siteId, page_id: homePage.id },
          body: { blocks: buildZxcStarterBlocks(title.trim()) },
        });
      }
      setPending(false);
      router.replace(`/app/sites/${siteId}/editor`);
      router.refresh();
      return;
    }

    setPending(false);
    router.replace(`/app/sites/${result.data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-2">{t.create.kindLabel}</span>
        <Segmented
          label={t.create.kindLabel}
          value={kind}
          onChange={setKind}
          options={[
            { value: "business", label: t.kind.business },
            { value: "personal", label: t.kind.personal },
          ]}
        />
        <span className="text-[13px] text-muted">{t.kindHint[kind]}</span>
      </div>
      {kind === "personal" && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink-2">Стартовый шаблон</span>
          <Segmented
            label="Стартовый шаблон"
            value={template}
            onChange={setTemplate}
            options={[
              { value: "zxc", label: "Шаблон ZXC (как zxc.guru)" },
              { value: "blank", label: "Пустая визитка" },
            ]}
          />
          <span className="text-[13px] text-muted">
            {template === "zxc"
              ? "Сразу настроит стиль ZXC, шрифт Cormorant Unicase, палитру «ZXC Кровь» и стартовые блоки (шапка, «О себе», полки, рецензии, контакты)."
              : "Пустая страница — стиль и блоки вы выберете сами в конструкторе."}
          </span>
        </div>
      )}
      <Field label={t.create.titleLabel}>
        {({ id }) => (
          <Input
            id={id}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.create.titlePlaceholder}
            maxLength={120}
            autoComplete="off"
          />
        )}
      </Field>
      <SlugField
        label={t.create.slugLabel}
        value={slug}
        onChange={setSlug}
        onStateChange={setSlugState}
      />
      <Button
        type="submit"
        arrow
        className="h-12"
        disabled={pending || slugState === "unavailable" || slugState === "checking" || !slug}
      >
        {t.create.submit}
      </Button>
    </form>
  );
}
