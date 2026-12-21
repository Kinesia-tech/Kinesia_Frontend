import { useEffect, useState } from 'react'
import { MEMORY_GAME_CARDS } from '@/features/learning/domain/catalogs/gameChallenges'
import type { MemoryCardItem } from '@/features/learning/domain/entities/game'

const INITIAL_SECONDS = 120

const TOTAL_PAIRS = 6

interface MemoryGameOptions {
  onComplete: () => void
}

function shuffleCards(): MemoryCardItem[] {
  const copy = [...MEMORY_GAME_CARDS]
  // Mezclamos una copia para conservar intacto el catálogo original.
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    const currentCard = copy[index]
    copy[index] = copy[randomIndex]
    copy[randomIndex] = currentCard
  }
  return copy
}

/**
 * Controla el tablero, los intentos, las parejas encontradas y el tiempo del juego de memoria.
 * La vista dibuja las cartas; el hook decide si pueden abrirse y cuándo se completa una pareja.
 */
export function useMemoryGame({ onComplete }: MemoryGameOptions) {
  // La función inicial mezcla el tablero al montar el juego, no en cada renderizado.
  const [board, setBoard] = useState<MemoryCardItem[]>(() => shuffleCards())
  const [openCardIds, setOpenCardIds] = useState<string[]>([])
  const [matchedPairs, setMatchedPairs] = useState<string[]>([])
  const [attempts, setAttempts] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS)

  const isCompleted = matchedPairs.length === TOTAL_PAIRS
  const isTimeUp = secondsLeft === 0 && !isCompleted

  // Temporizador descendente de 2 minutos
  useEffect(() => {
    if (isCompleted || isTimeUp) {
      return
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => (current > 0 ? current - 1 : 0))
    }, 1000)
    // Limpiamos el intervalo al detenerse el juego o desmontarse la pantalla, para no dejarlo corriendo.
    return () => window.clearInterval(timer)
  }, [isCompleted, isTimeUp])

  // Evaluamos cada pareja cuando hay dos cartas volteadas
  useEffect(() => {
    if (openCardIds.length !== 2) {
      return
    }

    const first = board.find((card) => card.id === openCardIds[0])
    const second = board.find((card) => card.id === openCardIds[1])

    // La pausa deja que el jugador vea las dos cartas antes de ocultarlas o marcarlas como pareja.
    const timer = window.setTimeout(() => {
      if (first && second && first.pair === second.pair) {
        if (!matchedPairs.includes(first.pair)) {
          const next = [...matchedPairs, first.pair]
          setMatchedPairs(next)
          // La notificación se ejecuta fuera del actualizador de estado, que debe ser puro.
          if (next.length === TOTAL_PAIRS) {
            onComplete()
          }
        }
      }
      setOpenCardIds([])
    }, 650)

    return () => window.clearTimeout(timer)
  }, [openCardIds, matchedPairs, board, onComplete])

  function handleSelectCard(cardId: string) {
    if (isTimeUp || openCardIds.length === 2 || openCardIds.includes(cardId)) {
      return
    }
    const nextOpen = [...openCardIds, cardId]
    setOpenCardIds(nextOpen)
    if (nextOpen.length === 2) {
      setAttempts((count) => count + 1)
    }
  }

  function handleRestart() {
    setBoard(shuffleCards())
    setOpenCardIds([])
    setMatchedPairs([])
    setAttempts(0)
    setSecondsLeft(INITIAL_SECONDS)
  }

  return {
    board,
    openCardIds,
    matchedPairs,
    attempts,
    secondsLeft,
    isCompleted,
    isTimeUp,
    handleSelectCard,
    handleRestart,
  }
}
