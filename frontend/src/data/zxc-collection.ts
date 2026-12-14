import { SAMPLE_ZXC_CATALOG } from "@/blocks/sample-zxc";
import {
  CatalogIndex,
  KIND_PATH,
  details,
  progressText,
  statusText,
  yearsText,
  type Post,
  type Title,
} from "@/lib/catalog/catalog";

export type ZxcMediaKind = "game" | "anime" | "film" | "series";

export const ZXC_KINDS: readonly ZxcMediaKind[] = ["game", "anime", "film", "series"];

export const ZXC_KIND_META: Record<
  ZxcMediaKind,
  { id: string; segment: string; eyebrow: string; title: string; intro: string; label: string }
> = {
  game: {
    id: "games",
    segment: KIND_PATH.game,
    eyebrow: "Единственный, кто может победить меня, это я сам",
    title: "Игры",
    intro:
      "Три мира, в которых оставлены тысячи часов: пепел Лотрика, неоновый дождь Найт-Сити и вечный мид на Shadow Fiend.",
    label: "Игры",
  },
  anime: {
    id: "anime",
    segment: KIND_PATH.anime,
    eyebrow: "1000-7 · Тайтлы, с которых всё началось",
    title: "Аниме",
    intro:
      "Мрачная классика, культовые антигерои и то самое аниме, после которого захотелось написать свой SDK для ранобэ.",
    label: "Аниме",
  },
  film: {
    id: "films",
    segment: KIND_PATH.film,
    eyebrow: "Нео-нуар · 35mm · Полуночный сеанс",
    title: "Фильмы",
    intro:
      "Кино для трёх часов ночи: одиночество в мегаполисе, синтвейв за рулём и сюжеты, которые не отпускают после титров.",
    label: "Фильмы",
  },
  series: {
    id: "series",
    segment: KIND_PATH.series,
    eyebrow: "Сезоны без права на паузу",
    title: "Сериалы",
    intro:
      "Терминалы, мрачные расследования и истории распада, где каждая серия держит напряжение до последнего кадра.",
    label: "Сериалы",
  },
};

export type ZxcMediaItem = {
  id: string;
  slug: string;
  kind: ZxcMediaKind;
  href: string;
  sampleHref: string;
  title: string;
  year: string;
  creator: string;
  rating: string;
  status: string;
  metric: string;
  image: string;
  summary: string;
  essay: string[];
  place: string;
  favoritePart: string;
  tags: readonly string[];
  raw: Title;
  details: ReturnType<typeof details>;
  posts: Post[];
};

const catalogIndex = new CatalogIndex(SAMPLE_ZXC_CATALOG);

function toZxcItem(t: Title): ZxcMediaItem {
  const kind = t.kind as ZxcMediaKind;
  const d = details(t);
  const seg = KIND_PATH[kind];
  const metric =
    t.kind === "game" && t.entry?.hours
      ? `${t.entry.hours.toLocaleString("ru-RU")} ч`
      : progressText(t) || yearsText(t);

  const rating = t.slug === "dota-2" ? "∞ / 10" : t.entry?.rating ? `${t.entry.rating} / 10` : "—";
  const status =
    t.slug === "dota-2" ? "0/13/0 SF MID" : t.entry ? statusText(t.kind, t.entry.status) : "";

  const essay = (t.entry?.notes || t.description)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    id: t.id,
    slug: t.slug,
    kind,
    href: `/zxc/${seg}/${t.slug}`,
    sampleHref: `/ui/sample/zxc/${seg}/${t.slug}`,
    title: t.name,
    year: yearsText(t),
    creator: t.creator,
    rating,
    status,
    metric,
    image: t.cover?.url ?? "/zxc/art-01.jpg",
    summary: t.description,
    essay,
    place: d.place,
    favoritePart: d.favorite_part,
    tags: t.genres,
    raw: t,
    details: d,
    posts: catalogIndex.postsAbout(t),
  };
}

export const ZXC_COLLECTION: readonly ZxcMediaItem[] = SAMPLE_ZXC_CATALOG.titles.map(toZxcItem);

export const ZXC_POSTS = SAMPLE_ZXC_CATALOG.posts.map((post) => {
  const linked = catalogIndex.get(post.title_id);
  const item = linked ? ZXC_COLLECTION.find((i) => i.id === linked.id) : undefined;
  return { ...post, item };
});

export function findZxcItem(segment: string, slug: string): ZxcMediaItem | undefined {
  return ZXC_COLLECTION.find((i) => KIND_PATH[i.kind] === segment && i.slug === slug);
}

export function findZxcById(id: string | null | undefined): ZxcMediaItem | undefined {
  if (!id) return undefined;
  return ZXC_COLLECTION.find((i) => i.id === id);
}

export function zxcNeighbors(item: ZxcMediaItem): { prev: ZxcMediaItem; next: ZxcMediaItem } {
  const idx = ZXC_COLLECTION.findIndex((i) => i.id === item.id);
  const len = ZXC_COLLECTION.length;
  return {
    prev: ZXC_COLLECTION[(idx - 1 + len) % len],
    next: ZXC_COLLECTION[(idx + 1) % len],
  };
}
