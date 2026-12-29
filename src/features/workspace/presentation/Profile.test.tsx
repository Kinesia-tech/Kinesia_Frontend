import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { configureGateway } from "@/features/workspace/application/gateway"
import type { Me } from "@/features/workspace/domain/contracts"
import type { WorkspaceGateway } from "@/features/workspace/domain/workspace-gateway"
import { Profile } from "@/features/workspace/presentation/Profile"

const baseUser: Me = {
  id: "u-1",
  userCode: "KIN-LUIS01",
  firstName: "Luis",
  lastName: "Mejía",
  email: "luis@gmail.com",
  phone: null,
  birthDate: "2000-05-10",
  avatarUrl: null,
  platformRole: "USER",
  memberships: [],
  cameraConsent: false,
}

describe("Profile modal workflows", () => {
  let gateway: WorkspaceGateway
  let requestMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    requestMock = vi.fn(async (path: string, method = "GET", body?: unknown) => {
      if (path.startsWith("/classroom-requests/me")) {
        return { items: [], page: 1, pageSize: 100, total: 0 }
      }
      if (path === "/legal/documents/current") {
        return [
          {
            id: "doc-1",
            type: "TERMS_AND_PRIVACY",
            title: "Términos, condiciones y política de privacidad",
            version: "1.0",
            body: "Contenido legal oficial de prueba.",
          },
        ]
      }
      if (path === "/users/me" && method === "PATCH") {
        const patch = body as Partial<Me>
        return { ...baseUser, ...patch }
      }
      if (path === "/users/me/password" && method === "POST") {
        return { accessToken: "new-token", user: baseUser }
      }
      return undefined
    })

    gateway = {
      restoreSession: vi.fn(async () => baseUser),
      authenticate: vi.fn(async () => baseUser),
      request: requestMock as WorkspaceGateway["request"],
      logout: vi.fn(async () => undefined),
      adoptSession: vi.fn(),
      removeLegacyCredentials: vi.fn(),
    }
    configureGateway(gateway)
  })

  it("keeps all edit and security forms closed by default and opens modals on demand", async () => {
    const setUser = vi.fn()
    const changed = vi.fn()

    render(
      <Profile
        user={baseUser}
        revision={0}
        changed={changed}
        setUser={setUser}
      />,
    )

    expect(screen.getByRole("heading", { name: "Luis Mejía" })).toBeInTheDocument()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(screen.queryByLabelText("Nombre")).not.toBeInTheDocument()
    expect(screen.queryByLabelText("Contraseña actual")).not.toBeInTheDocument()
    expect(
      screen.queryByLabelText("Confirma tu contraseña actual"),
    ).not.toBeInTheDocument()
    expect(screen.queryByLabelText("Código de clase")).not.toBeInTheDocument()

    // Open "Cambiar nombre y datos" modal and save
    fireEvent.click(
      screen.getByRole("button", { name: "Cambiar nombre y datos" }),
    )
    expect(
      screen.getByRole("dialog", { name: "Cambiar nombre y datos" }),
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Luis Fernando" },
    })
    fireEvent.change(
      screen.getByLabelText("Teléfono con código de país (opcional)"),
      { target: { value: "+573001112233" } },
    )
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }))

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    )
    expect(requestMock).toHaveBeenCalledWith("/users/me", "PATCH", {
      firstName: "Luis Fernando",
      lastName: "Mejía",
      phone: "+573001112233",
    })
    expect(setUser).toHaveBeenCalled()
    expect(
      screen.getByText("Tus datos personales se actualizaron."),
    ).toBeInTheDocument()
  })

  it("opens password modal, validates confirmation, and closes on Escape", async () => {
    render(
      <Profile
        user={baseUser}
        revision={0}
        changed={vi.fn()}
        setUser={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" }))
    expect(
      screen.getByRole("dialog", { name: "Cambiar contraseña" }),
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Contraseña actual"), {
      target: { value: "OldPass123" },
    })
    fireEvent.change(screen.getByLabelText("Nueva contraseña"), {
      target: { value: "NewPass123" },
    })
    fireEvent.change(screen.getByLabelText("Confirmar nueva contraseña"), {
      target: { value: "Mismatch123" },
    })
    fireEvent.click(
      screen.getByRole("button", { name: "Actualizar contraseña" }),
    )

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "La confirmación no coincide con la nueva contraseña.",
    )

    fireEvent.keyDown(window, { key: "Escape" })
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })
})
