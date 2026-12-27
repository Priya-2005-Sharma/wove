// How each clothing colour looks on screen. The names are the keys of COLORS
// in domain/catalog.js, and the values come from the Variant B design.
export const GARMENT_COLORS = {
  white: '#f4f1ea',
  cream: '#e2d8c5',
  navy: '#2b3957',
  denim: '#6f8cb0',
  camel: '#b98c5e',
  brown: '#5f3622',
  tan: '#a3683a',
  black: '#23221f',
  grey: '#8c8a85',
  burgundy: '#7a2330',
  olive: '#414839',
  red: '#b0202a',
  rust: '#a6502b',
  green: '#4e7a50',
  blue: '#3f6fa8',
  pink: '#d99aa5',
  yellow: '#d9b04a',
  purple: '#6b4a80',
}

const DARK = ['navy', 'brown', 'black', 'burgundy', 'olive', 'purple']

// Seams need to be light on dark clothes and dark on light ones.
export function getSeamColor(color) {
  return DARK.includes(color)
    ? 'rgba(255, 255, 255, 0.5)'
    : 'rgba(20, 20, 21, 0.45)'
}
