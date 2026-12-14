import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TitlePage } from "@/components/catalog/TitlePage";
import { CatalogIndex, EMPTY_CATALOG } from "@/lib/catalog/catalog";

import { Blocks } from "./renderers";
import { SAMPLE_CATALOG, SAMPLE_GAMES_BLOCKS, SAMPLE_PERSONAL_BLOCKS } from "./sample-personal";
import { SAMPLE_ZXC_BLOCKS, SAMPLE_ZXC_CATALOG } from "./sample-zxc";
import { SPINE_MIN_WIDTH, spineSize } from "./personal";
import { validateBlock, type AnyBlock } from "./schemas";

const ctx = {
  address: "sasha.zxc.ru.net",
  siteTitle: "Саша Орлов",
  catalog: new CatalogIndex(SAMPLE_CATALOG),
};

describe("personal blocks", () => {
  it("the reference sample is valid", () => {
    for (const block of [...SAMPLE_PERSONAL_BLOCKS, ...SAMPLE_GAMES_BLOCKS]) {
      expect(validateBlock(block), block.type).toBeNull();
    }
  });

  it("renders the profile from the catalog", () => {
    render(<Blocks blocks={SAMPLE_PERSONAL_BLOCKS} ctx={ctx} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Саша Орлов");
    expect(screen.getByText("Дочитываю Канемана")).toBeInTheDocument();
    // «Сейчас», bento with the Dark Souls stack, rings, ticket stubs, playlist, posts.
    expect(screen.getAllByRole("link", { name: /Elden Ring.*86 ч наиграно/ })[0]).toHaveAttribute(
      "href",
      "/games/elden-ring",
    );
    expect(screen.getAllByRole("link", { name: /3 части.*Dark Souls/ })[0]).toHaveAttribute(
      "href",
      "/games/dark-souls",
    );
    expect(screen.getByRole("link", { name: /Леви/ })).toHaveAttribute(
      "href",
      "/anime/attack-on-titan",
    );
    expect(screen.getByRole("link", { name: /Дюна: Часть вторая.*9/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Прочитано по месяцам" })).toBeInTheDocument();
    expect(screen.getByText("Dark Souls III закрывает круг")).toBeInTheDocument();
  });

  it("hides catalog blocks with nothing to show, except in the editor preview", () => {
    const empty = { ...ctx, catalog: new CatalogIndex(EMPTY_CATALOG) };
    const { container, rerender } = render(<Blocks blocks={SAMPLE_GAMES_BLOCKS} ctx={empty} />);
    expect(container).toBeEmptyDOMElement();

    rerender(<Blocks blocks={SAMPLE_GAMES_BLOCKS} ctx={{ ...empty, preview: true }} />);
    expect(container.querySelector("[data-empty-hint]")).not.toBeNull();
  });

  it("the games section lets guests filter", () => {
    render(<Blocks blocks={SAMPLE_GAMES_BLOCKS} ctx={ctx} />);
    const filters = screen.getByRole("group", { name: "Статус" });

    expect(within(filters).getByRole("button", { name: "Все" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("region", { name: "Dark Souls" })).toBeInTheDocument();
  });
});

describe("title page", () => {
  it("shows a series: parts, criteria, spoilers, characters, bosses, tracks, related", () => {
    const index = new CatalogIndex(SAMPLE_CATALOG);
    render(<TitlePage title={index.find("game", "dark-souls")!} index={index} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Dark Souls");
    expect(screen.getByText("2 из 3")).toBeInTheDocument();
    expect(screen.getByText("142 ч")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Части и дополнения" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Показать спойлеры" })).toBeInTheDocument();
    expect(screen.getByText("Боссы · III")).toBeInTheDocument();
    expect(screen.getByText("Firelink Shrine")).toBeInTheDocument();
    expect(screen.getByText(/предшественник · нет на полке/)).toBeInTheDocument();
    expect(screen.getByText("Dark Souls III закрывает круг")).toBeInTheDocument();
  });

  it("renders trailer, boss portrait, playable track, and opens gallery lightbox", () => {
    const base = new CatalogIndex(SAMPLE_CATALOG).find("game", "dark-souls")!;
    const mediaTitle = {
      ...base,
      cover: { id: "0195f3a0-0000-7000-8000-000000000010", url: "/media/cover.webp" },
      entry: {
        ...base.entry!,
        details: {
          ...base.entry!.details,
          hero_video: { id: "0195f3a0-0000-7000-8000-000000000011", url: "/media/hero.mp4" },
          trailer: {
            source: "embed" as const,
            embed: { provider: "youtube" as const, id: "dQw4w9WgXcQ", hash: "" },
            file: null,
            poster: null,
            title: "Официальный трейлер",
          },
          bosses: [
            {
              name: "Маления",
              note: "Клинок Микеллы",
              defeated: true,
              avatar: { id: "0195f3a0-0000-7000-8000-000000000012", url: "/media/boss.webp" },
            },
          ],
          tracks: [
            {
              title: "Gwyn Theme",
              artist: "Motoi Sakuraba",
              part: "I",
              url: null,
              audio: { id: "0195f3a0-0000-7000-8000-000000000013", url: "/media/ost.mp3" },
            },
          ],
          media: [
            {
              kind: "image" as const,
              media: { id: "0195f3a0-0000-7000-8000-000000000014", url: "/media/shot.webp" },
              embed: null,
              poster: null,
              mode: "player" as const,
              caption: "Анор Лондо",
            },
            {
              kind: "video" as const,
              media: { id: "0195f3a0-0000-7000-8000-000000000015", url: "/media/clip.mp4" },
              embed: null,
              poster: null,
              mode: "player" as const,
              caption: "Победа над боссом",
            },
          ],
        },
      },
    };
    const index = new CatalogIndex({ titles: [mediaTitle], posts: [] });
    const { container } = render(<TitlePage title={mediaTitle} index={index} />);

    expect(screen.getByRole("region", { name: "Официальный трейлер" })).toBeInTheDocument();
    expect(container.querySelector('video[src="/media/hero.mp4"]')).not.toBeNull();
    expect(container.querySelector('img[src="/media/boss.webp"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Воспроизвести «Gwyn Theme»" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Анор Лондо" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("1 / 2")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Следующее медиа" }));
    expect(within(dialog).getByText("2 / 2")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Закрыть просмотр" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("book spines", () => {
  it("are never too thin for their text, whatever the id", () => {
    const ids = [
      ...SAMPLE_CATALOG.titles.map((t) => t.id),
      "ffffffff-ffff-7fff-bfff-ffffffffffff",
      "0195f3a0-9999-7999-8999-999999999999",
    ];
    for (const id of ids) {
      const { width } = spineSize({ id } as Parameters<typeof spineSize>[0]);
      expect(width, id).toBeGreaterThanOrEqual(SPINE_MIN_WIDTH);
    }
  });
});

describe("shelf, posts, and quotes grid layouts", () => {
  const zxcCtx = {
    address: "zxc.ru.net",
    siteTitle: "Александр Кулебякин",
    catalog: new CatalogIndex(SAMPLE_ZXC_CATALOG),
    basePath: "/ui/sample/zxc",
  };

  it("renders zxc sample with distinct shelf, quotes, and posts layouts", () => {
    render(<Blocks blocks={SAMPLE_ZXC_BLOCKS} ctx={zxcCtx} />);

    // ZXC games shelf, Magazine anime shelf, Strip films shelf, Ledger series shelf, Editorial quotes & posts
    expect(screen.getByRole("heading", { name: "Dark Souls III" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tokyo Ghoul" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Бегущий по лезвию 2049" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Мистер Робот" })).toBeInTheDocument();
    expect(
      screen.getByText(/Умереть за правое дело — самое человечное, что мы можем сделать/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Почему Dark Souls III — идеальная точка для всей трилогии",
      }),
    ).toBeInTheDocument();
  });

  it("respects column counts on cards shelf and renders posts in list layout", () => {
    const blocks: AnyBlock[] = [
      {
        id: "0195f3c0-0000-7000-a000-000000000091",
        type: "shelf",
        version: 1,
        hidden: false,
        settings: {
          kind: "game",
          style: "cards",
          columns: 2,
          label: "",
          title: "Игры в 2 колонки",
          lead: "",
          controls: false,
          limit: 6,
          all_link: null,
        },
      },
      {
        id: "0195f3c0-0000-7000-a000-000000000092",
        type: "posts",
        version: 1,
        hidden: false,
        settings: {
          layout: "list",
          label: "Список",
          title: "Заметки строками",
          kind: "all",
          limit: 4,
        },
      },
    ];
    for (const b of blocks) expect(validateBlock(b)).toBeNull();
    const { container } = render(<Blocks blocks={blocks} ctx={zxcCtx} />);

    expect(container.querySelector(".\\@2xl\\:grid-cols-2")).not.toBeNull();
    expect(screen.getByRole("heading", { name: "Заметки строками" })).toBeInTheDocument();
  });

  it("renders soundtrack player in deck, vinyl, and list layouts with working controls", () => {
    const playlistBlock = (layout: "deck" | "vinyl" | "list"): AnyBlock => ({
      id: "0195f3c0-0000-7000-a000-000000000095",
      type: "playlist",
      version: 1,
      hidden: false,
      settings: {
        layout,
        label: "OST",
        title: "Саундтреки",
        lead: "",
        items: [
          {
            track: "Track One",
            artist: "Composer A",
            title_id: null,
            cover: null,
            url: "https://music.yandex.ru/",
            audio: { id: "0195f3c0-0000-7000-b000-000000000061", url: "/media/one.mp3" },
            audio_url: null,
            duration: "0:16",
          },
          {
            track: "Track Two",
            artist: "Composer B",
            title_id: null,
            cover: null,
            url: null,
            audio: null,
            audio_url: "https://cdn.example/two.mp3",
            duration: "0:20",
          },
        ],
      },
    });

    for (const layout of ["deck", "vinyl", "list"] as const) {
      const b = playlistBlock(layout);
      expect(validateBlock(b)).toBeNull();
    }

    const { container, rerender } = render(
      <Blocks blocks={[playlistBlock("deck")]} ctx={zxcCtx} />,
    );
    expect(container.querySelector('[data-playlist-layout="deck"]')).not.toBeNull();
    expect(container.querySelector('audio[src="/media/one.mp3"]')).not.toBeNull();

    // Switch to next track, toggle shuffle/repeat/mute
    fireEvent.click(screen.getByRole("button", { name: "Следующий трек" }));
    expect(container.querySelector('audio[src="https://cdn.example/two.mp3"]')).not.toBeNull();

    const shuffle = screen.getByRole("button", { name: "Перемешать треки" });
    fireEvent.click(shuffle);
    expect(shuffle).toHaveAttribute("aria-pressed", "true");

    const repeat = screen.getByRole("button", { name: "Повтор выключен" });
    fireEvent.click(repeat);
    expect(screen.getByRole("button", { name: "Повтор плейлиста" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const mute = screen.getByRole("button", { name: "Выключить звук" });
    fireEvent.click(mute);
    expect(screen.getByRole("button", { name: "Включить звук" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    rerender(<Blocks blocks={[playlistBlock("vinyl")]} ctx={zxcCtx} />);
    expect(container.querySelector('[data-playlist-layout="vinyl"]')).not.toBeNull();

    rerender(<Blocks blocks={[playlistBlock("list")]} ctx={zxcCtx} />);
    expect(container.querySelector('[data-playlist-layout="list"]')).not.toBeNull();
  });
});
