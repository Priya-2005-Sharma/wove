import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { findLook } from '../../domain/outfit/look.js'
import { scoreLook } from '../../domain/outfit/scoreLook.js'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import Canvas from './Canvas.jsx'
import Dock from './Dock.jsx'
import { limitOffset, stepOffset } from './offsets.js'
import SidePanel from './SidePanel.jsx'

const pieces = makeWardrobe()
const context = makeContext({
  wearHistory: [{ wornOn: '2026-12-07', pieceIds: ['shirt'] }],
})
const found = findLook(
  'top:shirt|bottom:trousers|layer:-|shoes:loafers',
  pieces,
)
const look = { ...found, ...scoreLook(found, context) }
const tote = pieces.find((piece) => piece.id === 'tote')
const outfit = { look, extras: { bag: tote, accessory: null }, offsets: {} }

describe('offsets', () => {
  it('moves with the arrow keys and stops at the edge', () => {
    expect(stepOffset({ x: 0, y: 0 }, 'ArrowRight')).toEqual({ x: 2, y: 0 })
    expect(stepOffset({ x: 0, y: -30 }, 'ArrowUp')).toEqual({ x: 0, y: -30 })
    expect(stepOffset({ x: 0, y: 0 }, 'Enter')).toBeNull()
    expect(limitOffset({ x: 900, y: -900 })).toEqual({ x: 40, y: -30 })
  })
})

describe('Dock', () => {
  const html = renderToStaticMarkup(
    <Dock outfit={outfit} place="top" pins={['shoes']} context={context} />,
  )

  it('names what is in each place', () => {
    expect(html).toContain('aria-label="Layer: none"')
    expect(html).toContain('aria-label="Top: Shirt, not worn for 20 days"')
    expect(html).toContain('aria-label="Shoes: Loafers, kept"')
    expect(html).toContain('aria-label="Bag: Tote"')
  })

  it('marks only the chosen place', () => {
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
  })
})

describe('Canvas', () => {
  it('shows every piece, and moves the ones that were moved', () => {
    const render = (offsets) =>
      renderToStaticMarkup(
        <Canvas outfit={{ ...outfit, offsets }} place="top" actions={{}} />,
      )
    for (const name of ['Shirt', 'Trousers', 'Loafers', 'Tote']) {
      expect(render({})).toContain(`aria-label="${name}"`)
    }
    expect(render({ top: { x: 10, y: 0 } })).not.toBe(render({}))
  })
})

describe('SidePanel', () => {
  function render(changes) {
    return renderToStaticMarkup(
      <MemoryRouter>
        <SidePanel
          studio={{ pieces, context, savedLooks: [], lookCount: 16 }}
          outfit={outfit}
          place="top"
          pins={[]}
          actions={{}}
          {...changes}
        />
      </MemoryRouter>,
    )
  }

  it('shows the pieces for the chosen place', () => {
    const html = render()
    expect(html).toContain('title="Shirt"')
    expect(html).toContain('title="Tee"')
    expect(html).not.toContain('title="Jeans"')
    expect(html).toContain('href="/wardrobe/shirt"')
    expect(html).toContain('See all 16 looks')
  })

  it('offers "None" for the layer, bag and accessory only', () => {
    const hasNone = (place) => render({ place }).includes('title="None"')
    const places = ['layer', 'top', 'bottom', 'shoes', 'bag', 'accessory']
    expect(places.filter(hasNone)).toEqual(['layer', 'bag', 'accessory'])
  })

  it('shows whether the look is saved and the piece is kept', () => {
    expect(render()).toContain('Save this look')
    expect(render()).toContain('Keep this one')
    const savedLooks = [{ lookId: look.id }]
    const html = render({
      studio: { pieces, context, savedLooks, lookCount: 16 },
      pins: ['top'],
    })
    expect(html).not.toContain('Save this look')
    expect(html).toContain('Let it change')
  })
})
