import { generateLooks } from './generateLooks.js'
import {
  createLook,
  findLook,
  getLookPieces,
  getOutfitKey,
} from './look.js'
import { pickExtras } from './pickExtras.js'
import { recommendLooks } from './recommendLooks.js'
import { getDaysSinceWorn, scoreLook } from './scoreLook.js'
import { validateLook } from './validateLook.js'

/*
  The rules behind Look Studio, where someone builds a look piece by piece.

  A "place" is one square beside the canvas. A dress takes the place of the top.
  pins: the places that must stay as they are, such as ['shoes'].
*/
export const PLACES = ['layer', 'top', 'bottom', 'shoes', 'bag', 'accessory']
export const EXTRA_PLACES = ['bag', 'accessory']
const MAIN_PLACES = ['layer', 'top', 'bottom', 'shoes']

const FORGOTTEN = 7 // days without wearing a piece
const LOOKS_TO_BROWSE = 9

export function getPlace(piece) {
  return piece.category === 'dress' ? 'top' : piece.category
}

// The piece in one of the main places, or null.
export function getPieceAt(look, place) {
  if (place === 'top') return look.slots.dress ?? look.slots.top
  return look.slots[place]
}

function rate(look, context) {
  return { ...look, ...scoreLook(look, context) }
}

function isAvailable(piece) {
  return piece.availability === 'available'
}

function getBest(looks) {
  return looks.reduce(
    (best, look) => (best && best.score >= look.score ? best : look),
    null,
  )
}

// Null if the look cannot be worn, for example because a piece is in the laundry.
function rateIfValid(look, context) {
  return look && validateLook(look).isValid ? rate(look, context) : null
}

/*
  Puts a piece in a place and keeps the rest. A dress takes the bottom away, and
  going back from a dress to a top needs a bottom again, so the best one is
  added. piece: null leaves the place empty, which only a layer can be.
  Gives null if no complete look is possible.
*/
export function changePiece(look, place, piece, pieces, context) {
  const slots = { ...look.slots }
  if (piece?.category === 'dress') {
    Object.assign(slots, { dress: piece, top: null, bottom: null })
  } else {
    slots[place] = piece
    if (place === 'top' || place === 'bottom') slots.dress = null
  }

  const toLook = (chosen) => rateIfValid(createLook(chosen), context)
  const missing =
    !slots.dress && ['top', 'bottom'].find((slot) => !slots[slot])
  if (!missing) return toLook(slots)

  return getBest(
    pieces
      .filter((other) => other.category === missing)
      .map((other) => toLook({ ...slots, [missing]: other }))
      .filter(Boolean),
  )
}

/*
  Everything that can go in one of the main places, and the look each gives.
  isGood: the look has no problems at all.
*/
export function getOptions(look, place, pieces, context) {
  const choices = pieces.filter(
    (piece) => isAvailable(piece) && getPlace(piece) === place,
  )
  if (place === 'layer') choices.push(null)

  return choices
    .map((piece) => ({
      piece,
      look: changePiece(look, place, piece, pieces, context),
    }))
    .filter((option) => option.look)
    .map((option) => ({ ...option, isGood: hasNoProblems(option.look) }))
}

function hasNoProblems(look) {
  return look.reasons.every((reason) => reason.ok)
}

// The one change that helps a look with a problem the most, or null.
export function suggestChange(look, pins, pieces, context) {
  if (hasNoProblems(look)) return null

  const countChanges = (other) =>
    MAIN_PLACES.filter(
      (place) => getPieceAt(other, place)?.id !== getPieceAt(look, place)?.id,
    ).length

  const changes = MAIN_PLACES.filter((place) => !pins.includes(place))
    .flatMap((place) =>
      getOptions(look, place, pieces, context).map((option) => ({
        ...option,
        place,
        score: option.look.score,
      })),
    )
    .filter((change) => countChanges(change.look) === 1)
  const best = getBest(changes)
  return best && best.score > look.score ? best : null
}

// Every look that leaves the pinned places as they are, best first.
function rankWithPins(look, pins, pieces, context) {
  const pinned = pins.filter((place) => MAIN_PLACES.includes(place))
  return recommendLooks(pieces, context, Infinity).filter((other) =>
    pinned.every(
      (place) => getPieceAt(other, place)?.id === getPieceAt(look, place)?.id,
    ),
  )
}

/*
  The next good look, going round the best nine. They differ in their main
  outfit, unless the pins leave only one, and then in the layer and shoes.
  Null when the pins leave nothing else.
*/
export function getNextLook(look, pins, pieces, context) {
  const ranked = rankWithPins(look, pins, pieces, context)
  const isFirstOfItsOutfit = (other, index) =>
    ranked.findIndex((item) => getOutfitKey(item) === getOutfitKey(other)) ===
    index

  const varied = ranked.filter(isFirstOfItsOutfit)
  const looks = (varied.length > 1 ? varied : ranked).slice(0, LOOKS_TO_BROWSE)
  // Without the current look in the list, the position is -1 and it starts at 0.
  const position = looks.findIndex((other) => other.id === look.id)
  const next = looks[(position + 1) % looks.length]
  return next && next.id !== look.id ? next : null
}

// The best look with the piece that has waited longest: { look, place }.
// Null when everything has been worn lately or the pins leave no room.
export function bringBackForgotten(look, pins, pieces, context) {
  const inUse = getLookPieces(look).map((piece) => piece.id)
  const forgotten = pieces
    .filter(
      (piece) =>
        isAvailable(piece) &&
        MAIN_PLACES.includes(getPlace(piece)) &&
        !inUse.includes(piece.id),
    )
    .map((piece) => ({ piece, days: getDaysSinceWorn(piece, context) }))
    .filter(({ days }) => days >= FORGOTTEN)
    // Not "b - a": Infinity - Infinity is not a number.
    .sort((a, b) => (a.days === b.days ? 0 : b.days > a.days ? 1 : -1))

  const ranked = rankWithPins(look, pins, pieces, context)
  for (const { piece } of forgotten) {
    const found = ranked.find((other) =>
      getLookPieces(other).some((item) => item.id === piece.id),
    )
    if (found) return { look: found, place: getPlace(piece) }
  }
  return null
}

/*
  The look to open with: the one asked for, or the best one with a piece, or
  else the best of all. isAsked is false if the wish could not be met.
  Gives null if the wardrobe cannot make any look.
*/
export function getFirstLook({ lookId, pieceId }, pieces, context) {
  const ranked = recommendLooks(pieces, context, Infinity)

  let look = null
  if (lookId) {
    look = rateIfValid(findLook(lookId, pieces), context)
  } else if (pieceId) {
    look = ranked.find((item) =>
      [...getLookPieces(item), ...Object.values(item.extras)].some(
        (piece) => piece?.id === pieceId,
      ),
    )
  }
  const isAsked = Boolean(look) || (!lookId && !pieceId)

  // Someone may have turned down every look, but can still build one here.
  const [any] = generateLooks(pieces)
  look ??= ranked[0] ?? (any && rate(any, context))
  if (!look) return null
  return { look, extras: pickExtras(look, pieces, context), isAsked }
}
