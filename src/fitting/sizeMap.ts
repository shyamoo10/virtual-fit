export type SizeScale = { x: number; y: number; z: number }

export interface SizeMapEntry {
  size: string
  scale: SizeScale
  morph?: Record<string, number>
}

export interface SizeMap {
  [size: string]: SizeMapEntry
}

export const LETTER_SIZE_MAP: SizeMap = {
  S: { size: 'S', scale: { x: 0.92, y: 0.92, z: 0.92 } },
  M: { size: 'M', scale: { x: 1, y: 1, z: 1 } },
  L: { size: 'L', scale: { x: 1.08, y: 1.08, z: 1.08 } },
  XL: { size: 'XL', scale: { x: 1.16, y: 1.16, z: 1.16 } },
}

export const WAIST_SIZE_MAP: SizeMap = {}
for (let waist = 26; waist <= 40; waist += 2) {
  const scale = 0.9 + (waist - 26) * 0.02
  WAIST_SIZE_MAP[String(waist)] = {
    size: String(waist),
    scale: { x: scale, y: scale, z: scale },
  }
}

export function buildSizeMap(
  itemSizes?: string[],
  override?: SizeMap
): SizeMap {
  const base: SizeMap = {}
  const keys = itemSizes?.length
    ? itemSizes
    : Object.keys(LETTER_SIZE_MAP)
  for (const size of keys) {
    const entry = override?.[size] ?? LETTER_SIZE_MAP[size] ?? WAIST_SIZE_MAP[size]
    if (entry) base[size] = entry
  }
  return base
}

export function sizeScale(
  sizeMap: SizeMap,
  size: string,
  fallbackScale: SizeScale = { x: 1, y: 1, z: 1 }
): SizeScale {
  return sizeMap[size]?.scale ?? fallbackScale
}
