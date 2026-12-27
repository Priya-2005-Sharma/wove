import { describe, expect, it } from 'vitest'
import { makeContext, makePiece, makeWardrobe } from '../../test/builders.js'
import { browseLooks } from './browseLooks.js'
import { recommendLooks } from './recommendLooks.js'

const pieces = [
  ...makeWardrobe(),
  makePiece({ id: 'dress', name: 'Dress', category: 'dress' }),
]
const context = makeContext()
const browse = (show, changes = {}) =>
  browseLooks(
    show,
    changes.pieces ?? pieces,
    changes.context ?? context,
    changes.savedLooks ?? [],
  )
const getOutfit = ({ slots }) =>
  slots.dress?.id ?? `${slots.top.id}+${slots.bottom.id}`

describe('browseLooks', () => {
  it('shows every outfit once, the best first', () => {
    const looks = browse('all')
    expect(looks.map(getOutfit).toSorted()).toEqual([
      'dress',
      'shirt+jeans',
      'shirt+trousers',
      'tee+jeans',
      'tee+trousers',
    ])
    expect(looks[0].id).toBe(recommendLooks(pieces, context, 1)[0].id)
    const scores = looks.map((look) => look.score)
    expect(scores).toEqual(scores.toSorted((a, b) => b - a))
  })

  it('shows saved looks newest first, also two of one outfit', () => {
    const savedLooks = [
      { lookId: 'top:tee|bottom:jeans|layer:-|shoes:trainers', savedOn: '2026-12-01' },
      { lookId: 'top:tee|bottom:jeans|layer:-|shoes:loafers', savedOn: '2026-12-20' },
      { lookId: 'top:gone|bottom:jeans|layer:-|shoes:loafers', savedOn: '2026-12-21' },
    ]
    const looks = browse('saved', { savedLooks })
    expect(looks.map((look) => look.id)).toEqual([
      savedLooks[1].lookId,
      savedLooks[0].lookId,
    ])
    expect(looks[0].extras.bag.id).toBe('tote')

    const inLaundry = pieces.map((piece) =>
      piece.id === 'loafers' ? { ...piece, availability: 'laundry' } : piece,
    )
    expect(browse('saved', { savedLooks, pieces: inLaundry })).toHaveLength(1)
  })

  it('shows looks with a top, bottom or dress not worn for two weeks', () => {
    // The blazer was never worn, but a layer does not count.
    const others = pieces
      .map(({ id }) => id)
      .filter((id) => id !== 'jeans' && id !== 'blazer')
    const wornOn = (date) =>
      makeContext({
        wearHistory: [
          { wornOn: '2026-12-26', pieceIds: others },
          { wornOn: date, pieceIds: ['jeans'] },
        ],
      })
    const looks = browse('forgotten', { context: wornOn('2026-12-13') })
    expect(looks.map(getOutfit).toSorted()).toEqual([
      'shirt+jeans',
      'tee+jeans',
    ])
    expect(browse('forgotten', { context: wornOn('2026-12-14') })).toEqual([])
  })

  it('shows only looks that are right for an occasion', () => {
    const interview = makeContext({ occasion: 'interview' })
    const looks = browse('occasion', { context: interview })
    expect(looks.length).toBeGreaterThan(0)
    expect(looks.length).toBeLessThan(5)
    for (const { reasons } of looks) {
      expect(reasons.find(({ rule }) => rule === 'occasion').ok).toBe(true)
    }
  })

  it('refuses an unknown list', () => {
    expect(() => browse('nope')).toThrow()
  })
})
