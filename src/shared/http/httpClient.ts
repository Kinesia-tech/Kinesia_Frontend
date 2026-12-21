import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios'
import { env } from '@/shared/config/env'

/**
 * Error HTTP normalizado para desacoplar la app de los detalles internos de Axios.
 */
export class HttpError extends Error {
  readonly status: number
  readonly details: unknown

  constructor(status: number, message: string, details?: unknown) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.details = details
  }
}

export interface HttpRequestOptions {
  headers?: Record<string, string>
  params?: Record<string, unknown>
  signal?: AbortSignal
}

export interface HttpClient {
  // T es el tipo de respuesta que espera quien llama; B es el tipo del cuerpo enviado.
  get<T>(path: string, options?: HttpRequestOptions): Promise<T>
  post<T, B = unknown>(path: string, body: B, options?: HttpRequestOptions): Promise<T>
  put<T, B = unknown>(path: string, body: B, options?: HttpRequestOptions): Promise<T>
  patch<T, B = unknown>(path: string, body: B, options?: HttpRequestOptions): Promise<T>
  delete<T>(path: string, options?: HttpRequestOptions): Promise<T>
}

function toAxiosConfig(options?: HttpRequestOptions): AxiosRequestConfig {
  return {
    headers: options?.headers,
    params: options?.params,
    signal: options?.signal,
  }
}

function normalizeAxiosError(error: unknown): never {
  // Convertimos errores de Axios en un formato propio para no acoplar todo el proyecto a la librería.
  if (axios.isAxiosError(error)) {
    // Sin respuesta HTTP usamos 0, por ejemplo si no se pudo conectar con el servidor.
    const status = error.response?.status ?? 0
    const statusText = error.response?.statusText || error.message
    throw new HttpError(status, `HTTP ${status}: ${statusText}`, error.response?.data)
  }

  throw error
}

/**
 * Crea una instancia configurada de Axios lista para consumir el backend en NestJS.
 */
export function createAxiosInstance(baseURL: string = env.apiUrl): AxiosInstance {
  const instance = axios.create({
    baseURL,
    timeout: 15000,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  })

  // Interceptor de solicitud preparado para adjuntar el token JWT cuando se integre NestJS
  instance.interceptors.request.use((config: InternalAxiosRequestConfig) => config)

  return instance
}

/**
 * Cliente HTTP tipado basado en Axios.
 */
export function createHttpClient(baseURL: string = env.apiUrl): HttpClient {
  // Reutilizamos la configuración en todos los métodos: URL base, cabeceras y tiempo de espera.
  // Estos métodos quedan disponibles para los futuros repositorios HTTP; hoy se inyectan los locales.
  const api = createAxiosInstance(baseURL)

  return {
    async get<T>(path: string, options?: HttpRequestOptions): Promise<T> {
      try {
        const response = await api.get<T>(path, toAxiosConfig(options))
        // Entregamos el contenido de la respuesta, sin exponer el objeto completo de Axios.
        return response.data
      } catch (error) {
        normalizeAxiosError(error)
      }
    },

    async post<T, B = unknown>(path: string, body: B, options?: HttpRequestOptions): Promise<T> {
      try {
        const response = await api.post<T>(path, body, toAxiosConfig(options))
        return response.data
      } catch (error) {
        normalizeAxiosError(error)
      }
    },

    async put<T, B = unknown>(path: string, body: B, options?: HttpRequestOptions): Promise<T> {
      try {
        const response = await api.put<T>(path, body, toAxiosConfig(options))
        return response.data
      } catch (error) {
        normalizeAxiosError(error)
      }
    },

    async patch<T, B = unknown>(path: string, body: B, options?: HttpRequestOptions): Promise<T> {
      try {
        const response = await api.patch<T>(path, body, toAxiosConfig(options))
        return response.data
      } catch (error) {
        normalizeAxiosError(error)
      }
    },

    async delete<T>(path: string, options?: HttpRequestOptions): Promise<T> {
      try {
        const response = await api.delete<T>(path, toAxiosConfig(options))
        return response.data
      } catch (error) {
        normalizeAxiosError(error)
      }
    },
  }
}

export const httpClient = createHttpClient()
