import { useMemo, useState } from 'react'
import { useProgress } from '@/features/learning/application/state/progressContext'
import {
  LSC_DICTIONARY_ENTRIES,
  type DictionaryEntry,
  type DictionaryFilter,
} from '@/features/learning/presentation/data/dictionaryCatalog'

function matchesCategory(entry: DictionaryEntry, activeFilter: DictionaryFilter): boolean {
  if (activeFilter === 'Todas') {
    return true
  }
  // Las vocales son parte del abecedario, aunque tengan su propia pestaña de acceso rápido.
  if (activeFilter === 'Abecedario') {
    return entry.category === 'Abecedario' || entry.category === 'Vocales'
  }
  return entry.category === activeFilter
}

/**
 * Combina búsqueda, categoría e historial para preparar las señas visibles y sus marcas de práctica.
 * Mantener esta selección fuera del JSX hace más sencillo seguir la composición de la página.
 */
export function useDictionary() {
  const { history } = useProgress()
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState<DictionaryFilter>('Todas')

  const practicedIds = useMemo(() => {
    // Set elimina duplicados: practicar varias veces una letra no crea varias insignias.
    const practiced = new Set<string>()
    for (const entry of history) {
      if (entry.key.startsWith('camera:')) {
        practiced.add(entry.key.slice('camera:'.length).toUpperCase())
      }
    }
    return practiced
  }, [history])

  // Unificamos mayúsculas y espacios para que la búsqueda no dependa de cómo escribió el usuario.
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

  return {
    search,
    setSearch,
    activeFilter,
    setActiveFilter,
    practicedIds,
    filteredEntries,
  }
}
