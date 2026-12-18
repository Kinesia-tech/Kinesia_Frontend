import { useEffect, useState } from 'react'
import { MEMORY_GAME_CARDS, type MemoryCardItem } from '@/domain/entities/course'
import { PracticeFeedback } from '@/presentation/components/common/PracticeFeedback'
import { GameArenaHeader } from '@/presentation/components/games/GameArenaHeader'
import { Icon } from '@/presentation/components/ui/Icon'
import { SignHandSvg } from '@/presentation/components/ui/SignHandSvg'
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

const INITIAL_SECONDS = 120
const TOTAL_PAIRS = 6

interface MemoryGameViewProps {
  onComplete: () => void
}

function shuffleCards(): MemoryCardItem[] {
  const copy = [...MEMORY_GAME_CARDS]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/**
 * Juego Memoria LSC: tablero 4x3 con 6 parejas (seña ilustrada + letra o expresión) y temporizador.
 */
export function MemoryGameView({ onComplete }: MemoryGameViewProps) {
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
    return () => window.clearInterval(timer)
  }, [isCompleted, isTimeUp])

  // Evaluamos cada pareja cuando hay dos cartas volteadas
  useEffect(() => {
    if (openCardIds.length !== 2) {
      return
    }

    const first = board.find((card) => card.id === openCardIds[0])
    const second = board.find((card) => card.id === openCardIds[1])

    const timer = window.setTimeout(() => {
      if (first && second && first.pair === second.pair) {
        setMatchedPairs((previous) => {
          if (previous.includes(first.pair)) {
            return previous
          }
          const next = [...previous, first.pair]
          if (next.length === TOTAL_PAIRS) {
            onComplete()
          }
          return next
        })
      }
      setOpenCardIds([])
    }, 650)

    return () => window.clearTimeout(timer)
  }, [openCardIds, board, onComplete])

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

  return (
    <div className="mx-auto max-w-3xl">
      <GameArenaHeader
        title="Memoria LSC"
        subtitle="Empareja cada seña con su letra o expresión"
        secondsLeft={secondsLeft}
      />

      {/* Barra de estadísticas */}
      <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3 font-mono text-sm font-bold text-slate-800">
        <span>
          Parejas: {matchedPairs.length} / {TOTAL_PAIRS}
        </span>
        <span>Intentos: {attempts}</span>
      </div>

      {/* Tablero 4x3 */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4">
        {board.map((card, index) => {
          const isMatched = matchedPairs.includes(card.pair)
          const isRevealed = isMatched || openCardIds.includes(card.id)

          return (
            <button
              key={card.id}
              type="button"
              disabled={isMatched || isTimeUp || openCardIds.length === 2}
              aria-pressed={isRevealed}
              aria-label={
                isRevealed
                  ? `${card.label}${isMatched ? ', pareja encontrada' : ''}`
                  : `Voltear tarjeta ${index + 1}`
              }
              onClick={() => handleSelectCard(card.id)}
              className={`grid aspect-[1.12/1] place-items-center rounded-2xl border-2 p-2 transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kin ${
                isMatched
                  ? 'border-[#0f766e] bg-[#ccfbf1] text-slate-900'
                  : isRevealed
                    ? 'border-kin bg-white text-slate-900 shadow-md'
                    : 'border-[#0a355c] bg-[#005596] text-white hover:-translate-y-0.5 hover:bg-[#0b4678]'
              }`}
            >
              {isRevealed ? (
                card.cardType === 'sign' ? (
                  <SignHandSvg sign={card.pair} size={62} />
                ) : (
                  <span className="text-xl font-extrabold tracking-tight sm:text-2xl">
                    {card.label}
                  </span>
                )
              ) : (
                <Icon name="hand" size={28} />
              )}
            </button>
          )
        })}
      </div>

      {/* Estado final o botón de reinicio */}
      {isCompleted ? (
        <div className="mt-6 space-y-4">
          <PracticeFeedback
            mode="success"
            text={`¡Completaste las ${TOTAL_PAIRS} parejas en ${attempts} intentos!`}
          />
          <button type="button" className={PRIMARY_BUTTON_CLASS} onClick={handleRestart}>
            Jugar de nuevo
          </button>
        </div>
      ) : isTimeUp ? (
        <div className="mt-6 space-y-4">
          <PracticeFeedback
            mode="try"
            text={`Se acabó el tiempo. Lograste ${matchedPairs.length} de ${TOTAL_PAIRS} parejas.`}
          />
          <button type="button" className={PRIMARY_BUTTON_CLASS} onClick={handleRestart}>
            Intentar de nuevo
          </button>
        </div>
      ) : (
        <div className="mt-5 flex justify-end">
          <button type="button" className={SECONDARY_BUTTON_CLASS} onClick={handleRestart}>
            <Icon name="refresh" size={16} />
            Reiniciar tablero
          </button>
        </div>
      )}
    </div>
  )
}
