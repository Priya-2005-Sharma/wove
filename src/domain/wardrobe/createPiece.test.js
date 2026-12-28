import { describe, expect, it } from 'vitest'
import { makePiece } from '../../test/builders.js'
import { createPiece, findDuplicate } from './createPiece.js'

const draft = {
  category: 'bottom',
  subcategory: 'trousers',
  color: 'navy',
  pattern: 'solid',
  warmth: null,
  name: ' ',
  photo: null,
}

describe('createPiece', () => {
  it('fills in what the person did not say', () => {
    expect(createPiece(draft)).toEqual({
      name: 'Navy trousers',
      category: 'bottom',
      subcategory: 'trousers',
      primaryColor: 'navy',
      secondaryColor: null,
      pattern: 'solid',
      warmth: 1,
      formality: 1.5,
      seasons: ['spring', 'summer', 'autumn', 'winter'],
      availability: 'available',
      originalImage: null,
      processedImage: null,
    })
  })

  it('keeps what the person did say', () => {
    const piece = createPiece({
      ...draft,
      name: ' Work trousers ',
      warmth: 0,
      photo: 'blob:photo',
    })
    expect(piece).toMatchObject({
      name: 'Work trousers',
      warmth: 0,
      seasons: ['spring', 'summer'],
      originalImage: 'blob:photo',
    })
  })

  it('guesses that a layer is warm', () => {
    const layer = { ...draft, category: 'layer', subcategory: 'coat' }
    expect(createPiece(layer)).toMatchObject({
      warmth: 3,
      seasons: ['autumn', 'winter'],
    })
  })

  it.each([
    { category: 'hat' },
    { subcategory: 'shirt' },
    { color: 'gold' },
    { pattern: 'spotted' },
    { warmth: 4 },
  ])('refuses %o', (change) => {
    expect(() => createPiece({ ...draft, ...change })).toThrow('Unknown')
  })
})

describe('findDuplicate', () => {
  const piece = createPiece(draft)
  const owned = (changes) =>
    makePiece({ category: 'bottom', primaryColor: 'navy', ...changes })

  it('needs the same category and the same colour', () => {
    const same = owned()
    expect(findDuplicate(piece, [same])).toBe(same)
    expect(findDuplicate(piece, [owned({ category: 'top' })])).toBeNull()
    expect(findDuplicate(piece, [owned({ primaryColor: 'blue' })])).toBeNull()
  })

  it('passes over a piece that is put away', () => {
    expect(findDuplicate(piece, [owned({ availability: 'archived' })])).toBeNull()
  })
})
