/**
 * Adaptador seguro sobre localStorage con prefijo de versión.
 * Evita errores en modo incógnito, SSR o si el JSON guardado está dañado.
 */

const STORAGE_PREFIX = 'kinesia:v1:'

function buildKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const rawValue = window.localStorage.getItem(buildKey(key))
    if (!rawValue) {
      return fallback
    }
    return JSON.parse(rawValue) as T
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(buildKey(key), JSON.stringify(value))
  } catch {
    // Si el navegador bloquea localStorage o se llena la cuota, seguimos operando en memoria
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(buildKey(key))
  } catch {
    // Ignoramos errores de almacenamiento al limpiar sesión
  }
}
