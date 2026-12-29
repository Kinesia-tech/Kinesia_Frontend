import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { useRemote } from "@/features/workspace/application/useRemote"
import type { LegalDocument, Me } from "@/features/workspace/domain/contracts"
import { authenticate, request } from "@/features/workspace/application/gateway"
import {
  ActionForm,
  Field,
  Modal,
  Notice,
} from "@/features/workspace/presentation/components"
import { text } from "@/features/workspace/presentation/form-values"

export function Access({ onLogin }: { onLogin: (user: Me) => void }) {
  const location = useLocation(),
    navigate = useNavigate()
  const mode =
    location.pathname === "/register"
      ? "register"
      : location.pathname === "/activate"
        ? "activate"
        : location.pathname === "/reset-password"
          ? "reset"
          : location.pathname === "/forgot-password"
            ? "forgot"
            : "login"
  const documents = useRemote<LegalDocument[]>("/legal/documents/current")
  const [document, setDocument] = useState<LegalDocument | null>(null),
    [message, setMessage] = useState("")
  const terms = documents.data?.find((d) => d.type === "TERMS_AND_PRIVACY")
  return (
    <main className="real-access">
      <section className="real-access-story">
        <div className="real-access-story-top">
          <Link
            to="/"
            className="real-access-brand-link"
            aria-label="Volver a la portada de KINESIA"
          >
            <img
              src="/kinesia/logo-white.webp"
              alt="KINESIA"
              className="real-brand"
            />
          </Link>
          <div className="real-access-copy">
            <span className="real-eyebrow">APRENDE · CONECTA · COMPARTE</span>
            <h1>
              Un nuevo lenguaje.
              <br />
              Más posibilidades.
            </h1>
            <p>
              Aprende Lengua de Señas Colombiana a tu ritmo y continúa tu camino
              desde cualquier dispositivo.
            </p>
            <small className="real-access-pill">
              Tu progreso, siempre contigo.
            </small>
          </div>
        </div>
        <div className="real-access-kino-stage">
          <span aria-hidden="true" className="real-access-kino-halo" />
          <img
            src="/kinesia/kino.webp"
            width={674}
            height={596}
            alt="Kino, tu compañero de aprendizaje"
            className="real-kino"
          />
        </div>
      </section>
      <section className="real-access-form">
        <div className="real-access-card">
          <div className="real-access-card-top">
            <Link className="real-link real-back-link" to="/">
              ← Volver al inicio
            </Link>
            <span className="real-eyebrow">BIENVENIDO A KINESIA</span>
          </div>
          <h2>
            {mode === "register"
              ? "Crea tu cuenta"
              : mode === "forgot"
                ? "Recupera tu acceso"
                : mode === "reset"
                  ? "Nueva contraseña"
                  : mode === "activate"
                    ? "Activa tu cuenta"
                    : "Qué bueno verte de nuevo"}
          </h2>
          <p className="real-muted">
            {mode === "register"
              ? "Un espacio personal para aprender y conectar con tus clases."
              : "Accede a tu cuenta para continuar aprendiendo."}
          </p>
          {message && <Notice>{message}</Notice>}
          <ActionForm
            key={mode}
            label={
              mode === "register"
                ? "Crear mi cuenta"
                : mode === "login"
                  ? "Iniciar sesión"
                  : "Continuar"
            }
            reset={false}
            onSubmit={async (form) => {
              setMessage("")
              if (mode === "forgot") {
                await request("/auth/forgot-password", "POST", {
                  email: text(form, "email"),
                })
                setMessage(
                  "Si el correo tiene una cuenta, recibirás un enlace para recuperar el acceso.",
                )
                return
              }
              if (mode === "reset" || mode === "activate") {
                const token = new URLSearchParams(location.search).get("token")
                if (!token)
                  throw new Error(
                    "El enlace no contiene un token válido. Solicita uno nuevo.",
                  )
                await request(
                  `/auth/${mode === "reset" ? "reset-password" : "activate"}`,
                  "POST",
                  {
                    token,
                    newPassword: text(form, "password"),
                    ...(mode === "activate"
                      ? { acceptTerms: form.get("acceptTerms") === "on" }
                      : {}),
                  },
                )
                navigate("/login")
                setMessage("Contraseña guardada. Ya puedes iniciar sesión.")
                return
              }
              const user = await authenticate(mode, {
                email: text(form, "email"),
                password: text(form, "password"),
                ...(mode === "register"
                  ? {
                      firstName: text(form, "firstName"),
                      lastName: text(form, "lastName"),
                      birthDate: text(form, "birthDate"),
                      acceptTerms: form.get("acceptTerms") === "on",
                      guardianDeclaration:
                        form.get("guardianDeclaration") === "on",
                    }
                  : {}),
              })
              onLogin(user)
              navigate("/app")
            }}
          >
            {mode === "register" && (
              <>
                <div className="real-form-grid">
                  <Field label="Nombre" name="firstName" />
                  <Field label="Apellido" name="lastName" />
                </div>
                <Field
                  label="Fecha de nacimiento"
                  name="birthDate"
                  type="date"
                  max={new Date().toLocaleDateString("en-CA", {
                    timeZone: "America/Bogota",
                  })}
                />
              </>
            )}
            {["login", "register", "forgot"].includes(mode) && (
              <Field label="Correo electrónico" name="email" type="email" />
            )}
            {mode !== "forgot" && (
              <Field
                label={
                  mode === "login"
                    ? "Contraseña"
                    : "Contraseña (mínimo 8 caracteres)"
                }
                name="password"
                type="password"
              />
            )}
            {(mode === "register" || mode === "activate") && (
              <>
                <label className="real-check">
                  <input
                    name="acceptTerms"
                    type="checkbox"
                    required
                    disabled={!terms}
                  />
                  He leído y acepto los términos y la política de privacidad.
                </label>
                <div className="real-inline">
                  {documents.data?.map((d) => (
                    <button
                      className="real-link"
                      type="button"
                      key={d.id}
                      onClick={() => setDocument(d)}
                    >
                      {d.title}
                    </button>
                  ))}
                </div>
                {!terms && (
                  <Notice error>
                    {documents.error ||
                      "Los documentos legales todavía no están disponibles. Intenta de nuevo más tarde."}
                  </Notice>
                )}
              </>
            )}
            {mode === "register" && (
              <label className="real-check">
                <input type="checkbox" name="guardianDeclaration" />
                Si el estudiante es menor de edad, declaro actuar como su
                representante legal.
              </label>
            )}
          </ActionForm>
          {mode === "login" && (
            <button
              className="real-link"
              onClick={() => navigate("/forgot-password")}
            >
              Olvidé mi contraseña
            </button>
          )}
          <p className="real-access-switch">
            {mode === "register"
              ? "¿Ya tienes una cuenta?"
              : "¿Primera vez aquí?"}{" "}
            <button
              className="real-link"
              onClick={() => {
                setMessage("")
                navigate(mode === "register" ? "/login" : "/register")
              }}
            >
              {mode === "register" ? "Inicia sesión" : "Crea tu cuenta"}
            </button>
          </p>
          <p className="real-muted real-small">
            El registro crea un espacio personal. Los roles de tu colegio se
            asignan desde la institución.
          </p>
        </div>
      </section>
      {document && (
        <Modal
          title={document.title}
          eyebrow={`DOCUMENTO LEGAL · VERSIÓN ${document.version}`}
          onClose={() => setDocument(null)}
        >
          <div className="real-legal-body">{document.body}</div>
          <div className="real-modal-actions">
            <button
              type="button"
              className="real-button"
              onClick={() => setDocument(null)}
            >
              Cerrar documento
            </button>
          </div>
        </Modal>
      )}
    </main>
  )
}
