const jscad = require('@jscad/modeling')
const { subtract, union } = jscad.booleans
const { circle, roundedRectangle } = jscad.primitives
const { vectorText } = jscad.text
const { measureDimensions } = jscad.measurements
const { hullChain } = jscad.hulls
const { center, translate } = jscad.transforms
const { offset } = jscad.expansions
const { extrudeLinear } = jscad.extrusions
const { colorize, hexToRgb } = jscad.colors

// build the outlines of the given message
const buildOutlineText = (message, height, outlineWidth) => {
  if (message === undefined || message.length === 0) return []

  const lineRadius = outlineWidth / 2
  const lineCorner = circle({ radius: lineRadius })

  // get the line segments for each character
  const lineSegmentPointArrays = vectorText({ x: 0, y: 0, height, input: message })

  // convert the line segments to outlines
  const lineSegments = []
  lineSegmentPointArrays.forEach((segmentPoints) => {
    const corners = segmentPoints.map((point) => translate(point, lineCorner))
    lineSegments.push(hullChain(corners))
  })
  return union(lineSegments)
}

// get the parameter definitions for the design (params to main)
const getParameterDefinitions = () => [
  { name: 'group1', type: 'group', caption: 'Name and Outlines' },
  { name: 'name', initial: 'JSCAD', type: 'text', caption: 'Name', size: 30 },
  { name: 'height', initial: 10, type: 'int', min: 4, max: 64, caption: 'Character Height' },
  { name: 'outlineWidth', initial: 3, type: 'int', min: 1, max: 12, caption: 'Outline Width' },
  { name: 'outlineThickness', initial: 1, type: 'int', min: 1, max: 12, caption: 'Outlne Thickness' },
  { name: 'outlineColor', type: 'color', initial: '#FFFFFF', caption: 'Outline Color:' },

  { name: 'group2', type: 'group', initial: 'closed', caption: 'Base and Rim' },
  { name: 'baseThickness', initial: 3, type: 'int', min: 1, max: 8, caption: 'Base Thickness' },
  { name: 'baseColor', type: 'color', initial: '#FF2600', caption: 'Base Color:' },
  { name: 'rimColor', type: 'color', initial: '#FFFB00', caption: 'Rim Color:' },
]

const main = (params) => {
  // convert colors to RGB
  const outlineColor = hexToRgb(params.outlineColor)
  const baseColor = hexToRgb(params.baseColor)
  const rimColor = hexToRgb(params.rimColor)

  // create the outlines of the name
  const outlineText = center({axes: [true,true,true]}, buildOutlineText(params.name, params.height, params.outlineWidth))
  const outlines = colorize(outlineColor, translate([0, 0, params.baseThickness], extrudeLinear({height: params.outlineThickness}, outlineText)))

  // create the base of the name plate
  const dim = measureDimensions(outlineText)
  const width = dim[0] * 1.1 + params.outlineWidth * 2
  const height = dim[1] * 1.1 + params.outlineWidth * 2
  const baseOutline = roundedRectangle({size: [width, height], roundRadius: params.outlineWidth})
  const base = colorize(baseColor, extrudeLinear({height: params.baseThickness}, baseOutline))

  // create the rim on the name plate
  const rimOutline = subtract(baseOutline, offset({delta: -params.outlineWidth}, baseOutline))
  const rim = colorize(rimColor, translate([0, 0, params.baseThickness], extrudeLinear({height: params.outlineThickness}, rimOutline)))

  return [outlines, base, rim]
}

module.exports = { main, getParameterDefinitions }
