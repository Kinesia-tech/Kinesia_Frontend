import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppProviders } from '@/app/providers/AppProviders'
import { AppRouter } from '@/app/router/AppRouter'
import type { WorkspaceRole } from '@/features/auth/domain/entities/user'
import {
  localAuthRepository,
} from '@/features/auth/infrastructure/repositories/localAuthRepository'

function renderAtRoute(initialRoute: string) {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AppProviders>
        <AppRouter />
      </AppProviders>
    </MemoryRouter>,
  )
}

describe('Kinesia SPA Routing', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders the public KINESIA landing page at /', async () => {
    renderAtRoute('/')
    expect(
      await screen.findByRole('heading', {
        name: /Detrás de cada seña hay una emoción esperando ser comprendida/i,
      }),
    ).toBeInTheDocument()
  })

  it('renders the login access page at /login', async () => {
    renderAtRoute('/login')
    expect(await screen.findByRole('heading', { name: /Iniciar sesión/i })).toBeInTheDocument()
  })

  it('renders the register access page at /register', async () => {
    renderAtRoute('/register')
    expect(await screen.findByRole('heading', { name: /Crea tu cuenta/i })).toBeInTheDocument()
  })

  it('registers a local account, logs out and logs in again', async () => {
    renderAtRoute('/register')
    const nameInput = await screen.findByLabelText(/Nombre completo/i)
    fireEvent.change(nameInput, { target: { value: 'Laura Rivera' } })
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), {
      target: { value: 'laura@example.com' },
    })
    fireEvent.change(screen.getByLabelText(/^Contraseña$/i), {
      target: { value: 'demo-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: /^Crear cuenta$/i }))

    expect(await screen.findByRole('heading', { name: /¡Hola, Laura!/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Comenzar/i }))
    fireEvent.click(screen.getByRole('button', { name: /^Cerrar sesión$/i }))

    expect(await screen.findByRole('heading', { name: /Iniciar sesión/i })).toBeInTheDocument()
    expect(localAuthRepository.getSession()).toBeNull()

    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), {
      target: { value: 'laura@example.com' },
    })
    fireEvent.change(screen.getByLabelText(/^Contraseña$/i), {
      target: { value: 'demo-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: /^Iniciar sesión$/i }))
    expect(await screen.findByRole('heading', { name: /¡Hola, Laura!/i })).toBeInTheDocument()
  })

  it('combines level and category filters in the course catalog', async () => {
    localAuthRepository.saveSession({
      user: localAuthRepository.startDemo('student'),
      showWelcome: false,
    })
    renderAtRoute('/student/courses')

    fireEvent.change(await screen.findByLabelText(/^Nivel$/i), {
      target: { value: 'Intermedio' },
    })
    expect(screen.getByRole('heading', { name: 'Mi familia' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Primeros saludos' })).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/^Categoría$/i), { target: { value: 'Saludos' } })
    expect(screen.getByText(/No hay cursos para esta combinación/i)).toBeInTheDocument()
  })

  it('shows the calculated progress of each teacher course', async () => {
    localAuthRepository.saveSession({
      user: localAuthRepository.startDemo('teacher'),
      showWelcome: false,
    })
    renderAtRoute('/teacher/progress')

    expect(await screen.findByText('55% de avance promedio')).toBeInTheDocument()
    expect(screen.getByText('20% de avance promedio')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', {
      name: 'Avance de Saludos y primeros encuentros',
    })).toHaveAttribute('value', '55')
  })

  it('searches the dictionary within the selected category', async () => {
    localAuthRepository.saveSession({
      user: localAuthRepository.startDemo('student'),
      showWelcome: false,
    })
    renderAtRoute('/student/alphabet')

    fireEvent.click(await screen.findByRole('tab', { name: 'Saludos' }))
    fireEvent.change(screen.getByLabelText(/Buscar letra o saludo/i), {
      target: { value: 'Gracias' },
    })
    expect(screen.getByRole('heading', { name: 'Gracias' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Hola' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'Vocales' }))
    expect(screen.queryByRole('heading', { name: 'Gracias' })).not.toBeInTheDocument()
  })

  it('validates and saves profile changes through the extracted form', async () => {
    localAuthRepository.saveSession({
      user: localAuthRepository.startDemo('student'),
      showWelcome: false,
    })
    renderAtRoute('/student/profile')
    fireEvent.click(await screen.findByRole('button', { name: /^Editar perfil$/i }))

    const firstName = screen.getByLabelText(/^Nombre$/i)
    fireEvent.change(firstName, { target: { value: ' ' } })
    fireEvent.submit(firstName.closest('form')!)
    expect(screen.getByRole('alert')).toHaveTextContent(/al menos 2 caracteres/i)

    fireEvent.change(firstName, { target: { value: 'Laura' } })
    fireEvent.change(screen.getByLabelText(/^Apellido$/i), { target: { value: 'Gómez' } })
    fireEvent.click(screen.getByRole('button', { name: /Guardar cambios/i }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Perfil actualizado correctamente.')).toBeInTheDocument()
    expect(localAuthRepository.getSession()?.user.name).toBe('Laura Gómez')
  })

  it('confirms a deletion request through the shared account actions', async () => {
    localAuthRepository.saveSession({
      user: localAuthRepository.startDemo('student'),
      showWelcome: false,
    })
    renderAtRoute('/student/profile')
    fireEvent.click(await screen.findByRole('button', { name: /Solicitar eliminación/i }))
    fireEvent.click(screen.getByRole('button', { name: /Confirmar solicitud/i }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText(/Solicitud de eliminación registrada/i)).toBeInTheDocument()
  })

  it('redirects unauthenticated visitors from /student to /login', async () => {
    renderAtRoute('/student')
    expect(await screen.findByRole('heading', { name: /Iniciar sesión/i })).toBeInTheDocument()
  })

  it('renders the 404 NotFoundPage for unknown routes', async () => {
    renderAtRoute('/ruta-inexistente')
    expect(await screen.findByRole('heading', { name: /Esta página no existe/i })).toBeInTheDocument()
  })

  const workspaces: { role: WorkspaceRole; route: string; heading: RegExp }[] = [
    { role: 'student', route: '/student', heading: /¡Hola, Alex!/i },
    { role: 'teacher', route: '/teacher/courses', heading: /Mis Salas\/Cursos/i },
    { role: 'institution', route: '/institution/overview', heading: /^Resumen$/i },
    { role: 'admin', route: '/admin/overview', heading: /Panel Global/i },
  ]

  for (const workspace of workspaces) {
    it(`redirects unauthenticated visitors from ${workspace.route} to login`, async () => {
      renderAtRoute(workspace.route)
      expect(await screen.findByRole('heading', { name: /Iniciar sesión/i })).toBeInTheDocument()
    })

    for (const accessRoute of ['/login', '/register', '/demo']) {
      it(`redirects an authenticated ${workspace.role} from ${accessRoute} to their workspace`, async () => {
        localAuthRepository.saveSession({
          user: localAuthRepository.startDemo(workspace.role),
          showWelcome: false,
        })

        renderAtRoute(accessRoute)

        expect(await screen.findByRole('heading', { name: workspace.heading })).toBeInTheDocument()
        expect(screen.queryByRole('heading', { name: /Iniciar sesión|Crea tu cuenta/i })).not.toBeInTheDocument()
      })
    }

    it(`redirects ${workspace.role} away from another role's workspace`, async () => {
      localAuthRepository.saveSession({
        user: localAuthRepository.startDemo(workspace.role),
        showWelcome: false,
      })

      renderAtRoute(workspace.role === 'admin' ? '/student/profile' : '/admin/accounts')

      expect(await screen.findByRole('heading', { name: workspace.heading })).toBeInTheDocument()
    })
  }

  it('renders the student profile view when a student session is active', async () => {
    window.localStorage.setItem(
      'kinesia:v1:session',
      JSON.stringify({
        user: {
          id: 'demo-student',
          name: 'Alex Rivera',
          email: 'student@demo.kinesia.co',
          role: 'student',
          level: 'basic',
          code: 'KIN-8492A',
          isDemo: true,
        },
        showWelcome: false,
      }),
    )

    renderAtRoute('/student/profile')

    expect(await screen.findByRole('heading', { name: /Mi perfil/i })).toBeInTheDocument()
    expect(screen.getByText('KIN-8492A')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Resumen de progreso/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Acciones de cuenta/i })).toBeInTheDocument()
  })

  it('renders the teacher profile view when a teacher session is active', async () => {
    window.localStorage.setItem(
      'kinesia:v1:session',
      JSON.stringify({
        user: {
          id: 'demo-teacher',
          name: 'Mariana Torres',
          email: 'profesor@demo.kinesia.co',
          role: 'teacher',
          level: 'advanced',
          code: 'KIN-P284A',
          isDemo: true,
        },
        showWelcome: false,
      }),
    )

    renderAtRoute('/teacher/profile')

    expect(await screen.findByRole('heading', { name: /Mi perfil/i })).toBeInTheDocument()
    expect(screen.getByText('KIN-P284A')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /Resumen de actividad docente/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Acciones de cuenta/i })).toBeInTheDocument()
  })

  it('renders the institution profile view with a read-only school name', async () => {
    window.localStorage.setItem(
      'kinesia:v1:session',
      JSON.stringify({
        user: {
          id: 'demo-institution',
          name: 'Colegio Horizonte',
          email: 'institucion@demo.kinesia.co',
          role: 'institution',
          level: 'advanced',
          code: 'COL-3812',
          isDemo: true,
        },
        showWelcome: false,
      }),
    )

    renderAtRoute('/institution/profile')

    expect(await screen.findByRole('heading', { name: /Mi perfil/i })).toBeInTheDocument()
    expect(screen.getByText('COL-3812')).toBeInTheDocument()
    expect(screen.getByText(/Solo lectura/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Resumen de la institución/i })).toBeInTheDocument()
  })

  it('renders the admin profile view without self-deletion', async () => {
    window.localStorage.setItem(
      'kinesia:v1:session',
      JSON.stringify({
        user: {
          id: 'demo-admin',
          name: 'Administrador KINESIA',
          email: 'admin@demo.kinesia.co',
          role: 'admin',
          level: 'advanced',
          code: 'ADM-0001',
          isDemo: true,
        },
        showWelcome: false,
      }),
    )

    renderAtRoute('/admin/profile')

    expect(await screen.findByRole('heading', { name: /Mi perfil/i })).toBeInTheDocument()
    expect(screen.getByText(/Alcance de permisos/i)).toBeInTheDocument()
    expect(screen.queryByText('ADM-0001')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Seguridad de la cuenta/i })).toBeInTheDocument()
    expect(screen.queryByText(/Solicitar eliminación de cuenta/i)).not.toBeInTheDocument()
  })
})
