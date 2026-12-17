import type { StaffRecord } from '@/domain/entities/staffRecord'

/**
 * Contrato (puerto) para gestionar instituciones, profesores, cursos y estudiantes.
 */
export interface StaffRepository {
  getRecords(): StaffRecord[]
  saveRecords(records: StaffRecord[]): void
  resetRecords(): StaffRecord[]
}
