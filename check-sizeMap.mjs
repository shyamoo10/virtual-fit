// Unit-style check for sizeMap and bone-name normalization.
// Imports from the built ESM bundle so it tests the real code.
// Runs with plain node (no test framework).

import { buildSizeMap, LETTER_SIZE_MAP, WAIST_SIZE_MAP, sizeScale, normalizeBoneName } from './dist/virtual-fit.esm.js'

let failures = 0
function closeEnough(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 0.0001
  if (typeof a === 'object' && typeof b === 'object') {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)])
    for (const k of keys) if (!closeEnough(a[k], b[k])) return false
    return true
  }
  return a === b
}
function check(name, actual, expected) {
  const ok = closeEnough(actual, expected)
  if (!ok) {
    failures++
    console.error(`FAIL ${name}: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`)
  } else {
    console.log(`PASS ${name}`)
  }
}

// letter size map defaults
check('S scale', sizeScale(LETTER_SIZE_MAP, 'S'), { x: 0.92, y: 0.92, z: 0.92 })
check('M scale', sizeScale(LETTER_SIZE_MAP, 'M'), { x: 1, y: 1, z: 1 })
check('XL scale', sizeScale(LETTER_SIZE_MAP, 'XL'), { x: 1.16, y: 1.16, z: 1.16 })

// numeric waist map
check('waist 26', sizeScale(WAIST_SIZE_MAP, '26'), { x: 0.9, y: 0.9, z: 0.9 })
check('waist 40', sizeScale(WAIST_SIZE_MAP, '40'), { x: 1.18, y: 1.18, z: 1.18 })
check('waist unknown fallback', sizeScale(WAIST_SIZE_MAP, '99'), { x: 1, y: 1, z: 1 })

// custom override
const custom = buildSizeMap(['S'], { S: { size: 'S', scale: { x: 2, y: 2, z: 2 } } })
check('override S', sizeScale(custom, 'S'), { x: 2, y: 2, z: 2 })

// bone name normalization
check('mixamorig:Hips', normalizeBoneName('mixamorig:Hips'), 'Hips')
check('mixamorigHips', normalizeBoneName('mixamorigHips'), 'Hips')
check('plain Hips', normalizeBoneName('Hips'), 'Hips')

console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) failed.`)
process.exit(failures === 0 ? 0 : 1)
