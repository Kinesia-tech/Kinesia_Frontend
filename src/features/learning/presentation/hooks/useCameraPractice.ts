import { useEffect, useRef, useState } from 'react'
import type { FeedbackMode } from '@/shared/ui/PracticeFeedback'

interface CameraPracticeOptions {
  onComplete: () => void
}

/**
 * Administra permisos, stream y temporizador de la práctica con cámara.
 * Mantener aqué los recursos permite liberarlos al salir, mientras la vista se ocupa del video y los botones.
 */
export function useCameraPractice({ onComplete }: CameraPracticeOptions) {
  // Las refs conservan recursos entre renders sin provocar nuevos renderizados.
  // videoRef apunta al elemento <video>; streamRef guarda la cámara que debemos liberar.
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  // Este número identifica qué solicitud de permiso sigue vigente si el usuario sale o la cancela.
  const requestIdRef = useRef(0)

  const [cameraEnabled, setCameraEnabled] = useState(false)
  const [requestingCamera, setRequestingCamera] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [countdown, setCountdown] = useState<number | null>(null)
  const [rehearsalFinished, setRehearsalFinished] = useState(false)
  const [exampleFeedback, setExampleFeedback] = useState<FeedbackMode | null>(null)
  const [recordedNotice, setRecordedNotice] = useState('')

  // Liberamos la cámara automáticamente al salir de la pantalla
  useEffect(() => {
    return () => {
      requestIdRef.current += 1
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  // Temporizador de cuenta regresiva 3 -> 2 -> 1 -> ¡Ahora!
  useEffect(() => {
    if (countdown === null) {
      return
    }

    const timer = window.setTimeout(() => {
      if (countdown > 0) {
        setCountdown(countdown - 1)
      } else {
        setCountdown(null)
        setRehearsalFinished(true)
      }
    }, 1000)

    // El efecto anterior se limpia al cambiar countdown; así no quedan cuentas regresivas superpuestas.
    return () => window.clearTimeout(timer)
  }, [countdown])

  async function enableCamera() {
    const currentRequest = ++requestIdRef.current
    setRequestingCamera(true)
    setCameraError('')

    try {
      // Pedimos únicamente video: se usa como espejo y no necesitamos acceso al micrófono.
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })

      // El permiso puede llegar después de abandonar la pantalla. Liberamos ese stream tardío
      // en lugar de conectarlo a un video que ya no corresponde a esta solicitud.
      if (currentRequest !== requestIdRef.current || !videoRef.current) {
        mediaStream.getTracks().forEach((track) => track.stop())
        return
      }

      streamRef.current = mediaStream
      // srcObject conecta la cámara en vivo al video; aquí no se graba ni se envía al backend.
      videoRef.current.srcObject = mediaStream
      setCameraEnabled(true)
    } catch {
      if (currentRequest === requestIdRef.current) {
        setCameraError(
          'No se pudo abrir la cámara. Revisa los permisos del navegador o prueba desde otra ventana.',
        )
      }
    } finally {
      if (currentRequest === requestIdRef.current) {
        setRequestingCamera(false)
      }
    }
  }

  function stopCamera() {
    requestIdRef.current += 1
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setCameraEnabled(false)
    setRequestingCamera(false)
    setCountdown(null)
  }

  function startRehearsal() {
    setRehearsalFinished(false)
    setRecordedNotice('')
    setCountdown(3)
  }

  function recordRehearsal() {
    onComplete()
    setRehearsalFinished(false)
    setExampleFeedback(null)
    setRecordedNotice('Ensayo registrado en tu historial de esta sesión.')
  }

  return {
    videoRef,
    cameraEnabled,
    requestingCamera,
    cameraError,
    countdown,
    rehearsalFinished,
    exampleFeedback,
    setExampleFeedback,
    recordedNotice,
    startRehearsal,
    recordRehearsal,
    enableCamera,
    stopCamera,
  }
}
