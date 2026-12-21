export interface ButtonProps {
  label: string
  onClick: () => void
  variant?: 'primary' | 'secondary'
  disabled?: boolean
}

export function createButton(props: ButtonProps): HTMLButtonElement {
  const { label, onClick, variant = 'secondary', disabled = false } = props

  const button = document.createElement('button')
  button.type = 'button'
  button.className = `vf-button vf-button-${variant}`
  button.textContent = label
  button.disabled = disabled
  button.addEventListener('click', onClick)
  return button
}
