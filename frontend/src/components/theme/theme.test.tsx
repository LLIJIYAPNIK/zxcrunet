import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PRESETS } from "@/lib/theme/palette";

import { NeonProvider, useNeon } from "./NeonProvider";
import { PalettePicker } from "./PalettePicker";
import { UI_THEME_STORAGE_KEY, UiThemeProvider, defaultUiThemeForPath } from "./UiThemeProvider";
import { UiThemeSwitcher } from "./UiThemeSwitcher";

let mockPathname = "/";
vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

function Harness() {
  const { choice, setChoice, palette } = useNeon();
  return (
    <>
      <PalettePicker value={choice} onChange={setChoice} />
      <output data-testid="accent">{palette.accent}</output>
    </>
  );
}

function renderHarness() {
  const { container } = render(
    <NeonProvider>
      <Harness />
    </NeonProvider>,
  );
  const scope = container.firstElementChild as HTMLElement;
  return { scope };
}

describe("PalettePicker + NeonProvider", () => {
  it("starts with the default preset selected", () => {
    renderHarness();

    expect(screen.getByRole("radio", { name: PRESETS[0].name })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("repaints the scope when a preset is picked", () => {
    const { scope } = renderHarness();
    const rose = PRESETS.find((p) => p.id === "rose")!;

    fireEvent.click(screen.getByRole("radio", { name: rose.name }));

    expect(scope.style.getPropertyValue("--accent")).toBe(rose.accent);
    expect(screen.getByRole("radio", { name: rose.name })).toHaveAttribute("aria-checked", "true");
  });

  it("accepts a custom hex and clears the preset selection", () => {
    const { scope } = renderHarness();

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "#00ff99" } });

    expect(scope.style.getPropertyValue("--accent")).toBe("#00ff99");
    for (const preset of PRESETS) {
      expect(screen.getByRole("radio", { name: preset.name })).toHaveAttribute(
        "aria-checked",
        "false",
      );
    }
  });

  it("flags an invalid hex without changing the palette", () => {
    renderHarness();
    const before = screen.getByTestId("accent").textContent;

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "#zz" } });

    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByTestId("accent").textContent).toBe(before);
  });
});

describe("UiThemeProvider + UiThemeSwitcher", () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.uiTheme;
    mockPathname = "/";
  });

  it("defaults to zxc on landing and calm dark on workspace routes", () => {
    expect(defaultUiThemeForPath("/")).toBe("zxc");
    expect(defaultUiThemeForPath("/app")).toBe("dark");
    expect(defaultUiThemeForPath("/app/sites/123/editor")).toBe("dark");
    expect(defaultUiThemeForPath("/admin")).toBe("dark");
  });

  it("switches between dark, light and zxc and persists the explicit choice", () => {
    mockPathname = "/app";
    render(
      <UiThemeProvider>
        <UiThemeSwitcher />
      </UiThemeProvider>,
    );

    expect(document.documentElement.dataset.uiTheme).toBe("dark");
    expect(screen.getByRole("radio", { name: "Тёмная" })).toHaveAttribute("aria-checked", "true");

    fireEvent.click(screen.getByRole("radio", { name: "Светлая" }));
    expect(document.documentElement.dataset.uiTheme).toBe("light");
    expect(window.localStorage.getItem(UI_THEME_STORAGE_KEY)).toBe("light");

    fireEvent.click(screen.getByRole("radio", { name: "ZXC" }));
    expect(document.documentElement.dataset.uiTheme).toBe("zxc");
    expect(window.localStorage.getItem(UI_THEME_STORAGE_KEY)).toBe("zxc");
  });
});
