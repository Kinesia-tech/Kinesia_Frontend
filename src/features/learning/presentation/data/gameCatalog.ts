/**
 * Configura los títulos, descripciones y estilos de las tarjetas de juegos.
 * Es información de presentación; los retos jugables se definen por separado en el dominio.
 */

import type { IconName } from '@/shared/ui/types'
import type { GameId } from '@/features/learning/domain/entities/game'

export type GameAccent = 'blue' | 'teal' | 'rust' | 'indigo'

export interface GameInfo {
  readonly id: GameId
  readonly type: string
  readonly name: string
  readonly description: string
  readonly footerLabel: string
  readonly icon: IconName
  readonly accent: GameAccent
}

export const KINESIA_GAMES: readonly GameInfo[] = [
  {
    id: 'memory',
    type: 'Memoria visual',
    name: 'Memoria LSC',
    description: 'Empareja cartas de señas con sus letras en un tablero de 2 minutos.',
    footerLabel: 'Parejas · 2 min',
    icon: 'puzzle',
    accent: 'blue',
  },
  {
    id: 'choice',
    type: 'Receptivo',
    name: 'Adivina la seña',
    description: 'Identifica 8 señas colombianas con pistas opcionales de Kino.',
    footerLabel: 'Con Kino · 3 min',
    icon: 'quiz',
    accent: 'teal',
  },
  {
    id: 'spelling',
    type: 'Dactilología · demo',
    name: 'Deletreo rápido',
    description: 'Lee secuencias de dactilología LSC y arma palabras cotidianas.',
    footerLabel: 'Palabras · 2 min',
    icon: 'spelling',
    accent: 'rust',
  },
  {
    id: 'camera',
    type: 'Producción · cámara',
    name: 'Imita el modelo',
    description: 'Usa la cámara como espejo para practicar la posición y el encuadre.',
    footerLabel: 'Cámara · 2 min',
    icon: 'camera',
    accent: 'indigo',
  },
]
