import type { VirtualFitInstance } from '../types'

export interface SizePickerProps {
  instance: VirtualFitInstance
  sizes: string[]
  selectedSize: string
}

export function createSizePicker(props: SizePickerProps): HTMLElement {
  const { instance, sizes, selectedSize } = props

  const container = document.createElement('div')
  container.className = 'vf-control-group'
  container.setAttribute('aria-label', 'Size picker')

  const label = document.createElement('span')
  label.className = 'vf-control-label'
  label.textContent = 'Size'
  container.appendChild(label)

  const chips: HTMLButtonElement[] = []

  function refresh(): void {
    chips.forEach((chip) => {
      const isSelected = chip.dataset.size === selectedSize
      chip.classList.toggle('is-selected', isSelected)
      chip.setAttribute('aria-pressed', String(isSelected))
    })
  }
  void refresh

  sizes.forEach((size) => {
    const chip = document.createElement('button')
    chip.type = 'button'
    chip.className = 'vf-size-chip'
    chip.dataset.size = size
    chip.textContent = size
    chip.setAttribute('aria-pressed', String(size === selectedSize))
    chip.addEventListener('click', () => {
      instance.setSize(size)
    })
    chips.push(chip)
    container.appendChild(chip)
  })

  instance.on('sizeChanged', (payload) => {
    const size = (payload as { size: string })?.size
    if (size) {
      chips.forEach((chip) => {
        const isSelected = chip.dataset.size === size
        chip.classList.toggle('is-selected', isSelected)
        chip.setAttribute('aria-pressed', String(isSelected))
      })
    }
  })

  return container
}
