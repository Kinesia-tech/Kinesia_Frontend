import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/application/state/authContext'
import { useStaff } from '@/features/staff/application/state/staffContext'
import { DEFAULT_SCHOOL_CODE } from '@/features/staff/domain/entities/staffRecord'

/**
 * Prepara el perfil institucional y sus métricas a partir de los registros compartidos.
 * Al guardar la imagen conserva el nombre oficial; la vista no decide cómo actualizar la cuenta.
 */
export function useInstitutionProfile() {
  const { user, logout, updateProfile } = useAuth()
  const { records } = useStaff()
  const navigate = useNavigate()

  const [copiedCode, setCopiedCode] = useState(false)
  const [statusNotice, setStatusNotice] = useState('')
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeletionDialog, setShowDeletionDialog] = useState(false)
  const [deletionRequested, setDeletionRequested] = useState(false)

  const schoolCode = user?.code || DEFAULT_SCHOOL_CODE
  const userEmail = user?.email ?? 'institucion@demo.kinesia.co'
  const isDemo = user?.isDemo ?? true

  // Datos de la institución desde el registro oficial (nombre no modificable por la institución)
  const schoolRecord = useMemo(
    () =>
      records.find((row) => row.kind === 'Institución' && row.code === schoolCode) ??
      records.find((row) => row.kind === 'Institución' && row.code === DEFAULT_SCHOOL_CODE),
    [records, schoolCode],
  )

  const institutionName = schoolRecord?.name ?? user?.name ?? 'Colegio Horizonte'
  const isSchoolActive = schoolRecord?.active ?? true
  const resolvedCode = schoolRecord?.code ?? schoolCode

  const schoolTeachers = useMemo(
    () => records.filter((row) => row.kind === 'Profesor' && row.school === resolvedCode),
    [records, resolvedCode],
  )

  const schoolClasses = useMemo(
    () =>
      records.filter(
        (row) =>
          row.kind === 'Curso' &&
          row.active &&
          schoolTeachers.some((teacher) => teacher.active && teacher.code === row.teacher),
      ),
    [records, schoolTeachers],
  )

  const activeStudentsCount = useMemo(() => {
    const enrolledStudentCodes = new Set(schoolClasses.flatMap((course) => course.students ?? []))
    return records.filter((row) => row.active && enrolledStudentCodes.has(row.code)).length
  }, [records, schoolClasses])

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(resolvedCode)
      setCopiedCode(true)
      setStatusNotice('Código institucional copiado al portapapeles.')
      window.setTimeout(() => setCopiedCode(false), 2500)
    } catch {
      setStatusNotice('No se pudo copiar automáticamente. Puedes seleccionar el código manualmente.')
    }
  }

  function handleLogout() {
    logout()
    navigate(isDemo ? '/demo' : '/login', { viewTransition: true })
  }

  function handleSaveProfile(avatarUrl?: string) {
    // Mantenemos siempre el nombre oficial de la institución sin cambios
    updateProfile({ name: institutionName, avatarUrl })
    setShowEditDialog(false)
    setStatusNotice('Foto institucional actualizada correctamente.')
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
    showEditDialog,
    setShowEditDialog,
    showDeletionDialog,
    setShowDeletionDialog,
    deletionRequested,
    userEmail,
    institutionName,
    isSchoolActive,
    resolvedCode,
    schoolTeachers,
    schoolClasses,
    activeStudentsCount,
    handleCopyCode,
    handleLogout,
  }
}
