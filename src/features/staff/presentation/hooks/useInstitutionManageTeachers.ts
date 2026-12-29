import { useState, type FormEvent } from 'react'
import { useStaff } from '@/features/staff/application/state/staffContext'
import { DEFAULT_SCHOOL_CODE } from '@/features/staff/domain/entities/staffRecord'

/**
 * Coordina los formularios de crear y vincular docentes en la institución demo.
 * Cambiar de formulario también limpia el mensaje anterior para no mostrar un resultado fuera de contexto.
 */
export function useInstitutionManageTeachers() {
  const { records, createRecord, linkTeacherToSchool } = useStaff()
  const [actionMode, setActionMode] = useState<'link' | 'create'>('link')
  const [statusMessage, setStatusMessage] = useState('')

  const activeSchool = records.find((row) => row.code === DEFAULT_SCHOOL_CODE)

  function handleLinkTeacher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = String(new FormData(event.currentTarget).get('code') ?? '')
    const result = linkTeacherToSchool(code, DEFAULT_SCHOOL_CODE)
    setStatusMessage(result.message)
    if (result.ok) {
      event.currentTarget.reset()
    }
  }

  function handleCreateTeacher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name') ?? '')
    const result = createRecord({
      name,
      kind: 'Profesor',
      school: DEFAULT_SCHOOL_CODE,
    })
    setStatusMessage(result.message)
    if (result.ok) {
      event.currentTarget.reset()
    }
  }

  function changeActionMode(mode: 'link' | 'create') {
    setActionMode(mode)
    setStatusMessage('')
  }

  return {
    actionMode,
    changeActionMode,
    statusMessage,
    activeSchool,
    handleLinkTeacher,
    handleCreateTeacher,
  }
}
