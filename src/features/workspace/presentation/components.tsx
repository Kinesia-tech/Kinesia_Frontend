import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react"

export function Field({
  label,
  name,
  type = "text",
  required = true,
  value,
  min,
  max,
  placeholder,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  value?: string | number
  min?: string | number
  max?: string | number
  placeholder?: string
}) {
  return (
    <label className="real-field">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={value}
        min={min}
        max={max}
        placeholder={placeholder}
        autoComplete={type === "password" ? "current-password" : undefined}
      />
    </label>
  )
}
export function Notice({
  children,
  error = false,
}: {
  children: ReactNode
  error?: boolean
}) {
  return (
    <div
      className={`real-notice ${error ? "is-error" : ""}`}
      role={error ? "alert" : "status"}
    >
      {children}
    </div>
  )
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="real-empty">{children}</div>
}
export function Loading() {
  return (
    <div className="real-loading" role="status" aria-live="polite">
      <span className="real-spinner" />
      Cargando información…
    </div>
  )
}
export function Panel({
  title,
  children,
  extra,
}: {
  title: string
  children: ReactNode
  extra?: ReactNode
}) {
  return (
    <section className="real-panel">
      <div className="real-panel-heading">
        <h2>{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  )
}
export function ActionForm({
  children,
  onSubmit,
  label,
  className = "",
  reset = true,
  onCancel,
  cancelLabel = "Cancelar",
  variant = "primary",
  showSuccess = true,
}: {
  children?: ReactNode
  onSubmit: (data: FormData) => Promise<unknown>
  label: string
  className?: string
  reset?: boolean
  onCancel?: () => void
  cancelLabel?: string
  variant?: "primary" | "danger"
  showSuccess?: boolean
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true)
    setError("")
    setSuccess(false)
    try {
      await onSubmit(new FormData(form))
      if (reset) form.reset()
      if (showSuccess) setSuccess(true)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo completar la operación.",
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className={`real-form ${className}`} onSubmit={submit}>
      {children}
      {error && <Notice error>{error}</Notice>}
      {showSuccess && success && <Notice>Operación guardada.</Notice>}
      {onCancel ? (
        <div className="real-modal-actions">
          <button
            className="real-button secondary"
            disabled={busy}
            type="button"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            className={`real-button ${variant === "danger" ? "danger" : ""}`}
            disabled={busy}
            type="submit"
          >
            {busy ? "Guardando…" : label}
          </button>
        </div>
      ) : (
        <button
          className={`real-button ${variant === "danger" ? "danger" : ""}`}
          disabled={busy}
          type="submit"
        >
          {busy ? "Guardando…" : label}
        </button>
      )}
    </form>
  )
}

export function Modal({
  title,
  eyebrow,
  danger = false,
  narrow = false,
  onClose,
  children,
}: {
  title: string
  eyebrow?: string
  danger?: boolean
  narrow?: boolean
  onClose: () => void
  children: ReactNode
}) {
  const titleId = useId()
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose])
  return (
    <div
      className="real-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`real-modal ${narrow ? "is-narrow" : ""}`}
      >
        <header className="real-modal-header">
          <div>
            {eyebrow && (
              <span className={`real-eyebrow ${danger ? "is-danger" : ""}`}>
                {eyebrow}
              </span>
            )}
            <h2 id={titleId}>{title}</h2>
          </div>
          <button
            type="button"
            className="real-modal-close"
            aria-label="Cerrar ventana"
            onClick={onClose}
          >
            ✕
          </button>
        </header>
        <div className="real-modal-content">{children}</div>
      </section>
    </div>
  )
}
export function DataTable({
  headers,
  rows,
}: {
  headers: string[]
  rows: ReactNode[][]
}) {
  if (!rows.length) return <Empty>No hay registros para mostrar.</Empty>
  return (
    <div className="real-table-scroll">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th scope="col" key={h}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
