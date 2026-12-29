import type { ActivityEntry } from '@/features/learning/domain/entities/activity'
import type { ProgressRepository } from '@/features/learning/domain/repositories/ProgressRepository'
import { readStorage, removeStorage, writeStorage } from '@/shared/storage/localStorageAdapter'

function buildProgressKey(userId: string): string {
  // Incluir el ID crea una entrada de almacenamiento distinta para cada cuenta.
  return `progress:${userId}`
}

/**
 * Persistencia local del historial de aprendizaje por usuario.
 * Preparado para conectarse con los endpoints de progreso en NestJS.
 */
export const localProgressRepository: ProgressRepository = {
  getHistory(userId: string): ActivityEntry[] {
    return readStorage<ActivityEntry[]>(buildProgressKey(userId), [])
  },

  saveHistory(userId: string, entries: ActivityEntry[]): void {
    writeStorage(buildProgressKey(userId), entries)
  },

  clearHistory(userId: string): void {
    removeStorage(buildProgressKey(userId))
  },
}
