import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

export interface LoadProgress {
  url: string
  loaded: number
  total: number
}

const cache = new Map<string, Promise<THREE.Group>>()
let dracoDecoderPath = ''

export function setDracoDecoderPath(path: string): void {
  dracoDecoderPath = path
}

export function disposeModel(model: THREE.Group): void {
  model.traverse((child: THREE.Object3D) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh
      mesh.geometry.dispose()
      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material]
      materials.forEach((m: THREE.Material) => {
        m.dispose()
        for (const key of Object.keys(m)) {
          const val = (m as unknown as Record<string, unknown>)[key]
          if (val && typeof val === 'object' && 'isTexture' in val) {
            ;(val as THREE.Texture).dispose()
          }
        }
      })
    }
  })
}

export function loadModel(
  url: string,
  onProgress?: (event: LoadProgress) => void
): Promise<THREE.Group> {
  if (cache.has(url)) return cache.get(url)!

  const loader = new GLTFLoader()
  if (dracoDecoderPath) {
    const dracoLoader = new DRACOLoader()
    dracoLoader.setDecoderPath(dracoDecoderPath)
    loader.setDRACOLoader(dracoLoader)
  }
  loader.setMeshoptDecoder(MeshoptDecoder)

  const promise = new Promise<THREE.Group>((resolve, reject) => {
    loader.load(
      url,
      (gltf: { scene: THREE.Group }) => {
        const group = gltf.scene
        cache.set(url, Promise.resolve(group))
        resolve(group)
      },
      (xhr: ProgressEvent) => {
        onProgress?.({
          url,
          loaded: xhr.loaded,
          total: xhr.total || 0,
        })
      },
      reject
    )
  })

  cache.set(url, promise)
  return promise
}
