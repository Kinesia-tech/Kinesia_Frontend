import { useEffect, useState } from 'react'
import { GUESS_SIGN_QUESTIONS, type SignKey } from '@/domain/entities/course'
import { PracticeFeedback } from '@/presentation/components/common/PracticeFeedback'
import { GameArenaHeader } from '@/presentation/components/games/GameArenaHeader'
import { Icon } from '@/presentation/components/ui/Icon'
import { SignHandSvg } from '@/presentation/components/ui/SignHandSvg'
import { PRIMARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

const INITIAL_SECONDS = 180

interface GuessSignGameViewProps {
  onComplete: () => void
}

/**
 * Juego Adivina la seña: 8 preguntas con seña ilustrada, pista opcional de Kino y racha en vivo.
 */
export function GuessSignGameView({ onComplete }: GuessSignGameViewProps) {
  const [questionIndex, setQuestionIndex] = useState(0)
  const [hits, setHits] = useState(0)
  const [streak, setStreak] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [selectedOption, setSelectedOption] = useState<SignKey | null>(null)
  const [finished, setFinished] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS)

  const totalQuestions = GUESS_SIGN_QUESTIONS.length
  const currentQuestion = GUESS_SIGN_QUESTIONS[questionIndex]
  const isTimeUp = secondsLeft === 0 && !finished

  // Temporizador descendente de 3 minutos
  useEffect(() => {
    if (finished || isTimeUp) {
      return
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => (current > 0 ? current - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [finished, isTimeUp])

  // Avanza automáticamente a la siguiente pregunta tras mostrar el resultado breve
  useEffect(() => {
    if (!selectedOption || finished || isTimeUp) {
      return
    }
    const timer = window.setTimeout(() => {
      if (questionIndex + 1 < totalQuestions) {
        setQuestionIndex((index) => index + 1)
        setSelectedOption(null)
        setShowHint(false)
      } else {
        setFinished(true)
        onComplete()
      }
    }, 850)
    return () => window.clearTimeout(timer)
  }, [selectedOption, questionIndex, totalQuestions, finished, isTimeUp, onComplete])

  function handleSelectOption(option: SignKey) {
    if (selectedOption || finished || isTimeUp) {
      return
    }
    setSelectedOption(option)
    if (option === currentQuestion.answer) {
      setHits((count) => count + 1)
      setStreak((count) => count + 1)
    } else {
      setStreak(0)
    }
  }

  function handleRestart() {
    setQuestionIndex(0)
    setHits(0)
    setStreak(0)
    setShowHint(false)
    setSelectedOption(null)
    setFinished(false)
    setSecondsLeft(INITIAL_SECONDS)
  }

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
