import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useProgress } from '@/application/state/progressContext'
import {
  KINESIA_GAMES,
  MEMORY_GAME_CARDS,
  SPELLING_WORDS,
  type MemoryCardItem,
} from '@/domain/entities/course'
import { PracticeFeedback } from '@/presentation/components/common/PracticeFeedback'
import { Icon } from '@/presentation/components/ui/Icon'
import { KinoIllustration } from '@/presentation/components/ui/KinoIllustration'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import {
  CARD_CLASS,
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

/**
 * Pantalla jugable para Parejas, Elige la correcta y Deletreo receptivo (/student/games/:gameId).
 */
export function GamePlayPage() {
  const { gameId } = useParams<{ gameId: string }>()
  const { recordActivity } = useProgress()

  if (gameId === 'camera') {
    return <Navigate to="/student/camera/K" replace />
  }

  const gameMeta = KINESIA_GAMES.find((item) => item.id === gameId) ?? KINESIA_GAMES[0]

  return (
    <GamePlayContent
      key={gameMeta.id}
      gameId={gameMeta.id}
      type={gameMeta.type}
      name={gameMeta.name}
      description={gameMeta.description}
      onComplete={(id, title) => recordActivity(`game:${id}`, title)}
    />
  )
}

interface GamePlayContentProps {
  gameId: string
  type: string
  name: string
  description: string
  onComplete: (id: string, title: string) => void
}

function GamePlayContent({ gameId, type, name, description, onComplete }: GamePlayContentProps) {
  const [boardOrder, setBoardOrder] = useState<readonly MemoryCardItem[]>(MEMORY_GAME_CARDS)
  const [openCards, setOpenCards] = useState<string[]>([])
  const [matchedPairs, setMatchedPairs] = useState<string[]>([])
  const [answerResult, setAnswerResult] = useState<boolean | null>(null)
  const [selectedOption, setSelectedOption] = useState('')
  const [spellingInput, setSpellingInput] = useState('')
  const [wordIndex, setWordIndex] = useState(0)
  const [sequenceStep, setSequenceStep] = useState(-1)

  const currentWord = SPELLING_WORDS[wordIndex]

  // Validación del par destapado en el juego de memoria
  useEffect(() => {
    if (openCards.length !== 2) {
      return
    }

    const first = MEMORY_GAME_CARDS.find((card) => card.id === openCards[0])
    const second = MEMORY_GAME_CARDS.find((card) => card.id === openCards[1])

    const timer = window.setTimeout(() => {
      if (first && first.pair === second?.pair) {
        setMatchedPairs((previous) => {
          if (previous.includes(first.pair)) {
            return previous
          }
          const updated = [...previous, first.pair]
          if (updated.length === 4) {
            onComplete(gameId, name)
          }
          return updated
        })
      }
      setOpenCards([])
    }, 700)

    return () => window.clearTimeout(timer)
  }, [openCards, gameId, name, onComplete])

  // Temporizador para avanzar letra por letra en el juego de deletreo
  useEffect(() => {
    if (sequenceStep < 0 || sequenceStep >= currentWord.length) {
      return
    }

    const timer = window.setTimeout(() => {
      setSequenceStep((step) => step + 1)
    }, 800)

    return () => window.clearTimeout(timer)
  }, [sequenceStep, currentWord])

  function checkAnswer(value: string, expected: string) {
    const passed = value.trim().toUpperCase() === expected
    setAnswerResult(passed)
    if (passed) {
      onComplete(gameId, name)
    }
  }

  return (
    <>
      <Link to="/student/games" viewTransition className={`${SECONDARY_BUTTON_CLASS} mb-5`}>
        ← Volver a juegos
      </Link>

      <PageHeading label={type} title={name}>
        {description}
      </PageHeading>

      {/* Juego 1: Parejas (memoria visual) */}
      {gameId === 'memory' ? (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <Pill tone="mint">{matchedPairs.length} de 4 parejas</Pill>
            <button
              className={SECONDARY_BUTTON_CLASS}
              onClick={() => {
                setOpenCards([])
                setMatchedPairs([])
                setBoardOrder([...MEMORY_GAME_CARDS].sort(() => Math.random() - 0.5))
              }}
            >
              Reiniciar tablero
            </button>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {boardOrder.map((entry, index) => {
              const solved = matchedPairs.includes(entry.pair)
              const shown = solved || openCards.includes(entry.id)

              return (
                <button
                  key={entry.id}
                  aria-label={
                    shown
                      ? `${entry.text}${solved ? ', pareja encontrada' : ''}`
                      : `Revelar tarjeta ${index + 1}`
                  }
                  aria-pressed={shown}
                  disabled={solved || openCards.length === 2}
                  className={`${CARD_CLASS} grid min-h-24 place-items-center p-2 text-sm font-extrabold ${
                    solved
                      ? 'border-teal-300 bg-teal-50 text-[#135b55]'
                      : shown
                        ? 'text-kin'
                        : '!border-kin !bg-kin !text-white'
                  }`}
                  onClick={() => {
                    if (!openCards.includes(entry.id)) {
                      setOpenCards((previous) => [...previous, entry.id])
                    }
                  }}
                >
                  {shown ? (
                    entry.hasArtwork ? (
                      <KinoIllustration className="w-16" />
                    ) : (
                      entry.text
                    )
                  ) : (
                    <Icon name="hand" size={25} />
                  )}
                </button>
              )
            })}
          </div>

          <PracticeFeedback
            mode={matchedPairs.length === 4 ? 'success' : 'wait'}
            text={
              matchedPairs.length === 4
                ? 'Encontraste todas las parejas.'
                : 'Revela dos tarjetas. La ilustración de Kino representa la K; las otras pistas son palabras escritas de ejemplo.'
            }
          />
        </>
      ) : null}

      {/* Juego 2: Elige la correcta */}
      {gameId === 'choice' ? (
        <div className="grid gap-4">
          <div className={`${CARD_CLASS} grid place-items-center gap-3 bg-blue-50 p-5`}>
            <KinoIllustration className="w-40" />
            <p className="text-sm font-extrabold">¿Qué letra ilustra Kino?</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(['A', 'K', 'M', 'S'] as const).map((option) => (
              <button
                key={option}
                aria-pressed={selectedOption === option}
                className={`${selectedOption === option ? PRIMARY_BUTTON_CLASS : SECONDARY_BUTTON_CLASS} min-h-14`}
                onClick={() => {
                  setSelectedOption(option)
                  checkAnswer(option, 'K')
                }}
              >
                {option}
              </button>
            ))}
          </div>

          {answerResult !== null ? (
            <PracticeFeedback
              mode={answerResult ? 'success' : 'try'}
              text={
                answerResult
                  ? 'La ilustración aportada de Kino corresponde a la letra K.'
                  : 'Vuelve a observar la ilustración y elige otra opción.'
              }
            />
          ) : null}
        </div>
      ) : null}

      {/* Juego 3: Deletreo receptivo */}
      {gameId === 'spelling' ? (
        <div className="grid gap-4">
          <div className={`${CARD_CLASS} grid min-h-56 place-items-center gap-3 p-5`}>
            <Pill>Secuencia de texto · demo</Pill>
            <span className="text-5xl font-extrabold text-kin" aria-live="polite">
              {sequenceStep >= 0 && sequenceStep < currentWord.length
                ? currentWord[sequenceStep]
                : '—'}
            </span>
            <button className={SECONDARY_BUTTON_CLASS} onClick={() => setSequenceStep(0)}>
              {sequenceStep >= 0 && sequenceStep < currentWord.length
                ? 'Repetir desde el inicio'
                : 'Reproducir secuencia'}
            </button>
          </div>

          <form
            className={`${CARD_CLASS} flex flex-wrap items-end gap-3 p-4`}
            onSubmit={(event) => {
              event.preventDefault()
              checkAnswer(spellingInput, currentWord)
            }}
          >
            <label className="grid min-w-0 flex-1 gap-1 text-sm font-bold">
              Escribe la palabra
              <input
                className={INPUT_CLASS}
                required
                autoComplete="off"
                value={spellingInput}
                onChange={(event) => setSpellingInput(event.target.value)}
              />
            </label>
            <button className={PRIMARY_BUTTON_CLASS}>Comprobar</button>
            <button
              type="button"
              className={SECONDARY_BUTTON_CLASS}
              onClick={() => {
                setWordIndex((previous) => (previous + 1) % SPELLING_WORDS.length)
                setSequenceStep(-1)
                setSpellingInput('')
                setAnswerResult(null)
              }}
            >
              Siguiente palabra
            </button>
          </form>

          {answerResult !== null ? (
            <PracticeFeedback
              mode={answerResult ? 'success' : 'try'}
              text={
                answerResult
                  ? 'Reconociste la secuencia visual.'
                  : 'Reproduce la secuencia otra vez y revisa el orden de las letras.'
              }
            />
          ) : null}
        </div>
      ) : null}
    </>
  )
}
