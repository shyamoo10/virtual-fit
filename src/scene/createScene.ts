import * as THREE from 'three'
import type { VirtualFitTheme } from '../types'
import { createLights } from './lights'
import { createControls } from './controls'
import { createEnvironment } from './environment'

export interface SceneAPI {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  container: HTMLElement
  setBackground: (surface: string, bg: string) => void
  dispose: () => void
}

export function createScene(
  container: HTMLElement,
  theme: VirtualFitTheme
): SceneAPI {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(
    container.clientWidth || 300,
    container.clientHeight || 300
  )
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const canvas = renderer.domElement
  canvas.classList.add('vf-canvas')
  container.classList.add('vf-container')
  container.appendChild(canvas)

  const scene = new THREE.Scene()

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
  camera.position.set(0, 1.6, 3)

  createLights().forEach((l) => scene.add(l))

  const { environment, pmremGenerator } = createEnvironment(renderer)
  scene.environment = environment

  const controls = createControls(camera, canvas)

  let animationId: number | null = null
  let isPaused = false
  let autoRotateIdle: ReturnType<typeof setTimeout> | null = null

  function resumeAutoRotate() {
    controls.autoRotate = true
  }

  canvas.addEventListener('pointerdown', () => {
    controls.autoRotate = false
    if (autoRotateIdle) clearTimeout(autoRotateIdle)
    autoRotateIdle = setTimeout(resumeAutoRotate, 3000)
  })

  function render() {
    if (isPaused) return
    controls.update()
    renderer.render(scene, camera)
    animationId = requestAnimationFrame(render)
  }
  render()

  const resizeObserver = new ResizeObserver(() => {
    const rect = container.getBoundingClientRect()
    camera.aspect = rect.width / rect.height
    camera.updateProjectionMatrix()
    renderer.setSize(rect.width, rect.height)
  })
  resizeObserver.observe(container)

  const intersectionObserver = new IntersectionObserver((entries) => {
    isPaused = (entries[0]?.intersectionRatio ?? 0) <= 0
    if (!isPaused) render()
  })
  intersectionObserver.observe(container)

  const onVisibilityChange = () => {
    isPaused = document.hidden
    if (!isPaused) render()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)

  canvas.addEventListener('webglcontextlost', (event: Event) => {
    event.preventDefault()
    isPaused = true
  })
  canvas.addEventListener('webglcontextrestored', () => {
    isPaused = false
    render()
  })

  function setBackground(surfaceHex: string, bgHex: string) {
    const surface = parseInt(surfaceHex.slice(1), 16)
    const bg = parseInt(bgHex.slice(1), 16)
    const gradCanvas = document.createElement('canvas')
    gradCanvas.width = 2
    gradCanvas.height = 1
    const ctx = gradCanvas.getContext('2d')
    if (!ctx) {
      scene.background = new THREE.Color(surface)
      return
    }
    const grad = ctx.createLinearGradient(0, 0, 2, 0)
    grad.addColorStop(0, `#${surface.toString(16).padStart(6, '0')}`)
    grad.addColorStop(1, `#${bg.toString(16).padStart(6, '0')}`)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 2, 1)
    const tex = new THREE.CanvasTexture(gradCanvas)
    tex.colorSpace = THREE.SRGBColorSpace
    scene.background = tex
  }

  function dispose() {
    if (animationId) cancelAnimationFrame(animationId)
    resizeObserver.disconnect()
    intersectionObserver.disconnect()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    controls.dispose()
    pmremGenerator.dispose()
    renderer.dispose()
    scene.environment?.dispose?.()
    while (container.firstChild) {
      container.removeChild(container.firstChild)
    }
    container.classList.remove('vf-container')
  }

  setBackground(theme.colors.surface, theme.colors.bg)

  return {
    scene,
    camera,
    renderer,
    container,
    setBackground,
    dispose,
  }
}
