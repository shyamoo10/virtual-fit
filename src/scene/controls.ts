import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export function createControls(
  camera: THREE.Camera,
  domElement: HTMLElement
): OrbitControls {
  const controls = new OrbitControls(camera, domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.06
  controls.minDistance = 1.5
  controls.maxDistance = 8
  controls.minPolarAngle = 0.2
  controls.maxPolarAngle = 1.5
  controls.autoRotate = true
  controls.autoRotateSpeed = 1.2
  return controls
}
