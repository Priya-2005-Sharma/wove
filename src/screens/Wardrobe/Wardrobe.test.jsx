import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { makePiece } from '../../test/builders.js'
import PieceBrowser from './PieceBrowser.jsx'

const pieces = [
  makePiece({ id: 'shirt', name: 'Shirt', primaryColor: 'navy' }),
  makePiece({ id: 'tee', name: 'Tee', availability: 'laundry' }),
  makePiece({ id: 'boots', name: 'Boots', category: 'shoes' }),
  makePiece({ id: 'old', name: 'Old top', availability: 'archived' }),
]
const wear = {
  daysSinceWorn: { shirt: 14, tee: 40, boots: 13 },
  timesWorn: { boots: 9 },
}

function render(address = '/wardrobe', wardrobe = pieces) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[address]}>
      <PieceBrowser pieces={wardrobe} wear={wear} />
    </MemoryRouter>,
  )
}

// The ids of the pieces in the grid, in order.
function getShown(html) {
  return [...html.matchAll(/href="\/wardrobe\/(\w+)[?"]/g)]
    .map((match) => match[1])
    .filter((id) => id !== 'add')
}

describe('PieceBrowser', () => {
  it('shows everything except archived pieces, in the order added', () => {
    expect(getShown(render())).toEqual(['shirt', 'tee', 'boots'])
  })

  it('reads the filter and the order from the address', () => {
    expect(getShown(render('/wardrobe?show=top'))).toEqual(['shirt', 'tee'])
    expect(getShown(render('/wardrobe?show=archived'))).toEqual(['old'])
    expect(getShown(render('/wardrobe?order=worn'))).toEqual([
      'boots',
      'shirt',
      'tee',
    ])
    expect(getShown(render('/wardrobe?show=top&order=color'))).toEqual([
      'tee',
      'shirt',
    ])
  })

  it('ignores values it does not know', () => {
    const html = render('/wardrobe?show=hats&order=price')
    expect(getShown(html)).toEqual(['shirt', 'tee', 'boots'])
  })

  it('offers the archive only when something is in it', () => {
    expect(render()).toContain('aria-label="Archived"')
    expect(render('/wardrobe', pieces.slice(0, 3))).not.toContain('Archived')
  })

  it('marks laundry, and pieces unworn for two weeks', () => {
    const html = render()
    expect(html).toContain('aria-label="Tee, in the laundry"')
    expect(html).toContain('aria-label="Shirt, not worn for 14 days"')
    expect(html).toContain('aria-label="Boots"')
  })

  it('keeps a piece’s number when the order changes', () => {
    const [first] = render('/wardrobe?order=worn').split('</li>')
    expect(first).toContain('aria-label="Boots"')
    expect(first).toContain('>03<')
  })

  it('says so when a filter or the wardrobe is empty', () => {
    expect(render('/wardrobe?show=bag')).toContain('None of these yet')
    expect(render('/wardrobe', [])).toContain('Your wardrobe is empty')
  })
})
