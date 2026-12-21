// Generates minimal valid GLB files for the demo without browser APIs.
// Run: node scripts/generate-assets.mjs

import fs from 'node:fs'
import path from 'node:path'

const ASSETS_DIR = path.resolve('demo/assets')
fs.mkdirSync(ASSETS_DIR, { recursive: true })

function chunk(type, data) {
  const len = data.length
  const header = Buffer.alloc(8)
  header.writeUInt32LE(len, 0)
  header.write(type, 4)
  return Buffer.concat([header, data])
}

function glb(json, bin) {
  const jsonChunk = chunk('JSON', Buffer.from(JSON.stringify(json)))
  const chunks = [jsonChunk]
  if (bin) chunks.push(chunk('BIN\x00', bin))
  const total = 12 + chunks.reduce((s, c) => s + c.length, 0)
  const header = Buffer.alloc(12)
  header.write('glTF', 0)
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(total, 8)
  return Buffer.concat([header, ...chunks])
}

function vec3(x, y, z) {
  const b = Buffer.alloc(12)
  b.writeFloatLE(x, 0); b.writeFloatLE(y, 4); b.writeFloatLE(z, 8)
  return b
}

function quat(x, y, z, w) {
  const b = Buffer.alloc(16)
  b.writeFloatLE(x, 0); b.writeFloatLE(y, 4); b.writeFloatLE(z, 8); b.writeFloatLE(w, 12)
  return b
}

function save(name, glbBuffer) {
  fs.writeFileSync(path.join(ASSETS_DIR, name), glbBuffer)
  console.log(`Wrote demo/assets/${name} (${(glbBuffer.length / 1024).toFixed(1)} KB)`)
}

// ---- Avatar GLB: joint hierarchy only (no mesh needed for demo) ----
const avatarJoints = [
  { name: 'hips', parent: null, pos: [0, 0.9, 0] },
  { name: 'spine', parent: 'hips', pos: [0, 0.3, 0] },
  { name: 'chest', parent: 'spine', pos: [0, 0.25, 0] },
  { name: 'neck', parent: 'chest', pos: [0, 0.2, 0] },
  { name: 'head', parent: 'neck', pos: [0, 0.15, 0] },
  { name: 'leftUpperLeg', parent: 'hips', pos: [-0.15, 0, 0] },
  { name: 'rightUpperLeg', parent: 'hips', pos: [0.15, 0, 0] },
  { name: 'leftShoulder', parent: 'chest', pos: [-0.25, 0, 0] },
  { name: 'rightShoulder', parent: 'chest', pos: [0.25, 0, 0] },
]

// Build node tree and compute world positions
const nodeIndex = {}
avatarJoints.forEach((j, i) => { nodeIndex[j.name] = i })

const avatarBin = Buffer.concat(
  avatarJoints.map(j => Buffer.concat([vec3(...j.pos), quat(0, 0, 0, 1)]))
)

const avatarJson = {
  asset: { version: '2.0', generator: 'virtual-fit-demo' },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: avatarJoints.map((j, i) => ({
    name: j.name,
    children: avatarJoints
      .filter(k => k.parent === j.name)
      .map(k => nodeIndex[k.name]),
  })),
  accessors: [
    { bufferView: 0, componentType: 5126, count: avatarJoints.length, type: 'VEC3' },
  ],
  bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: avatarJoints.length * 24 }],
  buffers: [{ byteLength: avatarJoints.length * 24 }],
}

save('avatar.glb', glb(avatarJson, avatarBin))

// ---- Garment GLBs (skinned boxes) ----
function garmentGlb(name, color, boneNames) {
  const joints = boneNames.length
  const JOINT_STRIDE = 28 // 12 (translation) + 16 (rotation)
  const jointData = Buffer.alloc(joints * JOINT_STRIDE)
  for (let i = 0; i < joints; i++) {
    const base = i * JOINT_STRIDE
    jointData.writeFloatLE(0, base)      // tx
    jointData.writeFloatLE(0, base + 4)  // ty
    jointData.writeFloatLE(0, base + 8)  // tz
    jointData.writeFloatLE(0, base + 12) // qx
    jointData.writeFloatLE(0, base + 16) // qy
    jointData.writeFloatLE(0, base + 20) // qz
    jointData.writeFloatLE(1, base + 24) // qw
  }
  // box vertices
  const verts = [-0.2, -0.35, -0.17, 0.2, -0.35, -0.17, -0.2, 0.35, -0.17, 0.2, 0.35, -0.17,
    -0.2, -0.35, 0.17, 0.2, -0.35, 0.17, -0.2, 0.35, 0.17, 0.2, 0.35, 0.17]
  const vertData = Buffer.alloc(96)
  for (let i = 0; i < verts.length; i++) {
    vertData.writeFloatLE(verts[i], i * 4)
  }
  const skinData = Buffer.alloc(96)
  for (let i = 0; i < 24; i++) skinData.writeUInt8(1, i * 4)

  const bin = Buffer.concat([jointData, vertData, skinData])

  const json = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: boneNames.map((bn, i) => ({ name: bn, mesh: 0, skin: 0 })),
    meshes: [{
      primitives: [{
        attributes: { POSITION: 1, JOINTS_0: 2, WEIGHTS_0: 3 },
        material: 0,
      }],
    }],
    materials: [{ name: 'garment', pbrMetallicRoughness: { baseColorFactor: [...color, 1] } }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: joints, type: 'VEC3' },
      { bufferView: 1, componentType: 5126, count: 8, type: 'VEC3' },
      { bufferView: 2, componentType: 5121, count: 24, type: 'VEC4' },
      { bufferView: 3, componentType: 5126, count: 24, type: 'VEC4' },
    ],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: joints * JOINT_STRIDE },
      { buffer: 0, byteOffset: joints * JOINT_STRIDE, byteLength: 96 },
      { buffer: 0, byteOffset: joints * JOINT_STRIDE + 96, byteLength: 96 },
      { buffer: 0, byteOffset: joints * JOINT_STRIDE + 192, byteLength: 96 },
    ],
    buffers: [{ byteLength: joints * JOINT_STRIDE + 288 }],
    skins: [{ joints: boneNames.map((_, i) => i), skeleton: 0 }],
  }

  save(name, glb(json, bin))
}

garmentGlb('jeans.glb', [0.17, 0.29, 0.48], ['hips', 'leftUpperLeg', 'rightUpperLeg'])
garmentGlb('top.glb', [0.43, 0.16, 0.87], ['chest', 'leftShoulder', 'rightShoulder'])
garmentGlb('dress.glb', [0.87, 0.08, 0.24], ['hips', 'chest'])

console.log('\nDone. Replace with real rigged GLBs before production.')
