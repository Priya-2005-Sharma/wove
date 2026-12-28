import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { addDays } from '../../domain/dates.js'
import { findLook } from '../../domain/outfit/look.js'
import { makeWardrobe, TODAY } from '../../test/builders.js'
import YourWeek from './YourWeek.jsx'

const look = findLook(
  'top:shirt|bottom:trousers|layer:-|shoes:loafers',
  makeWardrobe(),
)
const forgotten = {
  piece: makeWardrobe()[4],
  days: 41,
  date: addDays(TODAY, 1),
  lookId: look.id,
}

function render(changes) {
  const days = Array.from({ length: 7 }, (_, index) => ({
    date: addDays(TODAY, index - 6),
    look: index < 2 ? look : null,
  }))
  const week = { today: TODAY, days, forgotten, ...changes }
  return renderToStaticMarkup(
    <MemoryRouter>
      <YourWeek week={week} place="home" />
    </MemoryRouter>,
  )
}

describe('YourWeek', () => {
  it('counts the days, and links only to days with a look and to today', () => {
    const html = render()
    expect(html).toContain('<b>2</b> of 7')
    expect(html.split('<a ')).toHaveLength(4)
    expect(html).toContain('aria-label="Monday: Shirt, Trousers, Loafers"')
    expect(html).toContain('aria-label="Today: nothing chosen yet"')
    expect(html).toContain('Wednesday: nothing worn')
  })

  it('offers the forgotten piece for the first free day', () => {
    expect(render()).toContain('Not worn for 41 days')
    expect(render()).toMatch(/Wear it\s+tomorrow/)
    const later = { ...forgotten, date: addDays(TODAY, 3) }
    expect(render({ forgotten: later })).toMatch(/Wear it on\s+Wednesday/)
    expect(render({ forgotten: null })).not.toContain('Wear it')
  })
})
