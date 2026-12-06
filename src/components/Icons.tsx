import type { ComponentChildren } from 'preact'

// Small inline line icons, drawn on a 24px grid with a 1.6px stroke. Inline so
// they are part of the precached bundle and follow the text colour.

function Svg({ children, size = 20, fill = false }: { children: ComponentChildren; size?: number; fill?: boolean }) {
  return (
    <svg
      class="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke={fill ? 'none' : 'currentColor'}
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

type P = { size?: number }

export const ChevronRight = ({ size = 16 }: P) => (
  <Svg size={size}>
    <path d="M9 5l7 7-7 7" />
  </Svg>
)
export const ChevronLeft = ({ size = 16 }: P) => (
  <Svg size={size}>
    <path d="M15 5l-7 7 7 7" />
  </Svg>
)
export const Play = ({ size = 16 }: P) => (
  <Svg size={size} fill>
    <path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11.3-6.8a1 1 0 0 0 0-1.72L9.5 4.34A1 1 0 0 0 8 5.2z" />
  </Svg>
)
export const Stop = ({ size = 16 }: P) => (
  <Svg size={size} fill>
    <rect x="6" y="6" width="12" height="12" rx="2.5" />
  </Svg>
)
export const Download = ({ size = 18 }: P) => (
  <Svg size={size}>
    <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14" />
  </Svg>
)
export const Check = ({ size = 16 }: P) => (
  <Svg size={size}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Svg>
)
export const External = ({ size = 14 }: P) => (
  <Svg size={size}>
    <path d="M9 6h9v9M18 6L7 17" />
  </Svg>
)
export const Pencil = ({ size = 16 }: P) => (
  <Svg size={size}>
    <path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5 4 20zM14.5 6l3 3" />
  </Svg>
)
export const Plus = ({ size = 18 }: P) => (
  <Svg size={size}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
)

/* Tab bar */
/** Eight-pointed star (two rotated squares), the same mark as the app icon. */
export const StarMark = ({ size = 24 }: P) => (
  <Svg size={size}>
    <rect x="5.6" y="5.6" width="12.8" height="12.8" rx="0.6" />
    <rect x="5.6" y="5.6" width="12.8" height="12.8" rx="0.6" transform="rotate(45 12 12)" />
  </Svg>
)
export const StepsIcon = ({ size = 24 }: P) => (
  <Svg size={size}>
    <circle cx="5.5" cy="6" r="1.6" />
    <circle cx="5.5" cy="12" r="1.6" />
    <circle cx="5.5" cy="18" r="1.6" />
    <path d="M10.5 6h9M10.5 12h9M10.5 18h9" />
  </Svg>
)
export const BookIcon = ({ size = 24 }: P) => (
  <Svg size={size}>
    <path d="M12 6.5C10.2 5.2 7.6 4.6 4 4.8v13c3.6-.2 6.2.4 8 1.7 1.8-1.3 4.4-1.9 8-1.7v-13c-3.6-.2-6.2.4-8 1.7zM12 6.5v13" />
  </Svg>
)
export const AskIcon = ({ size = 24 }: P) => (
  <Svg size={size}>
    <path d="M4.5 6.8A2.8 2.8 0 0 1 7.3 4h9.4a2.8 2.8 0 0 1 2.8 2.8v6.4a2.8 2.8 0 0 1-2.8 2.8H11l-4.2 3.4V16h.1-.6a2.8 2.8 0 0 1-2.8-2.8z" />
    <path d="M9.8 8.6a2.3 2.3 0 0 1 4.4.9c0 1.5-2.2 1.8-2.2 3M12 14.6h.01" />
  </Svg>
)
export const MoreIcon = ({ size = 24 }: P) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M8 12h.01M12 12h.01M16 12h.01" stroke-width="2.2" />
  </Svg>
)
