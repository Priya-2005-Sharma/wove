import { describe, expect, it } from 'vitest'
import { makeContext, makePiece, makeWardrobe, TODAY } from '../../test/builders.js'
import { subtractDays } from '../dates.js'
import { readInsights } from './readInsights.js'

const context = makeContext()
const situations = [{ occasion: context.occasion, weather: context.weather }]

function wear(daysAgo, ...pieceIds) {
  return { id: `w${daysAgo}`, pieceIds, wornOn: subtractDays(TODAY, daysAgo) }
}

function read(wearHistory = [], pieces = makeWardrobe()) {
  return readInsights(pieces, makeContext({ wearHistory }), situations)
}

function setAvailability(id, availability) {
  return makeWardrobe().map((piece) =>
    piece.id === id ? { ...piece, availability } : piece,
  )
}

describe('times worn', () => {
  it('counts each piece, most worn first, and marks fewer than three', () => {
    const { wears, hasWears } = read([
      wear(3, 'tee', 'jeans', 'trainers'),
      wear(2, 'shirt', 'jeans', 'loafers', 'tote'),
      wear(1, 'tee', 'jeans', 'loafers'),
    ])
    const counts = wears.map(({ piece, times }) => `${piece.id} ${times}`)
    expect(hasWears).toBe(true)
    // Equal counts keep the order of the wardrobe.
    expect(counts.slice(0, 4)).toEqual([
      'jeans 3',
      'tee 2',
      'loafers 2',
      'shirt 1',
    ])
    expect(counts).toHaveLength(9)
    expect(wears.slice(0, 2).map(({ isRare }) => isRare)).toEqual([false, true])
  })

  it('leaves out archived pieces, but keeps laundry', () => {
    const ids = ({ wears }) => wears.map(({ piece }) => piece.id)
    expect(ids(read([], setAvailability('tee', 'archived')))).not.toContain('tee')
    expect(ids(read([], setAvailability('tee', 'laundry')))).toContain('tee')
  })

  it('ignores wears of a piece that was deleted', () => {
    expect(read([wear(1, 'gone')]).hasWears).toBe(false)
  })
})

describe('pairings', () => {
  const getWorn = ({ pairings }) =>
    pairings
      .filter(({ isWorn }) => isWorn)
      .map(({ look }) => `${look.slots.top.id} ${look.slots.bottom.id}`)

  it('lists each top with each bottom once', () => {
    expect(read().pairings).toHaveLength(4)
    expect(getWorn(read())).toEqual([])
  })

  it('counts a pairing as worn, whatever the layer and shoes were', () => {
    const history = [wear(9, 'shirt', 'jeans', 'gone-coat', 'gone-shoes')]
    expect(getWorn(read(history))).toEqual(['shirt jeans'])
  })

  it('does not count pieces that were worn on different days', () => {
    const history = [wear(9, 'shirt', 'jeans'), wear(8, 'tee', 'trousers')]
    expect(getWorn(read(history)).toSorted()).toEqual([
      'shirt jeans',
      'tee trousers',
    ])
  })

  it('counts a dress as a pairing of its own', () => {
    const dress = makePiece({ id: 'dress', category: 'dress' })
    const { pairings } = read(
      [wear(9, 'dress', 'loafers')],
      [...makeWardrobe(), dress],
    )
    expect(pairings).toHaveLength(5)
    expect(
      pairings.find(({ look }) => look.slots.dress)?.isWorn,
    ).toBe(true)
  })
})

describe('the untouched piece', () => {
  it('is the one that has waited longest, with a look for it', () => {
    const { untouched } = read([
      wear(41, 'tee', 'trousers', 'trainers'),
      wear(20, 'shirt', 'trousers', 'loafers'),
    ])
    expect(untouched).toMatchObject({ piece: { id: 'tee' }, days: 41 })
    expect(untouched.look.slots.top.id).toBe('tee')
  })

  it('passes over shoes, bags, and pieces in the laundry', () => {
    const history = [
      wear(41, 'trainers', 'tote', 'tee'),
      wear(20, 'shirt', 'jeans', 'loafers'),
    ]
    const { untouched } = read(history, setAvailability('tee', 'laundry'))
    expect(untouched).toMatchObject({ piece: { id: 'shirt' }, days: 20 })
  })

  it('is a piece that was never worn when nothing has waited two weeks', () => {
    const { untouched } = read([wear(13, 'shirt', 'trousers', 'loafers')])
    expect(untouched).toMatchObject({ piece: { id: 'tee' }, days: null })
  })

  it('is nothing without a wear history, or when all was worn lately', () => {
    expect(read().untouched).toBeNull()
    const all = makeWardrobe().map(({ id }) => id)
    expect(read([wear(2, ...all)]).untouched).toBeNull()
  })
})

describe('without enough clothes', () => {
  it('handles an empty wardrobe', () => {
    expect(read([], [])).toEqual({
      hasPieces: false,
      hasWears: false,
      wears: [],
      pairings: [],
      untouched: null,
      addition: null,
    })
  })

  it('still counts wears when no look can be made', () => {
    const [shirt] = makeWardrobe()
    const insights = read([wear(30, 'shirt')], [shirt])
    expect(insights.wears).toEqual([{ piece: shirt, times: 1, isRare: true }])
    expect(insights.pairings).toEqual([])
    expect(insights.untouched).toBeNull()
  })
})
