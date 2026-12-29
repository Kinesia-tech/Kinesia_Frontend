/** Genera el código de vinculación de una cuenta local. */
export function formatKinesiaCode(userId: string): string {
  const normalized = userId.replace(/-/g, '').toUpperCase().slice(0, 8)
  return `KIN-${normalized}`
}
