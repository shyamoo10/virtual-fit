import type { VirtualFitInstance } from '../types'

export interface ColorPickerProps {
  instance: VirtualFitInstance
  colors: { name: string; hex: string }[]
  selectedHex: string
}

export function createColorPicker(props: ColorPickerProps): HTMLElement {
  const { instance, colors, selectedHex } = props

  const container = document.createElement('div')
  container.className = 'vf-color-picker'
  container.setAttribute('aria-label', 'Color picker')

  const swatches: HTMLButtonElement[] = []

  function refresh(): void {
    swatches.forEach((swatch) => {
      const isSelected = swatch.dataset.hex === selectedHex
      swatch.classList.toggle('is-selected', isSelected)
      swatch.setAttribute('aria-checked', String(isSelected))
    })
  }
  void refresh

  colors.forEach(({ name, hex }) => {
    const swatch = document.createElement('button')
    swatch.type = 'button'
    swatch.className = 'vf-color-swatch'
    swatch.dataset.hex = hex
    swatch.style.backgroundColor = hex
    swatch.setAttribute('aria-label', name)
    swatch.setAttribute('aria-checked', String(hex === selectedHex))
    swatch.addEventListener('click', () => {
      instance.setColor(hex)
    })
    swatches.push(swatch)
    container.appendChild(swatch)
  })

  instance.on('colorChanged', (payload) => {
    const hex = (payload as { color: string })?.color
    if (hex) {
      swatches.forEach((swatch) => {
        const isSelected = swatch.dataset.hex === hex
        swatch.classList.toggle('is-selected', isSelected)
        swatch.setAttribute('aria-checked', String(isSelected))
      })
    }
  })

  return container
}
