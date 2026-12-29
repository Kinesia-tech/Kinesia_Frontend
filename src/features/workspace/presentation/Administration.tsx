import { useState } from "react"
import { useRemote } from "@/features/workspace/application/useRemote"
import type {
  Category,
  Content,
  Institution,
  Member,
  Page,
} from "@/features/workspace/domain/contracts"
import { request } from "@/features/workspace/application/gateway"
import {
  ActionForm,
  DataTable,
  Field,
  Loading,
  Notice,
  Panel,
} from "@/features/workspace/presentation/components"
import { text } from "@/features/workspace/presentation/form-values"
import { Classrooms } from "@/features/workspace/presentation/Classrooms"

export function InstitutionManagement({
  institutionId,
  revision,
  changed,
}: {
  institutionId: string
  revision: number
  changed: () => void
}) {
  const members = useRemote<Page<Member>>(
    `/institutions/${institutionId}/members?role=TEACHER&pageSize=100`,
    revision,
  )
  const overview = useRemote<Record<string, number>>(
    `/institutions/${institutionId}/overview`,
    revision,
  )
  return (
    <>
      <Panel title="Resumen del colegio">
        <div className="real-metrics">
          {Object.entries(overview.data ?? {}).map(([key, value]) => (
            <article key={key}>
              <span>
                {{
                  teachers: "Profesores",
                  students: "Estudiantes",
                  classrooms: "Clases",
                }[key] ?? key}
              </span>
              <strong>{value}</strong>
            </article>
          ))}
        </div>
        {overview.error && <Notice error>{overview.error}</Notice>}
      </Panel>
      <Panel title="Profesores del colegio">
        <ActionForm
          label="Vincular profesor"
          onSubmit={async (form) => {
            await request(`/institutions/${institutionId}/teachers`, "POST", {
              userCode: text(form, "code"),
            })
            changed()
          }}
        >
          <Field
            label="Código de la persona"
            name="code"
            placeholder="KIN-XXXXXX"
          />
        </ActionForm>
        {members.loading ? (
          <Loading />
        ) : members.error ? (
          <Notice error>{members.error}</Notice>
        ) : (
          <DataTable
            headers={["Nombre", "Código", "Acciones"]}
            rows={(members.data?.items ?? []).map((m) => [
              `${m.firstName} ${m.lastName ?? ""}`,
              m.userCode,
              <ActionForm
                label="Retirar profesor"
                onSubmit={async () => {
                  await request(
                    `/institutions/${institutionId}/teachers/${m.membershipId}`,
                    "DELETE",
                  )
                  changed()
                }}
              >
                <label className="real-check">
                  <input type="checkbox" required />
                  Confirmar retiro
                </label>
              </ActionForm>,
            ])}
          />
        )}
      </Panel>
      <Classrooms
        institutionId={institutionId}
        manage
        manager
        revision={revision}
        changed={changed}
      />
    </>
  )
}
interface AdminUser {
  id: string
  firstName: string
  lastName: string | null
  userCode: string
  email: string
  status: string
  platformRole: string
}
export function Administration({
  tab,
  revision,
  changed,
}: {
  tab: string
  revision: number
  changed: () => void
}) {
  const [page, setPage] = useState(1),
    [search, setSearch] = useState(""),
    [institution, setInstitution] = useState<Institution | null>(null),
    [activation, setActivation] = useState("")
  const institutions = useRemote<Page<Institution>>(
    tab === "institutions"
      ? `/admin/institutions?page=${page}&pageSize=20&search=${encodeURIComponent(search)}`
      : null,
    revision,
  )
  const users = useRemote<Page<AdminUser>>(
    tab === "accounts"
      ? `/admin/users?page=${page}&pageSize=20&search=${encodeURIComponent(search)}`
      : null,
    revision,
  )
  const totals = useRemote<Record<string, number>>("/admin/overview", revision)
  if (institution)
    return (
      <>
        <button className="real-link" onClick={() => setInstitution(null)}>
          ← Volver a colegios
        </button>
        <h1>{institution.name}</h1>
        <InstitutionManagement
          institutionId={institution.id}
          revision={revision}
          changed={changed}
        />
      </>
    )
  if (tab === "content-admin")
    return <ContentAdministration revision={revision} changed={changed} />
  const result = tab === "institutions" ? institutions : users
  return (
    <>
      <Panel title="Administración general">
        <div className="real-metrics">
          {Object.entries(totals.data ?? {}).map(([key, count]) => (
            <article key={key}>
              <span>
                {{
                  users: "Cuentas activas",
                  institutions: "Colegios activos",
                  publishedContents: "Contenidos publicados",
                }[key] ?? key}
              </span>
              <strong>{count}</strong>
            </article>
          ))}
        </div>
      </Panel>
      <Panel title={tab === "institutions" ? "Colegios" : "Cuentas"}>
        <ActionForm
          label="Buscar"
          reset={false}
          onSubmit={async (form) => {
            setSearch(text(form, "search"))
            setPage(1)
          }}
        >
          <Field
            label="Buscar por nombre, correo o código"
            name="search"
            required={false}
          />
        </ActionForm>
        {tab === "institutions" && (
          <details>
            <summary>Crear un colegio</summary>
            <ActionForm
              label="Crear colegio"
              onSubmit={async (form) => {
                const value = await request<{ activationUrl: string | null }>(
                  "/admin/institutions",
                  "POST",
                  {
                    name: text(form, "name"),
                    contactEmail: text(form, "contactEmail"),
                    adminName: text(form, "adminName"),
                    adminEmail: text(form, "adminEmail"),
                  },
                )
                setActivation(
                  value.activationUrl ??
                    "La persona ya tiene una cuenta y puede entrar con su contraseña.",
                )
                changed()
              }}
            >
              <div className="real-form-grid">
                <Field name="name" label="Nombre del colegio" />
                <Field
                  name="contactEmail"
                  label="Correo de contacto"
                  type="email"
                />
                <Field name="adminName" label="Nombre de quien administrará" />
                <Field
                  name="adminEmail"
                  label="Correo de quien administrará"
                  type="email"
                />
              </div>
            </ActionForm>
          </details>
        )}
        {activation && (
          <Notice>
            <strong>Acceso del colegio</strong>
            <p className="real-break">{activation}</p>
            <button
              className="real-link"
              onClick={() => void navigator.clipboard.writeText(activation)}
            >
              Copiar enlace
            </button>
          </Notice>
        )}
        {result.loading ? (
          <Loading />
        ) : result.error ? (
          <Notice error>{result.error}</Notice>
        ) : tab === "institutions" ? (
          <DataTable
            headers={["Colegio", "Código", "Estado", "Acciones"]}
            rows={(institutions.data?.items ?? []).map((i) => [
              i.name,
              i.code,
              i.status,
              <div>
                <button
                  className="real-button secondary"
                  onClick={() => setInstitution(i)}
                >
                  Gestionar
                </button>
                <ActionForm
                  label={
                    i.status === "ACTIVE"
                      ? "Suspender colegio"
                      : "Reactivar colegio"
                  }
                  onSubmit={async () => {
                    await request(
                      `/admin/institutions/${i.id}/status`,
                      "PATCH",
                      {
                        status: i.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                      },
                    )
                    changed()
                  }}
                />
              </div>,
            ])}
          />
        ) : (
          <DataTable
            headers={["Persona", "Correo", "Código", "Estado", "Acciones"]}
            rows={(users.data?.items ?? []).map((u) => [
              `${u.firstName} ${u.lastName ?? ""}`,
              u.email,
              u.userCode,
              u.status,
              <ActionForm
                label="Cambiar estado"
                onSubmit={async (form) => {
                  await request(`/admin/users/${u.id}/status`, "PATCH", {
                    status: text(form, "status"),
                    reason: text(form, "reason") || undefined,
                  })
                  changed()
                }}
              >
                <label className="real-field">
                  <span>Estado</span>
                  <select name="status" defaultValue={u.status}>
                    <option value="ACTIVE">Activa</option>
                    <option value="SUSPENDED">Suspendida</option>
                    <option value="BANNED">Bloqueada</option>
                  </select>
                </label>
                <Field name="reason" label="Motivo" required={false} />
              </ActionForm>,
            ])}
          />
        )}
        <div className="real-pagination">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            Anterior
          </button>
          <span>
            Página {page} · {result.data?.total ?? 0} registros
          </span>
          <button
            disabled={page * 20 >= (result.data?.total ?? 0)}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente
          </button>
        </div>
      </Panel>
    </>
  )
}
function ContentAdministration({
  revision,
  changed,
}: {
  revision: number
  changed: () => void
}) {
  const [page, setPage] = useState(1)
  const contents = useRemote<Page<Content>>(
      `/admin/contents?page=${page}&pageSize=20`,
      revision,
    ),
    categories = useRemote<Category[]>("/admin/categories", revision)
  return (
    <>
      <Panel title="Categorías de contenido">
        <ActionForm
          label="Crear categoría"
          onSubmit={async (form) => {
            await request("/admin/categories", "POST", {
              name: text(form, "name"),
              levelCode: text(form, "levelCode"),
            })
            changed()
          }}
        >
          <div className="real-form-grid">
            <Field label="Nombre" name="name" />
            <label className="real-field">
              <span>Nivel</span>
              <select name="levelCode">
                <option value="BASIC">Básico</option>
                <option value="INTERMEDIATE">Intermedio</option>
                <option value="ADVANCED">Avanzado</option>
              </select>
            </label>
          </div>
        </ActionForm>
      </Panel>
      <Panel title="Publicación de señas">
        <p>
          Los videos nuevos se guardan en borrador. Publícalos después de
          validar que muestran la seña correcta.
        </p>
        <details>
          <summary>Cargar un video de seña</summary>
          <ActionForm
            label="Guardar video en borrador"
            onSubmit={async (form) => {
              const file = form.get("video")
              if (!(file instanceof File) || !file.size)
                throw new Error("Selecciona un archivo MP4.")
              const upload = await request<{ uploadUrl: string; key: string }>(
                "/admin/uploads",
                "POST",
                {
                  purpose: "VIDEO",
                  contentType: file.type,
                  sizeBytes: file.size,
                },
              )
              const response = await fetch(upload.uploadUrl, {
                method: "PUT",
                credentials: "omit",
                headers: { "Content-Type": file.type },
                body: file,
              })
              if (!response.ok) throw new Error("No se pudo subir el video.")
              const components = text(form, "components")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
              await request("/admin/contents", "POST", {
                categoryId: text(form, "categoryId"),
                label: text(form, "label"),
                slug: text(form, "slug"),
                type: text(form, "type"),
                motion: text(form, "motion"),
                supportsCamera: false,
                videoKey: upload.key,
                componentIds: components,
              })
              changed()
            }}
          >
            <div className="real-form-grid">
              <Field name="label" label="Nombre de la seña" />
              <Field name="slug" label="Identificador (minúsculas y guiones)" />
              <label className="real-field">
                <span>Categoría</span>
                <select name="categoryId" required>
                  <option value="">Seleccionar categoría</option>
                  {categories.data?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="real-field">
                <span>Tipo</span>
                <select name="type">
                  <option value="LETTER">Letra</option>
                  <option value="NUMBER">Número</option>
                  <option value="WORD">Palabra</option>
                  <option value="PHRASE">Frase</option>
                </select>
              </label>
              <label className="real-field">
                <span>Movimiento validado</span>
                <select name="motion">
                  <option value="STATIC">Estático</option>
                  <option value="DYNAMIC">Dinámico</option>
                </select>
              </label>
              <label className="real-field">
                <span>Video MP4 (máximo 10 MB)</span>
                <input type="file" name="video" accept="video/mp4" required />
              </label>
              <Field
                name="components"
                label="IDs de componentes de frase, en orden LSC y separados por comas"
                required={false}
              />
            </div>
          </ActionForm>
        </details>
        {contents.loading ? (
          <Loading />
        ) : contents.error ? (
          <Notice error>{contents.error}</Notice>
        ) : (
          <DataTable
            headers={["Seña", "ID", "Tipo", "Estado", "Acciones"]}
            rows={(contents.data?.items ?? []).map((c) => [
              c.label,
              <code className="real-break">{c.id}</code>,
              c.type,
              c.status,
              <div>
                <details>
                  <summary>Actualizar datos o video</summary>
                  <ActionForm
                    label="Guardar cambios del contenido"
                    onSubmit={async (form) => {
                      const file = form.get("video")
                      let videoKey: string | undefined
                      if (file instanceof File && file.size) {
                        const upload = await request<{
                          uploadUrl: string
                          key: string
                        }>("/admin/uploads", "POST", {
                          purpose: "VIDEO",
                          contentType: file.type,
                          sizeBytes: file.size,
                        })
                        const response = await fetch(upload.uploadUrl, {
                          method: "PUT",
                          credentials: "omit",
                          headers: { "Content-Type": file.type },
                          body: file,
                        })
                        if (!response.ok)
                          throw new Error("No se pudo subir el video.")
                        videoKey = upload.key
                      }
                      await request(`/admin/contents/${c.id}`, "PATCH", {
                        label: text(form, "label"),
                        ...(videoKey ? { videoKey } : {}),
                      })
                      changed()
                    }}
                  >
                    <Field
                      label="Nombre de la seña"
                      name="label"
                      value={c.label}
                    />
                    <label className="real-field">
                      <span>Reemplazar video (opcional)</span>
                      <input type="file" name="video" accept="video/mp4" />
                    </label>
                  </ActionForm>
                </details>
                {c.status !== "PUBLISHED" && (
                  <ActionForm
                    label="Publicar seña validada"
                    onSubmit={async (form) => {
                      await request(`/admin/contents/${c.id}/publish`, "POST", {
                        reviewerName: text(form, "reviewerName") || undefined,
                      })
                      changed()
                    }}
                  >
                    <Field
                      label="Persona que validó la seña"
                      name="reviewerName"
                    />
                    <label className="real-check">
                      <input type="checkbox" required />
                      Seña y video revisados
                    </label>
                  </ActionForm>
                )}
                {c.status === "PUBLISHED" && (
                  <ActionForm
                    label="Archivar contenido"
                    onSubmit={async () => {
                      await request(`/admin/contents/${c.id}/archive`, "POST")
                      changed()
                    }}
                  />
                )}
              </div>,
            ])}
          />
        )}
        <div className="real-pagination">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            Anterior
          </button>
          <span>
            Página {page} · {contents.data?.total ?? 0} registros
          </span>
          <button
            disabled={page * 20 >= (contents.data?.total ?? 0)}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente
          </button>
        </div>
      </Panel>
    </>
  )
}
