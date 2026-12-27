import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { makePiece } from '../../test/builders.js'
import PieceDetails from './PieceDetails.jsx'

const wear = { daysSinceWorn: { knit: 3 }, timesWorn: { knit: 2 } }

function render(changes) {
  const piece = makePiece({ id: 'knit', name: 'Knit', ...changes })
  return renderToStaticMarkup(
    <MemoryRouter>
      <PieceDetails piece={piece} wear={wear} />
    </MemoryRouter>,
  )
}

// The words on the buttons, without the close button's icon.
function getButtons(html) {
  return [...html.matchAll(/<button[^>]*>(.*?)<\/button>/g)]
    .map((match) => match[1].replace(/<svg.*?<\/svg>/, ''))
    .filter(Boolean)
}

describe('PieceDetails', () => {
  it('shows the name, wear and details', () => {
    const html = render()
    expect(html).toContain('aria-label="Knit"')
    expect(html).toContain('value="Knit"')
    expect(html).toContain('2 wears, last 3 days ago')
    expect(html).toContain('Top, shirt')
    expect(html).toContain('Goes well in')
  })

  it.each([
    ['available', ['Put in the laundry', 'Archive', 'Delete']],
    ['laundry', ['Clean again', 'Archive', 'Delete']],
    ['archived', ['Put it back', 'Delete']],
  ])('offers what fits a piece that is %s', (availability, buttons) => {
    const html = render({ availability })
    expect(getButtons(html)).toEqual(buttons)
    expect(html.includes('Goes well in')).toBe(availability === 'available')
    expect(html.includes('href="/studio?piece=knit"')).toBe(
      availability === 'available',
    )
  })

  it('says so when the piece does not exist', () => {
    const html = renderToStaticMarkup(<PieceDetails wear={wear} />)
    expect(html).toContain('This piece isn’t in your wardrobe')
  })
})
