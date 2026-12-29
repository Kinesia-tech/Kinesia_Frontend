import { useState, type FormEvent } from 'react'
import { useStaff } from '@/features/staff/application/state/staffContext'
import { DEFAULT_TEACHER_CODE } from '@/features/staff/domain/entities/staffRecord'

/**
 * Prepara los cursos del profesor de demostración y procesa el formulario para crear una sala.
 * La vista decide cómo mostrar el formulario; el hook comunica la operación a useStaff.
 */
export function useTeacherCourses() {
  const { records, createRecord } = useStaff()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')

  const teacherCourses = records.filter(
    (record) => record.kind === 'Curso' && record.teacher === DEFAULT_TEACHER_CODE,
  )

  function handleCreateCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '')

    const result = createRecord({
      name,
      kind: 'Curso',
      teacher: DEFAULT_TEACHER_CODE,
    })

    setStatusMessage(result.message)
    if (result.ok) {
      setShowCreateForm(false)
      event.currentTarget.reset()
    }
  }

  return {
    showCreateForm,
    setShowCreateForm,
    statusMessage,
    teacherCourses,
    handleCreateCourse,
  }
}
