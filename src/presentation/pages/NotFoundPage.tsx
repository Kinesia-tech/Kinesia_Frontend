import { Link } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import { getDefaultRouteForRole } from '@/domain/entities/user'
import { Icon } from '@/presentation/components/ui/Icon'
import { KinoIllustration } from '@/presentation/components/ui/KinoIllustration'
import { Pill } from '@/presentation/components/ui/Pill'
import {
  CARD_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

/**
 * Página 404 estilizada con la identidad visual de KINESIA y Kino.
 */
export function NotFoundPage() {
  const { user } = useAuth()
  const homePath = user ? getDefaultRouteForRole(user.role) : '/'

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eff6ff] px-5 py-12 font-sans text-slate-800">
      <section className={`${CARD_CLASS} grid max-w-lg place-items-center p-8 text-center`}>
        <Pill tone="amber">Error 404</Pill>
        <KinoIllustration mood="anima" className="my-5 w-44 object-contain" />
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Esta página no existe
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          La ruta que buscaste no está disponible o cambió de dirección. Kino te ayuda a volver.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={homePath} viewTransition className={PRIMARY_BUTTON_CLASS}>
            {user ? 'Volver a mi espacio' : 'Volver al inicio'}
            <Icon name="arrow" size={17} />
          </Link>
          {user ? (
            <Link to="/" viewTransition className={SECONDARY_BUTTON_CLASS}>
              Ir a la portada
            </Link>
          ) : null}
        </div>
      </section>
    </main>
  )
}
