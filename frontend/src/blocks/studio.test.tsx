import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AskBlock } from "@/components/public/AskBlock";
import {
  GalleryView,
  PanoramaView,
  ShowcaseView,
  SpotlightView,
} from "@/components/public/EditorialBlocks";
import { MoodboardView } from "@/components/public/MoodboardView";
import { FRAME_STYLES, MEDIA_SHAPES, PhotoFrame } from "@/components/public/PhotoFrame";
import { PublicSite } from "@/components/public/PublicSite";
import { contrast } from "@/lib/theme/color";
import { MIN_ACCENT_CONTRAST, derivePalette } from "@/lib/theme/palette";

import { SAMPLE_MISAWQ_CONTENT, SAMPLE_MISAWQ_THREADS } from "./sample-misawq";

import {
  defaultSettings,
  gallerySchema,
  moodboardSchema,
  panoramaSchema,
  showcaseSchema,
  spotlightSchema,
  validateBlock,
  type AnyBlock,
} from "./schemas";

const PIC = { id: "0195f3a0-0000-7000-8000-000000000010", url: "/media/2026/12/a.webp" };

describe("studio blocks & primitives", () => {
  it("validates defaults for all 8 new studio block types", () => {
    const types = [
      "moodboard",
      "spotlight",
      "gallery",
      "split",
      "marquee_banner",
      "showcase",
      "panorama",
      "ask",
    ] as const;

    for (const type of types) {
      const block = {
        id: "0195f3a0-0000-7000-8000-000000000099",
        type,
        version: 1,
        hidden: false,
        settings: defaultSettings(type, "Мира"),
      } as AnyBlock;
      expect(validateBlock(block)).toBeNull();
    }
  });

  it("renders PhotoFrame across custom frames, shapes, colours and captions", () => {
    const { container } = render(
      <PhotoFrame
        frameStyle="polaroid-color"
        frameColor="#ffe2e3"
        frameBg="#1b141a"
        shape="arch"
        fastener="pin-gold"
        caption="Ночной кадр"
      >
        <div data-testid="inner">img</div>
      </PhotoFrame>,
    );
    const card = container.querySelector(".photo-card");
    expect(card?.getAttribute("data-frame")).toBe("polaroid-color");
    expect(card?.getAttribute("data-shape")).toBe("arch");
    expect(screen.getByText("Ночной кадр")).toBeInTheDocument();
    expect(FRAME_STYLES.length).toBe(14);
    expect(MEDIA_SHAPES.length).toBe(7);
  });

  it("renders MoodboardView with items, zoom controls and minimap", () => {
    const data = moodboardSchema.parse({
      title: "Доска",
      surface: "cork",
      items: [
        { id: "n1", kind: "note", text: "Идея дня", note_tone: "rose", x: 100, y: 100 },
        { id: "p1", kind: "photo", media: PIC, caption: "Кадр 1", x: 350, y: 120 },
      ],
    });
    render(<MoodboardView data={data} />);
    expect(screen.getByText("Идея дня")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "100%" })).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Увеличить"));
    expect(screen.getByText("115%")).toBeInTheDocument();
  });

  it("renders Spotlight, Gallery lightbox, Showcase and Panorama", () => {
    const spot = spotlightSchema.parse({
      title: "All eyes *on you*",
      thumbs: [
        { media: PIC, tag: "кадр один", badge: "01" },
        {
          media: { ...PIC, id: "0195f3a0-0000-7000-8000-000000000011" },
          tag: "кадр два",
          badge: "02",
        },
      ],
    });
    render(<SpotlightView id="spot" settings={spot} />);
    expect(screen.getByText("кадр один")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("кадр два"));
    expect(screen.getByText("кадр два")).toBeInTheDocument();

    const gal = gallerySchema.parse({
      title: "Кадры",
      items: [{ media: PIC, caption: "Закат" }],
    });
    render(<GalleryView id="gal" settings={gal} />);
    expect(screen.getByText("Закат")).toBeInTheDocument();

    const show = showcaseSchema.parse({
      title: "Витрина",
      stands: [{ id: "s1", title: "Мир *один*", poster: PIC }],
    });
    render(<ShowcaseView id="show" settings={show} />);
    expect(screen.getByText("один")).toBeInTheDocument();

    const pano = panoramaSchema.parse({ billboard_text: "Поехали" });
    render(<PanoramaView id="pano" settings={pano} preview />);
    expect(screen.getByText("Поехали")).toBeInTheDocument();
  });

  it("renders AskBlock phone inbox, opens thread and submits in preview", () => {
    const settings = defaultSettings("ask", "Мира");
    render(<AskBlock id="ask" settings={settings} siteTitle="Мира" preview />);
    expect(screen.getByText("Сообщения")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Что сейчас в твоём плейлисте на репите?"));
    expect(screen.getByText("← Назад")).toBeInTheDocument();
    fireEvent.click(screen.getByText("← Назад"));

    fireEvent.change(screen.getByPlaceholderText(settings.question_placeholder), {
      target: { value: "Любимый город?" },
    });
    fireEvent.submit(screen.getByRole("button", { name: settings.submit_label }));
    expect(screen.getByText(/Вопрос отправлен/)).toBeInTheDocument();
  });

  it("editorial palette style meets contrast requirement", () => {
    const p = derivePalette("#ebc1c2", "#c81422", "editorial");
    expect(contrast(p.accent, p.bg)).toBeGreaterThanOrEqual(MIN_ACCENT_CONTRAST);
  });

  it("renders misawq showcase on PublicSite, opens hidden linked moodboard and shows demo Ask threads", () => {
    render(
      <PublicSite
        slug="misawq"
        basePath="/misawq"
        page={SAMPLE_MISAWQ_CONTENT.pages[0]}
        content={SAMPLE_MISAWQ_CONTENT}
        demoThreads={SAMPLE_MISAWQ_THREADS}
      />,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Raw city, sharp mind.");
    expect(screen.getByText("all eyes on m♡ / nyc night")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cover Story" })).toHaveAttribute(
      "href",
      "#b-00000002",
    );
    expect(screen.getByText("Let's Start")).toBeInTheDocument();
    expect(screen.getByText(/Почему 451° в одной из досок/)).toBeInTheDocument();

    // Hidden moodboards are not rendered inline until a Red Carpet stand is opened.
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /Open board/i })[0]);
    const dialog = screen.getByRole("dialog", { name: "Mirror & Flash" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("mirror flash")).toBeInTheDocument();
  });
});
