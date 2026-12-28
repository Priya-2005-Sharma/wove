import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { mockOccasions, mockWeather } from '../../data/mock/occasions.js'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import PackView from './PackView.jsx'
import WeekView from './WeekView.jsx'
import WornView from './WornView.jsx'

const SMART = 'top:shirt|bottom:trousers|layer:-|shoes:loafers'

function render(View, changes) {
  const calendar = {
    plans: [],
    pieces: makeWardrobe(),
    occasions: mockOccasions,
    weatherOptions: mockWeather,
    savedLooks: [],
    wearHistory: [],
    context: makeContext(),
    ...changes,
  }
  return renderToStaticMarkup(
    <MemoryRouter>
      <View calendar={calendar} />
    </MemoryRouter>,
  )
}
const planFor = (date) => ({ date, lookId: SMART, occasion: null })
const wear = (wornOn, lookId = SMART) => ({
  id: wornOn,
  lookId,
  pieceIds: ['shirt', 'trousers', 'loafers'],
  occasion: 'office',
  wornOn,
})

describe('WeekView', () => {
  it('names every day and what is planned', () => {
    const html = render(WeekView, { plans: [planFor('2026-12-28')] })
    expect(html).toContain('aria-label="Today 27: nothing planned yet"')
    expect(html).toContain('aria-label="Monday 28: Shirt, Trousers, Loafers"')
    expect(html).toContain('Fill the gaps')
    // Today is chosen, and has nothing to move or wear.
    expect(html).not.toContain('Clear this day')
    expect(html).not.toContain('Wear this')
  })

  it('offers to wear the look of today, and knows when it is worn', () => {
    const plans = [planFor('2026-12-27')]
    expect(render(WeekView, { plans })).toContain('Wear this')
    const wearHistory = [wear('2026-12-27')]
    expect(render(WeekView, { plans, wearHistory })).toContain('Worn today')
  })

  it('warns about a top that is planned twice', () => {
    const plans = [planFor('2026-12-28'), planFor('2026-12-31')]
    expect(render(WeekView, { plans })).toContain(
      'Shirt: planned twice. Wash it after Monday.',
    )
  })
})

describe('WornView', () => {
  it('shows the newest first and leaves out deleted clothes', () => {
    const html = render(WornView, {
      wearHistory: [
        wear('2026-12-10'),
        wear('2026-12-26'),
        wear('2026-12-20', 'top:gone|bottom:jeans|layer:-|shoes:loafers'),
      ],
    })
    expect(html.match(/Open in Look Studio/g)).toHaveLength(2)
    expect(html.indexOf('Yesterday, The office')).toBeLessThan(
      html.indexOf('Thu 10 Dec, The office'),
    )
  })

  it('explains an empty history', () => {
    expect(render(WornView)).toContain('Nothing worn yet')
  })
})

describe('PackView', () => {
  it('starts with four nights and says when outfits run out', () => {
    const html = render(PackView)
    expect(html).toContain('4 nights')
    // Five days, but the test wardrobe only makes four outfits.
    expect(html).toContain('<b>4</b> looks')
    expect(html).toContain('Wear one twice')
  })
})
