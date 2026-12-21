/**
 * Define la estructura de las tarjetas y retos para los juegos.
 * No depende de React: un reto se puede consultar o evaluar sin montar su interfaz.
 */

import type { SignKey } from '@/features/learning/domain/entities/sign'

export type GameId = 'memory' | 'choice' | 'spelling' | 'camera'

export interface MemoryCardItem {
  readonly id: string
  readonly pair: SignKey
  readonly cardType: 'sign' | 'label'
  readonly label: string
}

export interface GuessSignQuestion {
  readonly id: string
  readonly answer: SignKey
  readonly options: readonly SignKey[]
  readonly hint: string
}

export interface SpellingChallenge {
  readonly word: readonly SignKey[]
  readonly displayWord: string
  readonly letterBank: readonly string[]
}
