import { useState } from 'react'

interface BrandLogoProps {
  light?: boolean
}

/**
 * Logotipo oficial de KINESIA con respaldo de texto si falla la carga de la imagen.
 */
export function BrandLogo({ light = false }: BrandLogoProps) {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <strong className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-kin'}`}>
        KINESIA
      </strong>
    )
  }

  return (
    <img
      src={light ? '/kinesia/logo-white.webp' : '/kinesia/logo.webp'}
      width={650}
      height={202}
      alt="KINESIA"
      className={`h-auto w-[140px] ${light ? '' : 'mix-blend-multiply'}`}
      onError={() => setHasError(true)}
    />
  )
}
