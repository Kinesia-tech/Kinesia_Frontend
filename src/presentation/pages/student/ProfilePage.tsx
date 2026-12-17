import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import { useProgress } from '@/application/state/progressContext'
import { Icon } from '@/presentation/components/ui/Icon'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

/**
 * Perfil del estudiante con código único KINESIA e historial de sesión (/student/profile).
 */
export function ProfilePage() {
  const { user, logout } = useAuth()
  const { history, completedLessons } = useProgress()
  const navigate = useNavigate()
  const [notice, setNotice] = useState('')

  const displayName = user?.name ?? 'Alex Rivera'
  const userCode = user?.code ?? 'KIN-8492A'
  const isDemo = user?.isDemo ?? true
  const practicesCount = Math.max(0, history.length - completedLessons)

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(userCode)
      setNotice('Código copiado.')
    } catch {
      setNotice('No se pudo copiar automáticamente. Puedes seleccionar el código.')
    }
  }

  function handleLogout() {
    logout()
    navigate(isDemo ? '/demo' : '/login', { viewTransition: true })
  }

  return (
    <>
      <PageHeading label="TU CUENTA" title="Mi perfil" />

      <section className={`${CARD_CLASS} grid gap-4 p-5`}>
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-blue-50 text-kin">
            <Icon name="user" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold">{displayName}</h2>
            <Pill>
              {user?.role === 'admin' ? 'Administrador global' : 'Aprendiz independiente'}
            </Pill>
          </div>
        </div>

        <div>
          <p className="text-sm font-bold">
            {isDemo ? 'Código de demostración' : 'Tu código KINESIA'}
          </p>
          <p className="mt-1 break-all font-mono text-sm text-kin">{userCode}</p>
          <button className={`${SECONDARY_BUTTON_CLASS} mt-3`} onClick={handleCopyCode}>
            Copiar código
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button className={SECONDARY_BUTTON_CLASS} onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </section>

      <section className={`${CARD_CLASS} mt-4 p-5`}>
        <h2 className="text-lg font-extrabold">Historial de esta sesión</h2>
        <p className="mt-2 text-sm text-slate-600">
          {completedLessons} actividades de curso · {practicesCount} prácticas y juegos
        </p>

        {history.length > 0 ? (
          <ul className="mt-4 divide-y divide-slate-200">
            {history.map((entry) => (
              <li key={entry.key} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <strong>{entry.title}</strong>
                <time dateTime={entry.date}>
                  {new Date(entry.date).toLocaleDateString('es-CO')}
                </time>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {notice ? (
        <div role="status" className="mt-3 text-sm font-semibold text-kin">
          {notice}
        </div>
      ) : null}
    </>
  )
}
