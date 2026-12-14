"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { cn } from "@/lib/cn";
import {
  DEFAULT_PRESET,
  derivePalette,
  paletteCssVars,
  type Palette,
  type PaletteStyle,
} from "@/lib/theme/palette";

import { choiceFromPreset, type PaletteChoice } from "./PalettePicker";
import { useUiTheme } from "./UiThemeProvider";

type NeonContextValue = {
  choice: PaletteChoice;
  palette: Palette;
  setChoice: (choice: PaletteChoice) => void;
};

const NeonContext = createContext<NeonContextValue | null>(null);

export function useNeon(): NeonContextValue {
  const ctx = useContext(NeonContext);
  if (!ctx) throw new Error("useNeon must be used inside <NeonProvider>");
  return ctx;
}

type NeonProviderProps = {
  children: ReactNode;
  initial?: PaletteChoice;
  look?: PaletteStyle;
  className?: string;
};

/** Holds the live palette choice and repaints everything inside through CSS variables. */
export function NeonProvider({ children, initial, look = "zxc", className }: NeonProviderProps) {
  const { theme: uiTheme } = useUiTheme();
  const [choice, setChoiceState] = useState<PaletteChoice>(
    initial ?? choiceFromPreset(DEFAULT_PRESET),
  );
  const [picked, setPicked] = useState(false);

  const setChoice = (next: PaletteChoice) => {
    setPicked(true);
    setChoiceState(next);
  };

  const activeLook: PaletteStyle = uiTheme === "zxc" ? look : "neon";
  const palette = useMemo(
    () => derivePalette(choice.accent, choice.second, activeLook),
    [choice, activeLook],
  );
  const value = useMemo(() => ({ choice, palette, setChoice }), [choice, palette]);
  const isCustom = choice.accent.toLowerCase() !== DEFAULT_PRESET.accent.toLowerCase();

  let inlineStyle: CSSProperties | undefined;
  if (uiTheme === "zxc") {
    inlineStyle = paletteCssVars(palette) as CSSProperties;
  } else if (uiTheme === "dark") {
    inlineStyle = picked ? (paletteCssVars(palette) as CSSProperties) : undefined;
  } else if (picked) {
    // In light mode, preserve light page/card surfaces while still honoring a custom accent choice.
    inlineStyle = {
      "--accent": palette.accent,
      "--accent-ink": palette.accentInk,
      "--second": palette.second,
      "--glow": palette.glow,
    } as CSSProperties;
  }

  return (
    <NeonContext.Provider value={value}>
      <div
        data-zxc-custom={isCustom ? "true" : undefined}
        className={cn("bg-bg text-ink transition-colors duration-300", className)}
        style={inlineStyle}
      >
        {children}
      </div>
    </NeonContext.Provider>
  );
}
