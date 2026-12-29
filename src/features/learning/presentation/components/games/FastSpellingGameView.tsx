import { useFastSpellingGame } from '@/features/learning/presentation/hooks/useFastSpellingGame'
import { PracticeFeedback } from '@/shared/ui/PracticeFeedback'
import { GameArenaHeader } from '@/features/learning/presentation/components/games/GameArenaHeader'
import { SignHandSvg } from '@/features/learning/presentation/components/SignHandSvg'
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'

interface FastSpellingGameViewProps {
  onComplete: () => void
}

/**
 * Juego Deletreo rápido: muestra la palabra en señas y un teclado táctil para tocar las letras en orden.
 */
export function FastSpellingGameView({ onComplete }: FastSpellingGameViewProps) {
  const {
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
  } = useFastSpellingGame({ onComplete })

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
