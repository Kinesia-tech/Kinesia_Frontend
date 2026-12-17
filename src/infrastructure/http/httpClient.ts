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
  if (axios.isAxiosError(error)) {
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
  const api = createAxiosInstance(baseURL)

  return {
    async get<T>(path: string, options?: HttpRequestOptions): Promise<T> {
      try {
        const response = await api.get<T>(path, toAxiosConfig(options))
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
