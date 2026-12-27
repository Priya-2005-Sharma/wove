import { CATEGORIES, COLORS } from '../catalog.js'

const WARMTH = ['Very light', 'Light', 'Medium', 'Warm']

function describeFormality(formality) {
  if (formality < 1.2) return 'Everyday'
  return formality < 2.2 ? 'Smart enough' : 'Dressy'
}

// The words for a piece's details, such as { warmth: 'Light' }.
export function describePiece(piece) {
  const color = COLORS[piece.primaryColor].label
  const second = COLORS[piece.secondaryColor]?.label.toLowerCase()
  return {
    color: second ? `${color} and ${second}` : color,
    kind: `${CATEGORIES[piece.category].label}, ${piece.subcategory}`,
    warmth: WARMTH[Math.round(piece.warmth)],
    formality: describeFormality(piece.formality),
  }
}

// "2 wears, last 3 days ago"
export function describeWear(timesWorn = 0, daysSinceWorn) {
  if (timesWorn === 0) return 'Not worn yet'
  const times = timesWorn === 1 ? '1 wear' : `${timesWorn} wears`
  if (daysSinceWorn === 0) return `${times}, worn today`
  const days = daysSinceWorn === 1 ? '1 day' : `${daysSinceWorn} days`
  return `${times}, last ${days} ago`
}
