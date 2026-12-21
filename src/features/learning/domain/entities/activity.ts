/**
 * Representa una actividad registrada en el historial.
 * La key identifica la actividad; title y date permiten mostrarla después en el resumen de progreso.
 */

export interface ActivityEntry {
  readonly key: string
  readonly title: string
  readonly date: string
}
