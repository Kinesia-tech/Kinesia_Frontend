import { useParams } from 'react-router'
import { useProgress } from '@/features/learning/application/state/progressContext'

/** Resuelve la letra de la ruta y registra el ensayo cuando la vista lo solicita. */
export function useCameraPracticeRoute() {
  const { letter } = useParams<{ letter?: string }>()
  const { recordActivity } = useProgress()
  const activeLetter = (letter ?? 'K').toUpperCase()

  function handleComplete() {
    recordActivity(`camera:${activeLetter}`, `Ensayo con cámara · ${activeLetter}`)
  }

  return { activeLetter, handleComplete }
}
