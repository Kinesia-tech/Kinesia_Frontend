import { useState, type FormEvent } from 'react'
import { useStaff } from '@/application/state/staffContext'
import { DEFAULT_TEACHER_CODE } from '@/domain/entities/staffRecord'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import {
  CARD_CLASS,
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

/**
 * Vista de salas y cursos del Profesor (/teacher/courses).
 */
export function TeacherCoursesPage() {
  const { records, createRecord } = useStaff()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')

  const teacherCourses = records.filter(
    (record) => record.kind === 'Curso' && record.teacher === DEFAULT_TEACHER_CODE,
  )

  function handleCreateCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '')

    const result = createRecord({
      name,
      kind: 'Curso',
      teacher: DEFAULT_TEACHER_CODE,
    })

    setStatusMessage(result.message)
    if (result.ok) {
      setShowCreateForm(false)
      event.currentTarget.reset()
    }
  }

  return (
    <>
      <PageHeading label="PROFESOR · DEMOSTRACIÓN" title="Mis Salas/Cursos">
        Datos de ejemplo. Los cambios de esta vista no modifican registros reales.
      </PageHeading>

      <button className={PRIMARY_BUTTON_CLASS} onClick={() => setShowCreateForm((open) => !open)}>
        {showCreateForm ? 'Cerrar formulario' : '+ Crear nueva sala / curso'}
      </button>

      {showCreateForm ? (
        <form
          className={`${CARD_CLASS} my-4 grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end`}
          onSubmit={handleCreateCourse}
        >
          <label className="grid gap-1 text-sm font-bold">
            Nombre
            <input className={INPUT_CLASS} name="name" maxLength={90} required />
          </label>
          <button className={PRIMARY_BUTTON_CLASS}>Guardar en la demo</button>
        </form>
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {teacherCourses.map((course) => (
          <article className={`${CARD_CLASS} p-5`} key={course.code}>
            <Pill>{course.code}</Pill>
            <h2 className="mt-2 text-lg font-extrabold">{course.name}</h2>
            <p className="mt-2 text-sm text-slate-600">
              {course.students?.length ?? 0} estudiantes · {course.active ? 'Activa' : 'Suspendida'}
            </p>
          </article>
        ))}
      </div>

      {teacherCourses.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600">Todavía no hay salas para este profesor.</p>
      ) : null}

      {statusMessage ? (
        <p role="status" className="mt-4 text-sm font-bold text-kin">
          {statusMessage}
        </p>
      ) : null}
    </>
  )
}
