import type { ActivityEntry } from '@/domain/entities/course'
import type { ProgressRepository } from '@/domain/repositories/ProgressRepository'
import { readStorage, removeStorage, writeStorage } from '@/infrastructure/storage/localStorageAdapter'

function buildProgressKey(userId: string): string {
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
