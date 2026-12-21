export interface LoaderProps {
  visible: boolean
  progress: number
}

export interface LoaderResult {
  container: HTMLElement
  update: (visible: boolean, progress: number) => void
}

export function createLoader(props: LoaderProps): LoaderResult {
  const container = document.createElement('div')
  container.className = 'vf-loader'
  container.setAttribute('aria-label', 'Loading')

  const bar = document.createElement('div')
  bar.className = 'vf-loader-bar'

  const progress = document.createElement('div')
  progress.className = 'vf-loader-progress'
  bar.appendChild(progress)
  container.appendChild(bar)

  function update(visible: boolean, progressVal: number): void {
    container.style.display = visible ? 'block' : 'none'
    progress.style.width = `${Math.round(progressVal)}%`
  }

  update(props.visible, props.progress)

  return { container, update }
}
