export type FitMode = 'light' | 'dark'

export type GarmentCategory = 'top' | 'bottom' | 'dress' | 'outerwear'

export interface ThemeColors {
  primary: string
  primaryText: string
  accent: string
  accentDark: string
  neutralDark: string
  bg: string
  surface: string
  surfaceAlt: string
  border: string
  text: string
  textMuted: string
  link: string
  danger: string
  selected: string
  selectedBorder: string
}

export interface ThemeRadius {
  card: string
  control: string
  chip: string
  round: string
}

export interface VirtualFitTheme {
  mode: FitMode
  colors: ThemeColors
  radius: ThemeRadius
  font: string
  shadow: string
  spacing: number
}

import type { SizeMap } from './fitting/sizeMap'

export interface OutfitItem {
  id: string
  name: string
  url: string
  thumbnail?: string
  category: GarmentCategory
  defaultColor?: string
  sizes?: string[]
  sizeMap?: SizeMap
}

export interface VirtualFitOptions {
  avatarUrl: string
  theme?: Partial<VirtualFitTheme>
  mode?: FitMode
  sizes?: string[]
  colors?: { name: string; hex: string }[]
  autoRotate?: boolean
  outfits?: OutfitItem[]
  showUI?: boolean
  bridge?: boolean
}

export type VirtualFitEvent =
  | 'ready'
  | 'progress'
  | 'error'
  | 'outfitChanged'
  | 'sizeChanged'
  | 'colorChanged'
  | 'themeChanged'

export interface VirtualFitInstance {
  loadOutfit: (item: OutfitItem) => void
  swapItem: (item: OutfitItem) => void
  setSize: (size: string) => void
  setColor: (hex: string) => void
  resetCamera: () => void
  setTheme: (theme: Partial<VirtualFitTheme>, mode?: FitMode) => void
  destroy: () => void
  on: (event: VirtualFitEvent, cb: (payload?: unknown) => void) => void
  off: (event: VirtualFitEvent, cb: (payload?: unknown) => void) => void
}

export const defaultTheme: VirtualFitTheme = {
  mode: 'light',
  colors: {
    primary: '#6D28D9',
    primaryText: '#FFFFFF',
    accent: '#2F6FE4',
    accentDark: '#0F2A6B',
    neutralDark: '#374151',
    bg: '#FFFFFF',
    surface: '#F8FAFC',
    surfaceAlt: '#EAF0F8',
    border: '#D1D5DB',
    text: '#111827',
    textMuted: '#4B5563',
    link: '#1D5FA8',
    danger: '#DC143C',
    selected: '#FDE68A',
    selectedBorder: '#F5C451',
  },
  radius: { card: '16px', control: '6px', chip: '4px', round: '999px' },
  font: "Inter, system-ui, 'Segoe UI', Arial, sans-serif",
  shadow: '0 1px 3px rgba(0,0,0,0.08)',
  spacing: 8,
}

export function mergeTheme(
  base: VirtualFitTheme,
  overrides?: Partial<VirtualFitTheme>
): VirtualFitTheme {
  if (!overrides) return base
  return {
    mode: overrides.mode ?? base.mode,
    colors: { ...base.colors, ...overrides.colors },
    radius: { ...base.radius, ...overrides.radius },
    font: overrides.font ?? base.font,
    shadow: overrides.shadow ?? base.shadow,
    spacing: overrides.spacing ?? base.spacing,
  }
}

export function darkTheme(base: VirtualFitTheme): VirtualFitTheme {
  return {
    ...base,
    mode: 'dark',
    colors: {
      ...base.colors,
      bg: '#0F172A',
      surface: '#1E293B',
      surfaceAlt: '#334155',
      border: '#475569',
      text: '#F8FAFC',
      textMuted: '#94A3B8',
    },
  }
}
