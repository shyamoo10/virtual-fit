import * as THREE from 'three'
import type { SizeMapEntry } from './sizeMap'
import {
  CATEGORY_ATTACH_BONE,
  CATEGORY_HIDE_MESH_KEYWORDS,
  findBoneByName,
} from './attach'

const OFFSET = 0.002

export interface FitResult {
  group: THREE.Group
  skeleton: THREE.Skeleton | null
  attachBone: THREE.Bone | null
}

function cloneMaterial(material: THREE.Material): THREE.Material {
  const clone = material.clone()
  clone.name = `${material.name}-clone`
  return clone
}

function applyMorphTargets(mesh: THREE.Mesh, morph?: Record<string, number>): void {
  if (!morph || !mesh.morphTargetInfluences) return
  const names = mesh.morphTargetDictionary ?? {}
  for (const [name, value] of Object.entries(morph)) {
    const idx = names[name]
    if (idx !== undefined) mesh.morphTargetInfluences[idx] = value
  }
}

function hideAvatarMeshes(avatar: THREE.Group, category: string): void {
  const keywords = CATEGORY_HIDE_MESH_KEYWORDS[category] ?? []
  if (!keywords.length) return
  avatar.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const name = child.name.toLowerCase()
      if (keywords.some((k) => name.includes(k))) {
        ;(child as THREE.Mesh).visible = false
      }
    }
  })
}

export function fitGarment(
  garment: THREE.Group,
  avatar: THREE.Group,
  category: string,
  entry: SizeMapEntry
): FitResult {
  garment.scale.set(entry.scale.x, entry.scale.y, entry.scale.z)
  garment.updateMatrixWorld()

  const skeleton = findAvatarSkeleton(avatar)
  let attachBone: THREE.Bone | null = null

  if (skeleton) {
    const attachBoneName = CATEGORY_ATTACH_BONE[category] ?? 'Hips'
    attachBone = findBoneByName(skeleton, attachBoneName)
    if (attachBone) {
      attachBone.add(garment)
    }
  }

  if (!attachBone) {
    // fallback: attach to avatar root so it stays with the avatar
    avatar.add(garment)
  }

  hideAvatarMeshes(avatar, category)
  garment.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(cloneMaterial)
        : cloneMaterial(mesh.material)
      applyMorphTargets(mesh, entry.morph)
    }
  })

  // small normal-offset nudge to reduce z-fighting against the body
  garment.position.add(new THREE.Vector3(0, 0, OFFSET))
  garment.updateMatrixWorld()

  return { group: garment, skeleton, attachBone }
}

function findAvatarSkeleton(avatar: THREE.Group): THREE.Skeleton | null {
  let result: THREE.Skeleton | null = null
  avatar.traverse((child) => {
    if (result) return
    if ((child as THREE.SkinnedMesh).isSkinnedMesh && (child as THREE.SkinnedMesh).skeleton) {
      result = (child as THREE.SkinnedMesh).skeleton
    }
  })
  return result
}
