import { useEffect, useState } from "react"
import { useRemote } from "@/features/workspace/application/useRemote"
import type {
  AuthResponse,
  ClassroomRequest,
  LegalDocument,
  Me,
  Page,
} from "@/features/workspace/domain/contracts"
import {
  adoptSession,
  logout,
  request,
} from "@/features/workspace/application/gateway"
import {
  ActionForm,
  DataTable,
  Field,
  Loading,
  Modal,
  Notice,
  Panel,
} from "@/features/workspace/presentation/components"
import { text } from "@/features/workspace/presentation/form-values"

type ProfileModal =
  | null
  | "edit-info"
  | "edit-photo"
  | "join-class"
  | "revoke-camera"
  | "change-password"
  | "logout-all"
  | "delete-account"

const REQUEST_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pendiente",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
  CANCELLED: "Cancelada",
}

const REQUEST_TYPE_LABELS: Record<string, string> = {
  JOIN: "Ingreso",
  LEAVE: "Salida",
}

function getInitials(firstName: string, lastName: string | null): string {
  const first = firstName.trim().charAt(0)
  const last = (lastName ?? "").trim().charAt(0)
  return `${first}${last}`.toUpperCase() || "K"
}

export function Profile({
  user,
  revision,
  changed,
  setUser,
}: {
  user: Me
  revision: number
  changed: () => void
  setUser: (me: Me | null) => void
}) {
  const [activeModal, setActiveModal] = useState<ProfileModal>(null)
  const [activeDocument, setActiveDocument] = useState<LegalDocument | null>(
    null,
  )
  const [statusMessage, setStatusMessage] = useState("")
  const [copiedCode, setCopiedCode] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [removingPhoto, setRemovingPhoto] = useState(false)
  const [photoError, setPhotoError] = useState("")

  const requests = useRemote<Page<ClassroomRequest>>(
    "/classroom-requests/me?pageSize=100",
    revision,
  )
  const documents = useRemote<LegalDocument[]>(
    "/legal/documents/current",
    revision,
  )

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview)
    }
  }, [photoPreview])

  function closeModal() {
    setActiveModal(null)
    setPhotoError("")
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview)
      setPhotoPreview(null)
    }
  }

  async function handleCopyCode() {
    await navigator.clipboard.writeText(user.userCode)
    setCopiedCode(true)
    window.setTimeout(() => setCopiedCode(false), 2400)
  }

  async function handleRemovePhoto() {
    setRemovingPhoto(true)
    setPhotoError("")
    try {
      setUser(
        await request<Me>("/users/me", "PATCH", {
          avatarKey: null,
        }),
      )
      changed()
      setStatusMessage("Foto de perfil eliminada.")
      closeModal()
    } catch (cause) {
      setPhotoError(
        cause instanceof Error
          ? cause.message
          : "No se pudo eliminar la foto actual.",
      )
    } finally {
      setRemovingPhoto(false)
    }
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ")
  const roleTag =
    user.platformRole === "ADMIN"
      ? "Administración general"
      : user.memberships.some((m) => m.institution.status === "ACTIVE")
        ? "Cuenta vinculada"
        : "Aprendizaje personal"

  return (
    <>
      {statusMessage && <Notice>{statusMessage}</Notice>}

      <Panel title="Mi perfil">
        <div className="real-profile-card">
          <div className="real-profile-header">
            <div className="real-profile-identity">
              <button
                type="button"
                className="real-profile-avatar-btn"
                onClick={() => {
                  setStatusMessage("")
                  setActiveModal("edit-photo")
                }}
                aria-label="Cambiar foto de perfil"
                title="Cambiar foto de perfil"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={`Foto de perfil de ${fullName}`}
                    className="real-profile-avatar"
                  />
                ) : (
                  <span
                    className="real-profile-avatar-fallback"
                    aria-hidden="true"
                  >
                    {getInitials(user.firstName, user.lastName)}
                  </span>
                )}
              </button>

              <div className="real-profile-meta">
                <div className="real-profile-title-row">
                  <h1>{fullName}</h1>
                  <span className="real-tag">{roleTag}</span>
                </div>
                <p className="real-profile-email">{user.email}</p>
                <p className="real-profile-detail">
                  Teléfono:{" "}
                  <strong>{user.phone ? user.phone : "Sin registrar"}</strong>
                </p>
              </div>
            </div>

            <div className="real-profile-actions">
              <button
                type="button"
                className="real-button secondary"
                onClick={() => {
                  setStatusMessage("")
                  setActiveModal("edit-info")
                }}
              >
                Cambiar nombre y datos
              </button>
              <button
                type="button"
                className="real-button secondary"
                onClick={() => {
                  setStatusMessage("")
                  setActiveModal("edit-photo")
                }}
              >
                Cambiar foto
              </button>
            </div>
          </div>

          <div className="real-profile-code-bar">
            <div>
              <span className="real-profile-code-label">
                Código personal de vinculación
              </span>
              <p className="real-muted">
                Compártelo con tu colegio o profesor si necesitan vincularte a
                un espacio institucional.
              </p>
            </div>
            <div className="real-inline">
              <span className="real-code">{user.userCode}</span>
              <button
                type="button"
                className="real-button small"
                onClick={() => void handleCopyCode()}
              >
                {copiedCode ? "¡Código copiado!" : "Copiar código"}
              </button>
            </div>
          </div>
        </div>
      </Panel>

      <Panel
        title="Mis solicitudes de clase"
        extra={
          <button
            type="button"
            className="real-button"
            onClick={() => {
              setStatusMessage("")
              setActiveModal("join-class")
            }}
          >
            Solicitar ingreso a clase
          </button>
        }
      >
        <p className="real-muted">
          Únete a un curso con el código <code>CLS-</code> de tu profesor. La
          clase aparecerá activa en cuanto aprueben tu solicitud.
        </p>
        {requests.loading ? (
          <Loading />
        ) : requests.error ? (
          <Notice error>{requests.error}</Notice>
        ) : (
          <DataTable
            headers={["Clase", "Solicitud", "Estado", "Acciones"]}
            rows={(requests.data?.items ?? []).map((r) => [
              r.classroom?.name ?? r.classroomName ?? "Clase",
              REQUEST_TYPE_LABELS[r.type] ?? r.type,
              REQUEST_STATUS_LABELS[r.status] ?? r.status,
              r.status === "PENDING" ? (
                <ActionForm
                  label="Cancelar solicitud"
                  showSuccess={false}
                  onSubmit={async () => {
                    await request(`/classroom-requests/${r.id}`, "DELETE")
                    setStatusMessage("Solicitud cancelada.")
                    changed()
                  }}
                />
              ) : (
                "—"
              ),
            ])}
          />
        )}
      </Panel>

      <Panel title="Privacidad y permisos">
        <Notice>
          La práctica con IA está deshabilitada hasta contar con un modelo real.
          No afecta el desbloqueo de tus niveles.
        </Notice>

        <div className="real-action-list">
          <div className="real-action-row">
            <div>
              <h3>Permiso de uso de cámara</h3>
              <p className="real-muted">
                Estado actual:{" "}
                <strong>
                  {user.cameraConsent ? "Aceptado" : "Sin aceptar"}
                </strong>
              </p>
            </div>
            {user.cameraConsent ? (
              <button
                type="button"
                className="real-button secondary"
                onClick={() => {
                  setStatusMessage("")
                  setActiveModal("revoke-camera")
                }}
              >
                Revocar permiso
              </button>
            ) : (
              <span className="real-tag is-neutral">No requerido aún</span>
            )}
          </div>

          {documents.data?.map((doc) => (
            <div className="real-action-row" key={doc.id}>
              <div>
                <h3>{doc.title}</h3>
                <p className="real-muted">Versión vigente {doc.version}</p>
              </div>
              <button
                type="button"
                className="real-button secondary small"
                onClick={() => setActiveDocument(doc)}
              >
                Ver documento
              </button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Seguridad y cuenta">
        <div className="real-action-list">
          <div className="real-action-row">
            <div>
              <h3>Contraseña de acceso</h3>
              <p className="real-muted">
                Actualiza tu clave personal. Al cambiarla se cerrarán las demás
                sesiones abiertas.
              </p>
            </div>
            <button
              type="button"
              className="real-button secondary"
              onClick={() => {
                setStatusMessage("")
                setActiveModal("change-password")
              }}
            >
              Cambiar contraseña
            </button>
          </div>

          <div className="real-action-row">
            <div>
              <h3>Sesiones activas</h3>
              <p className="real-muted">
                Cierra de inmediato todas las sesiones iniciadas con tu cuenta
                en cualquier navegador o dispositivo.
              </p>
            </div>
            <button
              type="button"
              className="real-button secondary"
              onClick={() => {
                setStatusMessage("")
                setActiveModal("logout-all")
              }}
            >
              Cerrar todas las sesiones
            </button>
          </div>

          <div className="real-action-row is-danger">
            <div>
              <h3>Eliminar mi cuenta</h3>
              <p className="real-muted">
                Perderás el acceso a tu cuenta y se cerrarán tus vínculos
                activos. Requiere confirmar con tu contraseña.
              </p>
            </div>
            <button
              type="button"
              className="real-button danger-outline"
              onClick={() => {
                setStatusMessage("")
                setActiveModal("delete-account")
              }}
            >
              Eliminar mi cuenta
            </button>
          </div>
        </div>
      </Panel>

      {/* MODAL 1: Cambiar nombre, apellido y teléfono */}
      {activeModal === "edit-info" && (
        <Modal
          title="Cambiar nombre y datos"
          eyebrow="MI PERFIL"
          narrow
          onClose={closeModal}
        >
          <p className="real-muted">
            Actualiza tu nombre y tu número de contacto. El correo electrónico y
            tu código personal permanecen asociados a tu cuenta.
          </p>
          <ActionForm
            label="Guardar cambios"
            reset={false}
            showSuccess={false}
            onCancel={closeModal}
            onSubmit={async (form) => {
              const firstName = text(form, "firstName")
              const lastName = text(form, "lastName")
              const phone = text(form, "phone")
              if (firstName.length < 2)
                throw new Error("Escribe un nombre de al menos 2 caracteres.")
              if (!lastName) throw new Error("El apellido es obligatorio.")
              const updated = await request<Me>("/users/me", "PATCH", {
                firstName,
                lastName,
                phone: phone || null,
              })
              setUser(updated)
              changed()
              setStatusMessage("Tus datos personales se actualizaron.")
              closeModal()
            }}
          >
            <div className="real-form-grid">
              <Field name="firstName" label="Nombre" value={user.firstName} />
              <Field
                name="lastName"
                label="Apellido"
                value={user.lastName ?? ""}
              />
            </div>
            <Field
              name="phone"
              label="Teléfono con código de país (opcional)"
              value={user.phone ?? ""}
              required={false}
              placeholder="+573001234567"
            />
          </ActionForm>
        </Modal>
      )}

      {/* MODAL 2: Cambiar o quitar foto de perfil */}
      {activeModal === "edit-photo" && (
        <Modal
          title="Cambiar foto de perfil"
          eyebrow="MI PERFIL"
          narrow
          onClose={closeModal}
        >
          <div className="real-photo-modal-preview">
            {photoPreview || user.avatarUrl ? (
              <img
                src={photoPreview ?? user.avatarUrl ?? ""}
                alt="Vista previa de foto de perfil"
                className="real-profile-avatar is-large"
              />
            ) : (
              <span
                className="real-profile-avatar-fallback is-large"
                aria-hidden="true"
              >
                {getInitials(user.firstName, user.lastName)}
              </span>
            )}
            <div>
              <strong>{fullName}</strong>
              <p className="real-muted">
                Formatos permitidos: JPG, PNG o WebP (máximo 2 MB).
              </p>
              {user.avatarUrl && !photoPreview && (
                <button
                  type="button"
                  className="real-link is-danger"
                  disabled={removingPhoto}
                  onClick={() => void handleRemovePhoto()}
                >
                  {removingPhoto ? "Quitando foto…" : "Quitar foto actual"}
                </button>
              )}
            </div>
          </div>

          {photoError && <Notice error>{photoError}</Notice>}

          <ActionForm
            label="Actualizar foto"
            showSuccess={false}
            onCancel={closeModal}
            onSubmit={async (form) => {
              setPhotoError("")
              const file = form.get("photo")
              if (!(file instanceof File) || !file.size)
                throw new Error("Selecciona una imagen para continuar.")
              if (file.size > 2 * 1024 * 1024)
                throw new Error("La imagen no puede pesar más de 2 MB.")
              const upload = await request<{ uploadUrl: string; key: string }>(
                "/users/me/uploads",
                "POST",
                { contentType: file.type, sizeBytes: file.size },
              )
              const response = await fetch(upload.uploadUrl, {
                method: "PUT",
                credentials: "omit",
                headers: { "Content-Type": file.type },
                body: file,
              })
              if (!response.ok) throw new Error("No se pudo subir la imagen.")
              setUser(
                await request<Me>("/users/me", "PATCH", {
                  avatarKey: upload.key,
                }),
              )
              changed()
              setStatusMessage("Tu foto de perfil fue actualizada.")
              closeModal()
            }}
          >
            <label className="real-field">
              <span>Seleccionar nueva imagen</span>
              <input
                type="file"
                name="photo"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={(event) => {
                  const next = event.target.files?.[0]
                  if (photoPreview) URL.revokeObjectURL(photoPreview)
                  setPhotoPreview(next ? URL.createObjectURL(next) : null)
                }}
              />
            </label>
          </ActionForm>
        </Modal>
      )}

      {/* MODAL 3: Solicitar ingreso a clase */}
      {activeModal === "join-class" && (
        <Modal
          title="Solicitar ingreso a una clase"
          eyebrow="MIS CLASES"
          narrow
          onClose={closeModal}
        >
          <p className="real-muted">
            Ingresa el código <code>CLS-</code> compartido por tu docente. Tu
            solicitud quedará pendiente hasta que el profesor o el colegio la
            apruebe.
          </p>
          <ActionForm
            label="Enviar solicitud"
            showSuccess={false}
            onCancel={closeModal}
            onSubmit={async (form) => {
              await request("/classroom-requests", "POST", {
                type: "JOIN",
                classroomCode: text(form, "code").toUpperCase(),
                message: text(form, "message") || undefined,
              })
              changed()
              setStatusMessage(
                "Solicitud enviada. Verás la clase activa cuando tu profesor la apruebe.",
              )
              closeModal()
            }}
          >
            <Field
              name="code"
              label="Código de clase"
              placeholder="CLS-XXXXXX"
            />
            <Field
              name="message"
              label="Mensaje para el profesor (opcional)"
              required={false}
              placeholder="Hola profe, soy estudiante del grupo..."
            />
          </ActionForm>
        </Modal>
      )}

      {/* MODAL 4: Revocar permiso de cámara */}
      {activeModal === "revoke-camera" && (
        <Modal
          title="Revocar permiso de cámara"
          eyebrow="PRIVACIDAD Y PERMISOS"
          narrow
          onClose={closeModal}
        >
          <p className="real-muted">
            Se retirará tu autorización registrada para el uso de cámara en
            ejercicios de reconocimiento. Podrás otorgarla de nuevo cuando la
            práctica con IA esté habilitada.
          </p>
          <ActionForm
            label="Confirmar revocación"
            showSuccess={false}
            onCancel={closeModal}
            onSubmit={async () => {
              await request("/legal/consents/camera", "DELETE")
              setUser(await request<Me>("/auth/me"))
              changed()
              setStatusMessage("Permiso de cámara revocado.")
              closeModal()
            }}
          />
        </Modal>
      )}

      {/* MODAL 5: Cambiar contraseña */}
      {activeModal === "change-password" && (
        <Modal
          title="Cambiar contraseña"
          eyebrow="SEGURIDAD"
          narrow
          onClose={closeModal}
        >
          <p className="real-muted">
            Elige una contraseña nueva de al menos 8 caracteres. Por seguridad,
            tus demás sesiones abiertas se cerrarán automáticamente.
          </p>
          <ActionForm
            label="Actualizar contraseña"
            showSuccess={false}
            onCancel={closeModal}
            onSubmit={async (form) => {
              const currentPassword = text(form, "currentPassword")
              const newPassword = text(form, "newPassword")
              const confirmPassword = text(form, "confirmPassword")
              if (newPassword.length < 8)
                throw new Error(
                  "La nueva contraseña debe tener al menos 8 caracteres.",
                )
              if (newPassword !== confirmPassword)
                throw new Error("La confirmación no coincide con la nueva contraseña.")
              const session = await request<AuthResponse>(
                "/users/me/password",
                "POST",
                {
                  currentPassword,
                  newPassword,
                },
              )
              adoptSession(session)
              setUser(session.user)
              setStatusMessage("Tu contraseña se actualizó correctamente.")
              closeModal()
            }}
          >
            <Field
              label="Contraseña actual"
              name="currentPassword"
              type="password"
            />
            <div className="real-form-grid">
              <Field
                label="Nueva contraseña"
                name="newPassword"
                type="password"
              />
              <Field
                label="Confirmar nueva contraseña"
                name="confirmPassword"
                type="password"
              />
            </div>
          </ActionForm>
        </Modal>
      )}

      {/* MODAL 6: Cerrar todas las sesiones */}
      {activeModal === "logout-all" && (
        <Modal
          title="Cerrar todas las sesiones"
          eyebrow="SEGURIDAD"
          narrow
          onClose={closeModal}
        >
          <p className="real-muted">
            Se cerrará tu sesión actual y cualquier otra sesión abierta en otros
            navegadores o dispositivos. Tendrás que volver a iniciar sesión.
          </p>
          <ActionForm
            label="Cerrar todas las sesiones"
            showSuccess={false}
            onCancel={closeModal}
            onSubmit={async () => {
              await request("/auth/logout-all", "POST")
              await logout()
              setUser(null)
            }}
          />
        </Modal>
      )}

      {/* MODAL 7: Eliminar mi cuenta */}
      {activeModal === "delete-account" && (
        <Modal
          title="Eliminar mi cuenta"
          eyebrow="ACCIÓN PERMANENTE"
          danger
          narrow
          onClose={closeModal}
        >
          <p className="real-muted">
            Perderás el acceso a la cuenta asociada a{" "}
            <strong>{user.email}</strong> y se cerrarán tus vínculos activos con
            clases o instituciones. Confirma con tu contraseña actual para
            continuar.
          </p>
          <ActionForm
            label="Eliminar mi cuenta"
            variant="danger"
            showSuccess={false}
            onCancel={closeModal}
            onSubmit={async (form) => {
              await request("/users/me", "DELETE", {
                password: text(form, "password"),
              })
              await logout()
              setUser(null)
            }}
          >
            <Field
              label="Confirma tu contraseña actual"
              name="password"
              type="password"
            />
            <label className="real-check">
              <input name="confirm" type="checkbox" required />
              Entiendo que perderé el acceso a mi cuenta y deseo eliminarla.
            </label>
          </ActionForm>
        </Modal>
      )}

      {/* MODAL DOCUMENTO LEGAL */}
      {activeDocument && (
        <Modal
          title={activeDocument.title}
          eyebrow={`DOCUMENTO LEGAL · VERSIÓN ${activeDocument.version}`}
          onClose={() => setActiveDocument(null)}
        >
          <div className="real-legal-body">{activeDocument.body}</div>
          <div className="real-modal-actions">
            <button
              type="button"
              className="real-button"
              onClick={() => setActiveDocument(null)}
            >
              Cerrar documento
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
