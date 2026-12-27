import { describe, expect, it } from 'vitest'
import {
  AVAILABILITY,
  CATEGORIES,
  COLORS,
  PATTERNS,
  REJECTION_REASONS,
  SCALE,
  SEASONS,
  STYLES,
  VARIETY,
} from '../../domain/catalog.js'
import { generateLooks } from '../../domain/outfit/generateLooks.js'
import { findLook, getLookPieces } from '../../domain/outfit/look.js'
import { createMockActivity } from './activity.js'
import { mockOccasions, mockWeather } from './occasions.js'
import { mockPieces } from './pieces.js'
import { mockPreferences } from './preferences.js'

const activity = createMockActivity('2026-12-27')
const occasionIds = mockOccasions.map((occasion) => occasion.id)
const weatherIds = mockWeather.map((weather) => weather.id)

describe('sample pieces', () => {
  it('have ids that are unique and safe to use in look ids', () => {
    const ids = mockPieces.map((piece) => piece.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9]+$/)
    }
  })

  it.each(mockPieces)('$name uses only allowed values', (piece) => {
    expect(piece.name).not.toBe('')
    expect(Object.keys(CATEGORIES)).toContain(piece.category)
    expect(CATEGORIES[piece.category].subcategories).toContain(
      piece.subcategory,
    )
    expect(Object.keys(COLORS)).toContain(piece.primaryColor)
    expect([null, ...Object.keys(COLORS)]).toContain(piece.secondaryColor)
    expect(PATTERNS).toContain(piece.pattern)
    expect(AVAILABILITY).toContain(piece.availability)
    expect(piece.seasons.length).toBeGreaterThan(0)
    expect(SEASONS).toEqual(expect.arrayContaining(piece.seasons))
    expect(piece.warmth).toBeGreaterThanOrEqual(SCALE.min)
    expect(piece.warmth).toBeLessThanOrEqual(SCALE.max)
    expect(piece.formality).toBeGreaterThanOrEqual(SCALE.min)
    expect(piece.formality).toBeLessThanOrEqual(SCALE.max)
  })

  it('have exactly the thirteen fields of the data model', () => {
    for (const piece of mockPieces) {
      expect(Object.keys(piece).sort()).toEqual([
        'availability',
        'category',
        'formality',
        'id',
        'name',
        'originalImage',
        'pattern',
        'primaryColor',
        'processedImage',
        'seasons',
        'secondaryColor',
        'subcategory',
        'warmth',
      ])
    }
  })

  it('keep the original and processed images as separate fields', () => {
    for (const piece of mockPieces) {
      expect(piece).toHaveProperty('originalImage', null)
      expect(piece).toHaveProperty('processedImage', null)
    }
  })

  it('cover every category and every availability', () => {
    const categories = new Set(mockPieces.map((piece) => piece.category))
    const availability = new Set(mockPieces.map((piece) => piece.availability))
    expect([...categories].sort()).toEqual(Object.keys(CATEGORIES).sort())
    expect([...availability].sort()).toEqual([...AVAILABILITY].sort())
  })

  // (3 tops x 3 bottoms + 2 dresses) x 4 layer choices x 3 shoes = 132
  it('make 132 looks, counted from the pieces that are available', () => {
    expect(generateLooks(mockPieces)).toHaveLength(132)
  })
})

describe('sample preferences', () => {
  it('use only allowed values', () => {
    expect(Object.keys(STYLES)).toContain(mockPreferences.style)
    expect(Object.keys(VARIETY)).toContain(mockPreferences.variety)
    expect(weatherIds).toContain(mockPreferences.usualWeather)
    expect(occasionIds).toEqual(
      expect.arrayContaining(mockPreferences.preferredOccasions),
    )
    expect(Object.keys(COLORS)).toEqual(
      expect.arrayContaining([
        ...mockPreferences.preferredColors,
        ...mockPreferences.avoidedColors,
      ]),
    )
  })
})

describe('sample activity', () => {
  const entries = [
    ...activity.savedLooks,
    ...activity.wearHistory,
    ...activity.feedback,
  ]

  it('only points at looks that the sample pieces can make', () => {
    for (const entry of entries) {
      expect(findLook(entry.lookId, mockPieces)).not.toBeNull()
    }
  })

  it('lists the same pieces as the look id', () => {
    for (const entry of [...activity.wearHistory, ...activity.feedback]) {
      const look = findLook(entry.lookId, mockPieces)
      const pieceIds = getLookPieces(look).map((piece) => piece.id)
      expect(entry.pieceIds).toEqual(pieceIds)
    }
  })

  it('uses real occasions, weather and reasons', () => {
    for (const entry of [...activity.wearHistory, ...activity.feedback]) {
      expect(occasionIds).toContain(entry.occasion)
    }
    for (const entry of activity.feedback) {
      expect(weatherIds).toContain(entry.weather)
      expect([null, ...Object.keys(REJECTION_REASONS)]).toContain(entry.reason)
    }
  })

  it('counts its dates back from the day it is given', () => {
    expect(activity.wearHistory.at(-1).wornOn).toBe('2026-12-26')
    const later = createMockActivity('2027-01-01')
    expect(later.wearHistory.at(-1).wornOn).toBe('2026-12-31')
  })
})
