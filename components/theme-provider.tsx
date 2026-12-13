"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { themeCookie, THEME_BACKGROUND, type Theme } from "@/lib/theme";

/** Açık / koyu tema. İlk değer kök layout'ta çerezden okunup `<html>`'e
 * basılıyor (bkz. lib/theme.ts); burada yalnızca seçim değişince sınıf,
 * çerez ve tarayıcı çubuğu rengi güncelleniyor. */
const ThemeContext = createContext<{ theme: Theme; setTheme: (theme: Theme) => void }>({
  theme: "light",
  setTheme: () => {},
});

export function ThemeProvider({ initialTheme, children }: { initialTheme: Theme; children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  const setTheme = useCallback((next: Theme) => {
    const root = document.documentElement;
    root.classList.toggle("dark", next === "dark");
    document.cookie = themeCookie(next);
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", THEME_BACKGROUND[next]));
    setThemeState(next);
  }, []);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
