import { useGamePlay } from '@/features/learning/presentation/hooks/useGamePlay'
import { Navigate } from 'react-router'
import {
  FastSpellingGameView,
} from '@/features/learning/presentation/components/games/FastSpellingGameView'
import {
  GuessSignGameView,
} from '@/features/learning/presentation/components/games/GuessSignGameView'
import { MemoryGameView } from '@/features/learning/presentation/components/games/MemoryGameView'

/**
 * Contenedor de ruta para los minijuegos jugables (/student/games/:gameId).
 */
export default function GamePlayPage() {
  const {
    gameId,
    activeGame,
    handleComplete,
  } = useGamePlay()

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
