/**
 * Entidades y catálogos de aprendizaje (cursos, abecedario LSC y juegos).
 */

export type BadgeTone = 'blue' | 'mint' | 'amber'

export type CourseLevel = 'Principiante' | 'Intermedio' | 'Avanzado'

export type CourseCategory = 'Saludos' | 'Alfabeto' | 'Familia'

export type IconName =
  | 'arrow'
  | 'book'
  | 'camera'
  | 'check'
  | 'chevron'
  | 'close'
  | 'community'
  | 'eye'
  | 'gamepad'
  | 'graduation'
  | 'hand'
  | 'home'
  | 'info'
  | 'lightbulb'
  | 'lock'
  | 'play'
  | 'puzzle'
  | 'quiz'
  | 'refresh'
  | 'search'
  | 'spark'
  | 'spelling'
  | 'target'
  | 'user'

export interface Course {
  readonly id: string
  readonly name: string
  readonly level: CourseLevel
  readonly category: CourseCategory
  readonly icon: IconName
  readonly lessons: readonly string[]
  readonly tone: BadgeTone
}

export interface ActivityEntry {
  readonly key: string
  readonly title: string
  readonly date: string
}

export type GameId = 'memory' | 'choice' | 'spelling' | 'camera'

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

export type SignKey =
  | 'A'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'S'
  | 'U'
  | 'V'
  | 'Hola'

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

export const KINESIA_COURSES: readonly Course[] = [
  {
    id: 'saludos',
    name: 'Primeros saludos',
    level: 'Principiante',
    category: 'Saludos',
    icon: 'hand',
    lessons: ['Bienvenida a la LSC', 'Comunicación visual', 'Práctica de encuadre'],
    tone: 'blue',
  },
  {
    id: 'alfabeto',
    name: 'Manos al alfabeto',
    level: 'Principiante',
    category: 'Alfabeto',
    icon: 'book',
    lessons: ['Explora el abecedario', 'Identifica la letra K', 'Deletreo visual'],
    tone: 'mint',
  },
  {
    id: 'familia',
    name: 'Mi familia',
    level: 'Intermedio',
    category: 'Familia',
    icon: 'community',
    lessons: ['Contexto y vocabulario', 'Memoria visual', 'Turnos de conversación'],
    tone: 'amber',
  },
  {
    id: 'conversacion',
    name: 'Conversaciones cotidianas',
    level: 'Avanzado',
    category: 'Saludos',
    icon: 'eye',
    lessons: ['Observa la expresión', 'Practica la claridad', 'Reflexiona sobre tu práctica'],
    tone: 'blue',
  },
]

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

/** 6 parejas (12 tarjetas) para el tablero 4x3 de Memoria LSC */
export const MEMORY_GAME_CARDS: readonly MemoryCardItem[] = [
  { id: 'h-sign', pair: 'H', cardType: 'sign', label: 'Seña H' },
  { id: 'h-label', pair: 'H', cardType: 'label', label: 'H' },
  { id: 'j-sign', pair: 'J', cardType: 'sign', label: 'Seña J' },
  { id: 'j-label', pair: 'J', cardType: 'label', label: 'J' },
  { id: 'k-sign', pair: 'K', cardType: 'sign', label: 'Seña K' },
  { id: 'k-label', pair: 'K', cardType: 'label', label: 'K' },
  { id: 'l-sign', pair: 'L', cardType: 'sign', label: 'Seña L' },
  { id: 'l-label', pair: 'L', cardType: 'label', label: 'L' },
  { id: 'v-sign', pair: 'V', cardType: 'sign', label: 'Seña V' },
  { id: 'v-label', pair: 'V', cardType: 'label', label: 'V' },
  { id: 'hola-sign', pair: 'Hola', cardType: 'sign', label: 'Seña Hola' },
  { id: 'hola-label', pair: 'Hola', cardType: 'label', label: 'Hola' },
]

/** 8 preguntas con pista opcional de Kino para Adivina la seña */
export const GUESS_SIGN_QUESTIONS: readonly GuessSignQuestion[] = [
  {
    id: 'q1',
    answer: 'Hola',
    options: ['N', 'Hola', 'U', 'A'],
    hint: 'Mano abierta con los dedos arriba y un pequeño movimiento lateral para saludar.',
  },
  {
    id: 'q2',
    answer: 'K',
    options: ['K', 'V', 'L', 'H'],
    hint: 'Índice y medio abiertos hacia arriba con el pulgar apoyado entre los dos.',
  },
  {
    id: 'q3',
    answer: 'L',
    options: ['I', 'O', 'L', 'A'],
    hint: 'El índice apunta hacia arriba y el pulgar hacia un lado formando una esquina recta.',
  },
  {
    id: 'q4',
    answer: 'J',
    options: ['I', 'J', 'S', 'U'],
    hint: 'Se levanta el meñique y se dibuja un pequeño trazo curvo en el aire.',
  },
  {
    id: 'q5',
    answer: 'O',
    options: ['A', 'S', 'O', 'N'],
    hint: 'Todos los dedos se juntan con el pulgar dibujando un círculo cerrado.',
  },
  {
    id: 'q6',
    answer: 'V',
    options: ['U', 'V', 'K', 'H'],
    hint: 'Índice y medio extendidos y separados, sin el pulgar en medio.',
  },
  {
    id: 'q7',
    answer: 'H',
    options: ['H', 'N', 'M', 'L'],
    hint: 'Índice y medio extendidos juntos apuntando de forma horizontal.',
  },
  {
    id: 'q8',
    answer: 'N',
    options: ['M', 'A', 'N', 'S'],
    hint: 'Puño cerrado con dos dedos doblados sobre el pulgar.',
  },
]

/** 5 palabras en señas con banco de letras táctil para Deletreo rápido */
export const SPELLING_CHALLENGES: readonly SpellingChallenge[] = [
  {
    word: ['K', 'I', 'N', 'O'],
    displayWord: 'KINO',
    letterBank: ['A', 'F', 'I', 'J', 'K', 'N', 'O', 'U', 'W', 'X'],
  },
  {
    word: ['H', 'O', 'L', 'A'],
    displayWord: 'HOLA',
    letterBank: ['A', 'E', 'H', 'K', 'L', 'M', 'O', 'S', 'U', 'V'],
  },
  {
    word: ['S', 'O', 'L'],
    displayWord: 'SOL',
    letterBank: ['A', 'H', 'I', 'L', 'N', 'O', 'S', 'U', 'V'],
  },
  {
    word: ['M', 'A', 'N', 'O'],
    displayWord: 'MANO',
    letterBank: ['A', 'I', 'J', 'K', 'M', 'N', 'O', 'S', 'U', 'V'],
  },
  {
    word: ['L', 'U', 'N', 'A'],
    displayWord: 'LUNA',
    letterBank: ['A', 'H', 'I', 'L', 'M', 'N', 'O', 'S', 'U', 'V'],
  },
]
