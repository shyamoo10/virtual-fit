import type {
  VirtualFitOptions,
  VirtualFitInstance,
  OutfitItem,
  VirtualFitEvent,
  VirtualFitTheme,
  FitMode,
  GarmentCategory,
} from './types'
import { defaultTheme, mergeTheme, darkTheme } from './types'

export const version = '0.1.0'

export function init(
  container: HTMLElement,
  options: VirtualFitOptions
): VirtualFitInstance {
  void container
  void options
  const listeners = new Map<VirtualFitEvent, Set<(payload?: unknown) => void>>()

  function on(event: VirtualFitEvent, cb: (payload?: unknown) => void): void {
    let set = listeners.get(event)
    if (!set) {
      set = new Set()
      listeners.set(event, set)
    }
    set.add(cb)
  }

  function off(event: VirtualFitEvent, cb: (payload?: unknown) => void): void {
    listeners.get(event)?.delete(cb)
  }

  function emit(event: VirtualFitEvent, payload?: unknown): void {
    listeners.get(event)?.forEach((cb) => cb(payload))
  }

  function loadOutfit(_item: OutfitItem): void {
    emit('error', { code: 'NOT_IMPLEMENTED', message: 'loadOutfit is implemented in stage 3.' })
  }

  function swapItem(_item: OutfitItem): void {
    emit('error', { code: 'NOT_IMPLEMENTED', message: 'swapItem is implemented in stage 3.' })
  }

  function setSize(_size: string): void {
    emit('error', { code: 'NOT_IMPLEMENTED', message: 'setSize is implemented in stage 3.' })
  }

  function setColor(_hex: string): void {
    emit('error', { code: 'NOT_IMPLEMENTED', message: 'setColor is implemented in stage 3.' })
  }

  function resetCamera(): void {}

  function setTheme(_theme: Partial<VirtualFitTheme>, _mode?: FitMode): void {}

  function destroy(): void {
    listeners.clear()
  }

  return {
    loadOutfit,
    swapItem,
    setSize,
    setColor,
    resetCamera,
    setTheme,
    destroy,
    on,
    off,
  }
}

export const VirtualFit = {
  init,
  version,
  defaultTheme,
  mergeTheme,
  darkTheme,
}

export type {
  VirtualFitOptions,
  OutfitItem,
  VirtualFitTheme,
  VirtualFitInstance,
  VirtualFitEvent,
  FitMode,
  GarmentCategory,
}
