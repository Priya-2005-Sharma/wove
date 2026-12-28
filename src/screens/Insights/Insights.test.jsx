import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { subtractDays } from '../../domain/dates.js'
import { getMissingCategories } from '../../domain/outfit/generateLooks.js'
import { readInsights } from '../../domain/wardrobe/readInsights.js'
import {
  makeContext,
  makePiece,
  makeWardrobe,
  TODAY,
} from '../../test/builders.js'
import { InsightsContent } from './Insights.jsx'

const history = [
  { pieceIds: ['shirt', 'jeans', 'loafers'], wornOn: subtractDays(TODAY, 41) },
  { pieceIds: ['tee', 'jeans', 'loafers'], wornOn: subtractDays(TODAY, 3) },
]

function render({ pieces = makeWardrobe(), wearHistory = history } = {}) {
  const context = makeContext({ wearHistory })
  const situations = [{ occasion: context.occasion, weather: context.weather }]
  const insights = {
    ...readInsights(pieces, context, situations),
    missing: getMissingCategories(pieces),
  }
  return renderToStaticMarkup(
    <MemoryRouter>
      <InsightsContent insights={insights} />
    </MemoryRouter>,
  )
}

describe('Insights', () => {
  it('names each bar in words and links it to the piece', () => {
    const html = render()
    expect(html).toContain('aria-label="Jeans, worn 2 times"')
    expect(html).toContain('aria-label="Shirt, worn 1 time"')
    expect(html).toContain('aria-label="Trousers, not worn yet"')
    expect(html).toContain('href="/wardrobe/insights?piece=jeans"')
  })

  it('shows the pairings, the untouched piece and the idea', () => {
    const html = render()
    expect(html).toMatch(/>2<\/span> of 4 pairings unworn/)
    expect(html).toMatch(/Tee, Jeans, [^"]*, worn"/)
    expect(html).toMatch(/Tee, Trousers, [^"]*, not worn yet"/)
    expect(html).toMatch(/>41<\/span> days untouched/)
    expect(html).toContain('aria-label="Build a look with Shirt"')
    expect(html).toContain('If you ever add one thing')
  })

  it('explains how to start when nothing was worn', () => {
    const html = render({ wearHistory: [] })
    expect(html).toContain('Nothing worn yet')
    expect(html).toContain('href="/home"')
    expect(html).toMatch(/>4<\/span> of 4 pairings unworn/)
    expect(html).not.toContain('untouched')
    expect(html).not.toContain('Times worn')
  })

  it('says what is missing when no look can be made', () => {
    const pieces = makeWardrobe().filter(({ category }) => category !== 'shoes')
    const html = render({ pieces })
    expect(html).toContain('You need shoes')
    expect(html).toContain('Times worn')
    expect(html).not.toContain('unworn')
  })

  it('shows only the way to start for an empty wardrobe', () => {
    const html = render({ pieces: [], wearHistory: [] })
    expect(html).toContain('Your wardrobe is empty')
    expect(html).not.toContain('Nothing worn yet')
  })

  it('shows three rows of pairings, with a link to the rest', () => {
    const tops = Array.from({ length: 19 }, (_, index) =>
      makePiece({ id: `top${index}`, name: `Top ${index}` }),
    )
    const others = makeWardrobe().filter(
      ({ id, category }) => id === 'jeans' || category === 'shoes',
    )
    const html = render({ pieces: [...tops, ...others], wearHistory: [] })
    expect(html).toMatch(/>19<\/span> of 19 pairings unworn/)
    expect(html.split('Open in Look Studio')).toHaveLength(19)
    expect(html).toContain('href="/studio/looks"')
  })
})
