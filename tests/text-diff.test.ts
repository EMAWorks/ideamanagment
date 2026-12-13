import { describe, expect, it } from "vitest";
import { diffWords } from "@/lib/text-diff";

const join = (segments: ReturnType<typeof diffWords>, keep: "before" | "after") =>
  segments
    .filter((s) => s.type === "same" || s.type === (keep === "before" ? "removed" : "added"))
    .map((s) => s.text)
    .join("");

describe("diffWords", () => {
  it("aynı metinde tek 'same' segmenti döner", () => {
    expect(diffWords("Kuluçka merkezleri", "Kuluçka merkezleri")).toEqual([
      { type: "same", text: "Kuluçka merkezleri" },
    ]);
  });

  it("boş eski metinde her şey eklenmiş sayılır", () => {
    expect(diffWords("", "Yeni segment")).toEqual([{ type: "added", text: "Yeni segment" }]);
  });

  it("boş yeni metinde her şey silinmiş sayılır", () => {
    expect(diffWords("Eski segment", "")).toEqual([{ type: "removed", text: "Eski segment" }]);
  });

  it("değişen kelimeyi işaretler, ortak kısmı korur", () => {
    const segments = diffWords("Bireysel kullanıcılar ve öğrenciler", "Kuluçka merkezleri ve öğrenciler");
    expect(segments.some((s) => s.type === "removed" && s.text.includes("Bireysel"))).toBe(true);
    expect(segments.some((s) => s.type === "added" && s.text.includes("Kuluçka"))).toBe(true);
    expect(segments.some((s) => s.type === "same" && s.text.includes("öğrenciler"))).toBe(true);
  });

  it("segmentlerden iki metin de aynen yeniden kurulabilir", () => {
    const before = "Ekipler fikirleri\nnot defterinde tutuyor.";
    const after = "Ekipler fikirleri mesajlaşma gruplarında ve\nnot defterinde tutuyor, kararlar kayboluyor.";
    const segments = diffWords(before, after);
    expect(join(segments, "before")).toBe(before);
    expect(join(segments, "after")).toBe(after);
  });

  it("çok uzun metinlerde tümden silindi/eklendi farkına düşer", () => {
    const before = Array.from({ length: 800 }, (_, i) => `a${i}`).join(" ");
    const after = Array.from({ length: 800 }, (_, i) => `b${i}`).join(" ");
    expect(diffWords(before, after)).toEqual([
      { type: "removed", text: before },
      { type: "added", text: after },
    ]);
  });
});
