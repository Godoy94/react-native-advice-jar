export const colors = {
  background: '#06140c',
  surface: '#0e2417',
  surfaceAlt: '#153322',
  border: '#245237',
  text: '#f0fdf4',
  textMuted: '#9dc7ab',
  primary: '#fb923c',
  primarySoft: '#4a2610',
  onPrimary: '#2a1204',
  accent: '#86efac',
  success: '#4ade80',
  successSoft: '#12361f',
  danger: '#fb7185',
  dangerSoft: '#451a2b',
  headerBackground: '#0a1d12',
} as const

export type Palette = typeof colors
