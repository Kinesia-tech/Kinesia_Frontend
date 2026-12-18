import { useCallback } from 'react'
import { Navigate, useParams } from 'react-router'
import { useProgress } from '@/application/state/progressContext'
import { KINESIA_GAMES } from '@/domain/entities/course'
import { FastSpellingGameView } from '@/presentation/components/games/FastSpellingGameView'
import { GuessSignGameView } from '@/presentation/components/games/GuessSignGameView'
import { MemoryGameView } from '@/presentation/components/games/MemoryGameView'

/**
 * Contenedor de ruta para los minijuegos jugables (/student/games/:gameId).
 */
export function GamePlayPage() {
  const { gameId } = useParams<{ gameId: string }>()
  const { recordActivity } = useProgress()

  const activeGame = KINESIA_GAMES.find((item) => item.id === gameId) ?? KINESIA_GAMES[0]

  const handleComplete = useCallback(() => {
    recordActivity(`game:${activeGame.id}`, activeGame.name)
  }, [activeGame.id, activeGame.name, recordActivity])

  if (gameId === 'camera') {
    return <Navigate to="/student/camera/K" replace />
  }

  if (activeGame.id === 'choice') {
    return <GuessSignGameView key="choice" onComplete={handleComplete} />
  }

  if (activeGame.id === 'spelling') {
    return <FastSpellingGameView key="spelling" onComplete={handleComplete} />
  }

  return <MemoryGameView key="memory" onComplete={handleComplete} />
}
