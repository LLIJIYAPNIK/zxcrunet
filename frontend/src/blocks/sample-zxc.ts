/**
 * Full personal ZXC card dataset (zxc.guru style) used by:
 * - `/ui/sample/zxc` and `/ui/sample/zxc/[kind]/[slug]` (zxcrunet block engine demo)
 * - `/zxc` and `/zxc/[kind]/[slug]` (flagship zxc.guru editorial showcase)
 * - `scripts/seed-demo.mjs` (imports only types from schemas so Node 22 can load it directly)
 */
import type { Catalog, Title } from "@/lib/catalog/catalog";

import type { AnyBlock } from "./schemas";

const tid = (n: number) => `0195f3c0-0000-7000-9000-${String(n).padStart(12, "0")}`;
const bid = (n: number) => `0195f3c0-0000-7000-a000-${String(n).padStart(12, "0")}`;
const mid = (n: number) => `0195f3c0-0000-7000-b000-${String(n).padStart(12, "0")}`;

/** Local art files from `public/zxc/` that `seed-demo.mjs` uploads to `/api/media`. */
export const ZXC_DEMO_FILES = {
  heroLeft: { id: mid(50), file: "hero-left.png" },
  heroRight: { id: mid(51), file: "hero-right.png" },
  aboutArt: { id: mid(52), file: "about-art.png" },
  art01: { id: mid(1), file: "art-01.jpg" },
  art02: { id: mid(2), file: "art-02.jpg" },
  art03: { id: mid(3), file: "art-03.jpg" },
  art04: { id: mid(4), file: "art-04.jpg" },
  art05: { id: mid(5), file: "art-05.jpg" },
  art06: { id: mid(6), file: "art-06.jpg" },
  art07: { id: mid(7), file: "art-07.jpg" },
  art08: { id: mid(8), file: "art-08.jpg" },
  art09: { id: mid(9), file: "art-09.jpg" },
  art10: { id: mid(10), file: "art-10.jpg" },
  art11: { id: mid(11), file: "art-11.jpg" },
  art12: { id: mid(12), file: "art-12.jpg" },
  art13: { id: mid(13), file: "art-13.jpg" },
  art14: { id: mid(14), file: "art-14.jpg" },
  art15: { id: mid(15), file: "art-15.jpg" },
  audioGael: { id: mid(61), file: "audio/gael-ember.mp3" },
  audioNightCity: { id: mid(62), file: "audio/night-city-rain.mp3" },
  audioUnravel: { id: mid(63), file: "audio/unravel-ash.mp3" },
  audioGats: { id: mid(64), file: "audio/gats-eclipse.mp3" },
  audioNightcall: { id: mid(65), file: "audio/nightcall-drive.mp3" },
} as const;

export type ZxcAssetKey = keyof typeof ZXC_DEMO_FILES;

export function zxcAsset(key: ZxcAssetKey) {
  const entry = ZXC_DEMO_FILES[key];
  return { id: entry.id, url: `/zxc/${entry.file}`, width: 900, height: 1100 };
}

export function zxcAudio(key: ZxcAssetKey) {
  const entry = ZXC_DEMO_FILES[key];
  return { id: entry.id, url: `/zxc/${entry.file}` };
}

type Entry = NonNullable<Title["entry"]>;
type RawDetails = NonNullable<Entry["details"]>;
type TrackInput = Omit<NonNullable<RawDetails["tracks"]>[number], "part"> & { part?: string };
type RelatedInput = Omit<NonNullable<RawDetails["related"]>[number], "name"> & { name?: string };
type DetailsInput = Omit<Partial<RawDetails>, "tracks" | "related"> & {
  tracks?: TrackInput[];
  related?: RelatedInput[];
};
type Partial2 = Partial<Omit<Title, "entry">> & {
  entry?: (Partial<Omit<Entry, "details">> & { details?: DetailsInput }) | null;
};

let clock = Date.UTC(2026, 11, 14);

function title(n: number, kind: Title["kind"], name: string, extra: Partial2 = {}): Title {
  clock -= 3_600_000;
  const { entry, ...rest } = extra;
  return {
    id: tid(n),
    kind,
    name,
    slug:
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `zxc-${n}`,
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

export const SAMPLE_ZXC_THEME = {
  accent: "#ef232b",
  second: "#d94b52",
  style: "zxc" as const,
  heading_font: "cormorant-unicase" as const,
  body_font: "cormorant" as const,
};

// Title IDs for clean cross-linking across catalog, posts, quotes and playlist
export const ZXC_IDS = {
  darkSouls3: tid(1),
  cyberpunk2077: tid(2),
  dota2: tid(3),
  tokyoGhoul: tid(10),
  berserk: tid(11),
  highSchoolDxd: tid(12),
  evangelion: tid(13),
  deathNote: tid(14),
  bladeRunner2049: tid(20),
  drive: tid(21),
  fightClub: tid(22),
  donnieDarko: tid(23),
  mrRobot: tid(30),
  trueDetective: tid(31),
  arcane: tid(32),
  breakingBad: tid(33),
} as const;

export const SAMPLE_ZXC_CATALOG: Catalog = {
  titles: [
    // ======================== ИГРЫ ========================
    title(1, "game", "Dark Souls III", {
      slug: "dark-souls-iii",
      creator: "FromSoftware",
      year: 2016,
      genres: ["soulslike", "тёмное фэнтези", "action RPG"],
      cover: zxcAsset("art14"),
      description:
        "Идеальный финал трилогии о гаснущем Огне: каждый босс поставлен как трагическая дуэль под оркестр, а мир Лотрика сжимается к самому концу времён.",
      entry: {
        status: "done",
        rating: 10,
        hours: 240,
        favorite: true,
        started_on: "2024-02-10",
        finished_on: "2025-11-18",
        notes:
          "Прошёл до полной платины и закрыл NG+4 без призыва фантомов. После первой части здесь ощущается совершенно другой темп: боёвка стала резкой, перекаты требуют ритма, а музыка Юки Китамуры буквально диктует тайминги атак.\n\nБольше всего запомнилась не сложность сама по себе, а чувство угасающего величия. Выходишь на Иритилл Холодной долины после мрачных катакомб — и на пару минут просто стоишь на мосту под луной, не нажимая ни одной кнопки.\n\nОба дополнения обязательны. Если базовую игру можно назвать сильным завершением, то Ashes of Ariandel и The Ringed City превращают её в монумент, после которого почти любой другой экшен кажется слишком мягким.",
        details: {
          place: "PC · Steam (Платина)",
          favorite_part: "The Ringed City",
          criteria: [
            { name: "Боссы и дуэли", score: 10 },
            { name: "Атмосфера и арт", score: 10 },
            { name: "Саундтрек", score: 10 },
            { name: "Лор и финал", score: 9 },
            { name: "Реиграбельность", score: 10 },
          ],
          plot: [
            {
              label: "Завязка · Негорящий",
              text: "Пламя снова затухает, а Повелители Пепла отказались возвращаться на свои троны. Из могилы поднимают Негорящего — того, кто однажды даже не сумел сгореть до конца.",
              spoiler: false,
            },
            {
              label: "Анор Лондо и Душа Пепла",
              text: "Возвращение в заснеженный Анор Лондо и финальная битва, где в середине второй фазы вступает легендарное пианино Гвина — один из самых сильных эмоциональных ударов в играх.",
              spoiler: true,
            },
            {
              label: "Конец времён · Раб-рыцарь Гаэль",
              text: "На пустыне из пепла остаются двое безымянных — ты и Гаэль, поглотивший кровь Тёмной души ради картины нового холодного и тихого мира. Никаких богов, только два сломленных воина в конце истории.",
              spoiler: true,
            },
          ],
          characters: [
            {
              name: "Раб-рыцарь Гаэль",
              role: "финальный босс дополнения и трагический герой",
              parts: ["DLC"],
              favorite: true,
              avatar: zxcAsset("art14"),
            },
            {
              name: "Сестра Фриде",
              role: "хранительница Нарисованного мира",
              parts: ["DLC"],
              favorite: true,
            },
            {
              name: "Хранительница огня",
              role: "проводница в Храме Огня",
              parts: ["Основная"],
              favorite: false,
            },
            {
              name: "Сигвард из Катарины",
              role: "рыцарь лука и верный друг",
              parts: ["Основная"],
              favorite: false,
            },
          ],
          bosses: [
            { name: "Раб-рыцарь Гаэль", note: "Лучший бой во всей серии", defeated: true },
            { name: "Сестра Фриде", note: "Три фазы на чистом адреналине", defeated: true },
            {
              name: "Безымянный Король",
              note: "Камера в первой фазе, ритм во второй",
              defeated: true,
            },
            {
              name: "Мидир Пожиратель Тьмы",
              note: "Бить строго в голову, 40+ попыток",
              defeated: true,
            },
            { name: "Понтифик Саливан", note: "Проверка парирования", defeated: true },
          ],
          extras: [
            { name: "Ashes of Ariandel", done: true },
            { name: "The Ringed City", done: true },
          ],
          tracks: [
            { title: "Slave Knight Gael", artist: "Yuka Kitamura", part: "Ringed City" },
            { title: "Soul of Cinder", artist: "Yuka Kitamura", part: "Финал" },
            { title: "Sister Friede", artist: "Yuka Kitamura", part: "Ariandel" },
            { title: "Main Theme (Dark Souls III)", artist: "Yuka Kitamura", part: "Меню" },
          ],
          related: [
            {
              title_id: tid(11),
              note: "Первоисточник визуала, доспехов и тёмной эстетики",
            },
            {
              title_id: tid(3),
              note: "Та же дисциплина таймингов и тильт в три часа ночи",
            },
          ],
        },
      },
    }),

    title(2, "game", "Cyberpunk 2077", {
      slug: "cyberpunk-2077",
      creator: "CD Projekt RED",
      year: 2020,
      genres: ["киберпанк", "RPG", "открытый мир"],
      cover: zxcAsset("art11"),
      description:
        "Найт-Сити под проливным дождём, саундтрек Samurai и шпионский триллер Phantom Liberty — один из самых атмосферных миров последнего десятилетия.",
      entry: {
        status: "done",
        rating: 10,
        hours: 165,
        favorite: true,
        started_on: "2024-09-01",
        finished_on: "2025-04-20",
        notes:
          "После патча 2.0 и выхода Phantom Liberty игра превратилась именно в то, о чём мечтали с первого тизера. Проходил билд через сандевистан, катану и метательные ножи на максимальной сложности — когда замедляешь время и влетаешь в комнату под хардкор-синт, ощущаешь себя героем аниме Edgerunners.\n\nГлавная магия — не стрельба, а тихие диалоги. Посиделки на крыше с Джонни, ночная поездка по пустошам с Панам, звонки на автоответчик во время финальных титров. Найт-Сити давит масштабом и честно предупреждает: этот город перемалывает всех.\n\nPhantom Liberty поднял режиссуру диалогов и постановку на недосягаемый уровень. Моральный выбор в финале Пёсьего города заставил реально отложить геймпад и минут десять думать.",
        details: {
          place: "PC · Steam (2.1 + Phantom Liberty)",
          favorite_part: "Phantom Liberty",
          criteria: [
            { name: "Атмосфера города", score: 10 },
            { name: "Сюжет и диалоги", score: 10 },
            { name: "Геймплей (2.0)", score: 9 },
            { name: "Саундтрек и радио", score: 10 },
            { name: "Постановка DLC", score: 10 },
          ],
          plot: [
            {
              label: "Ограбление Konpeki Plaza",
              text: "Последний крупный заказ в карьере наёмника Ви идёт наперекосяк: в голове оказывается экспериментальный биочип с энграммой рокера-террориста Джонни Сильверхэнда.",
              spoiler: false,
            },
            {
              label: "Штурм Арасаки в одиночку",
              text: "Секретная концовка «Не бойся Жнеца» — когда заходишь в башню Арасаки один с Джонни на плече, чтобы не рисковать ничьей жизнью. Чистый концентрат стиля.",
              spoiler: true,
            },
            {
              label: "Пёсий город · Сойка или Рид",
              text: "В Phantom Liberty нет «правильной» стороны: либо спасаешь сломленную нетраннершу ценой предательства, либо отдаёшь её системе и получаешь шанс выжить — потеряв всё, что делало тебя легендой.",
              spoiler: true,
            },
          ],
          characters: [
            {
              name: "Джонни Сильверхэнд",
              role: "рокер-бунтарь в голове Ви",
              parts: ["Основная", "DLC"],
              favorite: true,
              avatar: zxcAsset("art11"),
            },
            {
              name: "Соломон Рид",
              role: "спящий агент ФРУ",
              parts: ["DLC"],
              favorite: false,
            },
            {
              name: "Сойка (Сон Соми)",
              role: "нетраннер высшего класса",
              parts: ["DLC"],
              favorite: true,
            },
            {
              name: "Джуди Альварес",
              role: "монтажёр брейндансов",
              parts: ["Основная"],
              favorite: false,
            },
          ],
          bosses: [
            {
              name: "Адам Смэшер",
              note: "После патча 2.1 стал настоящим кошмаром с сандевистаном",
              defeated: true,
            },
            { name: "Химера", note: "Огромный боевой паук на входе в Пёсий город", defeated: true },
            { name: "Курт Хансен", note: "Дуэль на арене в Чёрном Сапфире", defeated: true },
          ],
          extras: [{ name: "Phantom Liberty", done: true }],
          tracks: [
            {
              title: "I Really Want to Stay at Your House",
              artist: "Rosa Walton & Hallie Coggins",
            },
            { title: "Never Fade Away", artist: "SAMURAI (Refused)" },
            { title: "Phantom Liberty", artist: "Dawid Podsiadło", part: "DLC" },
            { title: "The Rebel Path", artist: "P.T. Adamczyk" },
          ],
          related: [
            { title_id: tid(20), note: "Тот же неоновый дождь и вопрос «что делает нас людьми»" },
            { title_id: tid(30), note: "Антикорпоративный бунт и раздвоение внутри головы" },
            { title_id: tid(32), note: "Высоковольтная драма и стиль без компромиссов" },
          ],
        },
      },
    }),

    title(3, "game", "Dota 2", {
      slug: "dota-2",
      creator: "Valve",
      year: 2013,
      genres: ["MOBA", "киберспорт", "zxc"],
      cover: zxcAsset("art04"),
      description:
        "Вечный цикл удаления и установки обратно. 4 800 часов на миду, Shadow Fiend, три койла, пауза в чате и рождение всей эстетики 1000-7.",
      entry: {
        status: "active",
        rating: 10,
        hours: 4800,
        favorite: true,
        started_on: "2016-05-12",
        notes:
          "Нельзя честно рассказывать про zxc-эстетику без Dota 2. Это игра, которая научила холодным расчётам, пониманию таймингов до доли секунды и абсолютному дзену, когда твой керри на 14-й минуте разбивает шмотки.\n\nСигнатурка — Shadow Fiend в мид. Нет в мультиплеерных играх ощущения чище, чем идеально прожатый реквием с еула или три койла в туман войны на опережение. Даже когда счёт 0/13/0, стиль держится до падения трона.\n\nКак киберспортсмен не состоялся, зато эта школа макро-мышления и системности неожиданно пригодилась в архитектуре бэкенда. И да — раз в пару месяцев всё равно тянет зайти на «одну турбо перед сном».",
        details: {
          place: "PC · Steam · Mid Lane",
          favorite_part: "Shadow Fiend 1v1 Mid",
          criteria: [
            { name: "Глубина механик", score: 10 },
            { name: "Адреналин на миду", score: 10 },
            { name: "Культура и мемы", score: 10 },
            { name: "Сохранность нервов", score: 2 },
            { name: "Реиграбельность", score: 10 },
          ],
          plot: [
            {
              label: "Нулевая минута · Руна и первый крип",
              text: "Выходишь на центральную линию за Shadow Fiend, собираешь первые души, денаишь крипа-дальника и ловишь темп всей карты.",
              spoiler: false,
            },
            {
              label: "1000-7 и пауза после килла",
              text: "Классический сценарий ночного паблика: три койла, тишина в войсе, вопрос в общий чат и мгновенный мут всех девяти игроков ради душевного равновесия.",
              spoiler: true,
            },
          ],
          characters: [
            {
              name: "Shadow Fiend (Невермор)",
              role: "повелитель душ и вечный мидер",
              parts: ["Mid"],
              favorite: true,
              avatar: zxcAsset("art04"),
            },
            {
              name: "Invoker",
              role: "пианино на 10 заклинаний",
              parts: ["Mid"],
              favorite: false,
            },
            {
              name: "Ember Spirit",
              role: "темповой плеймейкер",
              parts: ["Mid"],
              favorite: false,
            },
          ],
          bosses: [
            {
              name: "Рошан на 20-й минуте",
              note: "Своровать Аегис и уйти на блинке",
              defeated: true,
            },
            {
              name: "Тиммейт с 0/10 на 12-й минуте",
              note: "Самый сложный босс в истории гейминга",
              defeated: false,
            },
          ],
          tracks: [
            { title: "Dota 2 Main Menu Theme", artist: "Jason Hayes & Tim Larkin" },
            { title: "Unravel (Nightcore 1000-7)", artist: "Плейлист для 1v1 мида" },
          ],
          related: [
            { title_id: tid(10), note: "Откуда пришло «1000-7» и вся zxc-культура" },
            { title_id: tid(12), note: "Вторая главная причина существования zxc.guru" },
          ],
        },
      },
    }),

    // ======================== АНИМЕ ========================
    title(10, "anime", "Tokyo Ghoul", {
      slug: "tokyo-ghoul",
      creator: "Studio Pierrot · Суи Исида",
      year: 2014,
      genres: ["тёмное фэнтези", "сэйнэн", "психология"],
      cover: zxcAsset("art02"),
      description:
        "Чёрно-алый контраст, Unravel в наушниках и трансформация Канеки Кэна — первоисточник всей визуальной и культурной эстетики zxc.",
      entry: {
        status: "done",
        rating: 9,
        progress: 48,
        progress_total: 48,
        favorite: true,
        notes:
          "Первый сезон — абсолютный эталон мрачной стилизации 2010-х, особенно финальная серия с пыткой Джейсона, паучьими лилиями и белыми волосами. Именно оттуда в культуру ушли «1000-7», чёрно-белая графика с кровавыми акцентами и хруст пальцами.\n\nПосле аниме обязательно стоит читать оригинальную мангу Суи Исиды: там психология Канеки, структура мира CCG и арка :re раскрыты в разы глубже, чем успела показать экранизация.",
        details: {
          place: "AniLiberty + манга на MangaLib",
          favorite_part: "1 сезон · серия 12",
          criteria: [
            { name: "Эстетика и стиль", score: 10 },
            { name: "Музыка (Unravel)", score: 10 },
            { name: "Трансформация героя", score: 10 },
            { name: "Экранизация 2–3 сезонов", score: 7 },
          ],
          plot: [
            {
              label: "Ночной Токио",
              text: "Тихий студент Кэн Канеки после случайного свидания попадает на грань двух миров — людей и гулей, вынужденный научиться выживать в новом теле.",
              spoiler: false,
            },
            {
              label: "1000 минус 7",
              text: "В камере Джейсона Канеки окончательно ломает старую наивность, принимает свою природу гуля и меняет правила игры. Сцена с алыми ликорисами на чёрном фоне стала иконой.",
              spoiler: true,
            },
          ],
          characters: [
            {
              name: "Кэн Канеки",
              role: "одноглазый гуль, «1000-7»",
              parts: ["S1", ":re"],
              favorite: true,
              avatar: zxcAsset("art02"),
            },
            {
              name: "Тоука Кирисима",
              role: "официантка Антейку",
              parts: ["S1", ":re"],
              favorite: false,
            },
            { name: "Джузо Сузуя", role: "следователь CCG", parts: ["S1", ":re"], favorite: false },
          ],
          tracks: [
            { title: "Unravel", artist: "TK from Ling Tosite Sigure", part: "OP 1" },
            { title: "Glassy Sky", artist: "Yutaka Yamada", part: "OST" },
          ],
          related: [
            { title_id: tid(3), note: "Главный мем и саундтрек zxc-мидеров" },
            { title_id: tid(11), note: "Брутальный сэйнэн о сломе и выживании" },
          ],
        },
      },
    }),

    title(11, "anime", "Berserk", {
      slug: "berserk-1997",
      creator: "OLM · Кэнтаро Миура",
      year: 1997,
      genres: ["тёмное фэнтези", "драма", "сэйнэн"],
      cover: zxcAsset("art12"),
      description:
        "Беспощадная трагедия о воле, предательстве и цене мечты. Без «Берсерка» не было бы ни Dark Souls, ни половины современного тёмного фэнтези.",
      entry: {
        status: "done",
        rating: 10,
        progress: 25,
        progress_total: 25,
        favorite: true,
        notes:
          "Экранизация 1997 года — это гипнотическая рисовка целлулоидной эпохи, саундтрек Сусуму Хирасавы, от которого бегут мурашки, и самая честная история о мужской дружбе и амбициях, которые сжигают всё вокруг.\n\nСмотреть строго версию 1997 года, а сразу после 25-й серии открывать мангу Кэнтаро Миуры с первого тома. Рисунок Миуры — это недостижимый уровень детализации, где каждый разворот как гравюра.",
        details: {
          place: "Версия 1997 + манга",
          criteria: [
            { name: "Драматургия", score: 10 },
            { name: "Атмосфера 90-х", score: 10 },
            { name: "Саундтрек Хирасавы", score: 10 },
            { name: "Персонажи", score: 10 },
          ],
          plot: [
            {
              label: "Отряд Сокола",
              text: "Наёмник Гатс встречает харизматичного лидера Гриффита и впервые в жизни находит место, которое может назвать домом.",
              spoiler: false,
            },
            {
              label: "Затмение",
              text: "Когда багровый бехелит открывает врата к Руке Бога, Гриффит приносит в жертву весь Отряд Сокола ради своей мечты. Гатс теряет глаз и руку, но выживает — с клеймом жертвы на шее.",
              spoiler: true,
            },
          ],
          characters: [
            {
              name: "Гатс",
              role: "Чёрный мечник, идущий против судьбы",
              parts: ["1997"],
              favorite: true,
              avatar: zxcAsset("art12"),
            },
            {
              name: "Гриффит",
              role: "Белый Сокол и главный антагонист",
              parts: ["1997"],
              favorite: false,
            },
            { name: "Каска", role: "командир Отряда Сокола", parts: ["1997"], favorite: false },
          ],
          tracks: [
            { title: "Gats", artist: "Susumu Hirasawa" },
            { title: "Forces", artist: "Susumu Hirasawa" },
            { title: "Behelit", artist: "Susumu Hirasawa" },
          ],
          related: [
            { title_id: tid(1), note: "Миядзаки напрямую вдохновлялся мангой Миуры" },
            { title_id: tid(13), note: "Две главные психологические травмы аниме 90-х" },
          ],
        },
      },
    }),

    title(12, "anime", "High School DxD", {
      slug: "high-school-dxd",
      creator: "TNK · Итиэи Исибуми",
      year: 2012,
      genres: ["экшен", "ранобэ", "фэнтези"],
      cover: zxcAsset("art01"),
      description:
        "Тайтл, пересмотренный 7 раз — и настоящая причина, почему появились libsocial-sdk, ranobelib-companion и половина моих пет-проектов на GitHub.",
      entry: {
        status: "done",
        rating: 10,
        progress: 49,
        progress_total: 49,
        favorite: true,
        notes:
          "Можно сколько угодно иронизировать, но именно желание комфортно дочитать все тома ранобэ High School DxD подтолкнуло написать собственный Python SDK для RanobeLib, потом веб-читалку ranobelib-companion, а затем и документацию anipy.ru.\n\nЕсли отбросить шутки, в ранобэ неожиданно бодрая мифология с драконами, фракциями и турнирами рейтинговых игр, а Риас Гремори давно стала талисманом zxc.guru.",
        details: {
          place: "Аниме ×7 + Ранобэ (25 томов)",
          favorite_part: "Бои с Вали и Сайраоргом",
          criteria: [
            { name: "Влияние на мой код", score: 10 },
            { name: "Риас Гремори", score: 10 },
            { name: "Драйв и бои", score: 9 },
            { name: "Ранобэ-лор", score: 9 },
          ],
          plot: [
            {
              label: "Клуб оккультных исследований",
              text: "Иссэй перерождается демоном в свите Риас Гремори, обладая Священным Механизмом Красного Императора Драконов — и оказывается втянут в войну трёх мифологических фракций.",
              spoiler: false,
            },
            {
              label: "Juggernaut Drive",
              text: "Момент, когда шутки заканчиваются и Иссэй теряет контроль из-за угрозы Азии — резкий контраст тона, за который ранобэ и ценят.",
              spoiler: true,
            },
          ],
          characters: [
            {
              name: "Риас Гремори",
              role: "аловолосая принцесса разрушения",
              parts: ["S1–S4"],
              favorite: true,
              avatar: zxcAsset("aboutArt"),
            },
            {
              name: "Акено Химэдзима",
              role: "ферзь свиты Гремори",
              parts: ["S1–S4"],
              favorite: false,
            },
          ],
          tracks: [
            { title: "Trip -innocent of D-", artist: "Larval Stage Planning", part: "OP 1" },
            { title: "Sympathy", artist: "Larval Stage Planning", part: "OP 2" },
          ],
          related: [
            { title_id: tid(3), note: "Две опоры zxc.guru: DxD и Dota" },
            { title_id: tid(10), note: "Красно-чёрный вайб профиля" },
          ],
        },
      },
    }),

    title(13, "anime", "Neon Genesis Evangelion", {
      slug: "neon-genesis-evangelion",
      creator: "Gainax · Хидэаки Анно",
      year: 1995,
      genres: ["психология", "меха", "культ"],
      cover: zxcAsset("art07"),
      description:
        "Психологическая деконструкция жанра меха об одиночестве, страхе близости и цене ответственности. The End of Evangelion — абсолютное кино.",
      entry: {
        status: "done",
        rating: 10,
        progress: 26,
        progress_total: 26,
        favorite: true,
        notes:
          "В первый раз смотришь ради гигантских Евангелионов и Ангелов, во второй — понимаешь, что это вообще не про роботов. Это разговор о дилемме дикобраза: люди ранят друг друга, пытаясь сблизиться, но в одиночестве замерзают ещё сильнее.\n\nПостановка тишины — статичные кадры по 40 секунд, цикады на фоне, свет в лифте — работает сильнее любой современной 3D-графики. Полнометражка The End of Evangelion закрывает сериал так, что после титров хочется час гулять в тишине.",
        details: {
          place: "26 серий + The End of Evangelion",
          criteria: [
            { name: "Психологизм", score: 10 },
            { name: "Режиссура и монтаж", score: 10 },
            { name: "Дизайн Ангелов", score: 10 },
            { name: "Саундтрек", score: 10 },
          ],
          plot: [
            {
              label: "Токио-3 и NERV",
              text: "Четырнадцатилетнего Синдзи вызывает отчуждённый отец — и ставит перед фактом: либо он садится в биомеханического гиганта Еву-01, либо город будет уничтожен.",
              spoiler: false,
            },
            {
              label: "Проект содействия человечеству",
              text: "В The End of Evangelion границы между душами растворяются в море LCL, но Синдзи отказывается от иллюзорного покоя и выбирает реальный мир — даже если в нём снова будет больно.",
              spoiler: true,
            },
          ],
          characters: [
            {
              name: "Синдзи Икари",
              role: "третье дитя, пилот Евы-01",
              parts: ["TV", "EoE"],
              favorite: false,
            },
            {
              name: "Аска Лэнгли",
              role: "второе дитя, пилот Евы-02",
              parts: ["TV", "EoE"],
              favorite: true,
            },
            { name: "Рей Аянами", role: "первое дитя", parts: ["TV", "EoE"], favorite: false },
          ],
          extras: [{ name: "The End of Evangelion", done: true }],
          tracks: [
            { title: "A Cruel Angel's Thesis", artist: "Yoko Takahashi" },
            { title: "Komm, süsser Tod", artist: "ARIANNE", part: "EoE" },
          ],
          related: [
            { title_id: tid(11), note: "Тоже классика 90-х с сокрушительным финалом" },
            { title_id: tid(23), note: "Похожее ощущение обречённости и тайны времени" },
          ],
        },
      },
    }),

    title(14, "anime", "Death Note", {
      slug: "death-note",
      creator: "Madhouse · Цугуми Оба",
      year: 2006,
      genres: ["триллер", "детектив", "нуар"],
      cover: zxcAsset("art08"),
      description:
        "Эталонная интеллектуальная дуэль двух гениев под готический хор, где каждая страница тетради превращается в шахматную партию.",
      entry: {
        status: "done",
        rating: 9,
        progress: 37,
        progress_total: 37,
        notes:
          "Первые 25 серий — вероятно, самый плотный триллер в истории аниме. Сцена с чипсами, ловушка Линд Л. Тейлора, диалог под дождём — режиссёр Тэцуро Араки превращает обычный разговор за столом в эпическую битву.\n\nВо второй половине накал чуть проседает, но финальная серия на складе полностью окупает путь до конца.",
        details: {
          place: "37 серий",
          criteria: [
            { name: "Интеллектуальные дуэли", score: 10 },
            { name: "Напряжение", score: 10 },
            { name: "Саундтрек", score: 10 },
            { name: "Вторая половина", score: 8 },
          ],
          plot: [
            {
              label: "Тетрадь синигами",
              text: "Лучший ученик Японии Лайт Ягами находит тетрадь бога смерти Рюка и решает очистить мир от преступников, став богом нового порядка.",
              spoiler: false,
            },
            {
              label: "Прощание под дождём",
              text: "L знает, кто Кира, но не успевает доказать это до рокового хода Рэм. Сцена на крыше под проливным дождём и колокольный звон — пик сериала.",
              spoiler: true,
            },
          ],
          characters: [
            { name: "L (Эл Лоулайт)", role: "лучший детектив мира", parts: ["S1"], favorite: true },
            { name: "Лайт Ягами", role: "Кира", parts: ["S1"], favorite: false },
          ],
          tracks: [
            { title: "L's Theme", artist: "Yoshihisa Hirano" },
            { title: "Kyrie", artist: "Hideki Taniuchi" },
          ],
          related: [
            { title_id: tid(33), note: "Похожая траектория: от гения до одержимого властью" },
            { title_id: tid(30), note: "Монологи в голове и игра в кошки-мышки" },
          ],
        },
      },
    }),

    // ======================== ФИЛЬМЫ ========================
    title(20, "film", "Бегущий по лезвию 2049", {
      slug: "blade-runner-2049",
      creator: "Дени Вильнёв",
      year: 2017,
      genres: ["киберпанк", "нео-нуар", "sci-fi"],
      cover: zxcAsset("art09"),
      description:
        "Визуальная поэзия Роджера Дикинса и тихая трагедия офицера К в мире снега, гигантских голограмм и мёртвого неона.",
      entry: {
        status: "done",
        rating: 10,
        progress: 164,
        progress_total: 164,
        favorite: true,
        notes:
          "Редчайший случай, когда сиквел культового фильма спустя 35 лет не уступает оригиналу, а местами бьёт ещё больнее. Каждый кадр Роджера Дикинса — оранжевая пыль Лас-Вегаса, серое небо Лос-Анджелеса, отражения воды в офисе Уоллеса — можно вешать на стену.\n\nИстория офицера К цепляет именно тем, что он оказывается не «избранным». Его человечность рождается не из происхождения, а из собственного выбора в финале на ступенях под снегом.",
        details: {
          place: "Пересматриваю каждую зиму",
          criteria: [
            { name: "Операторская работа", score: 10 },
            { name: "Звук и OST", score: 10 },
            { name: "Атмосфера", score: 10 },
            { name: "История героя", score: 10 },
          ],
          plot: [
            {
              label: "Клетки. Связаны.",
              text: "Репликант-детектив К находит на старой ферме тайну, способную обрушить границу между людьми и искусственно созданными существами.",
              spoiler: false,
            },
            {
              label: "Снег на ступенях",
              text: "К узнаёт, что воспоминания о деревянной лошадке принадлежат не ему, а дочери Декарда. Но он всё равно жертвует собой, чтобы отец смог увидеть дочь — став более человечным, чем живые люди вокруг.",
              spoiler: true,
            },
          ],
          characters: [
            {
              name: "Офицер К (Джо)",
              role: "бегущий по лезвию",
              parts: ["2049"],
              favorite: true,
              avatar: zxcAsset("art09"),
            },
            { name: "Джой", role: "голографическая спутница", parts: ["2049"], favorite: false },
          ],
          tracks: [
            { title: "2049", artist: "Hans Zimmer & Benjamin Wallfisch" },
            { title: "Tears in the Rain / Sea Wall", artist: "Hans Zimmer & Benjamin Wallfisch" },
          ],
          related: [
            { title_id: tid(2), note: "Родственный нео-нуарный киберпанк" },
            { title_id: tid(21), note: "Тот же Райан Гослинг и медитативное одиночество" },
          ],
        },
      },
    }),

    title(21, "film", "Драйв", {
      slug: "drive",
      creator: "Николас Виндинг Рефн",
      year: 2011,
      genres: ["нео-нуар", "триллер", "синтвейв"],
      cover: zxcAsset("art10"),
      description:
        "Минимум слов, максимум стиля: ночной Лос-Анджелес, куртка со скорпионом, Kavinsky в колонках и внезапные вспышки хладнокровной жестокости.",
      entry: {
        status: "done",
        rating: 9,
        progress: 100,
        progress_total: 100,
        notes:
          "Фильм, который буквально придумал современный ретровейв-вайб в кино. Первые десять минут — погоня без единого выстрела, построенная целиком на радиоперехватах полиции и тишине внутри салона.\n\nВодитель произносит за весь фильм около сотни слов, но при этом читается полностью. Контраст между тёплой тихой заботой об Айрин и звериной жестокостью в лифте делает фильм незабываемым.",
        details: {
          place: "Ночной просмотр",
          criteria: [
            { name: "Стиль и ритм", score: 10 },
            { name: "Саундтрек", score: 10 },
            { name: "Режиссура", score: 9 },
            { name: "Напряжение", score: 9 },
          ],
          plot: [
            {
              label: "Пять минут",
              text: "Безымянный каскадёр днём и водитель для ограблений ночью помогает соседке и её сыну, случайно переходя дорогу мафии.",
              spoiler: false,
            },
            {
              label: "Сцена в лифте",
              text: "Замедленный поцелуй под мягкий свет и мгновенная, пугающая расправа с наёмником — момент, после которого пути назад для Водителя больше нет.",
              spoiler: true,
            },
          ],
          characters: [
            { name: "Водитель", role: "каскадёр и ночной пилот", parts: ["2011"], favorite: false },
          ],
          tracks: [
            { title: "Nightcall", artist: "Kavinsky" },
            { title: "A Real Hero", artist: "College & Electric Youth" },
          ],
          related: [
            { title_id: tid(20), note: "Тот же молчаливый архетип героя" },
            { title_id: tid(22), note: "Кино о внутреннем разломе и бессоннице" },
          ],
        },
      },
    }),

    title(22, "film", "Бойцовский клуб", {
      slug: "fight-club",
      creator: "Дэвид Финчер",
      year: 1999,
      genres: ["драма", "психология", "сатира"],
      cover: zxcAsset("art03"),
      description:
        "Бессонница, бунт против пластикового мира потребления, дерзкий монтаж Финчера и финал под Where Is My Mind.",
      entry: {
        status: "done",
        rating: 10,
        progress: 139,
        progress_total: 139,
        favorite: true,
        notes:
          "В 18 лет смотришь его как гимн анархии, в 25 — замечаешь, насколько едкая здесь сатира на любой фанатизм и побег от реальности. Финчер сделал абсолютно безупречный монтаж: 25-е кадры, рушащиеся стены каталога IKEA, голосовой ритм рассказчика.\n\nИ да — это тот фильм, который даже зная главный твист, пересматривать ещё интереснее, потому что начинаешь ловить все подсказки с первых минут.",
        details: {
          place: "Пересматриваю раз в пару лет",
          criteria: [
            { name: "Сценарий и диалоги", score: 10 },
            { name: "Монтаж и темп", score: 10 },
            { name: "Актёрский дуэт", score: 10 },
            { name: "Финальная сцена", score: 10 },
          ],
          plot: [
            {
              label: "Бессонница",
              text: "Безымянный клерк страдает от хронической бессонницы, пока в самолёте не знакомится с харизматичным продавцом мыла Тайлером Дёрденом.",
              spoiler: false,
            },
            {
              label: "Мы встретились в странный период моей жизни",
              text: "Тайлер оказывается альтер-эго самого рассказчика, созданным из подавленной ярости. В финале башни финансовых корпораций рушатся под аккорды Pixies.",
              spoiler: true,
            },
          ],
          characters: [
            { name: "Тайлер Дёрден", role: "тень и голос хаоса", parts: ["1999"], favorite: false },
          ],
          tracks: [
            { title: "Where Is My Mind?", artist: "Pixies" },
            { title: "Who Is Tyler Durden?", artist: "The Dust Brothers" },
          ],
          related: [
            { title_id: tid(30), note: "Сэм Эсмейл открыто цитирует Финчера в Мистере Роботе" },
            { title_id: tid(23), note: "Культовый психологический пазл рубежа нулевых" },
          ],
        },
      },
    }),

    title(23, "film", "Донни Дарко", {
      slug: "donnie-darko",
      creator: "Ричард Келли",
      year: 2001,
      genres: ["мистика", "sci-fi", "артхаус"],
      cover: zxcAsset("art06"),
      description:
        "28 дней, 6 часов, 42 минуты и 12 секунд до конца света. Тревожный, завораживающий фильм о времени, отчуждении и жертве.",
      entry: {
        status: "done",
        rating: 9,
        progress: 113,
        progress_total: 113,
        notes:
          "Один из самых странных и притягательных фильмов начала 2000-х. Здесь идеальный баланс между подростковым отчуждением, научной фантастикой про касательные вселенные и гипнотическим саундтреком 80-х.\n\nПосле просмотра хочется лезть читать «Философию путешествий во времени» Роберты Спэрроу и складывать все фрагменты пазла воедино.",
        details: {
          place: "Театральная версия",
          criteria: [
            { name: "Атмосфера тайны", score: 10 },
            { name: "Саундтрек 80-х", score: 10 },
            { name: "Сюжетная головоломка", score: 9 },
            { name: "Послевкусие", score: 10 },
          ],
          plot: [
            {
              label: "Кролик Фрэнк",
              text: "Донни выходит ночью во сне из дома и избегает гибели от упавшей на его комнату турбины самолёта — а фигура в костюме кролика называет точную дату конца света.",
              spoiler: false,
            },
            {
              label: "Возврат артефакта",
              text: "Чтобы закрыть нестабильную касательную вселенную и спасти близких, Донни осознанно остаётся в своей постели в ночь падения двигателя и встречает финал с улыбкой.",
              spoiler: true,
            },
          ],
          characters: [
            { name: "Донни Дарко", role: "Живой Получатель", parts: ["2001"], favorite: false },
          ],
          tracks: [
            { title: "Mad World", artist: "Gary Jules & Michael Andrews" },
            { title: "Head Over Heels", artist: "Tears for Fears" },
          ],
          related: [
            { title_id: tid(13), note: "Одиночество подростка на фоне конца света" },
            { title_id: tid(31), note: "Философия времени и фатализма" },
          ],
        },
      },
    }),

    // ======================== СЕРИАЛЫ ========================
    title(30, "series", "Мистер Робот", {
      slug: "mr-robot",
      creator: "Сэм Эсмейл",
      year: 2015,
      year_end: 2019,
      genres: ["кибертриллер", "психология", "драма"],
      cover: zxcAsset("art05"),
      description:
        "Единственный сериал про хакеров с настоящими командами в терминале, гениальной операторской геометрией и сокрушительной психологической драмой.",
      entry: {
        status: "done",
        rating: 10,
        progress: 4,
        progress_total: 4,
        favorite: true,
        notes:
          "Как разработчику было невероятно приятно видеть на экране реальные Linux-инструменты, социальную инженерию и сетевые атаки без голливудской клоунады. Но к четвёртому сезону понимаешь, что взломы — лишь декорация для глубочайшей истории о травме и одиночестве.\n\nОтдельный восторг — операторская работа (герои прижаты к самому краю кадра, оставляя пустоту над головой) и эксперименты в духе «серии одним дублем» или «серии вообще без единого слова диалога».",
        details: {
          place: "Все 4 сезона",
          favorite_part: "4 сезон · серия 7 (407 Proxy Authentication Required)",
          criteria: [
            { name: "Техническая достоверность", score: 10 },
            { name: "Операторская геометрия", score: 10 },
            { name: "Психология и твисты", score: 10 },
            { name: "Финал истории", score: 10 },
          ],
          plot: [
            {
              label: "Hello, friend",
              text: "Инженер по кибербезопасности Эллиот Алдерсон днём защищает корпорации, а ночью присоединяется к подпольной группе fsociety, чтобы обнулить мировой долг.",
              spoiler: false,
            },
            {
              label: "407 Proxy Authentication Required",
              text: "Театральная пятиактная серия в одной комнате под грозу — момент, когда рушатся все защитные стены памяти Эллиота. Один из сильнейших эпизодов в истории ТВ.",
              spoiler: true,
            },
          ],
          characters: [
            {
              name: "Эллиот Алдерсон",
              role: "инженер ИБ и хакер в чёрном худи",
              parts: ["S1–S4"],
              favorite: true,
              avatar: zxcAsset("art05"),
            },
            {
              name: "Мистер Робот",
              role: "архитектор революции",
              parts: ["S1–S4"],
              favorite: false,
            },
          ],
          tracks: [
            { title: "mrrobot.main.theme", artist: "Mac Quayle" },
            { title: "Outro", artist: "M83", part: "Финал" },
          ],
          related: [
            { title_id: tid(22), note: "Прямое вдохновение сюжета и ненадёжного рассказчика" },
            { title_id: tid(2), note: "Корпорации, взлом и второй голос в голове" },
          ],
        },
      },
    }),

    title(31, "series", "Настоящий детектив", {
      slug: "true-detective",
      creator: "Ник Пиццолатто · HBO",
      year: 2014,
      genres: ["южная готика", "детектив", "нуар"],
      cover: zxcAsset("art13"),
      description:
        "Восемь часов тягучей луизианской готики, мрачная философия Раста Коула и эталонная химия Мэттью Макконахи и Вуди Харрельсона.",
      entry: {
        status: "done",
        rating: 10,
        progress: 1,
        progress_total: 1,
        favorite: true,
        notes:
          "Первый сезон — это законченный восьмичасовой фильм, в котором идеально вообще всё: от титров под Far From Any Road до шестиминутного однодублевого рейда в четвёртой серии.\n\nДиалоги в машине между Растом и Марти можно разбирать на цитаты бесконечно. При всём пессимизме и тьме Каркозы финал под звёздным небом оставляет удивительно честный и тёплый след.",
        details: {
          place: "1 сезон (8 серий)",
          criteria: [
            { name: "Атмосфера южной готики", score: 10 },
            { name: "Актёрская игра", score: 10 },
            { name: "Диалоги и философия", score: 10 },
            { name: "Режиссура Фукунаги", score: 10 },
          ],
          plot: [
            {
              label: "Луизиана, 1995 и 2012",
              text: "Два детектива спустя семнадцать лет дают показания о ритуальном деле, которое сломало их жизни — но убийца, похоже, всё ещё на свободе.",
              spoiler: false,
            },
            {
              label: "Каркоза и звёздное небо",
              text: "После схватки в лабиринте Каркозы Раст выходит из больницы и смотрит на ночное небо: «Когда-то была только тьма. А если спросишь меня — свет побеждает».",
              spoiler: true,
            },
          ],
          characters: [
            { name: "Раст Коул", role: "детектив-философ", parts: ["S1"], favorite: true },
            { name: "Марти Харт", role: "напарник", parts: ["S1"], favorite: false },
          ],
          tracks: [
            { title: "Far From Any Road", artist: "The Handsome Family", part: "OP" },
            { title: "The Angry River", artist: "The Hat ft. Father John Misty" },
          ],
          related: [
            { title_id: tid(23), note: "Время — плоский круг и мрачный фатализм" },
            { title_id: tid(33), note: "Золотой стандарт драматургии HBO / AMC" },
          ],
        },
      },
    }),

    title(32, "series", "Аркейн", {
      slug: "arcane",
      creator: "Fortiche · Riot Games",
      year: 2021,
      year_end: 2024,
      genres: ["анимация", "стимпанк", "драма"],
      cover: zxcAsset("art15"),
      description:
        "Анимация, где каждый кадр написан как картина маслом. Трагедия Джинкс и Вай, раскол Пилтовера и Зауна и запредельная режиссура.",
      entry: {
        status: "done",
        rating: 10,
        progress: 2,
        progress_total: 2,
        notes:
          "Даже как игрок в Dota 2 обязан признать: Fortiche создали визуальное чудо, которое на голову выше почти всей современной анимации. Ручная прорисовка мимики, работа со светом, музыкальные клипы-вставки, встроенные прямо в драматургию боя.\n\nСильнее всего бьёт то, что здесь нет картонных злодеев — у Силко, Джинкс, Виктора и Джейса понятная, болезненная логика.",
        details: {
          place: "2 сезона",
          criteria: [
            { name: "Анимация и арт", score: 10 },
            { name: "Саундтрек", score: 10 },
            { name: "Драма персонажей", score: 9 },
            { name: "Постановка боёв", score: 10 },
          ],
          plot: [
            {
              label: "Два города",
              text: "Блистательный Пилтовер на поверхности и задыхающийся нижний город Заун стоят на грани войны, пока две сестры оказываются по разные стороны баррикад.",
              spoiler: false,
            },
            {
              label: "Ужин Джинкс",
              text: "Финал первого сезона: Силко до последнего вздоха говорит Джинкс «не плачь, ты идеальна», и ракета улетает в витраж совета Пилтовера.",
              spoiler: true,
            },
          ],
          characters: [
            {
              name: "Джинкс (Паудер)",
              role: "искра хаоса Зауна",
              parts: ["S1", "S2"],
              favorite: false,
            },
            { name: "Виктор", role: "вестник эволюции", parts: ["S1", "S2"], favorite: false },
          ],
          tracks: [
            { title: "What Could Have Been", artist: "Sting & Ray Chen", part: "S1 Финал" },
            { title: "Ma Meilleure Ennemie", artist: "Stromae & Pomme", part: "S2" },
          ],
          related: [
            { title_id: tid(2), note: "Неоновая трагедия и музыка в сердце сюжета" },
            { title_id: tid(3), note: "Единственный случай, когда фанат Доты аплодирует миру LoL" },
          ],
        },
      },
    }),

    title(33, "series", "Во все тяжкие", {
      slug: "breaking-bad",
      creator: "Винс Гиллиган · AMC",
      year: 2008,
      year_end: 2013,
      genres: ["криминал", "драма", "классика"],
      cover: zxcAsset("art01"),
      description:
        "Учебник драматургии: пять сезонов беспощадной трансформации школьного учителя химии в Хайзенберга без единой фальшивой ноты.",
      entry: {
        status: "done",
        rating: 10,
        progress: 5,
        progress_total: 5,
        favorite: true,
        notes:
          "Редчайший сериал, который с каждым сезоном становится только сильнее. То, что начинается как отчаянная попытка оставить деньги семье, постепенно обнажает подавленное эго Уолтера Уайта.\n\nЭпизод Ozymandias в пятом сезоне — абсолютный эталон телевизионного накала, когда все пять лет лжи и компромиссов обрушиваются за сорок минут.",
        details: {
          place: "Все 5 сезонов",
          favorite_part: "5 сезон · Ozymandias",
          criteria: [
            { name: "Драматургия и арка", score: 10 },
            { name: "Актёрский состав", score: 10 },
            { name: "Напряжение", score: 10 },
            { name: "Финал (Felina)", score: 10 },
          ],
          plot: [
            {
              label: "Диагноз",
              text: "Скромный учитель химии Уолтер Уайт узнаёт о неоперабельном раке и решает применить свой гений в подпольной лаборатории вместе с бывшим учеником Джесси.",
              spoiler: false,
            },
            {
              label: "Я сделал это для себя",
              text: "В финале Уолтер впервые перестаёт прятаться за отговоркой «ради семьи» и честно признаётся Скайлер: ему нравилось быть Хайзенбергом.",
              spoiler: true,
            },
          ],
          characters: [
            { name: "Уолтер Уайт", role: "Хайзенберг", parts: ["S1–S5"], favorite: false },
            {
              name: "Джесси Пинкман",
              role: "напарник и совесть истории",
              parts: ["S1–S5"],
              favorite: false,
            },
          ],
          tracks: [{ title: "Baby Blue", artist: "Badfinger", part: "Финал" }],
          related: [
            { title_id: tid(14), note: "Та же эволюция героя, опьянённого властью" },
            { title_id: tid(31), note: "Вершина сценарного мастерства на ТВ" },
          ],
        },
      },
    }),
  ],
  posts: [
    {
      id: tid(90),
      kind: "review",
      heading: "Почему Dark Souls III — идеальная точка для всей трилогии",
      body: "Бои стали быстрее, музыка — грандиознее, а финал в Городе за стеной ощущается как прощание со всей эпохой Огня. Когда в самом конце времён остаются только ты и Раб-рыцарь Гаэль на пустыне из пепла, игра перестаёт быть просто испытанием реакции и становится чистой трагедией.",
      title_id: tid(1),
      published_on: "2026-12-10",
    },
    {
      id: tid(91),
      kind: "review",
      heading: "Найт-Сити в три часа ночи: почему Phantom Liberty изменил Cyberpunk 2077",
      body: "Базовый Cyberpunk брал атмосферой и диалогами с Джонни, но Пёсий город превратил игру в плотнейший шпионский триллер без «правильной» концовки. После финального выбора между Сойкой и Ридом реально хочется закрыть игру и помолчать под саундтрек.",
      title_id: tid(2),
      published_on: "2026-12-11",
    },
    {
      id: tid(92),
      kind: "note",
      heading: "0/13/0 SF MID: чему 4 800 часов в Dota 2 научили бэкендера",
      body: "Как дотер не состоялся, зато привычка считать тайминги, читать карту наперёд и сохранять холодную голову в горящем проде осталась навсегда. Ну и zxc.guru без Shadow Fiend просто не существовал бы.",
      title_id: tid(3),
      published_on: "2026-12-12",
    },
    {
      id: tid(93),
      kind: "review",
      heading: "От High School DxD до собственных SDK на Python",
      body: "Вся экосистема libsocial-sdk и ranobelib-companion выросла из одной простой задачи: удобно дочитать ранобэ после седьмого пересмотра DxD. Хорошее напоминание, что самые живучие пет-проекты начинаются с личного интереса, а не с бизнес-плана.",
      title_id: tid(12),
      published_on: "2026-12-13",
    },
    {
      id: tid(94),
      kind: "review",
      heading: "Бегущий по лезвию 2049 и Мистер Робот: два лучших портрета одиночества",
      body: "Офицер К под снегом и Эллиот Алдерсон за ночным терминалом — герои из разных жанров, но про одно и то же: как остаться собой в мире корпораций, симулякров и чужих воспоминаний.",
      title_id: tid(20),
      published_on: "2026-12-14",
    },
  ],
};

const block = <T extends AnyBlock["type"]>(n: number, type: T, settings: unknown): AnyBlock =>
  ({ id: bid(n), type, version: 1, hidden: false, settings }) as AnyBlock;

export const SAMPLE_ZXC_BLOCKS: AnyBlock[] = [
  block(1, "profile", {
    layout: "zxc",
    art_left: zxcAsset("heroLeft"),
    art_right: zxcAsset("heroRight"),
    mirror_right: true,
    cover: zxcAsset("heroRight"),
    avatar: zxcAsset("aboutArt"),
    index_text: "0/13/0 SF MID",
    eyebrow: "Игры · Аниме · Фильмы · Сериалы",
    title: "Александр\nКулебякин",
    role_line: "LLIJIYAPNIK / ZXC Медиа-архив",
    lead: "Нажми на любой тайтл ниже, чтобы провалиться в отзыв автора, оценки по критериям, боссов, саундтрек и спойлеры.",
    mood: "1000-7 · перепрохожу DS III",
    side_note: "МАСТЕР СВОЕГО ПИТОНА",
    cta: { label: "Открыть полки ↓", url: `#b-${bid(3)}` },
    pattern: "diagonal",
  }),
  block(2, "split", {
    layout: "zxc-about",
    kicker: "1000-7",
    title: "Я люблю\nDxD",
    lead: "Собираю полки,\nпотому что пересматривал любимое аниме 7 раз.",
    body: "Здесь всё, что остаётся со мной после кода: Dark Souls III до платины, ночной Найт-Сити в Cyberpunk 2077, бесконечные катки в Dota 2, мрачные аниме, фильмы в духе нео-нуар и сериалы без проходных серий.",
    quote: "Как дотер не состоялся,\nзато коллекцию собрал",
    caption: "моя вайфу",
    tags: ["Игры", "Аниме", "Фильмы", "Сериалы", "1000-7"],
    media: zxcAsset("aboutArt"),
    button: null,
    aspect: "4:5",
    frame_style: "frameless",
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
  }),
  block(3, "shelf", {
    kind: "game",
    style: "zxc",
    label: "Единственный, кто может победить меня, это я сам",
    title: "Игры",
    lead: "Три мира, в которых оставлены тысячи часов: пепел Лотрика, неоновый дождь Найт-Сити и вечный мид на Shadow Fiend.",
    controls: false,
    limit: 12,
    all_link: null,
  }),
  block(4, "shelf", {
    kind: "anime",
    style: "magazine",
    columns: 4,
    label: "1000-7 · Тайтлы, с которых всё началось",
    title: "Аниме",
    lead: "Tokyo Ghoul, Berserk, High School DxD, Neon Genesis Evangelion и Death Note.",
    controls: false,
    limit: 12,
    all_link: null,
  }),
  block(5, "characters", {
    label: "Из всех полок сразу",
    title: "Любимые персонажи",
  }),
  block(6, "shelf", {
    kind: "film",
    style: "strip",
    columns: 4,
    label: "Нео-нуар · 35mm · Полуночный сеанс",
    title: "Фильмы",
    lead: "Кино для трёх часов ночи: одиночество в мегаполисе, синтвейв за рулём и сюжеты, которые не отпускают после титров.",
    controls: false,
    limit: 8,
    all_link: null,
  }),
  block(11, "quotes", {
    layout: "editorial",
    label: "Из заметок и титров",
    title: "",
    items: [
      {
        text: "Умереть за правое дело — самое человечное, что мы можем сделать.",
        source: "Бегущий по лезвию 2049",
        title_id: tid(20),
      },
    ],
  }),
  block(7, "shelf", {
    kind: "series",
    style: "ledger",
    columns: 4,
    label: "Сезоны без права на паузу",
    title: "Сериалы",
    lead: "Терминалы, мрачные расследования и истории распада.",
    controls: false,
    limit: 8,
    all_link: null,
  }),
  block(8, "playlist", {
    layout: "vinyl",
    label: "Саундтрек · OST",
    title: "Плейлист ночи",
    lead: "Нажми Play — звучат атмосферные аудио-превью по мотивам любимых игр, аниме и кино; каждый трек ведёт в карточку тайтла.",
    items: [
      {
        track: "Slave Knight Gael (Ember Preview)",
        artist: "Yuka Kitamura · Dark Souls III",
        title_id: tid(1),
        cover: null,
        url: null,
        audio: zxcAudio("audioGael"),
        audio_url: null,
        duration: "0:16",
      },
      {
        track: "Night City Rain (Synthwave Preview)",
        artist: "Cyberpunk 2077 · OST",
        title_id: tid(2),
        cover: null,
        url: null,
        audio: zxcAudio("audioNightCity"),
        audio_url: null,
        duration: "0:16",
      },
      {
        track: "Unravel · Ash Piano (Preview)",
        artist: "Tokyo Ghoul · OST",
        title_id: tid(10),
        cover: null,
        url: null,
        audio: zxcAudio("audioUnravel"),
        audio_url: null,
        duration: "0:16",
      },
      {
        track: "Gats · Eclipse Elegy (Preview)",
        artist: "Susumu Hirasawa · Berserk",
        title_id: tid(11),
        cover: null,
        url: null,
        audio: zxcAudio("audioGats"),
        audio_url: null,
        duration: "0:16",
      },
      {
        track: "Nightcall · Midnight Pulse (Preview)",
        artist: "Kavinsky · Драйв",
        title_id: tid(21),
        cover: null,
        url: null,
        audio: zxcAudio("audioNightcall"),
        audio_url: null,
        duration: "0:16",
      },
    ],
  }),
  block(9, "posts", {
    layout: "editorial",
    label: "Лента автора",
    title: "Рецензии и заметки",
    kind: "all",
    limit: 6,
  }),
  block(10, "contacts", {
    layout: "zxc",
    eyebrow: "Я абсолют",
    title: "1000-7 гуль\nдединсайд?",
    title_muted: "",
    background: zxcAsset("aboutArt"),
    items: [
      {
        kind: "github",
        label: "GitHub",
        value: "github.com/LLIJIYAPNIK",
        url: "https://github.com/LLIJIYAPNIK",
      },
      {
        kind: "telegram",
        label: "Telegram",
        value: "t.me/takahashi_ryosuki",
        url: "https://t.me/takahashi_ryosuki",
      },
    ],
  }),
];
