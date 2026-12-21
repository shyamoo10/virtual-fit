export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI
}

export interface SizeMapEntry {
  size: string
  scale: number
}

export function sizeScale(
  size: string,
  sizeMap: Record<string, number>,
  fallback = 1
): number {
  return sizeMap[size] ?? fallback
}
