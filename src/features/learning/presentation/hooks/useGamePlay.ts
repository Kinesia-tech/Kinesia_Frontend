import { useCallback } from 'react'
import { useParams } from 'react-router'
import { useProgress } from '@/features/learning/application/state/progressContext'
import { KINESIA_GAMES } from '@/features/learning/presentation/data/gameCatalog'

/**
 * Relaciona la URL con el catálogo de juegos y prepara el registro de una partida terminada.
 * Cada juego avisa mediante onComplete; no necesita conocer el historial ni su repositorio.
 */
export function useGamePlay() {
  const { gameId } = useParams<{ gameId: string }>()
  const { recordActivity } = useProgress()

  // Si el identificador no existe, el comportamiento actual usa el primer juego del catálogo.
  const activeGame = KINESIA_GAMES.find((item) => item.id === gameId) ?? KINESIA_GAMES[0]

  // Mantener estable esta función evita reiniciar efectos de los juegos por una referencia nueva.
  const handleComplete = useCallback(() => {
    recordActivity(`game:${activeGame.id}`, activeGame.name)
  }, [activeGame.id, activeGame.name, recordActivity])

  return {
    gameId,
    activeGame,
    handleComplete,
  }
}
