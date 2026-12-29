import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { AppRoutes } from "@/app/App"
import { configureGateway } from "@/features/workspace/application/gateway"

beforeEach(() =>
  configureGateway({
    restoreSession: vi.fn(async () => null),
    authenticate: vi.fn(),
    logout: vi.fn(),
    adoptSession: vi.fn(),
    removeLegacyCredentials: vi.fn(),
    request: async <T,>() =>
      [
        {
          id: "terms",
          type: "TERMS_AND_PRIVACY",
          title: "Documento desde API",
          version: "1-local",
          body: "Texto legal de desarrollo",
        },
      ] as T,
  }),
)

describe("public routes of the integrated application", () => {
  it("opens the public home at / and links to the real login", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>,
    )
    expect(
      screen.getByRole("heading", { name: /Detrás de cada seña/ }),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText("Contraseña")).not.toBeInTheDocument()
    expect(document.querySelector('a[href="/demo"]')).toBeNull()
    fireEvent.click(screen.getAllByRole("link", { name: "Iniciar sesión" })[0])
    expect(await screen.findByLabelText("Contraseña")).toBeInTheDocument()
  })
  it("allows reading current legal documents without a session", async () => {
    render(
      <MemoryRouter initialEntries={["/privacidad"]}>
        <AppRoutes />
      </MemoryRouter>,
    )
    expect(await screen.findByText("Documento desde API")).toBeInTheDocument()
    expect(screen.getByText("Texto legal de desarrollo")).toBeInTheDocument()
    expect(screen.queryByLabelText("Contraseña")).not.toBeInTheDocument()
  })
})
