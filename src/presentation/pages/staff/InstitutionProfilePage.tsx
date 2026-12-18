import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import { useStaff } from '@/application/state/staffContext'
import { DEFAULT_SCHOOL_CODE } from '@/domain/entities/staffRecord'
import { AccountDeletionDialog } from '@/presentation/components/common/AccountDeletionDialog'
import { EditInstitutionProfileDialog } from '@/presentation/components/common/EditInstitutionProfileDialog'
import { Icon } from '@/presentation/components/ui/Icon'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import {
  CARD_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

/**
 * Vista de Perfil de la Institución (/institution/profile).
 * Mantiene el nombre del colegio como solo lectura (no editable).
 */
export function InstitutionProfilePage() {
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

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeading label="TU CUENTA · INSTITUCIÓN" title="Mi perfil">
        Consulta la información registrada de tu colegio, tu código institucional y el resumen de tu
        equipo docente.
      </PageHeading>

      {/* BLOQUE 1: Identidad institucional */}
      <section
        aria-labelledby="institution-identity-heading"
        className={`${CARD_CLASS} overflow-hidden`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#f4f9ff] px-5 py-5 sm:px-7">
          <div className="flex items-center gap-4">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={`Logo de ${institutionName}`}
                className="size-16 shrink-0 rounded-full border-2 border-white object-cover shadow-sm"
              />
            ) : (
              <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-white bg-[#def6f2] text-[#135b55] shadow-sm">
                <Icon name="community" size={28} />
              </span>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="institution-identity-heading"
                  className="text-xl font-extrabold text-slate-900"
                >
                  {institutionName}
                </h2>
                <Pill tone={isSchoolActive ? 'mint' : 'amber'}>
                  <span
                    className={`size-1.5 rounded-full ${isSchoolActive ? 'bg-[#087d75]' : 'bg-[#714b0b]'}`}
                    aria-hidden="true"
                  />
                  {isSchoolActive ? 'Activa' : 'Suspendida'}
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
          {/* Código institucional */}
          <div className="p-5 sm:p-7">
            <h3 className="text-sm font-extrabold text-slate-900">Código institucional</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Identificador único de tu institución en KINESIA para gestión académica y soporte.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-[#edf6ff] px-4 py-3">
              <code className="font-mono text-lg font-extrabold tracking-wider text-kin">
                {resolvedCode}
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

          {/* Nombre oficial bloqueado */}
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">Nombre oficial del colegio</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                <Icon name="lock" size={13} />
                Solo lectura
              </span>
            </div>

            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="font-extrabold text-slate-900">{institutionName}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Por seguridad institucional, el nombre del colegio no puede cambiarse desde este
                perfil. Si requieres una corrección, solicítala al administrador global.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BLOQUE 2: Resumen institucional ligero */}
      <section aria-labelledby="institution-summary-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="institution-summary-heading" className="text-lg font-extrabold text-slate-900">
              Resumen de la institución
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Estado actual de profesores vinculados, clases y estudiantes activos.
            </p>
          </div>
          <Link to="/institution/teachers" viewTransition className={SECONDARY_BUTTON_CLASS}>
            Ver profesores
          </Link>
        </div>

        <dl className="mt-5 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-4">
            <dt className="text-xs font-bold text-slate-600">Profesores vinculados</dt>
            <dd className="mt-1 text-2xl font-extrabold text-kin">{schoolTeachers.length}</dd>
          </div>

          <div className="p-4">
            <dt className="text-xs font-bold text-slate-600">Clases activas</dt>
            <dd className="mt-1 text-2xl font-extrabold text-slate-900">{schoolClasses.length}</dd>
          </div>

          <div className="p-4">
            <dt className="text-xs font-bold text-slate-600">Estudiantes activos</dt>
            <dd className="mt-1 text-2xl font-extrabold text-slate-900">{activeStudentsCount}</dd>
          </div>
        </dl>

        {schoolTeachers.length > 0 ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {schoolTeachers.map((teacher) => (
              <li
                key={teacher.code}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-slate-900">{teacher.name}</p>
                  <p className="mt-0.5 font-mono text-xs text-slate-600">{teacher.code}</p>
                </div>
                <Pill tone={teacher.active ? 'mint' : 'amber'}>
                  {teacher.active ? 'Activo' : 'Suspendido'}
                </Pill>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {/* BLOQUE 3: Acciones de cuenta */}
      <section aria-labelledby="institution-account-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
        <h2 id="institution-account-heading" className="text-lg font-extrabold text-slate-900">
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
                  Puedes solicitar el cierre de la cuenta institucional y la gestión de sus datos.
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
        <EditInstitutionProfileDialog
          institutionName={institutionName}
          currentAvatarUrl={user?.avatarUrl}
          onSave={(avatarUrl) => {
            // Mantenemos siempre el nombre oficial de la institución sin cambios
            updateProfile({ name: institutionName, avatarUrl })
            setShowEditDialog(false)
            setStatusNotice('Foto institucional actualizada correctamente.')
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
