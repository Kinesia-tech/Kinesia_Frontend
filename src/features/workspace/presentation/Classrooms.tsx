import { useState } from "react"
import { useRemote } from "@/features/workspace/application/useRemote"
import type {
  Assignment,
  Classroom,
  ClassroomRequest,
  GameType,
  Member,
  Page,
  Round,
} from "@/features/workspace/domain/contracts"
import { GAME_LABELS } from "@/features/workspace/domain/contracts"
import { request } from "@/features/workspace/application/gateway"
import {
  ActionForm,
  DataTable,
  Empty,
  Field,
  Loading,
  Notice,
  Panel,
} from "@/features/workspace/presentation/components"
import { date, text } from "@/features/workspace/presentation/form-values"
import { GamePlayer } from "@/features/workspace/presentation/Learning"

export function Classrooms({
  institutionId,
  manage,
  manager = false,
  revision,
  changed,
}: {
  institutionId?: string
  manage: boolean
  manager?: boolean
  revision: number
  changed: () => void
}) {
  const classes = useRemote<Page<Classroom> | Classroom[]>(
    manage && institutionId
      ? `/institutions/${institutionId}/classrooms?pageSize=100`
      : "/classrooms/me",
    revision,
  )
  const [selected, setSelected] = useState<Classroom | null>(null)
  if (selected)
    return (
      <ClassroomDetail
        classroom={selected}
        institutionId={institutionId}
        manager={manager}
        manage={manage}
        revision={revision}
        changed={changed}
        back={() => setSelected(null)}
      />
    )
  const items = Array.isArray(classes.data)
    ? classes.data
    : (classes.data?.items ?? [])
  return (
    <Panel title={manage ? "Gestionar clases" : "Mis clases"}>
      {manage && institutionId && (
        <ActionForm
          label="Crear clase"
          onSubmit={async (form) => {
            await request(`/institutions/${institutionId}/classrooms`, "POST", {
              name: text(form, "name"),
              description: text(form, "description") || undefined,
            })
            changed()
          }}
        >
          <div className="real-form-grid">
            <Field label="Nombre de la clase" name="name" />
            <Field label="Descripción" name="description" required={false} />
          </div>
        </ActionForm>
      )}
      {classes.loading ? (
        <Loading />
      ) : classes.error ? (
        <Notice error>{classes.error}</Notice>
      ) : items.length ? (
        <div className="real-level-grid">
          {items.map((classroom) => (
            <article className="real-level" key={classroom.id}>
              <span className="real-tag">
                {classroom.code ?? classroom.institution?.name ?? "Clase"}
              </span>
              <h3>{classroom.name}</h3>
              <p>
                {classroom.description ??
                  "Tu espacio de aprendizaje en equipo."}
              </p>
              {classroom.studentCount !== undefined && (
                <p>{classroom.studentCount} estudiantes</p>
              )}
              <button
                className="real-button"
                onClick={() => setSelected(classroom)}
              >
                Abrir clase
              </button>
            </article>
          ))}
        </div>
      ) : (
        <Empty>
          {manage
            ? "Crea tu primera clase para comenzar."
            : "Todavía no perteneces a una clase. Solicita ingreso desde tu perfil con un código CLS-."}
        </Empty>
      )}
    </Panel>
  )
}
function ClassroomDetail({
  classroom,
  institutionId,
  manager,
  manage,
  revision,
  changed,
  back,
}: {
  classroom: Classroom
  institutionId?: string
  manager: boolean
  manage: boolean
  revision: number
  changed: () => void
  back: () => void
}) {
  const teachers = useRemote<Page<Member>>(
    manager && institutionId
      ? `/institutions/${institutionId}/members?role=TEACHER&pageSize=100`
      : null,
    revision,
  )
  const requests = useRemote<Page<ClassroomRequest>>(
    manage
      ? `/classrooms/${classroom.id}/requests?status=PENDING&pageSize=100`
      : null,
    revision,
  )
  const assignments = useRemote<Assignment[]>(
    `/classrooms/${classroom.id}/assignments${manage ? "" : "/me"}`,
    revision,
  )
  const report = useRemote<{
    studentCount: number
    activeStudentsLast7Days: number
    levels: {
      code: string
      name: string
      masteredPercent: number
      accuracy: number
    }[]
    students: {
      membershipId: string
      enrollmentId: string
      firstName: string
      lastName: string | null
      userCode: string
      averageScore: number
      masteredContents: number
      passedAssignments: number
      games: {
        gameType: GameType
        completedRounds: number
        averageScore: number
      }[]
      topics: {
        category: string
        attempts: number
        accuracy: number
        masteredContents: number
      }[]
    }[]
  }>(manage ? `/classrooms/${classroom.id}/progress` : null, revision)
  const [studentSearch, setStudentSearch] = useState("")
  const [round, setRound] = useState<Round | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false)
  if (round)
    return (
      <GamePlayer
        initial={round}
        onExit={() => {
          setRound(null)
          changed()
        }}
      />
    )
  async function play(assignmentId: string, gameType: GameType) {
    setBusy(true)
    setError("")
    try {
      setRound(
        await request<Round>("/game-rounds", "POST", {
          assignmentId,
          gameType,
        }),
      )
    } catch (cause) {
      setError((cause as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <button className="real-link" onClick={back}>
        ← Volver a las clases
      </button>
      <Panel title={classroom.name}>
        <p className="real-code">{classroom.code}</p>
        {!manage && (
          <ActionForm
            label="Solicitar salida de la clase"
            onSubmit={async () => {
              await request("/classroom-requests", "POST", {
                type: "LEAVE",
                classroomId: classroom.id,
              })
              changed()
            }}
          />
        )}
        {manage && (
          <>
            <ActionForm
              label="Guardar cambios de clase"
              reset={false}
              onSubmit={async (form) => {
                await request(`/classrooms/${classroom.id}`, "PATCH", {
                  name: text(form, "name"),
                  description: text(form, "description") || null,
                })
                changed()
              }}
            >
              <div className="real-form-grid">
                <Field label="Nombre" name="name" value={classroom.name} />
                <Field
                  label="Descripción"
                  name="description"
                  value={classroom.description ?? ""}
                  required={false}
                />
              </div>
            </ActionForm>
            <details>
              <summary>Archivar clase vacía</summary>
              <ActionForm
                label="Archivar clase"
                onSubmit={async () => {
                  await request(`/classrooms/${classroom.id}/archive`, "POST")
                  changed()
                  back()
                }}
              >
                <label className="real-check">
                  <input type="checkbox" required />
                  Entiendo que la clase se archivará y no se podrá reactivar.
                </label>
              </ActionForm>
            </details>
          </>
        )}
      </Panel>
      {manager && (
        <Panel title="Profesores de la clase">
          <p>
            Selecciona la lista completa de profesores que tendrán acceso a esta
            clase.
          </p>
          <ActionForm
            label="Guardar profesores asignados"
            onSubmit={async (form) => {
              await request(`/classrooms/${classroom.id}/teachers`, "PUT", {
                membershipIds: form.getAll("teachers").map(String),
              })
              changed()
            }}
          >
            <label className="real-field">
              <span>Profesores autorizados</span>
              <select name="teachers" multiple size={4}>
                {teachers.data?.items.map((t) => (
                  <option key={t.membershipId} value={t.membershipId}>
                    {t.firstName} {t.lastName} · {t.userCode}
                  </option>
                ))}
              </select>
            </label>
            <label className="real-check">
              <input type="checkbox" required />
              Esta selección reemplaza la lista actual de profesores.
            </label>
          </ActionForm>
        </Panel>
      )}
      {manage && (
        <Panel title="Solicitudes pendientes">
          {requests.loading ? (
            <Loading />
          ) : requests.error ? (
            <Notice error>{requests.error}</Notice>
          ) : (
            <DataTable
              headers={["Persona", "Tipo", "Acciones"]}
              rows={(requests.data?.items ?? []).map((r) => [
                `${r.user?.firstName ?? r.firstName ?? ""} ${r.user?.lastName ?? r.lastName ?? ""} ${r.user?.userCode ?? r.userCode ?? ""}`,
                r.type,
                <div className="real-inline">
                  <ActionForm
                    label="Aprobar"
                    onSubmit={async () => {
                      await request(
                        `/classroom-requests/${r.id}/approve`,
                        "POST",
                      )
                      changed()
                    }}
                  />
                  <ActionForm
                    label="Rechazar"
                    onSubmit={async () => {
                      await request(
                        `/classroom-requests/${r.id}/reject`,
                        "POST",
                      )
                      changed()
                    }}
                  />
                </div>,
              ])}
            />
          )}
        </Panel>
      )}
      <Panel title="Tareas">
        {manage && (
          <details>
            <summary>Crear una tarea</summary>
            <ActionForm
              label="Asignar tarea"
              onSubmit={async (form) => {
                await request(
                  `/classrooms/${classroom.id}/assignments`,
                  "POST",
                  {
                    title: text(form, "title"),
                    levelCode: text(form, "levelCode"),
                    instructions: text(form, "instructions") || undefined,
                    dueAt: new Date(text(form, "dueAt")).toISOString(),
                    minScore: Number(text(form, "minScore")),
                  },
                )
                changed()
              }}
            >
              <div className="real-form-grid">
                <Field label="Título" name="title" />
                <label className="real-field">
                  <span>Nivel</span>
                  <select name="levelCode">
                    <option value="BASIC">Básico</option>
                    <option value="INTERMEDIATE">Intermedio</option>
                    <option value="ADVANCED">Avanzado</option>
                  </select>
                </label>
                <Field
                  label="Fecha límite"
                  name="dueAt"
                  type="datetime-local"
                />
                <Field
                  label="Puntaje mínimo"
                  name="minScore"
                  type="number"
                  value={70}
                  min={0}
                  max={100}
                />
                <Field
                  label="Instrucciones"
                  name="instructions"
                  required={false}
                />
              </div>
            </ActionForm>
          </details>
        )}
        {assignments.loading ? (
          <Loading />
        ) : assignments.error ? (
          <Notice error>{assignments.error}</Notice>
        ) : assignments.data?.length ? (
          assignments.data.map((a) => (
            <article className="real-assignment" key={a.id}>
              <div>
                <span className="real-tag">
                  {a.levelCode} · {a.studentStatus ?? "Activa"}
                </span>
                <h3>{a.title}</h3>
                <p>{a.instructions}</p>
                <small>
                  Hasta {date(a.dueAt)} · Mínimo {a.minScore}/100
                  {a.score !== undefined ? ` · Tu puntaje: ${a.score}` : ""}
                </small>
              </div>
              {manage ? (
                <details>
                  <summary>Editar tarea</summary>
                  <ActionForm
                    label="Guardar tarea"
                    onSubmit={async (form) => {
                      await request(`/assignments/${a.id}`, "PATCH", {
                        title: text(form, "title"),
                        minScore: Number(text(form, "minScore")),
                        dueAt: new Date(text(form, "dueAt")).toISOString(),
                      })
                      changed()
                    }}
                  >
                    <Field label="Título" name="title" value={a.title} />
                    <Field
                      label="Puntaje mínimo"
                      name="minScore"
                      type="number"
                      value={a.minScore}
                      min={0}
                      max={100}
                    />
                    <Field
                      label="Fecha límite"
                      name="dueAt"
                      type="datetime-local"
                      value={new Date(
                        new Date(a.dueAt).getTime() -
                          new Date(a.dueAt).getTimezoneOffset() * 60_000,
                      )
                        .toISOString()
                        .slice(0, 16)}
                    />
                  </ActionForm>
                  <ActionForm
                    label="Archivar tarea"
                    onSubmit={async () => {
                      await request(`/assignments/${a.id}/archive`, "POST")
                      changed()
                    }}
                  />
                </details>
              ) : (
                <div className="real-inline">
                  {a.requiredGames.map((game) => (
                    <button
                      key={game}
                      disabled={busy || a.studentStatus === "LOCKED"}
                      className="real-button secondary"
                      onClick={() => void play(a.id, game)}
                    >
                      {GAME_LABELS[game]}
                    </button>
                  ))}
                </div>
              )}
            </article>
          ))
        ) : (
          <Empty>Esta clase todavía no tiene tareas.</Empty>
        )}
        {error && <Notice error>{error}</Notice>}
      </Panel>
      {manage && (
        <Panel title="Progreso de la clase">
          {report.loading ? (
            <Loading />
          ) : report.error ? (
            <Notice error>{report.error}</Notice>
          ) : (
            <>
              <p>
                {report.data?.studentCount ?? 0} estudiantes ·{" "}
                {report.data?.activeStudentsLast7Days ?? 0} activos en los
                últimos 7 días
              </p>
              <DataTable
                headers={["Nivel", "Dominio del curso", "Aciertos"]}
                rows={(report.data?.levels ?? []).map((l) => [
                  l.name,
                  `${l.masteredPercent}%`,
                  `${l.accuracy}%`,
                ])}
              />
              <label className="real-field">
                Buscar estudiante por nombre o código
                <input
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                />
              </label>
              <DataTable
                headers={[
                  "Estudiante",
                  "Código",
                  "Promedio",
                  "Señas dominadas",
                  "Tareas aprobadas",
                  "Acciones",
                ]}
                rows={(report.data?.students ?? [])
                  .filter((s) =>
                    `${s.firstName} ${s.lastName ?? ""} ${s.userCode}`
                      .toLocaleLowerCase()
                      .includes(studentSearch.toLocaleLowerCase()),
                  )
                  .map((s) => [
                    `${s.firstName} ${s.lastName ?? ""}`,
                    s.userCode,
                    `${s.averageScore}/100`,
                    s.masteredContents,
                    s.passedAssignments,
                    <div>
                      <details>
                        <summary>Ver detalle de {s.firstName}</summary>
                        <h4>Desempeño por juego</h4>
                        {s.games?.length ? (
                          <DataTable
                            headers={["Juego", "Rondas", "Promedio"]}
                            rows={s.games.map((g) => [
                              GAME_LABELS[g.gameType],
                              g.completedRounds,
                              `${g.averageScore}/100`,
                            ])}
                          />
                        ) : (
                          <Empty>
                            Aún no hay rondas terminadas de esta clase.
                          </Empty>
                        )}
                        <h4>Temas para reforzar</h4>
                        {s.topics?.length ? (
                          <DataTable
                            headers={[
                              "Tema",
                              "Intentos",
                              "Aciertos",
                              "Dominadas",
                            ]}
                            rows={s.topics.map((t) => [
                              t.category,
                              t.attempts,
                              `${t.accuracy}%`,
                              t.masteredContents,
                            ])}
                          />
                        ) : (
                          <Empty>Aún no hay práctica registrada.</Empty>
                        )}
                      </details>
                      <ActionForm
                        label="Retirar de clase"
                        onSubmit={async () => {
                          await request(
                            `/classrooms/${classroom.id}/students/${s.enrollmentId}`,
                            "DELETE",
                          )
                          changed()
                        }}
                      >
                        <label className="real-check">
                          <input type="checkbox" required />
                          Confirmar retiro
                        </label>
                      </ActionForm>
                    </div>,
                  ])}
              />
            </>
          )}
          <p className="real-muted">
            Este panel muestra únicamente progreso de las tareas de esta clase.
          </p>
        </Panel>
      )}
    </>
  )
}
