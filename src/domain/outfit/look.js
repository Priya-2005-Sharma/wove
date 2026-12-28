// The places in a look, in the order used for ids. Each slot holds the
// category with the same name.
export const SLOTS = [
  'dress',
  'top',
  'bottom',
  'layer',
  'shoes',
  'bag',
  'accessory',
]

// These appear in every id, even when empty. The others only when used.
const ALWAYS_IN_ID = ['top', 'bottom', 'layer', 'shoes']
const EMPTY = '-'

/*
  The same pieces in the same slots always give the same id, for example:
    top:p1|bottom:p4|layer:-|shoes:p9
    dress:p12|top:-|bottom:-|layer:-|shoes:p9
*/
export function createLookId(slots) {
  return SLOTS.filter((slot) => slots[slot] || ALWAYS_IN_ID.includes(slot))
    .map((slot) => `${slot}:${slots[slot] ? readId(slots[slot]) : EMPTY}`)
    .join('|')
}

// ":" and "|" separate the parts of a look id, so a piece id cannot use them.
function readId(piece) {
  if (typeof piece.id !== 'string' || !/^[^:|]+$/.test(piece.id)) {
    throw new Error(`Not a usable piece id: ${piece.id}`)
  }
  return piece.id
}

// Fills in any missing slots with null and adds the id.
export function createLook(chosen) {
  const slots = {}
  for (const slot of SLOTS) {
    slots[slot] = chosen[slot] ?? null
  }
  return { id: createLookId(slots), slots }
}

// The pieces that are actually worn, without the empty slots.
export function getLookPieces(look) {
  return SLOTS.map((slot) => look.slots[slot]).filter(Boolean)
}

// The bag and accessory beside a recommended look.
export function getExtraIds({ extras }) {
  return Object.values(extras)
    .filter(Boolean)
    .map((piece) => piece.id)
}

// The same for looks with the same main outfit: a dress, or a top and bottom.
export function getOutfitKey({ slots }) {
  return [slots.dress, slots.top, slots.bottom]
    .map((piece) => piece?.id)
    .join()
}

// Keeps the first look of each main outfit, so the best one in a sorted list.
export function keepOnePerOutfit(looks) {
  const seen = new Set()
  return looks.filter((look) => {
    const key = getOutfitKey(look)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

// Turns an id back into a look. Gives null if the id is not in the right form,
// or if one of its pieces is no longer in the wardrobe.
export function findLook(lookId, pieces) {
  const chosen = {}
  for (const part of lookId.split('|')) {
    const [slot, pieceId] = part.split(':')
    if (pieceId === EMPTY) continue

    const piece = pieces.find((candidate) => candidate.id === pieceId)
    if (!piece) return null
    chosen[slot] = piece
  }

  const look = createLook(chosen)
  return look.id === lookId ? look : null
}
