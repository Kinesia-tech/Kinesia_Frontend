import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppProviders } from '@/app/providers/AppProviders'
import { AppRouter } from '@/app/router/AppRouter'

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

  it('redirects unauthenticated visitors from /student to /login', async () => {
    renderAtRoute('/student')
    expect(await screen.findByRole('heading', { name: /Iniciar sesión/i })).toBeInTheDocument()
  })

  it('renders the 404 NotFoundPage for unknown routes', async () => {
    renderAtRoute('/ruta-inexistente')
    expect(await screen.findByRole('heading', { name: /Esta página no existe/i })).toBeInTheDocument()
  })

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
