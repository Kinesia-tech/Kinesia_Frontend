import { useState } from 'react'
import { Icon } from '@/presentation/components/ui/Icon'

export type KinoMood = 'kino' | 'anima' | 'celebra'

interface KinoIllustrationProps {
  mood?: KinoMood
  className?: string
  eager?: boolean
}

const ARTWORK_DIMENSIONS: Record<KinoMood, readonly [number, number]> = {
  kino: [674, 596],
  anima: [732, 612],
  celebra: [661, 640],
}

const ARTWORK_ALT_TEXT: Record<KinoMood, string> = {
  kino: 'Kino, oso de anteojos con bufanda azul y turquesa',
  anima: 'Kino abre las manos para acompañarte',
  celebra: 'Kino celebra con una medalla',
}

/**
 * Ilustración de Kino (mascota guía de KINESIA) con alternativa accesible si falla la imagen.
 */
export function KinoIllustration({
  mood = 'kino',
  className = '',
  eager = false,
}: KinoIllustrationProps) {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <span
        role="img"
        aria-label="Ilustración de Kino no disponible"
        className={`grid place-items-center rounded-2xl bg-blue-50 p-5 text-kin ${className}`}
      >
        <Icon name="hand" size={44} />
      </span>
    )
  }

  const [width, height] = ARTWORK_DIMENSIONS[mood]

  return (
    <img
      src={`/kinesia/${mood}.webp`}
      alt={ARTWORK_ALT_TEXT[mood]}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setHasError(true)}
      className={className}
    />
  )
}
