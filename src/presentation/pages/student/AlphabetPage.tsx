import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useProgress } from '@/application/state/progressContext'
import {
  LSC_DICTIONARY_ENTRIES,
  type DictionaryEntry,
  type DictionaryFilter,
} from '@/domain/entities/course'
import { Icon } from '@/presentation/components/ui/Icon'
import { KinoIllustration } from '@/presentation/components/ui/KinoIllustration'
import { Pill } from '@/presentation/components/ui/Pill'
import { SignHandSvg } from '@/presentation/components/ui/SignHandSvg'
import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

const FILTER_TABS: readonly DictionaryFilter[] = ['Todas', 'Vocales', 'Abecedario', 'Saludos']

function matchesCategory(entry: DictionaryEntry, activeFilter: DictionaryFilter): boolean {
  if (activeFilter === 'Todas') {
    return true
  }
  if (activeFilter === 'Abecedario') {
    return entry.category === 'Abecedario' || entry.category === 'Vocales'
  }
  return entry.category === activeFilter
}

/**
 * Vista Diccionario LSC (/student/alphabet) con buscador en píldora y filtros por categoría.
 */
export function AlphabetPage() {
  const { history } = useProgress()
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState<DictionaryFilter>('Todas')

  const practicedIds = useMemo(() => {
    const practiced = new Set<string>()
    for (const entry of history) {
      if (entry.key.startsWith('camera:')) {
        practiced.add(entry.key.slice('camera:'.length).toUpperCase())
      }
    }
    return practiced
  }, [history])

  const normalizedQuery = search.trim().toLocaleLowerCase()

  const filteredEntries = useMemo(() => {
    return LSC_DICTIONARY_ENTRIES.filter((entry) => {
      if (!matchesCategory(entry, activeFilter)) {
        return false
      }
      if (!normalizedQuery) {
        return true
      }
      return (
        entry.title.toLocaleLowerCase().includes(normalizedQuery) ||
        entry.displaySymbol.toLocaleLowerCase().includes(normalizedQuery) ||
        entry.category.toLocaleLowerCase().includes(normalizedQuery)
      )
    })
  }, [activeFilter, normalizedQuery])

  return (
    <div className="max-w-5xl">
      {/* Encabezado limpio */}
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Diccionario LSC
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Explora {LSC_DICTIONARY_ENTRIES.length} señas de Lengua de Señas Colombiana ·{' '}
          {practicedIds.size} {practicedIds.size === 1 ? 'practicada' : 'practicadas'}
        </p>
      </header>

      {/* Buscador en píldora */}
      <div className="mb-4">
        <label className="relative flex items-center">
          <span className="sr-only">Buscar letra o saludo</span>
          <span className="pointer-events-none absolute left-4 text-slate-700">
            <Icon name="search" size={20} />
          </span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar letra o saludo (ej. K, Hola, Gracias)..."
            className="min-h-13 w-full rounded-full border border-[#cfdbe9] bg-[#f4f7fc] pl-12 pr-5 text-sm font-medium text-slate-800 placeholder:text-slate-500 transition focus:border-kin focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-kin/30 sm:text-base"
          />
        </label>
      </div>

      {/* Selector segmentado de categorías */}
      <div
        role="tablist"
        aria-label="Filtrar señas del diccionario"
        className="mb-7 grid grid-cols-2 gap-1.5 rounded-[22px] border border-[#cfdbe9] bg-[#f4f7fc] p-1.5 sm:grid-cols-4 sm:rounded-full"
      >
        {FILTER_TABS.map((tab) => {
          const isSelected = activeFilter === tab
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveFilter(tab)}
              className={`min-h-11 rounded-full px-4 text-sm font-extrabold transition ${
                isSelected
                  ? 'bg-kin text-white shadow-xs'
                  : 'text-slate-800 hover:bg-white/70 hover:text-kin'
              }`}
            >
              {tab}
            </button>
          )
        })}
      </div>

      {/* Grilla de resultados */}
      {filteredEntries.length > 0 ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredEntries.map((entry) => {
            const isPracticed = practicedIds.has(entry.id.toUpperCase())

            return (
              <article key={entry.id} className={`${CARD_CLASS} flex min-w-0 flex-col p-3.5 sm:p-4`}>
                <div className="relative grid aspect-square max-h-40 place-items-center overflow-hidden rounded-xl bg-[#eef5fd] p-2">
                  {isPracticed ? (
                    <span className="absolute right-2 top-2">
                      <Pill tone="mint">Practicada</Pill>
                    </span>
                  ) : null}

                  {entry.id === 'K' ? (
                    <KinoIllustration className="max-h-full w-auto object-contain p-1" />
                  ) : entry.signArt ? (
                    <SignHandSvg sign={entry.signArt} size={76} />
                  ) : (
                    <span
                      className={`text-center font-extrabold text-kin ${
                        entry.displaySymbol.length > 2 ? 'text-xl' : 'text-4xl'
                      }`}
                      aria-hidden="true"
                    >
                      {entry.displaySymbol}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <h2 className="truncate font-extrabold text-slate-900">{entry.title}</h2>
                </div>
                <p className="mb-3 mt-1 flex-1 text-xs leading-relaxed text-slate-600">
                  {entry.description}
                </p>

                <Link
                  to={`/student/camera/${encodeURIComponent(entry.id)}`}
                  viewTransition
                  className={SECONDARY_BUTTON_CLASS}
                  aria-label={`Practicar ${entry.title}`}
                >
                  Practicar seña
                </Link>
              </article>
            )
          })}
        </div>
      ) : (
        <div className={`${CARD_CLASS} p-6 text-center text-sm text-slate-600`}>
          No encontramos ninguna seña que coincida con «{search}».
        </div>
      )}
    </div>
  )
}
