import { useState } from 'react'
import { useStaff } from '@/application/state/staffContext'
import { DEFAULT_SCHOOL_CODE } from '@/domain/entities/staffRecord'
import { StaffRecordsTable } from '@/presentation/components/common/StaffRecordsTable'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import { CARD_CLASS } from '@/presentation/components/ui/styles'

/**
 * Listado de profesores vinculados a la institución (/institution/teachers).
 */
export function InstitutionTeachersPage() {
  const { records, toggleRecordStatus } = useStaff()
  const [statusMessage, setStatusMessage] = useState('')

  const activeSchool = records.find((row) => row.code === DEFAULT_SCHOOL_CODE)
  const schoolTeachers = records.filter(
    (row) => row.kind === 'Profesor' && row.school === DEFAULT_SCHOOL_CODE,
  )

  return (
    <>
      <PageHeading label="INSTITUCIÓN · DEMOSTRACIÓN" title="Profesores">
        Datos de ejemplo. Los cambios de esta vista no modifican registros reales.
      </PageHeading>

      {activeSchool?.active ? (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <strong>{activeSchool.name}</strong>
            <Pill>Código: {DEFAULT_SCHOOL_CODE}</Pill>
          </div>

          <StaffRecordsTable
            rows={schoolTeachers}
            onToggle={(row) => setStatusMessage(toggleRecordStatus(row.code))}
          />

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {schoolTeachers.map((teacher) => {
              const teacherCourses = records.filter(
                (item) => item.kind === 'Curso' && item.teacher === teacher.code,
              )

              return (
                <article key={teacher.code} className={`${CARD_CLASS} p-4`}>
                  <h2 className="font-extrabold">Cursos de {teacher.name}</h2>
                  {teacherCourses.length > 0 ? (
                    <ul className="mt-2 space-y-1 text-sm text-slate-600">
                      {teacherCourses.map((item) => (
                        <li key={item.code}>
                          {item.name} · {item.code}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-slate-600">Sin cursos asignados.</p>
                  )}
                </article>
              )
            })}
          </div>
        </>
      ) : (
        <p className={`${CARD_CLASS} p-5 text-sm`}>
          La institución de ejemplo ya no está activa.
        </p>
      )}

      {statusMessage ? (
        <p role="status" className="mt-4 text-sm font-bold text-kin">
          {statusMessage}
        </p>
      ) : null}
    </>
  )
}
