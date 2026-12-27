import { describe, expect, it } from 'vitest'
import { makePiece } from '../../test/builders.js'
import { filterPieces, sortPieces } from './arrangePieces.js'

const shirt = makePiece({ id: 'shirt', primaryColor: 'navy' })
const tee = makePiece({
  id: 'tee',
  primaryColor: 'white',
  availability: 'laundry',
})
const boots = makePiece({
  id: 'boots',
  category: 'shoes',
  primaryColor: 'white',
})
const old = makePiece({ id: 'old', availability: 'archived' })
const pieces = [shirt, tee, boots, old]

const getIds = (list) => list.map((piece) => piece.id)

describe('filterPieces', () => {
  it.each([
    ['all', ['shirt', 'tee', 'boots']],
    ['top', ['shirt', 'tee']],
    ['shoes', ['boots']],
    ['bag', []],
    ['archived', ['old']],
  ])('shows %s', (show, ids) => {
    expect(getIds(filterPieces(pieces, show))).toEqual(ids)
  })
})

describe('sortPieces', () => {
  const wear = {
    daysSinceWorn: { shirt: 2, tee: 30 },
    timesWorn: { shirt: 5, tee: 1 },
  }
  const sort = (order) => getIds(sortPieces(pieces, order, wear))

  it('keeps the order in which pieces were added', () => {
    expect(sort('added')).toEqual(['shirt', 'tee', 'boots', 'old'])
  })

  it('groups colours together', () => {
    expect(sort('color')).toEqual(['tee', 'boots', 'old', 'shirt'])
  })

  it('puts pieces that were never worn first, then the longest unworn', () => {
    expect(sort('unworn')).toEqual(['boots', 'old', 'tee', 'shirt'])
  })

  it('puts the most worn first and never worn last', () => {
    expect(sort('worn')).toEqual(['shirt', 'tee', 'boots', 'old'])
  })

  it('does not change the list it is given', () => {
    sort('worn')
    sort('color')
    expect(getIds(pieces)).toEqual(['shirt', 'tee', 'boots', 'old'])
  })
})
