import { createLook } from '../../domain/outfit/look.js'

/*
  The rules of the landing page's example wardrobe. A look is written as
  "top.bottom.layer", such as "shirt.skirt.-", where "-" means no layer. The
  loafers go with every look.
*/

export const PIECE_NAMES = {
  shirt: 'White shirt',
  sweater: 'Burgundy knit',
  trousers: 'Cream trousers',
  skirt: 'Burgundy skirt',
  trench: 'Camel trench',
  blazer: 'Navy blazer',
}

export const LOOK_NAMES = {
  'shirt.trousers.-': 'Interview',
  'shirt.trousers.trench': 'Office',
  'shirt.trousers.blazer': 'Big meeting',
  'shirt.skirt.-': 'Date night',
  'shirt.skirt.trench': 'Celebration',
  'shirt.skirt.blazer': 'Dinner',
  'sweater.trousers.-': 'College',
  'sweater.trousers.trench': 'Cold commute',
  'sweater.trousers.blazer': 'Friday office',
  'sweater.skirt.-': 'Gallery',
  'sweater.skirt.trench': 'A day out',
  'sweater.skirt.blazer': 'Theatre',
}

export const RAIL = ['sweater', 'shirt', 'trench', 'trousers', 'skirt']

export const DAYS = [
  { name: 'Monday', temperature: 14, plan: 'Office', icon: 'cool' },
  { name: 'Tuesday', temperature: 9, plan: 'College', icon: 'rain' },
  { name: 'Wednesday', temperature: 19, plan: 'A day out', icon: 'warm' },
  { name: 'Thursday', temperature: 16, plan: 'Interview', icon: 'warm' },
  { name: 'Friday', temperature: 11, plan: 'Date night', icon: 'cool' },
]
export const WEDNESDAY = 2

export const WEATHER = {
  cold: {
    label: 'Cold',
    temperature: 6,
    text: 'Knit and trench',
    look: 'sweater.trousers.trench',
  },
  cool: {
    label: 'Cool',
    temperature: 14,
    text: 'Knit, no coat',
    look: 'sweater.trousers.-',
  },
  rain: {
    label: 'Wet',
    temperature: 12,
    text: 'Trench on',
    look: 'shirt.trousers.trench',
  },
  warm: {
    label: 'Warm',
    temperature: 23,
    text: 'Just a shirt',
    look: 'shirt.trousers.-',
  },
  hot: {
    label: 'Hot',
    temperature: 31,
    text: 'Shirt and skirt',
    look: 'shirt.skirt.-',
  },
}

const SLOTS = ['top', 'bottom', 'layer']
const OTHER = {
  shirt: 'sweater',
  sweater: 'shirt',
  trousers: 'skirt',
  skirt: 'trousers',
}

/*
  look, kept: the look on show, and the one it is compared with (or null)
  saved:      looks, in the order they were saved
  week:       a look for each of DAYS
  message:    what just happened, or ''
*/
export const firstState = {
  look: 'shirt.trousers.trench',
  kept: null,
  saved: [],
  week: [
    'sweater.trousers.-',
    'shirt.trousers.trench',
    'shirt.skirt.-',
    'shirt.trousers.-',
    'sweater.skirt.trench',
  ],
  hasBlazer: false,
  message: '',
}

// The names of the pieces in a look, without the loafers.
export function getNames(look) {
  return look.split('.').filter((name) => name !== '-')
}

// The same look as the outfit rules and drawings know it.
export function toLook(look, pieces) {
  const [top, bottom, layer] = look.split('.')
  return createLook({
    top: pieces[top],
    bottom: pieces[bottom],
    layer: pieces[layer],
    shoes: pieces.loafers,
  })
}

// What each slot can hold.
export function getOptions(hasBlazer) {
  return {
    top: ['shirt', 'sweater'],
    bottom: ['trousers', 'skirt'],
    layer: ['-', 'trench', ...(hasBlazer ? ['blazer'] : [])],
  }
}

// Every look the pieces make: 8, or 12 with the blazer.
export function getLooks(hasBlazer) {
  const { top, bottom, layer } = getOptions(hasBlazer)
  return top.flatMap((t) =>
    bottom.flatMap((b) => layer.map((l) => `${t}.${b}.${l}`)),
  )
}

// The look with another piece in one slot.
export function change(look, slot, name) {
  const names = look.split('.')
  names[SLOTS.indexOf(slot)] = name
  return names.join('.')
}

// Pressing a piece on the rail. A top or bottom can only make way for the
// other one, because a look needs both. The trench can simply come off.
export function pressRail(look, name) {
  const isWorn = look.split('.').includes(name)
  if (name === 'trench') return change(look, 'layer', isWorn ? '-' : name)
  const slot = ['shirt', 'sweater'].includes(name) ? 'top' : 'bottom'
  return change(look, slot, isWorn ? OTHER[name] : name)
}

export function wear(state, look) {
  return { ...state, look, message: '' }
}

// step: 1 for the next look, -1 for the previous one. It goes round.
export function moveBy(state, step) {
  const looks = getLooks(state.hasBlazer)
  const next = looks.indexOf(state.look) + step + looks.length
  return wear(state, looks[next % looks.length])
}

export function toggleSaved(state) {
  const { look, saved } = state
  return saved.includes(look)
    ? { ...state, saved: saved.filter((other) => other !== look), message: '' }
    : {
        ...state,
        saved: [...saved, look],
        message: `${LOOK_NAMES[look]} is saved`,
      }
}

// Keeps the look on one side, and puts another top on the other side.
export function toggleCompare(state) {
  if (state.kept) return { ...state, kept: null, message: '' }
  const [top] = state.look.split('.')
  const look = change(state.look, 'top', OTHER[top])
  return { ...state, kept: state.look, look, message: '' }
}

export function planDay(state, day, look, message = '') {
  return { ...state, week: state.week.with(day, look), message }
}

// The next look for one day. It goes through them in turn, starting again with
// the saved ones. It skips looks from other days and, when it rains, looks
// without the trench. The day stays the same if there is no other.
export function swapDay(state, day) {
  const { saved, week, hasBlazer } = state
  const all = getLooks(hasBlazer)
  const looks = [...saved, ...all.filter((look) => !saved.includes(look))]
  const start = looks.indexOf(week[day]) + 1
  const next = [...looks.slice(start), ...looks.slice(0, start)].find(
    (look) =>
      !week.includes(look) &&
      (DAYS[day].icon !== 'rain' || look.endsWith('trench')),
  )
  return next ? planDay(state, day, next) : state
}

// Without the blazer, the looks that had it go on without a layer.
export function toggleBlazer(state) {
  if (!state.hasBlazer) return { ...state, hasBlazer: true }
  const has = (look) => look?.endsWith('blazer')
  const takeOff = (look) => (has(look) ? change(look, 'layer', '-') : look)
  return {
    ...state,
    hasBlazer: false,
    look: takeOff(state.look),
    kept: has(state.kept) ? null : state.kept,
    saved: state.saved.filter((look) => !has(look)),
    week: state.week.map(takeOff),
    message: '',
  }
}

// The line under the builder.
export function describe({ look, kept, message }) {
  if (message) return message
  const nameOf = (name) => PIECE_NAMES[name] ?? 'No coat'
  if (!kept) return getNames(look).map(nameOf).join(', ')

  const now = look.split('.')
  const changes = kept
    .split('.')
    .map((name, index) => [name, now[index]])
    .filter(([before, after]) => before !== after)
    .map(
      ([before, after]) =>
        `${nameOf(before)} to ${nameOf(after).toLowerCase()}`,
    )
  return changes.length > 0
    ? `Changed: ${changes.join(', ')}`
    : 'Same look. Swap a piece to compare'
}

// A look in a few words: "Shirt, trousers, trench"
export function describeShort(look) {
  const words = getNames(look).map((name) => PIECE_NAMES[name].split(' ')[1])
  const text = words.join(', ')
  return text[0].toUpperCase() + text.slice(1)
}

const NUMBERS =
  'No One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve'.split(' ')

export function describeTrip({ nights, pieces }) {
  const count = NUMBERS[pieces.length]?.toLowerCase() ?? pieces.length
  return `${NUMBERS[nights]} nights away, ${count} pieces`
}
