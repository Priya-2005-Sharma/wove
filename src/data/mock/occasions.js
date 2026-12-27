// MOCK DATA: the occasions and weather a person can choose from.
// See Occasion and Weather in domain/models.js for what each field means.

export const mockOccasions = [
  { id: 'office', label: 'The office', phrase: 'the office', formality: 2.4 },
  { id: 'college', label: 'College', phrase: 'college', formality: 1.2 },
  {
    id: 'interview',
    label: 'Interview',
    phrase: 'an interview',
    formality: 2.8,
  },
  { id: 'casual', label: 'A day out', phrase: 'a day out', formality: 0.9 },
  { id: 'date', label: 'Dinner date', phrase: 'a dinner date', formality: 2.4 },
  {
    id: 'celebration',
    label: 'Celebration',
    phrase: 'a celebration',
    formality: 2.7,
  },
  { id: 'weekend', label: 'Weekend', phrase: 'the weekend', formality: 0.7 },
]

export const mockWeather = [
  {
    id: 'cold',
    label: 'Cold',
    temperature: 6,
    warmth: 7,
    seasons: ['winter'],
    isWet: false,
  },
  {
    id: 'cool',
    label: 'Cool',
    temperature: 14,
    warmth: 5,
    seasons: ['spring', 'autumn'],
    isWet: false,
  },
  {
    id: 'rain',
    label: 'Wet',
    temperature: 12,
    warmth: 6,
    seasons: ['spring', 'autumn', 'winter'],
    isWet: true,
  },
  {
    id: 'warm',
    label: 'Warm',
    temperature: 23,
    warmth: 3,
    seasons: ['spring', 'summer'],
    isWet: false,
  },
  {
    id: 'hot',
    label: 'Hot',
    temperature: 31,
    warmth: 2,
    seasons: ['summer'],
    isWet: false,
  },
]
