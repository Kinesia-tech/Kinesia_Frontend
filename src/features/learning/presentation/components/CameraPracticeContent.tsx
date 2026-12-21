import { useCameraPractice } from '@/features/learning/presentation/hooks/useCameraPractice'
import { Link } from 'react-router'
import { PracticeFeedback, type FeedbackMode } from '@/shared/ui/PracticeFeedback'
import { Icon } from '@/shared/ui/Icon'
import { KinoIllustration } from '@/shared/ui/KinoIllustration'
import { PageHeading } from '@/shared/ui/PageHeading'
import { CARD_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'

const FEEDBACK_PREVIEW_OPTIONS: readonly { value: FeedbackMode; label: string }[] = [
  { value: 'wait', label: 'Analizando' },
  { value: 'try', label: 'Ajuste sugerido' },
  { value: 'success', label: 'Celebración' },
]

interface CameraPracticeContentProps {
  letter: string
  onComplete: () => void
}

export function CameraPracticeContent({ letter, onComplete }: CameraPracticeContentProps) {
  const {
    videoRef,
    cameraEnabled,
    requestingCamera,
    cameraError,
    countdown,
    rehearsalFinished,
    exampleFeedback,
    setExampleFeedback,
    recordedNotice,
    enableCamera,
    stopCamera,
    startRehearsal,
    recordRehearsal,
  } = useCameraPractice({ onComplete })

  return (
    <>
      <Link to="/student/games" viewTransition className={`${SECONDARY_BUTTON_CLASS} mb-5`}>
        ← Volver a juegos
      </Link>

      <PageHeading
        label="PRODUCCIÓN VISUAL · PRÁCTICA GUIADA"
        title={`Imita el modelo: ${letter}`}
      >
        Ensaya frente a la cámara. El marco es una guía fija; no hay seguimiento, grabación ni
        reconocimiento automático en este prototipo.
      </PageHeading>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Panel 1: Referencia visual */}
        <section className={`${CARD_CLASS} p-4`}>
          <h2 className="mb-3 font-extrabold">1. Referencia visual</h2>
          <div className="grid aspect-[4/3] place-items-center rounded-xl bg-blue-50 p-3">
            {letter === 'K' ? (
              <KinoIllustration className="max-h-[220px] w-auto object-contain" />
            ) : (
              <p className="max-w-xs text-center text-sm text-slate-700">
                Aún no hay un video o una ilustración validada para la letra{' '}
                <strong>{letter}</strong>.
              </p>
            )}
          </div>
          {letter === 'K' ? (
            <p className="mt-3 text-sm text-slate-600">Letra K · ilustración aportada de Kino.</p>
          ) : null}
        </section>

        {/* Panel 2: Cámara en vivo en espejo */}
        <section className={`${CARD_CLASS} p-4`}>
          <h2 className="mb-3 font-extrabold">2. Tu cámara</h2>
          <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-[#132b45] text-white">
            <video
              ref={videoRef}
              aria-label="Vista previa de tu cámara"
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 size-full -scale-x-100 object-cover ${
                cameraEnabled ? '' : 'invisible'
              }`}
            />

            {cameraEnabled ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[13%] rounded-2xl border-2 border-dashed border-kin-mint"
              />
            ) : (
              <div className="grid place-items-center gap-3 text-sm">
                <Icon name="camera" size={33} />
                Cámara desactivada
              </div>
            )}

            {countdown !== null ? (
              <span
                role="status"
                className="z-10 rounded-xl bg-slate-950 px-4 py-2 text-2xl font-extrabold"
              >
                {countdown || '¡Ahora!'}
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {cameraEnabled ? (
              <>
                <button
                  className={PRIMARY_BUTTON_CLASS}
                  disabled={countdown !== null}
                  onClick={startRehearsal}
                >
                  Iniciar cuenta atrás
                </button>
                <button className={SECONDARY_BUTTON_CLASS} onClick={stopCamera}>
                  Apagar cámara
                </button>
              </>
            ) : (
              <button
                className={PRIMARY_BUTTON_CLASS}
                disabled={requestingCamera}
                onClick={enableCamera}
              >
                {requestingCamera ? 'Esperando permiso…' : 'Activar cámara'}
              </button>
            )}
          </div>

          {cameraError ? (
            <p role="alert" className="mt-3 text-sm text-red-800">
              {cameraError}
            </p>
          ) : null}
        </section>
      </div>

      {rehearsalFinished ? (
        <div className="mt-4 grid gap-3">
          <PracticeFeedback
            mode="wait"
            text="Terminó el temporizador. Revisa por tu cuenta la posición de tus manos; el sistema no evaluó tu seña."
          />
          <button
            className={`${SECONDARY_BUTTON_CLASS} w-fit`}
            onClick={recordRehearsal}
          >
            Registrar ensayo en esta sesión
          </button>
        </div>
      ) : null}

      {recordedNotice ? (
        <p role="status" className="mt-3 text-sm font-semibold text-kin">
          {recordedNotice}
        </p>
      ) : null}

      {/* Previsualización de estados de feedback de IA */}
      <section className={`${CARD_CLASS} mt-4 p-4`}>
        <h2 className="font-extrabold">Previsualizar feedback de IA</h2>
        <p className="mt-1 text-sm text-slate-600">
          Ejemplos de interfaz. No corresponden a una evaluación de tu cámara.
        </p>

        <div className="my-3 flex flex-wrap gap-2">
          {FEEDBACK_PREVIEW_OPTIONS.map((option) => (
            <button
              key={option.value}
              aria-pressed={exampleFeedback === option.value}
              className={
                exampleFeedback === option.value ? PRIMARY_BUTTON_CLASS : SECONDARY_BUTTON_CLASS
              }
              onClick={() => setExampleFeedback(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        {exampleFeedback ? (
          <PracticeFeedback
            mode={exampleFeedback}
            text={
              exampleFeedback === 'success'
                ? 'Ejemplo: seña reconocida y medalla de Kino.'
                : exampleFeedback === 'try'
                  ? 'Ejemplo: centra la mano y comprueba la orientación.'
                  : 'Ejemplo: Kino está revisando el movimiento.'
            }
          />
        ) : null}
      </section>
    </>
  )
}
