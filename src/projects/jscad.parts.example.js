const { honeycomb } = require("jscad-honeycomb");

const jscad = require('@jscad/modeling')
const { union } = jscad.booleans
const { cuboid } = jscad.primitives
const { center, mirrorX, rotateX, rotateZ, translate } = jscad.transforms
const { TAU } = jscad.maths.constants
const { vec2 } = jscad.maths
const { measureDimensions } = jscad.measurements


const main = () => {
  // options for the honeycomb
  const height = 1
  const radius = 4
  const options = {
    rows: 3,
    columns: 5,
    radius,
    gap: 1,
    height,
  }

  // create the walls of the box
  let wallF = honeycomb(options)
  wallF = rotateX(TAU / 4, wallF)
  wallF = center({}, wallF)

  const xyz = measureDimensions(wallF)

  const wallB = translate([0, xyz[0], 0], rotateZ(TAU / 2, wallF))
  const wallR = translate([xyz[0] / 2, xyz[0] / 2, 0], rotateZ(TAU / 4, wallF))
  const wallL = translate([0, xyz[0], 0], rotateZ(TAU / 2, wallR))

  // create the bottom of the box
  const bWidth = xyz[0] + height
  const bottom = translate([0, bWidth / 2 - height / 2, -xyz[2] / 2 + height / 2], cuboid({size: [bWidth, bWidth, height]}))

  // create the corners of the box
  const point = vec2.scale(vec2.create(), vec2.fromAngleRadians(vec2.create(), TAU / 6 / 2), radius)
  const corner = cuboid({size: [height, height, xyz[2] - point[1]], center: [xyz[0] / 2, 0, -point[1] / 2]})
  const corners = [
    corner,
    translate([0, bWidth - height, 0], corner),
    translate([-bWidth + height, bWidth - height, 0], corner),
    translate([-bWidth + height, 0, 0], corner)
  ]

  // return all pieces as one for printing
  return union( wallF, wallB, wallL, wallR, bottom, corners )
}

module.exports = { main }
