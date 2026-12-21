import * as THREE from 'three'

declare module 'three/examples/jsm/loaders/GLTFLoader' {
  export class GLTFLoader {
    load(
      url: string,
      onLoad: (gltf: { scene: THREE.Group }) => void,
      onProgress?: (event: ProgressEvent) => void,
      onError?: (event: ErrorEvent) => void
    ): void
    setDRACOLoader(dracoLoader: DRACOLoader): void
    setMeshoptDecoder(decoder: any): void
  }
}

declare module 'three/examples/jsm/loaders/DRACOLoader' {
  export class DRACOLoader {
    setDecoderPath(path: string): void
  }
}

declare module 'three/examples/jsm/libs/meshopt_decoder.module' {
  export const MeshoptDecoder: any
}

declare module 'three/examples/jsm/controls/OrbitControls' {
  export class OrbitControls {
    constructor(camera: THREE.Camera, domElement: HTMLElement)
    enableDamping: boolean
    dampingFactor: number
    minDistance: number
    maxDistance: number
    minPolarAngle: number
    maxPolarAngle: number
    autoRotate: boolean
    autoRotateSpeed: number
    update(): void
    dispose(): void
  }
}

declare module 'three/examples/jsm/environments/RoomEnvironment' {
  export class RoomEnvironment extends THREE.Scene {}
}
