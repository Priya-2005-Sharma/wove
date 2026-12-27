import { describe, expect, it } from 'vitest'
import { makeContext, makePiece, makeWardrobe } from '../../test/builders.js'
import {
  bringBackForgotten,
  changePiece,
  getFirstLook,
  getNextLook,
  getOptions,
  getPieceAt,
  suggestChange,
} from './buildLook.js'
import { findLook } from './look.js'
import { recommendLooks } from './recommendLooks.js'
import { scoreLook } from './scoreLook.js'

const dress = makePiece({ id: 'dress', name: 'Dress', category: 'dress' })
const pieces = [...makeWardrobe(), dress]
const context = makeContext()
const getPiece = (id) => pieces.find((piece) => piece.id === id)

// A scored look, as the screen has it.
function readLook(id, withContext = context) {
  const look = findLook(id, pieces)
  return { ...look, ...scoreLook(look, withContext) }
}
const look = readLook('top:shirt|bottom:trousers|layer:-|shoes:loafers')
const dressLook = readLook('dress:dress|top:-|bottom:-|layer:-|shoes:loafers')

const change = (from, place, id) =>
  changePiece(from, place, id && getPiece(id), pieces, context)

describe('changePiece', () => {
  it('changes one place and keeps the rest', () => {
    const changed = change(look, 'top', 'tee')
    expect(changed.id).toBe('top:tee|bottom:trousers|layer:-|shoes:loafers')
    expect(changed.score).toBe(scoreLook(changed, context).score)
  })

  it('can take the layer off, but not the shoes', () => {
    const withLayer = change(look, 'layer', 'blazer')
    expect(change(withLayer, 'layer', null).id).toBe(look.id)
    expect(change(look, 'shoes', null)).toBeNull()
  })

  it('takes the top and bottom away for a dress', () => {
    expect(change(look, 'top', 'dress').id).toBe(dressLook.id)
  })

  it('adds the best bottom when a top replaces a dress', () => {
    const changed = change(dressLook, 'top', 'shirt')
    const scores = ['trousers', 'jeans'].map(
      (id) =>
        readLook(`top:shirt|bottom:${id}|layer:-|shoes:loafers`).score,
    )
    expect(changed.slots.dress).toBeNull()
    expect(changed.score).toBe(Math.max(...scores))
  })

  it('adds the best top when a bottom replaces a dress', () => {
    const changed = change(dressLook, 'bottom', 'jeans')
    expect(changed.slots.dress).toBeNull()
    expect(changed.slots.bottom.id).toBe('jeans')
    expect(changed.slots.top).not.toBeNull()
  })
})

describe('getOptions', () => {
  const getIds = (place, wardrobe = pieces) =>
    getOptions(look, place, wardrobe, context).map(
      (option) => option.piece?.id ?? 'none',
    )

  it('offers dresses with the tops, and "none" only for the layer', () => {
    expect(getIds('top')).toEqual(['shirt', 'tee', 'dress'])
    expect(getIds('layer')).toEqual(['blazer', 'none'])
    expect(getIds('shoes')).toEqual(['loafers', 'trainers'])
  })

  it('leaves out clothes in the laundry', () => {
    const wardrobe = pieces.map((piece) =>
      piece.id === 'tee' ? { ...piece, availability: 'laundry' } : piece,
    )
    expect(getIds('top', wardrobe)).toEqual(['shirt', 'dress'])
  })

  it('marks an option as good only when nothing is wrong with its look', () => {
    const options = getOptions(look, 'shoes', pieces, context)
    for (const { isGood, look: optionLook } of options) {
      expect(isGood).toBe(optionLook.reasons.every((reason) => reason.ok))
    }
  })
})

describe('suggestChange', () => {
  const interview = makeContext({ occasion: 'interview' })
  const casual = readLook(
    'top:shirt|bottom:trousers|layer:-|shoes:trainers',
    interview,
  )

  it('finds one change that scores better', () => {
    const found = suggestChange(casual, [], pieces, interview)
    expect(found.look.score).toBeGreaterThan(casual.score)
    const changed = ['layer', 'top', 'bottom', 'shoes'].filter(
      (place) =>
        getPieceAt(found.look, place)?.id !== getPieceAt(casual, place)?.id,
    )
    expect(changed).toEqual([found.place])
  })

  it('never changes a pinned place', () => {
    const all = ['layer', 'top', 'bottom', 'shoes']
    expect(suggestChange(casual, all, pieces, interview)).toBeNull()
    const { place } = suggestChange(casual, [], pieces, interview)
    const other = suggestChange(casual, [place], pieces, interview)
    expect(other?.place).not.toBe(place)
  })

  it('stays quiet when nothing is wrong', () => {
    const good = { ...look, reasons: [{ ok: true }] }
    expect(suggestChange(good, [], pieces, context)).toBeNull()
  })
})

describe('getNextLook', () => {
  it('goes round different outfits and comes back', () => {
    const [first] = recommendLooks(pieces, context, 1)
    const seen = [first.id]
    let next = getNextLook(first, [], pieces, context)
    while (next.id !== first.id && seen.length < 20) {
      seen.push(next.id)
      next = getNextLook(next, [], pieces, context)
    }
    // Two tops with two bottoms, and one dress
    expect(seen).toHaveLength(5)
    expect(new Set(seen).size).toBe(5)
  })

  it('keeps pinned pieces', () => {
    let next = look
    for (let press = 0; press < 5; press += 1) {
      next = getNextLook(next, ['top', 'shoes'], pieces, context)
      expect(next.slots.top.id).toBe('shirt')
      expect(next.slots.shoes.id).toBe('loafers')
    }
  })

  it('changes the layer or shoes when the outfit is pinned', () => {
    const next = getNextLook(look, ['top', 'bottom'], pieces, context)
    expect(next.id).not.toBe(look.id)
    expect(next.id).toMatch(/^top:shirt\|bottom:trousers/)
  })

  it('gives null when everything is pinned', () => {
    const all = ['layer', 'top', 'bottom', 'shoes']
    expect(getNextLook(look, all, pieces, context)).toBeNull()
  })
})

describe('bringBackForgotten', () => {
  const wornOn = (date, ...pieceIds) => ({ wornOn: date, pieceIds })

  it('uses the piece that has waited longest', () => {
    const history = makeContext({
      wearHistory: [
        wornOn('2026-12-26', 'shirt', 'trousers', 'loafers', 'blazer', 'dress'),
        wornOn('2026-12-10', 'jeans'),
        wornOn('2026-12-01', 'trainers'),
        wornOn('2026-12-15', 'tee'),
      ],
    })
    const found = bringBackForgotten(look, [], pieces, history)
    expect(found.place).toBe('shoes')
    expect(found.look.slots.shoes.id).toBe('trainers')

    // With the shoes pinned, it is the next one's turn.
    const next = bringBackForgotten(look, ['shoes'], pieces, history)
    expect(next.look.slots.bottom.id).toBe('jeans')
    expect(next.look.slots.shoes.id).toBe('loafers')
  })

  it('gives null when everything was worn lately', () => {
    const all = pieces.map((piece) => piece.id)
    const history = makeContext({ wearHistory: [wornOn('2026-12-25', ...all)] })
    expect(bringBackForgotten(look, [], pieces, history)).toBeNull()
  })
})

describe('getFirstLook', () => {
  const [best] = recommendLooks(pieces, context, 1)
  const first = (wish, wardrobe = pieces, withContext = context) =>
    getFirstLook(wish, wardrobe, withContext)

  it('opens the look in the address', () => {
    expect(first({ lookId: look.id })).toMatchObject({
      isAsked: true,
      look: { id: look.id, score: look.score },
      extras: { bag: { id: 'tote' } },
    })
  })

  it('opens the best look with a piece, also for a bag', () => {
    expect(first({ pieceId: 'jeans' }).look.slots.bottom.id).toBe('jeans')
    expect(first({ pieceId: 'tote' })).toMatchObject({
      isAsked: true,
      extras: { bag: { id: 'tote' } },
    })
  })

  it('opens the best look when nothing is asked', () => {
    expect(first({})).toMatchObject({ isAsked: true, look: { id: best.id } })
  })

  it('says so when the wish is not possible', () => {
    const wishes = [
      { lookId: 'nonsense' },
      { lookId: 'top:gone|bottom:trousers|layer:-|shoes:loafers' },
      { pieceId: 'gone' },
    ]
    for (const wish of wishes) {
      expect(first(wish)).toMatchObject({ isAsked: false, look: { id: best.id } })
    }
    const inLaundry = pieces.map((piece) =>
      piece.id === 'shirt' ? { ...piece, availability: 'laundry' } : piece,
    )
    expect(first({ lookId: look.id }, inLaundry).isAsked).toBe(false)
  })

  it('still opens when every look was turned down', () => {
    const wardrobe = [getPiece('dress'), getPiece('loafers')]
    const rejected = makeContext({
      feedback: [
        { lookId: dressLook.id, reaction: 'rejected', givenOn: context.today },
      ],
    })
    expect(first({}, wardrobe, rejected).look.id).toBe(dressLook.id)
  })

  it('gives null when no look is possible', () => {
    expect(first({}, [getPiece('shirt')])).toBeNull()
  })
})
