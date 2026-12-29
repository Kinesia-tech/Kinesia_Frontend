import type { AuthResponse, Me } from "@/features/workspace/domain/contracts"

/** The composition root supplies the live implementation; views never select persistence. */
export interface WorkspaceGateway {
  request<T>(path: string, method?: string, body?: unknown): Promise<T>
  restoreSession(): Promise<Me | null>
  authenticate(mode: "login" | "register", body: unknown): Promise<Me>
  logout(): Promise<void>
  adoptSession(response: AuthResponse): void
  removeLegacyCredentials(): void
}
