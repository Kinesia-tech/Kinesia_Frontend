import type { AuthResponse } from "@/features/workspace/domain/contracts"
import type { WorkspaceGateway } from "@/features/workspace/domain/workspace-gateway"

let gateway: WorkspaceGateway | null = null
export function configureGateway(implementation: WorkspaceGateway) {
  gateway = implementation
}
function current(): WorkspaceGateway {
  if (!gateway) throw new Error("Workspace gateway is not configured")
  return gateway
}
export function request<T>(path: string, method = "GET", body?: unknown) {
  return current().request<T>(path, method, body)
}
export const restoreSession = () => current().restoreSession()
export const authenticate = (mode: "login" | "register", body: unknown) =>
  current().authenticate(mode, body)
export const logout = () => current().logout()
export const adoptSession = (response: AuthResponse) =>
  current().adoptSession(response)
export const removeLegacyCredentials = () => current().removeLegacyCredentials()
