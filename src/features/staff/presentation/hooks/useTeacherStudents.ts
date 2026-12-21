import { useState, type FormEvent } from 'react'
import { useStaff } from '@/features/staff/application/state/staffContext'
import { DEFAULT_TEACHER_CODE } from '@/features/staff/domain/entities/staffRecord'

/**
 * Resuelve la sala seleccionada y su lista de estudiantes, y procesa nuevas vinculaciones.
 * Cuando no hay una selección válida, usa la primera sala disponible como comportamiento inicial.
 */
export function useTeacherStudents() {
  const { records, linkStudentToCourse } = useStaff()
  const [selectedCourseCode, setSelectedCourseCode] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  const teacherCourses = records.filter(
    (record) => record.kind === 'Curso' && record.teacher === DEFAULT_TEACHER_CODE,
  )
  const visibleCourse =
    teacherCourses.find((course) => course.code === selectedCourseCode) ?? teacherCourses[0]

  const roster = records.filter(
    (record) => record.kind === 'Estudiante' && visibleCourse?.students?.includes(record.code),
  )

  const sampleStudentCode =
    records.find(
      (item) =>
        item.kind === 'Estudiante' &&
        item.active &&
        !visibleCourse?.students?.includes(item.code),
    )?.code ?? 'KIN-XXXX'

  function handleLinkStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!visibleCourse) {
      return
    }
    const formData = new FormData(event.currentTarget)
    const code = String(formData.get('code') ?? '')

    const result = linkStudentToCourse(code, visibleCourse.code)
    setStatusMessage(result.message)
    if (result.ok) {
      event.currentTarget.reset()
    }
  }

  return {
    setSelectedCourseCode,
    statusMessage,
    setStatusMessage,
    teacherCourses,
    visibleCourse,
    roster,
    sampleStudentCode,
    handleLinkStudent,
  }
}
