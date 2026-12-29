import { KINESIA_COURSES as courses } from '@/features/learning/domain/catalogs/courses'
import type { Course } from '@/features/learning/domain/entities/course'
import type { BadgeTone, IconName } from '@/shared/ui/types'

export interface CoursePresentation extends Course {
  icon: IconName
  tone: BadgeTone
}

const COURSE_STYLES: Record<string, { icon: IconName; tone: BadgeTone }> = {
  saludos: { icon: 'hand', tone: 'blue' },
  alfabeto: { icon: 'book', tone: 'mint' },
  familia: { icon: 'community', tone: 'amber' },
  conversacion: { icon: 'eye', tone: 'blue' },
}

// Los colores e iconos pertenecen a la vista, no a las reglas de aprendizaje.
export const KINESIA_COURSES: readonly CoursePresentation[] = courses.map((course) => ({
  ...course,
  ...(COURSE_STYLES[course.id] ?? { icon: 'book', tone: 'blue' }),
}))
