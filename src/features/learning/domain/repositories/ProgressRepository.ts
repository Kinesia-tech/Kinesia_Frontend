/**
 * Contrato para consultar, guardar y limpiar el historial de una cuenta.
 * ProgressProvider conoce este contrato; AppProviders decide qué implementación concreta entregarle.
 */

import type { ActivityEntry } from '@/features/learning/domain/entities/activity'

/**
 * Contrato (puerto) para persistir el historial de actividades del estudiante.
 */
export interface ProgressRepository {
  getHistory(userId: string): ActivityEntry[]
  saveHistory(userId: string, entries: ActivityEntry[]): void
  clearHistory(userId: string): void
}
