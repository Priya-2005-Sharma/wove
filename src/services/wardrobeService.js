/*
  The only file screens may ask for data. Today it uses mock data held in
  memory, so changes disappear when the page reloads. Later, each function can
  call the Express API instead, and the screens will not need to change.

  Every function is async because a real server takes time to answer.
*/
import { createMockActivity } from '../data/mock/activity.js'
import { mockOccasions, mockWeather } from '../data/mock/occasions.js'
import { mockPieces } from '../data/mock/pieces.js'
import { mockPreferences } from '../data/mock/preferences.js'
import {
  AVAILABILITY,
  REJECTION_REASONS,
  STYLES,
  VARIETY,
} from '../domain/catalog.js'
import { generateLooks } from '../domain/outfit/generateLooks.js'
import { findLook, getLookPieces } from '../domain/outfit/look.js'
import { recommendLooks } from '../domain/outfit/recommendLooks.js'

const store = {
  pieces: copy(mockPieces),
  preferences: copy(mockPreferences),
  ...createMockActivity(getToday()),
}

// Callers get a copy, so a screen cannot change stored data by accident.
function copy(value) {
  return structuredClone(value)
}

// Today where the person is, as "YYYY-MM-DD".
function getToday() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function requireLook(lookId) {
  const look = findLook(lookId, store.pieces)
  if (!look) throw new Error(`Unknown look: ${lookId}`)
  return look
}

function getPieceIds(look) {
  return getLookPieces(look).map((piece) => piece.id)
}

// Finds something in a list by id, with a clear error if it is not there.
function requireById(list, id, name) {
  const found = list.find((item) => item.id === id)
  if (!found) throw new Error(`Unknown ${name}: ${id}`)
  return found
}

/* Pieces */

export async function getPieces() {
  return copy(store.pieces)
}

// Gives null when there is no such piece.
export async function getPiece(pieceId) {
  return copy(store.pieces.find((piece) => piece.id === pieceId) ?? null)
}

export async function setAvailability(pieceId, availability) {
  if (!AVAILABILITY.includes(availability)) {
    throw new Error(`Unknown availability: ${availability}`)
  }
  const piece = requireById(store.pieces, pieceId, 'piece')
  piece.availability = availability
  return copy(piece)
}

/* Occasions and weather to choose from */

export async function getOccasions() {
  return copy(mockOccasions)
}

export async function getWeatherOptions() {
  return copy(mockWeather)
}

/* Preferences */

export async function getPreferences() {
  return copy(store.preferences)
}

export async function updatePreferences(changes) {
  const updated = { ...store.preferences, ...copy(changes) }
  if (!Object.hasOwn(STYLES, updated.style)) {
    throw new Error(`Unknown style: ${updated.style}`)
  }
  if (!Object.hasOwn(VARIETY, updated.variety)) {
    throw new Error(`Unknown variety: ${updated.variety}`)
  }
  store.preferences = updated
  return copy(store.preferences)
}

/* Looks */

// Every look the available pieces can make, in no special order.
export async function getLooks() {
  return copy(generateLooks(store.pieces))
}

// The best looks first, each with its score, reasons, bag and accessory.
// Without an occasion or weather, it uses the person's usual ones.
export async function getRecommendedLooks({ occasion, weather, limit } = {}) {
  const { preferences, wearHistory, feedback } = store
  const context = {
    occasion: requireById(
      mockOccasions,
      occasion ?? preferences.preferredOccasions[0],
      'occasion',
    ),
    weather: requireById(
      mockWeather,
      weather ?? preferences.usualWeather,
      'weather',
    ),
    preferences,
    wearHistory,
    feedback,
    today: getToday(),
  }
  return copy(recommendLooks(store.pieces, context, limit))
}

/* Saved looks */

export async function getSavedLooks() {
  return copy(store.savedLooks)
}

export async function saveLook(lookId) {
  requireLook(lookId)
  if (!store.savedLooks.some((look) => look.lookId === lookId)) {
    store.savedLooks.push({ lookId, savedOn: getToday() })
  }
  return copy(store.savedLooks)
}

export async function removeSavedLook(lookId) {
  store.savedLooks = store.savedLooks.filter(
    (look) => look.lookId !== lookId,
  )
  return copy(store.savedLooks)
}

/* Wear history */

export async function getWearHistory() {
  return copy(store.wearHistory)
}

export async function logWear(lookId, occasion) {
  requireById(mockOccasions, occasion, 'occasion')
  const entry = {
    id: `w${store.wearHistory.length + 1}`,
    lookId,
    pieceIds: getPieceIds(requireLook(lookId)),
    occasion,
    wornOn: getToday(),
  }
  store.wearHistory.push(entry)
  return copy(entry)
}

/* Feedback */

export async function getFeedback() {
  return copy(store.feedback)
}

// reaction: 'liked' or 'rejected'. A rejection also needs a reason.
export async function addFeedback({
  lookId,
  reaction,
  reason = null,
  occasion,
  weather,
}) {
  if (reaction !== 'liked' && reaction !== 'rejected') {
    throw new Error(`Unknown reaction: ${reaction}`)
  }
  if (reaction === 'rejected' && !Object.hasOwn(REJECTION_REASONS, reason)) {
    throw new Error(`Unknown reason: ${reason}`)
  }
  requireById(mockOccasions, occasion, 'occasion')
  requireById(mockWeather, weather, 'weather')
  const entry = {
    id: `f${store.feedback.length + 1}`,
    lookId,
    pieceIds: getPieceIds(requireLook(lookId)),
    reaction,
    reason,
    occasion,
    weather,
    givenOn: getToday(),
  }
  store.feedback.push(entry)
  return copy(entry)
}
