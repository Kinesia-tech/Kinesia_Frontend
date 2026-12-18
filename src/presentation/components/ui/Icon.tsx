import type { ReactNode } from 'react'
import type { IconName } from '@/domain/entities/course'

interface IconProps {
  name: IconName
  size?: number
  strokeWidth?: number
}

const ICON_PATHS: Record<IconName, ReactNode> = {
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
      <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z" />
    </>
  ),
  camera: (
    <>
      <path d="M14.5 6 13 4h-2L9.5 6H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12.5" r="3.5" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  close: <path d="M6 6 18 18M18 6 6 18" />,
  community: (
    <>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M3 20a6 6 0 0 1 12 0M14 15.3A5 5 0 0 1 21 20" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  gamepad: (
    <>
      <rect x="2.5" y="7" width="19" height="10" rx="4.5" />
      <path d="M6.5 12h4M8.5 10v4" />
      <circle cx="15.5" cy="11" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="17.8" cy="13" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  graduation: (
    <>
      <path d="m2.5 9.5 9.5-4.5 9.5 4.5L12 14 2.5 9.5Z" />
      <path d="M6 11.5v4.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4.5" />
      <path d="M21.5 10v5" />
    </>
  ),
  hand: (
    <>
      <path d="M8 11V5.5a1.5 1.5 0 0 1 3 0V10" />
      <path d="M11 9V3.5a1.5 1.5 0 0 1 3 0V10" />
      <path d="M14 9V5a1.5 1.5 0 0 1 3 0v7" />
      <path d="M17 9.5a1.5 1.5 0 0 1 3 0V14c0 4.4-2.8 7-7 7h-1.2a6 6 0 0 1-4.5-2L4 15.4a1.7 1.7 0 0 1 2.4-2.4L8 14.5Z" />
    </>
  ),
  home: (
    <>
      <path d="M3.5 10.5 12 3.5l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M9.5 20v-5.5h5V20" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  lightbulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.2 1 2.1h5c0-.9.3-1.6 1-2.1A6 6 0 0 0 12 3Z" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  play: <path d="m9 7 8 5-8 5Z" />,
  puzzle: (
    <path d="M19 13.5a2 2 0 1 1 0 4v1.5a1 1 0 0 1-1 1h-4.2a2.2 2.2 0 0 0-4.4 0H5a1 1 0 0 1-1-1v-4.2a2.2 2.2 0 0 1 0-4.4V6a1 1 0 0 1 1-1h4.2a2.2 2.2 0 1 1 4.4 0H18a1 1 0 0 1 1 1v4.2a2 2 0 0 0 0 3.3Z" />
  ),
  quiz: (
    <>
      <rect x="6" y="3.5" width="13.5" height="13.5" rx="2.5" />
      <path d="M4.5 8v10a2.5 2.5 0 0 0 2.5 2.5h10" />
      <path d="M10.8 8.5a2 2 0 1 1 2.7 1.8c-.6.3-.8.7-.8 1.4" />
      <circle cx="12.7" cy="14.4" r="0.7" fill="currentColor" stroke="none" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 7v5h-5" />
      <path d="M18.2 17A8 8 0 1 1 20 12" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  spark: (
    <>
      <path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2Z" />
      <path d="m18 14 .7 2.3L21 17l-2.3.7L18 20l-.7-2.3L15 17l2.3-.7Z" />
      <path d="m5 13 .6 1.6L7 15l-1.4.4L5 17l-.6-1.6L3 15l1.4-.4Z" />
    </>
  ),
  spelling: (
    <>
      <path d="M4.5 16.5 8.5 6l4 10.5" />
      <path d="M5.9 13.2h5.2" />
      <path d="m13.5 16.5 2.2 2.2 4.3-4.7" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
}

/**
 * Conjunto de íconos vectoriales de KINESIA.
 */
export function Icon({ name, size = 20, strokeWidth = 2 }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICON_PATHS[name]}
    </svg>
  )
}
