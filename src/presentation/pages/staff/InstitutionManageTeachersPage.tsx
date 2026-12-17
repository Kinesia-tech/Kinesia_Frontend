import { useState, type FormEvent } from 'react'
import { useStaff } from '@/application/state/staffContext'
import { DEFAULT_SCHOOL_CODE } from '@/domain/entities/staffRecord'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import {
  CARD_CLASS,
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

/**
 * Vista para vincular o crear profesores en una institución (/institution/manage-teachers).
 */
export function InstitutionManageTeachersPage() {
  const { records, createRecord, linkTeacherToSchool } = useStaff()
  const [actionMode, setActionMode] = useState<'link' | 'create'>('link')
  const [statusMessage, setStatusMessage] = useState('')

  const activeSchool = records.find((row) => row.code === DEFAULT_SCHOOL_CODE)

  function handleLinkTeacher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = String(new FormData(event.currentTarget).get('code') ?? '')
    const result = linkTeacherToSchool(code, DEFAULT_SCHOOL_CODE)
    setStatusMessage(result.message)
    if (result.ok) {
      event.currentTarget.reset()
    }
  }

  function handleCreateTeacher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name') ?? '')
    const result = createRecord({
      name,
      kind: 'Profesor',
      school: DEFAULT_SCHOOL_CODE,
    })
    setStatusMessage(result.message)
    if (result.ok) {
      event.currentTarget.reset()
    }
  }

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
              onClick={() => {
                setActionMode('link')
                setStatusMessage('')
              }}
            >
              Vincular profesor
            </button>
            <button
              className={actionMode === 'create' ? PRIMARY_BUTTON_CLASS : SECONDARY_BUTTON_CLASS}
              aria-pressed={actionMode === 'create'}
              onClick={() => {
                setActionMode('create')
                setStatusMessage('')
              }}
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
