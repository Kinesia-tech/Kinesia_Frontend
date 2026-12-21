import { useEffect, useState } from 'react'
import { GUESS_SIGN_QUESTIONS } from '@/features/learning/domain/catalogs/gameChallenges'
import type { SignKey } from '@/features/learning/domain/entities/sign'

const INITIAL_SECONDS = 180

interface GuessSignGameOptions {
  onComplete: () => void
}

/**
 * Controla respuestas, aciertos, pistas y avance entre preguntas.
 * El tiempo de espera permite ver el resultado antes de pasar a la siguiente seña.
 */
export function useGuessSignGame({ onComplete }: GuessSignGameOptions) {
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
    // El intervalo deja de existir si terminamos la partida o salimos de la vista.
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

  return {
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
  }
}
