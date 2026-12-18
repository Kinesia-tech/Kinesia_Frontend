import { useEffect, useState } from 'react'
import { SPELLING_CHALLENGES } from '@/domain/entities/course'
import { PracticeFeedback } from '@/presentation/components/common/PracticeFeedback'
import { GameArenaHeader } from '@/presentation/components/games/GameArenaHeader'
import { SignHandSvg } from '@/presentation/components/ui/SignHandSvg'
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

const INITIAL_SECONDS = 120

interface FastSpellingGameViewProps {
  onComplete: () => void
}

/**
 * Juego Deletreo rápido: muestra la palabra en señas y un teclado táctil para tocar las letras en orden.
 */
export function FastSpellingGameView({ onComplete }: FastSpellingGameViewProps) {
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

  return (
    <div className="mx-auto max-w-3xl">
      <GameArenaHeader
        title="Deletreo rápido"
        subtitle={`Descifra la palabra en señas · ${Math.min(wordIndex + 1, totalWords)} de ${totalWords}`}
        secondsLeft={secondsLeft}
      />

      {finished || isTimeUp ? (
        <div className="space-y-5">
          <PracticeFeedback
            mode={finished ? 'success' : 'try'}
            text={
              finished
                ? `¡Descifraste las ${totalWords} palabras en señas!`
                : `Se acabó el tiempo. Descifraste ${solvedCount} de ${totalWords} palabras.`
            }
          />
          <button type="button" className={PRIMARY_BUTTON_CLASS} onClick={handleRestart}>
            Jugar de nuevo
          </button>
        </div>
      ) : (
        <>
          {/* Bandeja de tarjetas con la secuencia de señas */}
          <div className="rounded-[28px] border border-[#cfdbe9] bg-[#f4f7fc] px-4 py-7 sm:px-8">
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              {currentChallenge.word.map((signLetter, index) => {
                const chosen = typedLetters[index]
                const isActiveSlot = roundState === 'playing' && index === typedLetters.length

                let slotStyle = 'border-[#cfdbe9] bg-white'
                if (roundState === 'correct') {
                  slotStyle = 'border-[#0f766e] bg-[#ccfbf1]'
                } else if (roundState === 'wrong') {
                  slotStyle = 'border-red-400 bg-red-50'
                } else if (isActiveSlot) {
                  slotStyle = 'border-kin bg-white shadow-sm'
                }

                return (
                  <div
                    key={`${currentChallenge.displayWord}-${index}`}
                    className={`flex w-24 flex-col items-center justify-between rounded-[22px] border-2 px-3 py-4 transition sm:w-28 ${slotStyle}`}
                  >
                    <SignHandSvg sign={signLetter} size={64} />
                    <span
                      aria-live="polite"
                      className="mt-3 font-mono text-xl font-extrabold text-slate-900"
                    >
                      {chosen ?? '—'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Indicación táctil */}
          <p className="mt-6 text-center font-mono text-sm font-extrabold tracking-[0.22em] text-kin sm:text-base">
            {roundState === 'correct'
              ? '¡Palabra correcta!'
              : roundState === 'wrong'
                ? 'Intenta de nuevo en orden'
                : 'Toca las letras en orden'}
          </p>

          {/* Teclado táctil de letras */}
          <div className="mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {currentChallenge.letterBank.map((letter) => (
              <button
                key={letter}
                type="button"
                disabled={roundState !== 'playing'}
                onClick={() => handleTapLetter(letter)}
                className="grid size-13 place-items-center rounded-2xl border-2 border-[#cfdbe9] bg-[#f4f7fc] text-lg font-extrabold text-slate-900 transition hover:-translate-y-0.5 hover:border-kin hover:bg-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kin sm:size-14"
              >
                {letter}
              </button>
            ))}
          </div>

          {typedLetters.length > 0 && roundState === 'playing' ? (
            <div className="mt-5 flex justify-center">
              <button type="button" className={SECONDARY_BUTTON_CLASS} onClick={handleBackspace}>
                Borrar última letra
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
