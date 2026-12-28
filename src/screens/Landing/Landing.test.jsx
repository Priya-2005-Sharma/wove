import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { getDemo } from '../../services/wardrobeService.js'
import { firstState, toggleBlazer, toggleCompare } from './demo.js'
import { LandingContent } from './Landing.jsx'

const demo = await getDemo()

function render(changes) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <LandingContent
        demo={demo}
        state={firstState}
        actions={{}}
        {...changes}
      />
    </MemoryRouter>,
  )
}

describe('Landing', () => {
  it('has every section of the design, and one main heading', () => {
    const html = render()
    expect(html.match(/<h1/g)).toHaveLength(1)
    for (const heading of [
      'Smarter outfits from the clothes you already own.',
      'Five pieces, eight looks',
      'One photo each, then get dressed',
      'Monday to Friday, decided',
      'The skirt you forgot',
      'The one piece missing',
      'Four nights away',
      'Your clothes are already good',
    ]) {
      expect(html).toContain(heading)
    }
  })

  it('leads to sign up, and says that it is a prototype', () => {
    const html = render()
    expect(html.match(/href="\/signup"/g)).toHaveLength(2)
    expect(html).toContain('Wove is a design prototype, not a live service')
    expect(html).not.toMatch(/try[- ]on/i)
  })

  it('shows the words at once, and the clothes when they arrive', () => {
    const html = render({ demo: null })
    expect(html).toContain('Smarter outfits')
    expect(html).not.toContain('eight looks')
    expect(render({ demo: null, hasFailed: true })).toContain('role="alert"')
  })

  it('grows with the blazer', () => {
    const html = render({ state: toggleBlazer(firstState) })
    expect(html).toContain('Six pieces, twelve looks')
    expect(html).toContain('of 12')
    expect(html).toContain('Take it out')
    expect(html).toContain('aria-label="The four new looks"')
  })

  it('compares two looks side by side', () => {
    const html = render({ state: toggleCompare(firstState) })
    expect(html).toContain('Kept <b>Office</b>')
    expect(html).toContain('Against <b>Cold commute</b>')
  })
})
