import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/application/state/authContext'
import { type LearningLevel, type WorkspaceRole } from '@/features/auth/domain/entities/user'
import { getDefaultRouteForRole } from '@/features/auth/presentation/routing/roleRoutes'

interface AccessFormOptions {
  initialMode: 'login' | 'register'
  initialPreview?: boolean
}

/**
 * Coordina login, registro y acceso demo para que AccessPage solo componga el formulario.
 * Recibe el modo inicial de la ruta y devuelve estado y acciones; el repositorio se usa mediante useAuth.
 */
export function useAccessForm({ initialMode, initialPreview = false }: AccessFormOptions) {
  const { login, register, enterDemo } = useAuth()
  const navigate = useNavigate()

  // useState conserva lo que cambia al interactuar: modo, rol, espera y mensaje de error.
  // Cambiar estos valores vuelve a renderizar la vista con la información actualizada.
  const [mode, setMode] = useState<'login' | 'register'>(initialMode)
  const [selectedRole, setSelectedRole] = useState<WorkspaceRole>('student')
  const [preview, setPreview] = useState(initialPreview)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // Una ref permite enfocar el título real del DOM; no necesitamos guardarlo como estado visual.
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Sincronizamos el estado si el usuario navega directamente entre /login, /register y /demo
  useEffect(() => {
    setMode(initialMode)
    setPreview(initialPreview)
    setError('')
    window.scrollTo(0, 0)
  }, [initialMode, initialPreview])

  // Estos valores se calculan desde el estado existente; no necesitan otro useState que sincronizar.
  const isRegistration = mode === 'register' && !preview
  const supportsAccountForm = selectedRole === 'student' || selectedRole === 'admin'

  function handleEnterDemo(role: WorkspaceRole) {
    enterDemo(role)
    navigate(getDefaultRouteForRole(role), { viewTransition: true })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // El formulario lo procesa React: evitamos que el navegador recargue toda la página.
    event.preventDefault()

    if (preview) {
      handleEnterDemo(selectedRole)
      return
    }

    // Evitamos reenvíos durante una operación y formularios que este prototipo no soporta.
    if (busy || (!isRegistration && !supportsAccountForm)) {
      return
    }

    // FormData recoge los inputs por su atributo name, sin crear estado para cada campo.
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
      // Se ejecuta tanto si termina bien como si falla: el formulario siempre deja de estar ocupado.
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

  function selectAccessType(isPreview: boolean) {
    setPreview(isPreview)
    setError('')
  }

  function selectRole(role: WorkspaceRole) {
    setSelectedRole(role)
    setError('')
  }

  // La página recibe lo necesario para pintar la interfaz y conectar sus eventos.
  // Las funciones se devuelven sin ejecutarlas: se llamarán al pulsar o enviar el formulario.
  return {
    selectedRole,
    selectRole,
    preview,
    selectAccessType,
    busy,
    error,
    headingRef,
    isRegistration,
    supportsAccountForm,
    handleEnterDemo,
    handleSubmit,
    handleSwitchMode,
  }
}
