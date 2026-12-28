import { describe, expect, it } from 'vitest'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import { readLearning } from './readLearning.js'

const liked = (...pieceIds) => ({ reaction: 'liked', pieceIds })

function read(changes) {
  return readLearning(makeWardrobe(), makeContext(changes))
}

describe('readLearning', () => {
  it('has nothing to say without answers', () => {
    expect(read()).toEqual({
      favorite: null,
      warmthShift: 0,
      canForget: false,
    })
  })

  it('finds the piece in most liked looks', () => {
    const feedback = [liked('shirt', 'jeans'), liked('tee', 'jeans')]
    expect(read({ feedback }).favorite.id).toBe('jeans')
  })

  it('counts "just right" as a like, but not a rejection', () => {
    const wearHistory = [{ pieceIds: ['tee'], comfort: 'right' }]
    const feedback = [{ reaction: 'rejected', pieceIds: ['shirt'] }]
    expect(read({ feedback, wearHistory }).favorite.id).toBe('tee')
    expect(read({ feedback })).toMatchObject({ favorite: null, canForget: true })
  })

  it('notices who feels cold', () => {
    const wearHistory = [{ pieceIds: ['tee'], comfort: 'cold' }]
    expect(read({ wearHistory })).toMatchObject({
      warmthShift: 1,
      canForget: true,
    })
  })
})
