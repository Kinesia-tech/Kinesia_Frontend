import { useTeacherStudents } from '@/features/staff/presentation/hooks/useTeacherStudents'
import { StaffRecordsTable } from '@/features/staff/presentation/components/StaffRecordsTable'
import { PageHeading } from '@/shared/ui/PageHeading'
import { CARD_CLASS, INPUT_CLASS, PRIMARY_BUTTON_CLASS } from '@/shared/ui/styles'

/**
 * Vista de estudiantes por sala del Profesor (/teacher/students).
 */
export default function TeacherStudentsPage() {
  const {
    setSelectedCourseCode,
    statusMessage,
    setStatusMessage,
    teacherCourses,
    visibleCourse,
    roster,
    sampleStudentCode,
    handleLinkStudent,
  } = useTeacherStudents()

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
