import { useEffect, useRef, useState } from 'react'
import { BrandLogo } from '@/presentation/components/ui/BrandLogo'
import { Icon } from '@/presentation/components/ui/Icon'
import { KinoIllustration } from '@/presentation/components/ui/KinoIllustration'

interface WelcomeDialogProps {
  roleLabel: string
  onClose: () => void
}

/**
 * Bienvenida inmersiva sin tarjeta ni fondo detrás del oso:
 * Kino animado transparente ocupa ~85-90% de la pantalla directamente sobre el fondo difuminado.
 */
export function WelcomeDialog({ roleLabel, onClose }: WelcomeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [animationFailed, setAnimationFailed] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="kino-welcome"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto h-[90dvh] w-[92vw] max-h-none max-w-[1160px] overflow-visible border-0 bg-transparent p-0 text-white shadow-none outline-none backdrop:bg-[#07192d]/80 backdrop:backdrop-blur-md motion-safe:animate-[welcome-stage-in_320ms_cubic-bezier(0.16,1,0.3,1)]"
    >
      <div className="flex size-full flex-col items-center justify-between px-4 py-4 sm:px-8 sm:py-6">
        {/* Encabezado flotante limpio */}
        <header className="flex w-full items-center justify-between gap-4">
          <BrandLogo light />

          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-md sm:text-sm">
            <span className="size-2 rounded-full bg-kin-mint" aria-hidden="true" />
            {roleLabel}
          </span>
        </header>

        {/* Kino animado sin fondo ocupando el protagonismo central */}
        <div className="flex min-h-0 flex-1 items-center justify-center">
          {animationFailed ? (
            <KinoIllustration
              mood="anima"
              className="max-h-[58dvh] w-auto max-w-[min(86vw,520px)] object-contain drop-shadow-[0_24px_48px_rgba(4,16,32,0.55)]"
            />
          ) : (
            <img
              src="/kinesia/kino-welcome.gif"
              alt="Kino te da la bienvenida saludando con la mano"
              width={1920}
              height={1080}
              onError={() => setAnimationFailed(true)}
              className="-mt-6 max-h-[72dvh] w-auto max-w-[94vw] object-contain drop-shadow-[0_24px_48px_rgba(4,16,32,0.55)] [mask-image:linear-gradient(to_bottom,black_88%,transparent_100%)]"
            />
          )}
        </div>

        {/* Título de bienvenida y botón de ingreso */}
        <footer className="flex flex-col items-center text-center">
          <h2
            id="kino-welcome"
            className="max-w-2xl text-balance text-3xl font-extrabold tracking-[-0.03em] text-white drop-shadow-[0_4px_24px_rgba(4,16,32,0.65)] sm:text-5xl"
          >
            Bienvenido a KINESIA
          </h2>

          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
            Kino te acompaña en tu recorrido por la Lengua de Señas Colombiana.
          </p>

          <button
            autoFocus
            onClick={onClose}
            className="mt-5 inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-white px-8 py-3 text-sm font-extrabold text-kin shadow-[0_14px_36px_rgba(4,16,32,0.45)] transition hover:-translate-y-0.5 hover:bg-[#edf6ff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-base"
          >
            Comenzar
            <Icon name="arrow" size={18} />
          </button>
        </footer>
      </div>
    </dialog>
  )
}
