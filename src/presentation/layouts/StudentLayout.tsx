import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import type { IconName } from '@/domain/entities/course'
import { getRoleLabel } from '@/domain/entities/user'
import { WelcomeDialog } from '@/presentation/components/common/WelcomeDialog'
import { BrandLogo } from '@/presentation/components/ui/BrandLogo'
import { Icon } from '@/presentation/components/ui/Icon'
import { Pill } from '@/presentation/components/ui/Pill'
import { PAGE_WRAP_CLASS, SECONDARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

interface StudentNavItem {
  to: string
  label: string
  short: string
  icon: IconName
  end?: boolean
}

const STUDENT_NAV_ITEMS: readonly StudentNavItem[] = [
  { to: '/student', label: 'Inicio', short: 'Inicio', icon: 'home', end: true },
  { to: '/student/courses', label: 'Cursos', short: 'Cursos', icon: 'graduation' },
  { to: '/student/games', label: 'Juegos', short: 'Juegos', icon: 'gamepad' },
  { to: '/student/alphabet', label: 'Diccionario LSC', short: 'LSC', icon: 'book' },
  { to: '/student/profile', label: 'Mi perfil', short: 'Perfil', icon: 'user' },
]

/**
 * Shell principal del espacio Estudiante (sidebar escritorio, header superior y barra inferior móvil).
 */
export function StudentLayout() {
  const { user, showWelcome, logout, dismissWelcome } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  // Al cambiar de ruta, llevamos el scroll al inicio y enfocamos el área principal por accesibilidad
  useEffect(() => {
    window.scrollTo(0, 0)
    requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }))
  }, [location.pathname])

  const displayName = user?.name ?? 'Alex Rivera'
  const isDemo = user?.isDemo ?? true
  const roleLabel = getRoleLabel(user?.role ?? 'student')

  function handleLogout() {
    const redirectPath = isDemo ? '/demo' : '/login'
    logout()
    navigate(redirectPath, { viewTransition: true })
  }

  function handleCloseWelcome() {
    dismissWelcome()
    requestAnimationFrame(() => mainRef.current?.focus())
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <a href="#main-content" className="skip-link">
        Saltar al contenido
      </a>

      {/* Barra lateral fija en pantallas grandes */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[238px] flex-col border-r border-slate-200 bg-white p-5 lg:flex">
        <Link
          to="/student"
          viewTransition
          aria-label="KINESIA, inicio"
          className="flex min-h-12 items-center px-2"
        >
          <BrandLogo />
        </Link>

        <p className="mb-3 mt-9 px-3 text-xs font-extrabold tracking-wide text-slate-600">
          TU ESPACIO DE APRENDIZAJE
        </p>

        <nav aria-label="Aprendizaje" className="grid gap-1">
          {STUDENT_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              viewTransition
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-full px-4 text-left text-sm font-bold transition ${
                  isActive
                    ? 'bg-kin text-white shadow-[0_6px_18px_#0f4c8133]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-slate-200 pt-4">
          <button className={`${SECONDARY_BUTTON_CLASS} w-full`} onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Contenido principal + barra superior */}
      <div className="lg:ml-[238px]">
        <header className="border-b border-slate-200 bg-white">
          <div className={`${PAGE_WRAP_CLASS} flex min-h-[70px] items-center justify-between gap-2`}>
            <div className="hidden lg:block">
              <Pill tone={isDemo ? 'amber' : 'blue'}>
                {isDemo ? 'Modo demostración' : 'Mi espacio KINESIA'}
              </Pill>
            </div>

            <Link
              to="/student"
              viewTransition
              className="flex min-h-11 items-center lg:hidden"
              aria-label="KINESIA, inicio"
            >
              <BrandLogo />
            </Link>

            <Link
              to="/student/profile"
              viewTransition
              className="flex min-h-11 max-w-[55%] items-center gap-2 text-left text-sm font-bold"
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={`Foto de ${displayName}`}
                  className="size-9 shrink-0 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#def6f2] text-[#135b55]">
                  <Icon name="user" size={17} />
                </span>
              )}
              <span className="truncate">{displayName}</span>
            </Link>
          </div>
        </header>

        <main
          ref={mainRef}
          tabIndex={-1}
          id="main-content"
          className={`${PAGE_WRAP_CLASS} pb-28 pt-7 outline-none sm:pt-10 lg:pb-12`}
        >
          <Outlet />
        </main>
      </div>

      {/* Navegación inferior fija para dispositivos móviles */}
      <nav
        aria-label="Aprendizaje móvil"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white px-1 pb-[max(4px,env(safe-area-inset-bottom))] pt-1 lg:hidden"
      >
        {STUDENT_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            viewTransition
            aria-label={item.label}
            className={({ isActive }) =>
              `flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl py-1 text-xs font-bold ${
                isActive ? 'bg-blue-50 text-kin' : 'text-slate-600'
              }`
            }
          >
            <Icon name={item.icon} size={18} />
            {item.short}
          </NavLink>
        ))}
      </nav>

      {showWelcome ? <WelcomeDialog roleLabel={roleLabel} onClose={handleCloseWelcome} /> : null}
    </div>
  )
}
