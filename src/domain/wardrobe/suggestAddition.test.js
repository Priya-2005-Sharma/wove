import { describe, expect, it } from 'vitest'
import { makeContext, makePiece, makeWardrobe } from '../../test/builders.js'
import { suggestAddition } from './suggestAddition.js'

function suggest(pieces, preferences, occasion = 'office') {
  const context = makeContext({ occasion, preferences })
  const { weather } = context
  return suggestAddition(pieces, context, [
    { occasion: context.occasion, weather },
  ])
}

// One top and one bottom that suit the office at 14 degrees without a layer.
const top = makePiece({ id: 'top', warmth: 2, formality: 2.5 })
const bottom = makePiece({
  id: 'bottom',
  category: 'bottom',
  warmth: 2,
  formality: 2.5,
})

describe('suggestAddition', () => {
  it('finds the missing category and counts its looks', () => {
    expect(suggest([top, bottom])).toEqual({
      category: 'shoes',
      name: 'shoes',
      color: 'navy',
      lookCount: 1,
    })
  })

  it('never suggests a colour the person avoids', () => {
    const preferences = { avoidedColors: ['navy'] }
    expect(suggest([top, bottom], preferences).color).toBe('white')
  })

  it('never suggests what the person already owns, even when put away', () => {
    const shoes = makePiece({
      id: 'shoes',
      category: 'shoes',
      primaryColor: 'navy',
      availability: 'archived',
    })
    expect(suggest([top, bottom, shoes]).color).toBe('white')
  })

  it('counts clothes in the laundry, but not archived ones', () => {
    const shoes = makePiece({ id: 'shoes', category: 'shoes' })
    const move = (availability) => [top, { ...bottom, availability }, shoes]
    expect(suggest(move('laundry'))).toEqual(suggest([top, bottom, shoes]))
    expect(suggest(move('laundry'))).not.toBeNull()
    expect(suggest(move('archived'))).toBeNull()
  })

  it('counts only looks that suit the occasion', () => {
    const casual = [top, bottom].map((piece) => ({ ...piece, formality: 0 }))
    expect(suggest(casual, {}, 'interview')).toBeNull()
  })

  it('counts a look once, however many situations it suits', () => {
    const context = makeContext()
    const { occasion, weather } = context
    const once = suggestAddition(makeWardrobe(), context, [
      { occasion, weather },
    ])
    const twice = suggestAddition(makeWardrobe(), context, [
      { occasion, weather },
      { occasion, weather },
    ])
    expect(once.lookCount).toBeGreaterThan(0)
    expect(twice).toEqual(once)
  })

  it('suggests nothing for an empty wardrobe', () => {
    expect(suggest([])).toBeNull()
  })
})
