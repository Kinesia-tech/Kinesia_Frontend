/**
 * Describe los datos y categorías de un curso sin elegir colores, componentes o rutas.
 * readonly evita modificaciones directas de estas propiedades durante la comprobación de TypeScript.
 */

export type CourseLevel = 'Principiante' | 'Intermedio' | 'Avanzado'

export type CourseCategory = 'Saludos' | 'Alfabeto' | 'Familia'

export interface Course {
  readonly id: string
  readonly name: string
  readonly level: CourseLevel
  readonly category: CourseCategory
  readonly lessons: readonly string[]
}
