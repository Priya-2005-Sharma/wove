import { COLORS } from '../catalog.js'
import { getLookPieces, SLOTS } from './look.js'

/*
  problems: the look cannot be worn, so it is never generated.
  warnings: it can be worn but does not go together well, so it scores lower.
*/
export function validateLook(look) {
  if (!look?.slots) {
    return { isValid: false, problems: ['This is not a look'], warnings: [] }
  }
  const problems = [...findMissing(look), ...findUnusable(look)]
  return {
    isValid: problems.length === 0,
    problems,
    warnings: findClashes(look),
  }
}

// Needs a top, a bottom and shoes, or a dress and shoes.
function findMissing({ slots }) {
  const problems = []
  if (slots.dress) {
    if (slots.top || slots.bottom) {
      problems.push('A dress replaces the top and bottom')
    }
  } else {
    if (!slots.top) problems.push('Needs a top')
    if (!slots.bottom) problems.push('Needs a bottom')
  }
  if (!slots.shoes) problems.push('Needs shoes')
  return problems
}

function findUnusable({ slots }) {
  const problems = []
  for (const slot of SLOTS) {
    const piece = slots[slot]
    if (!piece) continue
    if (piece.category !== slot) {
      problems.push(`${piece.name} cannot be worn as ${slot}`)
    }
    if (piece.availability === 'laundry') {
      problems.push(`${piece.name} is in the laundry`)
    } else if (piece.availability !== 'available') {
      problems.push(`${piece.name} is not available`)
    }
  }
  return problems
}

export function findClashes(look) {
  const pieces = getLookPieces(look)
  const warnings = []

  const [first, second] = getColors(pieces).filter(
    (color) => !COLORS[color].isNeutral,
  )
  if (second) {
    const other = COLORS[second].label.toLowerCase()
    warnings.push(`${COLORS[first].label} and ${other} compete`)
  }

  if (pieces.filter((piece) => piece.pattern !== 'solid').length > 1) {
    warnings.push('Two patterns compete')
  }
  return warnings
}

// Every colour in the pieces, each listed once. A Set drops repeats.
export function getColors(pieces) {
  const colors = pieces.flatMap((piece) => [
    piece.primaryColor,
    piece.secondaryColor,
  ])
  return [...new Set(colors.filter(Boolean))]
}
