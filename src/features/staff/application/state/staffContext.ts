import { createContext, useContext } from 'react'
import type { StaffRecord, StaffRecordKind } from '@/features/staff/domain/entities/staffRecord'

export interface CreateStaffRecordInput {
  name: string
  kind: StaffRecordKind
  school?: string
  teacher?: string
}

export interface StaffContextValue {
  records: StaffRecord[]
  createRecord: (input: CreateStaffRecordInput) => { ok: boolean; message: string }
  linkTeacherToSchool: (teacherCode: string, schoolCode: string) => { ok: boolean; message: string }
  unlinkTeacherFromSchool: (teacherCode: string) => { ok: boolean; message: string }
  linkStudentToCourse: (studentCode: string, courseCode: string) => { ok: boolean; message: string }
  leaveCourse: (studentCode: string, courseCode: string) => { ok: boolean; message: string }
  toggleRecordStatus: (code: string) => string
  deleteRecord: (code: string) => string
}

export const StaffContext = createContext<StaffContextValue | null>(null)

/**
 * Hook de aplicación para los paneles de Profesor, Institución y Administrador global.
 */
export function useStaff(): StaffContextValue {
  const context = useContext(StaffContext)
  if (!context) {
    throw new Error('useStaff debe utilizarse dentro de StaffProvider')
  }
  return context
}
