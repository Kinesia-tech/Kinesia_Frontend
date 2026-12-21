import { useCallback, useMemo, useState, type ReactNode } from 'react'
import {
  StaffContext,
  type CreateStaffRecordInput,
} from '@/features/staff/application/state/staffContext'
import type { StaffRecord } from '@/features/staff/domain/entities/staffRecord'
import type { StaffRepository } from '@/features/staff/domain/repositories/StaffRepository'

interface StaffProviderProps {
  repository: StaffRepository
  children: ReactNode
}

/**
 * Estado compartido para las vistas de demostración de Profesor, Institución y Administrador.
 */
export function StaffProvider({ repository, children }: StaffProviderProps) {
  const [records, setRecords] = useState<StaffRecord[]>(() => repository.getRecords())

  // Todas las acciones pasan por aquí para actualizar la pantalla y la persistencia juntas.
  // updater recibe los registros anteriores y devuelve la nueva lista; no se modifica la anterior.
  const updateRecords = useCallback(
    (updater: (previous: StaffRecord[]) => StaffRecord[]) => {
      setRecords((previous) => {
        const next = updater(previous)
        repository.saveRecords(next)
        return next
      })
    },
    [repository],
  )

  const createRecord = useCallback(
    (input: CreateStaffRecordInput) => {
      const trimmedName = input.name.trim()
      if (!trimmedName) {
        return { ok: false, message: 'Escribe un nombre válido.' }
      }

      const prefix =
        input.kind === 'Institución' ? 'COL' : input.kind === 'Curso' ? 'LSC' : 'KIN'
      const code = `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`

      const newRecord: StaffRecord = {
        code,
        name: trimmedName,
        kind: input.kind,
        active: true,
        school: input.school,
        teacher: input.teacher,
        students: input.kind === 'Curso' ? [] : undefined,
      }

      // El operador ... copia los registros existentes antes de añadir el nuevo al final.
      updateRecords((previous) => [...previous, newRecord])
      return { ok: true, message: `${trimmedName} se creó en la demo. Código: ${code}.` }
    },
    [updateRecords],
  )

  const linkTeacherToSchool = useCallback(
    (rawCode: string, schoolCode: string) => {
      const normalizedCode = rawCode.trim().toUpperCase()
      const teacher = records.find(
        (item) => item.code === normalizedCode && item.kind === 'Profesor' && item.active,
      )

      if (!teacher) {
        return { ok: false, message: 'No encontramos un código activo para ese rol en la demo.' }
      }
      if (teacher.school) {
        return { ok: false, message: 'El profesor ya está vinculado a una institución.' }
      }

      updateRecords((previous) =>
        previous.map((item) =>
          item.code === normalizedCode ? { ...item, school: schoolCode } : item,
        ),
      )

      return { ok: true, message: `${teacher.name} se vinculó en la demo.` }
    },
    [records, updateRecords],
  )

  const unlinkTeacherFromSchool = useCallback(
    (teacherCode: string) => {
      const normalizedCode = teacherCode.trim().toUpperCase()
      const teacher = records.find(
        (item) => item.code === normalizedCode && item.kind === 'Profesor',
      )

      if (!teacher || !teacher.school) {
        return { ok: false, message: 'No estás vinculado a ninguna institución.' }
      }

      updateRecords((previous) =>
        previous.map((item) =>
          item.code === normalizedCode ? { ...item, school: undefined } : item,
        ),
      )

      return { ok: true, message: 'Te desvinculaste de la institución en la demo.' }
    },
    [records, updateRecords],
  )

  const linkStudentToCourse = useCallback(
    (rawCode: string, courseCode: string) => {
      const normalizedCode = rawCode.trim().toUpperCase()
      const student = records.find(
        (item) => item.code === normalizedCode && item.kind === 'Estudiante' && item.active,
      )
      const course = records.find((item) => item.code === courseCode && item.kind === 'Curso')

      if (!student) {
        return { ok: false, message: 'No encontramos un código activo para ese rol en la demo.' }
      }
      if (!course || !course.active || course.students?.includes(normalizedCode)) {
        return {
          ok: false,
          message: 'La sala está inactiva o el estudiante ya está inscrito.',
        }
      }

      updateRecords((previous) =>
        previous.map((item) =>
          item.code === courseCode
            ? { ...item, students: [...(item.students ?? []), normalizedCode] }
            : item,
        ),
      )

      return { ok: true, message: `${student.name} se vinculó en la demo.` }
    },
    [records, updateRecords],
  )

  const leaveCourse = useCallback(
    (studentCode: string, courseCode: string) => {
      const course = records.find((item) => item.code === courseCode && item.kind === 'Curso')
      if (!course || !course.students?.includes(studentCode)) {
        return { ok: false, message: 'No estás inscrito en esa clase.' }
      }

      updateRecords((previous) =>
        previous.map((item) =>
          item.code === courseCode
            ? {
                ...item,
                students: (item.students ?? []).filter((code) => code !== studentCode),
              }
            : item,
        ),
      )

      return { ok: true, message: `Saliste de la clase «${course.name}».` }
    },
    [records, updateRecords],
  )

  const toggleRecordStatus = useCallback(
    (code: string) => {
      const target = records.find((item) => item.code === code)
      if (!target) {
        return ''
      }

      updateRecords((previous) =>
        previous.map((item) =>
          item.code === code ? { ...item, active: !item.active } : item,
        ),
      )

      return `${target.name}: ${target.active ? 'suspendido' : 'reactivado'} en la demo.`
    },
    [records, updateRecords],
  )

  // Además de borrar el registro, retiramos sus referencias para no dejar relaciones huérfanas.
  const deleteRecord = useCallback(
    (code: string) => {
      updateRecords((previous) =>
        previous
          .filter((item) => item.code !== code)
          .map((item) => ({
            ...item,
            school: item.school === code ? undefined : item.school,
            teacher: item.teacher === code ? undefined : item.teacher,
            students: item.students?.filter((studentCode) => studentCode !== code),
          })),
      )

      return 'Registro eliminado únicamente de la demo.'
    },
    [updateRecords],
  )

  const value = useMemo(
    () => ({
      records,
      createRecord,
      linkTeacherToSchool,
      unlinkTeacherFromSchool,
      linkStudentToCourse,
      leaveCourse,
      toggleRecordStatus,
      deleteRecord,
    }),
    [
      records,
      createRecord,
      linkTeacherToSchool,
      unlinkTeacherFromSchool,
      linkStudentToCourse,
      leaveCourse,
      toggleRecordStatus,
      deleteRecord,
    ],
  )

  return <StaffContext.Provider value={value}>{children}</StaffContext.Provider>
}
