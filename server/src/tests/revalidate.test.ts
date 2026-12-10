import { afterEach, describe, expect, it, vi } from "vitest";
import { revalidate } from "@/services/revalidate.service";

afterEach(() => vi.unstubAllGlobals());

describe("revalidate", () => {
  it("POSTs tags with the secret header", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);
    await revalidate(["posts", "post:hello"]);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://localhost:3000/api/revalidate");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>)["x-revalidate-secret"]).toBe("secretsecret");
    expect(JSON.parse(init.body as string)).toEqual({ tags: ["posts", "post:hello"] });
  });
  it("swallows network errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    await expect(revalidate(["posts"])).resolves.toBeUndefined();
  });
  it("swallows non-2xx responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    await expect(revalidate(["posts"])).resolves.toBeUndefined();
  });
});
