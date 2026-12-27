import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { describeLastWorn } from '../../components/wardrobe/describeLastWorn.js'
import NoLooks from '../../components/wardrobe/NoLooks.jsx'
import { recommendLooks } from '../../domain/outfit/recommendLooks.js'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import TodaysLook from './TodaysLook.jsx'

const render = (element) =>
  renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>)

function renderHome(changes) {
  const context = makeContext()
  const looks = recommendLooks(makeWardrobe(), context)
  const home = {
    looks,
    look: looks[0],
    occasions: [context.occasion],
    weatherOptions: [context.weather],
    choices: { occasion: 'office', weather: 'cool', style: 'tailored' },
    savedLooks: [],
    wornToday: null,
    daysSinceWorn: { shirt: 3 },
    ...changes,
  }
  return { html: render(<TodaysLook home={home} actions={{}} />), look: looks[0] }
}

describe('TodaysLook', () => {
  it('lists every piece, and offers a swap for all but the extras', () => {
    const { html } = renderHome()
    expect(html).toContain('href="/wardrobe/shirt"')
    expect(html).toContain('Worn 3 days ago')
    expect(html).toContain('aria-label="Swap Shirt"')
    expect(html).toContain('href="/wardrobe/tote"')
    expect(html).not.toContain('Swap Tote')
  })

  it('shows whether the look is worn today', () => {
    const { html, look } = renderHome()
    expect(html).toContain('Wear this')
    const worn = renderHome({ wornToday: { id: 'w1', lookId: look.id } })
    expect(worn.html).toContain('Worn today')
    expect(worn.html).not.toContain('Wear this')
  })

  it('explains the look, and offers more clothes only for a short list', () => {
    const { html, look } = renderHome()
    expect(html).toContain('Right for the office')
    expect(html).not.toContain('More clothes, more looks')
    expect(renderHome({ looks: [look] }).html).toContain(
      'More clothes, more looks',
    )
  })
})

describe('NoLooks', () => {
  it('names what is missing', () => {
    expect(render(<NoLooks missing={['top', 'shoes']} />)).toContain(
      'You need a top and shoes',
    )
  })

  it('says so when every look was turned down', () => {
    expect(render(<NoLooks missing={[]} />)).toContain('No looks left')
  })
})

describe('describeLastWorn', () => {
  it.each([
    [undefined, 'Not worn yet'],
    [0, 'Worn today'],
    [1, 'Worn 1 day ago'],
    [41, 'Worn 41 days ago'],
  ])('turns %s into "%s"', (days, text) => {
    expect(describeLastWorn(days)).toBe(text)
  })
})
