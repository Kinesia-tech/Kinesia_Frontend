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
})
