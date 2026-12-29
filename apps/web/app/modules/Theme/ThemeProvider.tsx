import { createContext, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { match } from "ts-pattern";

import { buildColorPalette, pickMostReadableColor, readCssVariable } from "./helpers";
import { PALETTE_SHADES } from "./theme.constants";
import { useThemeStore } from "./themeStore";

import type { ColorPalette } from "./helpers";
import type { ColorSchema } from "./theme.types";

type ThemeContextType = {
  colorSchema: ColorSchema;
  palette: ColorPalette;
  setColorSchema: (colorSchema: ColorSchema) => void;
};

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const readPaletteFromDocument = () =>
  Object.fromEntries(
    PALETTE_SHADES.map((shade) => [shade, readCssVariable(`--primary-${shade}`)]),
  ) as ColorPalette;

const applyThemePaletteToDocument = (
  schema: ColorSchema,
  mode: "light" | "dark",
): ColorPalette => {
  const { primaryColor, contrastColor, backgroundColor, accentColor } = schema;
  const resolvedPrimary = primaryColor || "#6c5cff";
  const nextPalette = buildColorPalette(resolvedPrimary, { backgroundColor, accentColor });

  Object.entries(nextPalette).forEach(([shade, hex]) => {
    document.documentElement.style.setProperty(`--primary-${shade}`, hex);
  });

  if (mode === "dark") {
    document.documentElement.style.setProperty("--brand", "#7C6BFF");
    document.documentElement.style.setProperty("--contrast", "#FFFFFF");
    document.documentElement.style.setProperty("--color-contrast", "#FFFFFF");
  } else {
    document.documentElement.style.setProperty("--brand", resolvedPrimary);
    document.documentElement.style.setProperty("--contrast", contrastColor || "#FFFFFF");
    document.documentElement.style.setProperty(
      "--color-contrast",
      pickMostReadableColor(resolvedPrimary, [nextPalette[800], nextPalette[100]]),
    );
  }

  return nextPalette;
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useThemeStore((state) => state.theme);
  const hasAppliedInlinePaletteRef = useRef(false);

  const [colorSchema, setColorSchemaState] = useState<ColorSchema>(() => ({
    primaryColor: readCssVariable("--brand"),
    contrastColor: readCssVariable("--color-white"),
    backgroundColor: null,
    accentColor: null,
  }));
  const [palette, setPalette] = useState<ColorPalette>(readPaletteFromDocument);

  const writeColorSchemaToDocument = useCallback((nextColorSchema: ColorSchema) => {
    hasAppliedInlinePaletteRef.current = true;
    setColorSchemaState(nextColorSchema);
  }, []);

  useEffect(() => {
    match(theme)
      .with("dark", () => {
        document.documentElement.classList.add("dark");
      })
      .with("light", () => {
        document.documentElement.classList.remove("dark");
      })
      .exhaustive();

    if (theme === "dark" || hasAppliedInlinePaletteRef.current) {
      hasAppliedInlinePaletteRef.current = true;
      setPalette(applyThemePaletteToDocument(colorSchema, theme));
    }
  }, [colorSchema, theme]);

  return (
    <ThemeContext.Provider
      value={{
        colorSchema,
        palette,
        setColorSchema: writeColorSchemaToDocument,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
