// Permite combinar clases opcionales: cn('base', isActive && 'active').
// Los valores falsos se descartan antes de construir el atributo className.
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}
