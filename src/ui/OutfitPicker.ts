import type { OutfitItem, VirtualFitInstance } from '../types'

export interface OutfitPickerProps {
  instance: VirtualFitInstance
  outfits: OutfitItem[]
  selectedId: string | null
}

export function createOutfitPicker(props: OutfitPickerProps): HTMLElement {
  const { instance, outfits, selectedId } = props

  const container = document.createElement('div')
  container.className = 'vf-outfit-picker'
  container.setAttribute('aria-label', 'Outfit picker')

  const cards: HTMLButtonElement[] = []

  function refresh(): void {
    cards.forEach((card) => {
      const isSelected = card.dataset.id === selectedId
      card.classList.toggle('is-selected', isSelected)
      card.setAttribute('aria-pressed', String(isSelected))
    })
  }
  void refresh

  outfits.forEach((item) => {
    const card = document.createElement('button')
    card.type = 'button'
    card.className = 'vf-outfit-card'
    card.dataset.id = item.id
    card.setAttribute('aria-pressed', String(item.id === selectedId))

    const thumb = document.createElement('img')
    thumb.className = 'vf-outfit-thumb'
    thumb.src = item.url
    thumb.alt = item.name
    thumb.loading = 'lazy'

    const name = document.createElement('div')
    name.className = 'vf-outfit-name'
    name.textContent = item.name

    card.appendChild(thumb)
    card.appendChild(name)
    cards.push(card)
    container.appendChild(card)

    card.addEventListener('click', () => {
      instance.swapItem(item)
    })
  })

  instance.on('outfitChanged', (payload) => {
    const id = (payload as { item: OutfitItem })?.item?.id
    if (id) {
      cards.forEach((card) => {
        const isSelected = card.dataset.id === id
        card.classList.toggle('is-selected', isSelected)
        card.setAttribute('aria-pressed', String(isSelected))
      })
    }
  })

  return container
}
