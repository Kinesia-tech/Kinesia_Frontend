import type { ProfileUpdatePayload } from '@/features/auth/domain/entities/user'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/application/state/authContext'
import { useStaff } from '@/features/staff/application/state/staffContext'
import { DEFAULT_TEACHER_CODE } from '@/features/staff/domain/entities/staffRecord'

/**
 * Prepara la identidad, la institución vinculada y el resumen de cursos del profesor.
 * También coordina sus diálogos y acciones para que los componentes de perfil reciban props listas para mostrar.
 */
export function useTeacherProfile() {
  const { user, logout, updateProfile } = useAuth()
  const { records, unlinkTeacherFromSchool } = useStaff()
  const navigate = useNavigate()

  const [copiedCode, setCopiedCode] = useState(false)
  const [statusNotice, setStatusNotice] = useState('')
  const [confirmUnlink, setConfirmUnlink] = useState(false)

  // Ventanas modales para editar perfil y solicitar eliminación de cuenta
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeletionDialog, setShowDeletionDialog] = useState(false)
  const [deletionRequested, setDeletionRequested] = useState(false)

  const teacherCode = user?.code || DEFAULT_TEACHER_CODE
  const displayName = user?.name ?? 'Mariana Torres'
  const userEmail = user?.email ?? 'profesor@demo.kinesia.co'
  const isDemo = user?.isDemo ?? true

  // Registro docente e institución vinculada (si aplica)
  const teacherRecord = useMemo(
    () =>
      records.find((row) => row.kind === 'Profesor' && row.code === teacherCode) ??
      records.find((row) => row.kind === 'Profesor' && row.code === DEFAULT_TEACHER_CODE),
    [records, teacherCode],
  )

  const linkedSchool = useMemo(
    () =>
      teacherRecord?.school
        ? records.find((row) => row.kind === 'Institución' && row.code === teacherRecord.school)
        : undefined,
    [records, teacherRecord],
  )

  // Salas y estudiantes asignados a este profesor
  const teacherCourses = useMemo(
    () =>
      records.filter(
        (row) => row.kind === 'Curso' && row.teacher === (teacherRecord?.code ?? DEFAULT_TEACHER_CODE),
      ),
    [records, teacherRecord],
  )

  const activeCourses = useMemo(
    () => teacherCourses.filter((course) => course.active),
    [teacherCourses],
  )

  const teachingStudents = useMemo(
    () =>
      records.filter(
        (row) =>
          row.kind === 'Estudiante' &&
          row.active &&
          teacherCourses.some((course) => course.students?.includes(row.code)),
      ),
    [records, teacherCourses],
  )

  const averageProgress = useMemo(() => {
    if (teachingStudents.length === 0) {
      return '—'
    }
    const sum = teachingStudents.reduce((acc, student) => acc + (student.progress ?? 0), 0)
    return `${Math.round(sum / teachingStudents.length)}%`
  }, [teachingStudents])

  const isLinked = Boolean(linkedSchool && linkedSchool.active)

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(teacherCode)
      setCopiedCode(true)
      setStatusNotice('Código de profesor copiado al portapapeles.')
      window.setTimeout(() => setCopiedCode(false), 2500)
    } catch {
      setStatusNotice('No se pudo copiar automáticamente. Puedes seleccionar el código manualmente.')
    }
  }

  function handleConfirmUnlink() {
    const result = unlinkTeacherFromSchool(teacherRecord?.code ?? teacherCode)
    setStatusNotice(result.message)
    setConfirmUnlink(false)
  }

  function handleLogout() {
    logout()
    navigate(isDemo ? '/demo' : '/login', { viewTransition: true })
  }

  function handleSaveProfile(payload: ProfileUpdatePayload) {
    updateProfile(payload)
    setShowEditDialog(false)
    setStatusNotice('Perfil actualizado correctamente.')
  }

  function handleConfirmDeletion() {
    setDeletionRequested(true)
    setShowDeletionDialog(false)
  }

  return {
    handleConfirmDeletion,
    handleSaveProfile,
    user,
    copiedCode,
    statusNotice,
    confirmUnlink,
    setConfirmUnlink,
    showEditDialog,
    setShowEditDialog,
    showDeletionDialog,
    setShowDeletionDialog,
    deletionRequested,
    teacherCode,
    displayName,
    userEmail,
    linkedSchool,
    activeCourses,
    teachingStudents,
    averageProgress,
    isLinked,
    handleCopyCode,
    handleConfirmUnlink,
    handleLogout,
  }
}
