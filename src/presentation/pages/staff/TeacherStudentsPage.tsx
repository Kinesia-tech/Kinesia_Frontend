import { useState, type FormEvent } from 'react'
import { useStaff } from '@/application/state/staffContext'
import { DEFAULT_TEACHER_CODE } from '@/domain/entities/staffRecord'
import { StaffRecordsTable } from '@/presentation/components/common/StaffRecordsTable'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import {
  CARD_CLASS,
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

/**
 * Vista de estudiantes por sala del Profesor (/teacher/students).
 */
export function TeacherStudentsPage() {
  const { records, linkStudentToCourse } = useStaff()
  const [selectedCourseCode, setSelectedCourseCode] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  const teacherCourses = records.filter(
    (record) => record.kind === 'Curso' && record.teacher === DEFAULT_TEACHER_CODE,
  )
  const visibleCourse =
    teacherCourses.find((course) => course.code === selectedCourseCode) ?? teacherCourses[0]

  const roster = records.filter(
    (record) => record.kind === 'Estudiante' && visibleCourse?.students?.includes(record.code),
  )

  const sampleStudentCode =
    records.find(
      (item) =>
        item.kind === 'Estudiante' &&
        item.active &&
        !visibleCourse?.students?.includes(item.code),
    )?.code ?? 'KIN-XXXX'

  function handleLinkStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!visibleCourse) {
      return
    }
    const formData = new FormData(event.currentTarget)
    const code = String(formData.get('code') ?? '')

    const result = linkStudentToCourse(code, visibleCourse.code)
    setStatusMessage(result.message)
    if (result.ok) {
      event.currentTarget.reset()
    }
  }

  return (
    <>
      <PageHeading label="PROFESOR · DEMOSTRACIÓN" title="Estudiantes">
        Datos de ejemplo. Los cambios de esta vista no modifican registros reales.
      </PageHeading>

      {visibleCourse ? (
        <>
          <label className="grid max-w-md gap-1 text-sm font-bold">
            Selecciona una sala
            <select
              className={INPUT_CLASS}
              value={visibleCourse.code}
              onChange={(event) => {
                setSelectedCourseCode(event.target.value)
                setStatusMessage('')
              }}
            >
              {teacherCourses.map((course) => (
                <option key={course.code} value={course.code}>
                  {course.name} · {course.code}
                </option>
              ))}
            </select>
          </label>

          {visibleCourse.active ? (
            <form
              className={`${CARD_CLASS} my-4 flex flex-wrap items-end gap-3 p-4`}
              onSubmit={handleLinkStudent}
            >
              <label className="grid min-w-0 flex-1 gap-1 text-sm font-bold">
                Agregar estudiante por código único
                <input className={INPUT_CLASS} name="code" required placeholder={sampleStudentCode} />
                <span className="font-normal text-slate-600">
                  Código de ejemplo: {sampleStudentCode}
                </span>
              </label>
              <button className={PRIMARY_BUTTON_CLASS}>Vincular</button>
            </form>
          ) : (
            <p className="my-3 text-sm text-slate-600">
              La sala suspendida no admite nuevas inscripciones.
            </p>
          )}

          <StaffRecordsTable rows={roster} roster />
        </>
      ) : (
        <p className={`${CARD_CLASS} p-5 text-sm`}>Crea una sala antes de vincular estudiantes.</p>
      )}

      {statusMessage ? (
        <p role="status" className="mt-4 text-sm font-bold text-kin">
          {statusMessage}
        </p>
      ) : null}
    </>
  )
}
