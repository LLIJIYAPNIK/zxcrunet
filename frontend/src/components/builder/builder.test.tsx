import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { defaultSettings, type AnyBlock } from "@/blocks/schemas";
import type { Site } from "@/lib/api/client";

import { Builder } from "./Builder";
import { cloneBlock, filterBlockTypes } from "./catalog";

vi.mock("@/lib/api/client", () => ({
  api: {
    put: vi.fn(async () => ({ ok: true, data: {} })),
    get: vi.fn(async () => ({ ok: false, error: { code: "unknown" } })),
    patch: vi.fn(async () => ({ ok: true, data: {} })),
    post: vi.fn(async () => ({ ok: true, data: {} })),
  },
}));

function makeSite(blocks: AnyBlock[] = []): Site {
  return {
    id: "00000000-0000-0000-0000-000000000001",
    kind: "business",
    slug: "demo",
    host: "demo.localhost",
    title: "Демо",
    status: "draft",
    seo_title: "",
    seo_description: "",
    unpublished_changes: 0,
    has_unpublished_changes: false,
    published_at: null,
    suspension_reason: "",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    theme: {
      accent: "#ef232b",
      second: "#d94b52",
      style: "zxc",
      heading_font: "",
      body_font: "",
      effects: {
        particles: "none",
        cursor_spotlight: false,
        music_enabled: false,
        music_prompt: "",
        music_title: "",
        music_artist: "",
        music_audio_id: null,
        music_audio_url: null,
        music_accent: null,
      },
    },
    pages: [
      {
        id: "00000000-0000-0000-0000-000000000010",
        path: "",
        title: "Главная",
        position: 0,
        blocks_count: blocks.length,
        blocks: blocks as unknown as Site["pages"][number]["blocks"],
      },
    ],
  };
}

describe("builder catalog helpers", () => {
  it("filters blocks by site kind, category and bilingual search query and excludes retired misawq blocks", () => {
    expect(filterBlockTypes("business", "коллаж")).toContain("collage");
    expect(filterBlockTypes("business", "/hero")).toContain("hero");
    expect(filterBlockTypes("business", "полка")).not.toContain("shelf");
    expect(filterBlockTypes("personal", "полка")).toContain("shelf");
    expect(filterBlockTypes("business", "", "media")).toEqual(["video", "collage", "carousel"]);
    expect(filterBlockTypes("personal", "мудборд")).toEqual([]);
    expect(filterBlockTypes("personal", "вопросы")).toEqual([]);
  });

  it("clones blocks with a fresh id and deep-copied settings", () => {
    const hero: AnyBlock = {
      id: "hero-1",
      type: "hero",
      version: 1,
      hidden: false,
      settings: defaultSettings("hero", "Имя"),
    };
    const copy = cloneBlock(hero);

    expect(copy.id).not.toBe(hero.id);
    expect(copy.settings).toEqual(hero.settings);
    expect(copy.settings).not.toBe(hero.settings);
  });
});

describe("Notion-style Builder", () => {
  it("adds blocks from quick-start, duplicates, undoes and redoes", () => {
    render(<Builder initial={makeSite()} emailVerified />);

    // Quick-add Hero from empty canvas dropzone
    fireEvent.click(screen.getByRole("button", { name: "Шапка" }));
    expect(screen.getByRole("list", { name: "Блоки" }).querySelectorAll("li")).toHaveLength(1);

    // Duplicate the selected Hero block via inspector header button
    const duplicateBtns = screen.getAllByRole("button", { name: "Дублировать" });
    fireEvent.click(duplicateBtns[0]);
    expect(screen.getByRole("list", { name: "Блоки" }).querySelectorAll("li")).toHaveLength(2);

    // Undo removes the duplicate
    fireEvent.click(screen.getByRole("button", { name: "Отменить (Ctrl+Z)" }));
    expect(screen.getByRole("list", { name: "Блоки" }).querySelectorAll("li")).toHaveLength(1);

    // Redo restores the duplicate
    fireEvent.click(screen.getByRole("button", { name: "Повторить (Ctrl+Shift+Z)" }));
    expect(screen.getByRole("list", { name: "Блоки" }).querySelectorAll("li")).toHaveLength(2);
  });

  it("edits text inline right on the live canvas", () => {
    const hero: AnyBlock = {
      id: "hero-inline",
      type: "hero",
      version: 1,
      hidden: false,
      settings: defaultSettings("hero", "Старый заголовок"),
    };
    render(<Builder initial={makeSite([hero])} emailVerified />);

    // Click inline edit button on canvas block toolbar
    fireEvent.click(screen.getByTitle("Править текст"));
    const titleInput = screen.getByPlaceholderText("Главный заголовок");
    fireEvent.change(titleInput, { target: { value: "Новый заголовок ZXC" } });

    expect(screen.getByTestId("builder-preview")).toHaveTextContent("Новый заголовок ZXC");
  });

  it("toggles clean preview mode without editing controls and shows toasts on duplicate", () => {
    const hero: AnyBlock = {
      id: "hero-preview",
      type: "hero",
      version: 1,
      hidden: false,
      settings: defaultSettings("hero", "Визитка"),
    };
    render(<Builder initial={makeSite([hero])} emailVerified />);

    // Duplicate triggers a toast notification
    fireEvent.click(screen.getAllByRole("button", { name: "Дублировать" })[0]);
    expect(screen.getByText("Блок «Шапка» дублирован")).toBeInTheDocument();

    // Enter clean preview: editing handles disappear, rendered content remains
    fireEvent.click(screen.getByRole("button", { name: "Чистый просмотр" }));
    expect(screen.queryByTitle("Править текст")).not.toBeInTheDocument();
    expect(screen.getByTestId("builder-preview")).toHaveTextContent("Визитка");

    // Exit clean preview restores editor controls
    fireEvent.click(screen.getByRole("button", { name: "Вернуться в редактор" }));
    expect(screen.getAllByTitle("Править текст").length).toBeGreaterThan(0);
  });
});
