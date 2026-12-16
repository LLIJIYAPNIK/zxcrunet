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
type StarterTemplate = "blank" | "classic" | "zxc";

function buildClassicBusinessStarterBlocks(siteTitle: string) {
  const projectsId = crypto.randomUUID();
  return [
    {
      id: crypto.randomUUID(),
      type: "hero" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "card",
        label: "Профиль · Портфолио",
        title: siteTitle,
        lead: "Расскажите в двух предложениях, чем вы занимаетесь и с какими задачами к вам можно обратиться.",
        primary: { label: "Написать в Telegram", url: "https://t.me/username" },
        secondary: { label: "Смотреть проекты", url: `#b-${projectsId}` },
        card_name: siteTitle,
        card_role: "Специалист / роль",
        chips: ["Навык 1", "Навык 2", "Навык 3"],
        pattern: "dots",
      },
    },
    {
      id: crypto.randomUUID(),
      type: "facts" as const,
      version: 1,
      hidden: false,
      settings: {
        items: [
          { value: "5 лет", label: "опыта в профессии" },
          { value: "20+", label: "завершённых проектов" },
          { value: "3", label: "ключевых направления" },
        ],
      },
    },
    {
      id: crypto.randomUUID(),
      type: "experience" as const,
      version: 1,
      hidden: false,
      settings: {
        label: "Опыт",
        title: "Команды и места работы",
        items: [
          {
            title: "Текущая компания",
            text: "Ключевые задачи, зона ответственности и главные результаты.",
            current: true,
          },
          {
            title: "Предыдущая команда",
            text: "Над какими продуктами работали и что удалось улучшить.",
            current: false,
          },
        ],
      },
    },
    {
      id: projectsId,
      type: "projects" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "grid",
        label: "Проекты",
        title: "Избранные работы",
        items: [
          {
            label: "Кейс 01",
            title: "Название проекта",
            text: "Короткое описание задачи, подхода и измеримого результата.",
            tags: ["Продукт", "Кейс"],
          },
          {
            label: "Кейс 02",
            title: "Второй проект",
            text: "Что было сделано и почему этим проектом хочется поделиться.",
            tags: ["Запуск", "Команда"],
          },
        ],
      },
    },
    {
      id: crypto.randomUUID(),
      type: "stack" as const,
      version: 1,
      hidden: false,
      settings: {
        label: "Навыки",
        title: "Инструменты и стек",
        items: [
          { name: "Основной инструмент", grade: "senior", level: 90, note: "ежедневная работа" },
          { name: "Второй навык", grade: "middle", level: 75, note: "проекты и задачи" },
        ],
      },
    },
    {
      id: crypto.randomUUID(),
      type: "contacts" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "cards",
        title: "Связаться со мной",
        title_muted: "отвечаю в течение дня",
        items: [
          {
            kind: "telegram",
            label: "Telegram",
            value: "@username",
            url: "https://t.me/username",
          },
          {
            kind: "email",
            label: "Почта",
            value: "hello@example.com",
            url: "mailto:hello@example.com",
          },
        ],
      },
    },
  ];
}

function buildClassicPersonalStarterBlocks(siteTitle: string) {
  return [
    {
      id: crypto.randomUUID(),
      type: "profile" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "banner",
        title: siteTitle,
        lead: "Личная страница с любимыми книгами, фильмами, сериалами и заметками. Загрузите обложку и фото в настройках этого блока.",
        mood: "Читаю и собираю полки",
        pattern: "dots",
      },
    },
    {
      id: crypto.randomUUID(),
      type: "now" as const,
      version: 1,
      hidden: false,
      settings: {
        label: "Сейчас",
        kinds: ["book", "film", "series"],
        limit: 3,
      },
    },
    {
      id: crypto.randomUUID(),
      type: "split" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "image-right",
        kicker: "О себе",
        title: "Немного про меня",
        lead: "Короткий рассказ о себе, увлечениях и том, что вы собираете на этой странице.",
        body: "Загрузите любимое фото справа и добавьте теги интересов — всё редактируется прямо на странице.",
        quote: "Место, где любимые книги и фильмы не теряются в ленте.",
        tags: ["Книги", "Кино", "Путешествия", "Кофе"],
        frame_style: "clean",
        show_hud: false,
      },
    },
    {
      id: crypto.randomUUID(),
      type: "shelf" as const,
      version: 1,
      hidden: false,
      settings: {
        kind: "book",
        style: "spines",
        label: "Библиотека",
        title: "Книжная полка",
        lead: "Добавьте книги в разделе «Каталог» — они выстроятся здесь корешками.",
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
        style: "tickets",
        label: "Кино",
        title: "Любимые фильмы",
        controls: false,
        limit: 8,
      },
    },
    {
      id: crypto.randomUUID(),
      type: "quotes" as const,
      version: 1,
      hidden: false,
      settings: {
        layout: "cards",
        label: "На полях",
        title: "Цитаты, которые хочется сохранить",
        items: [
          {
            text: "Добавьте сюда любимую строку из книги или фильма.",
            source: "Автор или название",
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
        layout: "grid",
        label: "Заметки",
        title: "Короткие рецензии и записи",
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
        layout: "cards",
        title: "Написать мне",
        title_muted: "буду рад пообщаться",
        items: [
          {
            kind: "telegram",
            label: "Telegram",
            value: "@username",
            url: "https://t.me/username",
          },
          {
            kind: "email",
            label: "Почта",
            value: "hello@example.com",
            url: "mailto:hello@example.com",
          },
        ],
      },
    },
  ];
}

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
  const initialTemplate = params.get("template");
  const [template, setTemplate] = useState<StarterTemplate>(
    initialTemplate === "zxc" || initialTemplate === "classic" ? initialTemplate : "blank",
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

    if (template === "classic" || (kind === "personal" && template === "zxc")) {
      const siteId = result.data.id;
      const homePage = result.data.pages[0];
      const themePatch =
        template === "zxc"
          ? {
              style: "zxc" as const,
              accent: "#ef232b",
              second: "#d94b52",
              heading_font: "cormorant-unicase" as const,
              body_font: "cormorant" as const,
            }
          : kind === "business"
            ? {
                style: "classic" as const,
                accent: "#2563eb",
                second: "#0f766e",
                heading_font: "inter" as const,
                body_font: "inter" as const,
              }
            : {
                style: "classic" as const,
                accent: "#0f766e",
                second: "#b45309",
                heading_font: "inter" as const,
                body_font: "inter" as const,
              };
      await api.patch("/api/sites/{site_id}", {
        path: { site_id: siteId },
        body: themePatch,
      });
      if (homePage) {
        const starterBlocks =
          template === "zxc"
            ? buildZxcStarterBlocks(title.trim())
            : kind === "business"
              ? buildClassicBusinessStarterBlocks(title.trim())
              : buildClassicPersonalStarterBlocks(title.trim());
        await api.put("/api/sites/{site_id}/pages/{page_id}/blocks", {
          path: { site_id: siteId, page_id: homePage.id },
          body: { blocks: starterBlocks },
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
          onChange={(nextKind) => {
            setKind(nextKind);
            if (nextKind === "business" && template === "zxc") {
              setTemplate("blank");
            }
          }}
          options={[
            { value: "business", label: t.kind.business },
            { value: "personal", label: t.kind.personal },
          ]}
        />
        <span className="text-[13px] text-muted">{t.kindHint[kind]}</span>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-2">Стартовый шаблон</span>
        <Segmented
          label="Стартовый шаблон"
          value={kind === "business" && template === "zxc" ? "blank" : template}
          onChange={setTemplate}
          options={
            kind === "personal"
              ? [
                  { value: "blank", label: "Пустая визитка" },
                  { value: "classic", label: "Классика" },
                  { value: "zxc", label: "Шаблон ZXC" },
                ]
              : [
                  { value: "blank", label: "Пустая визитка" },
                  { value: "classic", label: "Классическая визитка" },
                ]
          }
        />
        <span className="text-[13px] text-muted">
          {template === "zxc" && kind === "personal"
            ? "Сразу настроит стиль ZXC, шрифт Cormorant Unicase, палитру «ZXC Кровь» и стартовые блоки."
            : template === "classic"
              ? kind === "business"
                ? "Светлый классический стиль, шрифт Inter и готовые секции: шапка, цифры, опыт, проекты, стек и контакты."
                : "Светлый классический стиль, шрифт Inter и уютная структура: обложка, «О себе», полки книг и кино, цитаты и заметки."
              : "Пустая страница — стиль и блоки вы выберете сами в конструкторе."}
        </span>
      </div>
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
