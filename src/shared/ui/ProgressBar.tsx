

interface ProgressBarProps {
  value: number
  label: string
}

/**
 * Barra de progreso semántica accesible con el tono turquesa oscuro de KINESIA.
 */
export function ProgressBar({ value, label }: ProgressBarProps) {
  return (
    <progress
      className="h-2 w-full overflow-hidden rounded-full accent-[#087d75] [&::-moz-progress-bar]:bg-[#087d75] [&::-webkit-progress-bar]:bg-slate-100 [&::-webkit-progress-value]:bg-[#087d75]"
      value={value}
      max={100}
      aria-label={label}
    />
  )
}
