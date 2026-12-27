import { describe, expect, it } from 'vitest'
import { makeContext, makePiece } from '../../test/builders.js'
import { createLook } from './look.js'
import { pickExtras } from './pickExtras.js'

// Every piece in this look has formality 2.
const look = createLook({
  top: makePiece({ id: 'top', primaryColor: 'burgundy' }),
  bottom: makePiece({ id: 'bottom', category: 'bottom' }),
  shoes: makePiece({ id: 'shoes', category: 'shoes' }),
})
const tote = makePiece({ id: 'tote', category: 'bag', formality: 1.8 })
const backpack = makePiece({ id: 'backpack', category: 'bag', formality: 1.2 })
const belt = makePiece({ id: 'belt', category: 'accessory' })

function pick(pieces, changes) {
  return pickExtras(look, pieces, makeContext(changes))
}

describe('pickExtras', () => {
  it('gives null for both when there is nothing to pick', () => {
    expect(pick([])).toEqual({ bag: null, accessory: null })
  })

  it('picks the bag closest to the formality of the look', () => {
    expect(pick([backpack, tote, belt])).toEqual({ bag: tote, accessory: belt })
  })

  it('breaks a tie by id, whatever the order', () => {
    const twin = { ...tote, id: 'another' }
    expect(pick([tote, twin]).bag.id).toBe('another')
    expect(pick([twin, tote]).bag.id).toBe('another')
  })

  it('skips a piece that is not available', () => {
    const dirty = { ...tote, availability: 'laundry' }
    expect(pick([dirty, backpack]).bag).toEqual(backpack)
  })

  it('skips a piece that is out of season', () => {
    const scarf = { ...belt, id: 'scarf', seasons: ['winter'] }
    expect(pick([scarf], { weather: 'hot' }).accessory).toBeNull()
    expect(pick([scarf], { weather: 'cold' }).accessory).toEqual(scarf)
  })

  it('skips a piece that is wrong for the occasion', () => {
    const cap = { ...belt, id: 'cap', formality: 0.5 }
    expect(pick([cap], { occasion: 'interview' }).accessory).toBeNull()
    expect(pick([cap], { occasion: 'college' }).accessory).toEqual(cap)
  })

  it('skips an avoided colour', () => {
    const preferences = { avoidedColors: ['white'] }
    expect(pick([tote], { preferences }).bag).toBeNull()
  })

  it('skips a colour that would clash with the look', () => {
    const green = { ...tote, primaryColor: 'green' }
    expect(pick([green]).bag).toBeNull()
    expect(pick([green, backpack]).bag).toEqual(backpack)
  })
})
