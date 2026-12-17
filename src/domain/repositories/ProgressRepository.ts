import type { ActivityEntry } from '@/domain/entities/course'

/**
 * Contrato (puerto) para persistir el historial de actividades del estudiante.
 */
export interface ProgressRepository {
  getHistory(userId: string): ActivityEntry[]
  saveHistory(userId: string, entries: ActivityEntry[]): void
  clearHistory(userId: string): void
}
