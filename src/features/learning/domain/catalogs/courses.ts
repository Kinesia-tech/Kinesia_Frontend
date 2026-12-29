/**
 * Catálogo de contenido del prototipo: describe cursos y lecciones.
 * Sus colores e iconos se añaden en presentation/data/courseCatalog, para mantener esta capa independiente de la UI.
 */

import type { Course } from '@/features/learning/domain/entities/course'

export const KINESIA_COURSES: readonly Course[] = [
  {
    id: 'saludos',
    name: 'Primeros saludos',
    level: 'Principiante',
    category: 'Saludos',
    lessons: ['Bienvenida a la LSC', 'Comunicación visual', 'Práctica de encuadre'],
  },
  {
    id: 'alfabeto',
    name: 'Manos al alfabeto',
    level: 'Principiante',
    category: 'Alfabeto',
    lessons: ['Explora el abecedario', 'Identifica la letra K', 'Deletreo visual'],
  },
  {
    id: 'familia',
    name: 'Mi familia',
    level: 'Intermedio',
    category: 'Familia',
    lessons: ['Contexto y vocabulario', 'Memoria visual', 'Turnos de conversación'],
  },
  {
    id: 'conversacion',
    name: 'Conversaciones cotidianas',
    level: 'Avanzado',
    category: 'Saludos',
    lessons: ['Observa la expresión', 'Practica la claridad', 'Reflexiona sobre tu práctica'],
  },
]
