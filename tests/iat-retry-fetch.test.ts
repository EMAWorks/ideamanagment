import { describe, expect, it, vi } from "vitest";
import { createIatRetryFetch } from "@/lib/supabase/iat-retry-fetch";

const iatHatasi = () =>
  new Response(JSON.stringify({ code: "PGRST303", message: "JWT issued at future" }), { status: 401 });
const tamam = () => new Response("[]", { status: 200 });
const hemen = () => Promise.resolve();

describe("createIatRetryFetch", () => {
  it("PGRST303 geçene kadar tekrar dener", async () => {
    const base = vi.fn().mockResolvedValueOnce(iatHatasi()).mockResolvedValueOnce(iatHatasi()).mockResolvedValue(tamam());
    const res = await createIatRetryFetch(base, [1, 1, 1], hemen)("http://x/rest/v1/ideas", { method: "POST", body: "{}" });
    expect(res.status).toBe(200);
    expect(base).toHaveBeenCalledTimes(3);
  });

  it("gerçek yetki hatasını tekrar denemez", async () => {
    const base = vi.fn().mockResolvedValue(new Response(JSON.stringify({ code: "PGRST301" }), { status: 401 }));
    const res = await createIatRetryFetch(base, [1, 1], hemen)("http://x/rest/v1/ideas");
    expect(res.status).toBe(401);
    expect(base).toHaveBeenCalledTimes(1);
  });

  it("denemeler biterse son yanıtı olduğu gibi döner", async () => {
    const base = vi.fn().mockImplementation(async () => iatHatasi());
    const res = await createIatRetryFetch(base, [1, 1], hemen)("http://x/rest/v1/ideas");
    expect(res.status).toBe(401);
    expect(await res.json()).toMatchObject({ code: "PGRST303" });
    expect(base).toHaveBeenCalledTimes(3);
  });

  it("akış gövdeli isteği tekrarlamaz (gövde ikinci kez okunamaz)", async () => {
    const base = vi.fn().mockResolvedValue(iatHatasi());
    const body = new ReadableStream();
    await createIatRetryFetch(base, [1], hemen)("http://x/storage/v1/object", { method: "POST", body });
    expect(base).toHaveBeenCalledTimes(1);
  });
});
