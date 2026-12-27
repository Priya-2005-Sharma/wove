import { describe, expect, it } from 'vitest'
import { makePiece } from '../../test/builders.js'
import { createLook } from './look.js'
import { validateLook } from './validateLook.js'

const top = makePiece({ id: 'top', name: 'Shirt' })
const bottom = makePiece({ id: 'bottom', name: 'Jeans', category: 'bottom' })
const shoes = makePiece({ id: 'shoes', name: 'Loafers', category: 'shoes' })
const dress = makePiece({ id: 'dress', name: 'Dress', category: 'dress' })
const layer = makePiece({ id: 'layer', name: 'Coat', category: 'layer' })
const bag = makePiece({ id: 'bag', name: 'Tote', category: 'bag' })
const belt = makePiece({ id: 'belt', name: 'Belt', category: 'accessory' })

function check(chosen) {
  return validateLook(createLook(chosen))
}

describe('completeness', () => {
  it('accepts a top, a bottom and shoes', () => {
    expect(check({ top, bottom, shoes })).toEqual({
      isValid: true,
      problems: [],
      warnings: [],
    })
  })

  it('accepts a dress and shoes', () => {
    expect(check({ dress, shoes }).isValid).toBe(true)
  })

  it('accepts an optional layer, bag and accessory', () => {
    const everything = { top, bottom, shoes, layer, bag, accessory: belt }
    expect(check(everything).isValid).toBe(true)
  })

  it.each([
    ['a top', { bottom, shoes }, 'Needs a top'],
    ['a bottom', { top, shoes }, 'Needs a bottom'],
    ['shoes', { top, bottom }, 'Needs shoes'],
    ['shoes with a dress', { dress }, 'Needs shoes'],
  ])('asks for %s when missing', (_, chosen, problem) => {
    expect(check(chosen)).toMatchObject({ isValid: false, problems: [problem] })
  })

  it('lists everything an empty look needs', () => {
    expect(check({}).problems).toEqual([
      'Needs a top',
      'Needs a bottom',
      'Needs shoes',
    ])
  })

  it('does not accept a bag and accessory as a look', () => {
    expect(check({ bag, accessory: belt }).isValid).toBe(false)
  })

  it('refuses a dress worn with a top or a bottom', () => {
    const problems = ['A dress replaces the top and bottom']
    expect(check({ dress, top, shoes }).problems).toEqual(problems)
    expect(check({ dress, bottom, shoes }).problems).toEqual(problems)
  })

  it.each([null, undefined, {}, 'look'])('refuses %j as a look', (value) => {
    expect(validateLook(value)).toMatchObject({
      isValid: false,
      problems: ['This is not a look'],
    })
  })
})

describe('unusable pieces', () => {
  it('refuses a piece in the wrong slot', () => {
    expect(check({ top: bag, bottom, shoes }).problems).toEqual([
      'Tote cannot be worn as top',
    ])
  })

  it('refuses a piece that is in the laundry', () => {
    const dirty = { ...top, availability: 'laundry' }
    expect(check({ top: dirty, bottom, shoes }).problems).toEqual([
      'Shirt is in the laundry',
    ])
  })

  it('refuses an archived piece', () => {
    const archived = { ...shoes, availability: 'archived' }
    expect(check({ top, bottom, shoes: archived }).problems).toEqual([
      'Loafers is not available',
    ])
  })

  it('reports every problem, not only the first', () => {
    const dirty = { ...top, availability: 'laundry' }
    expect(check({ top: dirty, shoes }).problems).toEqual([
      'Needs a bottom',
      'Shirt is in the laundry',
    ])
  })
})

describe('clash warnings', () => {
  it('warns when two strong colours compete, but stays valid', () => {
    const result = check({
      top: { ...top, primaryColor: 'red' },
      bottom: { ...bottom, primaryColor: 'green' },
      shoes,
    })
    expect(result.isValid).toBe(true)
    expect(result.warnings).toEqual(['Red and green compete'])
  })

  it('allows the same strong colour twice', () => {
    const result = check({
      top: { ...top, primaryColor: 'burgundy' },
      bottom: { ...bottom, primaryColor: 'burgundy' },
      shoes,
    })
    expect(result.warnings).toEqual([])
  })

  it('counts a secondary colour', () => {
    const result = check({
      top: { ...top, primaryColor: 'navy', secondaryColor: 'red' },
      bottom: { ...bottom, primaryColor: 'green' },
      shoes,
    })
    expect(result.warnings).toEqual(['Red and green compete'])
  })

  it('warns about two patterns but allows one', () => {
    const striped = { ...top, pattern: 'striped' }
    const checked = { ...bottom, pattern: 'checked' }
    expect(check({ top: striped, bottom: checked, shoes }).warnings).toEqual([
      'Two patterns compete',
    ])
    expect(check({ top: striped, bottom, shoes }).warnings).toEqual([])
  })
})
