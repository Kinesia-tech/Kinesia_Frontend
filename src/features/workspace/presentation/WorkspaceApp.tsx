import { useCallback, useEffect, useState } from "react"
import { NavLink, useLocation, useNavigate } from "react-router"
import type { Me } from "@/features/workspace/domain/contracts"
import {
  logout,
  removeLegacyCredentials,
  restoreSession,
} from "@/features/workspace/application/gateway"
import { Access } from "@/features/workspace/presentation/Access"
import {
  Administration,
  InstitutionManagement,
} from "@/features/workspace/presentation/Administration"
import { Classrooms } from "@/features/workspace/presentation/Classrooms"
import { Learning } from "@/features/workspace/presentation/Learning"
import { Profile } from "@/features/workspace/presentation/Profile"
import { Loading, Notice } from "@/features/workspace/presentation/components"
import "@/features/workspace/presentation/workspace.css"

export function WorkspaceApp() {
  const [user, setUser] = useState<Me | null>(null),
    [restoring, setRestoring] = useState(true),
    [error, setError] = useState("")
  const [revision, setRevision] = useState(0),
    [space, setSpace] = useState("personal")
  const location = useLocation(),
    navigate = useNavigate()
  const changed = useCallback(() => setRevision((value) => value + 1), [])
  useEffect(() => {
    removeLegacyCredentials()
    let current = true
    restoreSession()
      .then((me) => {
        if (current) setUser(me)
      })
      .catch((cause: unknown) => {
        if (current)
          setError(
            cause instanceof Error
              ? cause.message
              : "No pudimos recuperar tu sesión.",
          )
      })
      .finally(() => {
        if (current) setRestoring(false)
      })
    const ended = () => {
      setUser(null)
      setSpace("personal")
    }
    window.addEventListener("kinesia:session-ended", ended)
    return () => {
      current = false
      window.removeEventListener("kinesia:session-ended", ended)
    }
  }, [])
  if (restoring)
    return (
      <main className="real-app">
        <Loading />
      </main>
    )
  if (!user)
    return (
      <>
        {error && (
          <Notice error>
            {error}{" "}
            <button
              className="real-link"
              onClick={() => window.location.reload()}
            >
              Reintentar
            </button>
          </Notice>
        )}
        <Access
          onLogin={(me) => {
            setUser(me)
            setError("")
          }}
        />
      </>
    )
  const membership = user.memberships.find(
    (m) => m.id === space && m.institution.status === "ACTIVE",
  )
  const global = space === "global" && user.platformRole === "ADMIN"
  const manager = membership?.role === "INSTITUTION_ADMIN",
    teacher = membership?.role === "TEACHER"
  const tab = location.pathname.split("/")[2] || "home"
  const navigation = global
    ? [
        ["institutions", "Colegios", "▤"],
        ["accounts", "Cuentas", "◉"],
        ["content-admin", "Contenido", "▦"],
        ["profile", "Mi perfil", "○"],
      ]
    : manager
      ? [
          ["institution", "Mi colegio", "▤"],
          ["classes", "Clases", "▦"],
          ["profile", "Mi perfil", "○"],
        ]
      : teacher
        ? [
            ["classes", "Mis clases", "▦"],
            ["profile", "Mi perfil", "○"],
          ]
        : [
            ["home", "Mi camino", "⌂"],
            ["dictionary", "Diccionario", "▤"],
            ["alphabet", "Abecedario", "Aa"],
            ["games", "Juegos", "▦"],
            ["classes", "Mis clases", "▥"],
            ["progress", "Mi progreso", "↗"],
            ["profile", "Mi perfil", "○"],
          ]
  const currentTab = navigation.some(([key]) => key === tab)
    ? tab
    : navigation[0]![0]!
  return (
    <div className="real-app">
      <a className="skip-link" href="#workspace-main">
        Saltar al contenido
      </a>
      <aside className="real-sidebar">
        <NavLink to="/app/home" className="real-brand-link">
          <img src="/kinesia/logo.webp" alt="KINESIA" />
        </NavLink>
        <label className="real-space-label">
          MI ESPACIO
          <select
            aria-label="Espacio activo"
            value={membership?.id ?? (global ? "global" : "personal")}
            onChange={(e) => {
              setSpace(e.target.value)
              navigate("/app")
              changed()
            }}
          >
            <option value="personal">Aprendizaje personal</option>
            {user.platformRole === "ADMIN" && (
              <option value="global">Administración general</option>
            )}
            {user.memberships.map((m) => (
              <option
                value={m.id}
                key={m.id}
                disabled={m.institution.status !== "ACTIVE"}
              >
                {m.institution.name} ·{" "}
                {m.role === "TEACHER"
                  ? "Profesor"
                  : m.role === "STUDENT"
                    ? "Estudiante"
                    : "Administración"}
                {m.institution.status !== "ACTIVE" ? " (suspendido)" : ""}
              </option>
            ))}
          </select>
        </label>
        <nav aria-label="Navegación principal">
          {navigation.map(([key, label, symbol]) => (
            <NavLink
              key={key}
              to={`/app/${key}`}
              className={currentTab === key ? "is-active" : ""}
            >
              <span aria-hidden="true">{symbol}</span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="real-sidebar-foot">
          <img src="/kinesia/kino.webp" alt="" />
          <p>
            Un paso más,
            <br />
            <strong>una nueva conexión.</strong>
          </p>
        </div>
      </aside>
      <div className="real-main-wrap">
        <header className="real-topbar">
          <div>
            <span className="real-eyebrow">
              {global
                ? "ADMINISTRACIÓN"
                : (membership?.institution.name ?? "APRENDIZAJE PERSONAL")}
            </span>
            <h2>{navigation.find(([key]) => key === currentTab)?.[1]}</h2>
          </div>
          <div className="real-inline">
            <span className="real-user-name">{user.firstName}</span>
            <button
              className="real-button secondary small"
              onClick={() => {
                void logout().catch((cause) =>
                  setError((cause as Error).message),
                )
              }}
            >
              Cerrar sesión
            </button>
          </div>
        </header>
        <main id="workspace-main" className="real-main">
          {error && <Notice error>{error}</Notice>}
          {currentTab === "profile" ? (
            <Profile
              user={user}
              revision={revision}
              changed={changed}
              setUser={setUser}
            />
          ) : global ? (
            <Administration
              key={currentTab}
              tab={currentTab}
              revision={revision}
              changed={changed}
            />
          ) : currentTab === "institution" && membership ? (
            <InstitutionManagement
              institutionId={membership.institution.id}
              revision={revision}
              changed={changed}
            />
          ) : currentTab === "classes" ? (
            <Classrooms
              key={space}
              institutionId={membership?.institution.id}
              manage={Boolean(manager || teacher)}
              manager={Boolean(manager)}
              revision={revision}
              changed={changed}
            />
          ) : (
            <Learning
              key={`${space}-${currentTab}`}
              tab={currentTab}
              revision={revision}
              changed={changed}
            />
          )}
        </main>
        <footer className="real-footer">KINESIA · Aprender nos conecta.</footer>
      </div>
    </div>
  )
}
