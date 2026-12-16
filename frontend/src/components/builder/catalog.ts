import { BLOCK_TYPES, META, type AnyBlock, type BlockType } from "@/blocks/schemas";

export type BlockCategory = "all" | "hero" | "content" | "media" | "personal";

export const BLOCK_CATEGORIES: readonly BlockCategory[] = [
  "all",
  "hero",
  "content",
  "media",
  "personal",
];

/** Studio blocks removed together with the misawq showcase; excluded from builder library/palette. */
export const RETIRED_BLOCK_TYPES: ReadonlySet<BlockType> = new Set<BlockType>([
  "moodboard",
  "spotlight",
  "gallery",
  "marquee_banner",
  "showcase",
  "panorama",
  "ask",
]);

export const BLOCK_CATEGORY_OF: Record<BlockType, Exclude<BlockCategory, "all">> = {
  hero: "hero",
  profile: "hero",
  spotlight: "hero",
  facts: "content",
  experience: "content",
  projects: "content",
  stack: "content",
  interests: "content",
  contacts: "content",
  resume: "content",
  split: "content",
  marquee_banner: "content",
  gallery: "media",
  collage: "media",
  moodboard: "media",
  carousel: "media",
  video: "media",
  showcase: "media",
  panorama: "media",
  now: "personal",
  shelf: "personal",
  characters: "personal",
  top: "personal",
  challenge: "personal",
  quotes: "personal",
  playlist: "personal",
  posts: "personal",
  ask: "content",
};

const KEYWORDS: Record<BlockType, string> = {
  hero: "hero шапка главный экран заголовок визитка обложка",
  profile: "profile профиль обложка аватар шапка zxc",
  spotlight: "spotlight обложка журнал витрина бегущая строка",
  facts: "facts цифры статистика числа факты метрики",
  experience: "experience опыт работа учеба карьера таймлайн",
  projects: "projects проекты портфолио кейсы карточки",
  stack: "stack стек технологии навыки скиллы skills",
  interests: "interests интересы теги хобби увлечения",
  contacts: "contacts контакты ссылки телеграм telegram github почта",
  resume: "resume резюме cv pdf файл скачать",
  split: "split фото текст две колонки о себе about",
  marquee_banner: "marquee banner баннер бегущая строка цитата анонс",
  gallery: "gallery галерея фото карточки полароид polaroid снимки",
  collage: "collage коллаж сетка плитки слои",
  moodboard: "moodboard мудборд доска miro стикеры рисование",
  carousel: "carousel карусель слайдер лента фото видео",
  video: "video видео youtube vk rutube клип петля",
  showcase: "showcase витрина дорожка стенды проекты",
  panorama: "panorama панорама скролл билборд",
  now: "now сейчас играю читаю смотрю прогресс",
  shelf: "shelf полка игры книги аниме фильмы сериалы каталог",
  characters: "characters персонажи любимые герои",
  top: "top топ рейтинг лучшее",
  challenge: "challenge челлендж год цель план",
  quotes: "quotes цитаты цитатник",
  playlist: "playlist плейлист музыка аудио саундтреки mp3 винил",
  posts: "posts посты блог рецензии заметки лента",
  ask: "ask вопросы анонимно инбокс iphone телефон сообщения",
};

export function filterBlockTypes(
  siteKind: "business" | "personal",
  query: string,
  category: BlockCategory = "all",
): BlockType[] {
  const q = query.trim().toLowerCase().replace(/^\/+/, "");
  return BLOCK_TYPES.filter((type) => {
    if (RETIRED_BLOCK_TYPES.has(type)) return false;
    const meta = META[type];
    if (!meta.kinds.includes(siteKind)) return false;
    if (category !== "all" && BLOCK_CATEGORY_OF[type] !== category) return false;
    if (!q) return true;
    const hay = `${meta.title} ${meta.description} ${type} ${KEYWORDS[type]}`.toLowerCase();
    return q.split(/\s+/).every((part) => hay.includes(part));
  });
}

export function cloneBlock(block: AnyBlock): AnyBlock {
  const cloned = structuredClone(block);
  cloned.id = crypto.randomUUID();
  return cloned;
}

export type InlineFieldDef = {
  key: string;
  label: string;
  multiline?: boolean;
  max?: number;
  placeholder?: string;
};

/**
 * Primary text fields editable inline right on the live canvas (double-click or quick text mode).
 * Every key is guaranteed to be a string property on that block's `settings`.
 */
export const INLINE_FIELDS: Partial<Record<BlockType, readonly InlineFieldDef[]>> = {
  hero: [
    { key: "label", label: "Надпись", max: 80, placeholder: "Надпись над заголовком" },
    { key: "title", label: "Заголовок", max: 160, placeholder: "Главный заголовок" },
    {
      key: "lead",
      label: "Подзаголовок",
      multiline: true,
      max: 600,
      placeholder: "Коротко о себе",
    },
    { key: "card_name", label: "Имя на карточке", max: 80 },
    { key: "card_role", label: "Роль на карточке", max: 120 },
  ],
  profile: [
    { key: "eyebrow", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160, placeholder: "Имя или ник" },
    { key: "role_line", label: "Строка роли", max: 120 },
    { key: "lead", label: "О себе", multiline: true, max: 600 },
    { key: "mood", label: "Настроение / статус", max: 80 },
  ],
  spotlight: [
    { key: "kicker", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
    { key: "subtitle", label: "Подзаголовок", multiline: true, max: 400 },
  ],
  split: [
    { key: "kicker", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
    { key: "lead", label: "Подзаголовок", multiline: true, max: 400 },
    { key: "body", label: "Основной текст", multiline: true, max: 1000 },
    { key: "quote", label: "Цитата", max: 240 },
  ],
  marquee_banner: [
    { key: "kicker", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", multiline: true, max: 200 },
    { key: "sub", label: "Подпись", max: 160 },
  ],
  experience: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  projects: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  stack: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  interests: [{ key: "label", label: "Надпись", max: 80 }],
  contacts: [
    { key: "eyebrow", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
    { key: "title_muted", label: "Приглушённое продолжение", max: 160 },
  ],
  resume: [{ key: "label", label: "Текст ссылки", max: 120 }],
  now: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  shelf: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
    { key: "lead", label: "Описание", multiline: true, max: 400 },
  ],
  characters: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  top: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  challenge: [{ key: "label", label: "Заголовок", max: 80 }],
  quotes: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  playlist: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
    { key: "lead", label: "Описание", multiline: true, max: 400 },
  ],
  posts: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  video: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  carousel: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  collage: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  moodboard: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  gallery: [
    { key: "label", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  showcase: [
    { key: "kicker", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
  ],
  panorama: [
    { key: "billboard_text", label: "Текст билборда", max: 80 },
    { key: "billboard_cta", label: "Кнопка", max: 80 },
  ],
  ask: [
    { key: "kicker", label: "Надпись", max: 80 },
    { key: "title", label: "Заголовок", max: 160 },
    { key: "subtitle", label: "Подзаголовок", multiline: true, max: 400 },
  ],
};
