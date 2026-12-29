import { useGuessSignGame } from '@/features/learning/presentation/hooks/useGuessSignGame'
import { PracticeFeedback } from '@/shared/ui/PracticeFeedback'
import { GameArenaHeader } from '@/features/learning/presentation/components/games/GameArenaHeader'
import { Icon } from '@/shared/ui/Icon'
import { SignHandSvg } from '@/features/learning/presentation/components/SignHandSvg'
import { PRIMARY_BUTTON_CLASS } from '@/shared/ui/styles'

interface GuessSignGameViewProps {
  onComplete: () => void
}

/**
 * Juego Adivina la seña: 8 preguntas con seña ilustrada, pista opcional de Kino y racha en vivo.
 */
export function GuessSignGameView({ onComplete }: GuessSignGameViewProps) {
  const {
    questionIndex,
    hits,
    streak,
    showHint,
    setShowHint,
    selectedOption,
    finished,
    secondsLeft,
    totalQuestions,
    currentQuestion,
    isTimeUp,
    handleSelectOption,
    handleRestart,
  } = useGuessSignGame({ onComplete })

  return (
    <div className="mx-auto max-w-3xl">
      <GameArenaHeader
        title="Adivina la seña"
        subtitle={`Con Kino · Pregunta ${Math.min(questionIndex + 1, totalQuestions)} de ${totalQuestions}`}
        secondsLeft={secondsLeft}
      />

      {/* Aciertos y Racha */}
      <div className="mb-6 flex items-center justify-between font-mono text-sm font-bold">
        <span className="text-slate-800">Aciertos: {hits}</span>
        <span className="text-[#b43e21]">Racha: {streak}</span>
      </div>

      {finished || isTimeUp ? (
        <div className="space-y-5">
          <PracticeFeedback
            mode={hits >= 5 ? 'success' : 'try'}
            text={
              finished
                ? `Respondiste correctamente ${hits} de ${totalQuestions} señas.`
                : `Se terminó el tiempo. Lograste ${hits} aciertos.`
            }
          />
          <button type="button" className={PRIMARY_BUTTON_CLASS} onClick={handleRestart}>
            Jugar de nuevo
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          {/* Tarjeta central de la seña */}
          <div className="grid size-44 place-items-center rounded-[28px] border border-[#cfdbe9] bg-[#f4f7fc] p-5 shadow-xs sm:size-52">
            <SignHandSvg sign={currentQuestion.answer} size={120} />
          </div>

          {/* Botón Pista de Kino */}
          <button
            type="button"
            aria-expanded={showHint}
            onClick={() => setShowHint((open) => !open)}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#cfdbe9] bg-[#f4f7fc] px-5 py-2 text-sm font-extrabold text-kin transition hover:bg-white"
          >
            <Icon name="lightbulb" size={18} />
            Pista de Kino
          </button>

          {showHint ? (
            <p
              role="status"
              className="mt-3 max-w-md rounded-xl border border-blue-100 bg-[#edf6ff] px-4 py-2.5 text-center text-sm font-semibold text-kin"
            >
              {currentQuestion.hint}
            </p>
          ) : null}

          {/* Grilla 2x2 de respuestas */}
          <div className="mt-7 grid w-full grid-cols-2 gap-3.5">
            {currentQuestion.options.map((option) => {
              const isSelected = selectedOption === option
              const isCorrectAnswer = option === currentQuestion.answer

              let buttonClasses =
                'border-[#cfdbe9] bg-[#f4f7fc] text-slate-900 hover:border-kin hover:bg-white'

              if (selectedOption) {
                if (isCorrectAnswer) {
                  buttonClasses = 'border-[#0f766e] bg-[#ccfbf1] text-[#0f5132]'
                } else if (isSelected) {
                  buttonClasses = 'border-red-400 bg-red-50 text-red-800'
                } else {
                  buttonClasses = 'border-slate-200 bg-slate-50 text-slate-400'
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={Boolean(selectedOption)}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectOption(option)}
                  className={`min-h-16 rounded-2xl border-2 px-4 text-lg font-extrabold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kin ${buttonClasses}`}
                >
                  {option}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
