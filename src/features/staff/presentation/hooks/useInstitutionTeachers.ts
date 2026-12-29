import { useState } from 'react'
import { useStaff } from '@/features/staff/application/state/staffContext'
import { DEFAULT_SCHOOL_CODE } from '@/features/staff/domain/entities/staffRecord'

/**
 * Prepara los profesores de la institución y los cursos que corresponde mostrar para cada uno.
 * La vista recibe estas relaciones ya resueltas y no necesita recorrer todos los registros.
 */
export function useInstitutionTeachers() {
  const { records, toggleRecordStatus } = useStaff()
  const [statusMessage, setStatusMessage] = useState('')

  const activeSchool = records.find((row) => row.code === DEFAULT_SCHOOL_CODE)
  const schoolTeachers = records.filter(
    (row) => row.kind === 'Profesor' && row.school === DEFAULT_SCHOOL_CODE,
  )

  const teachersWithCourses = schoolTeachers.map((teacher) => ({
    teacher,
    courses: records.filter((record) => record.kind === 'Curso' && record.teacher === teacher.code),
  }))

  return {
    teachersWithCourses,
    toggleRecordStatus,
    statusMessage,
    setStatusMessage,
    activeSchool,
    schoolTeachers,
  }
}
