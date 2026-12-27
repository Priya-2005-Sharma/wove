import { describe, expect, it } from 'vitest'
import { makeContext, makePiece, TODAY } from '../../test/builders.js'
import { subtractDays } from '../dates.js'
import { createLook } from './look.js'
import { scoreLook } from './scoreLook.js'
import { WEIGHTS } from './scoringWeights.js'

// A smart look: formality averages 2.8, and warmth adds up to 5.
const shirt = makePiece({ id: 'shirt', name: 'Shirt', formality: 2.8 })
const trousers = makePiece({
  id: 'trousers',
  name: 'Trousers',
  category: 'bottom',
  primaryColor: 'cream',
  warmth: 2,
  formality: 2.8,
})
const blazer = makePiece({
  id: 'blazer',
  name: 'Blazer',
  category: 'layer',
  primaryColor: 'navy',
  warmth: 2,
  formality: 2.8,
})
const loafers = makePiece({
  id: 'loafers',
  name: 'Loafers',
  category: 'shoes',
  primaryColor: 'brown',
  formality: 2.8,
})
const smart = createLook({
  top: shirt,
  bottom: trousers,
  layer: blazer,
  shoes: loafers,
})

function score(look, changes) {
  return scoreLook(look, makeContext(changes))
}

function getReason(result, rule) {
  return result.reasons.find((reason) => reason.rule === rule)
}

function replace(slot, changes) {
  const slots = { ...smart.slots }
  slots[slot] = { ...slots[slot], ...changes }
  return createLook(slots)
}

function wornDaysAgo(pieceId, days) {
  return {
    id: `worn-${pieceId}-${days}`,
    lookId: 'any',
    pieceIds: [pieceId],
    occasion: 'office',
    wornOn: subtractDays(TODAY, days),
  }
}

describe('the total', () => {
  it('gives a perfect match exactly 100', () => {
    const result = score(smart)
    expect(result.score).toBe(100)
    expect(result.reasons.every((reason) => reason.ok)).toBe(true)
  })

  it('always equals 100 plus the points of every reason', () => {
    const untidy = replace('top', { primaryColor: 'red', formality: 0.5 })
    const result = score(untidy, { weather: 'hot', occasion: 'interview' })
    const points = result.reasons.reduce((sum, reason) => sum + reason.points, 0)
    expect(result.score).toBeCloseTo(100 + points, 5)
  })

  it('uses the documented weights', () => {
    // Formality: ideal 2.4 + 0.4 = 2.8, average (0.8 + 2.8 x 3) / 4 = 2.3
    // Warmth: ideal 5, total 5
    const look = replace('top', { name: 'Tee', formality: 0.8 })
    const expected =
      WEIGHTS.start + 0.5 * WEIGHTS.formalityGap + WEIGHTS.wrongForOccasion
    expect(score(look).score).toBeCloseTo(expected, 5)
    expect(score(look).score).toBe(67)
  })

  it('gives the same answer every time', () => {
    expect(score(smart)).toEqual(score(smart))
  })

  it('always explains the occasion, the warmth and the colours', () => {
    const rules = score(smart).reasons.map((reason) => reason.rule)
    expect(rules).toEqual(['occasion', 'warmth', 'colors'])
  })

  it('refuses to score without an occasion or weather', () => {
    expect(() => score(smart, { occasion: 'moon' })).toThrow(
      'An occasion is needed',
    )
    expect(() => score(smart, { weather: 'fog' })).toThrow(
      'The weather is needed',
    )
  })
})

describe('occasion', () => {
  it('scores lower the further the look is from the occasion', () => {
    const interview = score(smart, { occasion: 'interview' })
    const college = score(smart, { occasion: 'college' })
    const weekend = score(smart, { occasion: 'weekend' })

    expect(interview.score).toBeGreaterThan(college.score)
    expect(college.score).toBeGreaterThan(weekend.score)
  })

  it('names the piece that is too casual', () => {
    const look = replace('shoes', { name: 'Trainers', formality: 0.8 })
    const reason = getReason(score(look, { occasion: 'interview' }), 'occasion')
    expect(reason.ok).toBe(false)
    expect(reason.text).toBe('Trainers: too casual for an interview')
  })

  it('names the piece that is too dressy', () => {
    const reason = getReason(score(smart, { occasion: 'weekend' }), 'occasion')
    expect(reason.text).toBe('Shirt: too dressy for the weekend')
  })

  it('says which way a near miss leans', () => {
    const reason = getReason(score(smart, { occasion: 'college' }), 'occasion')
    expect(reason.ok).toBe(false)
    expect(reason.text).toBe('A little dressy for college')
  })

  it('lets the style move the ideal formality', () => {
    const tailored = score(smart, { preferences: { style: 'tailored' } })
    const relaxed = score(smart, { preferences: { style: 'relaxed' } })
    expect(tailored.score).toBeGreaterThan(relaxed.score)
  })
})

describe('weather', () => {
  it('scores best in the weather the look suits', () => {
    const cool = score(smart, { weather: 'cool' })
    expect(getReason(cool, 'warmth')).toMatchObject({
      ok: true,
      points: 0,
      text: 'Enough for 14°',
    })
    expect(cool.score).toBeGreaterThan(score(smart, { weather: 'cold' }).score)
    expect(cool.score).toBeGreaterThan(score(smart, { weather: 'hot' }).score)
  })

  it('says when an look is too warm', () => {
    const reason = getReason(score(smart, { weather: 'hot' }), 'warmth')
    expect(reason.ok).toBe(false)
    expect(reason.text).toBe('Too warm for 31°')
  })

  it('says when an look is not warm enough', () => {
    const reason = getReason(score(smart, { weather: 'cold' }), 'warmth')
    expect(reason.text).toBe('Not warm enough for 6°')
  })

  it('takes off more points the further the warmth is from ideal', () => {
    // The look adds up to 5. Warm weather asks for 3, and hot weather for 2.
    const warm = getReason(score(smart, { weather: 'warm' }), 'warmth')
    const hot = getReason(score(smart, { weather: 'hot' }), 'warmth')
    expect(warm.points).toBe(2 * -7.5 - 8)
    expect(hot.points).toBe(3 * -7.5 - 8)
  })

  it('does not count shoes towards warmth', () => {
    const boots = replace('shoes', { warmth: 3 })
    expect(getReason(score(boots), 'warmth').points).toBe(0)
  })

  it('wants something rainproof in wet weather', () => {
    const dry = replace('top', { warmth: 2 })
    const wet = createLook({
      ...dry.slots,
      layer: { ...blazer, subcategory: 'trench coat' },
    })

    expect(getReason(score(dry, { weather: 'rain' }), 'warmth')).toMatchObject({
      ok: false,
      points: -20,
      text: 'Nothing here for rain',
    })
    expect(getReason(score(wet, { weather: 'rain' }), 'warmth').ok).toBe(true)
  })

  it('takes points off for each piece that is out of season', () => {
    const look = replace('top', { name: 'Knit', seasons: ['winter'] })
    const reason = getReason(score(look), 'season')
    expect(reason).toMatchObject({ points: -5, text: 'Out of season: Knit' })
    expect(getReason(score(smart), 'season')).toBeUndefined()
  })
})

describe('colours and patterns', () => {
  it('takes points off when two strong colours compete', () => {
    const loud = createLook({
      ...replace('top', { primaryColor: 'red' }).slots,
      bottom: { ...trousers, primaryColor: 'green' },
    })
    const reason = getReason(score(loud), 'colors')
    expect(reason).toMatchObject({
      ok: false,
      points: -24,
      text: 'Red and green compete',
    })
  })

  it('takes points off for two patterns', () => {
    const busy = createLook({
      ...replace('top', { pattern: 'striped' }).slots,
      bottom: { ...trousers, pattern: 'checked' },
    })
    expect(getReason(score(busy), 'colors').text).toBe('Two patterns compete')
  })

  it('describes one strong colour among quiet ones', () => {
    const look = replace('top', { primaryColor: 'burgundy' })
    expect(getReason(score(look), 'colors').text).toBe(
      'Burgundy leads, the rest stay quiet',
    )
  })

  it('prefers fewer colours for the minimal style', () => {
    const allWhite = createLook({
      top: shirt,
      bottom: { ...trousers, primaryColor: 'white' },
      layer: { ...blazer, primaryColor: 'white' },
      shoes: { ...loafers, primaryColor: 'white' },
    })
    const minimal = { preferences: { style: 'minimal' } }

    expect(score(allWhite, minimal).score).toBeGreaterThan(
      score(smart, minimal).score,
    )
    expect(getReason(score(smart, minimal), 'style').text).toBe(
      '4 colours in one look',
    )
  })
})

describe('personal taste', () => {
  it('adds points for a favourite colour', () => {
    const result = score(smart, { preferences: { preferredColors: ['navy'] } })
    expect(getReason(result, 'taste')).toMatchObject({
      points: 3,
      text: 'A colour you love: Blazer',
    })
  })

  it('takes many points off for an avoided colour', () => {
    const result = score(smart, { preferences: { avoidedColors: ['navy'] } })
    expect(getReason(result, 'taste')).toMatchObject({
      ok: false,
      points: -20,
      text: 'A colour you avoid: Blazer',
    })
  })

  it('adds points for pieces from looks that were liked', () => {
    const liked = { reaction: 'liked', pieceIds: ['shirt', 'trousers'] }
    const result = score(smart, { feedback: [liked] })
    expect(getReason(result, 'likes').points).toBe(7)
  })

  it('counts each piece at most three times', () => {
    const liked = { reaction: 'liked', pieceIds: ['shirt'] }
    const result = score(smart, { feedback: Array(10).fill(liked) })
    expect(getReason(result, 'likes').points).toBe(10.5)
  })

  it('ignores likes when learning is switched off', () => {
    const liked = { reaction: 'liked', pieceIds: ['shirt'] }
    const result = score(smart, {
      feedback: [liked],
      preferences: { learnFromFeedback: false },
    })
    expect(getReason(result, 'likes')).toBeUndefined()
  })
})

describe('wear history', () => {
  it('takes points off for a piece worn yesterday', () => {
    const result = score(smart, { wearHistory: [wornDaysAgo('shirt', 1)] })
    expect(getReason(result, 'wornLately')).toMatchObject({
      points: -5,
      text: 'Shirt: worn in the last day',
    })
  })

  it('does not mind a piece worn two days ago', () => {
    const result = score(smart, { wearHistory: [wornDaysAgo('shirt', 2)] })
    expect(getReason(result, 'wornLately')).toBeUndefined()
  })

  it('lets shoes repeat', () => {
    const result = score(smart, { wearHistory: [wornDaysAgo('loafers', 0)] })
    expect(getReason(result, 'wornLately')).toBeUndefined()
  })

  it('uses the most recent wear of a piece', () => {
    const wearHistory = [wornDaysAgo('shirt', 30), wornDaysAgo('shirt', 1)]
    expect(getReason(score(smart, { wearHistory }), 'wornLately')).toBeDefined()
  })

  it('adds a little for a piece that has waited two weeks or more', () => {
    const wearHistory = ['shirt', 'trousers', 'loafers']
      .map((id) => wornDaysAgo(id, 5))
      .concat(wornDaysAgo('blazer', 20))
    const reason = getReason(score(smart, { wearHistory }), 'rested')
    expect(reason).toMatchObject({
      points: 2.4,
      text: 'Blazer: first time in 20 days',
    })
  })

  it('stops growing after 40 days', () => {
    const wearHistory = ['shirt', 'trousers', 'loafers', 'blazer'].map((id) =>
      wornDaysAgo(id, 300),
    )
    expect(getReason(score(smart, { wearHistory }), 'rested').points).toBe(4.8)
  })

  it('gives no bonus before anything has been worn', () => {
    expect(getReason(score(smart), 'rested')).toBeUndefined()
  })

  it('treats a piece that was never worn as the most rested', () => {
    const wearHistory = ['trousers', 'loafers', 'blazer'].map((id) =>
      wornDaysAgo(id, 5),
    )
    expect(getReason(score(smart, { wearHistory }), 'rested').text).toBe(
      'Shirt: not worn yet',
    )
  })
})
