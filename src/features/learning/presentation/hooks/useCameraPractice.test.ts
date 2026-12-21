import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCameraPractice } from '@/features/learning/presentation/hooks/useCameraPractice'

describe('Camera practice lifecycle', () => {
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('runs the countdown, records the rehearsal and releases the camera on exit', async () => {
    vi.useFakeTimers()
    const stop = vi.fn()
    const stream = { getTracks: () => [{ stop }] } as unknown as MediaStream
    vi.stubGlobal('navigator', {
      mediaDevices: { getUserMedia: vi.fn().mockResolvedValue(stream) },
    })
    const onComplete = vi.fn()
    const { result, unmount } = renderHook(() => useCameraPractice({ onComplete }))
    result.current.videoRef.current = document.createElement('video')

    await act(async () => { await result.current.enableCamera() })
    expect(result.current.cameraEnabled).toBe(true)
    act(() => result.current.startRehearsal())

    for (let second = 0; second < 4; second += 1) {
      act(() => { vi.advanceTimersByTime(1000) })
    }
    expect(result.current.rehearsalFinished).toBe(true)
    act(() => result.current.recordRehearsal())
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(result.current.recordedNotice).toMatch(/Ensayo registrado/i)

    unmount()
    expect(stop).toHaveBeenCalledTimes(1)
  })

  it('releases a stream whose permission response arrives after leaving the screen', async () => {
    const stop = vi.fn()
    const stream = { getTracks: () => [{ stop }] } as unknown as MediaStream
    let resolvePermission!: (stream: MediaStream) => void
    const permission = new Promise<MediaStream>((resolve) => { resolvePermission = resolve })
    vi.stubGlobal('navigator', {
      mediaDevices: { getUserMedia: () => permission },
    })
    const { result, unmount } = renderHook(() => useCameraPractice({ onComplete: vi.fn() }))
    let pendingRequest!: Promise<void>
    act(() => { pendingRequest = result.current.enableCamera() })
    unmount()

    await act(async () => {
      resolvePermission(stream)
      await pendingRequest
    })
    expect(stop).toHaveBeenCalledTimes(1)
  })

  it('shows a useful error when camera permission is rejected', async () => {
    vi.stubGlobal('navigator', {
      mediaDevices: { getUserMedia: vi.fn().mockRejectedValue(new Error('Permission denied')) },
    })
    const { result } = renderHook(() => useCameraPractice({ onComplete: vi.fn() }))

    await act(async () => { await result.current.enableCamera() })
    expect(result.current.cameraError).toMatch(/Revisa los permisos/i)
    expect(result.current.cameraEnabled).toBe(false)
    expect(result.current.requestingCamera).toBe(false)
  })
})
