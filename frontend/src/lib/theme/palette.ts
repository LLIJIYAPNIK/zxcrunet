/**
 * Profile palette: the user picks one neon (accent), everything else is derived from it.
 * Rules come from design/Неоновые визитки — редизайн.html (`derive`, `safeHue`).
 */
import { contrast, hexToRgb, hslToHex, normalizeHex, rgbToHsl } from "./color";

export type PalettePreset = {
  id: string;
  name: string;
  accent: string;
  second: string;
  style?: PaletteStyle;
};

export const PRESETS: readonly PalettePreset[] = [
  // ZXC signature: crimson blood on pure black (inspired by zxc.guru).
  { id: "zxc-blood", name: "ZXC Кровь", accent: "#ef232b", second: "#d94b52" },
  { id: "sky", name: "Небесный", accent: "#5ab9fc", second: "#ffb545" },
  { id: "cyan", name: "Кибер-циан", accent: "#00e5ff", second: "#ff4f8b" },
  { id: "rose", name: "Неон-роза", accent: "#ff4f8b", second: "#29f0ff" },
  { id: "lime", name: "Кислотный лайм", accent: "#b6ff2e", second: "#ff4f8b" },
  { id: "orange", name: "Лазерный оранж", accent: "#ff7a1a", second: "#2ee6ff" },
  { id: "mint", name: "Мятный", accent: "#3ddc7a", second: "#ffb545" },
  { id: "violet", name: "Ультрафиолет", accent: "#a98bff", second: "#ffe14d" },
  { id: "gold", name: "Золото", accent: "#ffc93d", second: "#5ab9fc" },
  { id: "scarlet", name: "Алый", accent: "#ff5a5a", second: "#2ee6ff" },
  { id: "teal", name: "Бирюза", accent: "#2dd4bf", second: "#ff7a1a" },
  { id: "sakura", name: "Сакура", accent: "#ffa3c7", second: "#8ef5c6" },
  { id: "ice", name: "Лёд", accent: "#a8e6ff", second: "#ff8fb1" },
  { id: "coral", name: "Коралл", accent: "#ff8a65", second: "#4dd0e1" },
  { id: "toxic", name: "Токсик", accent: "#39ff14", second: "#ff3df0" },
  { id: "mono", name: "Монохром", accent: "#e9edf3", second: "#5ab9fc" },
  // Gothic: deep, low-glow colours.
  { id: "blood", name: "Кровь", accent: "#f0283f", second: "#d4af37" },
  { id: "bone", name: "Кость", accent: "#e3dccb", second: "#ea2d4e" },
  { id: "amethyst", name: "Аметист", accent: "#a257df", second: "#c9c9d1" },
  { id: "absinthe", name: "Абсент", accent: "#7fb800", second: "#a257df" },
  { id: "candle", name: "Свеча", accent: "#e8a33d", second: "#e53b40" },
  // Editorial: midnight magazine palettes.
  { id: "velvet-rose", name: "Бархат и мел", accent: "#ebc1c2", second: "#c81422" },
  { id: "champagne", name: "Шампань", accent: "#e8cfa0", second: "#ebc1c2" },
  { id: "amber-451", name: "Янтарь 451°", accent: "#ffa45c", second: "#e8cfa0" },
  { id: "noir-silver", name: "Серебро нуар", accent: "#b8d3f8", second: "#ebc1c2" },
  { id: "emerald-study", name: "Изумруд", accent: "#7ce0b3", second: "#e8cfa0" },
  // Classic: clean daylight accents for light-background cards.
  { id: "classic-cobalt", name: "Кобальт", accent: "#2563eb", second: "#0f766e", style: "classic" },
  { id: "classic-sage", name: "Шалфей", accent: "#0f766e", second: "#b45309", style: "classic" },
  { id: "classic-slate", name: "Графит", accent: "#334155", second: "#2563eb", style: "classic" },
  {
    id: "classic-terracotta",
    name: "Терракота",
    accent: "#c2410c",
    second: "#0f766e",
    style: "classic",
  },
  { id: "classic-plum", name: "Слива", accent: "#6d28d9", second: "#0e7490", style: "classic" },
];

export const DEFAULT_PRESET = PRESETS[0];

/** Text colours used on top of the accent. */
const INK_DARK = "#0a0d14";
const INK_LIGHT = "#ffffff";

/** Minimum contrast of accent (used for text and links) against the background. */
export const MIN_ACCENT_CONTRAST = 4.5;

export type Palette = {
  accent: string;
  accentInk: string;
  second: string;
  bg: string;
  surface: string;
  raised: string;
  glow: string;
};

/** The violet rule: background tints never go violet; hues 270–330 snap to 255 or 345. */
export function safeHue(hue: number): number {
  if (hue >= 270 && hue <= 330) return hue < 300 ? 255 : 345;
  return hue;
}

/** Adjusts lightness (up on dark grounds, down on light grounds) until `min` contrast is met. */
export function ensureContrast(color: string, background: string, min: number): string {
  const hsl = rgbToHsl(hexToRgb(color));
  let current = normalizeHex(color);
  const lightBg = contrast("#000000", background) > contrast("#ffffff", background);
  if (lightBg) {
    while (contrast(current, background) < min && hsl.l > 12) {
      hsl.l = Math.max(12, hsl.l - 2);
      current = hslToHex(hsl);
    }
    return current;
  }
  while (contrast(current, background) < min && hsl.l < 95) {
    hsl.l = Math.min(95, hsl.l + 2);
    current = hslToHex(hsl);
  }
  return current;
}

function pickInk(accent: string): string {
  return contrast(accent, INK_DARK) >= contrast(accent, INK_LIGHT) ? INK_DARK : INK_LIGHT;
}

/** Background tints and glow strength per card style: zxc is pitch-black, classic is clean daylight. */
const GROUNDS = {
  neon: { bg: [28, 4.6], surface: [24, 8.4], raised: [20, 12], glow: 0.38 },
  gothic: { bg: [14, 3.6], surface: [12, 7.4], raised: [10, 10.8], glow: 0.2 },
  editorial: { bg: [18, 2.8], surface: [16, 6.2], raised: [14, 9.8], glow: 0.28 },
  zxc: { bg: [0, 0], surface: [12, 4.2], raised: [12, 7.8], glow: 0.28 },
  classic: { bg: [14, 97.5], surface: [0, 100], raised: [14, 94], glow: 0.14 },
} as const;

export type PaletteStyle = keyof typeof GROUNDS;

export function derivePalette(
  accentInput: string,
  secondInput?: string,
  style: PaletteStyle = "neon",
): Palette {
  const raw = normalizeHex(accentInput);
  const { h } = rgbToHsl(hexToRgb(raw));
  const tint = safeHue(Math.round(h));
  const ground = GROUNDS[style] ?? GROUNDS.neon;

  const bg = hslToHex({ h: tint, s: ground.bg[0], l: ground.bg[1] });
  const surface = hslToHex({ h: tint, s: ground.surface[0], l: ground.surface[1] });
  const raised = hslToHex({ h: tint, s: ground.raised[0], l: ground.raised[1] });

  const accent = ensureContrast(raw, bg, MIN_ACCENT_CONTRAST);
  const secondRaw = secondInput
    ? normalizeHex(secondInput)
    : hslToHex({ h: safeHue(Math.round((h + 180) % 360)), s: 100, l: 63 });
  const second = ensureContrast(secondRaw, bg, MIN_ACCENT_CONTRAST);

  const [r, g, b] = hexToRgb(accent);
  return {
    accent,
    accentInk: pickInk(accent),
    second,
    bg,
    surface,
    raised,
    glow: `rgba(${r}, ${g}, ${b}, ${ground.glow})`,
  };
}

export function presetPalette(preset: PalettePreset): Palette {
  return derivePalette(preset.accent, preset.second, preset.style ?? "neon");
}

/** CSS custom properties for a palette, to put on any element as inline `style`. */
export function paletteCssVars(p: Palette): Record<`--${string}`, string> {
  return {
    "--accent": p.accent,
    "--accent-ink": p.accentInk,
    "--second": p.second,
    "--bg": p.bg,
    "--surface": p.surface,
    "--raised": p.raised,
    "--glow": p.glow,
  };
}
