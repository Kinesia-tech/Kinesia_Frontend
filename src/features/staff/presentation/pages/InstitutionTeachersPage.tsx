import { useInstitutionTeachers } from '@/features/staff/presentation/hooks/useInstitutionTeachers'
import { DEFAULT_SCHOOL_CODE } from '@/features/staff/domain/entities/staffRecord'
import { StaffRecordsTable } from '@/features/staff/presentation/components/StaffRecordsTable'
import { PageHeading } from '@/shared/ui/PageHeading'
import { Pill } from '@/shared/ui/Pill'
import { CARD_CLASS } from '@/shared/ui/styles'

/**
 * Listado de profesores vinculados a la institución (/institution/teachers).
 */
export default function InstitutionTeachersPage() {
  const {
    teachersWithCourses,
    toggleRecordStatus,
    statusMessage,
    setStatusMessage,
    activeSchool,
    schoolTeachers,
  } = useInstitutionTeachers()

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
            {teachersWithCourses.map(({ teacher, courses }) => (
              <article key={teacher.code} className={`${CARD_CLASS} p-4`}>
                <h2 className="font-extrabold">Cursos de {teacher.name}</h2>
                {courses.length > 0 ? (
                  <ul className="mt-2 space-y-1 text-sm text-slate-600">
                    {courses.map((item) => (
                      <li key={item.code}>
                        {item.name} · {item.code}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-600">Sin cursos asignados.</p>
                )}
              </article>
            ))}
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
