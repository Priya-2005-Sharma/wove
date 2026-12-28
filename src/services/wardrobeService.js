/*
  The only file screens may ask for data. Today it uses mock data held in
  memory, so changes disappear when the page reloads. Later, each function can
  call the Express API instead, and the screens will not need to change.

  Every function is async because a real server takes time to answer.
*/
import { createMockActivity } from '../data/mock/activity.js'
import { mockDemoIds, mockTripNights } from '../data/mock/demo.js'
import { mockOccasions, mockWeather } from '../data/mock/occasions.js'
import { mockPieces } from '../data/mock/pieces.js'
import { mockPreferences } from '../data/mock/preferences.js'
import { mockSamples } from '../data/mock/samples.js'
import { mockExampleLooks, mockStarterIds } from '../data/mock/starters.js'
import {
  AVAILABILITY,
  COMFORT,
  REJECTION_REASONS,
  STYLES,
  VARIETY,
} from '../domain/catalog.js'
import {
  findForgotten,
  readPastWeek,
  suggestTomorrow,
} from '../domain/calendar/yourWeek.js'
import { packTrip } from '../domain/calendar/packTrip.js'
import { browseLooks as browseLooksIn } from '../domain/outfit/browseLooks.js'
import { completeLook } from '../domain/outfit/completeLook.js'
import { findLooksWithPiece } from '../domain/outfit/findLooksWithPiece.js'
import {
  generateLooks,
  getMissingCategories,
} from '../domain/outfit/generateLooks.js'
import { findLook, getLookPieces } from '../domain/outfit/look.js'
import { recommendLooks } from '../domain/outfit/recommendLooks.js'
import { getDaysSinceWorn } from '../domain/outfit/scoreLook.js'
import { swapPiece as swapPieceInLook } from '../domain/outfit/swapPiece.js'
import { countWears } from '../domain/wardrobe/countWears.js'
import { createPiece, findDuplicate } from '../domain/wardrobe/createPiece.js'
import { findNewLooks, pickExamples } from '../domain/wardrobe/findNewLooks.js'
import { readInsights } from '../domain/wardrobe/readInsights.js'
import { readLearning } from '../domain/wardrobe/readLearning.js'

const store = {
  pieces: copy(mockPieces),
  preferences: copy(mockPreferences),
  ...createMockActivity(getToday()),
}

/*
  "Your week" is on screen beside every other screen, so it has to hear when
  one of them changes the clothes, the plans or what was worn.
*/
const listeners = new Set()

// Calls the listener after each such change. Gives a function that stops it.
export function subscribe(listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function announceChange() {
  for (const listener of listeners) listener()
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

// The next id in a list, such as "w7" after "w6". It looks at the highest number
// and not the length, because entries can be removed.
function getNextId(letter, entries) {
  const numbers = entries.map((entry) => Number(entry.id.slice(1)))
  return `${letter}${Math.max(0, ...numbers) + 1}`
}

// Every occasion the person dresses for, in any weather. New looks are counted
// for these: [{ occasion, weather }]
function getSituations() {
  return store.preferences.preferredOccasions.flatMap((id) =>
    mockWeather.map((weather) => ({
      occasion: requireById(mockOccasions, id, 'occasion'),
      weather,
    })),
  )
}

// Everything the outfit rules need to know besides the pieces. Without an
// occasion or weather, it uses the person's usual ones.
function createContext({ occasion, weather }) {
  const { preferences, wearHistory, feedback } = store
  return {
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
  announceChange()
  return copy(piece)
}

export async function renamePiece(pieceId, name) {
  if (!name.trim()) throw new Error('A piece needs a name')
  const piece = requireById(store.pieces, pieceId, 'piece')
  piece.name = name.trim()
  announceChange()
  return copy(piece)
}

// Also removes the saved looks that need the piece. The wear history stays,
// because it says what happened. Give the answer to restorePiece to undo it.
export async function deletePiece(pieceId) {
  const piece = requireById(store.pieces, pieceId, 'piece')
  const needsPiece = ({ lookId }) =>
    getPieceIds(requireLook(lookId)).includes(pieceId)

  const deleted = {
    piece,
    position: store.pieces.indexOf(piece),
    savedLooks: store.savedLooks.filter(needsPiece),
  }
  store.savedLooks = store.savedLooks.filter((saved) => !needsPiece(saved))
  store.pieces = store.pieces.filter((other) => other !== piece)
  announceChange()
  return copy(deleted)
}

export async function restorePiece({ piece, position, savedLooks }) {
  if (store.pieces.some(({ id }) => id === piece.id)) return
  store.pieces.splice(position, 0, copy(piece))
  store.savedLooks.push(...copy(savedLooks))
  announceChange()
}

/* Adding a piece. For the draft, see createPiece. */

// Clothes to try the form with, when there is no photo to hand.
export async function getSamples() {
  return copy(mockSamples)
}

/*
  What a draft would bring, without adding it:
    duplicate  a piece like it that is already there, or null
    lookCount  how many new looks it makes
    examples   the best two of them
*/
export async function previewPiece(draft) {
  const piece = { ...createPiece(draft), id: 'new' }
  const context = createContext({})
  const looks = findNewLooks(piece, store.pieces, context, getSituations())
  return copy({
    duplicate: findDuplicate(piece, store.pieces),
    lookCount: looks.length,
    examples: pickExamples(looks, context, 2),
  })
}

// Ids are never used twice. A deleted piece can come back with Undo, and the
// wear history still names it.
let nextPieceNumber = Number(getNextId('p', store.pieces).slice(1))

// The newest piece comes first in the wardrobe.
export async function addPiece(draft) {
  const piece = { ...createPiece(draft), id: `p${nextPieceNumber}` }
  nextPieceNumber += 1
  store.pieces.unshift(piece)
  announceChange()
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
  announceChange()
  return copy(store.preferences)
}

/*
  What Profile shows:
    preferences
    examples    the best look for each style, such as { relaxed: look }. Null
                when no look can be made
    learning    see readLearning
    pieceCount  every piece, also the archived ones
*/
export async function getProfile() {
  const context = createContext({})
  const examples = Object.keys(STYLES).map((style) => {
    const preferences = { ...store.preferences, style }
    const [best] = recommendLooks(store.pieces, { ...context, preferences }, 1)
    return [style, best ?? null]
  })
  return copy({
    preferences: store.preferences,
    examples: Object.fromEntries(examples),
    learning: readLearning(store.pieces, context),
    pieceCount: store.pieces.length,
  })
}

/* Landing page */

/*
  The clothes on the landing page. They are always the samples, never what the
  person has added.
    pieces  { shirt, trousers, ... }, see demo.js
    trips   [{ nights, pieces }], packed by the same rule as the calendar
*/
export async function getDemo() {
  const context = {
    occasion: mockOccasions[0],
    weather: requireById(mockWeather, 'cool', 'weather'),
    preferences: mockPreferences,
    wearHistory: [],
    feedback: [],
    today: getToday(),
  }
  return copy({
    pieces: Object.fromEntries(
      Object.entries(mockDemoIds).map(([name, id]) => [
        name,
        requireById(mockPieces, id, 'piece'),
      ]),
    ),
    trips: mockTripNights.map((nights) => ({
      nights,
      pieces: packTrip(nights, mockPieces, context).pieces,
    })),
  })
}

/* Setup */

/*
  Everything Setup asks about:
    occasions, styles  [{ id, label, look }], with an example look
    weatherOptions
    pieces             the clothes to start with
*/
export async function getSetup() {
  const withLook = (kind, id, label) => ({
    id,
    label,
    look: findLook(mockExampleLooks[kind][id], mockPieces),
  })
  return copy({
    occasions: mockOccasions.map(({ id, label, phrase }) => ({
      ...withLook('occasions', id, label),
      phrase,
    })),
    styles: Object.entries(STYLES).map(([id, { label }]) =>
      withLook('styles', id, label),
    ),
    weatherOptions: mockWeather,
    pieces: mockStarterIds.map((id) => requireById(mockPieces, id, 'piece')),
  })
}

/*
  Starts a new wardrobe with the answers from Setup. It replaces the clothes and
  everything about them. pieceIds may be empty, for someone who adds their own.
  Gives how many outfits the clothes can make.
*/
export async function finishSetup({
  occasions,
  style,
  avoidedColors,
  weather,
  pieceIds,
}) {
  if (occasions.length === 0) throw new Error('Setup needs an occasion')
  for (const id of occasions) requireById(mockOccasions, id, 'occasion')
  requireById(mockWeather, weather, 'weather')
  if (!STYLES[style]) throw new Error(`Unknown style: ${style}`)
  const pieces = pieceIds.map((id) => requireById(mockPieces, id, 'piece'))

  Object.assign(store, {
    pieces: copy(pieces),
    preferences: {
      ...copy(mockPreferences),
      preferredOccasions: [...occasions],
      preferredColors: [],
      avoidedColors: [...avoidedColors],
      usualWeather: weather,
      style,
    },
    savedLooks: [],
    plans: [],
    wearHistory: [],
    feedback: [],
  })
  announceChange()
  return (await browseLooks('all')).length
}

/* Everything at once */

// Everything Wove holds about the person, to read or to take elsewhere.
export async function getEverything() {
  return copy(store)
}

// Preferences stay, because they say nothing about the clothes.
export async function deleteAllPieces() {
  Object.assign(store, {
    pieces: [],
    savedLooks: [],
    plans: [],
    wearHistory: [],
    feedback: [],
  })
  announceChange()
}

// Puts the sample clothes and their history in place of whatever is there.
export async function restoreSamples() {
  Object.assign(store, {
    pieces: copy(mockPieces),
    ...createMockActivity(getToday()),
  })
  announceChange()
}

/*
  Everything the outfit rules need besides the pieces, for screens where every
  press changes the look and waiting for an answer each time would feel slow.
*/
export async function getLookContext({ occasion, weather } = {}) {
  return copy(createContext({ occasion, weather }))
}

/* Looks */

// Every look the available pieces can make, in no special order.
export async function getLooks() {
  return copy(generateLooks(store.pieces))
}

// The best looks first, each with its score, reasons, bag and accessory.
export async function getRecommendedLooks({ occasion, weather, limit } = {}) {
  const context = createContext({ occasion, weather })
  return copy(recommendLooks(store.pieces, context, limit))
}

// The looks for one filter: 'all', 'saved', 'forgotten' or an occasion's id.
export async function browseLooks(filter) {
  const isList = ['all', 'saved', 'forgotten'].includes(filter)
  const context = createContext({ occasion: isList ? undefined : filter })
  const show = isList ? filter : 'occasion'
  return copy(browseLooksIn(show, store.pieces, context, store.savedLooks))
}

// One look with its score, reasons and extras. Gives null when one of its
// pieces was deleted.
export async function getLook(lookId, { occasion, weather } = {}) {
  const look = findLook(lookId, store.pieces)
  const context = createContext({ occasion, weather })
  return copy(look && completeLook(look, store.pieces, context))
}

// The same look with the next piece in one slot, scored again. Gives null when
// the wardrobe has nothing else for that slot.
export async function swapPiece(lookId, slot, { occasion, weather } = {}) {
  const context = createContext({ occasion, weather })
  return copy(
    swapPieceInLook(requireLook(lookId), slot, store.pieces, context),
  )
}

// The best looks with one piece, for the person's usual occasion and weather.
export async function getLooksWithPiece(pieceId, limit) {
  return copy(
    findLooksWithPiece(pieceId, store.pieces, createContext({}), limit),
  )
}

// The categories that stop any look from being made, such as ['shoes'].
export async function getMissingPieces() {
  return getMissingCategories(store.pieces)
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

/* Plans for the coming days */

export async function getPlans() {
  return copy(store.plans)
}

// Replaces all plans. A look may name a piece that was deleted: that day then
// shows as empty, and comes back if the piece does.
export async function savePlans(plans) {
  for (const { date, occasion } of plans) {
    if (Number.isNaN(Date.parse(date))) throw new Error(`Not a date: ${date}`)
    if (occasion) requireById(mockOccasions, occasion, 'occasion')
  }
  store.plans = copy(plans)
  announceChange()
  return copy(store.plans)
}

/*
  What "Your week" shows, for the person's usual occasion and weather:
    today, days   the last seven days, see readPastWeek
    forgotten     see findForgotten
    tomorrow      see suggestTomorrow, or null until a look is worn today
*/
export async function getYourWeek() {
  const context = createContext({})
  const calendar = { ...store, occasions: mockOccasions, context }
  const days = readPastWeek(calendar)
  const wornLook = days.at(-1).look
  return copy({
    today: context.today,
    days,
    forgotten: findForgotten(calendar),
    tomorrow: wornLook && suggestTomorrow(calendar, wornLook),
  })
}

/* Wear history */

export async function getWearHistory() {
  return copy(store.wearHistory)
}

// Whole days since each piece was worn, such as { p1: 3 }. Pieces that were
// never worn are left out.
export async function getDaysSinceWornByPiece() {
  const context = { wearHistory: store.wearHistory, today: getToday() }
  const days = store.pieces.map((piece) => [
    piece.id,
    getDaysSinceWorn(piece, context),
  ])
  return Object.fromEntries(days.filter(([, count]) => count !== Infinity))
}

// How often each piece was worn, such as { p1: 2 }. Pieces that were never worn
// are left out.
export async function getTimesWornByPiece() {
  return countWears(store.wearHistory)
}

/*
  What Insights shows: see readInsights. It also gives "missing", the categories
  that stop any look from being made.
*/
export async function getInsights() {
  return copy({
    ...readInsights(store.pieces, createContext({}), getSituations()),
    missing: getMissingCategories(store.pieces),
  })
}

// Today's entry, or null if nothing is logged for today yet.
export async function getWornToday() {
  const today = getToday()
  return copy(
    store.wearHistory.findLast((entry) => entry.wornOn === today) ?? null,
  )
}

export async function removeWear(entryId) {
  store.wearHistory = store.wearHistory.filter((entry) => entry.id !== entryId)
  announceChange()
}

// extraIds: the bag and accessory worn with the look, which are not in its id.
export async function logWear(lookId, occasion, extraIds = []) {
  for (const id of extraIds) requireById(store.pieces, id, 'piece')
  requireById(mockOccasions, occasion, 'occasion')
  const entry = {
    id: getNextId('w', store.wearHistory),
    lookId,
    pieceIds: [...getPieceIds(requireLook(lookId)), ...extraIds],
    occasion,
    wornOn: getToday(),
    comfort: null,
  }
  store.wearHistory.push(entry)
  announceChange()
  return copy(entry)
}

// Only one look is worn a day. Another look replaces today's, and the same look
// again takes it off. Gives today's entry, or null.
export async function toggleWornToday(lookId, occasion, extraIds) {
  const worn = await getWornToday()
  const added =
    worn?.lookId === lookId ? null : await logWear(lookId, occasion, extraIds)
  if (worn) await removeWear(worn.id)
  return added
}

// How a worn look felt: a key of COMFORT, or null to take the answer back.
export async function setComfort(entryId, comfort) {
  if (comfort !== null && !Object.hasOwn(COMFORT, comfort)) {
    throw new Error(`Unknown comfort: ${comfort}`)
  }
  const entry = requireById(store.wearHistory, entryId, 'wear entry')
  entry.comfort = comfort
  announceChange()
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
    id: getNextId('f', store.feedback),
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

/*
  Forgets every like, rejection and "too cold", but not what was worn. Give the
  answer to restoreAnswers to undo it.
*/
export async function forgetAnswers() {
  const forgotten = {
    feedback: store.feedback,
    comforts: store.wearHistory
      .filter(({ comfort }) => comfort)
      .map(({ id, comfort }) => ({ id, comfort })),
  }
  store.feedback = []
  for (const entry of store.wearHistory) entry.comfort = null
  announceChange()
  return copy(forgotten)
}

// Answers given in the meantime stay.
export async function restoreAnswers({ feedback, comforts }) {
  const known = store.feedback.map(({ id }) => id)
  store.feedback.unshift(
    ...copy(feedback).filter(({ id }) => !known.includes(id)),
  )
  for (const { id, comfort } of comforts) {
    const entry = store.wearHistory.find((other) => other.id === id)
    if (entry) entry.comfort ??= comfort
  }
  announceChange()
}

export async function removeFeedback(entryId) {
  store.feedback = store.feedback.filter((entry) => entry.id !== entryId)
}
