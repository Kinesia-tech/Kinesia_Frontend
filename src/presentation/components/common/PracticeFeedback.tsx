import { KinoIllustration } from '@/presentation/components/ui/KinoIllustration'

export type FeedbackMode = 'success' | 'try' | 'wait'

interface PracticeFeedbackProps {
  mode: FeedbackMode
  text: string
}

const CONTAINER_CLASSES: Record<FeedbackMode, string> = {
  success: 'border-teal-200 bg-[#e6f8f5]',
  try: 'border-amber-200 bg-[#fff6df]',
  wait: 'border-blue-200 bg-blue-50',
}

const TITLES: Record<FeedbackMode, string> = {
  success: '¡Bien hecho!',
  try: 'Intenta de nuevo',
  wait: 'Kino te acompaña',
}

/**
 * Tarjeta de retroalimentación visual acompañada de Kino para juegos y práctica con cámara.
 */
export function PracticeFeedback({ mode, text }: PracticeFeedbackProps) {
  return (
    <div
      role="status"
      className={`flex min-h-24 items-center gap-4 rounded-2xl border p-4 ${CONTAINER_CLASSES[mode]}`}
    >
      <KinoIllustration mood={mode === 'success' ? 'celebra' : 'anima'} className="w-16 shrink-0" />
      <div>
        <strong className="block text-sm">{TITLES[mode]}</strong>
        <p className="mt-1 text-sm leading-relaxed text-slate-700">{text}</p>
      </div>
    </div>
  )
}
