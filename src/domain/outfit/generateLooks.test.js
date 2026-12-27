import { describe, expect, it } from 'vitest'
import { makePiece, makeWardrobe } from '../../test/builders.js'
import { generateLooks, getMissingCategories } from './generateLooks.js'
import { validateLook } from './validateLook.js'

function getIds(pieces) {
  return generateLooks(pieces).map((look) => look.id)
}

function setAvailability(pieces, pieceId, availability) {
  return pieces.map((piece) =>
    piece.id === pieceId ? { ...piece, availability } : piece,
  )
}

function usesPiece(look, pieceId) {
  return Object.values(look.slots).some((piece) => piece?.id === pieceId)
}

describe('generateLooks', () => {
  it('builds every combination: 2 tops x 2 bottoms x 2 layer choices x 2 shoes', () => {
    expect(generateLooks(makeWardrobe())).toHaveLength(16)
  })

  it('never repeats an look', () => {
    const ids = getIds(makeWardrobe())
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('only builds valid looks', () => {
    for (const look of generateLooks(makeWardrobe())) {
      expect(validateLook(look).isValid).toBe(true)
    }
  })

  it('includes looks with and without a layer', () => {
    const ids = getIds(makeWardrobe())
    expect(ids).toContain('top:shirt|bottom:jeans|layer:-|shoes:loafers')
    expect(ids).toContain('top:shirt|bottom:jeans|layer:blazer|shoes:loafers')
  })

  it('gives the same list in the same order every time', () => {
    expect(getIds(makeWardrobe())).toEqual(getIds(makeWardrobe()))
  })

  it('gives the same looks when the wardrobe is in another order', () => {
    const reversed = makeWardrobe().reverse()
    expect(getIds(reversed).sort()).toEqual(getIds(makeWardrobe()).sort())
  })

  it('leaves bags and accessories out, because they are optional extras', () => {
    for (const look of generateLooks(makeWardrobe())) {
      expect(look.slots.bag).toBeNull()
      expect(look.slots.accessory).toBeNull()
    }
  })

  it('adds no duplicates when a piece is listed twice', () => {
    const pieces = makeWardrobe()
    expect(getIds([...pieces, ...pieces])).toEqual(getIds(pieces))
  })

  it('leaves out the looks it is told were rejected', () => {
    const [first, second, ...rest] = getIds(makeWardrobe())
    const looks = generateLooks(makeWardrobe(), [first, second])
    expect(looks.map((look) => look.id)).toEqual(rest)
  })

  it('adds a dress as its own looks, without a top or bottom', () => {
    const dress = makePiece({ id: 'dress', category: 'dress' })
    const looks = generateLooks([...makeWardrobe(), dress])
    const withDress = looks.filter((look) => look.slots.dress)

    expect(looks).toHaveLength(20)
    expect(withDress).toHaveLength(4)
    for (const look of withDress) {
      expect(look.slots.top).toBeNull()
      expect(look.slots.bottom).toBeNull()
    }
  })

  it('does not change the wardrobe it is given', () => {
    const pieces = makeWardrobe()
    const before = structuredClone(pieces)
    generateLooks(pieces)
    expect(pieces).toEqual(before)
  })
})

describe('laundry and unavailable pieces', () => {
  it('leaves out a piece in the laundry', () => {
    const pieces = setAvailability(makeWardrobe(), 'shirt', 'laundry')
    const looks = generateLooks(pieces)

    expect(looks).toHaveLength(8)
    expect(looks.some((look) => usesPiece(look, 'shirt'))).toBe(false)
  })

  it('leaves out an archived piece', () => {
    const pieces = setAvailability(makeWardrobe(), 'blazer', 'archived')
    const looks = generateLooks(pieces)

    expect(looks).toHaveLength(8)
    expect(looks.some((look) => usesPiece(look, 'blazer'))).toBe(false)
  })

  it('brings the piece back once it is available again', () => {
    const washed = setAvailability(makeWardrobe(), 'shirt', 'laundry')
    const clean = setAvailability(washed, 'shirt', 'available')
    expect(generateLooks(clean)).toHaveLength(16)
  })

  it('makes nothing when every top is in the laundry', () => {
    let pieces = setAvailability(makeWardrobe(), 'shirt', 'laundry')
    pieces = setAvailability(pieces, 'tee', 'laundry')
    expect(generateLooks(pieces)).toEqual([])
  })
})

describe('missing categories and empty wardrobes', () => {
  const byCategory = (...categories) =>
    makeWardrobe().filter((piece) => categories.includes(piece.category))

  it('makes nothing from an empty wardrobe', () => {
    expect(generateLooks([])).toEqual([])
    expect(getMissingCategories([])).toEqual(['top', 'bottom', 'shoes'])
  })

  it('makes nothing without a bottom', () => {
    const pieces = byCategory('top', 'layer', 'shoes')
    expect(generateLooks(pieces)).toEqual([])
    expect(getMissingCategories(pieces)).toEqual(['bottom'])
  })

  it('makes nothing without a top', () => {
    const pieces = byCategory('bottom', 'layer', 'shoes')
    expect(generateLooks(pieces)).toEqual([])
    expect(getMissingCategories(pieces)).toEqual(['top'])
  })

  it('makes nothing without shoes, even with a dress', () => {
    const dress = makePiece({ id: 'dress', category: 'dress' })
    const pieces = [...byCategory('top', 'bottom', 'layer'), dress]
    expect(generateLooks(pieces)).toEqual([])
    expect(getMissingCategories(pieces)).toEqual(['shoes'])
  })

  it('makes nothing from bags and accessories alone', () => {
    const pieces = byCategory('bag', 'accessory')
    expect(generateLooks(pieces)).toEqual([])
    expect(getMissingCategories(pieces)).toEqual(['top', 'bottom', 'shoes'])
  })

  it('still makes looks without layers, bags or accessories', () => {
    expect(generateLooks(byCategory('top', 'bottom', 'shoes'))).toHaveLength(8)
  })

  it('makes one look from a single dress and one pair of shoes', () => {
    const pieces = [
      makePiece({ id: 'dress', category: 'dress' }),
      makePiece({ id: 'boots', category: 'shoes' }),
    ]
    expect(getIds(pieces)).toEqual([
      'dress:dress|top:-|bottom:-|layer:-|shoes:boots',
    ])
    expect(getMissingCategories(pieces)).toEqual([])
  })

  it('counts a category as missing when its only pieces are in the laundry', () => {
    let pieces = setAvailability(makeWardrobe(), 'loafers', 'laundry')
    pieces = setAvailability(pieces, 'trainers', 'laundry')
    expect(getMissingCategories(pieces)).toEqual(['shoes'])
  })
})

describe('invalid input', () => {
  it.each([null, undefined, 'pieces', {}])('refuses %j as a wardrobe', (value) => {
    expect(() => generateLooks(value)).toThrow('pieces must be a list')
  })

  it('ignores a category it does not know', () => {
    const umbrella = makePiece({ id: 'umbrella', category: 'umbrella' })
    expect(generateLooks([...makeWardrobe(), umbrella])).toHaveLength(16)
  })

  it('leaves out a piece whose availability is missing', () => {
    const pieces = setAvailability(makeWardrobe(), 'shirt', undefined)
    expect(generateLooks(pieces)).toHaveLength(8)
  })
})
