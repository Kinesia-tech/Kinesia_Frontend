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
  | 'community'
  | 'eye'
  | 'hand'
  | 'info'
  | 'lock'
  | 'play'
  | 'refresh'
  | 'search'
  | 'spark'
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

export interface GameInfo {
  readonly id: GameId
  readonly type: string
  readonly name: string
  readonly description: string
}

export interface MemoryCardItem {
  readonly id: string
  readonly pair: string
  readonly text: string
  readonly hasArtwork?: boolean
}

/** Abecedario de la Lengua de Señas Colombiana (27 letras, incluida la Ñ) */
export const LSC_ALPHABET: readonly string[] = Array.from('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ')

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
    name: 'Parejas',
    description: 'Encuentra las parejas y relaciona cada pista con su letra.',
  },
  {
    id: 'choice',
    type: 'Receptivo',
    name: 'Elige la correcta',
    description: 'Observa la ilustración de Kino y elige entre cuatro opciones.',
  },
  {
    id: 'spelling',
    type: 'Dactilología · demo',
    name: 'Deletreo receptivo',
    description: 'Observa una secuencia de letras de ejemplo y escribe la palabra.',
  },
  {
    id: 'camera',
    type: 'Producción · cámara',
    name: 'Imita el modelo',
    description: 'Usa la cámara como espejo para practicar la posición y el encuadre.',
  },
]

export const MEMORY_GAME_CARDS: readonly MemoryCardItem[] = [
  { id: 'k1', pair: 'K', text: 'Kino', hasArtwork: true },
  { id: 'a1', pair: 'A', text: 'Abeja' },
  { id: 'm2', pair: 'M', text: 'M' },
  { id: 's1', pair: 'S', text: 'Sol' },
  { id: 'a2', pair: 'A', text: 'A' },
  { id: 'k2', pair: 'K', text: 'K' },
  { id: 's2', pair: 'S', text: 'S' },
  { id: 'm1', pair: 'M', text: 'Mano' },
]

export const SPELLING_WORDS = ['KINO', 'MANO', 'SOL'] as const
