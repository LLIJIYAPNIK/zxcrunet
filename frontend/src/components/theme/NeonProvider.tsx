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
  const [choice, setChoice] = useState<PaletteChoice>(initial ?? choiceFromPreset(DEFAULT_PRESET));

  const palette = useMemo(() => derivePalette(choice.accent, choice.second, look), [choice, look]);
  const value = useMemo(() => ({ choice, palette, setChoice }), [choice, palette]);
  const isCustom = choice.accent.toLowerCase() !== DEFAULT_PRESET.accent.toLowerCase();

  return (
    <NeonContext.Provider value={value}>
      <div
        data-zxc-custom={isCustom ? "true" : undefined}
        className={cn("bg-bg text-ink transition-colors duration-300", className)}
        style={paletteCssVars(palette) as CSSProperties}
      >
        {children}
      </div>
    </NeonContext.Provider>
  );
}
