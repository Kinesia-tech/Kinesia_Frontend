import type { EnrolledClassView } from '@/features/auth/presentation/types/profile'
import type { ProfileUpdatePayload } from '@/features/auth/domain/entities/user'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/application/state/authContext'
import { useProgress } from '@/features/learning/application/state/progressContext'
import { useStaff } from '@/features/staff/application/state/staffContext'
import { KINESIA_COURSES } from '@/features/learning/domain/catalogs/courses'
import {
  calculateProgressByLevel,
  extractQuickProgressMetrics,
} from '@/features/learning/domain/services/progressCalculator'

/**
 * Une la cuenta, el historial de aprendizaje y las clases vinculadas para preparar el perfil.
 * Estos datos pertenecen a distintas features; se consultan mediante sus contextos, sin acceder al almacenamiento desde la vista.
 */
export function useStudentProfile() {
  const { user, logout, updateProfile } = useAuth()
  const { history, overallPercentage } = useProgress()
  const { records, leaveCourse } = useStaff()
  const navigate = useNavigate()

  const [copiedCode, setCopiedCode] = useState(false)
  const [statusNotice, setStatusNotice] = useState('')
  const [confirmLeaveCode, setConfirmLeaveCode] = useState<string | null>(null)

  // Ventanas modales para editar perfil y solicitar eliminación de cuenta
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeletionDialog, setShowDeletionDialog] = useState(false)
  const [deletionRequested, setDeletionRequested] = useState(false)

  const displayName = user?.name ?? 'Alex Rivera'
  const userEmail = user?.email ?? 'estudiante@demo.kinesia.co'
  const userCode = user?.code ?? 'KIN-8492A'
  const isDemo = user?.isDemo ?? true

  // Clases activas en las que está inscrito el estudiante según su código único
  const enrolledClasses = useMemo<EnrolledClassView[]>(() => {
    return records
      // filter selecciona las clases de la cuenta; map las transforma al formato que necesita la vista.
      .filter(
        (record) =>
          record.kind === 'Curso' && record.active && record.students?.includes(userCode),
      )
      .map((course) => {
        const teacher = records.find(
          (item) => item.kind === 'Profesor' && item.code === course.teacher,
        )
        const school = teacher?.school
          ? records.find((item) => item.kind === 'Institución' && item.code === teacher.school)
          : undefined

        return {
          courseCode: course.code,
          courseName: course.name,
          teacherName: teacher?.name ?? 'Profesor por asignar',
          schoolName: school?.name ?? 'Institución vinculada',
        }
      })
  }, [records, userCode])

  // Estos indicadores se deducen de las clases; no duplicamos esa información en otro estado.
  const isLinked = enrolledClasses.length > 0
  const primaryInstitution = enrolledClasses[0]?.schoolName ?? null

  const levelProgress = useMemo(
    () => calculateProgressByLevel(KINESIA_COURSES, history),
    [history],
  )
  const quickMetrics = useMemo(() => extractQuickProgressMetrics(history), [history])

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(userCode)
      setCopiedCode(true)
      setStatusNotice('Código de estudiante copiado al portapapeles.')
      window.setTimeout(() => setCopiedCode(false), 2500)
    } catch {
      setStatusNotice('No se pudo copiar automáticamente. Puedes seleccionar el código manualmente.')
    }
  }

  function handleConfirmLeaveClass(courseCode: string) {
    const result = leaveCourse(userCode, courseCode)
    setStatusNotice(result.message)
    setConfirmLeaveCode(null)
  }

  function handleLogout() {
    logout()
    navigate(isDemo ? '/demo' : '/login', { viewTransition: true })
  }

  function handleSaveProfile(payload: ProfileUpdatePayload) {
    updateProfile(payload)
    setShowEditDialog(false)
    // Tras guardar, cerramos el formulario y damos una respuesta visible al usuario.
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
    overallPercentage,
    copiedCode,
    statusNotice,
    confirmLeaveCode,
    setConfirmLeaveCode,
    showEditDialog,
    setShowEditDialog,
    showDeletionDialog,
    setShowDeletionDialog,
    deletionRequested,
    displayName,
    userEmail,
    userCode,
    enrolledClasses,
    isLinked,
    primaryInstitution,
    levelProgress,
    quickMetrics,
    handleCopyCode,
    handleConfirmLeaveClass,
    handleLogout,
  }
}
