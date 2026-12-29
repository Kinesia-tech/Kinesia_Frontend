import type {
  AuthResponse,
  Level,
  Me,
  Progress,
} from "@/features/workspace/domain/contracts"

const configured = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "")
export const API_URL = configured
  ? configured.endsWith("/api/v1")
    ? configured
    : `${configured}/api/v1`
  : "/api/v1"

const LOCAL_FILES_ORIGIN_RE =
  /^https?:\/\/(?:localhost|127\.0\.0\.1):3000(\/api\/v1\/local-files\/.+)$/i

function normalizeLocalUrls<T>(payload: T): T {
  if (configured || payload === null || payload === undefined) return payload
  if (typeof payload === "string") {
    const match = LOCAL_FILES_ORIGIN_RE.exec(payload)
    return (match ? match[1] : payload) as T
  }
  if (Array.isArray(payload)) {
    return payload.map((item) => normalizeLocalUrls(item)) as T
  }
  if (typeof payload === "object") {
    const copy: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(
      payload as Record<string, unknown>,
    )) {
      copy[key] = normalizeLocalUrls(value)
    }
    return copy as T
  }
  return payload
}
let token: string | null = null
let refreshPromise: Promise<AuthResponse> | null = null
let restoration: Promise<Me | null> | null = null
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message)
  }
}
function clearSession() {
  token = null
  restoration = null
  window.dispatchEvent(new Event("kinesia:session-ended"))
}
async function send<T>(
  path: string,
  method: string,
  body?: unknown,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
  } catch {
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "No pudimos conectar con el servidor. Revisa la conexión y vuelve a intentarlo.",
    )
  }
  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as {
      code?: string
      message?: string
      details?: { field: string; messages: string[] }[]
    }
    const detail = Array.isArray(error.details)
      ? error.details
          .map((d) => d.messages?.join(" "))
          .filter(Boolean)
          .join(" ")
      : ""
    throw new ApiError(
      response.status,
      error.code ?? "HTTP_ERROR",
      detail || error.message || "No se pudo completar la operación.",
      error.details,
    )
  }
  if (response.status === 204 || response.status === 202) {
    return undefined as T
  }
  return normalizeLocalUrls((await response.json()) as T)
}
async function refresh(): Promise<AuthResponse> {
  if (!refreshPromise)
    refreshPromise = send<AuthResponse>("/auth/refresh", "POST")
      .then((result) => {
        token = result.accessToken
        return result
      })
      .finally(() => {
        refreshPromise = null
      })
  return refreshPromise
}
interface Stage06LevelSummary {
  id: string
  code: string
  name: string
  totalContents: number
  practicedContents: number
  masteredContents: number
  masteredPercent: number
}

function mapStage06Levels(summaries: Stage06LevelSummary[]): Level[] {
  return summaries.map((item, index) => {
    const previous = index > 0 ? summaries[index - 1] : null
    const unlocked =
      index === 0 ||
      item.code === "BASIC" ||
      Boolean(
        previous &&
          previous.totalContents > 0 &&
          previous.masteredPercent >= 80,
      )
    return {
      ...item,
      unlocked,
      games: [],
    }
  })
}

async function fallbackForMissingBackendModule<T>(
  path: string,
  method: string,
): Promise<T | undefined> {
  if (method !== "GET") return undefined
  if (path === "/learning/levels") {
    const summaries = await requestWithRefresh<Stage06LevelSummary[]>(
      "/levels",
      "GET",
    )
    return mapStage06Levels(summaries) as T
  }
  if (path === "/progress/me") {
    const empty: Progress = {
      completedRounds: 0,
      averageScore: 0,
      levels: [],
      recentRounds: [],
      activeRounds: [],
    }
    return empty as T
  }
  if (
    /^\/classrooms\/[^/]+\/assignments(?:\/me)?$/.test(path)
  ) {
    return [] as T
  }
  if (/^\/classrooms\/[^/]+\/progress$/.test(path)) {
    return {
      studentCount: 0,
      activeStudentsLast7Days: 0,
      levels: [],
      students: [],
    } as T
  }
  if (
    path === "/admin/overview" ||
    /^\/institutions\/[^/]+\/overview$/.test(path)
  ) {
    return {} as T
  }
  return undefined
}

async function requestWithRefresh<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  try {
    return await send<T>(path, method, body)
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 401 &&
      !path.startsWith("/auth/")
    ) {
      try {
        await refresh()
        return await send<T>(path, method, body)
      } catch (retryError) {
        clearSession()
        throw retryError
      }
    }
    if (
      error instanceof ApiError &&
      ["ACCOUNT_SUSPENDED", "ACCOUNT_BANNED", "ACCOUNT_DELETED"].includes(
        error.code,
      )
    )
      clearSession()
    throw error
  }
}

export async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  try {
    return await requestWithRefresh<T>(path, method, body)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      const fallback = await fallbackForMissingBackendModule<T>(path, method)
      if (fallback !== undefined) return fallback
    }
    throw error
  }
}
export function restoreSession(): Promise<Me | null> {
  if (!restoration)
    restoration = refresh()
      .then((r) => r.user)
      .catch((error) => {
        restoration = null
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      })
  return restoration
}
export async function authenticate(mode: "login" | "register", body: unknown) {
  const result = await send<AuthResponse>(`/auth/${mode}`, "POST", body)
  token = result.accessToken
  restoration = Promise.resolve(result.user)
  return result.user
}
export async function logout() {
  await send<void>("/auth/logout", "POST")
  clearSession()
}
export function adoptSession(response: AuthResponse) {
  token = response.accessToken
  restoration = Promise.resolve(response.user)
}
export function removeLegacyCredentials() {
  try {
    for (const key of ["kinesia:v1:accounts", "kinesia:v1:session"])
      localStorage.removeItem(key)
  } catch {
    /* Storage may be unavailable; authentication never depends on it. */
  }
}
