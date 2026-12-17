import { useState } from 'react'
import { Link } from 'react-router'
import { LSC_ALPHABET } from '@/domain/entities/course'
import { KinoIllustration } from '@/presentation/components/ui/KinoIllustration'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import {
  CARD_CLASS,
  INPUT_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

/**
 * Abecedario LSC (27 letras incluida la Ñ) con buscador (/student/alphabet).
 */
export function AlphabetPage() {
  const [search, setSearch] = useState('')
  const normalizedQuery = search.trim()

  const filteredLetters = LSC_ALPHABET.filter((letter) => letter.includes(normalizedQuery))

  return (
    <>
      <PageHeading label="DACTILOLOGÍA" title="Abecedario LSC">
        Explora las 27 letras, incluida la Ñ. La letra K cuenta con la ilustración aportada de Kino;
        las demás todavía no tienen una referencia validada.
      </PageHeading>

      <label className="mb-5 grid max-w-sm gap-1 text-sm font-bold">
        Buscar letra
        <input
          className={INPUT_CLASS}
          value={search}
          onChange={(event) => setSearch(event.target.value.toUpperCase())}
          placeholder="Por ejemplo, K"
        />
      </label>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {filteredLetters.map((letter) => (
          <article key={letter} className={`${CARD_CLASS} flex min-w-0 flex-col p-3 sm:p-4`}>
            <div className="grid aspect-square max-h-40 place-items-center overflow-hidden rounded-xl bg-blue-50">
              {letter === 'K' ? (
                <KinoIllustration className="max-h-full w-auto object-contain p-2" />
              ) : (
                <span className="text-4xl font-extrabold text-kin" aria-hidden="true">
                  {letter}
                </span>
              )}
            </div>

            <h2 className="my-2 font-extrabold">Letra {letter}</h2>
            <p className="mb-3 flex-1 text-sm text-slate-600">
              {letter === 'K' ? 'Ilustración de Kino' : 'Referencia pendiente'}
            </p>

            <Link
              to={`/student/camera/${encodeURIComponent(letter)}`}
              viewTransition
              className={SECONDARY_BUTTON_CLASS}
              aria-label={`Practicar letra ${letter}`}
            >
              Practicar letra
            </Link>
          </article>
        ))}
      </div>

      {normalizedQuery && filteredLetters.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600">No encontramos esa letra.</p>
      ) : null}
    </>
  )
}
