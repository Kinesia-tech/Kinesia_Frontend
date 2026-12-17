import type { ReactNode } from 'react'
import type { BadgeTone } from '@/domain/entities/course'

interface PillProps {
  children: ReactNode
  tone?: BadgeTone
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  blue: 'bg-[#e7f1fb] text-kin',
  mint: 'bg-[#def6f2] text-[#135b55]',
  amber: 'bg-[#fff3d5] text-[#714b0b]',
}

/**
 * Etiqueta tipo píldora para categorías, niveles y estados.
 */
export function Pill({ children, tone = 'blue' }: PillProps) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  )
}
