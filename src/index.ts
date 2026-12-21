import * as THREE from 'three'
import type {
  VirtualFitOptions,
  VirtualFitInstance,
  OutfitItem,
  VirtualFitEvent,
  VirtualFitTheme,
  FitMode,
} from './types'
import { defaultTheme, mergeTheme, darkTheme } from './types'
import { applyTheme, injectStyles } from './theme/applyTheme'
import { createScene, SceneAPI } from './scene/createScene'
import { loadModel } from './loader/loadModel'
import { buildSizeMap, SizeMap, SizeMapEntry, LETTER_SIZE_MAP, WAIST_SIZE_MAP, sizeScale } from './fitting/sizeMap'
import { fitGarment } from './fitting/fitGarment'
import { normalizeBoneName } from './fitting/attach'
import { createUIController } from './ui'
import { setupAndroidBridge } from './bridge/android'

export const version = '0.1.0'

export function init(
  container: HTMLElement,
  options: VirtualFitOptions
): VirtualFitInstance {
  const listeners = new Map<VirtualFitEvent, Set<(payload?: unknown) => void>>()
  let theme = mergeTheme(defaultTheme, options.theme)
  let sceneAPI: SceneAPI | null = null
  let uiController: ReturnType<typeof createUIController> | null = null
  let androidBridge: ReturnType<typeof setupAndroidBridge> | null = null

  let current: {
    group: THREE.Group
    entry: SizeMapEntry
    category: string
    item: OutfitItem
    sizeMap: SizeMap
    currentSize: string
    materials: THREE.Material[]
  } | null = null
  let fadeFrame: ReturnType<typeof setTimeout> | null = null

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

  const testCanvas = document.createElement('canvas')
  const hasWebGL =
    !!testCanvas.getContext('webgl') || !!testCanvas.getContext('webgl2')
  if (!hasWebGL) {
    injectStyles()
    applyTheme(container, theme)
    const msg = document.createElement('div')
    msg.className = 'vf-fallback'
    msg.textContent = 'WebGL is not supported on this device.'
    container.appendChild(msg)
    emit('error', { code: 'WEBGL_UNSUPPORTED', message: 'WebGL is not supported.' })
    return {
      loadOutfit: () => {},
      swapItem: () => {},
      setSize: () => {},
      setColor: () => {},
      resetCamera: () => {},
      setTheme: () => {},
      destroy: () => {
        listeners.clear()
        while (container.firstChild) container.removeChild(container.firstChild)
      },
      on,
      off,
    }
  }

  injectStyles()
  applyTheme(container, theme)

  sceneAPI = createScene(container, theme)

  let avatar: THREE.Group | null = null

  loadModel(options.avatarUrl, (progress) => {
    emit('progress', progress)
  })
    .then((group) => {
      if (!sceneAPI) return
      avatar = group
      sceneAPI.scene.add(group)
      emit('ready', { avatar: group })
    })
    .catch((err) => {
      emit('error', {
        code: 'LOAD_ERROR',
        message: err instanceof Error ? err.message : 'Failed to load avatar.',
      })
    })

  // Bridge: explicit opt-in, or auto when AndroidBridge exists (IIFE/WebView)
  const bridgeEnabled =
    options.bridge !== undefined
      ? options.bridge
      : typeof window !== 'undefined' &&
        !!(window as unknown as { AndroidBridge?: unknown }).AndroidBridge

  // Set up UI after scene is ready
  function maybeSetupUI(): void {
    if (!uiController && options.showUI !== false) {
      uiController = createUIController(container, instance, options)
    }
  }

  function maybeSetupBridge(): void {
    if (!androidBridge && bridgeEnabled) {
      androidBridge = setupAndroidBridge(instance, true)
    }
  }

  function resetCamera(): void {
    if (!sceneAPI) return
    sceneAPI.camera.position.set(0, 1.6, 3)
    sceneAPI.camera.lookAt(0, 0, 0)
  }

  function setTheme(
    overrides: Partial<VirtualFitTheme>,
    mode?: FitMode
  ): void {
    theme = mergeTheme(theme, overrides)
    if (mode) theme.mode = mode
    applyTheme(container, theme)
    if (sceneAPI) {
      sceneAPI.setBackground(theme.colors.surface, theme.colors.bg)
    }
    emit('themeChanged', theme)
  }

  function materialList(mesh: THREE.Mesh): THREE.Material[] {
    return Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  }

  function collectClonedMaterials(group: THREE.Group): THREE.Material[] {
    const materials: THREE.Material[] = []
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        materials.push(...materialList(child as THREE.Mesh))
      }
    })
    return materials
  }

  function applyColor(materials: THREE.Material[], hex: string): void {
    const color = new THREE.Color(hex)
    for (const mat of materials) {
      const standard = mat as THREE.MeshStandardMaterial
      if (standard.color) standard.color.copy(color)
    }
  }

  function setMaterialOpacity(mesh: THREE.Mesh, opacity: number): void {
    for (const mat of materialList(mesh)) {
      const standard = mat as THREE.MeshStandardMaterial
      if (standard.opacity !== undefined) {
        standard.transparent = true
        standard.opacity = opacity
      }
    }
  }

  function disposeOutfit(state: {
    group: THREE.Group
    materials: THREE.Material[]
  }): void {
    if (fadeFrame) {
      clearTimeout(fadeFrame)
      fadeFrame = null
    }
    state.group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.geometry.dispose()
        for (const m of materialList(mesh)) m.dispose()
      }
    })
    state.group.removeFromParent()
  }

  function crossfade(
    from: THREE.Group | null,
    to: THREE.Group | null,
    duration = 200
  ): void {
    if (fadeFrame) clearTimeout(fadeFrame)
    const start = Date.now()

    if (from) {
      from.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) setMaterialOpacity(child as THREE.Mesh, 1)
      })
    }
    if (to) {
      to.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) setMaterialOpacity(child as THREE.Mesh, 0)
      })
    }

    function step() {
      const elapsed = Date.now() - start
      const t = Math.min(elapsed / duration, 1)

      if (from) {
        from.traverse((child) => {
          if ((child as THREE.Mesh).isMesh)
            setMaterialOpacity(child as THREE.Mesh, 1 - t)
        })
      }
      if (to) {
        to.traverse((child) => {
          if ((child as THREE.Mesh).isMesh)
            setMaterialOpacity(child as THREE.Mesh, t)
        })
      }

      if (t < 1) {
        fadeFrame = setTimeout(step, 16)
      } else {
        fadeFrame = null
        if (from) {
          from.traverse((child) => {
            if ((child as THREE.Mesh).isMesh)
              setMaterialOpacity(child as THREE.Mesh, 0)
          })
        }
      }
    }
    fadeFrame = setTimeout(step, 16)
  }

  async function loadOutfit(item: OutfitItem): Promise<void> {
    if (!avatar || !sceneAPI) {
      emit('error', { code: 'NOT_READY', message: 'Avatar not loaded yet.' })
      return
    }

    if (current) {
      disposeOutfit(current)
      current = null
    }

    const sizeMap = buildSizeMap(item.sizes, item.sizeMap)
    const firstSize = Object.keys(sizeMap)[0] ?? 'M'
    const entry = sizeMap[firstSize]
    if (!entry) {
      emit('error', { code: 'INVALID_SIZE', message: `No size entry for "${firstSize}".` })
      return
    }

    let group: THREE.Group
    try {
      group = await loadModel(item.url, (progress) => {
        emit('progress', progress)
      })
    } catch (err) {
      emit('error', {
        code: 'LOAD_ERROR',
        message: err instanceof Error ? err.message : 'Failed to load garment.',
      })
      return
    }

    const garment = group.clone()
    fitGarment(garment, avatar, item.category, entry)

    garment.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        const mats = Array.isArray(mesh.material)
          ? mesh.material.map((m) => m.clone())
          : mesh.material.clone()
        mesh.material = mats
      }
    })

    const materials = collectClonedMaterials(garment)
    applyColor(materials, item.defaultColor ?? '#FFFFFF')

    sceneAPI.scene.add(garment)

    current = {
      group: garment,
      entry,
      category: item.category,
      item,
      sizeMap,
      currentSize: firstSize,
      materials,
    }

    emit('outfitChanged', { item, size: firstSize, color: item.defaultColor })
    maybeSetupUI()
    maybeSetupBridge()
  }

  async function swapItem(item: OutfitItem): Promise<void> {
    if (!avatar || !sceneAPI) {
      emit('error', { code: 'NOT_READY', message: 'Avatar not loaded yet.' })
      return
    }

    const sizeMap = buildSizeMap(item.sizes, item.sizeMap)
    const firstSize = Object.keys(sizeMap)[0] ?? 'M'
    const entry = sizeMap[firstSize]
    if (!entry) {
      emit('error', { code: 'INVALID_SIZE', message: `No size entry for "${firstSize}".` })
      return
    }

    let newGroup: THREE.Group
    try {
      newGroup = await loadModel(item.url, (progress) => {
        emit('progress', progress)
      })
    } catch (err) {
      emit('error', {
        code: 'LOAD_ERROR',
        message: err instanceof Error ? err.message : 'Failed to load garment.',
      })
      return
    }

    const newGarment = newGroup.clone()
    fitGarment(newGarment, avatar, item.category, entry)

    newGarment.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        const mats = Array.isArray(mesh.material)
          ? mesh.material.map((m) => m.clone())
          : mesh.material.clone()
        mesh.material = mats
      }
    })

    const materials = collectClonedMaterials(newGarment)
    applyColor(materials, item.defaultColor ?? '#FFFFFF')
    newGarment.visible = false

    sceneAPI.scene.add(newGarment)

    const oldState = current
    crossfade(oldState ? oldState.group : null, newGarment, 200)

    fadeFrame = setTimeout(() => {
      if (oldState) disposeOutfit(oldState)
      current = {
        group: newGarment,
        entry,
        category: item.category,
        item,
        sizeMap,
        currentSize: firstSize,
        materials,
      }
      emit('outfitChanged', { item, size: firstSize, color: item.defaultColor })
    }, 200)
  }

  function setSize(size: string): void {
    if (!current) return
    const entry = current.sizeMap[size]
    if (!entry) {
      emit('error', { code: 'INVALID_SIZE', message: `Size "${size}" not available.` })
      return
    }
    current.group.scale.set(entry.scale.x, entry.scale.y, entry.scale.z)
    current.group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        const skinned = mesh as THREE.SkinnedMesh
        if (skinned.morphTargetInfluences && entry.morph) {
          const names = mesh.morphTargetDictionary ?? {}
          for (const [name, value] of Object.entries(entry.morph)) {
            const idx = names[name]
            if (idx !== undefined) skinned.morphTargetInfluences[idx] = value
          }
        }
      }
    })
    current.entry = entry
    current.currentSize = size
    current.group.updateMatrixWorld()
    emit('sizeChanged', { size, entry })
  }

  function setColor(hex: string): void {
    if (!current) return
    applyColor(current.materials, hex)
    emit('colorChanged', { color: hex })
  }

  const instance: VirtualFitInstance = {
    loadOutfit,
    swapItem,
    setSize,
    setColor,
    resetCamera,
    setTheme,
    destroy: () => {
      if (fadeFrame) clearTimeout(fadeFrame)
      if (current) disposeOutfit(current)
      androidBridge?.destroy()
      uiController?.destroy()
      sceneAPI?.dispose()
      sceneAPI = null
      avatar = null
      listeners.clear()
      while (container.firstChild) {
        container.removeChild(container.firstChild)
      }
      container.classList.remove('vf-container')
    },
    on,
    off,
  }

  maybeSetupUI()
  maybeSetupBridge()

  return instance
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
}

export {
  buildSizeMap,
  LETTER_SIZE_MAP,
  WAIST_SIZE_MAP,
  sizeScale,
  normalizeBoneName,
  type SizeMap,
  type SizeMapEntry,
}
