import { StrictMode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  GUESS_SIGN_QUESTIONS,
  SPELLING_CHALLENGES,
} from '@/features/learning/domain/catalogs/gameChallenges'
import { MemoryGameView } from '@/features/learning/presentation/components/games/MemoryGameView'
import {
  GuessSignGameView,
} from '@/features/learning/presentation/components/games/GuessSignGameView'
import {
  FastSpellingGameView,
} from '@/features/learning/presentation/components/games/FastSpellingGameView'

describe('Game interactions after separating their logic', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('completes all memory pairs once in StrictMode and restarts the board', () => {
    // Conserva el orden del catálogo para seleccionar las parejas de forma reproducible.
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    const onComplete = vi.fn()
    render(
      <StrictMode>
        <MemoryRouter>
          <MemoryGameView onComplete={onComplete} />
        </MemoryRouter>
      </StrictMode>,
    )

    for (let pair = 0; pair < 6; pair += 1) {
      fireEvent.click(screen.getByRole('button', { name: `Voltear tarjeta ${pair * 2 + 1}` }))
      fireEvent.click(screen.getByRole('button', { name: `Voltear tarjeta ${pair * 2 + 2}` }))
      act(() => { vi.advanceTimersByTime(650) })
    }

    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Parejas: 6 / 6')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Jugar de nuevo/i }))
    expect(screen.getByText('Parejas: 0 / 6')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Voltear tarjeta/i })).toHaveLength(12)
  })

  it('advances through all sign questions and records the completed game once', () => {
    const onComplete = vi.fn()
    render(<MemoryRouter><GuessSignGameView onComplete={onComplete} /></MemoryRouter>)

    for (const question of GUESS_SIGN_QUESTIONS) {
      fireEvent.click(screen.getByRole('button', { name: question.answer }))
      act(() => { vi.advanceTimersByTime(850) })
    }

    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/Respondiste correctamente 8 de 8 señas/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Jugar de nuevo/i }))
    expect(screen.getByText(/Pregunta 1 de 8/i)).toBeInTheDocument()
    expect(screen.getByText('Aciertos: 0')).toBeInTheDocument()
  })

  it('builds all spelling words and resets the game after completion', () => {
    const onComplete = vi.fn()
    render(<MemoryRouter><FastSpellingGameView onComplete={onComplete} /></MemoryRouter>)

    for (const challenge of SPELLING_CHALLENGES) {
      for (const letter of challenge.displayWord) {
        fireEvent.click(screen.getByRole('button', { name: letter }))
      }
      act(() => { vi.advanceTimersByTime(850) })
    }

    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/Descifraste las 5 palabras/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Jugar de nuevo/i }))
    expect(screen.getByText(/Descifra la palabra en señas · 1 de 5/i)).toBeInTheDocument()
  })
})
