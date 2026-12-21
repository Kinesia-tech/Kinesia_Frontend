

/**
 * Indicador simple de carga para rutas cargadas con lazy loading.
 */
export function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[45vh] items-center justify-center p-8 text-sm font-bold text-kin"
    >
      Cargando vista de KINESIA…
    </div>
  )
}
