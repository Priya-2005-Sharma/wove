import { describe, expect, it } from 'vitest'
import { makeContext, makePiece } from '../../test/builders.js'
import {
  matchesOccasion,
  matchesPreferences,
  matchesWeather,
} from './matchPieces.js'

const getOccasion = (occasion) => makeContext({ occasion }).occasion
const getWeather = (weather) => makeContext({ weather }).weather

describe('matchesWeather', () => {
  const knit = makePiece({ seasons: ['autumn', 'winter'] })
  const linen = makePiece({ seasons: ['summer'] })

  it('accepts a piece made for that season', () => {
    expect(matchesWeather(knit, getWeather('cold'))).toBe(true)
    expect(matchesWeather(linen, getWeather('hot'))).toBe(true)
  })

  it('refuses a piece made for another season', () => {
    expect(matchesWeather(knit, getWeather('hot'))).toBe(false)
    expect(matchesWeather(linen, getWeather('cold'))).toBe(false)
  })
})

describe('matchesOccasion', () => {
  const trainers = makePiece({ formality: 0.8 })
  const blazer = makePiece({ formality: 2.8 })
  const knit = makePiece({ formality: 1.4 })

  it('refuses very casual pieces for a formal occasion', () => {
    expect(matchesOccasion(trainers, getOccasion('interview'))).toBe(false)
    expect(matchesOccasion(knit, getOccasion('interview'))).toBe(true)
  })

  it('refuses very formal pieces for a relaxed occasion', () => {
    expect(matchesOccasion(blazer, getOccasion('weekend'))).toBe(false)
    expect(matchesOccasion(knit, getOccasion('weekend'))).toBe(true)
  })

  it('accepts anything for an occasion in the middle', () => {
    expect(matchesOccasion(trainers, getOccasion('college'))).toBe(true)
    expect(matchesOccasion(blazer, getOccasion('college'))).toBe(true)
  })
})

describe('matchesPreferences', () => {
  const preferences = { avoidedColors: ['black'] }

  it('refuses a piece in an avoided colour', () => {
    const boots = makePiece({ primaryColor: 'black' })
    expect(matchesPreferences(boots, preferences)).toBe(false)
  })

  it('refuses a piece whose second colour is avoided', () => {
    const tee = makePiece({ primaryColor: 'white', secondaryColor: 'black' })
    expect(matchesPreferences(tee, preferences)).toBe(false)
  })

  it('accepts everything else', () => {
    expect(matchesPreferences(makePiece({ primaryColor: 'navy' }), preferences)).toBe(
      true,
    )
  })
})
