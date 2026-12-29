import { useEffect, useState } from "react"
import { request } from "@/features/workspace/application/gateway"

export function useRemote<T>(path: string | null, revision = 0) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(Boolean(path))
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    setData(null)
    setError("")
    setLoading(Boolean(path))
    if (path)
      request<T>(path)
        .then((value) => {
          if (active) setData(value)
        })
        .catch((cause: unknown) => {
          if (active)
            setError(
              cause instanceof Error
                ? cause.message
                : "No se pudieron cargar los datos.",
            )
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    return () => {
      active = false
    }
  }, [path, revision])
  return { data, loading, error }
}
