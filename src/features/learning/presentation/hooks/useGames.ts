import { useProgress } from '@/features/learning/application/state/progressContext'

/**
 * Prepara el contador de actividades de juegos y cámara para la página de selección.
 * Es un resumen del historial almacenado, no un contador independiente que haya que sincronizar.
 */
export function useGames() {
  const { history } = useProgress()

  // Contamos las partidas de juegos y ensayos con cámara completadas en esta sesión
  const completedGamesCount = history.filter(
    (entry) => entry.key.startsWith('game:') || entry.key.startsWith('camera:'),
  ).length

  return {
    completedGamesCount,
  }
}
