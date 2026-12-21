/**
 * Entidades para la gestión de roles de staff (Profesor, Institución y Administrador global).
 */

export type StaffRecordKind = 'Institución' | 'Profesor' | 'Estudiante' | 'Curso'

export interface StaffRecord {
  code: string
  name: string
  kind: StaffRecordKind
  active: boolean
  progress?: number
  accuracy?: number
  lastPractice?: number
  school?: string
  teacher?: string
  students?: string[]
}

export const DEFAULT_SCHOOL_CODE = 'COL-3812'
export const DEFAULT_TEACHER_CODE = 'KIN-P284A'

/** Registros semilla para el modo demostración de paneles de gestión */
export const INITIAL_STAFF_RECORDS: readonly StaffRecord[] = [
  { code: DEFAULT_SCHOOL_CODE, name: 'Colegio Horizonte', kind: 'Institución', active: true },
  { code: 'COL-5816', name: 'Instituto del Río', kind: 'Institución', active: true },
  {
    code: DEFAULT_TEACHER_CODE,
    name: 'Mariana Torres',
    kind: 'Profesor',
    active: true,
    school: DEFAULT_SCHOOL_CODE,
  },
  { code: 'KIN-P672B', name: 'Mateo Lozano', kind: 'Profesor', active: true },
  {
    code: 'KIN-8492A',
    name: 'Alex Rivera',
    kind: 'Estudiante',
    active: true,
    progress: 35,
    accuracy: 86,
    lastPractice: 1,
  },
  {
    code: 'KIN-7413B',
    name: 'Sara Gómez',
    kind: 'Estudiante',
    active: true,
    progress: 75,
    accuracy: 92,
    lastPractice: 2,
  },
  {
    code: 'KIN-2318E',
    name: 'Julián Pérez',
    kind: 'Estudiante',
    active: true,
    progress: 20,
    accuracy: 76,
    lastPractice: 5,
  },
  {
    code: 'LSC-3101',
    name: 'Saludos y primeros encuentros',
    kind: 'Curso',
    active: true,
    teacher: DEFAULT_TEACHER_CODE,
    students: ['KIN-8492A', 'KIN-7413B'],
  },
  {
    code: 'LSC-3102',
    name: 'Abecedario y dactilología',
    kind: 'Curso',
    active: true,
    teacher: DEFAULT_TEACHER_CODE,
    students: ['KIN-2318E'],
  },
]
