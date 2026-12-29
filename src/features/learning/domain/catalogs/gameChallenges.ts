/**
 * Retos y preguntas usados como datos de entrada por los juegos.
 * Separarlos de los hooks permite cambiar contenido sin modificar el control de turnos o temporizadores.
 */

import type {
  MemoryCardItem,
  GuessSignQuestion,
  SpellingChallenge,
} from '@/features/learning/domain/entities/game'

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
