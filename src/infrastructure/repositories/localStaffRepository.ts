import { INITIAL_STAFF_RECORDS, type StaffRecord } from '@/domain/entities/staffRecord'
import type { StaffRepository } from '@/domain/repositories/StaffRepository'
import { readStorage, writeStorage } from '@/infrastructure/storage/localStorageAdapter'

const STAFF_RECORDS_KEY = 'staff-records'

/**
 * Repositorio local para los paneles de Profesor, Institución y Administrador global.
 * Sembrado con los datos de ejemplo del diseño Figma y listo para migrar a NestJS.
 */
export const localStaffRepository: StaffRepository = {
  getRecords(): StaffRecord[] {
    const saved = readStorage<StaffRecord[] | null>(STAFF_RECORDS_KEY, null)
    if (saved && saved.length > 0) {
      return saved
    }
    return INITIAL_STAFF_RECORDS.map((record) => ({
      ...record,
      students: record.students ? [...record.students] : undefined,
    }))
  },

  saveRecords(records: StaffRecord[]): void {
    writeStorage(STAFF_RECORDS_KEY, records)
  },

  resetRecords(): StaffRecord[] {
    const freshRecords = INITIAL_STAFF_RECORDS.map((record) => ({
      ...record,
      students: record.students ? [...record.students] : undefined,
    }))
    writeStorage(STAFF_RECORDS_KEY, freshRecords)
    return freshRecords
  },
}
