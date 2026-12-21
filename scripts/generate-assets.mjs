// Generates valid skinned GLB files for the demo without browser APIs.
// Run: node scripts/generate-assets.mjs
//
// Produces:
// - avatar.glb: box body mesh skinned to a 9-joint skeleton
// - jeans.glb, top.glb, dress.glb: box garments with bone-named nodes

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

function save(name, glbBuffer) {
  fs.writeFileSync(path.join(ASSETS_DIR, name), glbBuffer)
  console.log(`Wrote demo/assets/${name} (${(glbBuffer.length / 1024).toFixed(1)} KB)`)
}

// ---- Avatar skeleton joints ----
const JOINTS = [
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

const jointIndex = {}
JOINTS.forEach((j, i) => { jointIndex[j.name] = i })

// ---- Box geometry (8 vertices, 36 indices) ----
const BOX_POS = [
  -0.2, -0.35, -0.17,  0.2, -0.35, -0.17, -0.2, 0.35, -0.17,  0.2, 0.35, -0.17,
  -0.2, -0.35,  0.17,  0.2, -0.35,  0.17, -0.2, 0.35,  0.17,  0.2, 0.35,  0.17,
]
const BOX_INDICES = [
  0, 1, 2, 1, 3, 2,   // front
  4, 6, 5, 6, 7, 5,   // back
  0, 2, 6, 0, 6, 4,   // left
  1, 3, 7, 1, 7, 5,   // right
  0, 4, 5, 0, 5, 1,   // bottom
  2, 3, 7, 2, 7, 6,   // top
]

// ---- Build binary data for a skinned box ----
function buildSkinnedBoxBin(vertOffsetY, jointCount) {
  const parts = []

  // Positions: 8 vertices × 3 floats
  const posData = Buffer.alloc(BOX_POS.length * 4)
  for (let i = 0; i < BOX_POS.length; i++) {
    let v = BOX_POS[i]
    if ((i + 1) % 3 === 2) v += vertOffsetY // Y component
    posData.writeFloatLE(v, i * 4)
  }
  parts.push(posData)

  // Skin joints: 8 vertices × VEC4 unsigned byte (all influenced by joint 0)
  const jointData = Buffer.alloc(8 * 4)
  for (let i = 0; i < 8; i++) {
    jointData.writeUInt8(0, i * 4)
    jointData.writeUInt8(0, i * 4 + 1)
    jointData.writeUInt8(0, i * 4 + 2)
    jointData.writeUInt8(0, i * 4 + 3)
  }
  parts.push(jointData)

  // Skin weights: 8 vertices × VEC4 float (weight 1.0 on joint 0)
  const weightData = Buffer.alloc(8 * 16)
  for (let i = 0; i < 8; i++) {
    weightData.writeFloatLE(1.0, i * 16)
    weightData.writeFloatLE(0.0, i * 16 + 4)
    weightData.writeFloatLE(0.0, i * 16 + 8)
    weightData.writeFloatLE(0.0, i * 16 + 12)
  }
  parts.push(weightData)

  // Indices
  const idxData = Buffer.alloc(BOX_INDICES.length * 2)
  for (let i = 0; i < BOX_INDICES.length; i++) {
    idxData.writeUInt16LE(BOX_INDICES[i], i * 2)
  }
  parts.push(idxData)

  // Inverse bind matrices: jointCount × MAT4 (identity)
  const ibmData = Buffer.alloc(jointCount * 64)
  for (let i = 0; i < jointCount; i++) {
    const base = i * 64
    ibmData.writeFloatLE(1, base)
    ibmData.writeFloatLE(0, base + 4)
    ibmData.writeFloatLE(0, base + 8)
    ibmData.writeFloatLE(0, base + 12)
    ibmData.writeFloatLE(0, base + 16)
    ibmData.writeFloatLE(1, base + 20)
    ibmData.writeFloatLE(0, base + 24)
    ibmData.writeFloatLE(0, base + 28)
    ibmData.writeFloatLE(0, base + 32)
    ibmData.writeFloatLE(0, base + 36)
    ibmData.writeFloatLE(1, base + 40)
    ibmData.writeFloatLE(0, base + 44)
    ibmData.writeFloatLE(0, base + 48)
    ibmData.writeFloatLE(0, base + 52)
    ibmData.writeFloatLE(0, base + 56)
    ibmData.writeFloatLE(1, base + 60)
  }
  parts.push(ibmData)

  return Buffer.concat(parts)
}

// ---- Avatar GLB: skinned box body ----
function buildAvatar() {
  const bin = buildSkinnedBoxBin(0.9, JOINTS.length)

  // Compute byte offsets
  const posLen = BOX_POS.length * 4           // 96
  const jointLen = 8 * 4                       // 32
  const weightLen = 8 * 16                     // 128
  const idxLen = BOX_INDICES.length * 2        // 72
  const ibmLen = JOINTS.length * 64            // 576

  const json = {
    asset: { version: '2.0', generator: 'virtual-fit-demo' },
    scene: 0,
    scenes: [{ nodes: [9] }],
    nodes: JOINTS.map((j, i) => ({
      name: j.name,
      translation: j.pos,
      rotation: [0, 0, 0, 1],
      children: JOINTS
        .filter(k => k.parent === j.name)
        .map(k => jointIndex[k.name]),
    })).concat({
      name: 'body',
      mesh: 0,
      skin: 0,
    }),
    meshes: [{
      primitives: [{
        attributes: { POSITION: 0, JOINTS_0: 1, WEIGHTS_0: 2 },
        indices: 3,
        material: 0,
      }],
    }],
    materials: [{ name: 'body', pbrMetallicRoughness: { baseColorFactor: [0.87, 0.67, 0.53, 1] } }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 8, type: 'VEC3', min: [-0.2, 0.55, -0.17], max: [0.2, 1.25, 0.17] },
      { bufferView: 1, componentType: 5121, count: 8, type: 'VEC4' },
      { bufferView: 2, componentType: 5126, count: 8, type: 'VEC4' },
      { bufferView: 3, componentType: 5123, count: 36, type: 'SCALAR' },
      { bufferView: 4, componentType: 5126, count: JOINTS.length, type: 'MAT4' },
    ],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: posLen },
      { buffer: 0, byteOffset: posLen, byteLength: jointLen },
      { buffer: 0, byteOffset: posLen + jointLen, byteLength: weightLen },
      { buffer: 0, byteOffset: posLen + jointLen + weightLen, byteLength: idxLen },
      { buffer: 0, byteOffset: posLen + jointLen + weightLen + idxLen, byteLength: ibmLen },
    ],
    buffers: [{ byteLength: posLen + jointLen + weightLen + idxLen + ibmLen }],
    skins: [{
      joints: JOINTS.map((_, i) => i),
      skeleton: 0,
      inverseBindMatrices: 4,
    }],
  }

  save('avatar.glb', glb(json, bin))
}

// ---- Garment GLB: simple box mesh (not skinned, just bone-named nodes) ----
function buildGarment(name, color, boneNames) {
  // Binary: just positions + indices (no skinning needed for garments)
  const posLen = BOX_POS.length * 4   // 96
  const idxLen = BOX_INDICES.length * 2  // 72
  const bin = Buffer.concat([
    Buffer.from(BOX_POS.map(v => {
      const b = Buffer.alloc(4); b.writeFloatLE(v, 0); return b
    }).reduce((a, c) => Buffer.concat([a, c]), Buffer.alloc(0))),
    Buffer.from(BOX_INDICES.map(i => {
      const b = Buffer.alloc(2); b.writeUInt16LE(i, 0); return b
    }).reduce((a, c) => Buffer.concat([a, c]), Buffer.alloc(0))),
  ])

  const json = {
    asset: { version: '2.0', generator: 'virtual-fit-demo' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: boneNames.map((bn, i) => ({
      name: bn,
      translation: [0, 0, 0],
      rotation: [0, 0, 0, 1],
      mesh: i === 0 ? 0 : undefined,
    })),
    meshes: [{
      primitives: [{
        attributes: { POSITION: 0 },
        indices: 1,
        material: 0,
      }],
    }],
    materials: [{ name: 'garment', pbrMetallicRoughness: { baseColorFactor: [...color, 1] } }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 8, type: 'VEC3', min: [-0.2, -0.35, -0.17], max: [0.2, 0.35, 0.17] },
      { bufferView: 1, componentType: 5123, count: 36, type: 'SCALAR' },
    ],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: posLen },
      { buffer: 0, byteOffset: posLen, byteLength: idxLen },
    ],
    buffers: [{ byteLength: posLen + idxLen }],
  }

  save(name, glb(json, bin))
}

buildAvatar()
buildGarment('jeans.glb', [0.17, 0.29, 0.48], ['hips', 'leftUpperLeg', 'rightUpperLeg'])
buildGarment('top.glb', [0.43, 0.16, 0.87], ['chest', 'leftShoulder', 'rightShoulder'])
buildGarment('dress.glb', [0.87, 0.08, 0.24], ['hips', 'chest'])

console.log('\nDone. Replace with real rigged GLBs before production.')
