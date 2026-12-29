/**
 * Centraliza la configuración de entorno para no repetir URLs en cada repositorio.
 * El prefijo VITE_ hace que estos valores formen parte del frontend: no deben contener secretos.
 */

const rawApiUrl = import.meta.env.VITE_API_URL?.trim()

export const env = {
  apiUrl: rawApiUrl && rawApiUrl.length > 0 ? rawApiUrl.replace(/\/+$/, '') : 'http://localhost:8000',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const
