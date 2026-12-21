/**
 * Adaptador seguro sobre localStorage con prefijo de versión.
 * Evita errores en modo incógnito, SSR o si el JSON guardado está dañado.
 */

// El prefijo identifica nuestros datos y permite distinguir formatos futuros con otra versión.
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
    // localStorage guarda texto; JSON.parse recupera el objeto.
    // as T informa a TypeScript del tipo esperado, pero no valida los campos en ejecución.
    return JSON.parse(rawValue) as T
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(buildKey(key), JSON.stringify(value))
  } catch {
    // Los providers conservan su estado actual, pero este cambio no queda guardado para otra visita.
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(buildKey(key))
  } catch {
    // Ignoramos errores de almacenamiento al limpiar sesión
  }
}
