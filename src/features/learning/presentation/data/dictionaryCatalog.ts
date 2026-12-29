import type { SignKey } from '@/features/learning/domain/entities/sign'

/** Abecedario de la Lengua de Señas Colombiana (27 letras, incluida la Ñ) */
export const LSC_ALPHABET: readonly string[] = Array.from('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ')

export type DictionaryFilter = 'Todas' | 'Vocales' | 'Abecedario' | 'Saludos'

export interface DictionaryEntry {
  readonly id: string
  readonly title: string
  readonly displaySymbol: string
  readonly category: 'Vocales' | 'Abecedario' | 'Saludos'
  readonly description: string
  readonly signArt?: SignKey
}

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U'])

const ILLUSTRATED_SIGNS = new Set<SignKey>([
  'A',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'S',
  'U',
  'V',
  'Hola',
])

const GREETING_ENTRIES: readonly DictionaryEntry[] = [
  {
    id: 'Hola',
    title: 'Hola',
    displaySymbol: 'Hola',
    category: 'Saludos',
    description: 'Mano abierta con movimiento lateral suave.',
    signArt: 'Hola',
  },
  {
    id: 'Gracias',
    title: 'Gracias',
    displaySymbol: 'Gracias',
    category: 'Saludos',
    description: 'Mano desde el mentón hacia adelante.',
  },
  {
    id: 'Por favor',
    title: 'Por favor',
    displaySymbol: 'Por favor',
    category: 'Saludos',
    description: 'Movimiento circular suave sobre el pecho.',
  },
  {
    id: 'Buenos días',
    title: 'Buenos días',
    displaySymbol: 'Buenos días',
    category: 'Saludos',
    description: 'Saludo matutino en Lengua de Señas Colombiana.',
  },
  {
    id: 'Adiós',
    title: 'Adiós',
    displaySymbol: 'Adiós',
    category: 'Saludos',
    description: 'Despedida agitando la mano abierta.',
  },
]

/** Catálogo del Diccionario LSC: 27 letras (vocales + consonantes) y saludos cotidianos */
export const LSC_DICTIONARY_ENTRIES: readonly DictionaryEntry[] = [
  ...LSC_ALPHABET.map((letter): DictionaryEntry => {
    const isVowel = VOWELS.has(letter)
    const signArt = ILLUSTRATED_SIGNS.has(letter as SignKey) ? (letter as SignKey) : undefined
    return {
      id: letter,
      title: `Letra ${letter}`,
      displaySymbol: letter,
      category: isVowel ? 'Vocales' : 'Abecedario',
      description:
        letter === 'K'
          ? 'Ilustración oficial de Kino'
          : signArt
            ? 'Referencia ilustrada disponible'
            : 'Referencia visual pendiente',
      signArt,
    }
  }),
  ...GREETING_ENTRIES,
]
