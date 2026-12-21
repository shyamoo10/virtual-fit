import * as THREE from 'three'

export function normalizeBoneName(name: string): string {
  return name.replace(/^mixamorig:/i, '').replace(/^mixamorig/i, '')
}

export function findBoneByName(
  skeleton: THREE.Skeleton,
  name: string
): THREE.Bone | null {
  const normalized = normalizeBoneName(name)
  for (const bone of skeleton.bones) {
    if (normalizeBoneName(bone.name) === normalized) return bone
  }
  return null
}

export function findBoneInGroup(
  root: THREE.Object3D,
  name: string
): THREE.Bone | null {
  let result: THREE.Bone | null = null
  root.traverse((child) => {
    if (result) return
    if (child.type === 'Bone' && normalizeBoneName(child.name) === normalizeBoneName(name)) {
      result = child as THREE.Bone
    }
  })
  return result
}

export const CATEGORY_ATTACH_BONE: Record<string, string> = {
  bottom: 'Hips',
  top: 'Spine2',
  dress: 'Hips',
  outerwear: 'Spine2',
}

export const CATEGORY_HIDE_MESH_KEYWORDS: Record<string, string[]> = {
  bottom: ['trouser', 'pant', 'leg', 'short'],
  top: ['torso', 'chest', 'shirt'],
  dress: ['body', 'torso'],
  outerwear: ['torso', 'chest'],
}
