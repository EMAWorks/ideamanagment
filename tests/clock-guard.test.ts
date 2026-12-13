import { describe, expect, it, vi } from "vitest";
import { isLocalSupabase, measureSkewSeconds } from "@/lib/dev/clock-guard";

describe("saat bekçisi", () => {
  it("yalnız yerel Supabase'te çalışır", () => {
    expect(isLocalSupabase("http://127.0.0.1:54321")).toBe(true);
    expect(isLocalSupabase("http://localhost:54321")).toBe(true);
    expect(isLocalSupabase("https://abc.supabase.co")).toBe(false);
    expect(isLocalSupabase(undefined)).toBe(false);
    expect(isLocalSupabase("bozuk")).toBe(false);
  });

  it("Date başlığından kaymayı saniye olarak ölçer", async () => {
    const geride = new Date(Date.now() - 60_000).toUTCString();
    const fetchImpl = vi.fn().mockResolvedValue(new Response("", { headers: { date: geride } }));
    const skew = await measureSkewSeconds("http://127.0.0.1:54321", fetchImpl);
    expect(skew).toBeGreaterThanOrEqual(-62);
    expect(skew).toBeLessThanOrEqual(-58);
  });

  it("Date başlığı yoksa ölçüm yapmaz", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(""));
    expect(await measureSkewSeconds("http://127.0.0.1:54321", fetchImpl)).toBeUndefined();
  });
});
