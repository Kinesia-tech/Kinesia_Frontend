import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { configureGateway } from "@/features/workspace/application/gateway"
import {
  GamePlayer,
  Learning,
  SpellingSequence,
} from "@/features/workspace/presentation/Learning"

describe("spelling playback", () => {
  it("reveals only the server-provided first-letter hint when requested", () => {
    render(
      <GamePlayer
        onExit={() => undefined}
        initial={{
          id: "r-1",
          gameType: "SPELLING",
          status: "IN_PROGRESS",
          expiresAt: "2030-01-01T00:00:00Z",
          timeLimitSeconds: 40,
          pendingQuestionIds: ["q-1"],
          result: null,
          questions: [
            {
              id: "q-1",
              gameType: "SPELLING",
              answered: false,
              firstLetter: "Ñ",
              letterVideoUrls: ["/letter.mp4"],
            },
          ],
        }}
      />,
    )
    expect(screen.queryByText("Primera letra: Ñ")).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Ver primera letra" }))
    expect(screen.getByText("Primera letra: Ñ")).toBeInTheDocument()
  })
  it("plays one letter at a time and supports advancing and replaying", () => {
    render(<SpellingSequence urls={["/h.mp4", "/o.mp4", "/l.mp4", "/a.mp4"]} />)
    const video = screen.getByLabelText("Video de la seña")
    expect(video).toHaveAttribute("src", "/h.mp4")
    expect(video).not.toHaveAttribute("loop")
    fireEvent.ended(video)
    expect(screen.getByLabelText("Video de la seña")).toHaveAttribute(
      "src",
      "/o.mp4",
    )
    fireEvent.click(screen.getByRole("button", { name: "Letra siguiente" }))
    expect(screen.getByText("Letra 3 de 4")).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole("button", { name: "Repetir desde el inicio" }),
    )
    expect(screen.getByLabelText("Video de la seña")).toHaveAttribute(
      "src",
      "/h.mp4",
    )
    expect(
      screen.getByRole("button", { name: "Letra anterior" }),
    ).toBeDisabled()
  })
})

describe("level exploration and availability feedback", () => {
  it("opens the unlocked level view on click and shows unavailable status cleanly when backend has 0 published videos", async () => {
    configureGateway({
      restoreSession: vi.fn(async () => null),
      authenticate: vi.fn(),
      logout: vi.fn(),
      adoptSession: vi.fn(),
      removeLegacyCredentials: vi.fn(),
      request: async <T,>(path: string) => {
        if (path === "/learning/levels") {
          return [
            {
              id: "l-basic",
              code: "BASIC",
              name: "Básico",
              totalContents: 0,
              practicedContents: 0,
              masteredContents: 0,
              masteredPercent: 0,
              unlocked: true,
              games: [
                { type: "PAIRS", available: false },
                { type: "MULTIPLE_CHOICE", available: false },
              ],
            },
          ] as T
        }
        if (path === "/progress/me") {
          return {
            completedRounds: 0,
            averageScore: 0,
            levels: [],
            recentRounds: [],
            activeRounds: [],
          } as T
        }
        if (path.startsWith("/categories")) {
          return [
            { id: "cat-1", name: "Abecedario" },
            { id: "cat-2", name: "Saludos" },
          ] as T
        }
        return { items: [], page: 1, pageSize: 100, total: 0 } as T
      },
    })

    render(<Learning tab="home" revision={0} changed={vi.fn()} />)

    // Shows corner status badge and opens level detail on click
    expect(await screen.findByText("Sin contenido por ahora")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Abrir nivel" }))

    expect(
      await screen.findByRole("heading", { name: "Nivel 01 · Básico" }),
    ).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "Abecedario" })).toBeInTheDocument()
    expect(
      screen.getByText(/Las lecciones en video de Básico están en preparación/i),
    ).toBeInTheDocument()

    // Clicking an unavailable game shows the friendly availability modal
    fireEvent.click(screen.getAllByRole("button", { name: "Jugar" })[0]!)
    expect(
      screen.getByRole("dialog", { name: "Función no disponible por ahora" }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Entendido" }))
    fireEvent.click(screen.getByRole("button", { name: "← Volver a tu ruta" }))
    expect(
      screen.getByRole("heading", { name: "Tu ruta, paso a paso" }),
    ).toBeInTheDocument()
  })
})
