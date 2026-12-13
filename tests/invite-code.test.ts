import { describe, expect, it } from "vitest";
import { parseInviteCode } from "@/lib/invite-code";

describe("parseInviteCode", () => {
  it("tam URL'den kodu çıkarır", () => {
    expect(parseInviteCode("https://pivotiz.com/join/a1b2c3d4e5")).toBe("a1b2c3d4e5");
    expect(parseInviteCode("http://localhost:3000/join/a1b2c3d4e5")).toBe("a1b2c3d4e5");
  });

  it("sondaki / işaretini yok sayar", () => {
    expect(parseInviteCode("https://pivotiz.com/join/a1b2c3d4e5/")).toBe("a1b2c3d4e5");
    expect(parseInviteCode("a1b2c3d4e5/")).toBe("a1b2c3d4e5");
  });

  it("sorgu dizesini ve # parçasını yok sayar", () => {
    expect(parseInviteCode("https://pivotiz.com/join/a1b2c3d4e5?utm_source=mail")).toBe("a1b2c3d4e5");
    expect(parseInviteCode("https://pivotiz.com/join/a1b2c3d4e5/?x=1#top")).toBe("a1b2c3d4e5");
  });

  it("baştaki ve sondaki boşlukları kırpar", () => {
    expect(parseInviteCode("  https://pivotiz.com/join/a1b2c3d4e5 \n")).toBe("a1b2c3d4e5");
    expect(parseInviteCode("  a1b2c3d4e5  ")).toBe("a1b2c3d4e5");
  });

  it("yalnız kodu ve yolu kabul eder", () => {
    expect(parseInviteCode("a1b2c3d4e5")).toBe("a1b2c3d4e5");
    expect(parseInviteCode("/join/a1b2c3d4e5")).toBe("a1b2c3d4e5");
    expect(parseInviteCode("pivotiz.com/join/Ab-12_x")).toBe("Ab-12_x");
  });

  it("geçersiz girdide null döner", () => {
    expect(parseInviteCode("")).toBeNull();
    expect(parseInviteCode("   ")).toBeNull();
    expect(parseInviteCode("https://pivotiz.com/workspaces")).toBeNull();
    expect(parseInviteCode("https://pivotiz.com/join/")).toBeNull();
    expect(parseInviteCode("iki kelime")).toBeNull();
    expect(parseInviteCode("kod!?")).toBeNull();
    expect(parseInviteCode("x".repeat(51))).toBeNull();
  });
});
