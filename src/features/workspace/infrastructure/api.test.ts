import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

beforeEach(() => vi.resetModules())
afterEach(() => vi.unstubAllGlobals())
const response = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  })
describe("live session transport", () => {
  it("shares one refresh for concurrent 401 responses and retries requests once", async () => {
    const calls: string[] = []
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, options: RequestInit) => {
        calls.push(url)
        if (url.endsWith("/auth/login"))
          return response({ accessToken: "old", user: { id: "person" } })
        if (url.endsWith("/auth/refresh")) {
          await Promise.resolve()
          return response({ accessToken: "new", user: { id: "person" } })
        }
        return (options.headers as Record<string, string>).Authorization ===
          "Bearer new"
          ? response({ ok: true })
          : response({ code: "UNAUTHORIZED" }, 401)
      }),
    )
    const api = await import("@/features/workspace/infrastructure/api")
    await api.authenticate("login", {})
    expect(
      await Promise.all([api.request("/one"), api.request("/two")]),
    ).toEqual([{ ok: true }, { ok: true }])
    expect(calls.filter((c) => c.endsWith("/auth/refresh"))).toHaveLength(1)
    expect(localStorage.getItem("kinesia:v1:session")).toBeNull()
  })
  it("does not refresh a forbidden request", async () => {
    const fetch = vi.fn(async () =>
      response({ code: "FORBIDDEN", message: "Sin permiso" }, 403),
    )
    vi.stubGlobal("fetch", fetch)
    const api = await import("@/features/workspace/infrastructure/api")
    await expect(api.request("/private")).rejects.toMatchObject({ status: 403 })
    expect(fetch).toHaveBeenCalledTimes(1)
  })
  it("does not treat an unreachable API as a local account", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline")
      }),
    )
    const api = await import("@/features/workspace/infrastructure/api")
    await expect(api.restoreSession()).rejects.toMatchObject({
      code: "NETWORK_ERROR",
    })
  })
  it("removes only the obsolete prototype credential keys", async () => {
    localStorage.setItem("kinesia:v1:accounts", "secret")
    localStorage.setItem("kinesia:v1:session", "untrusted")
    localStorage.setItem("preferred-speed", "0.75")
    const api = await import("@/features/workspace/infrastructure/api")
    api.removeLegacyCredentials()
    expect(localStorage.getItem("kinesia:v1:accounts")).toBeNull()
    expect(localStorage.getItem("kinesia:v1:session")).toBeNull()
    expect(localStorage.getItem("preferred-speed")).toBe("0.75")
  })
  it("falls back to Stage 06 /levels and empty progress when GamesModule is not deployed on backend yet", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith("/learning/levels") || url.endsWith("/progress/me")) {
          return response({ code: "NOT_FOUND", message: "Cannot GET" }, 404)
        }
        if (url.endsWith("/levels")) {
          return response([
            {
              id: "lvl-1",
              code: "BASIC",
              name: "Básico",
              totalContents: 0,
              practicedContents: 0,
              masteredContents: 0,
              masteredPercent: 0,
            },
            {
              id: "lvl-2",
              code: "INTERMEDIATE",
              name: "Intermedio",
              totalContents: 0,
              practicedContents: 0,
              masteredContents: 0,
              masteredPercent: 0,
            },
          ])
        }
        if (url.endsWith("/users/me/uploads")) {
          return response({
            uploadUrl: "http://localhost:3000/api/v1/local-files/ticket-123",
            key: "avatars/u1.png",
          })
        }
        return response({})
      }),
    )
    const api = await import("@/features/workspace/infrastructure/api")
    const levels = await api.request<
      { code: string; unlocked: boolean; games: unknown[] }[]
    >("/learning/levels")
    expect(levels).toEqual([
      expect.objectContaining({ code: "BASIC", unlocked: true, games: [] }),
      expect.objectContaining({
        code: "INTERMEDIATE",
        unlocked: false,
        games: [],
      }),
    ])

    const progress = await api.request<{ completedRounds: number }>(
      "/progress/me",
    )
    expect(progress.completedRounds).toBe(0)

    const upload = await api.request<{ uploadUrl: string }>("/users/me/uploads")
    expect(upload.uploadUrl).toBe("/api/v1/local-files/ticket-123")
  })
})
