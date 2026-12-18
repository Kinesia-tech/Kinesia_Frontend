import { Link } from 'react-router'
import { useProgress } from '@/application/state/progressContext'
import { KINESIA_GAMES, type GameAccent } from '@/domain/entities/course'
import { Icon } from '@/presentation/components/ui/Icon'
import { KinoIllustration } from '@/presentation/components/ui/KinoIllustration'

const ACCENT_STYLES: Record<GameAccent, { icon: string; footer: string }> = {
  blue: { icon: 'text-kin', footer: 'text-kin' },
  teal: { icon: 'text-[#0f766e]', footer: 'text-[#0f766e]' },
  rust: { icon: 'text-[#b43e21]', footer: 'text-[#b43e21]' },
  indigo: { icon: 'text-[#1d4ed8]', footer: 'text-[#1d4ed8]' },
}

/**
 * Pantalla de Juegos didácticos (/student/games) con reto diario de Kino y los 4 juegos de KINESIA.
 */
export function GamesPage() {
  const { history } = useProgress()

  // Contamos las partidas de juegos y ensayos con cámara completadas en esta sesión
  const completedGamesCount = history.filter(
    (entry) => entry.key.startsWith('game:') || entry.key.startsWith('camera:'),
  ).length

  return (
    <div className="max-w-5xl">
      {/* Encabezado limpio */}
      <header className="mb-7">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Juegos didácticos
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Retos de 2 a 3 minutos para entrenar tu memoria visual en LSC · {completedGamesCount}{' '}
          {completedGamesCount === 1 ? 'partida completada' : 'partidas completadas'}
        </p>
      </header>

      {/* Banner destacado: Reto diario con Kino */}
      <section
        aria-labelledby="daily-challenge-heading"
        className="mb-6 flex flex-col gap-5 rounded-[24px] border border-[#cfdbe9] bg-[#f4f7fc] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[#d6e0ee] bg-white p-2 sm:size-22">
            <KinoIllustration mood="kino" className="max-h-full w-auto object-contain" />
          </div>

          <div>
            <p className="text-sm font-extrabold text-kin">Reto diario con Kino</p>
            <h2
              id="daily-challenge-heading"
              className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
            >
              ¡Hoy toca la letra K!
            </h2>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-slate-600">
              Completa 1 partida más para desbloquear tu insignia semanal.
            </p>
          </div>
        </div>

        <Link
          to="/student/camera/K"
          viewTransition
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-kin px-6 py-3 text-sm font-extrabold text-white shadow-[0_3px_0_#09355c] transition hover:-translate-y-0.5 hover:bg-[#0d3f6b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kin"
        >
          Jugar reto diario
        </Link>
      </section>

      {/* Grilla con los 4 juegos didácticos (sin sistema de XP) */}
      <div className="grid gap-5 sm:grid-cols-2">
        {KINESIA_GAMES.map((game) => {
          const accent = ACCENT_STYLES[game.accent]
          const targetRoute =
            game.id === 'camera' ? '/student/camera/K' : `/student/games/${game.id}`

          return (
            <Link
              key={game.id}
              to={targetRoute}
              viewTransition
              className="group flex min-h-[210px] flex-col justify-between rounded-[24px] border border-[#cfdbe9] bg-[#f4f7fc] p-6 transition hover:-translate-y-1 hover:border-kin/50 hover:bg-white hover:shadow-[0_14px_30px_#0f4c8112] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kin"
            >
              <div>
                <span className={`inline-flex ${accent.icon}`}>
                  <Icon name={game.icon} size={26} strokeWidth={2.1} />
                </span>

                <h2 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-kin">
                  {game.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{game.description}</p>
              </div>

              <p className={`mt-5 text-sm font-extrabold ${accent.footer}`}>{game.footerLabel}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
