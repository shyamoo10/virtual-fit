import * as THREE from 'three'

export function createLights(): THREE.Object3D[] {
  const ambient = new THREE.AmbientLight(0xffffff, 0.25)

  const key = new THREE.DirectionalLight(0xffffff, 1.1)
  key.position.set(3, 5, 2)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.camera.left = -4
  key.shadow.camera.right = 4
  key.shadow.camera.top = 4
  key.shadow.camera.bottom = -4

  const fill = new THREE.DirectionalLight(0xffffff, 0.45)
  fill.position.set(-2.5, 2, -1.5)

  const rim = new THREE.DirectionalLight(0xffffff, 0.7)
  rim.position.set(0, 3, -3)

  return [ambient, key, fill, rim]
}
