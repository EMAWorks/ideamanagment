import { describe, expect, it } from "vitest";
import { parseTheme, themeCookie, THEME_COOKIE } from "@/lib/theme";

describe("tema tercihi", () => {
  it("yalnızca 'dark' koyu temayı açar, varsayılan açık", () => {
    expect(parseTheme("dark")).toBe("dark");
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme(undefined)).toBe("light");
    expect(parseTheme("system")).toBe("light");
    expect(parseTheme("")).toBe("light");
  });

  it("çerez tüm sitede bir yıl geçerli", () => {
    const c = themeCookie("dark");
    expect(c).toContain(`${THEME_COOKIE}=dark`);
    expect(c).toContain("path=/");
    expect(c).toContain("max-age=31536000");
  });
});
