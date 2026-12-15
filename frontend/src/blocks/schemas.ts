/**
 * Block registry, server-safe part: zod schemas (mirror of backend
 * `sites/application/blocks.py`), defaults and library metadata.
 * Renders live in `renderers.tsx`, editors in `editors.tsx`.
 */
import { z } from "zod";

import type { IconName } from "@/components/ui/Icon";
import { PARTICLE_MODES } from "@/components/public/AtmosphereLayer";
import { DECOR_KINDS } from "@/components/public/DecorArt";
import { FASTENERS, FRAME_STYLES, MEDIA_SHAPES } from "@/components/public/PhotoFrame";
import { EMBED_PROVIDERS, PROVIDER_NAMES } from "@/lib/embed";
import { BODY_FONT_IDS, FONT_IDS } from "@/lib/theme/fonts";
import { PATTERNS } from "@/lib/theme/patterns";

export { DECOR_KINDS, FASTENERS, FRAME_STYLES, MEDIA_SHAPES, PARTICLE_MODES };

export const AUDIO_SKINS = ["default", "vinyl", "apple-glass", "scarlet", "cassette"] as const;
export type AudioSkin = (typeof AUDIO_SKINS)[number];

export const BOARD_SURFACES = [
  "dark-dots",
  "light-dots",
  "paper-warm",
  "cork",
  "chalkboard",
  "glass",
  "whiteboard",
  "wiregrid",
  "velvet",
  "scrapbook",
  "darkroom-35mm",
  "vogue-editorial",
  "cyber-noir",
] as const;
export type BoardSurface = (typeof BOARD_SURFACES)[number];

export const GRID_STYLES = ["dots", "lines", "none"] as const;
export const NOTE_TONES = ["cream", "rose", "amber", "sage", "lavender", "dark", "custom"] as const;
export type NoteTone = (typeof NOTE_TONES)[number];
export const GARLAND_STYLES = ["edison", "g40", "fairy", "rose", "neon"] as const;
export const STRING_STYLES = ["string", "dashed", "arrow"] as const;
export const STROKE_TOOLS = ["chalk", "pen", "marker"] as const;
export const STROKE_LAYERS = ["under", "over"] as const;
export const SHOWCASE_STYLES = ["carpet", "gallery", "neon-runway"] as const;
export const PHONE_THEMES = [
  "obsidian",
  "titanium",
  "rose-gold",
  "silver",
  "midnight",
  "cream",
] as const;
export type PhoneTheme = (typeof PHONE_THEMES)[number];
export const CARD_ASPECTS = ["3:4", "4:5", "1:1", "4:3", "16:9", "9:16"] as const;
export type CardAspect = (typeof CARD_ASPECTS)[number];

const SAFE_URL = /^(https?:\/\/|mailto:|tel:|tg:\/\/|#)[^\s<>"']*$/i;

const short = z.string().trim().max(80);
const line = z.string().trim().max(160);
const text = z.string().trim().max(1200);
const hex = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Цвет в формате #rrggbb")
  .transform((v) => v.toLowerCase());
const optHex = hex.nullable().default(null);
const safeUrl = z
  .string()
  .trim()
  .max(500)
  .regex(SAFE_URL, "Ссылка должна начинаться с https://, mailto:, tel:, tg:// или #");

export const linkSchema = z.object({
  label: short,
  url: z
    .string()
    .trim()
    .max(500)
    .regex(SAFE_URL, "Ссылка должна начинаться с https://, mailto:, tel:, tg:// или #"),
});
export type Link = z.infer<typeof linkSchema>;

export const mediaRefSchema = z.object({
  id: z.string().uuid(),
  url: z.string().regex(/^\/media\/[A-Za-z0-9/_.-]+$/),
  width: z.number().int().nullable().optional(),
  height: z.number().int().nullable().optional(),
});
export type MediaRef = z.infer<typeof mediaRefSchema>;

export const HERO_LAYOUTS = [
  "card",
  "collage",
  "fullscreen",
  "editorial",
  "dual-art",
  "poster",
] as const;
export type HeroLayout = (typeof HERO_LAYOUTS)[number];
export const HERO_NOTE_POSITIONS = [
  "bottom-left",
  "bottom-center",
  "bottom-right",
  "center",
] as const;
export type HeroNotePosition = (typeof HERO_NOTE_POSITIONS)[number];

export const heroSchema = z.object({
  label: short.default(""),
  title: line.min(1, "Введите заголовок"),
  lead: text.default(""),
  primary: linkSchema.nullable().default(null),
  secondary: linkSchema.nullable().default(null),
  card_name: short.default(""),
  card_role: short.default(""),
  avatar: mediaRefSchema.nullable().default(null),
  chips: z.array(short).max(6).default([]),
  pattern: z.enum(PATTERNS).default("rings"),
  layout: z.enum(HERO_LAYOUTS).default("card"),
  media: z.array(mediaRefSchema).max(6).default([]),
  background: mediaRefSchema.nullable().default(null),
  background_mobile: mediaRefSchema.nullable().default(null),
  bg_pos_x: z.number().int().min(0).max(100).default(50),
  bg_pos_y: z.number().int().min(0).max(100).default(50),
  dim: z.number().int().min(0).max(90).default(45),
  align: z.enum(["left", "center"]).default("left"),
  // Editorial hero (misawq.ru style).
  edge_fade: z.boolean().default(true),
  chalk_tag: short.default(""),
  note_position: z.enum(HERO_NOTE_POSITIONS).default("bottom-left"),
  accent_color: optHex,
  scroll_label: short.default(""),
  scroll_href: safeUrl.nullable().default(null),
  // Dual-art hero (zxc.guru style).
  art_left: mediaRefSchema.nullable().default(null),
  art_right: mediaRefSchema.nullable().default(null),
  mirror_right: z.boolean().default(true),
  top_badge: short.default(""),
  side_note: short.default(""),
  // Poster hero (50/50 editorial poster).
  poster_frame: z.enum(FRAME_STYLES).default("clean"),
  poster_shape: z.enum(MEDIA_SHAPES).default("rect"),
  poster_fastener: z.enum(FASTENERS).default("none"),
  poster_aspect: z.enum(CARD_ASPECTS).default("4:5"),
  poster_caption: short.default(""),
});

export const factsSchema = z.object({
  items: z
    .array(z.object({ value: z.string().trim().min(1, "Нужно значение").max(16), label: line }))
    .min(1)
    .max(10),
});

export const experienceSchema = z.object({
  label: short.default(""),
  title: line.default(""),
  items: z
    .array(
      z.object({
        title: short.min(1, "Введите название"),
        text: text.default(""),
        current: z.boolean().default(false),
      }),
    )
    .min(1)
    .max(20),
});

export const projectsSchema = z.object({
  layout: z.enum(["grid", "zxc", "list"]).default("grid"),
  label: short.default(""),
  title: line.default(""),
  all_link: linkSchema.nullable().default(null),
  items: z
    .array(
      z.object({
        label: short.default(""),
        title: short.min(1, "Введите название"),
        text: text.default(""),
        tags: z.array(short).max(8).default([]),
        link: linkSchema.nullable().default(null),
      }),
    )
    .min(1)
    .max(12),
});

export const interestsSchema = z.object({
  label: short.default(""),
  items: z.array(short).min(1, "Добавьте хотя бы один тег").max(24),
});

export const GRADES = ["", "intern", "junior", "middle", "senior", "lead", "expert"] as const;
export type Grade = (typeof GRADES)[number];

export const stackSchema = z.object({
  label: short.default(""),
  title: line.default(""),
  items: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Введите навык").max(40),
        grade: z.enum(GRADES).default(""),
        /** Self-assessment for the progress bar; 0 hides the bar. */
        level: z.number().int().min(0).max(100).default(0),
        note: short.default(""),
      }),
    )
    .min(1, "Добавьте хотя бы один навык")
    .max(24),
});

export const CONTACT_KINDS = [
  "telegram",
  "github",
  "email",
  "phone",
  "vk",
  "linkedin",
  "website",
] as const;
export type ContactKind = (typeof CONTACT_KINDS)[number];

export const contactsSchema = z.object({
  layout: z.enum(["cards", "zxc"]).default("cards"),
  eyebrow: short.default(""),
  title: line.min(1, "Введите заголовок"),
  title_muted: short.default(""),
  background: mediaRefSchema.nullable().default(null),
  items: z
    .array(
      z.object({
        kind: z.enum(CONTACT_KINDS),
        label: short,
        value: short.min(1, "Введите значение"),
        url: linkSchema.shape.url,
      }),
    )
    .min(1)
    .max(8),
});

export const resumeSchema = z.object({
  label: short.min(1, "Введите подпись"),
  /** null until the PDF is uploaded; such a block renders nothing. */
  file: mediaRefSchema.nullable().default(null),
});

// --- personal blocks: presentation only, the data comes from the owner's catalog ---------

export const TITLE_KINDS = ["game", "book", "anime", "series", "film"] as const;
const titleKind = z.enum(TITLE_KINDS);
const uuid = z.string().uuid();

export const profileSchema = z.object({
  layout: z.enum(["banner", "zxc"]).default("banner"),
  cover: mediaRefSchema.nullable().default(null),
  avatar: mediaRefSchema.nullable().default(null),
  eyebrow: short.default(""),
  index_text: short.default(""),
  title: line.min(1, "Введите заголовок"),
  role_line: short.default(""),
  lead: text.default(""),
  mood: short.default(""),
  side_note: short.default(""),
  art_left: mediaRefSchema.nullable().default(null),
  art_right: mediaRefSchema.nullable().default(null),
  mirror_right: z.boolean().default(true),
  cta: linkSchema.nullable().default(null),
  pattern: z.enum(PATTERNS).default("glow"),
});

export const nowSchema = z.object({
  label: short.default(""),
  kinds: z
    .array(titleKind)
    .min(1, "Выберите хотя бы одну полку")
    .max(5)
    .default([...TITLE_KINDS]),
  limit: z.number().int().min(1).max(6).default(3),
});

export const SHELF_STYLES = [
  "cards",
  "bento",
  "spines",
  "tickets",
  "tracker",
  "zxc",
  "magazine",
  "strip",
  "ledger",
] as const;
export type ShelfStyle = (typeof SHELF_STYLES)[number];

export const shelfSchema = z.object({
  kind: titleKind,
  style: z.enum(SHELF_STYLES).default("cards"),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(4),
  label: short.default(""),
  title: line.default(""),
  lead: text.default(""),
  controls: z.boolean().default(false),
  limit: z.number().int().min(1).max(60).default(12),
  all_link: linkSchema.nullable().default(null),
});

export const charactersSchema = z.object({
  label: short.default(""),
  title: line.default(""),
});

export const topSchema = z.object({
  label: short.default(""),
  title: line.default(""),
  items: z.array(uuid).min(1, "Выберите хотя бы один тайтл").max(10),
});

export const challengeSchema = z.object({
  label: short.default(""),
  kind: titleKind.default("book"),
  year: z.number().int().min(2000).max(2100),
  goal: z.number().int().min(1, "Цель — хотя бы 1").max(1000),
});

export const quotesSchema = z.object({
  layout: z.enum(["cards", "editorial"]).default("cards"),
  label: short.default(""),
  title: line.default(""),
  items: z
    .array(
      z.object({
        text: z.string().trim().min(1, "Введите цитату").max(1200),
        source: line.default(""),
        title_id: uuid.nullable().default(null),
      }),
    )
    .min(1)
    .max(20),
});

export const audioRefSchema = mediaRefSchema.extend({
  url: z.string().regex(/^\/media\/[A-Za-z0-9/_.-]+\.(mp3|wav|ogg|flac|m4a)$/, "Нужен аудиофайл"),
});
export type AudioRef = z.infer<typeof audioRefSchema>;

export const PLAYLIST_LAYOUTS = ["deck", "vinyl", "list"] as const;
export type PlaylistLayout = (typeof PLAYLIST_LAYOUTS)[number];

export const playlistSchema = z.object({
  layout: z.enum(PLAYLIST_LAYOUTS).default("deck"),
  label: short.default(""),
  title: line.default(""),
  lead: text.default(""),
  items: z
    .array(
      z.object({
        track: short.min(1, "Введите название трека"),
        artist: short.default(""),
        title_id: uuid.nullable().default(null),
        cover: mediaRefSchema.nullable().default(null),
        url: linkSchema.shape.url.nullable().default(null),
        audio: audioRefSchema.nullable().default(null),
        audio_url: z
          .string()
          .trim()
          .max(500)
          .regex(/^https?:\/\/[^\s<>"']+$/i, "Ссылка на аудио должна начинаться с https://")
          .nullable()
          .default(null),
        duration: z.string().trim().max(16).default(""),
      }),
    )
    .min(1)
    .max(30),
});

export const postsSchema = z.object({
  layout: z.enum(["grid", "editorial", "list"]).default("grid"),
  label: short.default(""),
  title: line.default(""),
  kind: z.enum(["all", "review", "note"]).default("all"),
  limit: z.number().int().min(1).max(24).default(6),
});

// --- media blocks (any site) ------------------------------------------------

export const videoRefSchema = mediaRefSchema.extend({
  url: z.string().regex(/^\/media\/[A-Za-z0-9/_.-]+\.(mp4|webm)$/, "Нужен ролик MP4 или WebM"),
});

/** A clip or a picture: carousels hold both. */
export function isVideo(media: { url: string }): boolean {
  return /\.(mp4|webm)$/i.test(media.url);
}

export const embedSchema = z
  .object({
    provider: z.enum(EMBED_PROVIDERS),
    id: z.string().max(64),
    hash: z
      .string()
      .regex(/^[0-9a-f]{0,40}$/)
      .default(""),
  })
  .refine(
    (e) =>
      ({
        youtube: /^[A-Za-z0-9_-]{11}$/,
        vk: /^-?\d{1,20}_\d{1,20}$/,
        rutube: /^[0-9a-f]{32}$/,
      })[e.provider].test(e.id),
    "Ссылка не похожа на видео",
  );

export const ASPECTS = ["16:9", "9:16", "4:3", "1:1", "21:9"] as const;
export type Aspect = (typeof ASPECTS)[number];

export const videoSchema = z.object({
  label: short.default(""),
  title: line.default(""),
  lead: text.default(""),
  source: z.enum(["embed", "file"]).default("embed"),
  embed: embedSchema.nullable().default(null),
  file: videoRefSchema.nullable().default(null),
  poster: mediaRefSchema.nullable().default(null),
  mode: z.enum(["player", "loop"]).default("player"),
  aspect: z.enum(ASPECTS).default("16:9"),
});

// --- collage: tiles on a 12-column grid (4 on phones), mirror of backend ------

export const DESKTOP_COLUMNS = 12;
export const PHONE_COLUMNS = 4;
export const MAX_ROW = 60;
export const MAX_SPAN_ROWS = 24;

const placeSchema = z.object({
  x: z
    .number()
    .int()
    .min(0)
    .max(DESKTOP_COLUMNS - 1),
  y: z
    .number()
    .int()
    .min(0)
    .max(MAX_ROW - 1),
  w: z.number().int().min(1).max(DESKTOP_COLUMNS),
  h: z.number().int().min(1).max(MAX_SPAN_ROWS),
});
export type Place = z.infer<typeof placeSchema>;

export const TILE_KINDS = ["image", "video", "embed", "audio", "text", "button"] as const;
export type TileKind = (typeof TILE_KINDS)[number];

export const tileSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]{1,16}$/),
    kind: z.enum(TILE_KINDS),
    media: mediaRefSchema.nullable().default(null),
    embed: embedSchema.nullable().default(null),
    audio_url: z
      .string()
      .trim()
      .max(500)
      .regex(/^https?:\/\/[^\s<>"']+$/i)
      .nullable()
      .default(null),
    audio_file: mediaRefSchema.nullable().default(null),
    audio_title: short.default(""),
    audio_artist: short.default(""),
    audio_animation: z.enum(["none", "equalizer", "vinyl"]).default("equalizer"),
    audio_progress: z.enum(["line", "wave", "segments"]).default("line"),
    audio_skin: z.enum(AUDIO_SKINS).default("default"),
    audio_color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default("#b8ff3b"),
    audio_background: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default("#171a20"),
    text: text.default(""),
    text_style: z.enum(["heading", "body", "quote", "label"]).default("body"),
    text_font: z.enum(FONT_IDS).nullable().default(null),
    text_size: z.number().int().min(10).nullable().default(null),
    text_color: z
      .string()
      .trim()
      .regex(/^#[0-9a-fA-F]{6}$/, "Цвет в формате #rrggbb")
      .transform((v) => v.toLowerCase())
      .nullable()
      .default(null),
    align: z.enum(["left", "center", "right"]).default("left"),
    link: linkSchema.nullable().default(null),
    fill: z.enum(["none", "surface", "accent"]).default("none"),
    fit: z.enum(["cover", "contain"]).default("cover"),
    rounded: z.boolean().default(true),
    frame_style: z.enum(FRAME_STYLES).nullable().default(null),
    frame_color: z
      .string()
      .trim()
      .regex(/^#[0-9a-fA-F]{6}$/, "Цвет в формате #rrggbb")
      .transform((v) => v.toLowerCase())
      .nullable()
      .default(null),
    frame_bg: z
      .string()
      .trim()
      .regex(/^#[0-9a-fA-F]{6}$/, "Цвет в формате #rrggbb")
      .transform((v) => v.toLowerCase())
      .nullable()
      .default(null),
    frame_width: z.number().int().min(1).max(12).default(2),
    shape: z.enum(MEDIA_SHAPES).default("rect"),
    fastener: z.enum(FASTENERS).default("none"),
    fastener_color: z
      .string()
      .trim()
      .regex(/^#[0-9a-fA-F]{6}$/, "Цвет в формате #rrggbb")
      .transform((v) => v.toLowerCase())
      .nullable()
      .default(null),
    caption: short.default(""),
    caption_color: z
      .string()
      .trim()
      .regex(/^#[0-9a-fA-F]{6}$/, "Цвет в формате #rrggbb")
      .transform((v) => v.toLowerCase())
      .nullable()
      .default(null),
    rotation: z.number().int().min(-45).max(45).default(0),
    alt: short.default(""),
    desktop: placeSchema,
    phone: placeSchema.nullable().default(null),
    layer: z.number().int().min(0).max(10).default(1),
  })
  .refine((t) => t.desktop.x + t.desktop.w <= DESKTOP_COLUMNS, "Плитка шире сетки")
  .refine((t) => !t.phone || t.phone.x + t.phone.w <= PHONE_COLUMNS, "Плитка шире сетки телефона");
export type Tile = z.infer<typeof tileSchema>;

export const collageSchema = z.object({
  label: short.default(""),
  title: line.default(""),
  tiles: z
    .array(tileSchema)
    .max(24)
    .default([])
    .refine((tiles) => new Set(tiles.map((t) => t.id)).size === tiles.length, "Повтор плитки"),
  cell: z.enum(["s", "m", "l"]).default("m"),
  gap: z.enum(["none", "s", "m"]).default("s"),
  phone: z.enum(["auto", "custom"]).default("auto"),
  bleed: z.boolean().default(false),
});

export const carouselSchema = z.object({
  label: short.default(""),
  title: line.default(""),
  items: z
    .array(
      z.object({
        media: mediaRefSchema,
        alt: short.default(""),
        link: linkSchema.nullable().default(null),
      }),
    )
    .max(30)
    .default([]),
  mode: z.enum(["slides", "marquee"]).default("slides"),
  autoplay: z.boolean().default(true),
  interval: z.number().int().min(2).max(15).default(5),
  speed: z.number().int().min(10).max(120).default(40),
  direction: z.enum(["left", "right"]).default("left"),
  height: z.enum(["s", "m", "l"]).default("m"),
  pause_on_hover: z.boolean().default(true),
});

// --- section appearance (any block; mirror of backend `Appearance`) ------------

export const SECTION_BACKGROUNDS = [
  "none",
  "surface",
  "accent",
  "color",
  "gradient",
  "image",
  "video",
  "pattern",
] as const;
export const SECTION_SPACES = ["none", "s", "m", "l"] as const;
export const SECTION_DIVIDERS = ["none", "line", "ornament"] as const;

export const appearanceSchema = z.object({
  background: z.enum(SECTION_BACKGROUNDS).default("none"),
  color: hex.default("#121722"),
  color2: hex.default("#05070b"),
  angle: z.number().int().min(0).max(360).default(180),
  image: mediaRefSchema.nullable().default(null),
  video: videoRefSchema.nullable().default(null),
  dim: z.number().int().min(0).max(90).default(45),
  pattern: z.enum(PATTERNS).default("dots"),
  space: z.enum(SECTION_SPACES).default("none"),
  divider: z.enum(SECTION_DIVIDERS).default("none"),
  heading_font: z.enum(["", ...FONT_IDS]).default(""),
  body_font: z.enum(["", ...BODY_FONT_IDS]).default(""),
});
export type Appearance = z.output<typeof appearanceSchema>;
export const DEFAULT_APPEARANCE: Appearance = appearanceSchema.parse({});

// --- moodboard: free-form interactive canvas (mirror of backend MoodboardSettings) ---

const boardId = z.string().regex(/^[a-z0-9_-]{1,24}$/);

export const moodboardItemSchema = z.object({
  id: boardId,
  kind: z.enum(["photo", "video", "note", "text", "audio", "decor"]),
  x: z.number().min(-4000).max(8000).default(80),
  y: z.number().min(-4000).max(8000).default(80),
  w: z.number().min(48).max(1200).default(240),
  rot: z.number().min(-180).max(180).default(0),
  z: z.number().int().min(0).max(200).default(2),
  media: mediaRefSchema.nullable().default(null),
  aspect: z.enum(CARD_ASPECTS).default("3:4"),
  frame_style: z.enum(FRAME_STYLES).default("polaroid"),
  frame_color: optHex,
  frame_bg: optHex,
  frame_width: z.number().int().min(1).max(12).default(2),
  shape: z.enum(MEDIA_SHAPES).default("rect"),
  fastener: z.enum(FASTENERS).default("tape-top"),
  fastener_color: optHex,
  caption: short.default(""),
  caption_color: optHex,
  muted: z.boolean().default(true),
  text: text.default(""),
  note_tone: z.enum(NOTE_TONES).default("rose"),
  note_bg: optHex,
  note_color: optHex,
  text_font: z.enum(FONT_IDS).nullable().default(null),
  text_size: z.number().int().min(10).max(120).default(24),
  text_color: optHex,
  align: z.enum(["left", "center", "right"]).default("left"),
  audio_file: mediaRefSchema.nullable().default(null),
  audio_url: z
    .string()
    .trim()
    .max(500)
    .regex(/^https?:\/\/[^\s<>"']+$/i)
    .nullable()
    .default(null),
  audio_title: short.default(""),
  audio_artist: short.default(""),
  audio_skin: z.enum(AUDIO_SKINS).default("vinyl"),
  audio_color: optHex,
  audio_background: optHex,
  decor_kind: z.enum(DECOR_KINDS).default("sticker-sparkles"),
  decor_color: optHex,
  flip_x: z.boolean().default(false),
});

export const moodboardFrameSchema = z.object({
  id: boardId,
  title: short.default("Zone"),
  x: z.number().min(-4000).max(8000).default(40),
  y: z.number().min(-4000).max(8000).default(40),
  w: z.number().min(160).max(3000).default(520),
  h: z.number().min(120).max(3000).default(380),
  material: z
    .enum(["dark", "cork", "chalkboard", "glass", "whiteboard", "wiregrid", "velvet"])
    .default("cork"),
  color: optHex,
});

export const moodboardStringSchema = z.object({
  id: boardId,
  x1: z.number().min(-4000).max(8000),
  y1: z.number().min(-4000).max(8000),
  x2: z.number().min(-4000).max(8000),
  y2: z.number().min(-4000).max(8000),
  color: hex.default("#e63946"),
  sag: z.number().min(0).max(240).default(32),
  style: z.enum(STRING_STYLES).default("string"),
});

export const moodboardGarlandSchema = z.object({
  id: boardId,
  x1: z.number().min(-4000).max(8000),
  y1: z.number().min(-4000).max(8000),
  x2: z.number().min(-4000).max(8000),
  y2: z.number().min(-4000).max(8000),
  sag: z.number().min(0).max(260).default(64),
  style: z.enum(GARLAND_STYLES).default("edison"),
  color: optHex,
  brightness: z.number().int().min(20).max(150).default(100),
  flicker: z.boolean().default(true),
});

export const moodboardStrokeSchema = z.object({
  id: boardId,
  layer: z.enum(STROKE_LAYERS).default("over"),
  tool: z.enum(STROKE_TOOLS).default("chalk"),
  color: hex.default("#ffe2e3"),
  width: z.number().int().min(1).max(36).default(5),
  glow: z.number().int().min(0).max(32).default(10),
  points: z
    .array(z.tuple([z.number(), z.number()]))
    .min(2)
    .max(250),
});

export const moodboardSchema = z.object({
  label: short.default(""),
  title: line.default(""),
  height: z.number().int().min(360).max(1200).default(640),
  surface: z.enum(BOARD_SURFACES).default("dark-dots"),
  grid_style: z.enum(GRID_STYLES).default("dots"),
  bg_color: optHex,
  bg_image: mediaRefSchema.nullable().default(null),
  bg_video: videoRefSchema.nullable().default(null),
  bg_opacity: z.number().int().min(10).max(100).default(100),
  bg_blur: z.number().int().min(0).max(32).default(0),
  particles: z.enum(PARTICLE_MODES).default("none"),
  show_minimap: z.boolean().default(true),
  allow_zoom: z.boolean().default(true),
  items: z.array(moodboardItemSchema).max(60).default([]),
  frames: z.array(moodboardFrameSchema).max(12).default([]),
  strings: z.array(moodboardStringSchema).max(30).default([]),
  garlands: z.array(moodboardGarlandSchema).max(10).default([]),
  strokes: z.array(moodboardStrokeSchema).max(120).default([]),
});

// --- editorial, showcase & panorama blocks (mirror of backend) ----------------

export const spotlightSchema = z.object({
  kicker: short.default(""),
  title: line.min(1, "Введите заголовок"),
  subtitle: text.default(""),
  bg_color: optHex,
  glow_color: optHex,
  glow_opacity: z.number().int().min(0).max(80).default(16),
  marquee_enabled: z.boolean().default(true),
  marquee_line1: line.default(""),
  marquee_line2: line.default(""),
  marquee_color: optHex,
  marquee_stroke: optHex,
  marquee_opacity: z.number().int().min(0).max(60).default(14),
  marquee_speed: z.number().int().min(12).max(90).default(38),
  press_items: z
    .array(z.object({ label: short, value: short }))
    .max(6)
    .default([]),
  masthead_left: short.default(""),
  masthead_right: short.default(""),
  frame_style: z.enum(FRAME_STYLES).default("clean"),
  frame_color: optHex,
  frame_bg: optHex,
  show_hud: z.boolean().default(true),
  autograph_text: short.default(""),
  autograph_image: mediaRefSchema.nullable().default(null),
  autograph_color: optHex,
  autograph_glow: z.boolean().default(true),
  cutout_image: mediaRefSchema.nullable().default(null),
  cutout_width: z.number().int().min(80).max(360).default(180),
  thumbs: z
    .array(
      z.object({
        media: mediaRefSchema,
        tag: short.default(""),
        badge: short.default(""),
      }),
    )
    .max(8)
    .default([]),
});

export const galleryItemSchema = z.object({
  media: mediaRefSchema,
  caption: short.default(""),
  alt: short.default(""),
  frame_style: z.enum(FRAME_STYLES).nullable().default(null),
  frame_color: optHex,
  frame_bg: optHex,
  shape: z.enum(MEDIA_SHAPES).nullable().default(null),
  fastener: z.enum(FASTENERS).nullable().default(null),
  fastener_color: optHex,
  rotation: z.number().int().min(-15).max(15).nullable().default(null),
});

export const gallerySchema = z.object({
  label: short.default(""),
  title: line.default(""),
  lead: text.default(""),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(3),
  aspect: z.enum(CARD_ASPECTS).default("3:4"),
  frame_style: z.enum(FRAME_STYLES).default("polaroid"),
  frame_color: optHex,
  frame_bg: optHex,
  frame_width: z.number().int().min(1).max(12).default(2),
  shape: z.enum(MEDIA_SHAPES).default("rect"),
  fastener: z.enum(FASTENERS).default("none"),
  fastener_color: optHex,
  caption_color: optHex,
  show_captions: z.boolean().default(true),
  show_hud: z.boolean().default(false),
  tilt: z.boolean().default(false),
  lightbox: z.boolean().default(true),
  items: z.array(galleryItemSchema).max(24).default([]),
});

export const splitSchema = z.object({
  layout: z.enum(["image-right", "image-left", "zxc-about"]).default("image-right"),
  kicker: short.default(""),
  title: line.min(1, "Введите заголовок"),
  lead: text.default(""),
  body: text.default(""),
  quote: text.default(""),
  caption: short.default(""),
  tags: z.array(short).max(12).default([]),
  button: linkSchema.nullable().default(null),
  media: mediaRefSchema.nullable().default(null),
  aspect: z.enum(CARD_ASPECTS).default("4:5"),
  frame_style: z.enum(FRAME_STYLES).default("clean"),
  frame_color: optHex,
  frame_bg: optHex,
  frame_width: z.number().int().min(1).max(12).default(2),
  shape: z.enum(MEDIA_SHAPES).default("rect"),
  fastener: z.enum(FASTENERS).default("none"),
  fastener_color: optHex,
  show_hud: z.boolean().default(true),
  hud_left: short.default("REC · STORY"),
  hud_right: short.default("35MM"),
  accent_color: optHex,
});

export const marqueeBannerSchema = z.object({
  kicker: short.default(""),
  title: line.min(1, "Введите заголовок"),
  sub: line.default(""),
  button: linkSchema.nullable().default(null),
  align: z.enum(["left", "center", "right"]).default("center"),
  marquee_enabled: z.boolean().default(true),
  marquee_line1: line.default(""),
  marquee_line2: line.default(""),
  marquee_color: optHex,
  marquee_stroke: optHex,
  marquee_opacity: z.number().int().min(0).max(60).default(18),
  marquee_speed: z.number().int().min(12).max(90).default(36),
  accent_color: optHex,
  bg_color: optHex,
});

export const showcaseStandSchema = z.object({
  id: boardId,
  title: line.min(1, "Введите название"),
  kicker: short.default(""),
  badge: short.default(""),
  meta: short.default(""),
  cta: short.default("Открыть"),
  accent_color: hex.default("#ffe2e3"),
  poster: mediaRefSchema.nullable().default(null),
  frame_style: z.enum(FRAME_STYLES).default("clean"),
  link: linkSchema.nullable().default(null),
  board_block_id: z.string().max(64).default(""),
});

export const showcaseSchema = z.object({
  kicker: short.default(""),
  title: line.default(""),
  style: z.enum(SHOWCASE_STYLES).default("carpet"),
  runner_color: hex.default("#c81422"),
  show_runner: z.boolean().default(true),
  show_ropes: z.boolean().default(true),
  flashes: z.boolean().default(true),
  stands: z.array(showcaseStandSchema).max(12).default([]),
});

export const panoramaSchema = z.object({
  panorama: mediaRefSchema.nullable().default(null),
  vehicle: mediaRefSchema.nullable().default(null),
  scroll_height: z.number().int().min(180).max(460).default(280),
  edge_fades: z.boolean().default(true),
  show_billboard: z.boolean().default(true),
  billboard_text: short.default("Let's Start"),
  billboard_cta: short.default(""),
  billboard_href: linkSchema.shape.url.nullable().default(null),
  billboard_color: hex.default("#ffe678"),
  billboard_bg: hex.default("#1a1412"),
  billboard_bulbs: z.boolean().default(true),
  show_hud: z.boolean().default(true),
  hud_start: short.default("START"),
  hud_end: short.default("FINISH"),
  theme_tint: hex.default("#0b0812"),
});

export const askSchema = z.object({
  kicker: short.default(""),
  title: line.default("Задай вопрос"),
  subtitle: text.default(""),
  phone_theme: z.enum(PHONE_THEMES).default("obsidian"),
  accent_color: optHex,
  bubble_in_color: optHex,
  bubble_out_color: optHex,
  show_artifacts: z.boolean().default(true),
  polaroid_media: mediaRefSchema.nullable().default(null),
  polaroid_tag: short.default(""),
  polaroid_style: z.enum(FRAME_STYLES).default("polaroid"),
  ticket_eyebrow: short.default("ADMIT ONE"),
  ticket_title: short.default("Secret Inbox"),
  ticket_sub: short.default("VIP LINE"),
  owner_name: short.default(""),
  inbox_title: short.default("Сообщения"),
  phone_note: short.default("или просто расскажи секрет..."),
  chalk_lead: short.default("Напиши анонимно"),
  form_title: short.default("Новое сообщение"),
  form_badge: short.default("100% анонимно"),
  alias_placeholder: short.default("Подпись (необязательно)"),
  question_placeholder: line.default("Спроси о чём угодно — ответ появится в телефоне..."),
  submit_label: short.default("Отправить"),
  prompts: z.array(short).max(8).default([]),
  allow_submissions: z.boolean().default(true),
  sound_enabled: z.boolean().default(true),
});

export const SCHEMAS = {
  hero: heroSchema,
  facts: factsSchema,
  experience: experienceSchema,
  projects: projectsSchema,
  interests: interestsSchema,
  stack: stackSchema,
  contacts: contactsSchema,
  resume: resumeSchema,
  profile: profileSchema,
  now: nowSchema,
  shelf: shelfSchema,
  characters: charactersSchema,
  top: topSchema,
  challenge: challengeSchema,
  quotes: quotesSchema,
  playlist: playlistSchema,
  posts: postsSchema,
  video: videoSchema,
  carousel: carouselSchema,
  collage: collageSchema,
  moodboard: moodboardSchema,
  spotlight: spotlightSchema,
  gallery: gallerySchema,
  split: splitSchema,
  marquee_banner: marqueeBannerSchema,
  showcase: showcaseSchema,
  panorama: panoramaSchema,
  ask: askSchema,
} as const;

export type BlockType = keyof typeof SCHEMAS;
export type SettingsOf<T extends BlockType> = z.infer<(typeof SCHEMAS)[T]>;

export type BlockData<T extends BlockType = BlockType> = {
  id: string;
  type: T;
  version: number;
  hidden: boolean;
  /** May be incomplete while the user is typing; validated before saving. */
  settings: SettingsOf<T>;
  /** How the section looks; absent means «as the style draws it». */
  appearance?: Appearance | null;
};

export type AnyBlock = { [T in BlockType]: BlockData<T> }[BlockType];

export type BlockMeta = {
  type: BlockType;
  title: string;
  description: string;
  icon: IconName;
  kinds: readonly ("business" | "personal")[];
  /** One-line summary for the block list in the editor. */
  summary: (settings: never) => string;
  /** Section label for the site's top navigation (single-page sites). */
  navLabel?: (settings: never) => string | null;
};

const plural = (n: number, one: string, few: string, many: string) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? one
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? few
        : many;
  return `${n} ${word}`;
};

export const META: { [T in BlockType]: BlockMeta & { type: T } } = {
  hero: {
    type: "hero",
    title: "Шапка",
    description: "Имя, роль, пара слов о себе, кнопки и карточка-визитка.",
    icon: "user",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"hero">) => s.title || "имя, роль, аватар",
  },
  facts: {
    type: "facts",
    title: "Цифры",
    description: "От одного до десяти фактов крупными числами.",
    icon: "grid",
    kinds: ["business"],
    summary: (s: SettingsOf<"facts">) => plural(s.items.length, "факт", "факта", "фактов"),
  },
  experience: {
    type: "experience",
    title: "Опыт",
    description: "Где учились и работаете, текущее место подсвечено.",
    icon: "briefcase",
    kinds: ["business"],
    summary: (s: SettingsOf<"experience">) => plural(s.items.length, "место", "места", "мест"),
    navLabel: (s: SettingsOf<"experience">) => s.label || "Опыт",
  },
  projects: {
    type: "projects",
    title: "Проекты",
    description: "Карточки проектов со стеком и ссылкой.",
    icon: "layers",
    kinds: ["business"],
    summary: (s: SettingsOf<"projects">) =>
      plural(s.items.length, "карточка", "карточки", "карточек"),
    navLabel: (s: SettingsOf<"projects">) => s.label || "Проекты",
  },
  interests: {
    type: "interests",
    title: "Интересы",
    description: "Строка тегов: темы и увлечения.",
    icon: "shelf",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"interests">) => plural(s.items.length, "тег", "тега", "тегов"),
  },
  stack: {
    type: "stack",
    title: "Стек",
    description: "Технологии с грейдом и шкалой владения.",
    icon: "layers",
    kinds: ["business"],
    summary: (s: SettingsOf<"stack">) => plural(s.items.length, "навык", "навыка", "навыков"),
    navLabel: (s: SettingsOf<"stack">) => s.label || "Стек",
  },
  contacts: {
    type: "contacts",
    title: "Контакты",
    description: "Telegram, GitHub, почта и другие способы связи.",
    icon: "send",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"contacts">) => s.items.map((i) => i.label).join(", ") || "пусто",
    navLabel: () => "Контакты",
  },
  resume: {
    type: "resume",
    title: "Резюме PDF",
    description: "Ссылка на скачивание резюме.",
    icon: "link",
    kinds: ["business"],
    summary: (s: SettingsOf<"resume">) => s.label || "файл PDF",
  },
  profile: {
    type: "profile",
    title: "Шапка с обложкой",
    description: "Обложка, аватар, заголовок, пара слов о себе и статус настроения.",
    icon: "user",
    kinds: ["personal"],
    summary: (s: SettingsOf<"profile">) => s.title || "обложка и аватар",
  },
  now: {
    type: "now",
    title: "Сейчас",
    description: "Что играю, читаю и смотрю, с прогрессом. Берётся с полок.",
    icon: "eye",
    kinds: ["personal"],
    summary: (s: SettingsOf<"now">) => plural(s.limit, "карточка", "карточки", "карточек"),
  },
  shelf: {
    type: "shelf",
    title: "Полка",
    description:
      "Игры, книги, аниме, сериалы или фильмы: сетка, бенто, корешки, билеты, трекер, журнал, кинокадры и реестр.",
    icon: "shelf",
    kinds: ["personal"],
    summary: (s: SettingsOf<"shelf">) =>
      [KIND_TITLES[s.kind], STYLE_TITLES[s.style], s.controls ? "с фильтрами" : ""]
        .filter(Boolean)
        .join(" · "),
    navLabel: (s: SettingsOf<"shelf">) => s.title || KIND_TITLES[s.kind],
  },
  characters: {
    type: "characters",
    title: "Мои персонажи",
    description: "Любимые персонажи из всех вселенных, кольцами-аватарами.",
    icon: "heart",
    kinds: ["personal"],
    summary: () => "отмеченные в тайтлах",
  },
  top: {
    type: "top",
    title: "Личный топ",
    description: "Лучшее первым, с крупными номерами.",
    icon: "trophy",
    kinds: ["personal"],
    summary: (s: SettingsOf<"top">) => plural(s.items.length, "тайтл", "тайтла", "тайтлов"),
  },
  challenge: {
    type: "challenge",
    title: "Челлендж года",
    description: "Сколько прочитано или пройдено из плана, по месяцам.",
    icon: "check",
    kinds: ["personal"],
    summary: (s: SettingsOf<"challenge">) => `${s.year}: цель ${s.goal}`,
  },
  quotes: {
    type: "quotes",
    title: "Цитатник",
    description: "Цитаты с источником и ссылкой на тайтл.",
    icon: "quote",
    kinds: ["personal"],
    summary: (s: SettingsOf<"quotes">) => plural(s.items.length, "цитата", "цитаты", "цитат"),
  },
  playlist: {
    type: "playlist",
    title: "Плеер саундтреков",
    description:
      "Музыкальный плеер с декой, винилом или списком: загруженные треки, ссылки на аудио, обложки и привязка к тайтлам.",
    icon: "music",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"playlist">) =>
      [
        plural(s.items.length, "трек", "трека", "треков"),
        s.layout === "vinyl" ? "винил" : s.layout === "list" ? "список" : "дека",
      ].join(" · "),
    navLabel: (s: SettingsOf<"playlist">) => s.title || "Саундтреки",
  },
  posts: {
    type: "posts",
    title: "Лента постов",
    description: "Рецензии и заметки; пост о тайтле показывает его карточку.",
    icon: "send",
    kinds: ["personal"],
    summary: (s: SettingsOf<"posts">) =>
      s.kind === "all" ? "все посты" : s.kind === "review" ? "рецензии" : "заметки",
    navLabel: (s: SettingsOf<"posts">) => s.title || "Посты",
  },
  video: {
    type: "video",
    title: "Видео",
    description: "Ролик с YouTube, VK Видео или Rutube либо свой клип: плеер или беззвучная петля.",
    icon: "play",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"video">) =>
      s.source === "embed"
        ? s.embed
          ? PROVIDER_NAMES[s.embed.provider]
          : "ссылка не указана"
        : s.file
          ? s.mode === "loop"
            ? "свой клип, петля"
            : "свой клип"
          : "файл не загружен",
    navLabel: (s: SettingsOf<"video">) => s.title || null,
  },
  collage: {
    type: "collage",
    title: "Коллаж",
    description: "Свободная сетка: картинки, клипы, видео, текст и кнопки где угодно, слоями.",
    icon: "grid",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"collage">) =>
      s.tiles.length ? `${s.tiles.length} плиток` : "пустая сетка",
    navLabel: (s: SettingsOf<"collage">) => s.title || null,
  },
  carousel: {
    type: "carousel",
    title: "Карусель",
    description: "Картинки и клипы по кругу: слайды или бегущая лента.",
    icon: "layers",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"carousel">) =>
      `${s.items.length} ${s.mode === "marquee" ? "в ленте" : "слайдов"}`,
    navLabel: (s: SettingsOf<"carousel">) => s.title || null,
  },
  moodboard: {
    type: "moodboard",
    title: "Мудборд / Доска",
    description:
      "Интерактивный Miro-холст: фотокарточки с рамками и креплениями, стикеры, декор, гирлянды, нити и рисование.",
    icon: "palette",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"moodboard">) =>
      s.items.length ? plural(s.items.length, "элемент", "элемента", "элементов") : "пустая доска",
    navLabel: (s: SettingsOf<"moodboard">) => s.title || null,
  },
  spotlight: {
    type: "spotlight",
    title: "Обложка (Spotlight)",
    description:
      "Журнальная обложка с бегущей строкой на фоне, переключаемыми миниатюрами, вырезкой и автографом.",
    icon: "eye",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"spotlight">) => s.title || "обложка",
    navLabel: (s: SettingsOf<"spotlight">) => s.kicker || "Обложка",
  },
  gallery: {
    type: "gallery",
    title: "Галерея фотокарточек",
    description:
      "Сетка 2–4 колонки с выбором рамок (полароид, 35mm, бархат, золото, хром), форм, цветов и лайтбоксом.",
    icon: "grid",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"gallery">) =>
      s.items.length ? plural(s.items.length, "кадр", "кадра", "кадров") : "пустая галерея",
    navLabel: (s: SettingsOf<"gallery">) => s.title || null,
  },
  split: {
    type: "split",
    title: "Фото + Текст",
    description:
      "Двухколоночный редакционный блок: кадр в настраиваемой рамке с HUD и текст с кнопкой.",
    icon: "layers",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"split">) => s.title || "фото и текст",
    navLabel: (s: SettingsOf<"split">) => s.kicker || null,
  },
  marquee_banner: {
    type: "marquee_banner",
    title: "Баннер + Бегущая строка",
    description: "Крупная цитата или акцентный анонс на фоне анимированной двойной бегущей строки.",
    icon: "quote",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"marquee_banner">) => s.title || "баннер",
  },
  showcase: {
    type: "showcase",
    title: "Витрина / Дорожка",
    description:
      "Стенды с веером превью на ковровой дорожке любого цвета — открывают ссылки или доски-мудборды.",
    icon: "trophy",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"showcase">) =>
      s.stands.length ? plural(s.stands.length, "стенд", "стенда", "стендов") : "пустая витрина",
    navLabel: (s: SettingsOf<"showcase">) => s.title || "Витрина",
  },
  panorama: {
    type: "panorama",
    title: "Скролл-панорама",
    description:
      "Горизонтальная поездка при прокрутке: панорама, движущийся объект и светящийся билборд с лампочками.",
    icon: "play",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"panorama">) => s.billboard_text || "панорама",
  },
  ask: {
    type: "ask",
    title: "Анонимные вопросы (iPhone)",
    description:
      "Интерактивный телефон с лентой диалогов, формой анонимных вопросов и кабинетом модерации.",
    icon: "phone",
    kinds: ["business", "personal"],
    summary: (s: SettingsOf<"ask">) => s.title || "анонимный инбокс",
    navLabel: (s: SettingsOf<"ask">) => s.inbox_title || "Вопросы",
  },
};

export const KIND_TITLES: Record<(typeof TITLE_KINDS)[number], string> = {
  game: "Игры",
  book: "Книги",
  anime: "Аниме",
  series: "Сериалы",
  film: "Фильмы",
};

export const STYLE_TITLES: Record<ShelfStyle, string> = {
  cards: "сетка карточек",
  bento: "бенто",
  spines: "корешки",
  tickets: "билеты",
  tracker: "трекер сезонов",
  zxc: "ZXC (асимметрия)",
  magazine: "журнальный фокус",
  strip: "кинокадры 16:9",
  ledger: "реестр-строки",
};

/** The style each shelf looks best in, as in the reference «Профиль · личное». */
export const STYLE_FOR_KIND: Record<(typeof TITLE_KINDS)[number], ShelfStyle> = {
  game: "bento",
  book: "spines",
  anime: "cards",
  series: "tracker",
  film: "tickets",
};

export const BLOCK_TYPES = Object.keys(META) as BlockType[];

/** Starting content for a freshly added block (already valid where possible). */
export function defaultSettings<T extends BlockType>(type: T, siteTitle: string): SettingsOf<T> {
  const defaults: { [K in BlockType]: unknown } = {
    hero: heroSchema.parse({
      title: siteTitle || "Ваше имя",
      card_name: siteTitle,
      primary: { label: "Написать", url: "#contacts" },
    }),
    facts: { items: [{ value: "5", label: "лет опыта" }] },
    experience: {
      label: "Опыт",
      title: "Где учился и работаю",
      items: [{ title: "Компания", text: "", current: true }],
    },
    projects: {
      layout: "grid",
      label: "Проекты",
      title: "Что я сделал",
      all_link: null,
      items: [{ label: "", title: "Проект", text: "", tags: [], link: null }],
    },
    interests: { label: "Интересы", items: ["Дизайн"] },
    stack: {
      label: "Стек",
      title: "С чем работаю",
      items: [{ name: "Python", grade: "middle", level: 60, note: "" }],
    },
    contacts: {
      title: "Есть задача?",
      title_muted: "Напишите.",
      items: [
        { kind: "telegram", label: "Telegram", value: "@username", url: "https://t.me/username" },
      ],
    },
    resume: { label: "Скачать резюме в PDF", file: null },
    profile: profileSchema.parse({ title: siteTitle || "Обо мне" }),
    now: nowSchema.parse({}),
    shelf: shelfSchema.parse({ kind: "game", style: "bento", title: "Игры" }),
    characters: charactersSchema.parse({
      label: "Из всех вселенных сразу",
      title: "Мои персонажи",
    }),
    // Valid only once a title is picked: the editor shows the list right away.
    top: { label: "Личный топ", title: "Аниме", items: [] },
    challenge: challengeSchema.parse({
      label: "Челлендж года",
      year: new Date().getFullYear(),
      goal: 12,
    }),
    quotes: {
      layout: "cards",
      label: "",
      title: "Цитатник",
      items: [{ text: "", source: "", title_id: null }],
    },
    playlist: {
      layout: "deck",
      label: "Саундтреки",
      title: "Плеер саундтреков",
      lead: "Загрузите MP3/WAV/OGG или вставьте ссылку на трек.",
      items: [
        {
          track: "",
          artist: "",
          title_id: null,
          cover: null,
          url: null,
          audio: null,
          audio_url: null,
          duration: "",
        },
      ],
    },
    posts: postsSchema.parse({ label: "Лента", title: "Посты" }),
    video: videoSchema.parse({}),
    carousel: carouselSchema.parse({}),
    collage: collageSchema.parse({}),
    moodboard: moodboardSchema.parse({
      label: "Moodboard",
      title: "Доска вдохновения",
      surface: "cork",
      items: [
        moodboardItemSchema.parse({
          id: "n1",
          kind: "note",
          text: "Перетащи меня или\nдобавь фотокарточки ♡",
          note_tone: "rose",
          x: 120,
          y: 120,
          w: 240,
          rot: -3,
        }),
        moodboardItemSchema.parse({
          id: "d1",
          kind: "decor",
          decor_kind: "prop-vinyl",
          x: 460,
          y: 130,
          w: 180,
          rot: 6,
        }),
      ],
    }),
    spotlight: spotlightSchema.parse({
      kicker: "special issue",
      title: "All eyes *on you*",
      subtitle: "Журнальная обложка с переключаемыми кадрами, вырезкой и автографом.",
      marquee_line1: "SPECIAL EDITION *· ARCHIVE ·* MIDNIGHT STORY *·*",
      marquee_line2: "*MAIN CHARACTER ·* PORTFOLIO *· SELECTED WORKS ·*",
      press_items: [
        { label: "ISSUE", value: "NIGHT EDITION" },
        { label: "FILM", value: "35MM · ISO 1600" },
      ],
      masthead_left: `${(siteTitle || "ZXCRUNET").toUpperCase()} · ISSUE`,
      masthead_right: "01",
      autograph_text: siteTitle || "signature",
    }),
    gallery: gallerySchema.parse({
      label: "Contact sheet",
      title: "Избранные кадры",
      frame_style: "polaroid",
      tilt: true,
    }),
    split: splitSchema.parse({
      kicker: "chapter note",
      title: "Между *кадрами*",
      body: "Двухколоночный блок с настраиваемой фоторамкой, видоискателем камеры и кнопкой.",
      button: { label: "Подробнее", url: "#contacts" },
    }),
    marquee_banner: marqueeBannerSchema.parse({
      kicker: "editorial quote",
      title: "Стиль — это способ сказать, *кто ты*, без единого слова.",
      sub: "ARCHIVE EDITION",
      marquee_line1: "AFTER DARK *· LIMITED EDITION ·* MIDNIGHT ARCHIVE *·*",
      marquee_line2: "*NEW CHAPTER ·* SELECTED STORY *· ALL EYES ·*",
    }),
    showcase: showcaseSchema.parse({
      kicker: "featured worlds",
      title: "Витрина *проектов*",
      stands: [
        {
          id: "st1",
          title: "Первый *стенд*",
          kicker: "silver strobe",
          badge: "COLLECTION",
          meta: "archive · frames",
          cta: "Открыть",
          accent_color: "#ffe2e3",
        },
      ],
    }),
    panorama: panoramaSchema.parse({
      billboard_text: "Let's Start",
      billboard_cta: "Вперёд",
      hud_start: "START",
      hud_end: "DESTINATION",
    }),
    ask: askSchema.parse({
      kicker: "anonymous inbox",
      title: "Ask *anything*",
      subtitle:
        "выбери диалог в телефоне или оставь свой вопрос — ответы появляются после модерации",
      owner_name: siteTitle,
      prompts: [
        "Что сейчас в твоём плейлисте?",
        "Любимое место в ночном городе?",
        "Какая книга тебя правда зацепила?",
      ],
    }),
  };
  return defaults[type] as SettingsOf<T>;
}

export function validateBlock(block: AnyBlock): z.ZodError | null {
  const result = SCHEMAS[block.type].safeParse(block.settings);
  if (!result.success) return result.error;
  if (block.appearance) {
    const look = appearanceSchema.safeParse(block.appearance);
    if (!look.success) return look.error;
  }
  return null;
}

/** Appearance worth storing: null when every field is the default. */
export function cleanAppearance(value: Appearance | null | undefined): Appearance | null {
  if (!value) return null;
  const same = (Object.keys(DEFAULT_APPEARANCE) as (keyof Appearance)[]).every(
    (key) => JSON.stringify(value[key]) === JSON.stringify(DEFAULT_APPEARANCE[key]),
  );
  return same ? null : value;
}

/** Anchor id of a block section: stable across renders, short in the URL. */
export function anchorId(block: Pick<AnyBlock, "id" | "type">): string {
  return block.type === "contacts" ? "contacts" : `b-${block.id.slice(-8)}`;
}
