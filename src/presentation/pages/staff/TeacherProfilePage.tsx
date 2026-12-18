import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import { useStaff } from '@/application/state/staffContext'
import { DEFAULT_TEACHER_CODE } from '@/domain/entities/staffRecord'
import { AccountDeletionDialog } from '@/presentation/components/common/AccountDeletionDialog'
import { EditProfileDialog } from '@/presentation/components/common/EditProfileDialog'
import { Icon } from '@/presentation/components/ui/Icon'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import {
  CARD_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

/**
 * Vista de Perfil del Profesor (/teacher/profile).
 * Organizada en 3 bloques verticales consistentes con el perfil de estudiante:
 * 1. Identidad, código de profesor y vinculación institucional
 * 2. Resumen docente ligero (salas, estudiantes y progreso promedio)
 * 3. Acciones de cuenta (eliminación en modal y cerrar sesión solo en móvil/tablet)
 */
export function TeacherProfilePage() {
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

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeading label="TU CUENTA · PROFESOR" title="Mi perfil">
        Consulta tu código de vinculación institucional, tus salas activas y las acciones de tu
        cuenta.
      </PageHeading>

      {/* BLOQUE 1: Identidad y vinculación institucional */}
      <section
        aria-labelledby="teacher-identity-heading"
        className={`${CARD_CLASS} overflow-hidden`}
      >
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
                <h2 id="teacher-identity-heading" className="text-xl font-extrabold text-slate-900">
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

        <div className="grid divide-y divide-slate-200 md:grid-cols-[1fr_1.15fr] md:divide-x md:divide-y-0">
          {/* Código de profesor */}
          <div className="p-5 sm:p-7">
            <h3 className="text-sm font-extrabold text-slate-900">Código de profesor</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Comparte este código con una institución educativa para que te vinculen como docente.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-[#edf6ff] px-4 py-3">
              <code className="font-mono text-lg font-extrabold tracking-wider text-kin">
                {teacherCode}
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

          {/* Institución vinculada */}
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">Institución asignada</h3>
              {isLinked && linkedSchool ? <Pill>{linkedSchool.code}</Pill> : null}
            </div>

            {isLinked && linkedSchool ? (
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-extrabold text-slate-900">{linkedSchool.name}</p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Institución activa · Código{' '}
                      <span className="font-mono">{linkedSchool.code}</span>
                    </p>
                  </div>

                  {confirmUnlink ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                        onClick={() => setConfirmUnlink(false)}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                        onClick={handleConfirmUnlink}
                      >
                        Confirmar salida
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="text-xs font-bold text-slate-600 underline-offset-4 hover:text-red-700 hover:underline"
                      onClick={() => setConfirmUnlink(true)}
                    >
                      Desvincularme
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-600">
                <p className="font-bold text-slate-800">Docente independiente</p>
                <p className="mt-1">
                  Actualmente no estás vinculado a ninguna institución. Comparte tu código de
                  profesor cuando un colegio desee integrarte a su equipo.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* BLOQUE 2: Resumen docente ligero */}
      <section aria-labelledby="teacher-summary-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="teacher-summary-heading" className="text-lg font-extrabold text-slate-900">
              Resumen de actividad docente
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Estado general de tus salas y del grupo de estudiantes inscritos.
            </p>
          </div>
          <Link to="/teacher/courses" viewTransition className={SECONDARY_BUTTON_CLASS}>
            Ver mis salas
          </Link>
        </div>

        <dl className="mt-5 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-4">
            <dt className="text-xs font-bold text-slate-600">Salas activas</dt>
            <dd className="mt-1 text-2xl font-extrabold text-kin">{activeCourses.length}</dd>
          </div>

          <div className="p-4">
            <dt className="text-xs font-bold text-slate-600">Estudiantes inscritos</dt>
            <dd className="mt-1 text-2xl font-extrabold text-slate-900">
              {teachingStudents.length}
            </dd>
          </div>

          <div className="p-4">
            <dt className="text-xs font-bold text-slate-600">Progreso promedio</dt>
            <dd className="mt-1 text-2xl font-extrabold text-slate-900">{averageProgress}</dd>
          </div>
        </dl>

        {activeCourses.length > 0 ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {activeCourses.map((course) => (
              <li
                key={course.code}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-slate-900">{course.name}</p>
                  <p className="mt-0.5 font-mono text-xs text-slate-600">{course.code}</p>
                </div>
                <Pill tone="blue">{course.students?.length ?? 0} est.</Pill>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {/* BLOQUE 3: Acciones de cuenta */}
      <section aria-labelledby="teacher-account-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
        <h2 id="teacher-account-heading" className="text-lg font-extrabold text-slate-900">
          Acciones de cuenta
        </h2>

        {/* En escritorio (lg+) ya aparece "Cerrar sesión" en la barra lateral */}
        <div className="mt-4 lg:hidden">
          <button type="button" className={SECONDARY_BUTTON_CLASS} onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>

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
