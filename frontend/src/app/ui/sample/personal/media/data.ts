import { SAMPLE_CATALOG, SAMPLE_PERSONAL_BLOCKS } from "@/blocks/sample-personal";
import type { AnyBlock } from "@/blocks/schemas";
import type { Catalog, MediaItem, Title } from "@/lib/catalog/catalog";

import { SAMPLE_PERSONAL_CONTENT } from "../content";

const mid = (n: number) => `0195f3a0-0000-7000-b000-${String(n).padStart(12, "0")}`;

const COVERS = [
  { id: mid(1), url: "/demo/arches.webp", width: 1200, height: 800 },
  { id: mid(2), url: "/demo/candles.webp", width: 1200, height: 800 },
  { id: mid(3), url: "/demo/forest.webp", width: 1200, height: 800 },
  { id: mid(4), url: "/demo/moon.webp", width: 1200, height: 800 },
  { id: mid(5), url: "/demo/rose.webp", width: 1200, height: 800 },
  { id: mid(6), url: "/demo/ink.webp", width: 1200, height: 800 },
] as const;

const ANIM_GIF = { id: mid(20), url: "/demo/ember.webp", width: 480, height: 270 };
const DEMO_VIDEO = { id: mid(21), url: "/demo/fog.mp4", width: 960, height: 540 };
const DEMO_AUDIO = { id: mid(22), url: "/demo/theme.wav", width: null, height: null };

const GALLERY_MEDIA: MediaItem[] = [
  {
    kind: "image",
    media: COVERS[0],
    embed: null,
    poster: null,
    mode: "player",
    caption: "Анор Лондо · изображение WebP (клик — лайтбокс)",
  },
  {
    kind: "image",
    media: ANIM_GIF,
    embed: null,
    poster: null,
    mode: "player",
    caption: "Анимированный WebP (сконвертирован из GIF)",
  },
  {
    kind: "video",
    media: DEMO_VIDEO,
    embed: null,
    poster: COVERS[2],
    mode: "player",
    caption: "Загруженный клип MP4 · плеер в лайтбоксе",
  },
  {
    kind: "video",
    media: DEMO_VIDEO,
    embed: null,
    poster: COVERS[3],
    mode: "loop",
    caption: "Загруженный клип MP4 · беззвучная петля",
  },
  {
    kind: "embed",
    media: null,
    embed: { provider: "youtube", id: "cWBwFhUv1-8", hash: "" },
    poster: null,
    mode: "player",
    caption: "Встроенное видео YouTube",
  },
  {
    kind: "image",
    media: COVERS[1],
    embed: null,
    poster: null,
    mode: "player",
    caption: "Храм Огня",
  },
  {
    kind: "image",
    media: COVERS[3],
    embed: null,
    poster: null,
    mode: "player",
    caption: "Иритилл Холодной долины",
  },
];

function enrichTitle(title: Title, index: number): Title {
  const cover = title.cover ?? COVERS[index % COVERS.length];
  if (!title.entry) return { ...title, cover };

  const details = { ...title.entry.details };

  if (details.bosses?.length) {
    details.bosses = details.bosses.map((boss, i) => ({
      ...boss,
      avatar: boss.avatar ?? COVERS[(i + 1) % COVERS.length],
    }));
  }

  if (details.tracks?.length) {
    details.tracks = details.tracks.map((track, i) => ({
      ...track,
      audio: i === 0 ? DEMO_AUDIO : (track.audio ?? null),
    }));
  }

  if (title.slug === "dark-souls") {
    details.hero_video = DEMO_VIDEO;
    details.trailer = {
      source: "embed",
      embed: { provider: "youtube", id: "cWBwFhUv1-8", hash: "" },
      file: null,
      poster: null,
      title: "Трейлер серии Dark Souls",
    };
    details.media = GALLERY_MEDIA;
  }

  return {
    ...title,
    cover,
    entry: {
      ...title.entry,
      details,
    },
  };
}

const POST_MEDIA: MediaItem[] = [
  {
    kind: "image",
    media: COVERS[0],
    embed: null,
    poster: null,
    mode: "player",
    caption: "Скриншот из прохождения",
  },
  {
    kind: "image",
    media: ANIM_GIF,
    embed: null,
    poster: null,
    mode: "player",
    caption: "Анимация GIF → WebP",
  },
  {
    kind: "video",
    media: DEMO_VIDEO,
    embed: null,
    poster: COVERS[2],
    mode: "player",
    caption: "Клип из игры (MP4)",
  },
];

export const MEDIA_DEMO_CATALOG: Catalog = {
  titles: SAMPLE_CATALOG.titles.map(enrichTitle),
  posts: SAMPLE_CATALOG.posts.map((post, i) => ({
    ...post,
    media: i === 0 ? POST_MEDIA : [GALLERY_MEDIA[0]],
  })),
};

const enrichedBlocks: AnyBlock[] = SAMPLE_PERSONAL_BLOCKS.map((block) => {
  if (block.type === "playlist") {
    return {
      ...block,
      settings: {
        ...block.settings,
        items: block.settings.items.map((item, i) => ({
          ...item,
          audio: i < 2 ? DEMO_AUDIO : null,
          url: i === 0 ? "https://zxc.ru.net" : item.url,
        })),
      },
    };
  }
  return block;
});

export const MEDIA_DEMO_CONTENT = {
  ...SAMPLE_PERSONAL_CONTENT,
  pages: [
    {
      path: "",
      title: "Саша Орлов · демо медиа",
      blocks: enrichedBlocks as unknown as Record<string, unknown>[],
    },
    SAMPLE_PERSONAL_CONTENT.pages[1],
  ],
};
