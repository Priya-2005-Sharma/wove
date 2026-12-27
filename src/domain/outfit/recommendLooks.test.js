import { describe, expect, it } from 'vitest'
import { makeContext, makePiece, makeWardrobe, TODAY } from '../../test/builders.js'
import { subtractDays } from '../dates.js'
import { getRejectedLookIds, recommendLooks } from './recommendLooks.js'

const LOOK = 'top:shirt|bottom:trousers|layer:blazer|shoes:loafers'

function reject(changes = {}) {
  return {
    id: 'f1',
    lookId: LOOK,
    pieceIds: ['shirt', 'trousers', 'blazer', 'loafers'],
    reaction: 'rejected',
    reason: 'notToday',
    occasion: 'office',
    weather: 'cool',
    givenOn: TODAY,
    ...changes,
  }
}

function isRejected(lookId, context) {
  return getRejectedLookIds(context).includes(lookId)
}

function getIds(context, limit = 100) {
  return recommendLooks(makeWardrobe(), context, limit).map(
    (look) => look.id,
  )
}

describe('recommendLooks', () => {
  it('puts the best score first', () => {
    const scores = recommendLooks(makeWardrobe(), makeContext(), 100).map(
      (look) => look.score,
    )
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })

  it('suits the occasion: smart for an interview, casual for a weekend', () => {
    const [interview] = getIds(makeContext({ occasion: 'interview' }))
    const [weekend] = getIds(
      makeContext({ occasion: 'weekend', preferences: { style: 'relaxed' } }),
    )
    expect(interview).toBe(LOOK)
    expect(weekend).toBe('top:tee|bottom:jeans|layer:-|shoes:trainers')
  })

  it('suits the weather: drops the layer when it is hot', () => {
    const [cool] = getIds(makeContext({ weather: 'cool' }))
    const [hot] = getIds(makeContext({ weather: 'hot' }))
    expect(cool).toContain('layer:blazer')
    expect(hot).toContain('layer:-')
  })

  it('returns each look with its score and reasons', () => {
    const [best] = recommendLooks(makeWardrobe(), makeContext())
    expect(best).toMatchObject({ id: LOOK, score: expect.any(Number) })
    expect(best.reasons.length).toBeGreaterThan(0)
    expect(best.slots.top.name).toBe('Shirt')
  })

  it('gives the same list every time, in any wardrobe order', () => {
    const context = makeContext()
    const reversed = recommendLooks(makeWardrobe().reverse(), context, 100)
    expect(reversed.map((look) => look.id)).toEqual(getIds(context))
  })

  it('breaks a tie the same way every time', () => {
    // Two pairs of shoes that score the same, with the later id listed first
    const twins = makeWardrobe()
      .map((piece) =>
        piece.category === 'shoes'
          ? { ...piece, formality: 2, primaryColor: 'white' }
          : piece,
      )
      .reverse()
    const [first, second] = recommendLooks(twins, makeContext(), 2)

    expect(first.score).toBe(second.score)
    expect(first.id).toContain('shoes:loafers')
    expect(second.id).toContain('shoes:trainers')
  })

  it('returns six by default, or as many as asked for', () => {
    expect(recommendLooks(makeWardrobe(), makeContext())).toHaveLength(6)
    expect(recommendLooks(makeWardrobe(), makeContext(), 3)).toHaveLength(3)
    expect(recommendLooks(makeWardrobe(), makeContext(), 100)).toHaveLength(16)
  })

  it('returns nothing for an empty wardrobe', () => {
    expect(recommendLooks([], makeContext())).toEqual([])
  })

  it('never uses a colour the person avoids', () => {
    const context = makeContext({ preferences: { avoidedColors: ['navy'] } })
    const ids = getIds(context)
    expect(ids).toHaveLength(8)
    expect(ids.some((id) => id.includes('blazer'))).toBe(false)
  })

  it('never uses a piece in the laundry', () => {
    const pieces = makeWardrobe().map((piece) =>
      piece.id === 'shirt' ? { ...piece, availability: 'laundry' } : piece,
    )
    const ids = recommendLooks(pieces, makeContext(), 100).map(
      (look) => look.id,
    )
    expect(ids.some((id) => id.includes('shirt'))).toBe(false)
  })
})

describe('variety', () => {
  // How often the most repeated top, bottom or dress appears in the first six.
  function getMostRepeats(variety, pieces = makeWardrobe()) {
    const context = makeContext({ preferences: { variety } })
    const counts = {}
    for (const { slots } of recommendLooks(pieces, context)) {
      for (const piece of [slots.dress, slots.top, slots.bottom]) {
        if (piece) counts[piece.id] = (counts[piece.id] ?? 0) + 1
      }
    }
    return Math.max(...Object.values(counts))
  }

  // Three more tops and one more bottom, so there is enough to vary.
  const large = [
    ...makeWardrobe(),
    ...['top1', 'top2', 'top3'].map((id) => makePiece({ id, warmth: 0 })),
    makePiece({ id: 'skirt', category: 'bottom', warmth: 0 }),
  ]

  it('repeats a piece no more than each setting allows', () => {
    expect(getMostRepeats('low', large)).toBeGreaterThan(3)
    expect(getMostRepeats('medium', large)).toBe(3)
    expect(getMostRepeats('high', large)).toBe(2)
  })

  it('still fills the list when the wardrobe is too small to vary', () => {
    const context = makeContext({ preferences: { variety: 'high' } })
    expect(recommendLooks(makeWardrobe(), context)).toHaveLength(6)
    expect(recommendLooks(makeWardrobe(), context, 100)).toHaveLength(16)
  })

  it('always keeps the best look, and stays in score order', () => {
    const [best] = recommendLooks(large, makeContext())
    const varied = recommendLooks(
      large,
      makeContext({ preferences: { variety: 'high' } }),
    )
    const scores = varied.map((look) => look.score)
    expect(varied[0].id).toBe(best.id)
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })
})

describe('extras', () => {
  it('adds a bag and an accessory without changing the id', () => {
    const [best] = recommendLooks(makeWardrobe(), makeContext())
    expect(best.id).toBe(LOOK)
    expect(best.extras.bag.id).toBe('tote')
    expect(best.extras.accessory.id).toBe('belt')
  })

  it('works without any bags or accessories', () => {
    const pieces = makeWardrobe().filter(
      (piece) => !['bag', 'accessory'].includes(piece.category),
    )
    const [best] = recommendLooks(pieces, makeContext())
    expect(best.extras).toEqual({ bag: null, accessory: null })
  })
})

describe('rejected combinations', () => {
  it('leaves out an look rejected today, and keeps the rest', () => {
    const ids = getIds(makeContext({ feedback: [reject()] }))
    expect(ids).not.toContain(LOOK)
    expect(ids).toHaveLength(15)
  })

  it('still allows the same pieces in other looks', () => {
    const ids = getIds(makeContext({ feedback: [reject()] }))
    expect(ids).toContain('top:shirt|bottom:trousers|layer:-|shoes:loafers')
  })

  it('brings back a "just not today" look the next day', () => {
    const yesterday = reject({ givenOn: subtractDays(TODAY, 1) })
    expect(getIds(makeContext({ feedback: [yesterday] }))).toContain(LOOK)
  })

  it('does not treat a liked look as rejected', () => {
    const liked = reject({ reaction: 'liked', reason: null })
    expect(getIds(makeContext({ feedback: [liked] }))).toContain(LOOK)
  })

  it('keeps "too dressy" away for that occasion only', () => {
    const feedback = [
      reject({ reason: 'tooDressy', givenOn: subtractDays(TODAY, 30) }),
    ]
    const office = makeContext({ feedback, occasion: 'office' })
    const interview = makeContext({ feedback, occasion: 'interview' })

    expect(isRejected(LOOK, office)).toBe(true)
    expect(isRejected(LOOK, interview)).toBe(false)
  })

  it('keeps "too warm" away in that weather only', () => {
    const feedback = [
      reject({ reason: 'tooWarm', givenOn: subtractDays(TODAY, 30) }),
    ]
    expect(isRejected(LOOK, makeContext({ feedback, weather: 'cool' }))).toBe(
      true,
    )
    expect(isRejected(LOOK, makeContext({ feedback, weather: 'cold' }))).toBe(
      false,
    )
  })

  it('keeps "wore it lately" away for a week', () => {
    const daysAgo = (days) => [
      reject({ reason: 'woreLately', givenOn: subtractDays(TODAY, days) }),
    ]
    expect(isRejected(LOOK, makeContext({ feedback: daysAgo(6) }))).toBe(true)
    expect(isRejected(LOOK, makeContext({ feedback: daysAgo(7) }))).toBe(false)
  })

  it('forgets old rejections when learning is off, but not today\u2019s', () => {
    const preferences = { learnFromFeedback: false }
    const old = [reject({ reason: 'tooDressy', givenOn: subtractDays(TODAY, 3) })]

    expect(isRejected(LOOK, makeContext({ feedback: old, preferences }))).toBe(
      false,
    )
    expect(
      isRejected(LOOK, makeContext({ feedback: [reject()], preferences })),
    ).toBe(true)
  })
})
