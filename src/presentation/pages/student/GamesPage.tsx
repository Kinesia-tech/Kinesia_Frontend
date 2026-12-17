import { Link } from 'react-router'
import { KINESIA_GAMES } from '@/domain/entities/course'
import { Icon } from '@/presentation/components/ui/Icon'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import { CARD_CLASS, PRIMARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

/**
 * Selección de juegos interactivos de aprendizaje activo (/student/games).
 */
export function GamesPage() {
  return (
    <>
      <PageHeading label="APRENDIZAJE ACTIVO" title="Juegos">
        Practica memoria y atención visual. Los estímulos de demostración están identificados como
        tales.
      </PageHeading>

      <div className="grid gap-4 md:grid-cols-2">
        {KINESIA_GAMES.map((game, index) => {
          const targetRoute =
            game.id === 'camera' ? '/student/camera/K' : `/student/games/${game.id}`

          return (
            <article key={game.id} className={`${CARD_CLASS} p-5`}>
              <Pill tone={index % 2 === 1 ? 'mint' : 'blue'}>{game.type}</Pill>
              <h2 className="mt-3 text-xl font-extrabold">{game.name}</h2>
              <p className="mt-2 text-sm text-slate-600">{game.description}</p>
              <Link to={targetRoute} viewTransition className={`${PRIMARY_BUTTON_CLASS} mt-5`}>
                Abrir actividad <Icon name="arrow" size={16} />
              </Link>
            </article>
          )
        })}
      </div>
    </>
  )
}
