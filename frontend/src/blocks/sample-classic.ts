/**
 * Classic light-theme showcase datasets (completely non-ZXC, everyday personas):
 * - Business showcase (`/business`): Dmitry Sokolov, product engineer & design systems architect
 * - Personal showcase (`/personal` + `/personal/[kind]/[slug]`): Elena Morozova, editor & reader
 */
import type { Schemas } from "@/lib/api/client";
import type { Catalog, Post, Title } from "@/lib/catalog/catalog";

import type { AnyBlock } from "./schemas";

type Content = Schemas["PublicContentOut"];

const bid = (n: number) => `0195f3d0-0000-7000-8000-${String(n).padStart(12, "0")}`;
const pid = (n: number) => `0195f3d1-0000-7000-8000-${String(n).padStart(12, "0")}`;
const tid = (n: number) => `0195f3d2-0000-7000-9000-${String(n).padStart(12, "0")}`;
const mid = (n: number) => `0195f3d3-0000-7000-a000-${String(n).padStart(12, "0")}`;
const postId = (n: number) => `0195f3d4-0000-7000-b000-${String(n).padStart(12, "0")}`;

const CLASSIC_ASSETS = {
  businessAvatar: {
    id: mid(1),
    url: "/classic/business-avatar.jpg",
    width: 1024,
    height: 1024,
  },
  personalCover: {
    id: mid(2),
    url: "/classic/personal-cover.jpg",
    width: 1344,
    height: 768,
  },
  personalAvatar: {
    id: mid(3),
    url: "/classic/personal-avatar.jpg",
    width: 1024,
    height: 1024,
  },
  personalAbout: {
    id: mid(4),
    url: "/classic/personal-about.jpg",
    width: 896,
    height: 1152,
  },
} as const;

// ---------------------------------------------------------------------------
// 1. Classic Business Page — Dmitry Sokolov (`/business`)
// ---------------------------------------------------------------------------

export const SAMPLE_CLASSIC_BUSINESS_THEME = {
  accent: "#2563eb",
  second: "#0f766e",
  style: "classic" as const,
  heading_font: "inter" as const,
  body_font: "inter" as const,
};

export const SAMPLE_CLASSIC_BUSINESS_BLOCKS: AnyBlock[] = [
  {
    id: bid(1),
    type: "hero",
    version: 1,
    hidden: false,
    settings: {
      label: "Инженер · Веб-продукты и дизайн-системы",
      title: "Дмитрий Соколов — инженер интерфейсов и продуктовый архитектор",
      lead: "Помогаю командам собирать быстрые веб-приложения, выстраивать дизайн-системы и переводить сложные сервисы на предсказуемую архитектуру. 9 лет в коммерческой разработке, сейчас руковожу фронтенд-платформой.",
      primary: { label: "Написать в Telegram", url: "https://t.me/sokolov_dev" },
      secondary: { label: "Смотреть проекты", url: `#b-${bid(4)}` },
      card_name: "Дмитрий Соколов",
      card_role: "Staff Frontend Engineer",
      avatar: CLASSIC_ASSETS.businessAvatar,
      chips: ["TypeScript", "Design Systems", "Next.js"],
      pattern: "dots",
      layout: "card",
      media: [],
      background: null,
      background_mobile: null,
      bg_pos_x: 50,
      bg_pos_y: 50,
      dim: 45,
      align: "left",
      edge_fade: true,
      chalk_tag: "",
      note_position: "bottom-left",
      accent_color: null,
      scroll_label: "",
      scroll_href: null,
      art_left: null,
      art_right: null,
      mirror_right: true,
      top_badge: "",
      side_note: "",
      poster_frame: "clean",
      poster_shape: "rect",
      poster_fastener: "none",
      poster_aspect: "4:5",
      poster_caption: "",
    },
  },
  {
    id: bid(2),
    type: "facts",
    version: 1,
    hidden: false,
    settings: {
      items: [
        { value: "9 лет", label: "в веб-разработке и продуктовых командах" },
        { value: "40+", label: "компонентов в общей дизайн-системе" },
        { value: "−42%", label: "время загрузки ключевых экранов после аудита" },
        { value: "14", label: "разработчиков выросли до senior под моим менторством" },
      ],
    },
  },
  {
    id: bid(3),
    type: "experience",
    version: 1,
    hidden: false,
    settings: {
      label: "Опыт",
      title: "Команды и проекты",
      items: [
        {
          title: "Финтех-платформа «Меридиан»",
          text: "Staff Frontend Engineer: единая дизайн-система для 6 продуктовых команд, метрики Core Web Vitals и архитектурное ревью.",
          current: true,
        },
        {
          title: "Сервис путешествий «Компас»",
          text: "Lead Frontend Developer: перезапуск поиска авиабилетов и отелей, постепенный переезд с легаси на TypeScript и React.",
          current: false,
        },
        {
          title: "Студия «Прямая линия»",
          text: "Frontend-разработчик: корпоративные порталы, личные кабинеты и интерактивные дашборды для логистических компаний.",
          current: false,
        },
        {
          title: "МГТУ им. Баумана",
          text: "Прикладная математика и информатика, кафедра распределённых систем.",
          current: false,
        },
      ],
    },
  },
  {
    id: bid(4),
    type: "projects",
    version: 1,
    hidden: false,
    settings: {
      layout: "grid",
      label: "Проекты",
      title: "Избранные кейсы",
      all_link: { label: "Профиль на GitHub", url: "https://github.com/" },
      items: [
        {
          label: "Дизайн-система",
          title: "Meridian UI Kit",
          text: "Библиотека доступных компонентов с токенами, Figma-связкой и визуальными регрессионными тестами. Сократила время сборки новых экранов вдвое.",
          tags: ["React", "TypeScript", "WCAG AA", "Storybook"],
          link: { label: "Документация", url: "https://storybook.js.org/" },
        },
        {
          label: "Производительность",
          title: "Быстрый чекаут для e-commerce",
          text: "Перепроектировал сценарий оформления заказа: убрали лишние перерисовки, настроили предзагрузку и снизили долю отказов на 18%.",
          tags: ["Next.js", "Web Vitals", "SSR"],
          link: { label: "Заметки о подходе", url: "https://web.dev/" },
        },
        {
          label: "Open Source",
          title: "form-flow",
          text: "Лёгкая типобезопасная библиотека для многошаговых форм с сохранением черновиков и валидацией схем без лишних зависимостей.",
          tags: ["TypeScript", "Zod", "Open Source"],
          link: { label: "Репозиторий", url: "https://github.com/" },
        },
      ],
    },
  },
  {
    id: bid(5),
    type: "stack",
    version: 1,
    hidden: false,
    settings: {
      label: "Стек",
      title: "Инструменты и компетенции",
      items: [
        {
          name: "TypeScript",
          grade: "expert",
          level: 95,
          note: "строгая типизация, утилиты и контракты API",
        },
        {
          name: "React и Next.js",
          grade: "expert",
          level: 95,
          note: "App Router, SSR, оптимизация рендера",
        },
        {
          name: "Дизайн-системы",
          grade: "lead",
          level: 90,
          note: "токены, доступность, документация",
        },
        {
          name: "CSS и Tailwind",
          grade: "senior",
          level: 90,
          note: "адаптивные сетки, контейнерные запросы",
        },
        {
          name: "Тестирование",
          grade: "senior",
          level: 85,
          note: "Vitest, Playwright, визуальные снапшоты",
        },
        {
          name: "Node.js и PostgreSQL",
          grade: "middle",
          level: 65,
          note: "BFF-слой, миграции, профилирование",
        },
      ],
    },
  },
  {
    id: bid(6),
    type: "interests",
    version: 1,
    hidden: false,
    settings: {
      label: "Помимо работы",
      items: [
        "Архитектурные прогулки",
        "Плёночная фотография",
        "Спешелти-кофе",
        "Бег по утрам",
        "Настольный теннис",
        "Книги по типографике",
      ],
    },
  },
  {
    id: bid(7),
    type: "contacts",
    version: 1,
    hidden: false,
    settings: {
      layout: "cards",
      eyebrow: "",
      background: null,
      title: "Открыт к консультациям и новым задачам",
      title_muted: "отвечаю в течение рабочего дня",
      items: [
        {
          kind: "telegram",
          label: "Telegram",
          value: "@sokolov_dev",
          url: "https://t.me/sokolov_dev",
        },
        {
          kind: "email",
          label: "Почта",
          value: "dmitry@sokolov.studio",
          url: "mailto:dmitry@sokolov.studio",
        },
        {
          kind: "github",
          label: "GitHub",
          value: "github.com/dsokolov-dev",
          url: "https://github.com/dsokolov-dev",
        },
        {
          kind: "website",
          label: "Блог",
          value: "sokolov.studio",
          url: "https://sokolov.studio",
        },
      ],
    },
  },
];

const businessRawBlocks = SAMPLE_CLASSIC_BUSINESS_BLOCKS as unknown as Record<string, unknown>[];

export const SAMPLE_CLASSIC_BUSINESS_CONTENT: Content = {
  kind: "business",
  title: "Дмитрий Соколов",
  theme: SAMPLE_CLASSIC_BUSINESS_THEME,
  seo: {
    title: "Дмитрий Соколов — инженер интерфейсов и дизайн-систем",
    description:
      "Опыт, проекты, стек и контакты Дмитрия Соколова. Пример деловой визитки в классическом светлом стиле.",
  },
  pages: [{ path: "", title: "Дмитрий Соколов", blocks: businessRawBlocks }],
};

// ---------------------------------------------------------------------------
// 2. Classic Personal Page — Elena Morozova (`/personal`)
// ---------------------------------------------------------------------------

export const SAMPLE_CLASSIC_PERSONAL_THEME = {
  accent: "#0f766e",
  second: "#b45309",
  style: "classic" as const,
  heading_font: "inter" as const,
  body_font: "inter" as const,
};

type Entry = NonNullable<Title["entry"]>;
type RawDetails = NonNullable<Entry["details"]>;
type TrackInput = Omit<NonNullable<RawDetails["tracks"]>[number], "part"> & { part?: string };
type RelatedInput = Omit<NonNullable<RawDetails["related"]>[number], "name"> & { name?: string };
type DetailsInput = Omit<Partial<RawDetails>, "tracks" | "related"> & {
  tracks?: TrackInput[];
  related?: RelatedInput[];
};
type PartialTitle = Partial<Omit<Title, "entry">> & {
  entry?: (Partial<Omit<Entry, "details">> & { details?: DetailsInput }) | null;
};

let clock = Date.UTC(2026, 10, 20);

function makeTitle(
  n: number,
  kind: Title["kind"],
  slug: string,
  name: string,
  extra: PartialTitle = {},
): Title {
  clock -= 3_600_000;
  const { entry, ...rest } = extra;
  return {
    id: tid(n),
    kind,
    name,
    slug,
    year: null,
    year_end: null,
    creator: "",
    genres: [],
    description: "",
    cover: null,
    is_series: false,
    series_id: null,
    part_label: "",
    position: 0,
    updated_at: new Date(clock).toISOString(),
    ...rest,
    entry:
      entry === null
        ? null
        : {
            status: "done",
            rating: null,
            hours: null,
            progress: null,
            progress_total: null,
            favorite: false,
            started_on: null,
            finished_on: null,
            notes: "",
            ...entry,
            details: {
              place: "",
              favorite_part: "",
              ...entry?.details,
              tracks: entry?.details?.tracks?.map((tr) => ({ part: "", ...tr })),
              related: entry?.details?.related?.map((rel) => ({ name: "", ...rel })),
            },
          },
  };
}

export const CLASSIC_TITLE_IDS = {
  eastOfEden: tid(1),
  masterAndMargarita: tid(2),
  designOfEverydayThings: tid(3),
  flowersForAlgernon: tid(4),
  sherlock: tid(5),
  littlePrince: tid(6),
  mansSearchForMeaning: tid(7),
  grandBudapest: tid(11),
  lostInTranslation: tid(12),
  beforeSunrise: tid(13),
  amelie: tid(14),
  tedLasso: tid(21),
  theBear: tid(22),
  queensGambit: tid(23),
  stardewValley: tid(31),
  firewatch: tid(32),
} as const;

const CLASSIC_TITLES: Title[] = [
  // Books
  makeTitle(1, "book", "east-of-eden", "К востоку от Эдема", {
    year: 1952,
    creator: "Джон Стейнбек",
    genres: ["Роман", "Семейная сага"],
    description:
      "Неспешная семейная сага о долине Салинас, выборе между добром и злом и о том, как по-разному взрослеют братья.",
    entry: {
      status: "active",
      rating: 9,
      progress: 340,
      progress_total: 640,
      started_on: "2026-10-28",
      notes:
        "Читаю по главе перед сном. У Стейнбека удивительно точные описания природы — кажется, будто чувствуешь запах калифорнийской пыли и утреннего тумана.",
      details: {
        criteria: [
          { name: "Язык и ритм", score: 10 },
          { name: "Характеры", score: 10 },
          { name: "Атмосфера", score: 9 },
        ],
      },
    },
  }),
  makeTitle(2, "book", "master-and-margarita", "Мастер и Маргарита", {
    year: 1967,
    creator: "Михаил Булгаков",
    genres: ["Классика", "Сатира"],
    description:
      "Книга, которую перечитываешь раз в несколько лет и каждый раз замечаешь новую интонацию — то смешную, то очень грустную.",
    entry: {
      status: "done",
      rating: 10,
      progress: 480,
      progress_total: 480,
      favorite: true,
      finished_on: "2026-09-14",
      notes:
        "Любимые главы — о тихом подвальчике Мастера и ночном полёте над Москвой. Каждый раз поражаюсь, как легко Булгаков переключается с фельетона на высокую трагедию.",
      details: {
        criteria: [
          { name: "Сюжет", score: 10 },
          { name: "Язык", score: 10 },
          { name: "Перечитываемость", score: 10 },
        ],
      },
    },
  }),
  makeTitle(3, "book", "design-of-everyday-things", "Дизайн привычных вещей", {
    year: 1988,
    creator: "Дональд Норман",
    genres: ["Нон-фикшн", "Дизайн"],
    description:
      "Классическая книга о том, почему мы путаем двери «от себя» и «на себя» и как делать вещи понятными без инструкций.",
    entry: {
      status: "done",
      rating: 9,
      progress: 368,
      progress_total: 368,
      favorite: true,
      finished_on: "2026-07-08",
      notes:
        "После этой книги начинаешь смотреть на чайники, выключатели и вывески в метро совершенно другими глазами. Очень помогает и в редакторской работе с текстом.",
    },
  }),
  makeTitle(4, "book", "flowers-for-algernon", "Цветы для Элджернона", {
    year: 1966,
    creator: "Дэниел Киз",
    genres: ["Роман", "Психология"],
    description: "Дневниковая история Чарли Гордона — про эмпатию, одиночество и цену перемен.",
    entry: {
      status: "done",
      rating: 10,
      progress: 320,
      progress_total: 320,
      favorite: true,
      finished_on: "2026-05-19",
      notes:
        "Одна из немногих книг, после которых хочется просто закрыть обложку и полчаса посидеть в тишине.",
    },
  }),
  makeTitle(5, "book", "sherlock-holmes", "Записки о Шерлоке Холмсе", {
    year: 1894,
    creator: "Артур Конан Дойл",
    genres: ["Детектив", "Классика"],
    description:
      "Уютные лондонские расследования с туманом, камином на Бейкер-стрит и ироничными диалогами.",
    entry: {
      status: "done",
      rating: 9,
      progress: 350,
      progress_total: 350,
      finished_on: "2026-03-22",
      notes: "Идеальное чтение для дождливого воскресенья и длинной поездки в поезде.",
    },
  }),
  makeTitle(6, "book", "little-prince", "Маленький принц", {
    year: 1943,
    creator: "Антуан де Сент-Экзюпери",
    genres: ["Сказка", "Философия"],
    description: "Короткая притча, в которой с возрастом особенно точно звучат главы о взрослых.",
    entry: {
      status: "done",
      rating: 9,
      progress: 128,
      progress_total: 128,
      finished_on: "2026-02-11",
      notes: "Перечитывала в новом издании с оригинальными акварелями автора.",
    },
  }),
  makeTitle(7, "book", "mans-search-for-meaning", "Человек в поисках смысла", {
    year: 1946,
    creator: "Виктор Франкл",
    genres: ["Нон-фикшн", "Психология"],
    description:
      "Спокойная и сильная книга о внутренней опоре, ответственности и умении находить смысл в каждом дне.",
    entry: {
      status: "done",
      rating: 9,
      progress: 224,
      progress_total: 224,
      finished_on: "2026-01-25",
      notes: "Много подчёркивала карандашом. Книга без пафоса, но с редкой ясностью мысли.",
    },
  }),

  // Films
  makeTitle(11, "film", "grand-budapest-hotel", "Отель «Гранд Будапешт»", {
    year: 2014,
    creator: "Уэс Андерсон",
    genres: ["Комедия", "Приключения"],
    description:
      "Кондитерская палитра, безупречная симметрия и трогательная история дружбы консьержа Густава и коридорного Зеро.",
    entry: {
      status: "done",
      rating: 10,
      favorite: true,
      finished_on: "2026-10-05",
      notes:
        "Фильм-шкатулка, в котором каждая деталь на своём месте. За лёгкой иронией скрывается очень тёплая ностальгия по ушедшему миру.",
      details: {
        place: "Кинотеатр «Аврора»",
        criteria: [
          { name: "Визуальный стиль", score: 10 },
          { name: "Сценарий и юмор", score: 10 },
          { name: "Музыка", score: 9 },
        ],
      },
    },
  }),
  makeTitle(12, "film", "lost-in-translation", "Трудности перевода", {
    year: 2003,
    creator: "София Коппола",
    genres: ["Драма", "Мелодрама"],
    description:
      "Ночной Токио, джетлаг и случайное знакомство двух людей, которым просто не спится в одном отеле.",
    entry: {
      status: "done",
      rating: 9,
      finished_on: "2026-08-18",
      notes:
        "Люблю фильмы, где важнее паузы и взгляды, чем громкие события. После титров всегда хочется прогуляться по вечернему городу.",
      details: {
        place: "Дома с зелёным чаем",
      },
    },
  }),
  makeTitle(13, "film", "before-sunrise", "Перед рассветом", {
    year: 1995,
    creator: "Ричард Линклейтер",
    genres: ["Мелодрама", "Диалоговое кино"],
    description:
      "Одна ночь в Вене и бесконечный разговор двух попутчиков из поезда, который не хочется прерывать.",
    entry: {
      status: "done",
      rating: 9,
      favorite: true,
      finished_on: "2026-06-29",
      notes: "Почти весь фильм — это честный разговор на ходу. Смотрится на одном дыхании.",
      details: {
        place: "Летний кинотеатр в парке",
      },
    },
  }),
  makeTitle(14, "film", "amelie", "Амели", {
    year: 2001,
    creator: "Жан-Пьер Жёне",
    genres: ["Комедия", "Романтика"],
    description:
      "Монмартр, корочка крем-брюле, фотобудки и маленькие чудеса, которые можно устроить для соседей.",
    entry: {
      status: "done",
      rating: 9,
      finished_on: "2026-04-12",
      notes: "Саундтрек Яна Тирсена до сих пор мгновенно поднимает настроение.",
      details: {
        place: "Воскресный пересмотр",
      },
    },
  }),

  // Series
  makeTitle(21, "series", "ted-lasso", "Тед Лассо", {
    year: 2020,
    year_end: 2023,
    creator: "Билл Лоуренс",
    genres: ["Комедия", "Драма"],
    description:
      "Тренер по американскому футболу переезжает в Лондон и учит команду — и зрителей — человечности.",
    entry: {
      status: "done",
      rating: 9,
      progress: 3,
      progress_total: 3,
      favorite: true,
      finished_on: "2026-08-03",
      notes: "Очень редкий пример сериала, после которого действительно становится теплее на душе.",
    },
  }),
  makeTitle(22, "series", "the-bear", "Медведь", {
    year: 2022,
    year_end: 2026,
    creator: "Кристофер Сторер",
    genres: ["Драма"],
    description:
      "Шеф-повар возвращается в Чикаго, чтобы спасти семейную закусочную и собрать команду заново.",
    entry: {
      status: "active",
      rating: 9,
      progress: 2,
      progress_total: 3,
      started_on: "2026-10-12",
      notes:
        "Невероятно снятая кухня, живые диалоги и серия про Копенгаген, которую хочется пересматривать отдельно.",
    },
  }),
  makeTitle(23, "series", "queens-gambit", "Ход королевы", {
    year: 2020,
    creator: "Скотт Фрэнк",
    genres: ["Драма"],
    description: "История взросления шахматистки Бет Хармон на фоне интерьеров и моды 1960-х.",
    entry: {
      status: "done",
      rating: 9,
      progress: 1,
      progress_total: 1,
      finished_on: "2026-03-04",
      notes: "Законченный мини-сериал, в котором даже шахматные партии держат в напряжении.",
    },
  }),

  // Cozy indie games
  makeTitle(31, "game", "stardew-valley", "Stardew Valley", {
    year: 2016,
    creator: "ConcernedApe",
    genres: ["Симулятор", "Инди"],
    description: "Маленькая ферма у моря, смена сезонов и никуда не спешащий ритм.",
    entry: {
      status: "active",
      rating: 9,
      hours: 64,
      started_on: "2026-09-01",
      notes: "Включаю на полчаса вечером после сложного рабочего дня — лучше любого антистресса.",
    },
  }),
  makeTitle(32, "game", "firewatch", "Firewatch", {
    year: 2016,
    creator: "Campo Santo",
    genres: ["Приключение", "Инди"],
    description:
      "Лето 1989 года в национальном парке Вайоминга, пожарная вышка и рация как единственная связь с миром.",
    entry: {
      status: "done",
      rating: 9,
      hours: 6,
      favorite: true,
      finished_on: "2026-06-10",
      notes: "Проходится за пару вечеров, но закаты и диалоги по рации запоминаются надолго.",
    },
  }),
];

const CLASSIC_POSTS: Post[] = [
  {
    id: postId(1),
    kind: "review",
    heading: "Почему «Отель Гранд Будапешт» хочется пересматривать каждую осень",
    body: "Уэс Андерсон часто кажется просто мастером симметрии, но если присмотреться, за кукольными декорациями прячется очень бережный разговор о вежливости, дружбе и хрупкости привычного мира. Идеальный фильм под октябрьский дождь.",
    title_id: CLASSIC_TITLE_IDS.grandBudapest,
    published_on: "2026-10-08",
  },
  {
    id: postId(2),
    kind: "note",
    heading: "Три книги, которые помогли замедлиться этой весной",
    body: "Заметила, что чем быстрее мелькает лента новостей, тем сильнее тянет к бумажным книгам и карандашным пометкам на полях. В этом сезоне больше всего отозвались Виктор Франкл, Дональд Норман и старый добрый Конан Дойл.",
    title_id: null,
    published_on: "2026-05-24",
  },
  {
    id: postId(3),
    kind: "review",
    heading: "За что я люблю спокойные игры на вечер",
    body: "Раньше думала, что видеоигры — это всегда про скорость реакции и соревнования. Но Firewatch и Stardew Valley оказались похожи на хорошую интерактивную книгу: заходишь ради атмосферы, музыки и ощущения маленького отпуска.",
    title_id: CLASSIC_TITLE_IDS.firewatch,
    published_on: "2026-06-14",
  },
];

export const SAMPLE_CLASSIC_PERSONAL_CATALOG: Catalog = {
  titles: CLASSIC_TITLES,
  posts: CLASSIC_POSTS,
};

export const SAMPLE_CLASSIC_PERSONAL_BLOCKS: AnyBlock[] = [
  {
    id: pid(1),
    type: "profile",
    version: 1,
    hidden: false,
    settings: {
      layout: "banner",
      cover: CLASSIC_ASSETS.personalCover,
      avatar: CLASSIC_ASSETS.personalAvatar,
      eyebrow: "",
      index_text: "",
      title: "Елена Морозова",
      role_line: "",
      lead: "Редактор нон-фикшна в Петербурге. Собираю здесь книги, к которым хочется возвращаться, тёплое кино, длинные прогулки с плёнкой и заметки о простых вещах.",
      mood: "Читаю Стейнбека и варю фильтр",
      side_note: "",
      art_left: null,
      art_right: null,
      mirror_right: true,
      cta: null,
      pattern: "dots",
    },
  },
  {
    id: pid(2),
    type: "now",
    version: 1,
    hidden: false,
    settings: {
      label: "Сейчас на столе и экране",
      kinds: ["book", "series", "game"],
      limit: 3,
    },
  },
  {
    id: pid(3),
    type: "split",
    version: 1,
    hidden: false,
    settings: {
      layout: "image-right",
      kicker: "О себе",
      title: "Тихий уголок вместо шумных лент",
      lead: "В соцсетях любимые цитаты и впечатления теряются через пару дней, а здесь они лежат на своих полках.",
      body: "Днём я редактирую книги про города, архитектуру и психологию. По выходным гуляю по Петроградке с плёночной камерой, ищу уютные кофейни с хорошим фильтром и пополняю домашнюю библиотеку.",
      quote:
        "Хорошая книга — это спокойный разговор с человеком, который понял тебя через десятки лет.",
      caption: "утренний кофе и записная книжка",
      tags: ["Книги", "Кино", "Петербург", "Плёнка", "Кофе"],
      button: null,
      media: CLASSIC_ASSETS.personalAbout,
      aspect: "3:4",
      frame_style: "clean",
      frame_color: null,
      frame_bg: null,
      frame_width: 2,
      shape: "rect",
      fastener: "none",
      fastener_color: null,
      show_hud: false,
      hud_left: "",
      hud_right: "",
      accent_color: null,
    },
  },
  {
    id: pid(4),
    type: "shelf",
    version: 1,
    hidden: false,
    settings: {
      kind: "book",
      style: "spines",
      columns: 4,
      label: "Библиотека",
      title: "Книжная полка",
      lead: "Нажмите на любой корешок — откроется карточка с оценкой и короткими впечатлениями.",
      controls: false,
      limit: 12,
      all_link: null,
    },
  },
  {
    id: pid(5),
    type: "challenge",
    version: 1,
    hidden: false,
    settings: {
      label: "Книжный ритм",
      kind: "book",
      year: 2026,
      goal: 24,
    },
  },
  {
    id: pid(6),
    type: "shelf",
    version: 1,
    hidden: false,
    settings: {
      kind: "film",
      style: "tickets",
      columns: 4,
      label: "Кино",
      title: "Фильмы, которые согревают",
      lead: "Билеты на любимые картины — для уютных выходных.",
      controls: false,
      limit: 8,
      all_link: null,
    },
  },
  {
    id: pid(7),
    type: "shelf",
    version: 1,
    hidden: false,
    settings: {
      kind: "series",
      style: "tracker",
      columns: 4,
      label: "Сериалы",
      title: "Что смотрю по вечерам",
      lead: "",
      controls: false,
      limit: 6,
      all_link: null,
    },
  },
  {
    id: pid(8),
    type: "quotes",
    version: 1,
    hidden: false,
    settings: {
      layout: "cards",
      label: "На полях",
      title: "Цитаты, которые хочется сохранить",
      items: [
        {
          text: "Зорко одно лишь сердце. Самого главного глазами не увидишь.",
          source: "Антуан де Сент-Экзюпери — Маленький принц",
          title_id: CLASSIC_TITLE_IDS.littlePrince,
        },
        {
          text: "В грубом мире всё ещё встречаются слабые проблески цивилизации — и ради них стоит стараться.",
          source: "Отель «Гранд Будапешт»",
          title_id: CLASSIC_TITLE_IDS.grandBudapest,
        },
      ],
    },
  },
  {
    id: pid(9),
    type: "playlist",
    version: 1,
    hidden: false,
    settings: {
      layout: "list",
      label: "Музыка",
      title: "Спокойный плейлист для чтения и работы",
      lead: "Инструментальная музыка, акустика и тихий джаз — без лишнего шума.",
      items: [
        {
          track: "Comptine d'un autre été",
          artist: "Yann Tiersen",
          title_id: CLASSIC_TITLE_IDS.amelie,
          cover: null,
          url: null,
          audio: null,
          audio_url: null,
          duration: "2:21",
        },
        {
          track: "Nuvole Bianche",
          artist: "Ludovico Einaudi",
          title_id: null,
          cover: null,
          url: null,
          audio: null,
          audio_url: null,
          duration: "5:57",
        },
        {
          track: "Mr. Moustafa",
          artist: "Alexandre Desplat",
          title_id: CLASSIC_TITLE_IDS.grandBudapest,
          cover: null,
          url: null,
          audio: null,
          audio_url: null,
          duration: "3:03",
        },
        {
          track: "Autumn Leaves",
          artist: "Bill Evans Trio",
          title_id: null,
          cover: null,
          url: null,
          audio: null,
          audio_url: null,
          duration: "6:00",
        },
        {
          track: "Canyon Sunset",
          artist: "Chris Remo (Firewatch OST)",
          title_id: CLASSIC_TITLE_IDS.firewatch,
          cover: null,
          url: null,
          audio: null,
          audio_url: null,
          duration: "2:44",
        },
      ],
    },
  },
  {
    id: pid(10),
    type: "posts",
    version: 1,
    hidden: false,
    settings: {
      layout: "grid",
      label: "Заметки",
      title: "Короткие рецензии и записи",
      kind: "all",
      limit: 3,
    },
  },
  {
    id: pid(11),
    type: "contacts",
    version: 1,
    hidden: false,
    settings: {
      layout: "cards",
      eyebrow: "",
      background: null,
      title: "Буду рада пообщаться",
      title_muted: "про книги, кино и редактуру",
      items: [
        {
          kind: "telegram",
          label: "Telegram",
          value: "@elena_morozova_reads",
          url: "https://t.me/elena_morozova_reads",
        },
        {
          kind: "email",
          label: "Почта",
          value: "elena@morozova.me",
          url: "mailto:elena@morozova.me",
        },
        {
          kind: "website",
          label: "Заметки",
          value: "morozova.me",
          url: "https://morozova.me",
        },
      ],
    },
  },
];

const personalRawBlocks = SAMPLE_CLASSIC_PERSONAL_BLOCKS as unknown as Record<string, unknown>[];

export const SAMPLE_CLASSIC_PERSONAL_CONTENT: Content = {
  kind: "personal",
  title: "Елена Морозова",
  theme: SAMPLE_CLASSIC_PERSONAL_THEME,
  seo: {
    title: "Елена Морозова — книги, кино и личные заметки",
    description:
      "Личная страница с книжной полкой, любимыми фильмами, сериалами и заметками. Пример личной визитки в классическом светлом стиле.",
  },
  pages: [{ path: "", title: "Елена Морозова", blocks: personalRawBlocks }],
};
