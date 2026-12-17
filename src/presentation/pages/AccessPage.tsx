import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import type { IconName } from '@/domain/entities/course'
import {
  getDefaultRouteForRole,
  type LearningLevel,
  type WorkspaceRole,
} from '@/domain/entities/user'
import { BrandLogo } from '@/presentation/components/ui/BrandLogo'
import { Icon } from '@/presentation/components/ui/Icon'
import { KinoIllustration } from '@/presentation/components/ui/KinoIllustration'
import {
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

interface AccessPageProps {
  initialMode: 'login' | 'register'
  initialPreview?: boolean
}

interface RoleOption {
  label: string
  role: WorkspaceRole
  icon: IconName
}

const ROLE_OPTIONS: readonly RoleOption[] = [
  { label: 'Estudiante', role: 'student', icon: 'book' },
  { label: 'Profesor', role: 'teacher', icon: 'user' },
  { label: 'Institución', role: 'institution', icon: 'community' },
  { label: 'Administrador', role: 'admin', icon: 'lock' },
]

/**
 * Pantalla de acceso unificada para /login, /register y /demo.
 * Mantiene la estética dividida exacta de Figma y navega por rutas SPA reales según el rol elegido.
 */
export function AccessPage({ initialMode, initialPreview = false }: AccessPageProps) {
  const { login, register, enterDemo } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState<'login' | 'register'>(initialMode)
  const [selectedRole, setSelectedRole] = useState<WorkspaceRole>('student')
  const [preview, setPreview] = useState(initialPreview)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Sincronizamos el estado si el usuario navega directamente entre /login, /register y /demo
  useEffect(() => {
    setMode(initialMode)
    setPreview(initialPreview)
    setError('')
    window.scrollTo(0, 0)
  }, [initialMode, initialPreview])

  const isRegistration = mode === 'register' && !preview
  const supportsAccountForm = selectedRole === 'student' || selectedRole === 'admin'

  function handleEnterDemo(role: WorkspaceRole) {
    enterDemo(role)
    navigate(getDefaultRouteForRole(role), { viewTransition: true })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (preview) {
      handleEnterDemo(selectedRole)
      return
    }

    if (busy || (!isRegistration && !supportsAccountForm)) {
      return
    }

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '')
    const password = String(formData.get('password') ?? '')

    setBusy(true)
    setError('')

    try {
      if (isRegistration) {
        const rawLevel = formData.get('level')
        const level: LearningLevel =
          rawLevel === 'advanced' || rawLevel === 'intermediate' ? rawLevel : 'basic'

        const result = await register({
          name: String(formData.get('name') ?? ''),
          email,
          password,
          level,
        })

        if (result.ok) {
          navigate(getDefaultRouteForRole(result.value.role), { viewTransition: true })
        } else {
          setError(result.error)
        }
      } else {
        const result = await login({ email, password, selectedRole })

        if (result.ok) {
          navigate(getDefaultRouteForRole(result.value.role), { viewTransition: true })
        } else {
          setError(result.error)
        }
      }
    } catch {
      setError('No pudimos conectar con KINESIA. Vuelve a intentarlo.')
    } finally {
      setBusy(false)
    }
  }

  function handleSwitchMode() {
    const nextMode = isRegistration ? 'login' : 'register'
    setMode(nextMode)
    setError('')
    navigate(nextMode === 'register' ? '/register' : '/login', {
      replace: true,
      viewTransition: true,
    })
    requestAnimationFrame(() => headingRef.current?.focus())
  }

  return (
    <div className="font-sans text-slate-800">
      <a href="#main-content" className="skip-link">
        Saltar al contenido
      </a>

      <main id="main-content" className="grid min-h-dvh bg-white lg:grid-cols-[.87fr_1.13fr]">
        {/* Columna izquierda ilustrativa con Kino */}
        <aside className="relative isolate flex min-h-64 flex-col overflow-hidden bg-kin px-6 pt-6 text-white sm:px-10 lg:min-h-dvh lg:px-14 lg:pt-12">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_65%_89%,#1e88e5_0%,#0f4c81_58%)]" />

          <Link
            to="/"
            viewTransition
            className="flex min-h-11 w-fit items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            aria-label="Volver a la portada de KINESIA"
          >
            <BrandLogo light />
          </Link>

          <div className="relative mt-6 grid flex-1 grid-cols-[minmax(0,1fr)_70px] items-end gap-3 sm:grid-cols-[minmax(0,1fr)_150px] lg:mt-10 lg:flex lg:flex-col lg:items-start lg:justify-between">
            <div className="z-10 pb-5 lg:pb-0">
              <p className="text-sm font-extrabold tracking-wide text-[#eff6ff]">
                LENGUA DE SEÑAS COLOMBIANA
              </p>
              <p className="mt-3 max-w-md text-balance text-[clamp(1.125rem,2.65vw,2rem)] font-extrabold leading-[1.18] tracking-tight text-white lg:text-[clamp(2rem,2.5vw,2.25rem)]">
                Comprender lo que otro siente empieza por aprender su lenguaje.
              </p>
              <p className="mb-4 mt-3 max-w-md text-sm leading-relaxed text-white/85 lg:mb-[max(3rem,calc(32.24vw_-_435px))] lg:text-[0.9375rem]">
                Cada seña que aprendes derriba el aislamiento y fortalece la empatía entre niños,
                familias y comunidades. Kino te acompaña a tu ritmo.
              </p>
            </div>

            <div className="relative isolate flex w-full justify-center self-end lg:mt-10">
              <div
                aria-hidden="true"
                className="absolute bottom-[-22%] left-1/2 -z-10 aspect-square w-[125%] -translate-x-1/2 rounded-full border border-white/30 bg-white/10 lg:w-[95%]"
              />
              <KinoIllustration eager className="h-auto w-full max-w-[380px] object-contain" />
            </div>
          </div>
        </aside>

        {/* Columna derecha con formulario de acceso / demo */}
        <section
          aria-labelledby="access-title"
          className="grid min-w-0 place-items-center bg-[#eff6ff] px-4 py-7 sm:px-8 lg:py-12"
        >
          <div className="w-full max-w-[570px] rounded-[24px] border border-blue-100 bg-white p-5 shadow-[0_12px_50px_#0f4c8110] sm:p-8">
            <p className="text-sm font-extrabold text-kin">TU ESPACIO KINESIA</p>
            <h1
              id="access-title"
              ref={headingRef}
              tabIndex={-1}
              className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl"
            >
              {isRegistration ? 'Crea tu cuenta' : 'Iniciar sesión'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Elige tu espacio para continuar.
            </p>

            {/* Selector entre Mi cuenta y Probar demo */}
            <div
              className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-[#eff6ff] p-1"
              aria-label="Tipo de acceso"
            >
              <button
                type="button"
                disabled={busy}
                aria-pressed={!preview}
                className={`min-h-11 rounded-lg px-2 text-sm font-bold text-kin ${
                  !preview ? 'bg-white shadow-sm' : ''
                }`}
                onClick={() => {
                  setPreview(false)
                  setError('')
                }}
              >
                Mi cuenta
              </button>
              <button
                type="button"
                disabled={busy}
                aria-pressed={preview}
                className={`min-h-11 rounded-lg px-2 text-sm font-bold text-kin ${
                  preview ? 'bg-white shadow-sm' : ''
                }`}
                onClick={() => {
                  setPreview(true)
                  setError('')
                }}
              >
                Probar demo
              </button>
            </div>

            <form className="mt-5 grid gap-4" onSubmit={handleSubmit}>
              {!isRegistration ? (
                <fieldset disabled={busy}>
                  <legend className="mb-2 text-sm font-extrabold">Selecciona un rol</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {ROLE_OPTIONS.map((item) => (
                      <label key={item.role} className="relative min-w-0">
                        <input
                          type="radio"
                          name="workspace"
                          checked={selectedRole === item.role}
                          onChange={() => {
                            setSelectedRole(item.role)
                            setError('')
                          }}
                          className="peer sr-only"
                        />
                        <span className="flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-slate-300 px-1 py-2 text-center text-sm font-bold text-slate-700 peer-checked:border-kin peer-checked:bg-[#eff6ff] peer-checked:text-kin peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-kin">
                          <Icon name={item.icon} size={18} />
                          {item.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}

              {preview ? (
                <p className="text-sm leading-relaxed text-slate-600">
                  Acceso sin contraseña con datos de ejemplo. Los cambios se conservan solo durante
                  esta visita.
                </p>
              ) : !isRegistration && !supportsAccountForm ? (
                <p className="rounded-xl bg-blue-50 p-3 text-sm leading-relaxed text-kin">
                  Este espacio está disponible en la demo. No se requiere una cuenta.
                </p>
              ) : (
                <>
                  {isRegistration ? (
                    <label className="grid gap-1.5 text-sm font-bold">
                      Nombre completo
                      <input
                        className={INPUT_CLASS}
                        name="name"
                        required
                        minLength={2}
                        autoComplete="name"
                      />
                    </label>
                  ) : (
                    <p className="text-sm text-slate-600">
                      Tu cuenta determina qué espacio puedes abrir.
                    </p>
                  )}

                  <label className="grid gap-1.5 text-sm font-bold">
                    Correo electrónico
                    <input
                      className={INPUT_CLASS}
                      name="email"
                      required
                      type="email"
                      autoComplete="email"
                      placeholder="nombre@correo.com"
                    />
                  </label>

                  <label className="grid gap-1.5 text-sm font-bold">
                    Contraseña
                    <input
                      className={INPUT_CLASS}
                      name="password"
                      required
                      minLength={8}
                      type="password"
                      autoComplete={isRegistration ? 'new-password' : 'current-password'}
                    />
                  </label>

                  {isRegistration ? (
                    <label className="grid gap-1.5 text-sm font-bold">
                      Nivel actual
                      <select className={INPUT_CLASS} name="level">
                        <option value="basic">Básico</option>
                        <option value="intermediate">Intermedio</option>
                        <option value="advanced">Avanzado</option>
                      </select>
                    </label>
                  ) : null}
                </>
              )}

              {error ? (
                <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-800">
                  {error}
                </p>
              ) : null}

              {preview || isRegistration || supportsAccountForm ? (
                <button disabled={busy} className={PRIMARY_BUTTON_CLASS} type="submit">
                  {busy
                    ? 'Procesando…'
                    : preview
                      ? 'Entrar a la demo'
                      : isRegistration
                        ? 'Crear cuenta'
                        : 'Iniciar sesión'}
                  <Icon name="arrow" size={17} />
                </button>
              ) : (
                <button
                  type="button"
                  className={PRIMARY_BUTTON_CLASS}
                  onClick={() => handleEnterDemo(selectedRole)}
                >
                  Entrar a la demo <Icon name="arrow" size={17} />
                </button>
              )}
            </form>

            {!preview ? (
              <button
                type="button"
                disabled={busy}
                className={`${SECONDARY_BUTTON_CLASS} mt-3 w-full border-transparent`}
                onClick={handleSwitchMode}
              >
                {isRegistration ? 'Ya tengo una cuenta' : 'Crear cuenta de estudiante'}
              </button>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  )
}
