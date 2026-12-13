/** Tema tercihi bir çerezde tutuluyor; kök layout sunucuda okuyup
 * `<html>`'e `dark` sınıfını basıyor. Böylece ilk boyamada doğru renkler
 * geliyor, satır içi script gerekmiyor (next-themes'in script'i React 19'da
 * "Encountered a script tag" hatası veriyordu). Varsayılan açık tema;
 * sistem tercihine bakılmıyor (konsey kararı). */
export type Theme = "light" | "dark";

export const THEME_COOKIE = "pivotiz-theme";

/** Yalnızca "dark" değeri koyu temayı açar; geri kalan her şey açık. */
export function parseTheme(value: string | undefined | null): Theme {
  return value === "dark" ? "dark" : "light";
}

/** Tarayıcı çubuğu rengi; globals.css'teki --background ile aynı. */
export const THEME_BACKGROUND: Record<Theme, string> = {
  light: "#f7f4ec",
  dark: "#161412",
};

export function themeCookie(theme: Theme): string {
  return `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
}
