/**
 * Contrato de acceso a los registros de gestión.
 * Separar el contrato de la implementación mantiene los detalles de persistencia fuera del estado y de las vistas.
 */

import type { StaffRecord } from '@/features/staff/domain/entities/staffRecord'

/**
 * Contrato (puerto) para gestionar instituciones, profesores, cursos y estudiantes.
 */
export interface StaffRepository {
  getRecords(): StaffRecord[]
  saveRecords(records: StaffRecord[]): void
  resetRecords(): StaffRecord[]
}
