import { getLookPieces } from './look.js'

/*
  Works out where each piece goes when a look is laid out flat, as on a table.
  Every number is a percentage of the figure, so one layout fits any size.
  The places come from the Variant B design, except the accessory's, which is
  new because the design has no accessories.
*/

// The figure's height divided by its width.
export const FIGURE_RATIO = 1.13

// Each piece's width divided by its height.
export const PIECE_RATIOS = {
  't-shirt': 1,
  shirt: 1,
  jumper: 1,
  sweatshirt: 1,
  trousers: 0.52,
  jeans: 0.44,
  skirt: 0.68,
  shorts: 0.9,
  'shirt dress': 0.6,
  'midi dress': 0.56,
  jumpsuit: 0.5,
  blazer: 1,
  cardigan: 1,
  coat: 0.72,
  'trench coat': 0.72,
  raincoat: 0.72,
  trainers: 1.1,
  loafers: 1.1,
  boots: 1.1,
  sandals: 1.1,
  tote: 0.7,
  crossbody: 0.76,
  backpack: 0.74,
  scarf: 0.6,
  belt: 1.2,
  hat: 1.2,
  jewellery: 0.8,
}

// Pieces that are shorter than others in the same place.
const HEIGHT_SCALE = {
  't-shirt': 0.94,
  shorts: 0.55,
  blazer: 0.8,
  cardigan: 0.8,
}

const MAX_WIDTH = 58
const EDGE = 2 // how far a piece may reach past the figure's sides

// center: middle of the piece, from the left. top: its top edge.
const PLACES = {
  dress: { center: 36, top: 0, height: 74 },
  top: { center: 40, top: 0, height: 43 },
  bottom: { center: 40, top: 36, height: 60 },
  layer: { center: 71, top: 0, height: 62 },
  shoes: { center: 73, top: 76, height: 20 },
  bag: { center: 80, top: 34, height: 30 },
  accessory: { center: 84, top: 8, height: 18 },
}

// A layer takes the right-hand side, so the other pieces make room for it.
const PLACES_WITH_LAYER = {
  ...PLACES,
  top: { center: 31, top: 0, height: 43 },
  bottom: { center: 31, top: 36, height: 60 },
  shoes: { center: 63, top: 76, height: 20 },
  bag: { center: 87, top: 65, height: 30 },
  accessory: { center: 62, top: 63, height: 12 },
}

// From the back to the front.
const STACKING = ['bottom', 'top', 'dress', 'shoes', 'layer', 'bag', 'accessory']

// extras: the bag and accessory that recommendLooks puts beside a look.
export function layoutLook(look, extras = {}) {
  const places = look.slots.layer ? PLACES_WITH_LAYER : PLACES
  const pieces = getLookPieces({ slots: { ...look.slots, ...pickUsed(extras) } })
  return pieces.map((piece) => placePiece(piece, places[piece.category]))
}

// An empty extra must not hide a bag or accessory that is part of the look.
function pickUsed(extras) {
  return Object.fromEntries(Object.entries(extras).filter(([, piece]) => piece))
}

function placePiece(piece, place) {
  const ratio = PIECE_RATIOS[piece.subcategory] ?? 1
  let height = place.height * (HEIGHT_SCALE[piece.subcategory] ?? 1)
  let width = height * FIGURE_RATIO * ratio

  // Too wide: shrink both sides together so the piece keeps its shape.
  if (width > MAX_WIDTH) {
    height *= MAX_WIDTH / width
    width = MAX_WIDTH
  }

  const left = place.center - width / 2
  return {
    piece,
    left: round(Math.max(-EDGE, Math.min(100 + EDGE - width, left))),
    top: place.top,
    width: round(width),
    height: round(height),
    order: STACKING.indexOf(piece.category) + 1,
  }
}

function round(number) {
  return Math.round(number * 10) / 10
}
