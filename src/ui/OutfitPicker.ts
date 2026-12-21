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

  // Generate a deterministic fallback color from the item id
  function fallbackColor(id: string): string {
    let hash = 0
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash)
    }
    const h = Math.abs(hash) % 360
    return `hsl(${h}, 70%, 60%)`
  }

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

    const thumbWrap = document.createElement('div')
    thumbWrap.className = 'vf-outfit-thumb-wrap'

    const img = document.createElement('img')
    img.className = 'vf-outfit-thumb'
    img.src = item.thumbnail ?? item.url
    img.alt = item.name
    img.loading = 'lazy'

    const fallback = document.createElement('div')
    fallback.className = 'vf-outfit-fallback'
    fallback.style.backgroundColor = fallbackColor(item.id)
    fallback.textContent = item.name.charAt(0).toUpperCase()

    img.onerror = () => {
      img.style.display = 'none'
      fallback.style.display = 'flex'
    }

    thumbWrap.appendChild(img)
    thumbWrap.appendChild(fallback)

    const name = document.createElement('div')
    name.className = 'vf-outfit-name'
    name.textContent = item.name

    card.appendChild(thumbWrap)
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
