import type { ReactNode } from 'react'

interface PageHeadingProps {
  label: string
  title: string
  children?: ReactNode
}

/**
 * Encabezado estándar de sección o página dentro de los espacios de trabajo.
 */
export function PageHeading({ label, title, children }: PageHeadingProps) {
  return (
    <header className="mb-7">
      <p className="mb-2 text-sm font-extrabold text-kin">{label}</p>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      {children ? (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">{children}</p>
      ) : null}
    </header>
  )
}
