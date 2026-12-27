// Small helpers for tests. Each builds a valid object that a test can adjust.

import { mockOccasions, mockWeather } from '../data/mock/occasions.js'

const allYear = ['spring', 'summer', 'autumn', 'winter']

export function makePiece(changes) {
  return {
    id: 'piece',
    name: 'Test piece',
    category: 'top',
    subcategory: 'shirt',
    primaryColor: 'white',
    secondaryColor: null,
    pattern: 'solid',
    warmth: 1,
    formality: 2,
    seasons: allYear,
    availability: 'available',
    originalImage: null,
    processedImage: null,
    ...changes,
  }
}

export const TODAY = '2026-12-27'

// occasion and weather are given by id: makeContext({ occasion: 'interview' })
export function makeContext({
  occasion = 'office',
  weather = 'cool',
  preferences,
  ...changes
} = {}) {
  return {
    occasion: mockOccasions.find((item) => item.id === occasion),
    weather: mockWeather.find((item) => item.id === weather),
    wearHistory: [],
    feedback: [],
    today: TODAY,
    ...changes,
    preferences: {
      preferredColors: [],
      avoidedColors: [],
      preferredOccasions: ['office'],
      usualWeather: 'cool',
      style: 'tailored',
      variety: 'low',
      learnFromFeedback: true,
      ...preferences,
    },
  }
}

// A wardrobe small enough to count by hand: 2 x 2 x (1 + 1) x 2 = 16 looks.
// The bag and accessory do not add to the count.
export function makeWardrobe() {
  return [
    makePiece({ id: 'shirt', name: 'Shirt', formality: 2.6 }),
    makePiece({ id: 'tee', name: 'Tee', formality: 0.8 }),
    makePiece({
      id: 'trousers',
      name: 'Trousers',
      category: 'bottom',
      primaryColor: 'cream',
      warmth: 2,
      formality: 2.3,
    }),
    makePiece({
      id: 'jeans',
      name: 'Jeans',
      category: 'bottom',
      primaryColor: 'denim',
      warmth: 2,
      formality: 0.8,
    }),
    makePiece({
      id: 'blazer',
      name: 'Blazer',
      category: 'layer',
      primaryColor: 'navy',
      warmth: 2,
      formality: 2.8,
    }),
    makePiece({
      id: 'loafers',
      name: 'Loafers',
      category: 'shoes',
      primaryColor: 'brown',
      formality: 2.4,
    }),
    makePiece({
      id: 'trainers',
      name: 'Trainers',
      category: 'shoes',
      formality: 0.8,
    }),
    makePiece({ id: 'tote', name: 'Tote', category: 'bag' }),
    makePiece({ id: 'belt', name: 'Belt', category: 'accessory' }),
  ]
}
