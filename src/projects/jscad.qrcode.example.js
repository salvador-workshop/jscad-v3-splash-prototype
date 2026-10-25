// 
// toqr - A tiny QR code encoder.
// https://github.com/kitten/toqr
//
// NOTE: The toqr package creates a distribution with
//         toqr.js (COMMONJS require)
//         toqr.mjs (ES import)
const { toQR } = require('toqr/dist/toqr.js')

const jscad = require('@jscad/modeling')

const { cube, cuboid } = jscad.primitives
const { geom3 } = jscad.geometries
const { center, rotateX, rotateZ, translate } = jscad.transforms
const { subtract, union } = jscad.booleans
const { colorize, colorNameToRgb } = jscad.colors
const { measureBoundingBox } = jscad.measurements
const { TAU } = jscad.maths.constants

/*
 * Convert the given pixels (and extent) to a set of cubes.
 *
 * Original logic taken from toqr test suite.
 *
 * NOTE: The pixels are converted to size one(1) to allow scaling
 */
const pixelsToGeom3 = (pixels, extent) => {
  const pixel = cube({size: 1}) // 1 x 1
  const rows = []
  for (let r = 0; r < extent; r++) {
    const row = []

    for (let c = 0; c < extent; c++) {
      if (pixels[r * extent + c]) {
        const offset = [0 + c, 0 + r, 0]
        row.push(translate(offset, pixel))
      } else {
        row.push(geom3.create())
      }
    }

    rows.push(row)
  }
  return union(rows)
}

const getParameterDefinitions = () => [
  { name: 'text', initial: 'openjscad.xyz', type: 'text', caption: 'Text to encode', size: 30 },
]

//
// Use the toqr package to create a 3D QRCODE for the given text.
//
const main = (params) => {
  const pixels = toQR(params.text)
  const extent = Math.sqrt(pixels.length)

  const code3D = center({}, pixelsToGeom3(pixels, extent))

  // create a box to span the code3D
  const bounds = measureBoundingBox(code3D)

  const size = [bounds[1][0] - bounds[0][0], bounds[1][0] - bounds[0][0], bounds[1][1] - bounds[0][1]]
  const boxInner = cuboid({size})
  
  size[0] += 2
  size[1] += 2
  size[2] += 2
  const boxOuter = cuboid({size})

  let box = subtract(boxOuter, boxInner) // hollow
  box = colorize(colorNameToRgb('white'), box)

  // place the code3D on each face of the box
  let face01 = translate([0, size[0] / 2, 0], rotateX(TAU / 4, code3D))
  face01 = colorize(colorNameToRgb('black'), face01)
  let face02 = rotateZ(TAU / 4, face01)
  let face03 = rotateZ(TAU / 4, face02)
  let face04 = rotateZ(TAU / 4, face03)

  let face05 = rotateX(TAU / 4, face01)
  let face06 = rotateX(-TAU / 4, face01)

  return [box, face01, face02, face03, face04, face05, face06]
}

module.exports = { main, getParameterDefinitions }
