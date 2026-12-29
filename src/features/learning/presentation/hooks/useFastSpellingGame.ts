import { useEffect, useState } from 'react'
import { SPELLING_CHALLENGES } from '@/features/learning/domain/catalogs/gameChallenges'

const INITIAL_SECONDS = 120

interface FastSpellingGameOptions {
  onComplete: () => void
}

/**
 * Controla la palabra actual, las letras elegidas y el resultado de cada ronda.
 * Solo compara la respuesta cuando el usuario ha completado la cantidad de letras necesaria.
 */
export function useFastSpellingGame({ onComplete }: FastSpellingGameOptions) {
  const [wordIndex, setWordIndex] = useState(0)
  const [typedLetters, setTypedLetters] = useState<string[]>([])
  const [roundState, setRoundState] = useState<'playing' | 'correct' | 'wrong'>('playing')
  const [solvedCount, setSolvedCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS)

  const totalWords = SPELLING_CHALLENGES.length
  const currentChallenge = SPELLING_CHALLENGES[wordIndex]
  const isTimeUp = secondsLeft === 0 && !finished

  // Temporizador descendente de 2 minutos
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

  // Avance automático cuando la palabra se completa correctamente, o reinicio suave si hay error
  useEffect(() => {
    if (roundState === 'playing' || finished || isTimeUp) {
      return
    }

    const timer = window.setTimeout(() => {
      if (roundState === 'correct') {
        if (wordIndex + 1 < totalWords) {
          setWordIndex((index) => index + 1)
          setTypedLetters([])
          setRoundState('playing')
        } else {
          setFinished(true)
          onComplete()
        }
      } else {
        setTypedLetters([])
        setRoundState('playing')
      }
    }, 850)

    return () => window.clearTimeout(timer)
  }, [roundState, wordIndex, totalWords, finished, isTimeUp, onComplete])

  function handleTapLetter(letter: string) {
    if (roundState !== 'playing' || finished || isTimeUp) {
      return
    }

    const nextLetters = [...typedLetters, letter]
    setTypedLetters(nextLetters)

    if (nextLetters.length === currentChallenge.word.length) {
      const builtWord = nextLetters.join('')
      if (builtWord === currentChallenge.displayWord) {
        setRoundState('correct')
        setSolvedCount((count) => count + 1)
      } else {
        setRoundState('wrong')
      }
    }
  }

  function handleBackspace() {
    if (roundState !== 'playing' || typedLetters.length === 0) {
      return
    }
    setTypedLetters((previous) => previous.slice(0, -1))
  }

  function handleRestart() {
    setWordIndex(0)
    setTypedLetters([])
    setRoundState('playing')
    setSolvedCount(0)
    setFinished(false)
    setSecondsLeft(INITIAL_SECONDS)
  }

  return {
    wordIndex,
    typedLetters,
    roundState,
    solvedCount,
    finished,
    secondsLeft,
    totalWords,
    currentChallenge,
    isTimeUp,
    handleTapLetter,
    handleBackspace,
    handleRestart,
  }
}
