const rawApiUrl = import.meta.env.VITE_API_URL?.trim()

export const env = {
  apiUrl: rawApiUrl && rawApiUrl.length > 0 ? rawApiUrl.replace(/\/+$/, '') : 'http://localhost:8000',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const
