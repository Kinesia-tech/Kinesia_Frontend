import {
  CameraPracticeContent,
} from '@/features/learning/presentation/components/CameraPracticeContent'
import {
  useCameraPracticeRoute,
} from '@/features/learning/presentation/hooks/useCameraPracticeRoute'

/** La clave reinicia el ensayo y libera la cámara cuando cambia la letra. */
export default function CameraPracticePage() {
  const { activeLetter, handleComplete } = useCameraPracticeRoute()

  return (
    <CameraPracticeContent
      key={activeLetter}
      letter={activeLetter}
      onComplete={handleComplete}
    />
  )
}
