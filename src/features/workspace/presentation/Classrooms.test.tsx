import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { configureGateway } from "@/features/workspace/application/gateway"
import { Classrooms } from "@/features/workspace/presentation/Classrooms"

describe("teacher progress", () => {
  it("shows class-only game and topic details and filters students by code", async () => {
    configureGateway({
      restoreSession: vi.fn(async () => null),
      authenticate: vi.fn(),
      logout: vi.fn(),
      adoptSession: vi.fn(),
      removeLegacyCredentials: vi.fn(),
      request: async <T,>(path: string) => {
        const value =
          path === "/classrooms/me"
            ? [{ id: "class-1", name: "Curso real" }]
            : path.endsWith("/progress")
              ? {
                  studentCount: 1,
                  activeStudentsLast7Days: 1,
                  levels: [
                    {
                      code: "BASIC",
                      name: "Básico",
                      masteredPercent: 0,
                      accuracy: 100,
                    },
                  ],
                  students: [
                    {
                      membershipId: "m-1",
                      enrollmentId: "e-1",
                      firstName: "Ana",
                      lastName: "Pérez",
                      userCode: "KIN-ABC123",
                      averageScore: 90,
                      masteredContents: 0,
                      passedAssignments: 1,
                      games: [
                        {
                          gameType: "PAIRS",
                          completedRounds: 2,
                          averageScore: 90,
                        },
                      ],
                      topics: [
                        {
                          category: "Saludos",
                          attempts: 14,
                          accuracy: 75,
                          masteredContents: 0,
                        },
                      ],
                    },
                  ],
                }
              : path.includes("/assignments") || path === "/learning/levels"
                ? []
                : { items: [] }
        return value as T
      },
    })
    render(<Classrooms manage revision={0} changed={vi.fn()} />)
    fireEvent.click(await screen.findByRole("button", { name: "Abrir clase" }))
    expect(await screen.findByText("Ana Pérez")).toBeInTheDocument()
    fireEvent.click(screen.getByText("Ver detalle de Ana"))
    expect(screen.getByText("Saludos")).toBeVisible()
    expect(screen.getByText("Parejas")).toBeVisible()
    const search = screen.getByLabelText(
      "Buscar estudiante por nombre o código",
    )
    fireEvent.change(search, { target: { value: "otra-persona" } })
    expect(screen.queryByText("Ana Pérez")).not.toBeInTheDocument()
    fireEvent.change(search, { target: { value: "kin-abc123" } })
    expect(screen.getByText("Ana Pérez")).toBeInTheDocument()
  })
})
