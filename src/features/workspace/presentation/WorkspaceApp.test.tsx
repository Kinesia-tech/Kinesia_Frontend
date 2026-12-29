import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { configureGateway } from "@/features/workspace/application/gateway"
import type { Me } from "@/features/workspace/domain/contracts"
import type { WorkspaceGateway } from "@/features/workspace/domain/workspace-gateway"
import { WorkspaceApp } from "@/features/workspace/presentation/WorkspaceApp"

const user: Me = {
  id: "test-user",
  userCode: "KIN-TESTAA",
  firstName: "Ana",
  lastName: "Pérez",
  email: "ana@example.com",
  phone: null,
  birthDate: "1990-01-01",
  avatarUrl: null,
  platformRole: "USER",
  memberships: [],
  cameraConsent: false,
}
const levels = [
  {
    id: "basic",
    code: "BASIC",
    name: "Básico",
    totalContents: 0,
    masteredContents: 0,
    practicedContents: 0,
    masteredPercent: 0,
    unlocked: true,
    games: [],
  },
  {
    id: "next",
    code: "INTERMEDIATE",
    name: "Intermedio",
    totalContents: 0,
    masteredContents: 0,
    practicedContents: 0,
    masteredPercent: 0,
    unlocked: false,
    games: [],
  },
]
const responses: Record<string, unknown> = {
  "/legal/documents/current": [
    {
      id: "terms",
      type: "TERMS_AND_PRIVACY",
      title: "Términos de prueba",
      body: "Texto de desarrollo",
      version: "1",
    },
  ],
  "/learning/levels": levels,
  "/progress/me": {
    completedRounds: 0,
    averageScore: 0,
    levels,
    recentRounds: [],
    activeRounds: [],
  },
}
let gateway: WorkspaceGateway
function mount(path = "/login") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <WorkspaceApp />
    </MemoryRouter>,
  )
}
beforeEach(() => {
  gateway = {
    restoreSession: vi.fn(async () => null),
    authenticate: vi.fn(async () => user),
    request: async <T,>(path: string) =>
      (responses[path] ??
        (path.startsWith("/contents") || path.startsWith("/classroom-requests")
          ? { items: [], total: 0, page: 1, pageSize: 100 }
          : path.startsWith("/categories")
            ? []
            : user)) as T,
    logout: vi.fn(async () => undefined),
    adoptSession: vi.fn(),
    removeLegacyCredentials: vi.fn(),
  }
  configureGateway(gateway)
})
describe("live workspace", () => {
  it("starts with real login and offers no demo entry or role selector", async () => {
    mount("/demo")
    expect(
      await screen.findByRole("heading", { name: "Qué bueno verte de nuevo" }),
    ).toBeInTheDocument()
    expect(screen.queryByText("Probar demo")).not.toBeInTheDocument()
    expect(screen.queryByLabelText("Rol")).not.toBeInTheDocument()
    expect(gateway.removeLegacyCredentials).toHaveBeenCalled()
  })
  it("authenticates through the gateway and shows server-backed progress", async () => {
    mount()
    await screen.findByLabelText("Correo electrónico")
    fireEvent.change(screen.getByLabelText("Correo electrónico"), {
      target: { value: "ana@example.com" },
    })
    fireEvent.change(screen.getByLabelText("Contraseña"), {
      target: { value: "test-password" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }))
    expect(
      await screen.findByRole("heading", {
        name: "Cada seña abre una puerta.",
      }),
    ).toBeInTheDocument()
    expect(gateway.authenticate).toHaveBeenCalledWith("login", {
      email: "ana@example.com",
      password: "test-password",
    })
    expect(
      await screen.findByRole("button", { name: "IA no disponible" }),
    ).toBeDisabled()
    expect(
      screen.getByRole("button", {
        name: "Completa el 80% del nivel anterior",
      }),
    ).toBeDisabled()
  })
  it("restores a real session and renders an empty dictionary without fallback content", async () => {
    gateway.restoreSession = vi.fn(async () => user)
    mount("/app/dictionary")
    expect(
      await screen.findByText(
        "Todavía no hay contenido publicado en esta sección. Aparecerá aquí cuando esté listo.",
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText("Hola")).not.toBeInTheDocument()
  })
  it("shows a server error without creating an authenticated session", async () => {
    gateway.authenticate = vi.fn(async () => {
      throw new Error("Credenciales incorrectas")
    })
    mount()
    await screen.findByLabelText("Correo electrónico")
    fireEvent.change(screen.getByLabelText("Correo electrónico"), {
      target: { value: "ana@example.com" },
    })
    fireEvent.change(screen.getByLabelText("Contraseña"), {
      target: { value: "wrong-password" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }))
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Credenciales incorrectas",
    )
    expect(
      screen.queryByRole("navigation", { name: "Navegación principal" }),
    ).not.toBeInTheDocument()
  })
  it("only offers institution spaces authorized by the API", async () => {
    gateway.restoreSession = vi.fn(async () => ({
      ...user,
      memberships: [
        {
          id: "membership",
          role: "TEACHER" as const,
          institution: {
            id: "school",
            code: "INS-TESTAA",
            name: "Colegio autorizado",
            status: "ACTIVE",
            logoUrl: null,
          },
        },
      ],
    }))
    mount("/app/home")
    await screen.findByLabelText("Espacio activo")
    expect(
      screen.queryByRole("option", { name: "Administración general" }),
    ).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText("Espacio activo"), {
      target: { value: "membership" },
    })
    await waitFor(() =>
      expect(
        screen.getByRole("navigation", { name: "Navegación principal" }),
      ).toHaveTextContent("Mis clases"),
    )
  })
})
