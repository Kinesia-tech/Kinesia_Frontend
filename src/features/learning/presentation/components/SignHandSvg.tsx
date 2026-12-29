import type { SignKey } from '@/features/learning/domain/entities/sign'

interface SignHandSvgProps {
  sign: SignKey
  size?: number
  className?: string
}

/**
 * Ilustraciones vectoriales limpias (duotono KINESIA) de señas en mano para los minijuegos.
 */
export function SignHandSvg({ sign, size = 64, className = '' }: SignHandSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Letra A: puño cerrado con pulgar recto al costado */}
      {sign === 'A' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="24" y="47" width="16" height="8" rx="3.5" fill="#ffffff" />
          <rect x="20" y="21" width="24" height="27" rx="9" fill="#ffffff" />
          <path d="M26 22v10M32 21v11M38 22v10" />
          <path d="M20 33c-4 0-6-3-6-7v-5a3 3 0 0 1 6 0v12Z" fill="#a7f3d0" />
        </g>
      ) : null}

      {/* Letra H: índice y medio juntos apuntando horizontalmente */}
      {sign === 'H' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="12" y="26" width="9" height="14" rx="4" fill="#ffffff" />
          <path d="M35 23h16a3 3 0 0 1 0 6H35" fill="#ffffff" />
          <path d="M35 29h15a3 3 0 0 1 0 6H35" fill="#ffffff" />
          <rect x="19" y="21" width="19" height="24" rx="8" fill="#ffffff" />
          <path d="M25 26v14M31 28v11" strokeOpacity="0.45" />
        </g>
      ) : null}

      {/* Letra I: puño cerrado con meñique extendido hacia arriba */}
      {sign === 'I' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="25" y="48" width="15" height="7" rx="3" fill="#ffffff" />
          <path d="M38 29V13a3 3 0 0 1 6 0v19" fill="#ffffff" />
          <rect x="19" y="26" width="25" height="23" rx="8" fill="#ffffff" />
          <path d="M25 27v9M31 27v9M20 36h18" />
        </g>
      ) : null}

      {/* Letra J: meñique extendido + flecha curva naranja de movimiento */}
      {sign === 'J' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="25" y="48" width="15" height="7" rx="3" fill="#ffffff" />
          <path d="M38 29V13a3 3 0 0 1 6 0v19" fill="#ffffff" />
          <rect x="19" y="26" width="25" height="23" rx="8" fill="#ffffff" />
          <path d="M25 27v9M31 27v9M20 36h18" />
          <path d="M47 19c3 6 1 13-5 16" stroke="#f97316" strokeWidth="2.4" />
          <path d="m44 31-3 4 5 1" stroke="#f97316" strokeWidth="2.4" />
        </g>
      ) : null}

      {/* Letra K: índice y medio en V con pulgar menta en medio */}
      {sign === 'K' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="25" y="48" width="15" height="7" rx="3" fill="#ffffff" />
          <path d="M25 30 20 13a3 3 0 0 1 5.8-1.6L31 29" fill="#ffffff" />
          <path d="M33 29 37 12a3 3 0 0 1 5.8 1.5L38 31" fill="#ffffff" />
          <rect x="21" y="28" width="23" height="21" rx="8" fill="#ffffff" />
          <path d="M25 39 30 25a3 3 0 0 1 5.4 2.5L31 40" fill="#6ee7b7" />
        </g>
      ) : null}

      {/* Letra L: índice arriba y pulgar lateral formando una L */}
      {sign === 'L' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="27" y="48" width="15" height="7" rx="3" fill="#ffffff" />
          <path d="M27 30V12a3 3 0 0 1 6 0v18" fill="#ffffff" />
          <path d="M27 36H13a3 3 0 0 1 0-6h15" fill="#ffffff" />
          <rect x="24" y="28" width="22" height="21" rx="8" fill="#ffffff" />
          <path d="M35 29v10M41 30v9" strokeOpacity="0.45" />
        </g>
      ) : null}

      {/* Letra M: puño con 3 dedos doblados sobre el pulgar */}
      {sign === 'M' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="24" y="48" width="16" height="7" rx="3" fill="#ffffff" />
          <rect x="19" y="22" width="26" height="27" rx="9" fill="#ffffff" />
          <path d="M25 22v14M31 21v15M37 22v14" />
          <path d="M20 37h24" strokeOpacity="0.45" />
        </g>
      ) : null}

      {/* Letra N: puño con 2 dedos doblados sobre el pulgar */}
      {sign === 'N' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="24" y="48" width="16" height="7" rx="3" fill="#ffffff" />
          <rect x="20" y="23" width="24" height="26" rx="9" fill="#ffffff" />
          <path d="M27 23v13M34 23v13" />
          <path d="M21 37h21" strokeOpacity="0.45" />
        </g>
      ) : null}

      {/* Letra O: mano formando círculo grueso */}
      {sign === 'O' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="25" y="46" width="14" height="9" rx="3.5" fill="#ffffff" />
          <circle cx="32" cy="29" r="14" fill="#3b7bb8" />
          <circle cx="32" cy="29" r="7.5" fill="#ffffff" />
        </g>
      ) : null}

      {/* Letra S: puño cerrado con pulgar cruzado al frente */}
      {sign === 'S' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="24" y="48" width="16" height="7" rx="3" fill="#ffffff" />
          <rect x="20" y="22" width="24" height="27" rx="9" fill="#ffffff" />
          <path d="M26 23v8M32 22v9M38 23v8" strokeOpacity="0.5" />
          <rect x="21" y="32" width="19" height="7" rx="3.5" fill="#ffffff" />
        </g>
      ) : null}

      {/* Letra U: índice y medio juntos hacia arriba */}
      {sign === 'U' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="25" y="48" width="15" height="7" rx="3" fill="#ffffff" />
          <path d="M25 30V12a3 3 0 0 1 6 0v18" fill="#ffffff" />
          <path d="M31 30V12a3 3 0 0 1 6 0v18" fill="#ffffff" />
          <rect x="21" y="29" width="22" height="20" rx="8" fill="#ffffff" />
          <path d="M24 38h14" strokeOpacity="0.5" />
        </g>
      ) : null}

      {/* Letra V: índice y medio abiertos en V */}
      {sign === 'V' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="25" y="48" width="15" height="7" rx="3" fill="#ffffff" />
          <path d="M25 30 19 13a3 3 0 0 1 5.7-1.9L31 29" fill="#ffffff" />
          <path d="M33 29 38 12a3 3 0 0 1 5.8 1.6L38 31" fill="#ffffff" />
          <rect x="21" y="29" width="22" height="20" rx="8" fill="#ffffff" />
          <path d="M23 38h13" strokeOpacity="0.55" />
        </g>
      ) : null}

      {/* Expresión Hola: mano abierta saludando con ondas turquesa de movimiento */}
      {sign === 'Hola' ? (
        <g stroke="#0f4c81" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 20c1.2-3.5 3.4-6 6-7.5" stroke="#00a896" strokeWidth="2.6" />
          <path d="M48 20c-1.2-3.5-3.4-6-6-7.5" stroke="#00a896" strokeWidth="2.6" />
          <rect x="25" y="48" width="14" height="7" rx="3" fill="#ffffff" />
          <path d="M24 32 20 17a2.8 2.8 0 0 1 5.4-1.4L29 30" fill="#ffffff" />
          <path d="M29 30V14a2.8 2.8 0 0 1 5.6 0v16" fill="#ffffff" />
          <path d="M34.6 30 37 16a2.8 2.8 0 0 1 5.5 1L40 32" fill="#ffffff" />
          <path d="M21 38 14 35a2.8 2.8 0 0 1 2.2-5.2L24 33" fill="#ffffff" />
          <rect x="21" y="29" width="22" height="20" rx="9" fill="#ffffff" />
          <path d="M26 39c3.5-2 8.5-2 12 0" stroke="#94a3b8" strokeWidth="2" />
        </g>
      ) : null}
    </svg>
  )
}
