import {
  useInstitutionManageTeachers,
} from '@/features/staff/presentation/hooks/useInstitutionManageTeachers'
import { DEFAULT_SCHOOL_CODE } from '@/features/staff/domain/entities/staffRecord'
import { PageHeading } from '@/shared/ui/PageHeading'
import { Pill } from '@/shared/ui/Pill'
import {
  CARD_CLASS,
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/shared/ui/styles'

/**
 * Vista para vincular o crear profesores en una institución (/institution/manage-teachers).
 */
export default function InstitutionManageTeachersPage() {
  const {
    actionMode,
    changeActionMode,
    statusMessage,
    activeSchool,
    handleLinkTeacher,
    handleCreateTeacher,
  } = useInstitutionManageTeachers()

  return (
    <>
      <PageHeading label="INSTITUCIÓN · DEMOSTRACIÓN" title="Crear/Vincular Profesor">
        Datos de ejemplo. Los cambios de esta vista no modifican registros reales.
      </PageHeading>

      {activeSchool?.active ? (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <strong>{activeSchool.name}</strong>
            <Pill>Código: {DEFAULT_SCHOOL_CODE}</Pill>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              className={actionMode === 'link' ? PRIMARY_BUTTON_CLASS : SECONDARY_BUTTON_CLASS}
              aria-pressed={actionMode === 'link'}
              onClick={() => changeActionMode('link')}
            >
              Vincular profesor
            </button>
            <button
              className={actionMode === 'create' ? PRIMARY_BUTTON_CLASS : SECONDARY_BUTTON_CLASS}
              aria-pressed={actionMode === 'create'}
              onClick={() => changeActionMode('create')}
            >
              Crear profesor
            </button>
          </div>

          {actionMode === 'link' ? (
            <form
              className={`${CARD_CLASS} my-4 flex flex-wrap items-end gap-3 p-4`}
              onSubmit={handleLinkTeacher}
            >
              <label className="grid min-w-0 flex-1 gap-1 text-sm font-bold">
                Vincular profesor por código único
                <input className={INPUT_CLASS} name="code" required placeholder="KIN-P672B" />
                <span className="font-normal text-slate-600">Código de ejemplo: KIN-P672B</span>
              </label>
              <button className={PRIMARY_BUTTON_CLASS}>Vincular</button>
            </form>
          ) : (
            <form
              className={`${CARD_CLASS} my-4 grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end`}
              onSubmit={handleCreateTeacher}
            >
              <label className="grid gap-1 text-sm font-bold">
                Nombre
                <input className={INPUT_CLASS} name="name" maxLength={90} required />
              </label>
              <button className={PRIMARY_BUTTON_CLASS}>Guardar en la demo</button>
            </form>
          )}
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
