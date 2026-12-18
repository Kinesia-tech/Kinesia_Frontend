import { Link } from 'react-router'
import { Icon } from '@/presentation/components/ui/Icon'

interface GameArenaHeaderProps {
  title: string
  subtitle: string
  secondsLeft: number
}

function formatClock(totalSeconds: number): string {
  const safeSeconds = Math.max(0, totalSeconds)
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, '0')
  const seconds = String(safeSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

/**
 * Cabecera uniforme de los minijuegos: título, subtítulo, temporizador y botón cerrar (×).
 */
export function GameArenaHeader({ title, subtitle, secondsLeft }: GameArenaHeaderProps) {
  const isLowTime = secondsLeft <= 15

  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
      </div>

      <div className="flex items-center gap-2.5">
        <span
          aria-live="off"
          aria-label={`Tiempo restante ${formatClock(secondsLeft)}`}
          className={`inline-flex min-h-11 items-center rounded-full border px-4 font-mono text-sm font-extrabold ${
            isLowTime
              ? 'border-red-300 bg-red-50 text-red-800'
              : 'border-[#cfdbe9] bg-[#f4f7fc] text-slate-900'
          }`}
        >
          {formatClock(secondsLeft)}
        </span>

        <Link
          to="/student/games"
          viewTransition
          aria-label="Salir del juego y volver a Juegos didácticos"
          className="grid size-11 place-items-center rounded-full border border-[#cfdbe9] bg-[#f4f7fc] text-slate-800 transition hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kin"
        >
          <Icon name="close" size={19} />
        </Link>
      </div>
    </header>
  )
}
