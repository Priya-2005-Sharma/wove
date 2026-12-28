import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { describeLastWorn } from '../../components/wardrobe/describeLastWorn.js'
import NoLooks from '../../components/wardrobe/NoLooks.jsx'
import { recommendLooks } from '../../domain/outfit/recommendLooks.js'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import AfterWearing from './AfterWearing.jsx'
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
    expect(html).toMatch(/Worn <\/span>3 days ago/)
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

  it('asks how a worn look felt, instead of explaining it', () => {
    const { html, look } = renderHome()
    expect(html).not.toContain('How did it feel?')
    const worn = renderHome({ wornToday: { id: 'w1', lookId: look.id } })
    expect(worn.html).toContain('How did it feel?')
    expect(worn.html).not.toContain('Right for the office')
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

describe('AfterWearing', () => {
  const [look] = recommendLooks(makeWardrobe(), makeContext())
  const tomorrow = { date: '2026-12-28', isPlanned: false, look, nextLookId: 'x' }
  const renderAfter = (props) =>
    render(<AfterWearing comfort="right" tomorrow={tomorrow} {...props} />)

  it('suggests something for tomorrow once there is an answer', () => {
    expect(renderAfter({ comfort: null })).not.toContain('Tomorrow')
    expect(renderAfter()).toContain('Tomorrow, maybe this')
    expect(renderAfter()).toContain('Lay it out')
    expect(renderAfter()).toContain('Another')
  })

  it('says when tomorrow is planned, and copes without an idea', () => {
    const planned = renderAfter({
      tomorrow: { ...tomorrow, isPlanned: true, nextLookId: null },
    })
    expect(planned).toContain('Tomorrow is ready')
    expect(planned).not.toContain('Lay it out')
    expect(planned).not.toContain('Another')
    expect(renderAfter({ tomorrow: null })).toBe('')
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
    [0, 'Today'],
    [1, '1 day ago'],
    [41, '41 days ago'],
  ])('turns %s into "%s"', (days, text) => {
    expect(describeLastWorn(days)).toBe(text)
  })
})
