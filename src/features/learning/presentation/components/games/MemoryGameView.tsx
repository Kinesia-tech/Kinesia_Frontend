import { useMemoryGame } from '@/features/learning/presentation/hooks/useMemoryGame'
import { PracticeFeedback } from '@/shared/ui/PracticeFeedback'
import { GameArenaHeader } from '@/features/learning/presentation/components/games/GameArenaHeader'
import { Icon } from '@/shared/ui/Icon'
import { SignHandSvg } from '@/features/learning/presentation/components/SignHandSvg'
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'

const TOTAL_PAIRS = 6

interface MemoryGameViewProps {
  onComplete: () => void
}

/**
 * Juego Memoria LSC: tablero 4x3 con 6 parejas (seña ilustrada + letra o expresión) y temporizador.
 */
export function MemoryGameView({ onComplete }: MemoryGameViewProps) {
  const {
    board,
    openCardIds,
    matchedPairs,
    attempts,
    secondsLeft,
    isCompleted,
    isTimeUp,
    handleSelectCard,
    handleRestart,
  } = useMemoryGame({ onComplete })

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
