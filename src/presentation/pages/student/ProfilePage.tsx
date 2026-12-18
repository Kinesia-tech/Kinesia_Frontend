import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import { useProgress } from '@/application/state/progressContext'
import { useStaff } from '@/application/state/staffContext'
import { KINESIA_COURSES } from '@/domain/entities/course'
import {
  calculateProgressByLevel,
  extractQuickProgressMetrics,
} from '@/domain/services/progressCalculator'
import { AccountDeletionDialog } from '@/presentation/components/common/AccountDeletionDialog'
import { EditProfileDialog } from '@/presentation/components/common/EditProfileDialog'
import { Icon } from '@/presentation/components/ui/Icon'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import { ProgressBar } from '@/presentation/components/ui/ProgressBar'
import {
  CARD_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

interface EnrolledClassView {
  courseCode: string
  courseName: string
  teacherName: string
  schoolName: string
}

/**
 * Vista de Perfil del Estudiante / Independiente (/student/profile).
 * Organizada en 3 bloques verticales limpios:
 * 1. Identidad y vinculación (con modal de Editar perfil)
 * 2. Resumen de progreso ligero
 * 3. Acciones de cuenta (eliminación de cuenta/datos y cerrar sesión solo en móvil/tablet)
 */
export function ProfilePage() {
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

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeading label="TU CUENTA" title="Mi perfil">
        Consulta tu código de vinculación, tus clases y tu avance general en KINESIA.
      </PageHeading>

      {/* BLOQUE 1: Identidad y vinculación */}
      <section
        aria-labelledby="profile-identity-heading"
        className={`${CARD_CLASS} overflow-hidden`}
      >
        {/* Cabecera de identidad */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#f4f9ff] px-5 py-5 sm:px-7">
          <div className="flex items-center gap-4">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={`Foto de perfil de ${displayName}`}
                className="size-16 shrink-0 rounded-full border-2 border-white object-cover shadow-sm"
              />
            ) : (
              <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-white bg-[#def6f2] text-[#135b55] shadow-sm">
                <Icon name="user" size={28} />
              </span>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="profile-identity-heading" className="text-xl font-extrabold text-slate-900">
                  {displayName}
                </h2>
                <Pill tone={isLinked ? 'mint' : 'blue'}>
                  <span
                    className={`size-1.5 rounded-full ${isLinked ? 'bg-[#087d75]' : 'bg-kin'}`}
                    aria-hidden="true"
                  />
                  {isLinked ? 'Vinculado' : 'Independiente'}
                </Pill>
              </div>
              <p className="mt-1 text-sm text-slate-600">{userEmail}</p>
            </div>
          </div>

          <button
            type="button"
            className={SECONDARY_BUTTON_CLASS}
            onClick={() => setShowEditDialog(true)}
          >
            Editar perfil
          </button>
        </div>

        {/* Código de estudiante + Institución y clases */}
        <div className="grid divide-y divide-slate-200 md:grid-cols-[1fr_1.15fr] md:divide-x md:divide-y-0">
          {/* Código de estudiante */}
          <div className="p-5 sm:p-7">
            <h3 className="text-sm font-extrabold text-slate-900">Código de estudiante</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Comparte este código con tu profesor o institución para que te vinculen a una clase.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-[#edf6ff] px-4 py-3">
              <code className="font-mono text-lg font-extrabold tracking-wider text-kin">
                {userCode}
              </code>
              <button type="button" className={PRIMARY_BUTTON_CLASS} onClick={handleCopyCode}>
                {copiedCode ? (
                  <>
                    <Icon name="check" size={16} />
                    Copiado
                  </>
                ) : (
                  'Copiar código'
                )}
              </button>
            </div>
          </div>

          {/* Institución y clases actuales */}
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">Institución y clases</h3>
              {primaryInstitution ? <Pill>{primaryInstitution}</Pill> : null}
            </div>

            {isLinked ? (
              <ul className="mt-3 space-y-3">
                {enrolledClasses.map((item) => (
                  <li
                    key={item.courseCode}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-extrabold text-slate-900">{item.courseName}</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {item.schoolName} · Prof. {item.teacherName} ·{' '}
                          <span className="font-mono">{item.courseCode}</span>
                        </p>
                      </div>

                      {confirmLeaveCode === item.courseCode ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                            onClick={() => setConfirmLeaveCode(null)}
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                            onClick={() => handleConfirmLeaveClass(item.courseCode)}
                          >
                            Confirmar salida
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="text-xs font-bold text-slate-600 underline-offset-4 hover:text-red-700 hover:underline"
                          onClick={() => setConfirmLeaveCode(item.courseCode)}
                        >
                          Salir de la clase
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-600">
                <p className="font-bold text-slate-800">Modalidad independiente</p>
                <p className="mt-1">
                  Actualmente no estás vinculado a ningún colegio ni clase. Puedes avanzar a tu
                  ritmo y compartir tu código cuando desees unirte a un grupo.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* BLOQUE 2: Resumen de progreso (ligero) */}
      <section aria-labelledby="profile-progress-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 id="profile-progress-heading" className="text-lg font-extrabold text-slate-900">
              Resumen de progreso
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Avance estimado sobre el recorrido de ~100 palabras en LSC.
            </p>
          </div>
          <span className="text-2xl font-extrabold text-kin">{overallPercentage}%</span>
        </div>

        <div className="mt-4">
          <ProgressBar value={overallPercentage} label="Porcentaje general de aprendizaje" />
        </div>

        {/* Avance por nivel: Básico, Intermedio, Avanzado */}
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {levelProgress.map((level) => (
            <div
              key={level.label}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
            >
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-extrabold text-slate-900">{level.label}</span>
                <span className="font-bold text-kin">{level.percentage}%</span>
              </div>
              <div className="mt-2">
                <ProgressBar value={level.percentage} label={`Avance nivel ${level.label}`} />
              </div>
              <p className="mt-2 text-xs text-slate-600">
                {level.completedLessons}/{level.totalLessons} actividades · ~{level.estimatedWords}{' '}
                palabras
              </p>
            </div>
          ))}
        </div>

        {/* Métricas rápidas */}
        <dl className="mt-6 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-4">
            <dt className="text-xs font-bold text-slate-600">Señas y actividades practicadas</dt>
            <dd className="mt-1 text-xl font-extrabold text-slate-900">
              {quickMetrics.practicedSignsCount}
            </dd>
          </div>

          <div className="p-4">
            <dt className="text-xs font-bold text-slate-600">Racha activa</dt>
            <dd className="mt-1 text-xl font-extrabold text-slate-900">
              {quickMetrics.streakDays > 0
                ? `${quickMetrics.streakDays} ${quickMetrics.streakDays === 1 ? 'día' : 'días'}`
                : 'Sin iniciar'}
            </dd>
          </div>

          <div className="p-4">
            <dt className="text-xs font-bold text-slate-600">Último juego realizado</dt>
            <dd className="mt-1 text-sm font-extrabold text-slate-900">
              {quickMetrics.lastGameTitle ? (
                quickMetrics.lastGameTitle
              ) : (
                <Link
                  to="/student/games"
                  viewTransition
                  className="inline-flex items-center gap-1 text-kin underline-offset-4 hover:underline"
                >
                  Aún sin juegos · Ir a jugar
                </Link>
              )}
            </dd>
          </div>
        </dl>
      </section>

      {/* BLOQUE 3: Acciones de cuenta */}
      <section aria-labelledby="profile-account-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
        <h2 id="profile-account-heading" className="text-lg font-extrabold text-slate-900">
          Acciones de cuenta
        </h2>

        {/* En escritorio (lg+) ya existe "Cerrar sesión" en la barra lateral */}
        <div className="mt-4 lg:hidden">
          <button type="button" className={SECONDARY_BUTTON_CLASS} onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>

        {/* Solicitud de eliminación de cuenta o datos */}
        <div className="mt-4 border-t border-slate-200 pt-4 lg:mt-4 lg:border-t-0 lg:pt-0">
          {deletionRequested ? (
            <p
              role="status"
              className="rounded-xl border border-amber-200 bg-[#fff6df] p-3.5 text-sm font-semibold text-[#714b0b]"
            >
              Solicitud de eliminación registrada en esta vista de demostración. Cuando el backend
              esté conectado, recibirás confirmación en {userEmail}.
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Eliminación de cuenta y datos
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Puedes solicitar el borrado de tu cuenta y tus datos personales en cualquier
                  momento.
                </p>
              </div>
              <button
                type="button"
                className="text-sm font-bold text-red-800 underline-offset-4 hover:underline"
                onClick={() => setShowDeletionDialog(true)}
              >
                Solicitar eliminación de cuenta o datos
              </button>
            </div>
          )}
        </div>
      </section>

      {statusNotice ? (
        <div role="status" className="text-sm font-bold text-kin">
          {statusNotice}
        </div>
      ) : null}

      {/* Ventanas modales */}
      {showEditDialog ? (
        <EditProfileDialog
          currentName={displayName}
          currentAvatarUrl={user?.avatarUrl}
          onSave={(payload) => {
            updateProfile(payload)
            setShowEditDialog(false)
            setStatusNotice('Perfil actualizado correctamente.')
          }}
          onClose={() => setShowEditDialog(false)}
        />
      ) : null}

      {showDeletionDialog ? (
        <AccountDeletionDialog
          userEmail={userEmail}
          onConfirm={() => {
            setDeletionRequested(true)
            setShowDeletionDialog(false)
          }}
          onClose={() => setShowDeletionDialog(false)}
        />
      ) : null}
    </div>
  )
}
