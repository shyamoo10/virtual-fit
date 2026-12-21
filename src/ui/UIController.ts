import type {
  VirtualFitInstance,
  VirtualFitOptions,
} from '../types'
import { createSizePicker } from './SizePicker'
import { createColorPicker } from './ColorPicker'
import { createOutfitPicker } from './OutfitPicker'
import { createLoader } from './Loader'

export interface UIController {
  container: HTMLElement
  update: (visible: boolean, progress: number) => void
  destroy: () => void
}

export function createUIController(
  mountContainer: HTMLElement,
  instance: VirtualFitInstance,
  options: VirtualFitOptions
): UIController | null {
  if (options.showUI === false) return null

  const ui = document.createElement('div')
  ui.className = 'vf-ui'

  // Outfit picker
  const outfits = options.outfits ?? []
  const outfitPicker = createOutfitPicker({
    instance,
    outfits,
    selectedId: null,
  })
  ui.appendChild(outfitPicker)

  // Size picker
  const sizes = options.sizes ?? ['S', 'M', 'L', 'XL']
  const sizePicker = createSizePicker({
    instance,
    sizes,
    selectedSize: sizes[0] ?? '',
  })
  ui.appendChild(sizePicker)

  // Color picker
  const colors = options.colors ?? [{ name: 'Default', hex: '#FFFFFF' }]
  const colorPicker = createColorPicker({
    instance,
    colors,
    selectedHex: colors[0]?.hex ?? '#FFFFFF',
  })
  ui.appendChild(colorPicker)

  // Loader
  const { container: loaderContainer, update } = createLoader({
    visible: false,
    progress: 0,
  })
  ui.appendChild(loaderContainer)

  instance.on('progress', (payload) => {
    const p = (payload as { loaded: number; total: number }) ?? {}
    const percent = p.total ? Math.round((p.loaded / p.total) * 100) : 0
    update(true, percent)
    if (percent >= 100) {
      setTimeout(() => update(false, 0), 300)
    }
  })

  instance.on('error', () => {
    update(false, 0)
  })

  mountContainer.appendChild(ui)

  return {
    container: ui,
    update,
    destroy: () => {
      ui.remove()
    },
  }
}
