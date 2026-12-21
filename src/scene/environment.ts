import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export function createEnvironment(
  renderer: THREE.WebGLRenderer
): { environment: THREE.Texture; pmremGenerator: THREE.PMREMGenerator } {
  const pmremGenerator = new THREE.PMREMGenerator(renderer)
  pmremGenerator.compileEquirectangularShader()
  const environment = pmremGenerator.fromScene(new RoomEnvironment()).texture
  return { environment, pmremGenerator }
}
